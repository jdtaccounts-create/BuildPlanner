import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  buildStats, createEmptyBuildState, createEquipmentSearchIndex, equippedItems,
  isBuildEquipment, itemCompatibleSlots, normalizeBuildState, searchEquipment,
} from '../src/domain/build'
import { LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, FINAL_CATALOG_OFFER_EXCLUDED_IDS, isEquipmentOfferExcluded } from '../src/domain/equipmentOfferPolicy'
import { createBuildLibraryWorkspace, createSavedBuild, normalizeBuildLibraryWorkspace } from '../src/domain/library'
import { createBuildSharePayload, decodeBuildShare, encodeBuildShare } from '../src/domain/share'
import type { CatalogData, CatalogItem } from '../src/domain/types'

const snapshot: {
  catalogSha256: string; auditIds: number[]; groups: { ids: number[] }[];
  keepIds: number[]; normalKeepIds: number[]; excludedIds: number[];
  unresolvedIds: number[]; previousExcludedIds: number[]; items: CatalogItem[];
  pairs: { excludedId: number; counterpartId: number; keepCounterpart: boolean }[];
} = JSON.parse(readFileSync(new URL('./fixtures/last-non-condition-offer-audit.json', import.meta.url), 'utf8'))
const mounts: { offerBeforeIds: number[]; previousExcludedIds: number[] } = JSON.parse(readFileSync(new URL('./fixtures/mount-offer-audit.json', import.meta.url), 'utf8'))
const removed = [9031, 9919, 11603, 11610, 11617, 11733, 11748, 11819, 13063, 18853, 29133, 29135, 30356]
const keep = [2341, 2361, 8627, 9627]
const sorted = (ids: Iterable<number>) => [...ids].sort((a, b) => a - b)
const source = (id: number) => snapshot.items.find(i => i.id === id)!

function fixture(): Record<string, CatalogItem> {
  // Portable eligible identity universe; the 26 source records are copied verbatim.
  // The appearance counterpart is intentionally outside this equipment universe.
  const items = Object.fromEntries([...mounts.offerBeforeIds, ...mounts.previousExcludedIds].map(id => [id, {
    id, name: `Item ${id}`, raw_type: 'Familier', type_id: 18, type_name: 'Familier',
    item_type_category_id: 0, slot_positions: [8], effects: [], image_path: '',
  } as CatalogItem]))
  for (const item of snapshot.items) if (Object.hasOwn(items, item.id)) items[item.id] = structuredClone(item)
  return items
}

test('last18 identity gate uniquely keeps Flûte de Sarr Ys 8627, never substitutes Dagues Eudin 8927', () => {
  assert.equal(snapshot.catalogSha256, '61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21')
  assert.deepEqual(snapshot.items.filter(i => i.name === 'Flûte de Sarr Ys').map(i => i.id), [8627])
  assert.equal(source(8927).name, 'Dagues Eudin')
  assert.deepEqual(snapshot.groups.map(g => g.ids.length), [4, 2, 7, 3, 2])
  assert.deepEqual(sorted(snapshot.groups.flatMap(g => g.ids)), snapshot.auditIds)
  assert.equal(snapshot.auditIds.length, 18)
  assert.deepEqual(snapshot.keepIds, keep)
  assert.deepEqual(snapshot.excludedIds, removed)
  assert.deepEqual(snapshot.unresolvedIds, [7913])
  assert.deepEqual(sorted([...keep, ...removed, 7913]), snapshot.auditIds)
  assert.equal(new Set([...keep, ...removed, 7913]).size, 18)
})

test('historical last18 delta remains exactly 13 IDs; final Diviseur decision preserves all previous exclusions', () => {
  const items = fixture(), previous = new Set(snapshot.previousExcludedIds)
  assert.equal(Object.keys(items).length, 4093)
  assert.equal(previous.size, 320)
  assert.deepEqual(LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, removed)
  assert.ok(Object.isFrozen(LAST_NON_CONDITION_OFFER_EXCLUDED_IDS))
  const before = sorted(Object.values(items).filter(isBuildEquipment).filter(i => !previous.has(i.id)).map(i => i.id))
  const after = sorted(createEquipmentSearchIndex(items).rows.map(r => r.item.id))
  assert.equal(before.length, 3773)
  const afterLast18Decision = sorted([...after, ...FINAL_CATALOG_OFFER_EXCLUDED_IDS])
  assert.equal(afterLast18Decision.length, 3760)
  assert.equal(after.length, 3759)
  assert.deepEqual(before.filter(id => !afterLast18Decision.includes(id)), removed)
  assert.deepEqual(after.filter(id => !before.includes(id)), [])
  assert.deepEqual(sorted(Object.values(items).filter(i => isEquipmentOfferExcluded(i.id)).map(i => i.id)), sorted([...previous, ...removed, ...FINAL_CATALOG_OFFER_EXCLUDED_IDS]))
  assert.equal(new Set([...previous, ...removed]).size, 333)
  assert.ok([...previous].every(id => !after.includes(id)))
})

test('four resolved KEEP, six normal counterparts and Dagues Eudin stay offered; Diviseur is now source-only', () => {
  const items = fixture(), index = createEquipmentSearchIndex(items)
  const offered = new Set(index.rows.map(r => r.item.id))
  assert.deepEqual(snapshot.normalKeepIds, [11667, 11686, 11706, 12057, 12068, 13245])
  for (const id of [...keep, ...snapshot.normalKeepIds, 8927]) {
    assert.ok(offered.has(id), String(id))
    assert.ok(searchEquipment(index, items[id].name).some(i => i.id === id), String(id))
  }
  assert.equal(isBuildEquipment(source(12203)), false, 'Percimol appearance counterpart is not introduced as a combat weapon')
  assert.ok(!offered.has(12203))
  assert.ok(!offered.has(7913))
  assert.ok(isBuildEquipment(items[7913]))
})

test('degraded decisions preserve demonstrated pairs, including explicit unusable 13063 despite damage', () => {
  assert.deepEqual(snapshot.pairs.map(p => p.excludedId), [11603, 11610, 11617, 11733, 11748, 11819, 13063])
  for (const pair of snapshot.pairs) {
    assert.ok(removed.includes(pair.excludedId))
    if (pair.keepCounterpart) {
      assert.ok(snapshot.normalKeepIds.includes(pair.counterpartId))
      assert.ok(source(pair.counterpartId).effects.length > 0)
    }
  }
  for (const id of [11603, 11610, 11617, 11733, 11748, 11819]) {
    assert.equal(source(id).effects.length, 0)
    assert.equal(source(id).possible_effects?.length, 0)
  }
  assert.match(source(13063).description!, /est inutilisable/)
  assert.ok(source(13063).effects.some(e => e.category === 2))
  assert.ok(source(13245).effects.some(e => e.category === 2))
  assert.equal(source(12203).type_name, "Arme d'apparat")
})

test('all 13 excluded records survive source, library and BP1 hydration with stats unchanged', () => {
  const items = fixture(), catalog: CatalogData = { items, itemSets: {}, recipes: {}, metadata: {} }
  const before = JSON.stringify(catalog), index = createEquipmentSearchIndex(items)
  for (const id of removed) {
    const item = items[id], state = createEmptyBuildState()
    state.slots[itemCompatibleSlots(item)[0]!.key] = id
    const stats = buildStats(catalog, state, [])
    const workspace = createBuildLibraryWorkspace(state)
    workspace.builds = [createSavedBuild(`last18-${id}`, item.name, state, '2026-09-15T00:00:00.000Z')]
    const library = normalizeBuildLibraryWorkspace(JSON.parse(JSON.stringify(workspace)))
    const share = decodeBuildShare(encodeBuildShare(createBuildSharePayload(item.name, state)))!
    for (const restored of [normalizeBuildState(state), library.draft, library.builds[0]!.state, share.state]) {
      assert.deepEqual(equippedItems(catalog, restored), [item])
      assert.deepEqual(buildStats(catalog, restored, []), stats)
    }
    assert.ok(!searchEquipment(index, item.name).some(i => i.id === id))
  }
  assert.equal(JSON.stringify(catalog), before)
})

test('unlisted copies are not excluded by name, age, 1175, characteristic38 or missing effects', () => {
  const items = Object.fromEntries(removed.map((id, index) => {
    const copy = { ...structuredClone(source(id)), id: 900000 + index }
    return [copy.id, copy]
  }))
  assert.equal(createEquipmentSearchIndex(items).rows.length, 13)
  assert.ok(Object.values(items).every(i => !isEquipmentOfferExcluded(i.id)))
})
