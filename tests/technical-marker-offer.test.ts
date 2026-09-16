import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createEmptyBuildState, createEquipmentSearchIndex, equippedItems, itemCompatibleSlots, normalizeBuildState } from '../src/domain/build'
import { TECHNICAL_MARKER_OFFER_EXCLUDED_IDS, EMPTY_EFFECTS_OFFER_EXCLUDED_IDS, LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, FINAL_CATALOG_OFFER_EXCLUDED_IDS, isEquipmentOfferExcluded } from '../src/domain/equipmentOfferPolicy'
import type { CatalogData, CatalogItem } from '../src/domain/types'

const snapshot: { catalogSha256: string; items: CatalogItem[] } = JSON.parse(readFileSync(new URL('./fixtures/technical-marker-offer-audit.json', import.meta.url), 'utf8'))
const mounts = JSON.parse(readFileSync(new URL('./fixtures/mount-offer-audit.json', import.meta.url), 'utf8')) as { offerBeforeIds: number[]; previousExcludedIds: number[] }
const sorted = (ids: Iterable<number>) => [...ids].sort((a, b) => a - b)
const keep = [2154, 2155, 2156, 8575, 10830, 10836, 10846, 10971, 19637]
const removed = [9396, 15157, 15660, 18145, 18146, 19639, 19641]

// Evidence classification is test-only and bounded to these 16 records. It must
// never become a global offer rule. Includes real Pods and life-steal damage.
const statEffects = new Set([111, 112, 115, 117, 119, 123, 124, 125, 126, 128, 138, 158, 174, 240, 241, 242, 243, 244])
const damageEffects = new Set([94, 95, 99, 100])
const technicalEffects = new Set([812, 981, 2818])

test('16 audited technical-marker items split into exactly nine useful KEEP and seven no-stat/no-damage exclusions', () => {
  assert.equal(snapshot.catalogSha256, '61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21')
  assert.deepEqual(sorted(snapshot.items.map(i => i.id)), sorted([...keep, ...removed]))
  assert.equal(new Set(snapshot.items.map(i => i.id)).size, 16)
  assert.deepEqual(TECHNICAL_MARKER_OFFER_EXCLUDED_IDS, removed)
  for (const item of snapshot.items) {
    const effects = item.effects ?? []
    assert.ok(effects.every(e => statEffects.has(e.effectId) || damageEffects.has(e.effectId) || technicalEffects.has(e.effectId)), `unreviewed effect on ${item.id}`)
    const stat = effects.some(e => statEffects.has(e.effectId) && e.characteristic > 0 && (e.from !== 0 || e.to !== 0))
    const damage = !!item.weapon && effects.some(e => damageEffects.has(e.effectId) && e.category === 2 && (e.from > 0 || e.to > 0))
    assert.equal(stat || damage, keep.includes(item.id), String(item.id))
    assert.equal(isEquipmentOfferExcluded(item.id), removed.includes(item.id))
    if (removed.includes(item.id)) assert.ok(effects.every(e => technicalEffects.has(e.effectId)))
  }
})

test('historical technical-marker delta remains exactly seven IDs; previous exclusions persist', () => {
  const items: Record<string, CatalogItem> = Object.fromEntries([...mounts.offerBeforeIds, ...mounts.previousExcludedIds].map(id => [id, {
    id, name: `Item ${id}`, raw_type: 'Familier', type_id: 18, type_name: 'Familier', item_type_category_id: 0, slot_positions: [8], effects: [], image_path: '',
  }]))
  for (const item of snapshot.items) items[item.id] = structuredClone(item)
  assert.equal(Object.keys(items).length, 4093)
  const before = sorted(Object.values(items).filter(i => !isEquipmentOfferExcluded(i.id) || removed.includes(i.id) || EMPTY_EFFECTS_OFFER_EXCLUDED_IDS.includes(i.id) || LAST_NON_CONDITION_OFFER_EXCLUDED_IDS.includes(i.id) || FINAL_CATALOG_OFFER_EXCLUDED_IDS.includes(i.id)).map(i => i.id))
  const after = sorted(createEquipmentSearchIndex(items).rows.map(r => r.item.id))
  const afterTechnicalDecision = sorted([...after, ...[...EMPTY_EFFECTS_OFFER_EXCLUDED_IDS, ...LAST_NON_CONDITION_OFFER_EXCLUDED_IDS, ...FINAL_CATALOG_OFFER_EXCLUDED_IDS].filter(id => before.includes(id))])
  assert.equal(before.length, 3798)
  assert.equal(afterTechnicalDecision.length, 3791)
  assert.equal(after.length, 3759)
  assert.deepEqual(before.filter(id => !afterTechnicalDecision.includes(id)), removed)
  assert.deepEqual(after.filter(id => !before.includes(id)), [])
  assert.ok(keep.every(id => after.includes(id)))
  assert.equal(Object.values(items).filter(i => isEquipmentOfferExcluded(i.id) && !removed.includes(i.id) && !EMPTY_EFFECTS_OFFER_EXCLUDED_IDS.includes(i.id) && !LAST_NON_CONDITION_OFFER_EXCLUDED_IDS.includes(i.id) && !FINAL_CATALOG_OFFER_EXCLUDED_IDS.includes(i.id)).length, 295)
  const unrelated = { ...items[9396]!, id: 999999 }
  assert.equal(createEquipmentSearchIndex({ [unrelated.id]: unrelated }).rows.length, 1, 'no rule by name, PX or absence of stats')
})

test('seven exclusions preserve source data, raw criteria and old-build ID hydration', () => {
  const items = Object.fromEntries(snapshot.items.map(i => [i.id, structuredClone(i)]))
  const catalog: CatalogData = { items, itemSets: {}, recipes: {}, metadata: {} }
  const before = JSON.stringify(catalog)
  createEquipmentSearchIndex(items)
  for (const id of removed) {
    const item = items[id]!, state = createEmptyBuildState()
    state.slots[itemCompatibleSlots(item)[0]!.key] = id
    assert.deepEqual(equippedItems(catalog, normalizeBuildState(state)), [item])
  }
  assert.equal(JSON.stringify(catalog), before)
})
