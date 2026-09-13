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
  const geometry = readFileSync(resolve(projectRoot, 'src/compositions/buildGeometry.css'), 'utf8')
  const siblings = cssRule(geometry, '.app-shell :is(.characteristic-panel-content, .stats-list)')
  assert.match(siblings, /gap:\s*var\(--dc-space-panel\);/)
  assert.doesNotMatch(cssRule(styles, '.stats-list'), /gap\s*:/)
  assert.doesNotMatch(cssRule(styles, '.characteristic-panel-content'), /gap\s*:/)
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
  const capacities = [
    { token: '--dc-data-value-track-capacity-4', positive: 9_999, negative: -999, expectedCeil: 34, expectedTrack: 36, expectedMaximumWidth: 33.875 },
    { token: '--dc-data-value-track-capacity-5', positive: DC_DENSE_STAT_VALUE_ENVELOPE.positiveMaximum, negative: DC_DENSE_STAT_VALUE_ENVELOPE.negativeMinimum, expectedCeil: 42, expectedTrack: 44, expectedMaximumWidth: 41.90625 },
  ]
  assert.equal(new Intl.NumberFormat('fr-FR').format(capacities[0].positive), '9\u202f999')
  assert.equal(new Intl.NumberFormat('fr-FR').format(capacities[0].negative), '-999')
  assert.equal(new Intl.NumberFormat('fr-FR').format(capacities[1].positive), '99\u202f999')
  assert.equal(new Intl.NumberFormat('fr-FR').format(capacities[1].negative), '-9\u202f999')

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
        .value { box-sizing: border-box; display: inline-block; font: 700 14px/18px RobotoMeasured; font-variant-numeric: tabular-nums; white-space: nowrap; }
      </style>
      ${capacities.map(({ token, positive, negative }) => `<span class="value" data-token="${token}" style="width:var(${token})" data-positive="${new Intl.NumberFormat('fr-FR').format(positive)}" data-negative="${new Intl.NumberFormat('fr-FR').format(negative)}"></span>`).join('')}
    `)
    const result = await page.evaluate(async () => {
      await document.fonts.load('700 14px RobotoMeasured', '9\u202f999-99999\u202f999-9\u202f999')
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')!
      context.font = '700 14px RobotoMeasured'
      return {
        fontLoaded: document.fonts.check('700 14px RobotoMeasured', '9\u202f999'),
        measurements: Array.from(document.querySelectorAll<HTMLElement>('.value'), (element) => {
        const positive = element.dataset.positive!
        const negative = element.dataset.negative!
        const probe = document.createElement('span')
        probe.textContent = positive
        element.append(probe)
        const positiveFits = element.scrollWidth <= element.clientWidth
        probe.textContent = negative
        const negativeFits = element.scrollWidth <= element.clientWidth
        probe.remove()
        return {
          token: element.dataset.token!,
          trackWidth: element.getBoundingClientRect().width,
          positiveWidth: context.measureText(positive).width,
          negativeWidth: context.measureText(negative).width,
          positiveFits,
          negativeFits,
        }
        }),
      }
    })

    assert.equal(result.fontLoaded, true)
    assert.equal(result.measurements.length, capacities.length)
    for (const measurement of result.measurements) {
      const expected = capacities.find((capacity) => capacity.token === measurement.token)!
      assert.ok(Math.abs(Math.max(measurement.positiveWidth, measurement.negativeWidth) - expected.expectedMaximumWidth) < .01, JSON.stringify(measurement))
      assert.equal(Math.ceil(Math.max(measurement.positiveWidth, measurement.negativeWidth)), expected.expectedCeil, JSON.stringify(measurement))
      assert.equal(measurement.trackWidth, expected.expectedTrack, JSON.stringify(measurement))
      assert.equal(measurement.positiveFits, true, JSON.stringify(measurement))
      assert.equal(measurement.negativeFits, true, JSON.stringify(measurement))
    }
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
              <div class="dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" data-dense-stat-state="negative"><span class="dc-dense-stat-line__icon"><i style="width:18px;height:18px"></i></span><strong class="dc-dense-stat-line__value">-9 999</strong><span class="dc-dense-stat-line__label">Libellé</span></div>
            </div>
            <div class="dc-dense-stat-readout__column">
              <div class="dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" data-dense-stat-state="buff"><span class="dc-dense-stat-line__icon"><i style="width:18px;height:18px"></i></span><strong class="dc-dense-stat-line__value">99 999</strong><span class="dc-dense-stat-line__label">Libellé</span></div>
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
      const negative = host.querySelector<HTMLElement>('[data-dense-stat-state="negative"] > .dc-dense-stat-line__value')!
      const buff = host.querySelector<HTMLElement>('[data-dense-stat-state="buff"] > .dc-dense-stat-line__value')!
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
      assert.equal(geometry.rowColumns, '18px 44px 102px')
      assert.equal(geometry.rowHeight, 18)
      assert.notEqual(geometry.negative, geometry.buff)
    }

    await page.evaluate(() => document.documentElement.style.setProperty('--dc-data-state-negative', 'rgb(13 99 177)'))
    const after = await page.locator('#dark [data-dense-stat-state="negative"] > .dc-dense-stat-line__value').evaluate((element) => getComputedStyle(element).color)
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
  const geometry = readFileSync(resolve(projectRoot, 'src/compositions/buildGeometry.css'), 'utf8')
  const rule = cssRule(geometry, '.app-shell :is(.characteristic-panel-content, .stats-list)')
  assert.match(rule, /padding-block:\s*var\(--dc-space-panel\);/)
  assert.match(rule, /padding-inline:\s*calc\(var\(--bp-geo-side-inset-left\) - var\(--dc-material-border-width\)\) calc\(var\(--bp-geo-side-inset-right\) - var\(--dc-material-border-width\)\);/)
  assert.match(rule, /gap:\s*var\(--dc-space-panel\);/)
})

test('the four covered readouts use the real icon-first DOM without a DEV projection', async () => {
  assert.doesNotMatch(app, /denseStatIconFirstPrototypeEnabled|data-dense-stat-icon-first-prototype/)
  assert.doesNotMatch(styles, /data-dense-stat-icon-first-prototype/)
  assert.equal((app.match(/dc-dense-stat-line__icon/g) || []).length >= 4, true)

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1 })
    await page.setContent(`
      <style>${uiStyles}\n${styles}</style>
      <main class="build-workspace">
        <div class="dc-dense-stat-readout dc-dense-stat-readout__grid" style="width:368px">
          <div class="dc-dense-stat-readout__column">
            <div class="dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" data-dense-stat-state="negative">
              <span class="dc-dense-stat-line__icon"><i style="width:18px;height:18px"></i></span><strong class="dc-dense-data-value dc-dense-stat-line__value">-9 999</strong><span class="dc-dense-data-label dc-dense-stat-line__label">Libellé</span>
            </div>
          </div>
          <div class="dc-dense-stat-readout__column"></div>
        </div>
      </main>
    `)
    const geometry = await page.locator('.dc-dense-stat-readout__row').evaluate((row) => {
      const rowRect = row.getBoundingClientRect()
      const children = Array.from(row.children).map((child) => child.getBoundingClientRect())
      const style = getComputedStyle(row)
      return {
        columns: style.gridTemplateColumns,
        gap: style.columnGap,
        rowWidth: rowRect.width,
        values: children.map((rect) => ({ x: rect.x - rowRect.x, y: rect.y - rowRect.y, width: rect.width, height: rect.height })),
        negative: getComputedStyle(row.querySelector('strong')!).color,
      }
    })
    assert.equal(geometry.columns, '18px 44px 102px')
    assert.equal(geometry.gap, '4px')
    assert.equal(geometry.rowWidth, 172)
    assert.deepEqual(geometry.values.map(({ x, width }) => [x, width]), [[0, 18], [22, 44], [70, 102]])
    assert.deepEqual(geometry.values.map(({ y, height }) => y + height / 2), [9, 9, 9])
    assert.notEqual(geometry.negative, '')
  } finally {
    await browser.close()
  }
})
