import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import ts from 'typescript'
import { createEmptyBuildState, createEquipmentSearchIndex, equippedItems, itemCompatibleSlots, normalizeBuildState, searchEquipment } from '../src/domain/build'
import { normalizeText } from '../src/domain/catalog'
import { cycleSearchTypeFilter, matchesSearchTypeFilter } from '../src/compositions/searchQuickFilters'
import { HIDDEN_TYPE_OFFER_EXCLUDED_IDS, TECHNICAL_MARKER_OFFER_EXCLUDED_IDS, EMPTY_EFFECTS_OFFER_EXCLUDED_IDS, LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, FINAL_CATALOG_OFFER_EXCLUDED_IDS, isEquipmentOfferExcluded } from '../src/domain/equipmentOfferPolicy'
import { createBuildSharePayload, decodeBuildShare, encodeBuildShare } from '../src/domain/share'
import type { CatalogData, CatalogItem } from '../src/domain/types'

const snapshot: { catalogSha256: string; excludedDIds: number[]; excludedPelucheIds: number[]; keepIds: number[]; items: CatalogItem[] } = JSON.parse(readFileSync(new URL('./fixtures/hidden-type-offer-audit.json', import.meta.url), 'utf8'))
const mounts: { offerBeforeIds: number[]; previousExcludedIds: number[]; certificateIds: number[]; mjPetIds: number[] } = JSON.parse(readFileSync(new URL('./fixtures/mount-offer-audit.json', import.meta.url), 'utf8'))
const sorted = (ids: Iterable<number>) => [...ids].sort((a, b) => a - b)
const excluded = [489, 1505, 6661, 16343, 21506, 21507, 21508, 21509, 21510, 25952]
const oldExcluded = [...mounts.previousExcludedIds, ...mounts.certificateIds, ...mounts.mjPetIds]
function fixture(): Record<string, CatalogItem> {
  // Portable offer universe: identity-only eligible entries, with the 41 audited
  // records supplying real types/slots/effects. Full snapshot checked separately.
  const items = Object.fromEntries([...mounts.offerBeforeIds, ...mounts.previousExcludedIds].map(id => [id, {
    id, name: `Item ${id}`, level: 60, type_id: 18, type_name: 'Familier', raw_type: 'Familier', item_type_category_id: 0, slot_positions: [8], effects: [], image_path: '',
  } as CatalogItem]))
  for (const item of snapshot.items) items[item.id] = structuredClone(item)
  return items
}

test('hidden-type decision pins exactly five D and five Peluche IDs, never a type/name heuristic', () => {
  assert.equal(snapshot.catalogSha256, '61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21')
  assert.deepEqual(snapshot.excludedDIds, [489, 1505, 6661, 16343, 25952])
  assert.deepEqual(snapshot.excludedPelucheIds, [21506, 21507, 21508, 21509, 21510])
  assert.deepEqual(HIDDEN_TYPE_OFFER_EXCLUDED_IDS, excluded)
  assert.deepEqual(sorted([...snapshot.excludedDIds, ...snapshot.excludedPelucheIds]), excluded)
  assert.equal(snapshot.keepIds.length, 31)
  assert.equal(new Set([...snapshot.keepIds, ...excluded]).size, 41)
  assert.deepEqual(sorted(snapshot.items.map(i => i.id)), sorted([...snapshot.keepIds, ...excluded]))
  assert.ok(snapshot.items.find(i => i.id === 489)!.effects.some(e => e.category === 2), 'Loupe exclusion is human, despite its damage')
  const sameName = { ...snapshot.items.find(i => i.id === 21506)!, id: 999999 }
  assert.equal(createEquipmentSearchIndex({ [sameName.id]: sameName }).rows.length, 1)
})

test('historical hidden-type delta remains exactly ten IDs; all 31 KEEP and prior exclusions persist', () => {
  const items = fixture()
  assert.equal(Object.keys(items).length, 4093)
  const before = sorted(Object.values(items).filter(i => !oldExcluded.includes(i.id)).map(i => i.id))
  const after = sorted(createEquipmentSearchIndex(items).rows.map(r => r.item.id))
  assert.equal(before.length, 3808)
  const afterHiddenTypeDecision = sorted([...after, ...[...TECHNICAL_MARKER_OFFER_EXCLUDED_IDS, ...EMPTY_EFFECTS_OFFER_EXCLUDED_IDS, ...LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, ...FINAL_CATALOG_OFFER_EXCLUDED_IDS].filter(id => before.includes(id))])
  assert.equal(afterHiddenTypeDecision.length, 3798)
  assert.equal(after.length, 3759)
  assert.deepEqual(before.filter(id => !afterHiddenTypeDecision.includes(id)), excluded)
  assert.deepEqual(after.filter(id => !before.includes(id)), [])
  assert.ok(snapshot.keepIds.every(id => after.includes(id)))
  assert.ok(after.includes(27645), 'Balai rudimentaire remains offered')
  assert.equal(oldExcluded.length, 285)
  assert.ok(oldExcluded.every(id => isEquipmentOfferExcluded(id) && !after.includes(id)))
})

test('source records remain byte-equivalent and excluded weapons resolve for old builds/shares', () => {
  const items = fixture(), before = JSON.stringify(items)
  const catalog: CatalogData = { items, itemSets: {}, recipes: {}, metadata: {} }
  createEquipmentSearchIndex(items)
  for (const id of excluded) {
    const state = createEmptyBuildState()
    state.slots.weapon = id
    assert.deepEqual(itemCompatibleSlots(items[id]).map(s => s.key), ['weapon'])
    const shared = decodeBuildShare(encodeBuildShare(createBuildSharePayload(items[id].name, state)))!
    for (const restored of [normalizeBuildState(state), shared.state]) assert.deepEqual(equippedItems(catalog, restored), [items[id]])
  }
  assert.equal(JSON.stringify(items), before)
})

// Execute the existing pure type-button projection and toggle/reset functions
// verbatim from App.vue. No second product filter implementation is introduced.
function typeFilters(items: CatalogItem[]) {
  const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
  const source = app.slice(app.indexOf('<script setup lang="ts">') + '<script setup lang="ts">'.length, app.indexOf('</script>'))
  const ast = ts.createSourceFile('App.ts', source, ts.ScriptTarget.Latest, true)
  const names = ['GLOBAL_SEARCH_BATCH_SIZE', 'ITEM_SEARCH_FILTER_GROUPS', 'HIDDEN_ITEM_SEARCH_TYPE_NAMES', 'ITEM_SEARCH_TYPE_ORDER', 'ITEM_SEARCH_TYPE_REPRESENTATIVES', 'activeSlotCompatibleTypeKeys', 'activeSlotTypeFilterState', 'itemSearchTypeFiltersByGroup', 'itemSearchTypeKey', 'itemSearchTypeLabel', 'itemSearchTypeIcon', 'compareItemSearchTypeFilters', 'itemSearchRepresentativeScore', 'itemSearchFilterGroup', 'matchesItemSearchTypes', 'cycleItemSearchTypeFilter']
  const snippets = names.map(name => {
    const node = ast.statements.find(n => ts.isFunctionDeclaration(n) ? n.name?.text === name : ts.isVariableStatement(n) && n.declarationList.declarations.some(d => d.name.getText(ast) === name))
    assert.ok(node, name)
    return node.getText(ast)
  })
  const refs = { includedItemSearchTypes: { value: new Set<string>() }, excludedItemSearchTypes: { value: new Set<string>() }, searchVisibleLimit: { value: 144 }, characterLevel: { value: 200 }, allEquipmentSearchResults: { value: items }, activeSlot: { value: null } }
  const js = ts.transpileModule(snippets.join('\n'), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
  const api = new Function('normalizeText', 'computed', 'cycleSearchTypeFilter', 'matchesSearchTypeFilter', ...Object.keys(refs), js + ';return {itemSearchTypeFiltersByGroup,matchesItemSearchTypes,cycleItemSearchTypeFilter,HIDDEN_ITEM_SEARCH_TYPE_NAMES};')(normalizeText, (getter: () => unknown) => ({ get value() { return getter() } }), cycleSearchTypeFilter, matchesSearchTypeFilter, ...Object.values(refs))
  return { api, refs }
}

test('Outil and Pioche are separate visible types; Arme magique stays hidden; ordinary types remain', () => {
  const offered = createEquipmentSearchIndex(fixture()).rows.map(r => r.item)
  const synthetic = [{ ...snapshot.items[0], id: 999991, type_name: 'Arme magique' }, { ...snapshot.items[0], id: 999992, type_name: 'Épée' }]
  const { api } = typeFilters([...offered, ...synthetic])
  const labels = api.itemSearchTypeFiltersByGroup.value.flatMap((g: { types: { label: string }[] }) => g.types.map(t => t.label))
  assert.ok(labels.includes('Outil') && labels.includes('Pioche'))
  assert.ok(labels.includes('Familier') && labels.includes('Épée'))
  assert.ok(!labels.includes('Arme magique'))
  assert.deepEqual([...api.HIDDEN_ITEM_SEARCH_TYPE_NAMES], ['arme magique'])
})

test('tri-state types retain source taxonomy, include OR, exclude veto and implicit wildcard', () => {
  const offered = createEquipmentSearchIndex(fixture()).rows.map(r => r.item)
  const { api, refs } = typeFilters(offered)
  const result = () => offered.filter(api.matchesItemSearchTypes)
  api.cycleItemSearchTypeFilter('weapon:outil')
  assert.equal(result().length, 27)
  assert.ok(result().every(i => i.type_name === 'Outil'))
  api.cycleItemSearchTypeFilter('weapon:pioche')
  assert.equal(result().length, 31)
  api.cycleItemSearchTypeFilter('weapon:outil')
  assert.equal(result().length, 4)
  assert.ok(result().every(i => i.type_name === 'Pioche'))
  assert.ok(result().every(i => !excluded.includes(i.id)))
  api.cycleItemSearchTypeFilter('weapon:pioche')
  assert.equal(refs.includedItemSearchTypes.value.size, 0)
  assert.deepEqual([...refs.excludedItemSearchTypes.value], ['weapon:outil', 'weapon:pioche'])
  assert.equal(result().length, 3759 - 31)
  api.cycleItemSearchTypeFilter('weapon:outil')
  api.cycleItemSearchTypeFilter('weapon:pioche')
  assert.equal(refs.excludedItemSearchTypes.value.size, 0)
  assert.equal(result().length, 3759)
  assert.equal(refs.searchVisibleLimit.value, 72)
  assert.equal(searchEquipment(createEquipmentSearchIndex(fixture()), 'Peluche-boule').length, 0)
})
