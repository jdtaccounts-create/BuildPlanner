import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { chromium } from 'playwright-core'
import {
  DC_DENSE_STAT_VALUE_ENVELOPE,
  resolveDcDenseStatState,
} from '@dofus-companion/ui'

const projectRoot = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
const uiStyles = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
const coveredContracts = readFileSync(resolve(projectRoot, 'src/adapters/ui/coveredContracts.ts'), 'utf8')

function cssRule(source: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = source.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\}`, 'm'))
  assert.ok(match, `missing ${selector}`)
  return match[1]
}

test('stat-board siblings use the structural spacing token exactly once', () => {
  const statsList = cssRule(styles, '.stats-list')
  const characteristicPanel = cssRule(styles, '.characteristic-panel-content')
  assert.match(statsList, /gap:\s*var\(--dc-space-panel\);/)
  assert.match(characteristicPanel, /gap:\s*var\(--dc-space-panel\);/)
  assert.doesNotMatch(styles, /\.stat-board-group\s*\+\s*\.stat-board-group\s*\{[\s\S]*?margin-top\s*:/)
  assert.match(styles, /\.stat-group\s*\+\s*\.stat-group:not\(\.stat-board-group\)\s*\{[\s\S]*?margin-top:\s*8px;/)
})

test('the four BuildPlanner dense-stat panels consume the public readout classes', () => {
  assert.equal((app.match(/dc-dense-stat-readout__grid/g) || []).length, 3, 'top, bottom and the shared board grid consume the common layout')
  assert.equal((app.match(/dc-dense-stat-readout__column/g) || []).length, 3, 'the three templates cover all runtime columns')
  assert.equal((app.match(/dc-dense-stat-readout__row/g) || []).length, 3, 'the three row templates cover all four runtime panels')
  assert.match(coveredContracts, /consumerId:\s*'four-dense-stat-readouts'[\s\S]*?contractId:\s*'dense-stat-readout'/)
})

test('the numeric track is derived from the approved fr-FR Roboto envelope', async () => {
  const positive = new Intl.NumberFormat('fr-FR').format(DC_DENSE_STAT_VALUE_ENVELOPE.positiveMaximum)
  const negative = new Intl.NumberFormat('fr-FR').format(DC_DENSE_STAT_VALUE_ENVELOPE.negativeMinimum)
  assert.equal(positive, '99\u202f999')
  assert.equal(negative, '-9\u202f999')

  const font = readFileSync(resolve(projectRoot, 'node_modules/@quasar/extras/roboto-font/web-font/KFOMCnqEu92Fr1ME7kSn66aGLdTylUAMQXC89YmC2DPNWuYjalmUiAw.woff')).toString('base64')
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    await page.setContent(`
      <style>
        ${uiStyles}
        @font-face { font-family: RobotoMeasured; font-style: normal; font-weight: 700; src: url(data:font/woff;base64,${font}) format('woff'); }
        .value { box-sizing: border-box; width: var(--dc-dense-stat-value-track-width); font: 700 12px/1 RobotoMeasured; font-variant-numeric: tabular-nums; white-space: nowrap; }
      </style>
      <span id="positive" class="value">${positive}</span><span id="negative" class="value">${negative}</span>
    `)
    await page.evaluate(() => document.fonts.ready)
    const result = await page.evaluate(({ positive, negative }) => {
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')!
      context.font = '700 12px RobotoMeasured'
      const positiveElement = document.getElementById('positive')!
      const negativeElement = document.getElementById('negative')!
      return {
        positiveWidth: context.measureText(positive).width,
        negativeWidth: context.measureText(negative).width,
        positiveFits: positiveElement.scrollWidth <= positiveElement.clientWidth,
        negativeFits: negativeElement.scrollWidth <= negativeElement.clientWidth,
      }
    }, { positive, negative })

    assert.ok(Math.abs(result.positiveWidth - 35.921875) < 0.01, JSON.stringify(result))
    assert.ok(Math.abs(result.negativeWidth - 33.75) < 0.01, JSON.stringify(result))
    assert.equal(Math.ceil(Math.max(result.positiveWidth, result.negativeWidth)), 36)
    assert.equal(result.positiveFits, true)
    assert.equal(result.negativeFits, true)
  } finally {
    await browser.close()
  }
})

test('dense-stat value states resolve one colour with Negative > Buff > Capped > Normal', () => {
  assert.equal(resolveDcDenseStatState({ value: -1, buffModified: true, maximum: 0 }), 'negative')
  assert.equal(resolveDcDenseStatState({ value: 101, buffModified: true, maximum: 100 }), 'buff')
  assert.equal(resolveDcDenseStatState({ value: 1, buffModified: true, maximum: 100 }), 'buff')
  assert.equal(resolveDcDenseStatState({ value: 0, buffModified: true, maximum: 0 }), 'buff')
  assert.equal(resolveDcDenseStatState({ value: 101, buffModified: false, maximum: 100 }), 'capped')
  assert.equal(resolveDcDenseStatState({ value: 100, buffModified: false, maximum: 100 }), 'normal')

  assert.equal((app.match(/:data-dense-stat-state="resolveDcDenseStatState/g) || []).length, 3)
  assert.doesNotMatch(app, /class="(?:overview-stat-row|stat-board-row)"\s+:class="\{[^\n]*(?:capped|buff-modified|negative)/)
})

test('the dense-stat grid and state tokens resolve identically in dark and light themes', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    await page.setContent(`
      <style>${uiStyles}</style>
      ${['dark', 'light'].map((theme) => `
        <section id="${theme}" class="dc-theme-${theme}">
          <div class="dc-dense-stat-readout dc-dense-stat-readout__grid" style="width:368px">
            <div class="dc-dense-stat-readout__column">
              <div class="dc-dense-stat-readout__row" data-dense-stat-state="negative"><strong>-9 999</strong><i style="width:18px;height:18px"></i><span>Libellé</span></div>
            </div>
            <div class="dc-dense-stat-readout__column">
              <div class="dc-dense-stat-readout__row" data-dense-stat-state="buff"><strong>99 999</strong><i style="width:18px;height:18px"></i><span>Libellé</span></div>
            </div>
          </div>
        </section>
      `).join('')}
    `)

    const before = await page.evaluate(() => ['dark', 'light'].map((theme) => {
      const host = document.getElementById(theme)!
      const grid = host.querySelector<HTMLElement>('.dc-dense-stat-readout__grid')!
      const column = host.querySelector<HTMLElement>('.dc-dense-stat-readout__column')!
      const row = host.querySelector<HTMLElement>('.dc-dense-stat-readout__row')!
      const negative = host.querySelector<HTMLElement>('[data-dense-stat-state="negative"] > strong')!
      const buff = host.querySelector<HTMLElement>('[data-dense-stat-state="buff"] > strong')!
      const gridStyle = getComputedStyle(grid)
      const rowStyle = getComputedStyle(row)
      return {
        columns: gridStyle.gridTemplateColumns,
        columnGap: gridStyle.columnGap,
        rowGap: getComputedStyle(column).rowGap,
        inlineGap: rowStyle.columnGap,
        rowColumns: rowStyle.gridTemplateColumns,
        rowHeight: row.getBoundingClientRect().height,
        negative: getComputedStyle(negative).color,
        buff: getComputedStyle(buff).color,
      }
    }))

    for (const geometry of before) {
      assert.equal(geometry.columns, '172px 172px')
      assert.equal(geometry.columnGap, '8px')
      assert.equal(geometry.rowGap, '4px')
      assert.equal(geometry.inlineGap, '4px')
      assert.equal(geometry.rowColumns, '36px 18px 110px')
      assert.equal(geometry.rowHeight, 18)
      assert.notEqual(geometry.negative, geometry.buff)
    }

    await page.evaluate(() => document.documentElement.style.setProperty('--dc-data-state-negative', 'rgb(13 99 177)'))
    const after = await page.locator('#dark [data-dense-stat-state="negative"] > strong').evaluate((element) => getComputedStyle(element).color)
    assert.equal(after, 'rgb(13, 99, 177)')

    await page.evaluate(() => document.documentElement.style.setProperty('--dc-dense-inline-gap', '7px'))
    const mutatedGaps = await page.locator('.dc-dense-stat-readout__row').evaluateAll((rows) => rows.map((row) => getComputedStyle(row).columnGap))
    const preservedRowGaps = await page.locator('.dc-dense-stat-readout__column').evaluateAll((columns) => columns.map((column) => getComputedStyle(column).rowGap))
    assert.deepEqual(mutatedGaps, ['7px', '7px', '7px', '7px'])
    assert.deepEqual(preservedRowGaps, ['4px', '4px', '4px', '4px'])
  } finally {
    await browser.close()
  }
})

test('the promoted readout contract declares its exact scope and application coverage', () => {
  assert.match(coveredContracts, /consumerId:\s*'four-dense-stat-readouts'[\s\S]*?contractId:\s*'dense-stat-readout'/)
  assert.match(coveredContracts, /consumerId:\s*'four-dense-stat-readouts'[\s\S]*?marker:\s*'dc-dense-stat-readout'/)
})

test('lateral Frost hosts and sibling separation consume the structural spacing source', () => {
  assert.match(cssRule(styles, '.stats-list'), /padding:\s*var\(--dc-space-panel\);[\s\S]*?gap:\s*var\(--dc-space-panel\);/)
  assert.match(cssRule(styles, '.characteristic-panel-content'), /padding:\s*var\(--dc-space-panel\);[\s\S]*?gap:\s*var\(--dc-space-panel\);/)
})
