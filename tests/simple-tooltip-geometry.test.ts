import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import test from 'node:test'
import { buildSync } from 'esbuild'
import { chromium } from 'playwright-core'
import { createDcTooltipGeometry } from '@dofus-companion/ui'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')
const hostSource = read('src/adapters/ui/simpleTooltipGeometry.ts')

test('simple tooltip migration consumes the installed public API and preserves the rich portal', () => {
  assert.equal(typeof createDcTooltipGeometry, 'function')
  const lock = JSON.parse(read('package-lock.json'))
  const installed = JSON.parse(read('node_modules/.package-lock.json'))
  const resolved = lock.packages['node_modules/@dofus-companion/ui'].resolved
  assert.match(resolved, /70cb73a9442bc89ba3d41a712e0cc0e2dc04c5cd$/)
  assert.equal(installed.packages['node_modules/@dofus-companion/ui'].resolved, resolved)
  assert.match(hostSource, /import \{ createDcTooltipGeometry \} from '@dofus-companion\/ui'/)
  assert.doesNotMatch(hostSource, /Math\.(?:round|ceil|floor)|@dofus-companion\/ui\/src/)
  assert.match(hostSource, /if \(!result \|\| !available\(\)\)/)
  assert.match(hostSource, /geometry\.destroy\(\)/)
  const app = read('src/App.vue')
  assert.match(app, /onBeforeUnmount\(\(\) => \{\s+hideAppTooltip\(\)/)
  assert.match(app, /:is="appTooltip\.text\.includes\('\\n'\) \? 'div' : DcTooltip"/)
  assert.match(app, /appTooltip\.canonical[\s\S]*?usesEnvelopeRadiusTooltip\(appTooltipTarget\)/)
  assert.match(app, /isEligible && nativeTitle !== null \? nativeTitle : legacyText/, 'an explicitly empty Vue title cannot reuse stale cached text')
})

test('bounded simple tooltip host: integer boxes, lifecycle, no rich or deferred opt-in', async () => {
  const script = buildSync({ entryPoints: [resolve(root, 'src/adapters/ui/simpleTooltipGeometry.ts')], bundle: true, write: false, platform: 'browser', format: 'iife', globalName: 'TooltipHost' }).outputFiles[0]!.text
  const css = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    await page.setContent(`<style>${css}</style><div class="search-rich-card"><button class="item-spell-modifier__spell-icon" id="anchor" style="position:fixed;left:400.5px;top:200.25px;width:18px;height:18px">sort</button></div><div id="tip" class="dc-frost-tooltip dc-frost-panel" role="tooltip">Flèche de Jugement</div>`)
    await page.addScriptTag({ content: script })
    const scope = await page.evaluate(() => {
      const api = (window as any).TooltipHost
      const eligible = document.querySelector<HTMLElement>('#anchor')!
      const plain = document.createElement('button')
      const workspace = document.createElement('button')
      workspace.className = 'search-quick-type'
      workspace.id = 'workspace-tooltip'
      const workspaceRoot = document.createElement('div'); workspaceRoot.className = 'search-choice-workspace'; workspaceRoot.append(workspace); document.body.append(workspaceRoot)
      const nested = document.createElement('span'); eligible.append(nested)
      return {
        simple: api.usesSimpleTooltipGeometry(eligible, 'Flèche'),
        rich: api.usesSimpleTooltipGeometry(eligible, 'Flèche\nDescription'),
        deferred: api.usesSimpleTooltipGeometry(plain, 'Ancien détail'),
        inherited: api.usesSimpleTooltipGeometry(nested, 'Enfant non déclaré'),
        envelopeRole: api.usesEnvelopeRadiusTooltip(eligible),
        plainRadius: api.usesEnvelopeRadiusTooltip(plain),
        workspaceRadius: api.usesEnvelopeRadiusTooltip(document.querySelector<HTMLElement>('#workspace-tooltip')!),
      }
    })
    assert.deepEqual(scope, { simple: true, rich: false, deferred: false, inherited: false, envelopeRole: true, plainRadius: false, workspaceRadius: false })
    await page.evaluate(() => {
      const w = window as any
      w.closedCount = 0; w.changed = 0
      w.start = () => {
        const tip = document.querySelector<HTMLElement>('#tip')!
        w.session = w.TooltipHost.startSimpleTooltipGeometry(tip, document.querySelector('#anchor'), {
          unavailable() { w.closedCount++; w.session?.destroy() },
          contentChanged() { w.changed++; tip.textContent = document.querySelector<HTMLElement>('#anchor')!.dataset.appTooltip || 'Flèche de Jugement'; w.session.refresh() },
        })
      }
      w.start()
    })
    const waitPlaced = () => page.waitForFunction(() => {
      const tip = document.querySelector<HTMLElement>('#tip')!
      return !!tip.style.width && tip.style.visibility !== 'hidden'
    })
    await waitPlaced()
    for (const width of [1920, 2560, 3840]) for (const theme of ['dark', 'light']) {
      await page.setViewportSize({ width, height: width * 9 / 16 })
      for (const spot of [1.25, width / 2 + 0.25, width - 19.25]) {
        await page.evaluate(({ spot, theme }) => {
          document.documentElement.dataset.theme = theme
          document.querySelector<HTMLElement>('#anchor')!.style.left = `${spot}px`
          window.dispatchEvent(new Event('resize'))
        }, { spot, theme })
        await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
        const result = await page.evaluate(() => {
          const tip = document.querySelector<HTMLElement>('#tip')!, r = tip.getBoundingClientRect()
          return { dims: [r.x, r.y, r.width, r.height], overflow: tip.scrollWidth > tip.clientWidth, fit: r.left >= 8 && r.right <= innerWidth - 8 }
        })
        assert.ok(result.dims.every(Number.isInteger), JSON.stringify(result))
        assert.equal(result.overflow, false)
        assert.equal(result.fit, true)
      }
    }
    await page.evaluate(() => { document.querySelector<HTMLElement>('#anchor')!.dataset.appTooltip = 'Nouveau nom complet du sort après mutation' })
    await page.waitForFunction(() => document.querySelector('#tip')!.textContent!.includes('Nouveau'))
    assert.ok(await page.evaluate(() => (window as any).changed > 0))
    await page.evaluate(() => document.querySelector('#anchor')!.remove())
    await page.waitForFunction(() => (window as any).closedCount === 1)
    assert.equal(await page.evaluate(() => document.querySelector<HTMLElement>('#tip')!.style.width), '')
    await page.evaluate(() => {
      const a = document.createElement('button'); a.id = 'anchor'; a.textContent = 'remonté'; document.body.append(a)
      ;(window as any).start()
    })
    await waitPlaced()
    await page.evaluate(() => document.querySelector('#anchor')!.setAttribute('inert', ''))
    await page.waitForFunction(() => (window as any).closedCount === 2)
    await page.evaluate(() => {
      document.querySelector('#anchor')!.removeAttribute('inert')
      document.querySelector<HTMLElement>('#tip')!.style.minWidth = '5000px'
      ;(window as any).start()
    })
    await page.waitForFunction(() => (window as any).closedCount === 3)
    assert.equal(await page.evaluate(() => document.querySelector<HTMLElement>('#tip')!.style.left), '')
    await page.evaluate(() => {
      document.querySelector<HTMLElement>('#tip')!.style.minWidth = ''
      ;(window as any).start(); (window as any).session.destroy()
    })
    await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))))
    assert.equal(await page.evaluate(() => document.querySelector<HTMLElement>('#tip')!.style.width), '', 'no late write after destroy')
  } finally { await browser.close() }
})
