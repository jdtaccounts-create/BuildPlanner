import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { BUILD_SLOTS, createEmptyBuildState, createEquipmentSearchIndex } from '../src/domain/build'
import { prepareFastItemSetAddition, initialItemSetResolutionChoices, toggleItemSetRingCandidate,
  itemSetAdditionApplicable, resolveItemSetAddition } from '../src/domain/itemSetAddition'
import type { CatalogData, CatalogItem } from '../src/domain/types'

const catalog = JSON.parse(readFileSync(join(process.env.LOCALAPPDATA!, 'DofusCompanionData/catalog/catalog.json'), 'utf8')) as CatalogData
const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
const rings = catalog.itemSets['97']!.item_ids.map(id => catalog.items[String(id)]!).filter(item => item.slot_positions?.includes(2))
const old = index.rows.map(row => row.item).filter(item => item.slot_positions?.includes(2) && !rings.some(ring => ring.id === item.id)).slice(0, 2)
function fixture(oldCount = 2) {
  const state = createEmptyBuildState()
  state.itemForgemagie = {}
  for (let i = 0; i < oldCount; i++) {
    state.slots[`ring${i + 1}`] = old[i]!.id
    state.itemForgemagie[`ring${i + 1}`] = { 'exo:range': i + 1 }
  }
  return state
}

test('A: two old and one admitted ring start empty, require two, and stage without mutation', () => {
  const state = fixture(), before = structuredClone(state)
  const plan = prepareFastItemSetAddition([rings[0]!], state.slots, catalog.items)
  assert.equal(plan.decisions.length, 0)
  assert.equal(plan.rings!.candidates.length, 3)
  assert.deepEqual(plan.rings!.initialSelection, [])
  assert.equal(itemSetAdditionApplicable(state, plan, {}, []), false)
  const one = toggleItemSetRingCandidate(plan.rings!, [], old[0]!.id)
  assert.equal(resolveItemSetAddition(state, plan, {}, one), null)
  const two = toggleItemSetRingCandidate(plan.rings!, one, rings[0]!.id)
  assert.equal(itemSetAdditionApplicable(state, plan, {}, two), true)
  assert.deepEqual(state, before)
})

test('B: two incoming rings are preselected in C1 admission order', () => {
  const state = fixture(), plan = prepareFastItemSetAddition(rings, state.slots, catalog.items)
  assert.equal(plan.rings!.candidates.length, 4)
  assert.deepEqual(plan.rings!.initialSelection, rings.map(item => item.id))
  assert.equal(itemSetAdditionApplicable(state, plan, {}, plan.rings!.initialSelection), true)
})

test('FIFO and toggle use selection chronology, keep stable unique IDs and restore validity', () => {
  const state = fixture(), plan = prepareFastItemSetAddition(rings, state.slots, catalog.items), group = plan.rings!
  let selection = [old[0]!.id, old[1]!.id]
  selection = toggleItemSetRingCandidate(group, selection, rings[0]!.id)
  assert.deepEqual(selection, [old[1]!.id, rings[0]!.id])
  selection = toggleItemSetRingCandidate(group, selection, old[1]!.id)
  assert.deepEqual(selection, [rings[0]!.id])
  assert.equal(itemSetAdditionApplicable(state, plan, {}, selection), false)
  selection = toggleItemSetRingCandidate(group, selection, old[0]!.id)
  assert.equal(itemSetAdditionApplicable(state, plan, {}, selection), true)
  assert.deepEqual(toggleItemSetRingCandidate(group, selection, -1), selection)
  assert.equal(itemSetAdditionApplicable(state, plan, {}, [old[0]!.id, old[0]!.id]), false)
  assert.equal(itemSetAdditionApplicable(state, plan, {}, [old[0]!.id, -1]), false)
})

test('every legal pair among two old and two incoming rings preserves old slots/FM and C1 reservations', () => {
  const state = fixture(), before = structuredClone(state), plan = prepareFastItemSetAddition(rings, state.slots, catalog.items)
  const ids = plan.rings!.candidates.map(entry => entry.item.id)
  let pairs = 0
  for (let a = 0; a < ids.length; a++) for (let b = a + 1; b < ids.length; b++) {
    const selected = [ids[a]!, ids[b]!]
    const outcome = resolveItemSetAddition(state, plan, {}, selected)!
    assert.ok(outcome)
    assert.deepEqual(new Set([outcome.state.slots.ring1, outcome.state.slots.ring2]), new Set(selected))
    for (const slot of ['ring1', 'ring2']) {
      const unchanged = outcome.state.slots[slot] === state.slots[slot]
      assert.deepEqual(outcome.state.itemForgemagie![slot], unchanged ? state.itemForgemagie![slot] : {})
    }
    assert.deepEqual(state, before)
    pairs++
  }
  assert.equal(pairs, 6)
  const forward = resolveItemSetAddition(state, plan, {}, rings.map(item => item.id))!
  const reversed = resolveItemSetAddition(state, plan, {}, rings.map(item => item.id).reverse())!
  assert.deepEqual(forward.state, reversed.state, 'chronology cannot swap destinations')
  assert.equal(forward.state.slots.ring1, rings[0]!.id)
  assert.equal(forward.state.slots.ring2, rings[1]!.id)
})

for (const [label, oldCount, incomingCount] of [['C', 1, 1], ['D', 0, 1], ['F', 0, 2]] as const) {
  test(`${label}: all available candidates are retained automatically without an impossible cardinality`, () => {
    const state = fixture(oldCount), plan = prepareFastItemSetAddition(rings.slice(0, incomingCount), state.slots, catalog.items)
    assert.equal(plan.rings!.requiredCount, Math.min(2, oldCount + incomingCount))
    assert.equal(plan.rings!.initialSelection.length, plan.rings!.requiredCount)
    assert.equal(plan.decisions.length, 0)
    const result = resolveItemSetAddition(state, plan, {})!
    assert.ok(result)
    assert.equal(Object.values(result.state.slots).filter(Boolean).length, oldCount + incomingCount)
  })
}

test('E: keeping the old and second incoming ring revokes the first provisional free-slot assignment', () => {
  const state = fixture(1), before = structuredClone(state), plan = prepareFastItemSetAddition(rings, state.slots, catalog.items)
  assert.equal(plan.rings!.incoming[0]!.slotKey, 'ring2')
  assert.deepEqual(plan.rings!.initialSelection, rings.map(item => item.id))
  for (const incoming of rings) {
    const result = resolveItemSetAddition(state, plan, {}, [old[0]!.id, incoming.id])!
    assert.ok(result)
    assert.equal(result.state.slots.ring1, old[0]!.id)
    assert.equal(result.state.slots.ring2, incoming.id)
    assert.deepEqual(result.state.itemForgemagie!.ring1, state.itemForgemagie!.ring1)
    assert.deepEqual(result.state.itemForgemagie!.ring2, {})
  }
  const both = resolveItemSetAddition(state, plan, {})!
  assert.equal(both.state.slots.ring2, rings[0]!.id)
  assert.equal(both.state.slots.ring1, rings[1]!.id)
  assert.deepEqual(state, before)
})

test('G/H: C1 surplus stays excluded and an already-equipped entrant has only one identity', () => {
  const state = fixture()
  const entrants = catalog.itemSets['514']!.item_ids.map(id => catalog.items[String(id)]!).filter(item => item.slot_positions?.includes(2))
  const plan = prepareFastItemSetAddition(entrants, state.slots, catalog.items)
  assert.equal(plan.skipped, entrants.length - 2)
  assert.equal(plan.rings!.candidates.length, 4)
  assert.equal(plan.rings!.candidates.some(entry => entry.item.id === entrants[2]!.id), false)
  assert.equal(resolveItemSetAddition(state, plan, {}, [entrants[0]!.id, entrants[2]!.id]), null)
  const dedup = prepareFastItemSetAddition([old[0]!, rings[0]!], state.slots, catalog.items)
  assert.equal(dedup.rings!.candidates.length, 3)
  assert.equal(dedup.rings!.candidates.filter(entry => entry.item.id === old[0]!.id).length, 1)
  assert.equal(prepareFastItemSetAddition(old, state.slots, catalog.items).rings, undefined)
})

test('real Bouftou: seven ordinary defaults and one incomplete ring arbitration form a single atomic plan', () => {
  const incoming = catalog.itemSets['1']!.item_ids.map(id => catalog.items[String(id)]!).filter(Boolean)
  const excluded = new Set(incoming.map(item => item.id))
  const state = createEmptyBuildState()
  state.itemForgemagie = {}
  for (const slot of BUILD_SLOTS) {
    const current = index.rows.find(row => slot.accepts(row.item) && !excluded.has(row.item.id))!.item
    state.slots[slot.key] = current.id
    state.itemForgemagie[slot.key] = { 'exo:range': 1 }
    excluded.add(current.id)
  }
  const before = structuredClone(state), plan = prepareFastItemSetAddition(incoming, state.slots, catalog.items)
  const defaults = initialItemSetResolutionChoices(plan)
  assert.equal(plan.decisions.length, 7)
  assert.equal(plan.rings!.candidates.length, 3)
  assert.deepEqual(plan.rings!.initialSelection, [])
  assert.ok(plan.decisions.every(decision => decision.options.find(option => option.id === defaults[decision.id])!.outcome === 'EQUIP'))
  assert.equal(resolveItemSetAddition(state, plan, defaults, []), null)
  const ringIds = [plan.rings!.incoming[0]!.item.id, state.slots.ring2!]
  const full = resolveItemSetAddition(state, plan, defaults, ringIds)!
  assert.equal(full.added, 8)
  const ordinary = plan.decisions[0]!, assignment = plan.assignments.find(entry => entry.decisionId === ordinary.id)!
  const mixed = { ...defaults, [ordinary.id]: ordinary.options.find(option => option.outcome === 'KEEP')!.id }
  const adjusted = resolveItemSetAddition(state, plan, mixed, ringIds)!
  assert.equal(adjusted.added, 7)
  assert.equal(adjusted.state.slots[assignment.slotKey], state.slots[assignment.slotKey])
  for (const slot of BUILD_SLOTS.filter(slot => slot.key !== assignment.slotKey)) {
    assert.equal(adjusted.state.slots[slot.key], full.state.slots[slot.key])
    assert.deepEqual(adjusted.state.itemForgemagie![slot.key], full.state.itemForgemagie![slot.key])
  }
  assert.deepEqual(state, before, 'selection, cancellation and preparing outcomes never mutate the source')
  assert.equal(itemSetAdditionApplicable(full.state, plan, defaults, ringIds), false, 'stale source blocks second publication')
})
