import { itemCompatibleSlots } from './build'
import type { BuildState, CatalogItem } from './types'

export interface ItemSetAdditionAssignment {
  slotKey: string
  item: CatalogItem
  existing: CatalogItem | null
  decisionId: string | null
}

export interface ItemSetResolutionOption {
  id: string
  outcome: 'KEEP' | 'EQUIP'
  slotKey: string | null
}

export interface ItemSetResolutionDecision {
  id: string
  type: 'SIMPLE_CONFLICT' | 'MULTI_DESTINATION_CONFLICT'
  item: CatalogItem
  destinations: { slotKey: string; existing: CatalogItem | null }[]
  options: ItemSetResolutionOption[]
}

/** Decision identity -> option identity, never a slot-local keep/replace map. */
export type ItemSetResolutionChoices = Record<string, string>

/** Temporary historical pairs opt in without removing general N-option plans. */
export type ItemSetDestinationPolicy = 'all-compatible' | 'deterministic-slot'

export interface ItemSetAdditionPlan {
  assignments: ItemSetAdditionAssignment[]
  decisions: ItemSetResolutionDecision[]
  sourceSlots: BuildState['slots']
  skipped: number
  rings?: ItemSetRingSelection
}

export interface ItemSetRingCandidate {
  item: CatalogItem
  sourceSlot: string | null
}

/** Admission remains C1; selection order never determines slot assignment. */
export interface ItemSetRingSelection {
  candidates: ItemSetRingCandidate[]
  incoming: ItemSetAdditionAssignment[]
  slotKeys: string[]
  requiredCount: number
  initialSelection: number[]
}

export function prepareFastItemSetAddition(
  items: CatalogItem[], slots: BuildState['slots'], itemsById: Record<string, CatalogItem>,
): ItemSetAdditionPlan {
  const plan = planItemSetAddition(items, slots, itemsById, 'deterministic-slot')
  const slotKeys = ['ring1', 'ring2']
  const incoming = plan.assignments.filter(entry => slotKeys.includes(entry.slotKey))
  if (!incoming.length) return plan
  const candidates: ItemSetRingCandidate[] = []
  for (const sourceSlot of slotKeys) {
    const item = itemsById[String(slots[sourceSlot])]
    if (item && !candidates.some(entry => entry.item.id === item.id)) candidates.push({ item, sourceSlot })
  }
  for (const entry of incoming) {
    if (!candidates.some(candidate => candidate.item.id === entry.item.id)) candidates.push({ item: entry.item, sourceSlot: null })
  }
  const requiredCount = Math.min(slotKeys.length, candidates.length)
  plan.rings = { candidates, incoming, slotKeys, requiredCount,
    initialSelection: candidates.length <= requiredCount ? candidates.map(entry => entry.item.id)
      : incoming.length === requiredCount ? incoming.map(entry => entry.item.id) : [],
  }
  // Keep the general N-option planner intact; this composition owns collective
  // ring choices, including revocation of a provisional free-slot assignment.
  plan.decisions = plan.decisions.filter(decision => !incoming.some(entry => entry.decisionId === decision.id))
  return plan
}

export function initialItemSetResolutionChoices(plan: ItemSetAdditionPlan): ItemSetResolutionChoices {
  return Object.fromEntries(plan.decisions.map(decision => {
    const assignment = plan.assignments.find(entry => entry.decisionId === decision.id)!
    return [decision.id, decision.options.find(option => option.outcome === 'EQUIP' && option.slotKey === assignment.slotKey)!.id]
  }))
}

/** Stable-ID FIFO; selecting an already retained candidate explicitly removes it. */
export function toggleItemSetRingCandidate(rings: ItemSetRingSelection, selection: readonly number[], itemId: number): number[] {
  if (!rings.candidates.some(entry => entry.item.id === itemId)) return [...selection]
  if (selection.includes(itemId)) return selection.filter(id => id !== itemId)
  return [...(selection.length >= rings.requiredCount ? selection.slice(1) : selection), itemId]
}

export interface ItemSetAdditionOutcome {
  state: BuildState
  added: number
  replaced: number
  retained: number
  skipped: number
}

export function planItemSetAddition(
  items: CatalogItem[],
  slots: BuildState['slots'],
  itemsById: Record<string, CatalogItem>,
  destinationPolicy: ItemSetDestinationPolicy = 'all-compatible',
): ItemSetAdditionPlan {
  const reserved = new Set<string>()
  const equippedIds = new Set(Object.values(slots).filter((id): id is number => Number.isFinite(id)))
  const assignments: ItemSetAdditionAssignment[] = []
  let skipped = 0

  // Preserve C1 admission/order: first free compatible slot, otherwise first
  // remaining slot. Oversubscribed members are skipped, not new alternatives.
  for (const item of items) {
    if (equippedIds.has(item.id)) continue
    const compatible = itemCompatibleSlots(item).filter((slot) => !reserved.has(slot.key))
    const slot = compatible.find((candidate) => !slots[candidate.key]) || compatible[0]
    if (!slot) { skipped += 1; continue }
    assignments.push({ slotKey: slot.key, item, existing: itemsById[String(slots[slot.key])] || null, decisionId: null })
    reserved.add(slot.key)
    equippedIds.add(item.id)
  }

  const automaticSlots = new Set(assignments.filter((entry) => !slots[entry.slotKey]).map((entry) => entry.slotKey))
  const decisions: ItemSetResolutionDecision[] = []
  for (const [index, assignment] of assignments.entries()) {
    if (!slots[assignment.slotKey]) continue
    const id = `set-decision:${index}:${assignment.item.id}`
    const destinations = itemCompatibleSlots(assignment.item)
      .filter((slot) => !automaticSlots.has(slot.key))
      // C1 admission already reserved a distinct compatible destination for
      // each entrant. KEEP does not reassign later admitted members or skipped.
      .filter((slot) => destinationPolicy !== 'deterministic-slot' || slot.key === assignment.slotKey)
      .map((slot) => ({ slotKey: slot.key, existing: itemsById[String(slots[slot.key])] || null }))
    assignment.decisionId = id
    decisions.push({
      id, item: assignment.item,
      type: destinations.length > 1 ? 'MULTI_DESTINATION_CONFLICT' : 'SIMPLE_CONFLICT',
      destinations,
      options: [
        { id: `${id}:keep`, outcome: 'KEEP', slotKey: null },
        ...destinations.map(({ slotKey }) => ({ id: `${id}:equip:${slotKey}`, outcome: 'EQUIP' as const, slotKey })),
      ],
    })
  }
  return { assignments, decisions, sourceSlots: { ...slots }, skipped }
}

export function itemSetAdditionConflicts(plan: ItemSetAdditionPlan | null | undefined): ItemSetResolutionDecision[] {
  return plan?.decisions || []
}

/** Availability is evaluated against the whole transaction, not button state. */
export function itemSetResolutionOptionAvailable(
  plan: ItemSetAdditionPlan, choices: ItemSetResolutionChoices, decisionId: string, optionId: string,
): boolean {
  const decision = plan.decisions.find((entry) => entry.id === decisionId)
  const option = decision?.options.find((entry) => entry.id === optionId)
  if (!option) return false
  if (option.outcome === 'KEEP') return true
  if (!option.slotKey || !itemCompatibleSlots(decision!.item).some((slot) => slot.key === option.slotKey)) return false
  if (plan.assignments.some((entry) => !entry.decisionId && entry.slotKey === option.slotKey
    && !plan.rings?.incoming.includes(entry))) return false
  return !plan.decisions.some((other) => other.id !== decisionId
    && other.options.some((selected) => selected.id === choices[other.id]
      && selected.outcome === 'EQUIP' && selected.slotKey === option.slotKey))
}

/** Reject an impossible change without discarding another user's staged choice. */
export function chooseItemSetResolutionOption(
  plan: ItemSetAdditionPlan, choices: ItemSetResolutionChoices, decisionId: string, optionId: string,
): ItemSetResolutionChoices | null {
  if (!itemSetResolutionOptionAvailable(plan, choices, decisionId, optionId)) return null
  return { ...choices, [decisionId]: optionId }
}

export function itemSetConflictChoicesComplete(
  plan: ItemSetAdditionPlan | null | undefined, choices: ItemSetResolutionChoices, ringSelection?: readonly number[],
): boolean {
  return Boolean(plan) && Object.keys(choices).every((id) => plan!.decisions.some((entry) => entry.id === id))
    && plan!.decisions.every((decision) => itemSetResolutionOptionAvailable(plan!, choices, decision.id, choices[decision.id] || ''))
    && (!plan!.rings || validRingSelection(plan!.rings, ringSelection ?? plan!.rings.initialSelection))
}

function validRingSelection(rings: ItemSetRingSelection, selected: readonly number[]): boolean {
  return selected.length === rings.requiredCount && new Set(selected).size === selected.length
    && selected.every(id => rings.candidates.some(entry => entry.item.id === id))
}

function selectedAssignments(plan: ItemSetAdditionPlan, choices: ItemSetResolutionChoices, ringSelection?: readonly number[]): { slotKey: string; item: CatalogItem }[] | null {
  if (!itemSetConflictChoicesComplete(plan, choices, ringSelection)) return null
  const selected = plan.assignments.filter(entry => !plan.rings?.incoming.includes(entry)).flatMap(assignment => {
    const decision = plan.decisions.find(entry => entry.id === assignment.decisionId)
    const option = decision?.options.find(entry => entry.id === choices[decision.id])
    return option?.outcome === 'KEEP' ? [] : [{ slotKey: option?.slotKey || assignment.slotKey, item: assignment.item }]
  })
  const rings = plan.rings
  if (rings) {
    const ids = ringSelection ?? rings.initialSelection
    const reserved = new Set(rings.candidates.filter(entry => entry.sourceSlot && ids.includes(entry.item.id)).map(entry => entry.sourceSlot!))
    for (const incoming of rings.incoming) {
      if (!ids.includes(incoming.item.id)) continue
      const compatible = itemCompatibleSlots(incoming.item).map(slot => slot.key)
      const slotKey = [incoming.slotKey, ...rings.slotKeys].find(key => !reserved.has(key) && compatible.includes(key))
      if (!slotKey) return null
      reserved.add(slotKey)
      selected.push({ slotKey, item: incoming.item })
    }
  }
  const destinations = new Set<string>()
  for (const entry of selected) {
    if (destinations.has(entry.slotKey) || !itemCompatibleSlots(entry.item).some(slot => slot.key === entry.slotKey)) return null
    destinations.add(entry.slotKey)
  }
  return selected
}

/** The button and final handler share this non-mutating transaction predicate. */
export function itemSetAdditionApplicable(state: BuildState, plan: ItemSetAdditionPlan | null | undefined,
  choices: ItemSetResolutionChoices, ringSelection?: readonly number[]): boolean {
  return Boolean(plan) && !Object.keys({ ...state.slots, ...plan!.sourceSlots }).some(key => state.slots[key] !== plan!.sourceSlots[key])
    && selectedAssignments(plan!, choices, ringSelection) !== null
}

/** Publish a new Build only after all decisions and global reservations agree. */
export function resolveItemSetAddition(
  state: BuildState, plan: ItemSetAdditionPlan, choices: ItemSetResolutionChoices, ringSelection?: readonly number[],
): ItemSetAdditionOutcome | null {
  if (!itemSetAdditionApplicable(state, plan, choices, ringSelection)) return null
  const assignments = selectedAssignments(plan, choices, ringSelection)!
  const slots = { ...state.slots }
  const itemForgemagie = { ...state.itemForgemagie }
  let added = 0
  let replaced = 0
  const retained = plan.assignments.length - assignments.length
  for (const assignment of assignments) {
    const slotKey = assignment.slotKey
    if (slots[slotKey] === assignment.item.id) continue
    if (slots[slotKey]) replaced += 1
    slots[slotKey] = assignment.item.id
    itemForgemagie[slotKey] = {}
    added += 1
  }
  return { state: { ...state, slots, itemForgemagie }, added, replaced, retained, skipped: plan.skipped }
}
