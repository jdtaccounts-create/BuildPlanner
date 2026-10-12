import assert from 'node:assert/strict'
import test from 'node:test'
import { createEmptyBuildState } from '../src/domain/build'
import { chooseItemSetResolutionOption, itemSetResolutionOptionAvailable, itemSetAdditionConflicts, itemSetConflictChoicesComplete, planItemSetAddition, resolveItemSetAddition, type ItemSetAdditionPlan } from '../src/domain/itemSetAddition'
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

function choicesFor(plan: ItemSetAdditionPlan, bySlot: Record<string, 'keep' | 'replace'>): Record<string, string> {
  return Object.fromEntries(plan.decisions.flatMap(decision => {
    const assignment = plan.assignments.find(entry => entry.decisionId === decision.id)!
    const choice = bySlot[assignment.slotKey]
    const option = decision.options.find(option => choice === 'keep' ? option.outcome === 'KEEP' : option.slotKey === assignment.slotKey)
    return choice && option ? [[decision.id, option.id]] : []
  }))
}

test('one conflict can keep the current item without changing its FM', () => {
  const current = item(10, 'Chapeau actuel', 6)
  const incoming = item(11, 'Chapeau de panoplie', 6)
  const state = stateWith({ hat: current.id }, { hat: { 'exo:actionPoints': 1 } })
  const plan = planItemSetAddition([incoming], state.slots, { [current.id]: current })

  assert.deepEqual(itemSetAdditionConflicts(plan).flatMap(({ destinations }) => destinations.map(({ slotKey }) => slotKey)), ['hat'])
  const outcome = resolveItemSetAddition(state, plan, choicesFor(plan, { hat: 'keep' }))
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
  const outcome = resolveItemSetAddition(state, plan, choicesFor(plan, { hat: 'replace' }))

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
  const choices = choicesFor(plan, { ring1: 'keep', hat: 'replace' })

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

  const partialChoices = choicesFor(plan, { ring1: 'replace' })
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
  const partial = choicesFor(plan, { hat: 'replace' })

  assert.equal(itemSetConflictChoicesComplete(plan, partial), false, 'Escape occurs before all lines are decided')
  assert.equal(resolveItemSetAddition(state, plan, partial), null)
  assert.deepEqual(state, before, 'Escape discards partial decisions without a Build mutation')
})

test('two occupied rings expose three distinct outcomes and globally reserve chosen destinations', () => {
  const ring1 = item(70, 'Anneau 1 actuel', [2, 4])
  const ring2 = item(71, 'Anneau 2 actuel', [2, 4])
  const incoming1 = item(72, 'Anneau entrant 1', [2, 4])
  const incoming2 = item(73, 'Anneau entrant 2', [2, 4])
  const state = stateWith({ ring1: 70, ring2: 71 }, { ring1: { 'exo:range': 1 }, ring2: { 'exo:actionPoints': 1 } })
  const before = structuredClone(state)
  const single = planItemSetAddition([incoming1], state.slots, { 70: ring1, 71: ring2 })
  const decision = single.decisions[0]!
  assert.equal(decision.type, 'MULTI_DESTINATION_CONFLICT')
  assert.equal(decision.options.length, 3)
  const results = decision.options.map(option => resolveItemSetAddition(state, single, { [decision.id]: option.id })!)
  assert.equal(new Set(results.map(result => JSON.stringify(result.state.slots))).size, 3)
  assert.deepEqual(results[0]!.state.itemForgemagie, state.itemForgemagie)
  assert.deepEqual(results[1]!.state.itemForgemagie!.ring1, {})
  assert.deepEqual(results[1]!.state.itemForgemagie!.ring2, state.itemForgemagie!.ring2)
  assert.deepEqual(results[2]!.state.itemForgemagie!.ring1, state.itemForgemagie!.ring1)
  assert.deepEqual(results[2]!.state.itemForgemagie!.ring2, {})

  const plan = planItemSetAddition([incoming1, incoming2], state.slots, { 70: ring1, 71: ring2 })
  const [first, second] = plan.decisions
  const firstRing1 = first!.options.find(option => option.slotKey === 'ring1')!
  const secondRing1 = second!.options.find(option => option.slotKey === 'ring1')!
  const secondRing2 = second!.options.find(option => option.slotKey === 'ring2')!
  const partial = chooseItemSetResolutionOption(plan, {}, first!.id, firstRing1.id)!
  assert.equal(itemSetResolutionOptionAvailable(plan, partial, second!.id, secondRing1.id), false)
  assert.equal(chooseItemSetResolutionOption(plan, partial, second!.id, secondRing1.id), null)
  const impossible = { ...partial, [second!.id]: secondRing1.id }
  assert.equal(itemSetConflictChoicesComplete(plan, impossible), false)
  assert.equal(resolveItemSetAddition(state, plan, impossible), null)
  const choices = chooseItemSetResolutionOption(plan, partial, second!.id, secondRing2.id)!
  const result = resolveItemSetAddition(state, plan, choices)!
  assert.equal(result.state.slots.ring1, incoming1.id)
  assert.equal(result.state.slots.ring2, incoming2.id)
  assert.deepEqual(state, before)
  assert.equal(resolveItemSetAddition(result.state, plan, choices), null, 'a stale transaction cannot be applied twice')
  const kept = chooseItemSetResolutionOption(plan, partial, first!.id, first!.options[0]!.id)!
  assert.equal(itemSetResolutionOptionAvailable(plan, kept, second!.id, secondRing1.id), true, 'KEEP releases only the staged reservation')
})

test('first free ring is automatic and its reserved destination cannot be stolen', () => {
  const ring = item(90, 'Anneau actuel', [2, 4])
  const incoming1 = item(91, 'Anneau entrant 1', [2, 4])
  const incoming2 = item(92, 'Anneau entrant 2', [2, 4])
  const state = stateWith({ ring1: ring.id })
  const single = planItemSetAddition([incoming1], state.slots, { 90: ring })
  assert.equal(single.decisions.length, 0)
  assert.equal(single.assignments[0]!.slotKey, 'ring2')
  assert.equal(resolveItemSetAddition(state, single, {})!.state.slots.ring2, incoming1.id)
  const both = planItemSetAddition([incoming1, incoming2], state.slots, { 90: ring })
  assert.equal(both.decisions.length, 1)
  assert.equal(both.decisions[0]!.type, 'SIMPLE_CONFLICT')
  assert.deepEqual(both.decisions[0]!.options.map(option => option.slotKey), [null, 'ring1'])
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
test('current Bouftou, Ventouse, Ephedrya and Dragoeuf corpus preserves C1 admission in general and temporary pair plans', async () => {
  const { readFile } = await import('node:fs/promises')
  const { createEquipmentSearchIndex, BUILD_SLOTS } = await import('../src/domain/build')
  const { join } = await import('node:path')
  const catalog = JSON.parse(await readFile(join(process.env.LOCALAPPDATA || '', 'DofusCompanionData', 'catalog', 'catalog.json'), 'utf8'))
  const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
  const selected = (id: number) => catalog.itemSets[String(id)].item_ids.map((itemId: number) => catalog.items[String(itemId)]).filter(Boolean) as CatalogItem[]
  const occupied = stateWith(Object.fromEntries(BUILD_SLOTS.map(slot => [slot.key, index.rows.find(row => slot.accepts(row.item) && ![1, 97, 514, 56].some(id => selected(id).some(item => item.id === row.item.id)))!.item.id])))
  const bouftou = planItemSetAddition(selected(1), occupied.slots, catalog.items)
  assert.equal(bouftou.decisions.length, 8)
  assert.equal(bouftou.decisions.reduce((n, decision) => n + decision.options.length, 0), 17)
  const pairs = planItemSetAddition(selected(1), occupied.slots, catalog.items, 'deterministic-slot')
  assert.equal(pairs.decisions.length, 8)
  assert.equal(pairs.decisions.reduce((n, decision) => n + decision.options.length, 0), 16)
  assert.deepEqual(pairs.assignments, bouftou.assignments, 'only available outcomes change, not C1 admission/reservations')
  assert.equal(pairs.decisions.find(decision => decision.item.id === 2419)!.destinations[0]!.slotKey, 'ring1')
  for (const id of [97, 514]) {
    const plan = planItemSetAddition(selected(id), occupied.slots, catalog.items)
    const rings = plan.decisions.filter(decision => decision.destinations.some(destination => destination.slotKey === 'ring1'))
    assert.equal(rings.length, 2)
    let choices: Record<string, string> = {}
    for (const decision of plan.decisions) {
      const option = decision.options.find(option => option.outcome === 'EQUIP' && itemSetResolutionOptionAvailable(plan, choices, decision.id, option.id))!
      choices = chooseItemSetResolutionOption(plan, choices, decision.id, option.id)!
    }
    const outcome = resolveItemSetAddition(occupied, plan, choices)!
    assert.ok(outcome)
    assert.notEqual(outcome.state.slots.ring1, outcome.state.slots.ring2)
    assert.equal(plan.skipped, id === 514 ? 2 : 0)
    const fixed = planItemSetAddition(selected(id), occupied.slots, catalog.items, 'deterministic-slot')
    assert.deepEqual(fixed.assignments, plan.assignments)
    assert.equal(fixed.skipped, plan.skipped)
    assert.ok(fixed.decisions.every(decision => decision.options.length === 2 && decision.destinations.length === 1))
    assert.deepEqual(fixed.decisions.filter(decision => decision.item.slot_positions?.some(position => position === 2 || position === 4))
      .map(decision => decision.destinations[0]!.slotKey), ['ring1', 'ring2'])
    const fixedResult = resolveItemSetAddition(occupied, fixed, choicesFor(fixed, Object.fromEntries(fixed.assignments.map(entry => [entry.slotKey, 'replace']))))!
    assert.deepEqual(fixedResult.state, outcome.state, 'temporary pairs preserve the deterministic C1 equip result')
  }
  const dragoeuf = planItemSetAddition(selected(56), occupied.slots, catalog.items)
  assert.equal(dragoeuf.skipped, 3)
  assert.equal(dragoeuf.assignments.find(assignment => assignment.slotKey === 'weapon')!.item.id, 8295)
  const fixedDragoeuf = planItemSetAddition(selected(56), occupied.slots, catalog.items, 'deterministic-slot')
  assert.deepEqual(fixedDragoeuf.assignments, dragoeuf.assignments)
  assert.equal(fixedDragoeuf.skipped, 3)
})

test('temporary pairs reserve Ring 1 then Ring 2, keep C1 surplus and publish only a complete transaction', () => {
  const current1 = item(100, 'Anneau actuel 1', [2, 4])
  const current2 = item(101, 'Anneau actuel 2', [2, 4])
  const entrants = [102, 103, 104].map(id => item(id, `Anneau entrant ${id}`, [2, 4]))
  const state = stateWith({ ring1: 100, ring2: 101 }, { ring1: { 'exo:range': 1 }, ring2: { 'exo:actionPoints': 1 } })
  const before = structuredClone(state)
  const single = planItemSetAddition([entrants[0]!], state.slots, { 100: current1, 101: current2 }, 'deterministic-slot')
  assert.deepEqual(single.decisions[0]!.options.map(option => [option.outcome, option.slotKey]), [['KEEP', null], ['EQUIP', 'ring1']])
  const plan = planItemSetAddition(entrants, state.slots, { 100: current1, 101: current2 }, 'deterministic-slot')
  assert.equal(plan.skipped, 1)
  assert.deepEqual(plan.decisions.map(decision => decision.destinations[0]!.slotKey), ['ring1', 'ring2'])
  assert.equal(new Set(plan.decisions.map(decision => decision.item.id)).size, 2)
  assert.ok(plan.decisions.every(decision => decision.options.length === 2))
  const partial = choicesFor(plan, { ring1: 'keep' })
  assert.equal(resolveItemSetAddition(state, plan, partial), null)
  assert.deepEqual(state, before, 'discarding a partial plan leaves slots and FM unchanged')
  assert.equal(plan.decisions[1]!.options[1]!.slotKey, 'ring2', 'KEEP never silently moves another entrant to Ring 1')
  const result = resolveItemSetAddition(state, plan, choicesFor(plan, { ring1: 'keep', ring2: 'replace' }))!
  assert.equal(result.state.slots.ring1, 100)
  assert.equal(result.state.slots.ring2, 103)
  assert.deepEqual(result.state.itemForgemagie!.ring1, state.itemForgemagie!.ring1)
  assert.deepEqual(result.state.itemForgemagie!.ring2, {})
  assert.deepEqual(state, before)
  assert.equal(resolveItemSetAddition(result.state, plan, choicesFor(plan, { ring1: 'keep', ring2: 'replace' })), null)
  const free = planItemSetAddition([entrants[0]!], stateWith({ ring2: 101 }).slots, { 101: current2 }, 'deterministic-slot')
  assert.equal(free.decisions.length, 0)
  assert.equal(free.assignments[0]!.slotKey, 'ring1')
})
