import { itemCompatibleSlots } from './build'
import type { BuildState, CatalogItem } from './types'

export type ItemSetConflictChoice = 'keep' | 'replace'

export interface ItemSetAdditionAssignment {
  slotKey: string
  item: CatalogItem
  existing: CatalogItem | null
  /** A multi-slot destination explicitly chosen in Replace for this plan. */
  destinationChosen: boolean
}

export interface ItemSetAdditionPlan {
  assignments: ItemSetAdditionAssignment[]
  skipped: number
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
  chosenDestinations: Record<string, string> = {},
): ItemSetAdditionPlan {
  const plannedSlots = { ...slots }
  const reservedSlots = new Set<string>()
  const explicitlyReservedSlots = new Set(Object.entries(chosenDestinations).map(([, slotKey]) => slotKey))
  const equippedIds = new Set(Object.values(slots).filter((id): id is number => Number.isFinite(id)))
  const assignments: ItemSetAdditionAssignment[] = []
  let skipped = 0

  for (const item of items) {
    if (equippedIds.has(item.id)) continue

    const chosenDestination = chosenDestinations[String(item.id)]
    const compatible = itemCompatibleSlots(item).filter((slot) => !reservedSlots.has(slot.key)
      && (slot.key === chosenDestination || !explicitlyReservedSlots.has(slot.key)))
    const chosenSlot = compatible.find((slot) => slot.key === chosenDestination)
    const slot = chosenSlot || compatible.find((candidate) => !plannedSlots[candidate.key]) || compatible[0]
    if (!slot) {
      skipped += 1
      continue
    }

    const existingId = plannedSlots[slot.key]
    assignments.push({
      slotKey: slot.key,
      item,
      existing: existingId ? itemsById[String(existingId)] || null : null,
      destinationChosen: Boolean(chosenSlot),
    })
    plannedSlots[slot.key] = item.id
    reservedSlots.add(slot.key)
    equippedIds.add(item.id)
  }

  return { assignments, skipped }
}

export function itemSetAdditionConflicts(plan: ItemSetAdditionPlan | null | undefined): ItemSetAdditionAssignment[] {
  return plan?.assignments.filter((assignment) => Boolean(assignment.existing)) || []
}

export function itemSetConflictChoicesComplete(
  plan: ItemSetAdditionPlan | null | undefined,
  choices: Record<string, ItemSetConflictChoice>,
): boolean {
  return itemSetAdditionConflicts(plan).every((assignment) => Boolean(choices[assignment.slotKey]))
}

/** Build a complete result only after every occupied assignment has a decision. */
export function resolveItemSetAddition(
  state: BuildState,
  plan: ItemSetAdditionPlan,
  choices: Record<string, ItemSetConflictChoice>,
): ItemSetAdditionOutcome | null {
  if (!itemSetConflictChoicesComplete(plan, choices)) return null

  const slots = { ...state.slots }
  const itemForgemagie = { ...state.itemForgemagie }
  let added = 0
  let replaced = 0
  let retained = 0

  for (const assignment of plan.assignments) {
    if (assignment.existing && choices[assignment.slotKey] === 'keep') {
      retained += 1
      continue
    }
    if (slots[assignment.slotKey]) replaced += 1
    slots[assignment.slotKey] = assignment.item.id
    itemForgemagie[assignment.slotKey] = {}
    added += 1
  }

  return {
    state: { ...state, slots, itemForgemagie },
    added,
    replaced,
    retained,
    skipped: plan.skipped,
  }
}
