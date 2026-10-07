import assert from 'node:assert/strict'
import test from 'node:test'
import { createEmptyBuildState } from '../src/domain/build'
import { itemSetAdditionConflicts, itemSetConflictChoicesComplete, planItemSetAddition, resolveItemSetAddition } from '../src/domain/itemSetAddition'
import type { BuildState, CatalogItem } from '../src/domain/types'

function item(id: number, name: string, slotPosition: number | number[]): CatalogItem {
  return {
    id,
    name,
    raw_type: name.startsWith('Anneau') ? 'Anneau' : 'Chapeau',
    type_id: null,
    type_name: name.startsWith('Anneau') ? 'Anneau' : 'Chapeau',
    item_type_category_id: 0,
    item_type_in_encyclopedia: true,
    slot_positions: Array.isArray(slotPosition) ? slotPosition : [slotPosition],
    image_path: '',
  }
}

function stateWith(slots: Record<string, number | null>, itemForgemagie: BuildState['itemForgemagie'] = {}): BuildState {
  return { ...createEmptyBuildState(), slots: { ...createEmptyBuildState().slots, ...slots }, itemForgemagie }
}

test('one conflict can keep the current item without changing its FM', () => {
  const current = item(10, 'Chapeau actuel', 6)
  const incoming = item(11, 'Chapeau de panoplie', 6)
  const state = stateWith({ hat: current.id }, { hat: { 'exo:actionPoints': 1 } })
  const plan = planItemSetAddition([incoming], state.slots, { [current.id]: current })

  assert.deepEqual(itemSetAdditionConflicts(plan).map(({ slotKey }) => slotKey), ['hat'])
  const outcome = resolveItemSetAddition(state, plan, { hat: 'keep' })
  assert.ok(outcome)
  assert.equal(outcome.state.slots.hat, current.id)
  assert.deepEqual(outcome.state.itemForgemagie?.hat, { 'exo:actionPoints': 1 })
  assert.equal(outcome.retained, 1)
  assert.equal(outcome.replaced, 0)
})

test('one conflict can replace the current item and clears only that slot FM', () => {
  const current = item(20, 'Chapeau actuel', 6)
  const incoming = item(21, 'Chapeau de panoplie', 6)
  const state = stateWith({ hat: current.id, ring1: 30 }, {
    hat: { 'exo:range': 2 },
    ring1: { 'exo:actionPoints': 1 },
  })
  const plan = planItemSetAddition([incoming], state.slots, { [current.id]: current })
  const outcome = resolveItemSetAddition(state, plan, { hat: 'replace' })

  assert.ok(outcome)
  assert.equal(outcome.state.slots.hat, incoming.id)
  assert.deepEqual(outcome.state.itemForgemagie?.hat, {})
  assert.deepEqual(outcome.state.itemForgemagie?.ring1, { 'exo:actionPoints': 1 })
  assert.equal(outcome.replaced, 1)
})

test('multiple conflicts stage a mixed keep/replace decision and apply together', () => {
  const currentRing = item(40, 'Anneau actuel', [2, 4])
  const incomingRing = item(41, 'Anneau de panoplie', [2, 4])
  const currentHat = item(42, 'Chapeau actuel', 6)
  const incomingHat = item(43, 'Chapeau de panoplie', 6)
  const currentRing2 = item(44, 'Second anneau actuel', [2, 4])
  const state = stateWith({ ring1: currentRing.id, ring2: currentRing2.id, hat: currentHat.id }, {
    ring1: { 'exo:actionPoints': 1 },
    ring2: { 'exo:range': 1 },
    hat: { 'exo:movementPoints': 1 },
  })
  const itemsById = { [currentRing.id]: currentRing, [currentRing2.id]: currentRing2, [currentHat.id]: currentHat }
  const plan = planItemSetAddition([incomingRing, incomingHat], state.slots, itemsById)
  const choices = { ring1: 'keep', hat: 'replace' } as const

  assert.equal(itemSetConflictChoicesComplete(plan, choices), true)
  const outcome = resolveItemSetAddition(state, plan, choices)
  assert.ok(outcome)
  assert.equal(outcome.state.slots.ring1, currentRing.id)
  assert.equal(outcome.state.slots.ring2, currentRing2.id)
  assert.equal(outcome.state.slots.hat, incomingHat.id)
  assert.deepEqual(outcome.state.itemForgemagie?.ring1, { 'exo:actionPoints': 1 })
  assert.deepEqual(outcome.state.itemForgemagie?.hat, {})
  assert.equal(outcome.retained, 1)
  assert.equal(outcome.replaced, 1)
})

test('partial decisions and cancellation leave the source Build strictly unchanged', () => {
  const currentRing = item(50, 'Anneau actuel', [2, 4])
  const currentRing2 = item(51, 'Second anneau actuel', [2, 4])
  const incomingRing = item(52, 'Anneau de panoplie', [2, 4])
  const currentHat = item(53, 'Chapeau actuel', 6)
  const incomingHat = item(54, 'Chapeau de panoplie', 6)
  const state = stateWith({ ring1: currentRing.id, ring2: currentRing2.id, hat: currentHat.id }, {
    ring1: { 'exo:actionPoints': 1 },
    ring2: { 'exo:range': 1 },
    hat: { 'exo:range': 2 },
  })
  const before = structuredClone(state)
  const plan = planItemSetAddition([incomingRing, incomingHat], state.slots, { [currentRing.id]: currentRing, [currentRing2.id]: currentRing2, [currentHat.id]: currentHat })

  const partialChoices = { ring1: 'replace' } as const
  assert.equal(itemSetConflictChoicesComplete(plan, partialChoices), false)
  assert.equal(resolveItemSetAddition(state, plan, partialChoices), null)
  assert.deepEqual(state, before, 'staging decisions never mutates the source Build')
})

test('Escape cancellation is the same discard operation: partial decisions have no Build result', () => {
  const current = item(60, 'Chapeau actuel', 6)
  const incoming = item(61, 'Chapeau de panoplie', 6)
  const currentRing = item(62, 'Anneau actuel', [2, 4])
  const incomingRing = item(63, 'Anneau de panoplie', [2, 4])
  const currentRing2 = item(64, 'Second anneau actuel', [2, 4])
  const state = stateWith({ hat: current.id, ring1: currentRing.id, ring2: currentRing2.id }, {
    hat: { 'exo:actionPoints': 1 }, ring1: { 'exo:range': 1 }, ring2: { 'exo:movementPoints': 1 },
  })
  const before = structuredClone(state)
  const plan = planItemSetAddition([incoming, incomingRing], state.slots, { [current.id]: current, [currentRing.id]: currentRing, [currentRing2.id]: currentRing2 })
  const partial = { hat: 'replace' } as const

  assert.equal(itemSetConflictChoicesComplete(plan, partial), false, 'Escape occurs before all lines are decided')
  assert.equal(resolveItemSetAddition(state, plan, partial), null)
  assert.deepEqual(state, before, 'Escape discards partial decisions without a Build mutation')
})

test('Replace destination is staged, then Conflicts resolves it without an early Build mutation', () => {
  const ring1 = item(70, 'Anneau 1 actuel', [2, 4])
  const ring2 = item(71, 'Anneau 2 actuel', [2, 4])
  const incomingFixedRing = item(75, 'Anneau à destination fixe', [2, 4])
  const incomingRing = item(72, 'Anneau multi-slot de panoplie', [2, 4])
  const incomingHat = item(73, 'Chapeau de panoplie', 6)
  const currentHat = item(74, 'Chapeau actuel', 6)
  const state = stateWith({ ring1: ring1.id, ring2: ring2.id, hat: currentHat.id }, {
    ring1: { 'exo:range': 2 }, ring2: { 'exo:actionPoints': 1 }, hat: { 'exo:movementPoints': 1 },
  })
  const before = structuredClone(state)
  const plan = planItemSetAddition([incomingFixedRing, incomingRing, incomingHat], state.slots, {
    [ring1.id]: ring1, [ring2.id]: ring2, [currentHat.id]: currentHat,
  }, { [incomingRing.id]: 'ring1' })
  const ringAssignment = plan.assignments.find(({ item: planned }) => planned.id === incomingRing.id)
  const fixedAssignment = plan.assignments.find(({ item: planned }) => planned.id === incomingFixedRing.id)

  assert.equal(ringAssignment?.slotKey, 'ring1')
  assert.equal(ringAssignment?.destinationChosen, true)
  assert.equal(fixedAssignment?.slotKey, 'ring2', 'the prior set assignment cannot reserve the explicitly chosen destination')
  assert.equal(state.slots.ring1, ring1.id, 'choosing Replace destination has not mutated Build')
  assert.deepEqual(state, before)
  assert.equal(itemSetAdditionConflicts(plan).length, 3, 'the chosen destination and remaining collisions go to Conflicts')

  const outcome = resolveItemSetAddition(state, plan, { ring1: 'replace', ring2: 'replace', hat: 'keep' })
  assert.ok(outcome)
  assert.equal(outcome.state.slots.ring1, incomingRing.id)
  assert.equal(outcome.state.slots.ring2, incomingFixedRing.id)
  assert.equal(outcome.state.slots.hat, currentHat.id)
  assert.deepEqual(outcome.state.itemForgemagie?.ring1, {})
  assert.deepEqual(outcome.state.itemForgemagie?.ring2, {})
  assert.deepEqual(outcome.state.itemForgemagie?.hat, { 'exo:movementPoints': 1 })
})

test('already-equipped set members stay ignored and unassignable members stay counted as skipped', () => {
  const equipped = item(80, 'Anneau déjà équipé', [2, 4])
  const incoming = item(81, 'Chapeau de panoplie', 6)
  const unassignable = item(82, 'Objet non équipable', [])
  const state = stateWith({ ring1: equipped.id })
  const plan = planItemSetAddition([equipped, incoming, unassignable], state.slots, { [equipped.id]: equipped })

  assert.deepEqual(plan.assignments.map(({ item: planned }) => planned.id), [incoming.id])
  assert.equal(plan.skipped, 1)
  const outcome = resolveItemSetAddition(state, plan, {})
  assert.ok(outcome)
  assert.equal(outcome.state.slots.ring1, equipped.id)
  assert.equal(outcome.state.slots.hat, incoming.id)
  assert.equal(outcome.skipped, 1)
})
