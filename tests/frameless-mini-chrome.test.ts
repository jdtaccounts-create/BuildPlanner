import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { deriveBuildGeometry } from '../src/compositions/buildGeometry'
import { sharedItemMediaPrimaryReference } from './helpers/buildGeometryFixture'

const projectRoot = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')
const app = read('src/App.vue')
const appStyles = read('src/style.css')
const geometryStyles = read('src/compositions/buildGeometry.css')
const quasarStyles = read('node_modules/quasar/dist/quasar.css')
const uiStyles = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
const { DC_GEOMETRY_METRIC_PROPERTIES } = require('@dofus-companion/ui') as {
  DC_GEOMETRY_METRIC_PROPERTIES: string[]
}

test('the frameless trial has one theme action and real Tauri window actions, without the Search duplicate', () => {
  assert.equal((app.match(/data-frameless-chrome-control=/g) ?? []).length, 4)
  for (const name of ['theme', 'minimize', 'maximize', 'close']) {
    assert.match(app, new RegExp(`data-frameless-chrome-control="${name}"`))
  }
  assert.match(app, /data-frameless-chrome-control="theme"[\s\S]*?@click\.stop="toggleTheme"/)
  assert.match(app, /data-frameless-chrome-control="minimize"[\s\S]*?@click\.stop="minimizeTauriWindow"/)
  assert.match(app, /data-frameless-chrome-control="maximize"[\s\S]*?@click\.stop="toggleTauriWindowMaximize"/)
  assert.match(app, /data-frameless-chrome-control="close"[\s\S]*?@click\.stop="closeTauriWindow"/)
  assert.match(app, /await tauriAppWindow\.minimize\(\)/)
  assert.match(app, /await tauriAppWindow\.toggleMaximize\(\)/)
  assert.match(app, /await tauriAppWindow\.close\(\)/)
  assert.match(app, /'button',[\s\S]*?'input'/)
  assert.match(app, /if \(event\.target\.closest\(TAURI_WINDOW_INTERACTIVE_SELECTOR\)\) return/)
  assert.match(app, /frameless-mini-chrome__button[\s\S]*?@mousedown\.prevent[\s\S]*?@click\.stop/)
  assert.doesNotMatch(app, /class="search-icon-button"[^>]*toggleTheme/)
  assert.doesNotMatch(app, /<button[^>]*search-icon-button[^>]*Passer en mode/)
})

test('mini-chrome follows projected panel tangents and keeps only its button hitboxes interactive', async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    for (const width of [1920, 2560, 3840]) {
      const geometry = deriveBuildGeometry(width, sharedItemMediaPrimaryReference)
      const height = Math.round(width * 9 / 16)
      const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 })
      await page.setContent(`
        <style>${quasarStyles}\n${appStyles}\n${uiStyles}\n${geometryStyles}</style>
        <div id="app"><div class="app-shell" style="${Object.entries(geometry.variables).map(([key, value]) => `${key}:${value}`).join(';')}">
          <div class="frameless-mini-chrome dc-geometry-context" role="group">
            <button id="theme" class="frameless-mini-chrome__button frameless-mini-chrome__button--theme" type="button"><span class="frameless-mini-chrome__bar"></span></button>
            <div class="frameless-mini-chrome__window-controls" role="group">
              <button id="minimize" class="frameless-mini-chrome__button frameless-mini-chrome__button--minimize" type="button"><span class="frameless-mini-chrome__bar"></span></button>
              <button id="maximize" class="frameless-mini-chrome__button frameless-mini-chrome__button--maximize" type="button"><span class="frameless-mini-chrome__bar"></span></button>
              <button id="close" class="frameless-mini-chrome__button frameless-mini-chrome__button--close" type="button"><span class="frameless-mini-chrome__bar"></span></button>
            </div>
          </div>
          <main class="build-workspace">
            <aside class="stats-panel build-left-panel glass-surface dc-geometry-context" data-liquid-panel><div class="characteristic-panel-content"><section class="overview-stats-card dc-dense-stat-readout"></section></div></aside>
            <section class="build-panel glass-surface"></section>
            <aside class="stats-panel build-right-panel glass-surface dc-geometry-context" data-liquid-panel><div class="stats-list"><section class="stat-group"></section></div></aside>
          </main>
        </div></div>
      `)

      await page.evaluate('window.__name = fn => fn')
      await page.evaluate(({ properties, scale }) => {
        const reference = getComputedStyle(document.documentElement)
        for (const target of document.querySelectorAll<HTMLElement>('.dc-geometry-context')) {
          for (const property of properties) {
            target.style.setProperty(property, `${Math.round(Number.parseFloat(reference.getPropertyValue(property)) * scale)}px`)
          }
        }
      }, { properties: DC_GEOMETRY_METRIC_PROPERTIES, scale: geometry.scale })

      const result = await page.evaluate(() => {
        const rect = (selector: string) => {
          const value = document.querySelector<HTMLElement>(selector)!.getBoundingClientRect()
          return { x: value.x, y: value.y, width: value.width, height: value.height, right: value.right, bottom: value.bottom }
        }
        const style = (selector: string) => getComputedStyle(document.querySelector<HTMLElement>(selector)!)
        const hit = (x: number, y: number) => document.elementFromPoint(x, y)?.closest('button')?.id ?? null
        const leftPanel = rect('.build-left-panel')
        const rightPanel = rect('.build-right-panel')
        const leftButton = rect('#theme')
        const closeButton = rect('#close')
        const leftLine = rect('#theme .frameless-mini-chrome__bar')
        const closeLine = rect('#close .frameless-mini-chrome__bar')
        return {
          leftPanel,
          rightPanel,
          leftButton,
          closeButton,
          leftLine,
          closeLine,
          group: rect('.frameless-mini-chrome__window-controls'),
          leftRadius: style('.build-left-panel').borderTopLeftRadius,
          rightRadius: style('.build-right-panel').borderTopLeftRadius,
          edge: style('.build-left-panel').borderTopWidth,
          edgeColor: style('.build-left-panel').borderTopColor,
          unit: Number.parseFloat(style('.frameless-mini-chrome').getPropertyValue('--dc-space-panel')),
          wrapperPointerEvents: style('.frameless-mini-chrome').pointerEvents,
          groupPointerEvents: style('.frameless-mini-chrome__window-controls').pointerEvents,
          buttonPointerEvents: style('#close').pointerEvents,
          firstLeftContentY: rect('.overview-stats-card').y,
          firstRightContentY: rect('.stat-group').y,
          emptyGapHit: hit(Math.round(leftButton.x + leftButton.width + 2), Math.round(leftButton.y + leftButton.height / 2)),
          themeHit: hit(Math.round(leftButton.x + leftButton.width / 2), Math.round(leftButton.y + leftButton.height / 2)),
        }
      })

      const unit = Math.round(8 * geometry.scale)
      const panelRightEdge = width - geometry.margin
      const firstContentY = geometry.margin + 1 + unit
      assert.deepEqual(result.leftPanel, { x: geometry.margin, y: geometry.margin, width: geometry.side, height: height - 2 * geometry.margin, right: geometry.margin + geometry.side, bottom: height - geometry.margin })
      assert.deepEqual(result.rightPanel, { x: width - geometry.margin - geometry.side, y: geometry.margin, width: geometry.side, height: height - 2 * geometry.margin, right: panelRightEdge, bottom: height - geometry.margin })
      assert.equal(result.leftButton.x, geometry.margin + 18, `${width}: left top tangent`)
      assert.equal(result.leftButton.y, 0, `${width}: hitbox starts at viewport top`)
      assert.equal(result.leftButton.width, 3 * unit, `${width}: left 3u control`)
      assert.equal(result.leftButton.height, geometry.margin, `${width}: left hitbox height follows outer margin`)
      assert.equal(result.leftLine.x, result.leftButton.x)
      assert.equal(result.leftLine.y + result.leftLine.height / 2, geometry.margin / 2, `${width}: visible bar centered in the outer top band`)
      assert.equal(result.leftLine.width, 3 * unit)
      assert.equal(result.leftLine.height, 2, `${width}: optical thickness is fixed at 2 CSS px`)
      assert.equal(result.closeButton.right, width - geometry.margin - 18, `${width}: close control ends at right panel tangent`)
      assert.equal(result.group.width, 11 * unit, `${width}: three 3u buttons plus two 1u gaps`)
      assert.equal(result.closeLine.y + result.closeLine.height / 2, geometry.margin / 2)
      assert.equal(result.closeLine.height, 2)
      assert.equal(result.leftRadius, '18px')
      assert.equal(result.rightRadius, '18px')
      assert.equal(result.edge, '1px')
      assert.equal(result.edgeColor, 'rgba(0, 0, 0, 0)')
      assert.equal(result.firstLeftContentY, firstContentY)
      assert.equal(result.firstRightContentY, firstContentY)
      assert.ok(result.leftButton.bottom < result.firstLeftContentY, `${width}: left hitbox remains above panel content`)
      assert.ok(result.closeButton.bottom < result.firstRightContentY, `${width}: right hitboxes remain above panel content`)
      assert.equal(result.wrapperPointerEvents, 'none')
      assert.equal(result.groupPointerEvents, 'none')
      assert.equal(result.buttonPointerEvents, 'auto')
      assert.equal(result.themeHit, 'theme')
      assert.equal(result.emptyGapHit, null)

      if (width === 1920) {
        assert.deepEqual([result.leftButton.x, result.leftButton.y, result.leftButton.width, result.leftButton.height], [30, 0, 24, 12])
        assert.deepEqual([result.group.x, result.group.y, result.group.width, result.group.height], [1802, 0, 88, 12])
        assert.deepEqual([result.closeButton.x, result.closeButton.right], [1866, 1890])
      }

      const barBeforeHover = await page.locator('#theme .frameless-mini-chrome__bar').evaluate(element => {
        const { x, y, width, height } = element.getBoundingClientRect()
        return { x, y, width, height }
      })
      await page.locator('#theme').hover({ position: { x: result.leftButton.width / 2, y: 1 } })
      await page.waitForFunction(() => {
        const button = document.querySelector('#theme')
        return button !== null && getComputedStyle(button, '::before').opacity === '0.96'
      }, null, { timeout: 3000 })
      const hover = await page.locator('#theme').evaluate(element => ({
        hitAtUpperBand: document.elementFromPoint(element.getBoundingClientRect().x + element.getBoundingClientRect().width / 2, element.getBoundingClientRect().y + 1)?.tagName,
        beforeOpacity: getComputedStyle(element, '::before').opacity,
        barBox: (() => { const { x, y, width, height } = element.querySelector('.frameless-mini-chrome__bar')!.getBoundingClientRect(); return { x, y, width, height } })(),
        barTransform: getComputedStyle(element.querySelector('.frameless-mini-chrome__bar')!).transform,
        barFilter: getComputedStyle(element.querySelector('.frameless-mini-chrome__bar')!).filter,
        barShadow: getComputedStyle(element.querySelector('.frameless-mini-chrome__bar')!).boxShadow,
      }))
      assert.equal(hover.hitAtUpperBand, 'BUTTON', `${width}: pointer reaches button hitbox`)
      assert.equal(hover.beforeOpacity, '0.96', JSON.stringify(hover))
      assert.deepEqual(hover.barBox, barBeforeHover, `${width}: hover must not move the bar`)
      assert.equal(hover.barTransform, 'none', JSON.stringify(hover))
      assert.equal(hover.barFilter, 'brightness(1.6)', JSON.stringify(hover))
      assert.match(hover.barShadow, /3px/)
      assert.match(hover.barShadow, /9px/)
      assert.match(hover.barShadow, /20px/)
      assert.match(hover.barShadow, /36px/)
      await page.keyboard.press('Tab')
      const focus = await page.locator('#theme').evaluate(element => ({
        focused: element.matches(':focus-visible'),
        outline: getComputedStyle(element).outlineStyle,
        barBox: (() => { const { x, y, width, height } = element.querySelector('.frameless-mini-chrome__bar')!.getBoundingClientRect(); return { x, y, width, height } })(),
        barTransform: getComputedStyle(element.querySelector('.frameless-mini-chrome__bar')!).transform,
      }))
      assert.equal(focus.focused, true, JSON.stringify(focus))
      assert.equal(focus.outline, 'solid')
      assert.deepEqual(focus.barBox, barBeforeHover, `${width}: focus must not move the bar`)
      assert.equal(focus.barTransform, 'none', JSON.stringify(focus))
      await page.emulateMedia({ reducedMotion: 'reduce' })
      assert.equal(await page.locator('#theme .frameless-mini-chrome__bar').evaluate(element => getComputedStyle(element).transitionDuration), '0s')

      for (const [control, color] of [
        ['minimize', 'rgb(214 177 88)'],
        ['maximize', 'rgb(104 190 133)'],
        ['close', 'rgb(220 112 112)'],
      ] as const) {
        const button = page.locator(`#${control}`)
        const bar = button.locator('.frameless-mini-chrome__bar')
        const before = await bar.evaluate(element => {
          const { x, y, width, height } = element.getBoundingClientRect()
          return { x, y, width, height }
        })
        const buttonBox = await button.boundingBox()
        assert.ok(buttonBox)
        await button.hover({ position: { x: buttonBox.width / 2, y: 1 } })
        const state = await button.evaluate(element => ({
          hit: document.elementFromPoint(element.getBoundingClientRect().x + element.getBoundingClientRect().width / 2, element.getBoundingClientRect().y + 1)?.tagName,
          color: getComputedStyle(element).getPropertyValue('--bp-chrome-color').trim(),
          box: (() => { const { x, y, width, height } = element.querySelector('.frameless-mini-chrome__bar')!.getBoundingClientRect(); return { x, y, width, height } })(),
          transform: getComputedStyle(element.querySelector('.frameless-mini-chrome__bar')!).transform,
          shadow: getComputedStyle(element.querySelector('.frameless-mini-chrome__bar')!).boxShadow,
        }))
        assert.equal(state.hit, 'BUTTON', `${width}: ${control} hitbox triggers glow`)
        assert.equal(state.color, color)
        assert.deepEqual(state.box, before, `${width}: ${control} glow must not move the bar`)
        assert.equal(state.transform, 'none')
        assert.match(state.shadow, /36px/)
      }
      await page.close()
    }
  } finally {
    await browser.close()
  }
})
