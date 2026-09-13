import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { characteristicFilterAccessibleName, clickCharacteristicFilter, wheelCharacteristicFilter, type CharacteristicFilterState } from '../src/compositions/characteristicFieldButton'

const neutral: CharacteristicFilterState = { kind: 'neutral', value: null }
const excluded: CharacteristicFilterState = { kind: 'excluded', value: null }
const numeric = (value: number): CharacteristicFilterState => ({ kind: 'numeric', value })

test('neutral/exclusion click cycle never creates zero; numeric click erases its value', () => {
  assert.deepEqual(clickCharacteristicFilter(neutral), excluded)
  assert.deepEqual(clickCharacteristicFilter(excluded), neutral)
  for (const value of [-120, 0, 50]) assert.deepEqual(clickCharacteristicFilter(numeric(value)), neutral)
})
test('wheel from neutral or exclusion starts from zero and creates a signed numeric minimum', () => {
  for (const state of [neutral, excluded]) {
    assert.deepEqual(wheelCharacteristicFilter(state, 1), numeric(1))
    assert.deepEqual(wheelCharacteristicFilter(state, -1), numeric(-1))
  }
  assert.deepEqual(wheelCharacteristicFilter(numeric(-119), -1), numeric(-120))
})
test('zero is active; accelerated crossings detent at zero and next event crosses without a timer', () => {
  assert.deepEqual(wheelCharacteristicFilter(numeric(2), -10), numeric(0))
  assert.deepEqual(wheelCharacteristicFilter(numeric(0), -10), numeric(-10))
  assert.deepEqual(wheelCharacteristicFilter(numeric(-2), 10), numeric(0))
  assert.deepEqual(wheelCharacteristicFilter(numeric(0), 10), numeric(10))
  assert.deepEqual(wheelCharacteristicFilter(numeric(1), -1), numeric(0))
  assert.deepEqual(wheelCharacteristicFilter(numeric(-1), 1), numeric(0))
  assert.deepEqual(wheelCharacteristicFilter(neutral, 0), neutral)
  assert.deepEqual(wheelCharacteristicFilter(excluded, Number.NaN), excluded)
})
test('accessible name distinguishes minimum zero, signed values, exclusion and inactive state', () => {
  assert.match(characteristicFilterAccessibleName('Vitalité', neutral), /filtre désactivé/)
  assert.match(characteristicFilterAccessibleName('Vitalité', excluded), /exclusion, caractéristique absente/)
  assert.match(characteristicFilterAccessibleName('Vitalité', numeric(0)), /minimum 0/)
  assert.match(characteristicFilterAccessibleName('Vitalité', numeric(-120), '-120'), /minimum -120/)
})
test('local composition retains common action and value foundations, no background/state override or input', () => {
  const button = readFileSync(new URL('../src/components/CharacteristicFieldButton.vue', import.meta.url), 'utf8')
  assert.match(button, /<button type="button"/)
  assert.match(button, /DC_COMPACT_LABELED_NUMBER_CLASS/)
  assert.match(button, /grid-template-columns: var\(--bp-geo-filter-icon-track\) var\(--bp-geo-filter-value-track\)/)
  assert.match(button, /@wheel\.prevent\.stop/)
  assert.match(button, /data-filter-state='numeric'[^}]+border-color: var\(--success\)/)
  assert.match(button, /data-filter-state='excluded'[^}]+border-color: var\(--dc-danger\)/)
  assert.match(button, /color: var\(--dc-data-state-negative\)/)
  assert.match(button, /dc-type-compact/)
  assert.doesNotMatch(button, /dc-dense-data-value/)
  assert.doesNotMatch(button, /<input|background\s*:|box-shadow\s*:|border-radius\s*:|font-size\s*:|#[0-9a-f]{3,8}\b/i)
})
test('Search preserves descriptor source, existing acceleration/minimum semantics, resets and icon provenance', () => {
  const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
  assert.match(app, /geometryQuickFilterColumns\(itemSearchStatFilters.value\)/)
  assert.match(app, /wheelCharacteristicFilter\(characteristicFilterState\(key\), acceleratedWheelStep\(event\)\)/)
  assert.match(app, /itemSearchExcludedStatKeys\.value\.some\(key => itemSearchStatValue\(item, key\) !== null\)/)
  assert.match(app, /if \(range.min !== null && value < range.min\) return false/)
  assert.match(app, /itemSearchStatRanges\.value = \{\}\s+itemSearchExcludedStatKeys\.value = \[\]/)
  assert.match(app, /if \(file === STAT_ICON_FILES.reflectDamage\) return overviewIconUrl\(file\)/)
  assert.match(app, /class="item-search-stat-columns"/)
  assert.match(app, /icon: overviewIconUrl\(stat.iconFile\)/)
  const setter = app.slice(app.indexOf('function setItemSearchRangeValue'), app.indexOf('function beginItemSearchRangeEdit'))
  assert.match(setter, /itemSearchExcludedStatKeys.value = itemSearchExcludedStatKeys.value.filter/)
})
test('obsolete ten-column prototype and field-height overrides are removed', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  assert.doesNotMatch(css, /\.characteristic-field-(?:grid|column)\s*\{/)
  assert.doesNotMatch(css, /--dc-field-search-height:\s*34px/)
  assert.match(css, /\.item-search-stat-columns/)
})
