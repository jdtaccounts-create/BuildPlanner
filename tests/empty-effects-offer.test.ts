import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  buildStats, createEmptyBuildState, createEquipmentSearchIndex, equippedItems,
  isBuildEquipment, itemCompatibleSlots, normalizeBuildState, searchEquipment,
} from '../src/domain/build'
import { EMPTY_EFFECTS_OFFER_EXCLUDED_IDS, LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, FINAL_CATALOG_OFFER_EXCLUDED_IDS, isEquipmentOfferExcluded } from '../src/domain/equipmentOfferPolicy'
import { createBuildLibraryWorkspace, createSavedBuild, normalizeBuildLibraryWorkspace } from '../src/domain/library'
import { createBuildSharePayload, decodeBuildShare, encodeBuildShare } from '../src/domain/share'
import type { CatalogData, CatalogItem } from '../src/domain/types'

const snapshot: { catalogSha256: string; excludedIds: number[]; previousExcludedIds: number[]; items: CatalogItem[] } = JSON.parse(readFileSync(new URL('./fixtures/empty-effects-offer-audit.json', import.meta.url), 'utf8'))
const mounts: { offerBeforeIds: number[]; previousExcludedIds: number[] } = JSON.parse(readFileSync(new URL('./fixtures/mount-offer-audit.json', import.meta.url), 'utf8'))
const removed = [1501, 6800, 6863, 6886, 7097, 17627, 17628, 17629, 17684, 17961, 19165, 21009, 21010, 21711, 21712, 23094, 23248, 26366]
const sorted = (ids: Iterable<number>) => [...ids].sort((a, b) => a - b)

function fixture(): Record<string, CatalogItem> {
  // Identity-only eligible universe, with all 18 audited records copied verbatim.
  // The full local source is checked independently; CI needs no user AppData.
  const items = Object.fromEntries([...mounts.offerBeforeIds, ...mounts.previousExcludedIds].map(id => [id, {
    id, name: `Item ${id}`, raw_type: 'Familier', type_id: 18, type_name: 'Familier',
    item_type_category_id: 0, slot_positions: [8], effects: [], image_path: '',
  } as CatalogItem]))
  for (const item of snapshot.items) items[item.id] = structuredClone(item)
  return items
}

test('empty-effects decision pins only the exact 18 human-authorized IDs', () => {
  assert.equal(snapshot.catalogSha256, '61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21')
  assert.deepEqual(snapshot.excludedIds, removed)
  assert.deepEqual(EMPTY_EFFECTS_OFFER_EXCLUDED_IDS, removed)
  assert.ok(Object.isFrozen(EMPTY_EFFECTS_OFFER_EXCLUDED_IDS))
  assert.deepEqual(sorted(snapshot.items.map(i => i.id)), removed)
  assert.equal(new Set(snapshot.items.map(i => i.id)).size, 18)
  assert.equal(snapshot.previousExcludedIds.length, 302)
  assert.equal(new Set([...snapshot.previousExcludedIds, ...removed]).size, 320)
  for (const item of snapshot.items) {
    assert.ok(isBuildEquipment(item), 'source equipment remains eligible independently of offer policy')
    assert.equal(item.weapon, null)
    assert.deepEqual(item.special_effects, [])
    assert.equal(item.item_set_id, -1)
    assert.equal(item.criterions, '')
    assert.ok(item.effects.every(e => e.characteristic === 0 && [812, 981, 2818].includes(e.effectId)))
  }
})

test('historical empty-effects delta is exactly 18; later decisions preserve all previous exclusions', () => {
  const items = fixture(), previous = new Set(snapshot.previousExcludedIds)
  assert.equal(Object.keys(items).length, 4093)
  const before = sorted(Object.values(items).filter(isBuildEquipment).filter(i => !previous.has(i.id)).map(i => i.id))
  const after = sorted(createEquipmentSearchIndex(items).rows.map(r => r.item.id))
  assert.equal(before.length, 3791)
  const afterEmptyDecision = sorted([...after, ...LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, ...FINAL_CATALOG_OFFER_EXCLUDED_IDS])
  assert.equal(afterEmptyDecision.length, 3773)
  assert.equal(after.length, 3759)
  assert.deepEqual(before.filter(id => !afterEmptyDecision.includes(id)), removed)
  assert.deepEqual(after.filter(id => !before.includes(id)), [])
  assert.deepEqual(sorted(Object.values(items).filter(i => isEquipmentOfferExcluded(i.id)).map(i => i.id)), sorted([...snapshot.previousExcludedIds, ...removed, ...LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, ...FINAL_CATALOG_OFFER_EXCLUDED_IDS]))
  assert.ok(snapshot.previousExcludedIds.every(id => !after.includes(id)))
})

test('all 18 source records survive search, stored builds and BP1 ID hydration without mutation', () => {
  const items = fixture(), catalog: CatalogData = { items, itemSets: {}, recipes: {}, metadata: {} }
  const before = JSON.stringify(catalog)
  const index = createEquipmentSearchIndex(items)
  for (const id of removed) {
    const item = items[id], state = createEmptyBuildState()
    state.slots[itemCompatibleSlots(item)[0]!.key] = id
    const workspace = createBuildLibraryWorkspace(state)
    workspace.builds = [createSavedBuild(`empty-${id}`, item.name, state, '2026-09-15T00:00:00.000Z')]
    const library = normalizeBuildLibraryWorkspace(JSON.parse(JSON.stringify(workspace)))
    const share = decodeBuildShare(encodeBuildShare(createBuildSharePayload(item.name, state)))!
    for (const restored of [normalizeBuildState(state), library.draft, library.builds[0]!.state, share.state]) {
      assert.deepEqual(equippedItems(catalog, restored), [item])
      assert.deepEqual(buildStats(catalog, restored, []), [])
    }
    assert.ok(!searchEquipment(index, item.name).some(i => i.id === id))
  }
  assert.equal(JSON.stringify(catalog), before)
})

test('no stat/damage/name/type heuristic can remove an unlisted item', () => {
  const items = Object.fromEntries(snapshot.items.map((item, index) => {
    const copy = { ...structuredClone(item), id: 900000 + index }
    return [copy.id, copy]
  }))
  assert.equal(createEquipmentSearchIndex(items).rows.length, 18)
  assert.ok(Object.values(items).every(i => !isEquipmentOfferExcluded(i.id)))
})
