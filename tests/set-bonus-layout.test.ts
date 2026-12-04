import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { DC_GEOMETRY_METRIC_PROPERTIES } from '@dofus-companion/ui'
import { deriveBuildGeometry } from '../src/compositions/buildGeometry'
import { packMeasuredSetBonusCards } from '../src/compositions/setBonusLayout'

const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
const styles = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
const geometryStyles = readFileSync(new URL('../src/compositions/buildGeometry.css', import.meta.url), 'utf8')
const packageJson = readFileSync(new URL('../package.json', import.meta.url), 'utf8')
const packageLock = readFileSync(new URL('../package-lock.json', import.meta.url), 'utf8')
const require = createRequire(import.meta.url)
const sharedUiCss = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')

function sourceRegion(source: string, start: string, end: string): string {
  const startIndex = source.indexOf(start)
  const endIndex = source.indexOf(end, startIndex + start.length)
  assert.ok(startIndex >= 0 && endIndex > startIndex, `Missing source region: ${start} ... ${end}`)
  return source.slice(startIndex, endIndex)
}

function cssRule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = styles.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`, 'm'))
  assert.ok(match, `Missing CSS rule: ${selector}`)
  return match[1]
}

function geometryRule(selector: string): string {
  const escaped = ('.app-shell ' + selector).replaceAll('.', '\\.')
  const match = geometryStyles.match(new RegExp(escaped + '\\s*\\{([^}]*)\\}'))
  assert.ok(match, 'Missing canonical geometry rule: ' + selector)
  return match[1]
}

function lastCssRule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = [...styles.matchAll(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]*)\\}`, 'gm'))]
  assert.ok(matches.length, `Missing CSS rule: ${selector}`)
  return matches.at(-1)![1]
}

function setBonusCardTags(): string[] {
  const tags = app.match(/<(?:article|component|DcColoredFrost)\b[^>]*class="[^"\n]*\bset-bonus-card\b[^"\n]*"[^>]*>/g) || []
  assert.equal(tags.length, 2, 'Both set-bonus stack occurrences must remain covered by these guards.')
  return tags
}

test('empty input returns two distinct empty stacks', () => {
  const columns = packMeasuredSetBonusCards([], () => assert.fail('Nothing should be measured.'), 8)
  assert.deepEqual(columns, [[], []])
  assert.notStrictEqual(columns[0], columns[1])
})

test('a single card remains the same object in the left stack', () => {
  const card = { id: 'only', height: 321 }
  const columns = packMeasuredSetBonusCards([card], (entry) => entry.height, 8)
  assert.deepEqual(columns, [[card], []])
  assert.strictEqual(columns[0][0], card)
})

test('measures once per input entry and packs tallest first without changing input order', () => {
  const cards = Object.freeze([
    Object.freeze({ id: 'short', height: 4 }),
    Object.freeze({ id: 'tall', height: 10 }),
    Object.freeze({ id: 'shortest', height: 3 }),
    Object.freeze({ id: 'second', height: 8 }),
  ])
  const measured: string[] = []
  const columns = packMeasuredSetBonusCards(cards, (card) => {
    measured.push(card.id)
    return card.height
  }, 2)

  assert.deepEqual(measured, ['short', 'tall', 'shortest', 'second'])
  assert.deepEqual(columns, [[cards[1], cards[2]], [cards[3], cards[0]]])
  assert.deepEqual(cards.map((card) => card.id), ['short', 'tall', 'shortest', 'second'])
})

test('equal measured heights preserve input order and equal stack heights choose left', () => {
  const cards = ['a', 'b', 'c', 'd', 'e']
  assert.deepEqual(packMeasuredSetBonusCards(cards, () => 5, 2), [
    ['a', 'c', 'e'],
    ['b', 'd'],
  ])
})

test('a height tie chooses left even when the other stack contains more cards', () => {
  assert.deepEqual(packMeasuredSetBonusCards([10, 6, 4, 3], (height) => height, 0), [
    [10, 3],
    [6, 4],
  ])
})

test('the supplied CSS gap influences which stack is actually shorter', () => {
  const cards = [10, 4, 3, 2, 1]
  assert.deepEqual(packMeasuredSetBonusCards(cards, (height) => height, 0), [
    [10],
    [4, 3, 2, 1],
  ])
  assert.deepEqual(packMeasuredSetBonusCards(cards, (height) => height, 5), [
    [10, 2],
    [4, 3, 1],
  ])
})

test('zero heights are valid and there is no fictitious gap after the last card', () => {
  assert.deepEqual(packMeasuredSetBonusCards(['a', 'b', 'c'], () => 0, 5), [
    ['a', 'b'],
    ['c'],
  ])
  assert.deepEqual(packMeasuredSetBonusCards(['a', 'b', 'c'], () => 0, 0), [
    ['a', 'b', 'c'],
    [],
  ])
})

test('fractional measured heights and gaps are not rounded or clamped', () => {
  assert.deepEqual(packMeasuredSetBonusCards([10.5, 10, 0.75, 0.25], (height) => height, 0.25), [
    [10.5, 0.25],
    [10, 0.75],
  ])
})

test('large overflowing cards and their content are kept intact without a height budget', () => {
  const tall = Object.freeze({
    id: 'tall',
    height: 1_000_000,
    items: Object.freeze(['piece-a', 'piece-b', 'piece-c', 'piece-d', 'piece-e']),
    effects: Object.freeze(['effect-a', 'effect-b']),
  })
  const short = Object.freeze({ id: 'short', height: 1, items: Object.freeze([]), effects: Object.freeze([]) })
  const columns = packMeasuredSetBonusCards(Object.freeze([short, tall]), (card) => card.height, 8)

  assert.strictEqual(columns[0][0], tall)
  assert.strictEqual(columns[1][0], short)
  assert.strictEqual(columns[0][0].items, tall.items)
  assert.strictEqual(columns[0][0].effects, tall.effects)
  assert.equal(columns[0][0].height, 1_000_000)
})

test('repeated object references are preserved as separate input entries', () => {
  const card = { id: 'same-reference', height: 5 }
  const columns = packMeasuredSetBonusCards([card, card, card], (entry) => entry.height, 1)
  assert.equal(columns.flat().length, 3)
  assert.ok(columns.flat().every((entry) => entry === card))
})

test('packing is deterministic and conserves every card across varied input sizes', () => {
  for (let count = 0; count <= 40; count += 1) {
    const cards = Object.freeze(Array.from({ length: count }, (_, index) => Object.freeze({
      id: index,
      height: ((index * 17) % 23) / 2,
    })))
    const first = packMeasuredSetBonusCards(cards, (card) => card.height, 3)
    const second = packMeasuredSetBonusCards(cards, (card) => card.height, 3)
    assert.deepEqual(first, second)
    const packed = first.flat()
    assert.equal(packed.length, cards.length)
    for (const card of cards) {
      assert.equal(packed.filter((entry) => entry === card).length, 1)
    }
  }
})

test('invalid gaps fail explicitly, including for empty input', () => {
  for (const gap of [-1, NaN, Infinity, -Infinity, undefined, null, '8']) {
    assert.throws(
      () => packMeasuredSetBonusCards([], () => 0, gap as number),
      { name: 'RangeError', message: 'Set bonus stack gap must be a finite non-negative number.' },
    )
  }
})

test('invalid or missing measurements fail explicitly instead of using an estimate', () => {
  for (const height of [-1, NaN, Infinity, -Infinity, undefined, null, '12']) {
    assert.throws(
      () => packMeasuredSetBonusCards(['valid', 'invalid'], (card) => card === 'valid' ? 10 : height as number, 8),
      { name: 'RangeError', message: 'Set bonus card height at index 1 must be a finite non-negative number.' },
    )
  }
})

test('measurement failures propagate without replacing the missing measurement', () => {
  const failure = new Error('Measurement unavailable')
  assert.throws(() => packMeasuredSetBonusCards(['card'], () => { throw failure }, 8), (error) => error === failure)
})

test('numeric overflow fails explicitly rather than producing incomparable stack heights', () => {
  assert.throws(
    () => packMeasuredSetBonusCards([Number.MAX_VALUE, Number.MAX_VALUE, Number.MAX_VALUE], (height) => height, 0),
    { name: 'RangeError', message: 'Measured set bonus stack height exceeds the finite numeric range.' },
  )
})

test('both set-bonus occurrences share the canonical radius and dense inline gap sources', () => {
  const tags = setBonusCardTags()
  assert.ok(tags.some((tag) => /v-for="bonus in leftSetBonusCards"/.test(tag)))
  assert.ok(tags.some((tag) => /v-for="bonus in rightSetBonusCards"/.test(tag)))
  for (const tag of tags) {
    assert.match(tag, /^<DcColoredFrost\b/)
    assert.match(tag, /as="article"/)
    assert.match(tag, /radius="action"/)
    assert.match(tag, /\spressable(?:\s|>)/)
    assert.match(tag, /:profile="SET_BONUS_ACCENT_PROFILE"/)
    assert.match(tag, /accent-level="asserted"/)
    assert.doesNotMatch(tag, /frost-subpanel|frost-colored|data-liquid-emitter/)
  }
  assert.doesNotMatch(cssRule('.set-bonus-card'), /\b(?:border|border-radius|background|box-shadow)\s*:/)
  assert.equal((app.match(/class="dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-4"/g) || []).length, 2)
  assert.match(geometryRule('.character-layout'), /padding-inline:\s*calc\(var\(--bp-geo-center-inset-left\) - var\(--dc-liquid-edge-reserve\)\) calc\(var\(--bp-geo-center-inset-right\) - var\(--dc-liquid-edge-reserve\)\);/)
  assert.doesNotMatch(cssRule('.character-layout'), /var\(--scroll-edge\)/)
  assert.doesNotMatch(cssRule('.character-stage'), /padding-bottom:\s*var\(--dc-space-panel\);/)
})

test('Bonus hosts reserve the canonical panel inset outside the scroll while the footer stays independent', () => {
  const stage = cssRule('.character-stage') + geometryRule('.character-stage')
  const layout = cssRule('.character-layout') + geometryRule('.character-layout')
  const host = cssRule('.set-bonus-host')
  const leftHost = geometryRule('.set-bonus-host.left')
  const rightHost = geometryRule('.set-bonus-host.right')
  const viewport = cssRule('.set-bonus-scroll-viewport')
  const stack = cssRule('.set-bonus-stack')
  const footer = cssRule('.spell-preview-action')
  const stageMarkup = sourceRegion(app, '<div class="character-stage">', '      </section>\n\n      <aside class="stats-panel')
  const measure = sourceRegion(app, 'function measureSetBonusCards()', 'function scheduleSetBonusMeasurement()')

  assert.match(packageJson, /"@dofus-companion\/ui":\s*"git\+ssh:\/\/git@github\.com\/jdtaccounts-create\/DofusCompanionUI\.git#91c56a8dc7eb675af34ddf34f70c7f6c9e5dde57"/)
  assert.match(packageLock, /"resolved":\s*"git\+ssh:\/\/git@github\.com\/jdtaccounts-create\/DofusCompanionUI\.git#91c56a8dc7eb675af34ddf34f70c7f6c9e5dde57"/)
  assert.doesNotMatch(app, /DcExperimentalEdgeBlurScrollArea|@dofus-companion\/ui\/experimental|:edge-depth|:max-blur|:edge-fade-depth/)
  assert.match(app, /<div class="set-bonus-host left dc-geometry-context" :style="uiGeometryStyle">\s*<DcScrollArea class="set-bonus-scroll-viewport" label="Bonus de panoplie gauche" visual-cue="edge-fade">\s*<aside v-if="leftSetBonusCards\.length" class="set-bonus-stack left"/)
  assert.match(app, /<div class="set-bonus-host right dc-geometry-context" :style="uiGeometryStyle">\s*<DcScrollArea class="set-bonus-scroll-viewport" label="Bonus de panoplie droite" visual-cue="edge-fade">\s*<aside v-if="rightSetBonusCards\.length" class="set-bonus-stack right"/)
  for (const tag of app.match(/<DcScrollArea\b[^>]*visual-cue="edge-fade"[^>]*>/g) ?? []) {
    assert.doesNotMatch(tag, /viewport-tabbable/, 'edge-fade owns the no-Tab policy without local opt-outs')
  }
  assert.match(stage, /grid-template-columns:\s*minmax\(0, 1fr\);/)
  assert.match(stage, /grid-template-rows:\s*subgrid;/)
  assert.match(stage, /grid-row:\s*3\s*\/\s*-1;/)
  assert.match(stage, /padding-bottom:\s*0;/)
  assert.doesNotMatch(stage, /padding-bottom:\s*var\(--dc-space-panel\);/)
  assert.match(layout, /grid-column:\s*1;/)
  assert.match(layout, /grid-row:\s*1\s*\/\s*-1;/)
  assert.match(layout, /height:\s*100%;/)
  assert.match(layout, /align-content:\s*start;/)
  assert.match(layout, /grid-template-columns:\s*var\(--bp-geo-center-tracks\);/)
  assert.match(layout, /grid-template-rows:\s*repeat\(6, var\(--build-slot-size\)\);/)
  assert.match(host, /position:\s*absolute;/)
  assert.match(host, /grid-row:\s*auto;/)
  assert.match(host, /width:\s*stretch;/)
  assert.match(host, /height:\s*auto;/)
  assert.match(host, /bottom:\s*var\(--dc-space-panel\);/)
  assert.match(host, /padding:\s*0;/)
  assert.match(host, /overflow:\s*visible;/)
  assert.doesNotMatch(host, /(?:overflow|overflow-y)\s*:\s*(?:auto|scroll|hidden)/)
  assert.doesNotMatch(host, /\b202px\b|--bp-set-bonus-card-width/)
  assert.match(leftHost, /grid-column:\s*1\s*\/\s*2;/)
  assert.match(rightHost, /grid-column:\s*15\s*\/\s*16;/)
  assert.match(viewport, /width:\s*100%;/)
  assert.match(viewport, /height:\s*100%;/)
  assert.match(viewport, /min-width:\s*0;/)
  assert.match(viewport, /min-height:\s*0;/)
  assert.doesNotMatch(viewport, /(?:overflow|scrollbar|filter)\s*:/)
  assert.doesNotMatch(layout, /(?:34px|footer)/i) // border-credit calc is required; no footer compensation
  assert.doesNotMatch(host, /(?:34px|footer|calc\()/i)
  assert.doesNotMatch(viewport, /(?:34px|footer|calc\()/i)
  assert.doesNotMatch(styles, /set-bonus[^\n{]*\{[^}]*mask-image/s)
  assert.doesNotMatch(styles, /set-bonus[^\n{]*\{[^}]*edge-fade/s)
  assert.doesNotMatch(stack, /grid-(?:row|column)\s*:/)
  assert.doesNotMatch(styles, /^\.set-bonus-stack\.(?:left|right)\s*\{/m)
  assert.match(stageMarkup, /<q-btn\s+class="spell-preview-action"/)
  assert.match(footer, /grid-column:\s*1;/)
  assert.match(footer, /grid-row:\s*4;/)
  assert.match(footer, /margin-bottom:\s*var\(--dc-space-panel\);/)
  assert.doesNotMatch(`${stage}\n${layout}\n${host}\n${viewport}\n${footer}`, /\b14px\b/)
  assert.ok(stageMarkup.indexOf('</DcScrollArea>') < stageMarkup.indexOf('<q-btn'), 'The footer must remain outside both scroll viewports.')
  assert.match(measure, /layout\?\.querySelector<HTMLElement>\('\.set-bonus-stack'\)/)
  assert.match(measure, /layout\.querySelectorAll<HTMLElement>\('\.set-bonus-card'\)/)
})

test('stable Bonus Pano fade removes blur markers but preserves the D4 image track and grayscale raster', () => {
  const imageFragment = cssRule('.set-bonus-item-fragment')
  const grayscaleImage = cssRule('.set-bonus-items > .set-bonus-item:not(.equipped).set-bonus-item--image img')

  assert.equal((app.match(/<h3>\{\{ bonus\.itemSet\.name \}\}<\/h3>/g) || []).length, 2)
  assert.equal((app.match(/<span>\{\{ bonus\.equippedCount \}\} \/ \{\{ bonus\.itemCount \}\}<\/span>/g) || []).length, 2)
  assert.equal((app.match(/class="set-bonus-item-fragment"/g) || []).length, 2)
  assert.equal((app.match(/<b v-else>\{\{ entry\.item\.name\.slice\(0, 1\) \}\}<\/b>/g) || []).length, 2)
  assert.doesNotMatch(app, /data-dc-experimental-edge-blur-fragment/)
  assert.match(imageFragment, /width:\s*var\(--bp-set-bonus-item-image-size\);/)
  assert.match(imageFragment, /height:\s*var\(--bp-set-bonus-item-image-size\);/)
  assert.doesNotMatch(imageFragment, /filter\s*:/)
  assert.match(grayscaleImage, /filter:\s*grayscale\(var\(--dc-deemphasized-grayscale\)\);/)
  assert.doesNotMatch(styles, /filter:\s*grayscale\([^)]*\)\s*blur\(/)
})

test('the view delegates packing to measured heights and the resolved CSS gap without a legacy estimator', () => {
  const layout = sourceRegion(app, 'const setBonusMeasurements =', 'const slotItems =')
  const columns = sourceRegion(layout, 'const setBonusColumns =', 'const leftSetBonusCards =')
  const measure = sourceRegion(layout, 'function measureSetBonusCards()', 'function scheduleSetBonusMeasurement()')

  assert.match(app, /import\s*\{\s*packMeasuredSetBonusCards\s*\}\s*from\s*'\.\/compositions\/setBonusLayout'/)
  assert.match(columns, /packMeasuredSetBonusCards\(\s*setBonusCards\.value,\s*\(bonus\)\s*=>\s*measurements\.heights\.get\(bonus\.itemSet\.id\)!,\s*measurements\.gap,?\s*\)/)
  assert.match(measure, /getComputedStyle\(stack\)\.rowGap/)
  assert.match(measure, /Number\(card\.dataset\.setId\),\s*card\.getBoundingClientRect\(\)\.height/)
  assert.doesNotMatch(layout, /estimateHeight|bonus\.items\.length\s*\*|bonus\.effects\.length\s*\*/)
})

test('bootstrap mounts every card while any rendered measurement is missing', () => {
  const columns = sourceRegion(app, 'const setBonusColumns =', 'const leftSetBonusCards =')
  assert.match(columns, /!measurements\s*\|\|\s*setBonusCards\.value\.some\(\(bonus\)\s*=>\s*!measurements\.heights\.has\(bonus\.itemSet\.id\)\)/)
  assert.match(columns, /return\s*\[\[\.\.\.setBonusCards\.value\],\s*\[\]\]/)
  assert.doesNotMatch(columns, /\.slice\(|\.splice\(|maxHeight|heightBudget/)
})

test('post-render observation follows both stacks and reattaches to reparented cards', () => {
  const observe = sourceRegion(app, 'function observeSetBonusCards()', 'const slotItems =')
  const mounted = sourceRegion(app, 'onMounted(async () => {', 'onBeforeUnmount(() => {')
  assert.match(mounted, /setBonusResizeObserver\s*=\s*new ResizeObserver\(scheduleSetBonusMeasurement\)/)
  assert.match(mounted, /observeSetBonusCards\(\)/)
  assert.match(observe, /setBonusResizeObserver\?\.disconnect\(\)/)
  assert.match(observe, /setBonusResizeObserver\?\.observe\(layout\)/)
  assert.match(observe, /querySelectorAll<HTMLElement>\('\.set-bonus-card'\)\.forEach\(\(card\)\s*=>\s*setBonusResizeObserver\?\.observe\(card\)\)/)
  assert.match(observe, /watch\(\[setBonusCards,\s*setBonusColumns,\s*characterLayout\],\s*observeSetBonusCards,\s*\{\s*flush:\s*'post'\s*\}\)/)
})

test('measurement feedback is coalesced and observer work is cancelled on unmount', () => {
  const measure = sourceRegion(app, 'function measureSetBonusCards()', 'function scheduleSetBonusMeasurement()')
  const schedule = sourceRegion(app, 'function scheduleSetBonusMeasurement()', 'function observeSetBonusCards()')
  const unmount = sourceRegion(app, 'onBeforeUnmount(() => {', '</script>')
  assert.match(measure, /previous\?\.gap\s*===\s*gap\s*&&\s*previous\.heights\.size\s*===\s*heights\.size/)
  assert.match(measure, /\.every\(\(\[id,\s*height\]\)\s*=>\s*previous\.heights\.get\(id\)\s*===\s*height\)\)\s*return/)
  assert.match(schedule, /if\s*\(setBonusMeasurementFrame\)\s*return/)
  assert.match(schedule, /setBonusMeasurementFrame\s*=\s*requestAnimationFrame\(\(\)\s*=>\s*\{\s*setBonusMeasurementFrame\s*=\s*0\s*measureSetBonusCards\(\)/)
  assert.match(unmount, /setBonusResizeObserver\?\.disconnect\(\)/)
  assert.match(unmount, /if\s*\(setBonusMeasurementFrame\)\s*cancelAnimationFrame\(setBonusMeasurementFrame\)/)
})

test('both cards preserve click and Enter activation while supporting Space without window drag', () => {
  for (const tag of setBonusCardTags()) {
    assert.match(tag, /role="button"/)
    assert.match(tag, /tabindex="0"/)
    assert.match(tag, /@click\.stop="openItemSet\(bonus\.itemSet\.id, \$event\)"/)
    assert.match(tag, /@keydown\.enter\.prevent="openItemSet\(bonus\.itemSet\.id, \$event\)"/)
    assert.match(tag, /@keydown\.space\.prevent(?:\s|>)/)
    assert.match(tag, /@keyup\.space\.prevent="openItemSet\(bonus\.itemSet\.id, \$event\)"/)
  }
  const dragSelectors = sourceRegion(app, 'const TAURI_WINDOW_INTERACTIVE_SELECTOR =', 'const hasDismissibleSurfaceOpen =')
  const dragHandler = sourceRegion(app, 'function handleTauriWindowPointerDown(', 'async function enableTauriWindowShell(')
  assert.match(dragSelectors, /'\[role="button"\]'/)
  assert.match(dragHandler, /if\s*\(event\.target\.closest\(TAURI_WINDOW_INTERACTIVE_SELECTOR\)\)\s*return/)
})

test('real Bonus Pano cards resolve their dynamic set colour through the generic Frost profile', () => {
  const profile = sourceRegion(app, 'function setBonusAccentProfile()', 'type BuildClearScope =')
  assert.match(profile, /source: 'set-dominant'/)
  assert.match(profile, /css: 'var\(--bp-accent-color, var\(--set-accent\)\)'/)
  assert.doesNotMatch(profile, /rgb\(|background|border|box-shadow|radius|strength|emitter/i)
  assert.doesNotMatch(styles, /\.set-bonus-card\.frost-subpanel\.frost-colored/)
})

test('Bonus Pano D2 consumes the canonical text roles without changing its layout contract', () => {
  const title = cssRule('.set-bonus-card h3')
  const counter = cssRule('.set-bonus-card header > span')
  const negativeValue = cssRule('.set-bonus-effects .tone-negative strong')
  const formatNumber = sourceRegion(app, 'function formatEffectNumber(', 'function formatGlobalForgemagieAmount(')
  const formatAmount = sourceRegion(app, 'function effectDisplayAmount(', 'function effectRangeLabel(')

  assert.match(title, /color:\s*var\(--dc-gray-245-005\);/)
  assert.match(title, /font:\s*var\(--dc-type-heading\);/)
  assert.doesNotMatch(title, /line-height:/)
  assert.doesNotMatch(title, /font-size|font-weight|var\(--text\)/)

  assert.match(counter, /color:\s*var\(--dc-gray-165-045\);/)
  assert.match(counter, /font:\s*var\(--dc-type-data\);/)
  assert.match(counter, /font-variant-numeric:\s*tabular-nums;/)
  assert.match(counter, /white-space:\s*nowrap;/)
  assert.doesNotMatch(counter, /font-size|font-weight|line-height|var\(--count\)/)

  assert.match(app, /class="dc-dense-data-value dc-dense-stat-line__value">\{\{ setBonusEffectDisplayAmount\(effect\) \}\}<\/strong>/)
  assert.match(app, /class="dc-dense-data-label dc-dense-stat-line__label">\{\{ setBonusEffectDisplayName\(effect\) \}\}<\/b>/)
  assert.match(negativeValue, /color:\s*var\(--dc-data-state-negative\);/)
  assert.doesNotMatch(negativeValue, /danger|#ff4d5f/i)

  assert.match(formatNumber, /quantityFormatter\.format\(Math\.round\(Number\(value\) \|\| 0\)\)/)
  assert.doesNotMatch(formatNumber, /['"]\+['"]|\+\$\{/)
  assert.match(formatAmount, /const suffix = effectUsesPercent\(effect\) \? '%' : ''/)
  assert.match(formatAmount, /return `\$\{formatEffectNumber\(value\)\}\$\{suffix\}`/)
  assert.match(app, /function effectToneForValue\(value: number\): string \{\s*return value < 0 \? 'negative' : 'positive'/)
})

test('Bonus Pano D3 uses capacity-4 and the shared icon-first grammar with no sign placeholder', () => {
  const effectRows = [...app.matchAll(/<div class="set-bonus-effects">\s*<span[^>]*>([\s\S]*?)<\/span>\s*<\/div>/g)]

  assert.equal(effectRows.length, 2, 'Both rendered set-bonus stacks must retain the same D3 row structure.')
  for (const [, row] of effectRows) {
    const iconIndex = row.indexOf('<span class="dc-dense-stat-line__icon">')
    const fallbackIndex = row.indexOf('<span v-else class="set-bonus-stat-fallback" aria-hidden="true">•</span>')
    const valueIndex = row.indexOf('<strong class="dc-dense-data-value dc-dense-stat-line__value">{{ setBonusEffectDisplayAmount(effect) }}</strong>')
    const labelIndex = row.indexOf('<b class="dc-dense-data-label dc-dense-stat-line__label">{{ setBonusEffectDisplayName(effect) }}</b>')
    assert.ok(iconIndex >= 0 && fallbackIndex > iconIndex && valueIndex > fallbackIndex && labelIndex > valueIndex)
    assert.doesNotMatch(row, /effectDisplayAmount|effectDisplayName/)
    assert.doesNotMatch(row, /sign|minus|padding-left|margin-left|::before|&nbsp;/i)
  }

  const formatNumber = sourceRegion(app, 'function formatEffectNumber(', 'function formatGlobalForgemagieAmount(')
  const percentRule = sourceRegion(app, 'function effectUsesPercent(', 'function setBonusEffectDisplayAmount(')
  const bonusAmount = sourceRegion(app, 'function setBonusEffectDisplayAmount(', 'function setBonusEffectDisplayName(')
  const bonusLabel = sourceRegion(app, 'function setBonusEffectDisplayName(', 'function effectDisplayAmount(')
  const effectBlockStart = styles.lastIndexOf('\n.set-bonus-effects {')
  const effectBlock = styles.slice(effectBlockStart, styles.indexOf('}', effectBlockStart) + 1)

  assert.ok(effectBlockStart >= 0, 'Missing the dedicated Bonus Pano effects block.')
  assert.match(effectBlock, /Bounded Data capacity-4 \(36px at reference\)/)
  assert.match(app, /data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-4"/)
  assert.doesNotMatch(styles, /grid-template-columns:\s*16px\s+(?:27px|30px)/)
  assert.doesNotMatch(styles, /--dc-dense-stat-value-track-width|--bp-set-bonus-value-track-width/)
  assert.match(app, /const quantityFormatter = new Intl\.NumberFormat\('fr-FR'\)/)
  assert.match(formatNumber, /quantityFormatter\.format\(Math\.round\(Number\(value\) \|\| 0\)\)/)
  assert.match(bonusAmount, /return effect\.effectId === 795 \? '' : formatEffectNumber\(effectValue\(effect\)\)/)
  assert.doesNotMatch(bonusAmount, /%|effectUsesPercent|is_in_percent/)
  assert.match(bonusLabel, /const prefix = effectUsesPercent\(effect\) \? '% ' : ''/)
  assert.match(bonusLabel, /return `\$\{prefix\}\$\{effectDisplayName\(effect\)\}`/)
  assert.doesNotMatch(bonusLabel, /is_in_percent/)
  assert.match(percentRule, /keyword\.endsWith\('ElementResistPercent'\)/)
  assert.match(percentRule, /keyword === 'criticalHit'/)
  assert.match(percentRule, /keyword\.startsWith\('dealtDamageMultiplier'\)/)
  assert.match(percentRule, /keyword\.startsWith\('receivedDamageMultiplier'\)/)
  const negativeAmount = new Intl.NumberFormat('fr-FR').format(-60)
  assert.equal(negativeAmount, '-60')
  assert.deepEqual([...negativeAmount].map((character) => character.codePointAt(0)), [0x2D, 0x36, 0x30])
})

test('Bonus Pano item initial consumes canonical text without changing its defensive geometry', () => {
  const fallback = cssRule('.set-bonus-items b')
  const shell = cssRule('.set-bonus-items > .set-bonus-item')
  assert.equal((app.match(/<b v-else>\{\{ entry\.item\.name\.slice\(0, 1\) \}\}<\/b>/g) || []).length, 2)
  assert.match(fallback, /font:\s*var\(--dc-type-body\);/)
  assert.match(fallback, /color:\s*var\(--dc-gray-165-045\);/)
  assert.deepEqual([...fallback.matchAll(/([\w-]+)\s*:/g)].map((match) => match[1]), ['color', 'font'])
  assert.match(shell, /color:\s*var\(--dc-gray-165-045\);/)
  assert.doesNotMatch(`${fallback}\n${shell}`, /var\(--muted\)|font-size|font-weight|line-height|translate|margin-top/)
  assert.match(shell, /display:\s*grid;/)
  assert.match(shell, /place-items:\s*center;/)
  assert.match(shell, /padding:\s*3px;/)
  assert.match(shell, /inline-size:\s*var\(--bp-set-bonus-mini-slot-size\);/)
  assert.match(shell, /block-size:\s*var\(--bp-set-bonus-mini-slot-size\);/)
})

test('Bonus Pano stat fallback is decorative canonical text inside the existing icon track', () => {
  const effectRows = [...app.matchAll(/<div class="set-bonus-effects">\s*<span[^>]*>([\s\S]*?)<\/span>\s*<\/div>/g)]
  assert.equal(effectRows.length, 2)
  for (const [markup, row] of effectRows) {
    assert.match(markup, /data-dense-stat-line-icon-track="dense"/)
    assert.match(row, /<span class="dc-dense-stat-line__icon">\s*<img v-if="effectIconUrl\(effect\)" :src="effectIconUrl\(effect\)" alt="">\s*<span v-else class="set-bonus-stat-fallback" aria-hidden="true">•<\/span>/)
    assert.match(row, /<b class="dc-dense-data-label dc-dense-stat-line__label">\{\{ setBonusEffectDisplayName\(effect\) \}\}<\/b>/)
    assert.doesNotMatch(row, /stat-dot|aria-label|role="img"/)
  }
  const fallback = cssRule('.set-bonus-effects .set-bonus-stat-fallback')
  assert.match(fallback, /font:\s*var\(--dc-type-data\);/)
  assert.match(fallback, /color:\s*var\(--dc-gray-165-045\);/)
  assert.deepEqual([...fallback.matchAll(/([\w-]+)\s*:/g)].map((match) => match[1]), ['font', 'color'])
  assert.doesNotMatch(styles, /\.set-bonus-effects[^{}]*\.stat-dot/)
  assert.equal((app.match(/<b v-else>\{\{ entry\.item\.name\.slice\(0, 1\) \}\}<\/b>/g) || []).length, 2, 'Item initial fallbacks must not become stat bullets.')
})

test('Bonus Pano canonical geometry derives its fixed card width and keeps the approved Frost material states', () => {
  const card = cssRule('.set-bonus-card') + geometryRule('.set-bonus-card')
  const stage = cssRule('.character-stage') + geometryRule('.character-stage')
  const layout = cssRule('.character-layout') + geometryRule('.character-layout')
  const header = cssRule('.set-bonus-card > header')
  const title = cssRule('.set-bonus-card h3')
  const items = cssRule('.set-bonus-items') + geometryRule('.set-bonus-items')
  const effects = lastCssRule('.set-bonus-effects')
  const miniCase = cssRule('.set-bonus-items > .set-bonus-item')
  const imageMiniCase = cssRule('.set-bonus-items > .set-bonus-item.set-bonus-item--image')
  const image = cssRule('.set-bonus-items > .set-bonus-item.set-bonus-item--image img')
  const attenuatedImage = cssRule('.set-bonus-items > .set-bonus-item:not(.equipped).set-bonus-item--image img')
  const miniCases = [...app.matchAll(/<DcColoredFrost\s+v-for="entry in bonus\.items"[\s\S]*?<\/DcColoredFrost>/g)].map(([caseMarkup]) => caseMarkup)

  assert.match(stage, /--bp-set-bonus-mini-slot-size:\s*var\(--bp-geo-mini\);/)
  assert.match(stage, /--bp-set-bonus-item-image-size:\s*var\(--bp-geo-s32\);/)
  assert.equal(geometryStyles.match(/--bp-set-bonus-mini-slot-size\s*:/g)?.length, 1)
  assert.equal(geometryStyles.match(/--bp-set-bonus-item-image-size\s*:/g)?.length, 1)
  const reference = deriveBuildGeometry(1920, Number(sharedUiCss.match(/--dc-item-media-primary-size-48:\s*([0-9.]+)px/)?.[1]))
  assert.equal(reference.bonus, 4 * reference.mini + reference.bonusSpaces.reduce((a,b) => a+b, 0))
  assert.deepEqual([reference.bonus, reference.mini, reference.variables['--bp-geo-s32']], [200, 40, '32px'])
  assert.match(stage, /--bp-set-bonus-card-width:\s*var\(--bp-geo-bonus\);/)
  assert.match(layout, /grid-template-columns:\s*var\(--bp-geo-center-tracks\);/)
  assert.doesNotMatch(layout, /minmax\(148px, 198px\)|\b74px\b/)
  assert.match(card, /gap:\s*var\(--dc-space-content\);/)
  assert.match(card, /padding:\s*calc\(var\(--bp-geo-bonus-inset-left\) - var\(--dc-material-border-width\)\) calc\(var\(--bp-geo-bonus-inset-right\) - var\(--dc-material-border-width\)\);/)
  assert.match(card, /box-sizing:\s*border-box;/)
  assert.doesNotMatch(card, /(?:^|[;\n])\s*(?:height|min-height|inline-size|width)\s*:/)
  assert.match(header, /align-items:\s*baseline;/)
  assert.match(header, /gap:\s*var\(--dc-space-content\);/)
  assert.doesNotMatch(title, /white-space\s*:\s*nowrap|overflow-wrap\s*:/)
  assert.match(items, /grid-template-columns:\s*var\(--bp-geo-bonus-tracks\);/)
  assert.match(items, /gap:\s*var\(--dc-space-content\);/)
  const removedLegacyToken = '--dc-' + 'disabled' + '-opacity'
  assert.match(effects, /gap:\s*var\(--dc-dense-stat-row-gap\);/)
  assert.doesNotMatch(effects, /(?:gap|row-gap):\s*4px;/)
  assert.doesNotMatch(effects, /border-top|padding-top/)

  assert.match(miniCase, /D4 : DcColoredFrost possède la matière/)
  assert.match(miniCase, /box-sizing:\s*border-box;/)
  assert.match(miniCase, /inline-size:\s*var\(--bp-set-bonus-mini-slot-size\);/)
  assert.match(miniCase, /block-size:\s*var\(--bp-set-bonus-mini-slot-size\);/)
  assert.doesNotMatch(miniCase, /aspect-ratio/)
  assert.match(miniCase, /padding:\s*3px;/)
  assert.doesNotMatch(miniCase, /\b(?:border|background|border-radius|box-shadow)\s*:/)
  assert.match(imageMiniCase, /padding:\s*0;/)
  assert.match(image, /width:\s*var\(--bp-set-bonus-item-image-size\);[\s\S]*?height:\s*var\(--bp-set-bonus-item-image-size\);/)
  assert.doesNotMatch(styles, /(?:^|\n)\.set-bonus-items > \.set-bonus-item:not\(\.equipped\)\s*\{[^}]*filter\s*:/s)
  assert.match(attenuatedImage, /filter:\s*grayscale\(var\(--dc-deemphasized-grayscale\)\);/)
  assert.match(attenuatedImage, /transition:\s*filter var\(--dc-state-transition-duration\) var\(--dc-state-transition-easing\);/)
  assert.doesNotMatch(attenuatedImage, /\.16s|160ms|transition-(?:property|duration|timing-function)\s*:/)
  assert.doesNotMatch(attenuatedImage, /grayscale\(\.?8(?:2)?\)/)
  assert.doesNotMatch(attenuatedImage, /brightness|opacity\s*:/)
  assert.ok(!styles.includes(removedLegacyToken))
  assert.doesNotMatch(styles, /\.set-bonus-items > \.set-bonus-item:not\(\.equipped\) > :is\(img, b\)/)
  assert.doesNotMatch(styles, /\.set-bonus-items > \.set-bonus-item\.equipped[^\{]*\{[^}]*filter\s*:/s)
  assert.equal(miniCases.length, 2, 'Both Bonus Pano stacks must use the same D3.7a Frost shell.')
  for (const miniCaseMarkup of miniCases) {
    assert.match(miniCaseMarkup, /as="span"/)
    assert.match(miniCaseMarkup, /class="set-bonus-item"/)
    assert.match(miniCaseMarkup, /radius="compact"/)
    assert.match(miniCaseMarkup, /:profile="SET_BONUS_ACCENT_PROFILE"/)
    assert.match(miniCaseMarkup, /:accent-level="entry\.equipped \? 'asserted' : 'tinted'"/)
    assert.match(miniCaseMarkup, /set-bonus-item--image/)
    assert.doesNotMatch(miniCaseMarkup, /(?:\bdisabled\b|aria-disabled)/)
  }
  assert.doesNotMatch(styles, /--dc-space-compact-inset/)
})

test('the three-colour legendary profile stays inside the common DcColoredFrost material pipeline', () => {
  const profiles = sourceRegion(app, 'function legendaryAccentProfile(', 'type BuildClearScope =')
  const slotProfiles = sourceRegion(app, 'function slotAccentProfile(', 'function slotAccentLevel(')
  assert.match(profiles, /var\(--dc-legendary-cyan\)[\s\S]*?var\(--dc-legendary-neutral\)[\s\S]*?var\(--dc-legendary-pink\)/)
  assert.match(slotProfiles, /if \(isLegendaryItem\(item\)\) return LEGENDARY_ACCENT_PROFILE/)
  assert.doesNotMatch(profiles, /rimTopology|perimeter|renderer|mask/i)
  assert.doesNotMatch(slotProfiles, /rimTopology|perimeter|renderer|mask/i)
  assert.doesNotMatch(app, /BonusPanoSurfaceComparison|BonusLegendaryRimTopology|perimeter-continuous|perimeter-pieces/)
})

test('the DEV bridge never substitutes witness equipment, catalogue data, or Bonus Pano material', () => {
  const comparison = sourceRegion(app, 'const setBonusCards = computed', 'const setBonusMeasurements =')
  const candidates = readFileSync(new URL('../src/dev/bonusPanoSurfaceComparison.ts', import.meta.url), 'utf8')
  assert.match(comparison, /setBonuses\.value\.map/)
  assert.match(comparison, /equipped\.value\.some/)
  assert.doesNotMatch(app, /bonusSurfaceEquipment|bonusSurfaceBonuses|bonusSurfaceSampleItems|loadBonusSurfaceComparisonCatalog|bonusSurfaceProps|bonusSurfaceUsesCanonical/)
  assert.doesNotMatch(candidates, /sampleItemIds|CatalogData|CatalogItem|loadStoredCatalog|applyCuratedOverrides|BONUS_MULTI_EMISSION_STRENGTH_SCALE/)
})

test('reparenting restores only the lost card focus by identity after render without stealing focus or scrolling', () => {
  const measure = sourceRegion(app, 'function measureSetBonusCards()', 'function scheduleSetBonusMeasurement()')
  assert.match(measure, /document\.activeElement instanceof HTMLElement/)
  assert.match(measure, /document\.activeElement\.matches\('\.set-bonus-card'\)\s*&&\s*layout\.contains\(document\.activeElement\)/)
  assert.ok(measure.indexOf('const focusedCard =') < measure.indexOf('setBonusMeasurements.value = { heights, gap }'))
  assert.match(measure, /if\s*\(focusedCard\)\s*void nextTick\(\(\)\s*=>/)
  assert.match(measure, /if\s*\(focusedCard\.isConnected\s*\|\|\s*document\.activeElement\s*!==\s*document\.body\)\s*return/)
  assert.match(measure, /\.find\(\(card\)\s*=>\s*card\.dataset\.setId\s*===\s*focusedCard\.dataset\.setId\)\?\.focus\(\{\s*preventScroll:\s*true\s*\}\)/)
})

test('Phase 2 consumes the published shared 48px media metric without changing Search projection', () => {
  const sharedPin = 'git+https://github.com/jdtaccounts-create/DofusCompanionUI.git#91c56a8dc7eb675af34ddf34f70c7f6c9e5dde57'
  const metric = '--dc-item-media-primary-size-48'
  const sharedReference = sharedUiCss.match(new RegExp(`${metric}:\\s*([0-9.]+)px`))
  assert.ok(sharedReference, 'the pinned shared stylesheet exposes the media reference')
  assert.ok(DC_GEOMETRY_METRIC_PROPERTIES.includes(metric as typeof DC_GEOMETRY_METRIC_PROPERTIES[number]))
  assert.equal(Number(sharedReference[1]), 48)
  assert.equal(JSON.parse(packageJson).dependencies['@dofus-companion/ui'], sharedPin)
  assert.equal(JSON.parse(packageLock).packages[''].dependencies['@dofus-companion/ui'], sharedPin)

  const dialogStyle = sourceRegion(app, 'const activeItemSetDialogStyle = computed', 'const equipmentReplacementDialogStyle = computed')
  assert.match(dialogStyle, /--item-set-piece-columns/)
  assert.match(dialogStyle, /--item-set-piece-card-width/)
  assert.doesNotMatch(dialogStyle, /--item-set-piece-card-width[^\n]*260|--item-set-piece-card-width[^\n]*320/)
  assert.match(app, /deriveSearchCardRowGeometry\(width, pending\.candidates\.length, readUiReferencePixels\('--dc-item-media-primary-size-48'\)\)/)
  for (const [width, projected] of [[1920, 48], [2560, 64], [3840, 96]]) {
    const geometry = deriveBuildGeometry(width!, Number(sharedReference[1]))
    assert.equal(geometry.variables['--bp-geo-s48'], `${projected}px`)
  }

  const mediaRules = [...styles.matchAll(/(?:^|\n)(\.item-set-piece-card[^\{]*)\{([^}]*)\}/g)]
    .map(([, selector, declarations]) => `${selector}{${declarations}}`).join('\n')
  assert.match(mediaRules, /grid-template-columns:\s*var\(--bp-geo-s48\)\s+max-content/)
  assert.match(styles, /\.item-set-dialog-card\.is-measured\s+\.item-set-piece-card\s*\{[^}]*grid-template-columns:\s*var\(--bp-geo-s48\)\s+minmax\(0,\s*1fr\)/)
  assert.match(styles, /\.item-set-piece-card\s*>\s*img,\s*\.item-set-piece-card\s*>\s*\.image-fallback\s*\{[^}]*width:\s*var\(--bp-geo-s48\);[^}]*height:\s*var\(--bp-geo-s48\);/)
  assert.doesNotMatch(mediaRules, /52px|54px|min-height\s*:\s*82px|height\s*:\s*66px|min-height\s*:\s*66px/)

  const grid = lastCssRule('.item-set-piece-grid')
  const shell = lastCssRule('.dc-liquid-overlay.item-set-equipment-envelope')
  const header = lastCssRule('.item-set-dialog-head')
  const title = lastCssRule('.item-set-dialog-title')
  const titleText = lastCssRule('.item-set-dialog-head h2')
  assert.match(mediaRules, /gap:\s*var\(--dc-space-content\)/)
  assert.match(grid, /gap:\s*var\(--dc-space-content\)/)
  assert.match(shell, /grid-template-rows:\s*auto minmax\(0,\s*1fr\)/)
  assert.match(app, /<DcLiquidOverlay class="item-set-equipment-envelope"[^>]*style="--dc-surface-radius: var\(--dc-radius-envelope\)"/)
  assert.doesNotMatch(shell, /border(?:-radius)?:|background:|box-shadow:/)
  assert.doesNotMatch(shell, /height:\s*var\(--item-set-dialog-height/)
  assert.doesNotMatch(header, /(?:min-)?height\s*:\s*34px|40px/)
  assert.match(header, /padding:\s*0/)
  assert.match(title, /width:\s*calc-size\(max-content,\s*round\(up,\s*size,\s*2px\)\)/)
  assert.match(title, /height:\s*var\(--dc-action-control-size\)/)
  assert.match(title, /max-width:\s*100%/)
  assert.doesNotMatch(title, /max-width:\s*min\(360px/)
  assert.match(app, /class="item-set-dialog-title"[^>]*style="--dc-surface-radius: var\(--dc-radius-internal\)"/)
  assert.match(titleText, /font:\s*var\(--dc-type-heading\)/)
  assert.match(app, /class="item-set-dialog-close" density="dense" dense flat icon="close"[^>]*style="--dc-surface-radius: var\(--dc-radius-internal\)"/)
  assert.match(app, /:data-dc-overlay-plane="itemSetOpenedFromReplacement \? 'contextual' : undefined"/)
})
