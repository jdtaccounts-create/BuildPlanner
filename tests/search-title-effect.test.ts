import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { searchCompactSpecialEffects } from '../src/compositions/searchCompactCard'
import type { SearchRichChoice } from '../src/compositions/searchRichChoice'

test('compact Search omits only ordinary effect 724, preserving namespaced spells and all other effects', () => {
  const rows: SearchRichChoice['specialEffects'] = [
    { id: 'effect-724', description: 'Titre : #3' },
    { id: 'effect-981', description: 'Other cosmetic effect' },
    { id: 'spell-724', name: 'Real named spell', description: 'Complete spell description', icon: 'spell.png' },
    { id: 'effect-999', description: 'Titre : #3' },
    { id: 'effect-1175', description: 'Triggered effect' },
  ]
  const unchanged = structuredClone(rows)
  rows.forEach(Object.freeze)
  Object.freeze(rows)
  const compact = searchCompactSpecialEffects(rows)
  assert.deepEqual(compact, rows.slice(1))
  compact.forEach((row, index) => assert.equal(row, rows[index + 1]))
  assert.deepEqual(rows, unchanged, 'source/detail projection remains complete')
})

test('compact title omission is semantic, not dependent on unresolved text or item ID', () => {
  for (const description of ['Titre : #3', 'Titre : resolved someday', '']) {
    assert.deepEqual(searchCompactSpecialEffects([{ id: 'effect-724', description }]), [])
  }
  assert.deepEqual(searchCompactSpecialEffects([]), [])
  const normal = [{ id: 'spell-1', name: 'Appétit de Crocobur', description: 'Full description' }]
  assert.deepEqual(searchCompactSpecialEffects(normal), normal)
})

test('compact section presence and rows share the filtered projection, without an orphan separator', () => {
  const card = readFileSync(new URL('../src/components/SearchRichItemCard.vue', import.meta.url), 'utf8')
  assert.match(card, /computed\(\(\) => searchCompactSpecialEffects\(props\.choice\.specialEffects\)\)/)
  assert.match(card, /<section v-if="compactSpecialEffects\.length"[^>]*aria-label="Effets spéciaux"/)
  assert.match(card, /v-for="special in compactSpecialEffects"/)
  assert.doesNotMatch(card, /v-(?:if|for)="[^"]*choice\.specialEffects/)
  assert.match(card, /\.search-rich-card__section \+ \.search-rich-card__section/)
  const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
  // Existing full/detail helpers retain both independent namespaces.
  assert.match(app, /`effect-\$\{effect\.effectId\}`/)
  assert.match(app, /`spell-\$\{effect\.spell_id\}`/)
  assert.doesNotMatch(app, /searchCompactSpecialEffects/)
})
