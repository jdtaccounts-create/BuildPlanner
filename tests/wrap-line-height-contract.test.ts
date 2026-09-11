import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { geometryFixtureCss } from './helpers/buildGeometryFixture'

const root = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const app = readFileSync(resolve(root, 'src/App.vue'), 'utf8')
const css = readFileSync(resolve(root, 'src/style.css'), 'utf8')
const uiCss = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
const fontPath = require.resolve('@quasar/extras/roboto-font/roboto-font.css')
const fonts = readFileSync(fontPath, 'utf8').replace(/url\(['"]?([^)'"\s]+)['"]?\)/g, (_, path: string) =>
  `url(data:font/woff;base64,${readFileSync(resolve(dirname(fontPath), path)).toString('base64')})`)

test('Conditions measures its four-line capacity with the resolved multiline typography', () => {
  const measure = app.slice(app.indexOf('function measureConditionSafeNameWidth'), app.indexOf('function conditionIssueCardMeasure'))
  assert.match(measure, /font:var\(--dc-type-label\)/)
  assert.match(measure, /line-height:var\(--dc-type-label-multiline-line-box\)/)
  assert.match(measure, /Number\.parseFloat\(getComputedStyle\(witness\)\.lineHeight\)/)
  assert.match(measure, /Math\.ceil\(witness\.getBoundingClientRect\(\)\.height \/ lineHeight\)/)
  assert.match(measure, /lineCount <= 4/)
  assert.doesNotMatch(measure, /height \/ 14|line-height:14px/)
  assert.match(css, /grid-template-rows: repeat\(2, minmax\(min-content, 1fr\)\);/)
})

test('canonical wrapped titles preserve Conditions card geometry and natural Bonus Pano wrapping in both themes', async () => {
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    await page.setContent(`<style>${css}\n${uiCss}\n${fonts}\n${geometryFixtureCss(1920)}</style>
      ${[1, 2, 3, 4].map(lines => `<div class="condition-issues-card dc-frost-panel" style="--condition-card-width:400px;--condition-card-spacer-width:8px;--condition-block-width:100px;--condition-identity-target:72px">
        <div class="condition-issues-card__slot"></div><div class="condition-issues-card__identity"><strong>${Array(lines).fill('Panoplie').join(' ')}</strong><small>Coiffe</small></div>
      </div>`).join('')}
      <div class="app-shell">${['Daïgoro', 'Panoplie de Supervizœuf'].map(name => `<article class="set-bonus-card" style="width:200px;border:1px solid transparent"><header><h3>${name}</h3><span>2/3</span></header></article>`).join('')}</div>`)
    await page.evaluate(() => document.fonts.ready)
    for (const theme of ['dark', 'light']) {
      const result = await page.evaluate(theme => {
        document.documentElement.dataset.theme = theme
        return {
          conditions: [...document.querySelectorAll('.condition-issues-card')].map(card => {
            const identity = card.querySelector<HTMLElement>('.condition-issues-card__identity')!
            const name = identity.querySelector('strong')!, category = identity.querySelector('small')!
            const n = name.getBoundingClientRect(), c = category.getBoundingClientRect(), i = identity.getBoundingClientRect()
            const ns = getComputedStyle(name), cs = getComputedStyle(category)
            return { height: card.getBoundingClientRect().height, slot: card.querySelector('.condition-issues-card__slot')!.getBoundingClientRect().height,
              nameHeight: n.height, rows: getComputedStyle(identity).gridTemplateRows,
              type: [ns.fontSize, ns.fontWeight, ns.lineHeight, ns.textOverflow, ns.webkitLineClamp], categoryType: [cs.fontSize, cs.fontWeight, cs.lineHeight],
              contained: n.top >= i.top && c.bottom <= i.bottom && n.bottom <= c.top,
              overflow: identity.scrollHeight > identity.clientHeight || identity.scrollWidth > identity.clientWidth }
          }),
          bonus: [...document.querySelectorAll('.set-bonus-card')].map(card => {
            const title = card.querySelector('h3')!, s = getComputedStyle(title)
            return { width: card.getBoundingClientRect().width, titleHeight: title.getBoundingClientRect().height,
              type: [s.fontSize, s.fontWeight, s.lineHeight, s.textOverflow, s.webkitLineClamp], padding: getComputedStyle(card).padding }
          }),
        }
      }, theme)
      assert.deepEqual(result.conditions.map(c => c.nameHeight), [21, 42, 63, 84], theme)
      assert.deepEqual(result.conditions.map(c => c.rows), ['58px 58px', '58px 58px', '63px 53px', '84px 32px'], theme)
      for (const card of result.conditions) {
        assert.equal(card.height, 134, '116px slot + two canonical 8px panel insets and 1px borders')
        assert.equal(card.slot, 116)
        assert.deepEqual(card.type, ['14px', '800', '21px', 'clip', 'none'])
        assert.deepEqual(card.categoryType.slice(0, 3), ['12px', '700', '12px'])
        assert.equal(card.contained, true)
        assert.equal(card.overflow, false)
      }
      assert.deepEqual(result.bonus.map(c => c.titleHeight), [21, 42])
      for (const card of result.bonus) {
        assert.equal(card.width, 200)
        assert.equal(card.padding, '7px', '8px outer inset includes the unscaled 1px border')
        assert.deepEqual(card.type, ['14px', '800', '21px', 'clip', 'none'])
      }
    }
  } finally { await browser.close() }
})
