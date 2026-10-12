import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import test from 'node:test'
import { buildSync } from 'esbuild'
import { chromium } from 'playwright-core'
import { createDcTooltipGeometry } from '@dofus-companion/ui'
import { SIMPLE_TOOLTIP_GEOMETRY_SOURCES } from '../src/adapters/ui/simpleTooltipGeometry'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const read = (path: string) => readFileSync(resolve(root, path), 'utf8')
const hostSource = read('src/adapters/ui/simpleTooltipGeometry.ts')

function contextualAnchorMarkup(selector: string, id: string): string {
  const parts = selector.split(/\s+/).map(part => part.slice(1))
  let child = '<button id="' + id + '" class="' + parts.at(-1) + '" style="position:fixed;left:40px;top:40px;width:18px;height:18px">x</button>'
  for (let index = parts.length - 2; index >= 0; index -= 1) child = '<div class="' + parts[index] + '">' + child + '</div>'
  if (selector.includes('.build-library-head-actions')) child = '<div class="app-shell">' + child + '</div>'
  return child
}

test('simple tooltip migration consumes the installed public API and preserves the rich portal', () => {
  assert.equal(typeof createDcTooltipGeometry, 'function')
  const lock = JSON.parse(read('package-lock.json'))
  const installed = JSON.parse(read('node_modules/.package-lock.json'))
  const resolved = lock.packages['node_modules/@dofus-companion/ui'].resolved
  assert.match(resolved, /91c56a8dc7eb675af34ddf34f70c7f6c9e5dde57$/)
  assert.equal(installed.packages['node_modules/@dofus-companion/ui'].resolved, resolved)
  assert.match(hostSource, /import \{ createDcTooltipGeometry \} from '@dofus-companion\/ui'/)
  assert.doesNotMatch(hostSource, /Math\.(?:round|ceil|floor)|@dofus-companion\/ui\/src/)
  assert.match(hostSource, /if \(!result \|\| !available\(\)\)/)
  assert.match(hostSource, /geometry\.destroy\(\)/)
  const app = read('src/App.vue')
  assert.match(app, /onBeforeUnmount\(\(\) => \{[\s\S]*?hideAppTooltip\(\)[\s\S]*?\n\}\)/)
  assert.match(app, /:is="appTooltip\.text\.includes\('\\n'\) \? 'div' : DcTooltip"/)
  assert.match(app, /appTooltip\.canonical[\s\S]*?usesInternalRadiusContextualTooltip\(appTooltipTarget\)/)
  assert.match(app, /isEligible && nativeTitle !== null \? nativeTitle : legacyText/, 'an explicitly empty Vue title cannot reuse stale cached text')
})

test('bounded simple tooltip host: integer boxes, lifecycle, contextual radius inventory and no rich/deferred opt-in', async () => {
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
      const dialog = document.createElement('button')
      dialog.className = 'condition-issues-dialog-close'
      const dialogRoot = document.createElement('div'); dialogRoot.className = 'condition-issues-dialog'; dialogRoot.append(dialog); document.body.append(dialogRoot)
      const nested = document.createElement('span'); eligible.append(nested)
      return {
        simple: api.usesSimpleTooltipGeometry(eligible, 'Flèche'),
        rich: api.usesSimpleTooltipGeometry(eligible, 'Flèche\nDescription'),
        deferred: api.usesSimpleTooltipGeometry(plain, 'Ancien détail'),
        inherited: api.usesSimpleTooltipGeometry(nested, 'Enfant non déclaré'),
        internalRole: api.usesInternalRadiusContextualTooltip(eligible),
        plainRadius: api.usesInternalRadiusContextualTooltip(plain),
        workspaceRadius: api.usesInternalRadiusContextualTooltip(document.querySelector<HTMLElement>('#workspace-tooltip')!),
        contextualDialogRadius: api.usesInternalRadiusContextualTooltip(dialog),
      }
    })
    assert.deepEqual(scope, { simple: true, rich: false, deferred: false, inherited: false, internalRole: true, plainRadius: false, workspaceRadius: true, contextualDialogRadius: true })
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

test('all audited contextual tooltip families open at internal 10px in dark/light without clipping', async () => {
  const script = buildSync({ entryPoints: [resolve(root, 'src/adapters/ui/simpleTooltipGeometry.ts')], bundle: true, write: false, platform: 'browser', format: 'iife', globalName: 'TooltipHost' }).outputFiles[0]!.text
  const appCss = read('src/style.css')
  const uiCss = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const anchors = SIMPLE_TOOLTIP_GEOMETRY_SOURCES.map((selector, index) => contextualAnchorMarkup(selector, 'ctx-' + index)).join('')
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  const failures: string[] = []
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    page.on('pageerror', error => failures.push(error.message))
    await page.setContent('<style>' + appCss + '</style><style>' + uiCss + '</style><div id="anchors">' + anchors + '</div><div id="tip" class="app-global-tooltip dc-frost-tooltip dc-frost-panel" role="tooltip">Aide contextuelle</div>')
    const tooltipSize = await page.evaluate(() => {
      const tip = document.getElementById('tip') as HTMLElement
      tip.style.setProperty('--dc-surface-radius', 'initial')
      const before = tip.getBoundingClientRect()
      tip.style.setProperty('--dc-surface-radius', 'var(--dc-radius-internal)')
      const after = tip.getBoundingClientRect()
      return { before: [before.width, before.height], after: [after.width, after.height] }
    })
    assert.deepEqual(tooltipSize.after, tooltipSize.before, 'radius role changes corners only, not tooltip dimensions')
    await page.addScriptTag({ content: script })

    async function verifyContext(id: string, x: number, y: number, theme: string, origin?: string) {
      await page.evaluate(({ id, x, y, theme, origin }) => {
        const anchor = document.getElementById(id) as HTMLElement
        anchor.style.left = x + 'px'
        anchor.style.top = y + 'px'
        document.documentElement.setAttribute('data-theme', theme)
        const workspace = anchor.closest('.search-choice-workspace')
        if (workspace && origin) workspace.setAttribute('data-origin', origin)
      }, { id, x, y, theme, origin })
      await page.evaluate(id => {
        const api = (window as any).TooltipHost
        const anchor = document.getElementById(id) as HTMLElement
        const tooltip = document.getElementById('tip') as HTMLElement
        if (!api.usesSimpleTooltipGeometry(anchor, 'Aide contextuelle')) throw new Error('not a simple-tooltip source: ' + id)
        if (!api.usesInternalRadiusContextualTooltip(anchor)) throw new Error('missing contextual radius role: ' + id)
        tooltip.style.setProperty('--dc-surface-radius', 'var(--dc-radius-internal)')
        ;(window as any).__tooltipSession?.destroy()
        ;(window as any).__tooltipSession = api.startSimpleTooltipGeometry(tooltip, anchor, {
          contentChanged() {},
          unavailable() { (window as any).__tooltipUnavailable = id },
        })
      }, id)
      await page.waitForFunction(() => {
        const tip = document.getElementById('tip') as HTMLElement
        return !!tip.style.width && tip.style.visibility !== 'hidden'
      })
      const result = await page.evaluate(() => {
        const tip = document.getElementById('tip') as HTMLElement
        const rect = tip.getBoundingClientRect()
        return {
          radius: getComputedStyle(tip).borderTopLeftRadius,
          rect: [rect.left, rect.top, rect.right, rect.bottom, rect.width, rect.height],
          overflow: tip.scrollWidth > tip.clientWidth || tip.scrollHeight > tip.clientHeight,
          visible: tip.style.visibility !== 'hidden',
          unavailable: (window as any).__tooltipUnavailable,
        }
      })
      assert.equal(result.radius, '10px', id + ' / ' + theme + ' / ' + (origin ?? 'app context'))
      assert.equal(result.visible, true)
      assert.equal(result.overflow, false)
      assert.ok(result.rect[0]! >= 8 && result.rect[1]! >= 8 && result.rect[2]! <= page.viewportSize()!.width - 8 && result.rect[3]! <= page.viewportSize()!.height - 8, JSON.stringify(result))
      assert.ok(result.rect.every(Number.isInteger), JSON.stringify(result))
      assert.equal(result.unavailable, undefined)
      await page.evaluate(() => { (window as any).__tooltipSession?.destroy() })
    }

    for (const theme of ['dark', 'light']) {
      for (let index = 0; index < SIMPLE_TOOLTIP_GEOMETRY_SOURCES.length; index += 1) {
        const x = [2, 960, 1900][index % 3]!
        const y = [2, 540, 1060][Math.floor(index / 3) % 3]!
        await verifyContext('ctx-' + index, x, y, theme)
      }
    }

    const searchIndexes = SIMPLE_TOOLTIP_GEOMETRY_SOURCES
      .map((selector, index) => ({ selector, index }))
      .filter(item => item.selector.includes('.search-choice-workspace'))
    assert.equal(searchIndexes.length, 5)
    for (const width of [1920, 2560, 3840]) {
      const height = Math.round(width * 9 / 16)
      await page.setViewportSize({ width, height })
      for (const theme of ['dark', 'light']) for (const origin of ['global', 'slot']) {
        for (let index = 0; index < searchIndexes.length; index += 1) {
          const sourceIndex = searchIndexes[index]!.index
          const x = [2, width / 2, width - 20][index % 3]!
          const y = [2, height / 2, height - 20][index % 3]!
          await verifyContext('ctx-' + sourceIndex, x, y, theme, origin)
        }
      }
    }
    assert.deepEqual(failures, [])
  } finally {
    await browser.close()
  }
})
