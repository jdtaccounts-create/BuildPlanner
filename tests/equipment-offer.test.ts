import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildConstraints, createEmptyBuildState, createEquipmentSearchIndex,
  equippedItems, equippedSlotEntries, isBuildEquipment, itemCompatibleSlots,
  resolveEquipmentSlot, searchEquipment,
} from '../src/domain/build'
import { createBuildLibraryWorkspace, createSavedBuild, normalizeBuildLibraryWorkspace, sameBuildState } from '../src/domain/library'
import { createBuildSharePayload, decodeBuildShare, encodeBuildShare } from '../src/domain/share'
import { loadBuildLibraryWorkspace, saveBuildLibraryWorkspace } from '../src/data/storage'
import type { CatalogData, CatalogItem } from '../src/domain/types'

// Minimal portable fixtures for the human offer decision, not a copy of AppData.
const decisions = [
  { name: 'Crocobur', keep: 20353, excluded: [20210, 20213], weapon: true },
  { name: 'Dofus Vulbis', keep: 6980, excluded: [21186], weapon: false },
  { name: 'Dofus Sylvestre', keep: 29136, excluded: [29134], weapon: false },
  { name: 'Dofus Cacao', keep: 20987, excluded: [20833], weapon: false },
]
const titleExcludedIds = [10158, 10159, 10160, 10161, 10162, 10163, 10164, 10165, 10166, 10167, 13424]
const titleKeptIds = [10657, 11563, 11792, 11794, 13095, 13135, 13170, 13194, 13197, 14810]
const excludedIds = [...titleExcludedIds, 20210, 20213, 20833, 21186, 29134]
const patteIds = [8941, 8956, 8957, 8958, 8959, 8960, 8961, 8962, 8963, 8964, 8965]

function item(id: number, name: string, weapon = false): CatalogItem {
  return {
    id, name, level: 100, raw_type: weapon ? 'Arme' : 'Dofus / Trophée / Prysmaradite',
    type_id: weapon ? 6 : 23, type_name: weapon ? 'Épée' : 'Dofus',
    item_type_category_id: 0, slot_positions: weapon ? [1] : [9, 10, 11, 12, 13, 14],
    image_path: '', effects: [],
  }
}

function fixtureItems(): Record<string, CatalogItem> {
  const familyItems = decisions.flatMap(d => [d.keep, ...d.excluded].map(id => item(id, d.name, d.weapon)))
  const pattes = patteIds.map((id, index) => ({
    ...item(id, "Patte d'Ecaflip", true),
    effects: [{ effectId: 100, characteristic: -1, category: 2, elementId: 0, from: 2 + index * 2, to: 21 + index * 2 }],
  }))
  const titleItems = [...titleExcludedIds, ...titleKeptIds].map(id => ({
    ...item(id, `Title fixture ${id}`),
    effects: [{ effectId: 724, characteristic: 0, category: 7, from: 1, to: 0 }],
  }))
  return Object.fromEntries([...familyItems, ...pattes, ...titleItems, item(8966, "Patte d'Ecaflip Parfaite", true)].map(i => [i.id, i]))
}

for (const decision of decisions) {
  test(`equipment offer keeps only the human-selected ${decision.name} version`, () => {
    const index = createEquipmentSearchIndex(fixtureItems())
    assert.deepEqual(searchEquipment(index, decision.name).map(i => i.id), [decision.keep])
    const offer = new Set(index.rows.map(row => row.item.id))
    assert.ok(offer.has(decision.keep))
    for (const id of decision.excluded) assert.equal(offer.has(id), false)
  })
}

test('equipment offer keeps all eleven Patte damage tiers and the twelfth Parfaite', () => {
  const items = fixtureItems()
  const pattes = searchEquipment(createEquipmentSearchIndex(items), "Patte d'Ecaflip")
  assert.deepEqual(pattes.map(i => i.id).sort((a, b) => a - b), [...patteIds, 8966])
  assert.equal(pattes.filter(i => i.name === "Patte d'Ecaflip").length, 11)
  assert.equal(pattes.find(i => i.id === 8966)?.name, "Patte d'Ecaflip Parfaite")
  for (const patte of pattes) assert.equal(patte, items[patte.id])
})

test('historical sixteen-ID delta and later explicit decisions preserve data and unlisted homonyms', () => {
  const items = fixtureItems()
  // 9031/11733/13063 and finally 7913 received later explicit decisions.
  // Neither that change nor duplicate names may implicitly remove another ID.
  const laterExcluded = [7913, 9031, 11733, 13063]
  for (const id of [7913, 9031, 11733, 13063, 999999]) items[id] = item(id, 'Crocobur', true)
  const nonEquipment = { ...item(999998, 'Not equipment'), item_type_category_id: 2 }
  items[nonEquipment.id] = nonEquipment
  const unchanged = structuredClone(items)
  Object.values(items).forEach(Object.freeze)
  Object.freeze(items)
  const before = Object.values(items).filter(isBuildEquipment).map(i => i.id)
  const index = createEquipmentSearchIndex(items)
  const after = index.rows.map(row => row.item.id)
  const afterHistoricalDecision = [...after, ...laterExcluded]
  assert.deepEqual(before.filter(id => !afterHistoricalDecision.includes(id)).sort((a, b) => a - b), excludedIds)
  assert.deepEqual(before.filter(id => !after.includes(id)).sort((a, b) => a - b), [...excludedIds, ...laterExcluded].sort((a, b) => a - b))
  assert.deepEqual(after.filter(id => !before.includes(id)), [])
  assert.equal(new Set(after).size, after.length)
  assert.equal(before.length - afterHistoricalDecision.length, 16)
  assert.equal(before.length - after.length, 20)
  assert.ok(!after.includes(7913) && after.includes(999999))
  assert.deepEqual(items, unchanged)
  for (const row of index.rows) assert.equal(row.item, items[row.item.id])
})

test('title decision removes only eleven IDs and keeps all ten useful title-bearing items', () => {
  const items = fixtureItems()
  const offer = new Set(createEquipmentSearchIndex(items).rows.map(row => row.item.id))
  const titleIds = [...titleExcludedIds, ...titleKeptIds]
  assert.deepEqual(titleIds.filter(id => !offer.has(id)), titleExcludedIds)
  assert.deepEqual(titleIds.filter(id => offer.has(id)), titleKeptIds)
  for (const id of titleIds) {
    assert.ok(isBuildEquipment(items[id]))
    assert.equal(items[id].effects[0].effectId, 724)
  }
})

test('excluded offer IDs survive stored-library hydration, display lookup and BP1 round trips', async () => {
  const items = fixtureItems()
  const catalog: CatalogData = { items, itemSets: {}, recipes: {}, metadata: {} }
  const offer = new Set(createEquipmentSearchIndex(items).rows.map(row => row.item.id))
  // Injected storage only: never use the user's localStorage or real library.
  const memory = new Map<string, string>()
  const storage = { getItem: (key: string) => memory.get(key) ?? null, setItem: (key: string, value: string) => { memory.set(key, value) } }
  for (const id of excludedIds) {
    assert.equal(offer.has(id), false)
    const originalItem = items[id]
    const slot = itemCompatibleSlots(originalItem)[0]!
    const state = createEmptyBuildState()
    state.slots[slot.key] = id
    const workspace = createBuildLibraryWorkspace(state)
    workspace.builds = [createSavedBuild(`fixture-${id}`, originalItem.name, state, '2026-09-13T00:00:00.000Z')]
    workspace.activeBuildId = workspace.builds[0]!.id
    await saveBuildLibraryWorkspace(workspace, storage)
    const restored = normalizeBuildLibraryWorkspace(await loadBuildLibraryWorkspace(storage))
    const shared = decodeBuildShare(encodeBuildShare(createBuildSharePayload(originalItem.name, state)))!
    for (const hydrated of [restored.draft, restored.builds[0]!.state, shared.state]) {
      assert.ok(sameBuildState(hydrated, state))
      assert.equal(hydrated.slots[slot.key], id)
      assert.equal(catalog.items[String(hydrated.slots[slot.key])], originalItem)
      assert.deepEqual(equippedItems(catalog, hydrated), [originalItem])
      assert.deepEqual(equippedSlotEntries(catalog, hydrated), [{ slot, item: originalItem }])
      assert.deepEqual(buildConstraints(catalog, hydrated), [])
    }
    assert.equal(resolveEquipmentSlot(originalItem, state.slots, slot.key).slotKey, slot.key)
  }
})
