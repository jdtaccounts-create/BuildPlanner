import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { createEquipmentSearchIndex, searchEquipment } from '../src/domain/build'
import { compactText, normalizeText } from '../src/domain/catalog'
import { CLASS_EQUIPMENT_SEARCH_ALIASES } from '../src/domain/equipmentSearchAliases'
import { loadSpellCatalog } from '../src/data/spellCatalog'
import { createItemSpellReferenceIndex } from '../src/domain/itemSpellModifiers'
import type { CatalogItem, ItemSet } from '../src/domain/types'
import { classItemFixture } from './fixtures/class-items'
import { equipmentSearchSets, ordinarySearchItems } from './fixtures/equipment-search-sets'

const sets: Record<string, ItemSet> = Object.fromEntries(equipmentSearchSets.map(s => [s.id, {
  ...s, name_norm: normalizeText(s.name), compact: compactText(s.name),
}]))
const item = (id: number, name: string, item_set_id?: number, level = 100): CatalogItem => ({
  id, name, item_set_id, level, image_path: '', raw_type: 'Chapeau', type_name: 'Chapeau',
  type_id: 16, item_type_category_id: 0, slot_positions: [6],
})
const items: Record<string, CatalogItem> = Object.fromEntries([
  ...classItemFixture.map(r => ({ ...item(r.id, r.name, r.setId), slot_positions: r.slots })),
  ...ordinarySearchItems.map(([id, name, level, setId, slots]) => ({ ...item(id, name, setId, level), slot_positions: slots })),
].map(i => [i.id, i]))
const index = createEquipmentSearchIndex(items, sets)
const ids = (query: string) => searchEquipment(index, query, 1000).map(i => i.id)
const sorted = (rows: number[]) => [...rows].sort((a, b) => a - b)

test('19 curated links match every one of the 616 spell references and the independent 95-item fixture', async () => {
  const catalog = await loadSpellCatalog()
  const refs = createItemSpellReferenceIndex(catalog)
  assert.equal(Object.keys(CLASS_EQUIPMENT_SEARCH_ALIASES).length, 19)
  let count = 0
  for (const [setId, alias] of Object.entries(CLASS_EQUIPMENT_SEARCH_ALIASES)) {
    const family = classItemFixture.filter(i => i.setId === Number(setId))
    assert.equal(family.length, 5)
    assert.deepEqual(sorted(family.map(i => i.id)), sorted(sets[setId]!.item_ids))
    assert.equal(catalog.classes.find(c => c.id === alias.classId)!.name, alias.name)
    for (const member of family) for (const [, spellId] of member.modifiers) {
      assert.equal(refs.get(spellId!)?.length, 1)
      assert.equal(refs.get(spellId!)![0]!.classId, alias.classId)
      count++
    }
  }
  assert.equal(count, 616)
  assert.equal(index.rows.filter(r => r.classAlias).length, 95)
})

for (const [setId, alias] of Object.entries(CLASS_EQUIPMENT_SEARCH_ALIASES)) {
  test(`class search ${alias.name}: five members, accents/case/spaces, no unrelated class alias`, () => {
    const expected = sorted(sets[setId]!.item_ids)
    for (const query of [alias.name, normalizeText(alias.name), `  ${alias.name.toUpperCase()}  `]) {
      assert.deepEqual(sorted(ids(query)), expected)
    }
    assert.deepEqual(sorted(ids(sets[setId]!.name)), expected)
    assert.deepEqual(sorted(index.rows.filter(r => r.classAlias?.normalized === normalizeText(alias.name)).map(r => r.item.id)), expected)
  })
}

for (const [setId, fragment] of [[1, 'Bouftou'], [66, 'Chêne Mou'], [499, 'Aurore Pourpre']] as const) {
  test(`ordinary set ${sets[setId]!.name}: full, fragment and compact names find all offered members`, () => {
    const expected = sets[setId]!.item_ids
    for (const query of [sets[setId]!.name, fragment, compactText(fragment), fragment.toUpperCase()]) {
      const found = ids(query)
      assert.ok(expected.every(id => found.includes(id)), query)
    }
  })
}

test('source priority: worst compact item name > exact set alias > exact class alias; match tiers and ties remain', () => {
  const localSets = { ...sets, 999: { id: 999, name: 'Iop', name_norm: 'iop', compact: 'iop', item_ids: [901] } }
  const localItems = Object.fromEntries([
    item(900, 'Iop', undefined, 1), item(903, 'Iop Premier', undefined, 1),
    item(904, 'Grand Iop', undefined, 1), item(905, 'I op', undefined, 1),
    item(901, 'Zèbre', 999, 200), item(902, 'Aube', 999, 200), item(906, 'Plus bas', 999, 1),
    ...sets[81]!.item_ids.map(id => items[id]!),
  ].map(i => [i.id, i]))
  const enriched = createEquipmentSearchIndex(localItems, localSets)
  const found = searchEquipment(enriched, 'iop', 100).map(i => i.id)
  assert.deepEqual(found.slice(0, 7), [900, 903, 904, 905, 902, 901, 906])
  assert.deepEqual(sorted(found.slice(7)), sorted(sets[81]!.item_ids))
  assert.deepEqual(searchEquipment(enriched, 'iop', 2).map(i => i.id), [900, 903])
})

test('alias sources preserve exact/prefix/contains/compact tiers and level/name ties', () => {
  const localSets: Record<string, ItemSet> = Object.fromEntries(['test', 'test premier', 'un test', 'te st'].map((name, k) => [900 + k, {
    id: 900 + k, name, name_norm: normalizeText(name), compact: compactText(name), item_ids: [900 + k],
  }]))
  const localItems = Object.fromEntries(Object.values(localSets).map((s, k) => [s.id, item(s.id, `Équipement ${k}`, s.id, 50 * k)]))
  assert.deepEqual(searchEquipment(createEquipmentSearchIndex(localItems, localSets), 'test').map(i => i.id), [900, 901, 902, 903])
})

test('missing sets, no membership and ordinary sets cannot acquire parasitic class aliases; no mutations', () => {
  const localItems = { ...items, 990: item(990, 'Sans panoplie'), 991: item(991, 'Panoplie inconnue', 9999), 992: item(992, 'Membre incohérent', 81) }
  const before = structuredClone({ localItems, sets })
  const enriched = createEquipmentSearchIndex(localItems, sets)
  for (const id of [990, 991]) {
    const row = enriched.rows.find(r => r.item.id === id)!
    assert.equal(row.setAlias, undefined); assert.equal(row.classAlias, undefined)
  }
  assert.equal(enriched.rows.find(r => r.item.id === 992)!.classAlias, undefined)
  assert.ok(enriched.rows.filter(r => r.item.item_set_id === 1).every(r => !r.classAlias))
  assert.deepEqual({ localItems, sets }, before)
  for (const row of enriched.rows) assert.equal(row.item, localItems[row.item.id])
})

test('aliases never resurrect the five excluded IDs, even if a later source gives them a set or class', () => {
  const excluded = [20210, 20213, 21186, 29134, 20833]
  const localItems = { ...items, ...Object.fromEntries(excluded.map(id => [id, item(id, 'Alias interdit', 81)])) }
  const localSets = { ...sets, 81: { ...sets[81]!, item_ids: [...sets[81]!.item_ids, ...excluded] } }
  const enriched = createEquipmentSearchIndex(localItems, localSets)
  for (const query of ['Alias interdit', 'Panoplie Téméraire', 'temeraire', 'Iop']) {
    assert.ok(searchEquipment(enriched, query, 1000).every(i => !excluded.includes(i.id)))
  }
  assert.equal(enriched.rows.length, index.rows.length)
})

test('set aliases normalize the actual name like the query, not an incompatible upstream cache', () => {
  const s = { id: 991, name: 'Panoplie du Chalœil', name_norm: 'panoplie du chaloeil', compact: 'panoplieduchaloeil', item_ids: [993] }
  const i = item(993, 'Équipement témoin', s.id)
  const enriched = createEquipmentSearchIndex({ 993: i }, { 991: s })
  for (const q of [s.name, 'Chalœil', compactText(s.name)]) {
    assert.deepEqual(searchEquipment(enriched, q).map(i => i.id), [993])
  }
  assert.equal(s.name_norm, 'panoplie du chaloeil')
})

test('name-only ordering, compact matching, empty query and default limit stay unchanged', () => {
  const plain = createEquipmentSearchIndex(items)
  for (const query of ['Coiffe', 'cape', 'chene', 'CAPEBOUFFANTE', 'L Héritage', 'Anneau']) {
    const direct = searchEquipment(plain, query, 1000).map(i => i.id)
    assert.deepEqual(ids(query).filter(id => direct.includes(id)), direct)
    assert.deepEqual(ids(query).slice(0, direct.length), direct)
  }
  assert.deepEqual(ids(''), []); assert.deepEqual(ids(' ! '), [])
  const lots = Object.fromEntries(Array.from({ length: 90 }, (_, k) => [50000 + k, item(50000 + k, 'Identique', undefined, k)]))
  assert.equal(searchEquipment(createEquipmentSearchIndex(lots), 'Identique').length, 80)
  assert.deepEqual(searchEquipment(createEquipmentSearchIndex(lots), 'Identique', 3).map(i => i.id), [50089, 50088, 50087])
})

test('aliases are normalized and joined only at index creation, shared per set, and wired to the existing Search index', () => {
  const first = index.rows.find(r => r.item.item_set_id === 81)!
  assert.ok(index.rows.filter(r => r.item.item_set_id === 81).every(r => r.setAlias === first.setAlias && r.classAlias === first.classAlias))
  const localSets = structuredClone(sets)
  const enriched = createEquipmentSearchIndex(items, localSets)
  const expected = searchEquipment(enriched, 'Téméraire').map(i => i.id)
  Object.defineProperty(localSets[81]!, 'name', { get() { throw new Error('set read at keystroke') } })
  Object.defineProperty(localSets[81]!, 'item_ids', { get() { throw new Error('membership read at keystroke') } })
  assert.deepEqual(searchEquipment(enriched, 'Téméraire').map(i => i.id), expected)
  assert.equal(searchEquipment(enriched, 'cra').length, 5)
  const app = readFileSync('src/App.vue', 'utf8')
  assert.ok(app.includes('createEquipmentSearchIndex(data.value.items, data.value.itemSets)'))
  assert.ok(app.includes('searchEquipment(searchIndex.value, parsed.text, 1000)'))
})
