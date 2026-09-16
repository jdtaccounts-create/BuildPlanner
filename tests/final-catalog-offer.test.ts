import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createEmptyBuildState, createEquipmentSearchIndex, equippedItems, isBuildEquipment, itemCompatibleSlots, normalizeBuildState, searchEquipment } from '../src/domain/build'
import { FINAL_CATALOG_OFFER_EXCLUDED_IDS, isEquipmentOfferExcluded } from '../src/domain/equipmentOfferPolicy'
import * as offerPolicy from '../src/domain/equipmentOfferPolicy'
import { createBuildLibraryWorkspace, createSavedBuild, normalizeBuildLibraryWorkspace } from '../src/domain/library'
import { createBuildSharePayload, decodeBuildShare, encodeBuildShare } from '../src/domain/share'
import type { CatalogData, CatalogItem } from '../src/domain/types'

const mounts: { offerBeforeIds: number[]; previousExcludedIds: number[] } = JSON.parse(readFileSync(new URL('./fixtures/mount-offer-audit.json', import.meta.url), 'utf8'))
const last18: { previousExcludedIds: number[]; excludedIds: number[]; items: CatalogItem[] } = JSON.parse(readFileSync(new URL('./fixtures/last-non-condition-offer-audit.json', import.meta.url), 'utf8'))
const source = last18.items.find(i => i.id === 7913)!
const priorExcluded = [...last18.previousExcludedIds, ...last18.excludedIds]
const sorted = (ids: Iterable<number>) => [...ids].sort((a, b) => a - b)

test('all frozen policy cohorts form exactly 334 unique IDs before Set deduplication', () => {
  const cohorts = Object.entries(offerPolicy).filter(([name]) => name.endsWith('_EXCLUDED_IDS'))
  const ids: number[] = []
  for (const [name, cohort] of cohorts) {
    assert.ok(Array.isArray(cohort), `${name}: explicit ID array required`)
    assert.ok(Object.isFrozen(cohort), `${name}: cohort must be immutable`)
    assert.ok(cohort.every(id => Number.isSafeInteger(id) && id > 0), `${name}: positive integer IDs only`)
    ids.push(...cohort)
  }
  assert.equal(ids.length, 334)
  assert.equal(new Set(ids).size, ids.length, 'the lookup Set must not hide duplicates within or across cohorts')
  assert.deepEqual(sorted(ids), sorted([...priorExcluded, 7913]))
  assert.ok(ids.every(isEquipmentOfferExcluded))
})

function fixture(): Record<string, CatalogItem> {
  // Same portable identity universe as previous offer tests; 7913 is the real
  // audited record. The current full catalogue/decision registry is checked separately.
  const items = Object.fromEntries([...mounts.offerBeforeIds, ...mounts.previousExcludedIds].map(id => [id, {
    id, name: `Item ${id}`, type_id: 18, type_name: 'Familier', raw_type: 'Familier',
    item_type_category_id: 0, slot_positions: [8], effects: [], image_path: '',
  } as CatalogItem]))
  items[7913] = structuredClone(source)
  return items
}

test('final catalogue decision removes exactly 7913: 3760 -> 3759; all 333 previous exclusions persist', () => {
  const items = fixture(), unchanged = structuredClone(items)
  assert.equal(source.name, 'Le Diviseur (MJ)')
  assert.deepEqual(FINAL_CATALOG_OFFER_EXCLUDED_IDS, [7913])
  assert.ok(Object.isFrozen(FINAL_CATALOG_OFFER_EXCLUDED_IDS))
  assert.equal(priorExcluded.length, 333)
  assert.equal(new Set(priorExcluded).size, 333)
  const eligible = Object.values(items).filter(isBuildEquipment).map(i => i.id)
  const before = eligible.filter(id => !priorExcluded.includes(id))
  const after = createEquipmentSearchIndex(items).rows.map(r => r.item.id)
  const excluded = eligible.filter(isEquipmentOfferExcluded)
  assert.equal(before.length, 3760)
  assert.equal(after.length, 3759)
  assert.deepEqual(before.filter(id => !after.includes(id)), [7913])
  assert.deepEqual(after.filter(id => !before.includes(id)), [])
  assert.deepEqual(sorted(excluded), sorted([...priorExcluded, 7913]))
  assert.equal(excluded.length, 334)
  assert.deepEqual(sorted([...after, ...excluded]), sorted(eligible))
  assert.equal(new Set([...after, ...excluded]).size, 4093)
  assert.deepEqual(items, unchanged)
})

test('Diviseur disappears from global and ring searches without a name/type/no-effect heuristic', () => {
  const items = fixture(), index = createEquipmentSearchIndex(items)
  for (const query of ['Le Diviseur', 'Animagi']) assert.deepEqual(searchEquipment(index, query), [])
  for (const slot of ['ring1', 'ring2']) {
    assert.ok(!index.rows.filter(r => itemCompatibleSlots(r.item).some(s => s.key === slot)).some(r => r.item.id === 7913))
  }
  // Human decision is by ID, even if a future item shares every other field.
  const copy = { ...structuredClone(source), id: 999999 }
  const copyIndex = createEquipmentSearchIndex({ [copy.id]: copy })
  assert.deepEqual(searchEquipment(copyIndex, 'Le Diviseur').map(i => i.id), [999999])
  assert.equal(isEquipmentOfferExcluded(copy.id), false)
})

test('7913 remains source-resolvable in both ring slots, saved builds and BP1 shares', () => {
  const items = fixture(), catalog: CatalogData = { items, itemSets: {}, recipes: {}, metadata: {} }
  const before = JSON.stringify(catalog)
  assert.ok(isBuildEquipment(items[7913]))
  assert.deepEqual(itemCompatibleSlots(items[7913]).map(s => s.key), ['ring1', 'ring2'])
  for (const slot of ['ring1', 'ring2'] as const) {
    const state = createEmptyBuildState()
    state.slots[slot] = 7913
    const workspace = createBuildLibraryWorkspace(state)
    workspace.builds = [createSavedBuild('diviseur-history', source.name, state, '2026-09-16T00:00:00.000Z')]
    const library = normalizeBuildLibraryWorkspace(JSON.parse(JSON.stringify(workspace)))
    const share = decodeBuildShare(encodeBuildShare(createBuildSharePayload(source.name, state)))!
    for (const restored of [normalizeBuildState(state), library.draft, library.builds[0]!.state, share.state]) {
      assert.equal(restored.slots[slot], 7913)
      assert.deepEqual(equippedItems(catalog, restored), [items[7913]])
    }
  }
  assert.equal(JSON.stringify(catalog), before)
})
