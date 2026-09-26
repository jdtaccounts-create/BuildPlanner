import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import ts from 'typescript'
import { characteristicFilterAccessibleName, clickCharacteristicFilter, normalizeCharacteristicFilterState, SEARCH_CHARACTERISTIC_FILTER_MAX, SEARCH_CHARACTERISTIC_FILTER_MIN, wheelCharacteristicFilter, type CharacteristicFilterState } from '../src/compositions/characteristicFieldButton'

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
test('characteristic-only numeric minima normalize to integers and clamp symmetrically at ±4,000', () => {
  assert.equal(SEARCH_CHARACTERISTIC_FILTER_MIN, -4000)
  assert.equal(SEARCH_CHARACTERISTIC_FILTER_MAX, 4000)
  assert.deepEqual(normalizeCharacteristicFilterState(numeric(4000)), numeric(4000))
  assert.deepEqual(normalizeCharacteristicFilterState(numeric(-4000)), numeric(-4000))
  assert.deepEqual(normalizeCharacteristicFilterState(numeric(4000.4)), numeric(4000))
  assert.deepEqual(normalizeCharacteristicFilterState(numeric(-4000.4)), numeric(-4000))
  assert.deepEqual(normalizeCharacteristicFilterState(numeric(Number.NaN)), numeric(0))
  assert.deepEqual(wheelCharacteristicFilter(numeric(3999), 2), numeric(4000))
  assert.deepEqual(wheelCharacteristicFilter(numeric(-3999), -2), numeric(-4000))
  assert.deepEqual(wheelCharacteristicFilter(numeric(12), 0.4), numeric(12))
  assert.deepEqual(normalizeCharacteristicFilterState(neutral), neutral)
  assert.deepEqual(normalizeCharacteristicFilterState(excluded), excluded)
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
  assert.match(app, /const filters = itemSearchStatFilters\.value/)
  assert.match(app, /if \(!data\.value \|\| !hasCompleteQuickFilterInventory\(filters\)\) return \[\]/)
  assert.match(app, /geometryQuickFilterColumns\(filters\)/)
  assert.match(app, /formattedValue: state\.value === null \? '' : formatEffectNumber\(state\.value\)/)
  assert.match(app, /const quantityFormatter = new Intl\.NumberFormat\('fr-FR'\)/)
  assert.match(app, /function formatEffectNumber\(value: number\): string \{\s+return quantityFormatter\.format\(Math\.round\(Number\(value\) \|\| 0\)\)/)
  assert.match(app, /wheelCharacteristicFilter\(characteristicFilterState\(key\), acceleratedWheelStep\(event\), key !== 'effect:795'\)/)
  assert.match(app, /key === 'effect:795' \? state : normalizeCharacteristicFilterState\(state\)/)
  assert.match(app, /itemSearchExcludedStatKeys\.value\.some\(key => itemSearchStatValue\(item, key\) !== null\)/)
  assert.match(app, /if \(value < range.min\) return false/)
  assert.match(app, /return overviewIconUrl\(effectIconFile\(effect\)\)/)
  assert.match(app, /icon: overviewIconUrl\(stat.iconFile\)/)
  const setter = app.slice(app.indexOf('function applyCharacteristicFilterState'), app.indexOf('function clickCharacteristicField'))
  assert.match(setter, /itemSearchExcludedStatKeys.value = itemSearchExcludedStatKeys.value.filter/)
  assert.match(setter, /normalizeCharacteristicFilterState\(state\)/, 'the app-level state ingress enforces the product bound')
})
test('obsolete ten-column prototype and field-height overrides are removed', () => {
  const css = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  assert.doesNotMatch(css, /\.characteristic-field-(?:grid|column)\s*\{/)
  assert.doesNotMatch(css, /--dc-field-search-height:\s*34px/)
  assert.doesNotMatch(css, /\.item-search-stat-columns/)
})

test('the surviving quick-filter pipeline preserves signed minima, zero, exclusion and per-control reset', () => {
  const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
  const source = ts.createSourceFile('App.ts', app.slice(app.indexOf('<script setup lang="ts">') + 24, app.indexOf('</script>')), ts.ScriptTarget.Latest, true)
  const names = ['characteristicFilterState', 'applyCharacteristicFilterState', 'clearItemSearchStatMinimum', 'matchesItemSearchFilters', 'itemSearchActiveStatMinimums']
  const statements = source.statements.filter(statement => ts.isFunctionDeclaration(statement)
    ? names.includes(statement.name?.text || '')
    : ts.isVariableStatement(statement) && statement.declarationList.declarations.some(d => names.includes(d.name.getText(source))))
  assert.equal(statements.length, names.length)
  const js = ts.transpileModule(statements.map(s => s.getText(source)).join('\n'), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
  const refs = { itemSearchStatMinimums: { value: {} }, itemSearchExcludedStatKeys: { value: [] }, itemSearchStatFilters: { value: [{ key: 'strength' }, { key: 'effect:795' }] }, searchVisibleLimit: { value: 144 } }
  const api = new Function('computed', 'matchesItemSearchTypes', 'itemSearchStatValue', 'GLOBAL_SEARCH_BATCH_SIZE', 'matchesSearchLevelRange', 'searchLevelRange', 'normalizeCharacteristicFilterState', ...Object.keys(refs), js + ';return {characteristicFilterState,applyCharacteristicFilterState,matchesItemSearchFilters};')(
    (get: () => unknown) => ({ get value() { return get() } }), () => true,
    (item: Record<string, number>, key: string) => item[key] ?? null, 72, () => true, {value:{min:1,max:200}}, normalizeCharacteristicFilterState, ...Object.values(refs))
  for (const [key, value] of [['strength', -120], ['strength', 0], ['strength', 300], ['effect:795', 1]] as const) {
    api.applyCharacteristicFilterState(key, numeric(value))
    assert.deepEqual(api.characteristicFilterState(key), numeric(value))
    assert.equal(api.matchesItemSearchFilters({ [key]: value }), true)
    assert.equal(api.matchesItemSearchFilters({ [key]: value + 1 }), true)
    assert.equal(api.matchesItemSearchFilters({ [key]: value - 1 }), false)
    assert.equal(api.matchesItemSearchFilters({}), false)
    api.applyCharacteristicFilterState(key, neutral)
    assert.deepEqual(api.characteristicFilterState(key), neutral)
    assert.equal(api.matchesItemSearchFilters({}), true)
  }
  api.applyCharacteristicFilterState('strength', excluded)
  assert.equal(api.matchesItemSearchFilters({ strength: 0 }), false)
  assert.equal(api.matchesItemSearchFilters({}), true)
  api.applyCharacteristicFilterState('strength', numeric(0))
  assert.deepEqual(refs.itemSearchExcludedStatKeys.value, [])
  assert.equal(api.matchesItemSearchFilters({ strength: 0 }), true)
  api.applyCharacteristicFilterState('strength', numeric(99999))
  assert.deepEqual(api.characteristicFilterState('strength'), numeric(4000))
  api.applyCharacteristicFilterState('strength', numeric(-99999.8))
  assert.deepEqual(api.characteristicFilterState('strength'), numeric(-4000))
  assert.equal(refs.searchVisibleLimit.value, 72)
})
