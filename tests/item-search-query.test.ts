import assert from 'node:assert/strict'
import test from 'node:test'
import { createEquipmentSearchIndex, searchEquipment } from '../src/domain/build'
import { normalizeText } from '../src/domain/catalog'
import { isEquipmentOfferExcluded } from '../src/domain/equipmentOfferPolicy'
import { parseItemSearchQuery } from '../src/domain/itemSearchQuery'
import type { CatalogItem, ItemSet } from '../src/domain/types'

const item = (id: number, name: string, itemSetId?: number): CatalogItem => ({
  id, name, item_set_id: itemSetId, level: 100, image_path: '', raw_type: 'Chapeau',
  type_name: 'Chapeau', type_id: 16, item_type_category_id: 0, slot_positions: [6],
})

const wabbitIds = [14494, 14495, 14496]
const kwakIds = [6746, 6748, 6751, 6754, 6756, 6758, 6760]
const excludedId = 7913
const sets: Record<string, ItemSet> = {
  295: { id: 295, name: 'Panoplie du Blanc Pa Wabbit', name_norm: '', compact: '', item_ids: [...wabbitIds, excludedId] },
  14: { id: 14, name: 'Panoplie du Kwak de Terre', name_norm: '', compact: '', item_ids: kwakIds },
  81: { id: 81, name: 'Panoplie du Téméraire', name_norm: '', compact: '', item_ids: [88001] },
}
const sourceItems: Record<string, CatalogItem> = Object.fromEntries([
  item(14494, 'Casque du Blanc Pa Wabbit', 295),
  item(14495, 'Ceinture du Blanc Pa Wabbit', 295),
  item(14496, 'Bracelet du Blanc Pa Wabbit', 295),
  item(excludedId, 'Objet exclu Pa Wabbit', 295),
  item(336, 'Bâton du Grand Pa Wabbit'),
  item(19105, 'Épée Langue de Feu Réanimée'),
  item(12680, 'Cuirassé Terre mineur'),
  item(19637, 'Fléau d’armes'),
  item(20001, 'Anneau de Chance'),
  item(30001, 'Coiffe du Test'),
  item(30002, 'Épée du Test'),
  item(1116, 'Arc dit Kéha, version standard'),
  item(1367, "Bâton de Dina, dit 'le Mythe'"),
  ...[
    'Amukwak de Terre', 'Kwakanneau de Terre', 'Kwaklame de Terre', 'Kwakoiffe de Terre',
    'Kwakture de Terre', 'Kwape de Terre', 'Kwakobottes de Terre',
  ].map((name, index) => item(kwakIds[index]!, name, 14)),
  item(88001, 'Casque du Téméraire', 81),
].map(row => [row.id, row]))
const index = createEquipmentSearchIndex(sourceItems, sets)
const allIndexedIds = new Set(index.rows.map(row => row.item.id))
const tags = new Map<string, Set<number>>([
  ['pa', new Set([14494, 30001])],
  ['pm', new Set([14495])],
  ['terre', new Set([12680, 30001, 30002, ...kwakIds])],
  ['retrait pa', new Set([12680, 14494])],
  ['retrait pm', new Set([14495])],
  ['feu', new Set([19105])],
  ['armes', new Set([19637])],
  ['chance', new Set([20001])],
])
const sorted = (values: number[]) => [...values].sort((a, b) => a - b)
const uiSearch = (query: string) => {
  const parsed = parseItemSearchQuery(query, tags, index)
  const candidates = parsed.text
    ? searchEquipment(index, parsed.text, 1000)
    : parsed.itemIds
      ? [...parsed.itemIds].filter(id => allIndexedIds.has(id)).map(id => sourceItems[String(id)]!).filter(Boolean)
      : searchEquipment(index, query, 1000)
  if (parsed.itemIds && parsed.text) {
    return { parsed, candidates: candidates.filter(row => parsed.itemIds!.has(row.id)) }
  }
  return { parsed, candidates }
}

test('exact full item and panoply names win over implicit tags and preserve domain-search results', () => {
  const cases = [
    ['Panoplie du Blanc Pa Wabbit', wabbitIds],
    ['Bâton du Grand Pa Wabbit', [336]],
    ['Épée Langue de Feu Réanimée', [19105]],
    ['Cuirassé Terre mineur', [12680]],
    ['Fléau d’armes', [19637]],
    ['Anneau de Chance', [20001]],
    ['Panoplie du Kwak de Terre', kwakIds],
    ['Iop', [88001]],
    ['Arc dit Kéha, version standard', [1116]],
    ["Bâton de Dina, dit 'le Mythe'", [1367]],
  ] as const

  for (const [query, expectedIds] of cases) {
    const { parsed, candidates } = uiSearch(query)
    assert.deepEqual(parsed.tags, [], query)
    assert.equal(parsed.text, normalizeText(query), query)
    assert.deepEqual(sorted(candidates.map(row => row.id)), sorted(searchEquipment(index, query, 1000).map(row => row.id)), query)
    assert.deepEqual(sorted(candidates.map(row => row.id)), sorted(expectedIds), query)
  }
  assert.equal(index.rows.some(row => row.item.id === excludedId), false)
  assert.ok(isEquipmentOfferExcluded(excludedId))
  assert.ok(!uiSearch('Panoplie du Blanc Pa Wabbit').candidates.some(row => row.id === excludedId))
})

test('all indexed full names and aliases in the current search corpus bypass tag extraction with result parity', () => {
  const phrases = new Set<string>()
  for (const row of index.rows) {
    phrases.add(row.item.name)
    if (row.setAlias) phrases.add(row.setAlias.normalized)
    if (row.classAlias) phrases.add(row.classAlias.normalized)
  }
  assert.ok(phrases.size > 0)

  for (const phrase of phrases) {
    const parsed = parseItemSearchQuery(phrase, tags, index)
    assert.deepEqual(parsed.tags, [], phrase)
    assert.equal(parsed.text, normalizeText(phrase), phrase)
    assert.deepEqual(
      searchEquipment(index, parsed.text, 1000).map(row => row.id),
      searchEquipment(index, phrase, 1000).map(row => row.id),
      phrase,
    )
  }
})

test('standalone tags remain filters, while free text only yields tags in comma-delimited segments', () => {
  for (const [query, token, expectedIds] of [
    ['pa', 'pa', [14494, 30001]],
    ['pm', 'pm', [14495]],
    ['terre', 'terre', [12680, 30001, 30002, ...kwakIds]],
    ['retrait pa', 'retrait pa', [12680, 14494]],
  ] as const) {
    const parsed = parseItemSearchQuery(query, tags, index)
    assert.equal(parsed.text, '')
    assert.deepEqual(parsed.tags, [token])
    assert.deepEqual(sorted([...(parsed.itemIds || [])]), sorted(expectedIds))
  }

  const cases = [
    ['coiffe pa', 'coiffe pa', [], null],
    ['coiffe, pa', 'coiffe', ['pa'], [14494, 30001]],
    ['coiffe, pa, terre', 'coiffe', ['pa', 'terre'], [30001]],
    ['grand pa wabbit', 'grand pa wabbit', [], null],
    ['Bâton du Grand Pa Wabbit', 'baton du grand pa wabbit', [], null],
    ['Panoplie du Blanc Pa Wabbit', 'panoplie du blanc pa wabbit', [], null],
    ['épée terre', 'epee terre', [], null],
    ['épée, terre', 'epee', ['terre'], [12680, 30001, 30002, ...kwakIds]],
    ['retrait pa, terre', '', ['retrait pa', 'terre'], [12680]],
  ] as const

  for (const [query, expectedText, expectedTags, expectedIds] of cases) {
    const { parsed, candidates } = uiSearch(query)
    assert.equal(parsed.text, expectedText, query)
    assert.deepEqual(parsed.tags, expectedTags, query)
    if (expectedIds) assert.deepEqual(sorted([...(parsed.itemIds || [])]), sorted(expectedIds), query)
    else assert.equal(parsed.itemIds, null, query)
    if (query === 'grand pa wabbit') assert.deepEqual(candidates.map(row => row.id), [336])
    if (query === 'coiffe pa' || query === 'épée terre') assert.equal(candidates.length, 0, query)
    if (query === 'coiffe, pa') assert.deepEqual(candidates.map(row => row.id), [30001])
    if (query === 'épée, terre') assert.deepEqual(candidates.map(row => row.id), [30002])
    if (query === 'pa') assert.equal(candidates.some(row => row.id === 336), false, 'PA remains a filter; the Wabbit item is not required')
  }
})

test('comma segments trim/ignore empties and deduplicate repeated tag filters', () => {
  for (const query of [', pa', 'pa,']) {
    const parsed = parseItemSearchQuery(query, tags, index)
    assert.equal(parsed.text, '')
    assert.deepEqual(parsed.tags, ['pa'])
  }

  for (const query of ['coiffe,,pa', 'coiffe,   pa']) {
    const parsed = parseItemSearchQuery(query, tags, index)
    assert.equal(parsed.text, 'coiffe')
    assert.deepEqual(parsed.tags, ['pa'])
    assert.deepEqual(sorted([...(parsed.itemIds || [])]), [14494, 30001])
  }

  const repeated = parseItemSearchQuery('coiffe, pa, pa', tags, index)
  assert.equal(repeated.text, 'coiffe')
  assert.deepEqual(repeated.tags, ['pa'])
  assert.deepEqual(sorted([...(repeated.itemIds || [])]), [14494, 30001])

  const empty = parseItemSearchQuery(' , ', tags, index)
  assert.deepEqual(empty, { text: '', tags: [], itemIds: null })
  assert.equal(uiSearch(' , ').candidates.length, 0)
})
