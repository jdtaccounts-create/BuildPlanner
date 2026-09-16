import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  createEmptyBuildState, createEquipmentSearchIndex, equippedItems,
  isBuildEquipment, itemCompatibleSlots, normalizeBuildState, searchEquipment,
} from '../src/domain/build'
import {
  CERTIFICATE_OFFER_EXCLUDED_IDS, MJ_PET_OFFER_EXCLUDED_IDS,
  PREVIOUS_EQUIPMENT_OFFER_EXCLUDED_IDS, isEquipmentOfferExcluded,
  HIDDEN_TYPE_OFFER_EXCLUDED_IDS,
  TECHNICAL_MARKER_OFFER_EXCLUDED_IDS,
  EMPTY_EFFECTS_OFFER_EXCLUDED_IDS,
  LAST_NON_CONDITION_OFFER_EXCLUDED_IDS,
  FINAL_CATALOG_OFFER_EXCLUDED_IDS,
} from '../src/domain/equipmentOfferPolicy'
import { createBuildLibraryWorkspace, createSavedBuild, normalizeBuildLibraryWorkspace } from '../src/domain/library'
import { createBuildSharePayload, decodeBuildShare, encodeBuildShare } from '../src/domain/share'
import type { CatalogData, CatalogItem } from '../src/domain/types'

const snapshot: {
  catalogSha256: string; offerBeforeIds: number[]; certificateIds: number[];
  currentMountIds: number[]; normalPetIds: number[]; keptSpecialPetIds: number[];
  mjPetIds: number[]; previousExcludedIds: number[];
} = JSON.parse(readFileSync(new URL('./fixtures/mount-offer-audit.json', import.meta.url), 'utf8'))
const sorted = (ids: Iterable<number>) => [...ids].sort((a, b) => a - b)
const removed = sorted([...snapshot.certificateIds, ...snapshot.mjPetIds])
const keptPets = [...snapshot.currentMountIds, ...snapshot.normalPetIds, ...snapshot.keptSpecialPetIds]

// Identity-only portable snapshot. All entries below are deliberately eligible:
// these tests isolate the offer policy, not the source type/slot normalizer.
// A separate diagnostic compares the full real catalogue with the original audit.
function fixtureItem(id: number, name = `Item ${id}`): CatalogItem {
  return { id, name, level: 60, type_id: 18, type_name: 'Familier', raw_type: 'Familier',
    item_type_category_id: 0, slot_positions: [8], effects: [], image_path: '' }
}
function fixture() {
  return Object.fromEntries([...snapshot.offerBeforeIds, ...snapshot.previousExcludedIds]
    .map(id => [String(id), fixtureItem(id)]))
}

test('mount offer decision uses exactly the audited 267 certificates and two MJ IDs', () => {
  assert.equal(snapshot.catalogSha256, '61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21')
  assert.equal(snapshot.certificateIds.length, 267)
  assert.deepEqual(CERTIFICATE_OFFER_EXCLUDED_IDS, snapshot.certificateIds)
  assert.deepEqual(MJ_PET_OFFER_EXCLUDED_IDS, [6894, 6895])
  assert.deepEqual(PREVIOUS_EQUIPMENT_OFFER_EXCLUDED_IDS, snapshot.previousExcludedIds)
  assert.equal(removed.length, 269)
  assert.equal(new Set(removed).size, 269)
  assert.ok([7806, 7807, 7809, 7864, 17956, 17957, 17958, 17959, 17960, 19780, 19781, 19783, 19784]
    .every(id => snapshot.certificateIds.includes(id)))
  assert.ok(removed.every(isEquipmentOfferExcluded))
})

test('historical mount delta remains exactly 269 IDs, before the later hidden-type decision', () => {
  const items = fixture()
  const previous = new Set(snapshot.previousExcludedIds)
  const before = sorted(Object.values(items).filter(isBuildEquipment).filter(i => !previous.has(i.id)).map(i => i.id))
  const after = sorted(createEquipmentSearchIndex(items).rows.map(r => r.item.id))
  // Reconstruct this historical checkpoint without undoing the later ID decision.
  const afterMountDecision = sorted([...after, ...[...HIDDEN_TYPE_OFFER_EXCLUDED_IDS, ...TECHNICAL_MARKER_OFFER_EXCLUDED_IDS, ...EMPTY_EFFECTS_OFFER_EXCLUDED_IDS, ...LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, ...FINAL_CATALOG_OFFER_EXCLUDED_IDS].filter(id => before.includes(id))])
  assert.deepEqual(before, snapshot.offerBeforeIds)
  assert.equal(before.length, 4077)
  assert.equal(afterMountDecision.length, 3808)
  assert.deepEqual(before.filter(id => !afterMountDecision.includes(id)), removed)
  assert.equal(after.length, 3759)
  assert.deepEqual(after.filter(id => !before.includes(id)), [])
  assert.equal(new Set(after).size, after.length)
  assert.ok(snapshot.previousExcludedIds.every(id => !after.includes(id)))
})

test('all 308 current mounts, 143 normal pets and both Kouin-Kouin stay offered', () => {
  const offer = new Set(createEquipmentSearchIndex(fixture()).rows.map(r => r.item.id))
  assert.equal(snapshot.currentMountIds.length, 308)
  assert.equal(snapshot.normalPetIds.length, 143)
  assert.deepEqual(snapshot.keptSpecialPetIds, [6604, 11104])
  assert.equal(new Set(keptPets).size, 453)
  assert.ok(keptPets.every(id => offer.has(id)))
  assert.ok(keptPets.every(id => !removed.includes(id)))
})

test('offer filtering never mutates or deletes source entries', () => {
  const items = fixture()
  const unchanged = structuredClone(items)
  for (const item of Object.values(items)) Object.freeze(item)
  Object.freeze(items)
  const offer = createEquipmentSearchIndex(items)
  assert.deepEqual(items, unchanged)
  assert.ok(removed.every(id => items[id]?.id === id))
  assert.ok(offer.rows.every(row => row.item === items[row.item.id]))
})

test('all 269 removed IDs remain compatible and resolvable in saved builds and BP1 shares', () => {
  const items = fixture()
  const catalog: CatalogData = { items, itemSets: {}, recipes: {}, metadata: {} }
  for (const id of removed) {
    const state = createEmptyBuildState()
    state.slots.pet = id
    const workspace = createBuildLibraryWorkspace(state)
    workspace.builds = [createSavedBuild(`pet-${id}`, items[id].name, state, '2026-09-14T00:00:00.000Z')]
    const hydrated = normalizeBuildLibraryWorkspace(JSON.parse(JSON.stringify(workspace)))
    const shared = decodeBuildShare(encodeBuildShare(createBuildSharePayload(items[id].name, state)))!
    for (const restored of [normalizeBuildState(state), hydrated.draft, hydrated.builds[0]!.state, shared.state]) {
      assert.equal(restored.slots.pet, id)
      assert.deepEqual(equippedItems(catalog, restored), [items[id]])
    }
    assert.deepEqual(itemCompatibleSlots(items[id]).map(s => s.key), ['pet'])
  }
})

test('no name/type heuristic or broad family exclusion replaces the explicit ID list', () => {
  const items = {
    7808: fixtureItem(7808, 'Dragodinde Amande'),
    6604: fixtureItem(6604, 'Kouin-Kouin'),
    11104: fixtureItem(11104, 'Kouin-Kouin amélioré'),
    999999: { ...fixtureItem(999999, 'Certificat Dragodinde Amande sauvage (MJ)'), type_name: 'Certificat de Monture' },
  }
  const index = createEquipmentSearchIndex(items)
  assert.deepEqual(sorted(index.rows.map(r => r.item.id)), [6604, 11104, 999999])
  assert.deepEqual(sorted(searchEquipment(index, 'Kouin-Kouin').map(i => i.id)), [6604, 11104])
})
