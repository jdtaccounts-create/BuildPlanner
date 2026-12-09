import { compactText, normalizeText } from './catalog'
import { CLASS_EQUIPMENT_SEARCH_ALIASES } from './equipmentSearchAliases'
import { isEquipmentOfferExcluded } from './equipmentOfferPolicy'
import type { AllocatableCharacteristic, BuildState, CatalogData, CatalogItem, Characteristic, ExoticBonus, ItemEffect, ItemSet } from './types'
import { normalizeCharacterAppearance } from './characterAppearance'

export interface BuildSlot {
  key: string
  label: string
  shortLabel: string
  positions: number[]
  accepts: (item: CatalogItem) => boolean
}

export interface BuildStat {
  characteristicId: number
  keyword: string
  name: string
  value: number
  order: number
  iconFile: string | null
  categoryId: number | null
}

export interface BuildStatGroup {
  key: string
  label: string
  stats: BuildStat[]
}

export interface BuildSetBonus {
  itemSet: ItemSet
  equippedCount: number
  itemCount: number
  effects: ItemEffect[]
}

export interface BuildSetProgress {
  itemSet: ItemSet
  equippedCount: number
  itemCount: number
  activeEffects: ItemEffect[]
  nextCount: number | null
  nextEffects: ItemEffect[]
}

export interface BuildConstraint {
  key: string
  severity: 'warning' | 'error'
  message: string
  slot: BuildSlot
  item: CatalogItem
}

interface EquipmentSearchTerm { normalized: string; compact: string }

export interface EquipmentSearchIndex {
  rows: Array<EquipmentSearchTerm & { item: CatalogItem; exactNormalized: string; setAlias?: EquipmentSearchTerm; classAlias?: EquipmentSearchTerm }>
}

export interface EquipmentSlotResolution {
  compatibleSlots: BuildSlot[]
  slotKey: string | null
  requiresReplacementChoice: boolean
}

const COSMETIC_TYPES = new Set(['Cosmétiques', 'Costume'])
const NON_BUILD_TYPES = new Set([
  'Équipement de percepteur',
  'Compagnon',
  'Suiveur',
  'Bonus de jeu de rôle',
  'Malédiction',
  'Bénédiction',
  'Mutation',
])
const MAX_CHARACTER_LEVEL = 200
export const ALLOCATABLE_CHARACTERISTICS: AllocatableCharacteristic[] = ['vitality', 'wisdom', 'strength', 'intelligence', 'chance', 'agility']
export const EXOTIC_BONUSES: ExoticBonus[] = ['actionPoints', 'movementPoints', 'range']

function normalizedCharacteristicValue(value: unknown, maximum = Number.MAX_SAFE_INTEGER): number {
  return Math.max(0, Math.min(maximum, Math.trunc(Number(value) || 0)))
}

export function characteristicPointsForLevel(level: number): number {
  return Math.max(0, (Math.max(1, Math.min(MAX_CHARACTER_LEVEL, Math.trunc(Number(level) || 1))) - 1) * 5)
}

export function characterBaseHitPoints(level: number): number {
  const normalizedLevel = Math.max(1, Math.min(MAX_CHARACTER_LEVEL, Math.trunc(Number(level) || 1)))
  return 50 + normalizedLevel * 5
}

export function characteristicThresholdBonus(value: number, threshold = 10): number {
  const normalizedThreshold = Math.max(1, Math.trunc(Number(threshold) || 1))
  return Math.floor(Math.max(0, Math.trunc(Number(value) || 0)) / normalizedThreshold)
}

export function characteristicAllocationCost(characteristic: AllocatableCharacteristic, value: number): number {
  const amount = normalizedCharacteristicValue(value)
  if (characteristic === 'vitality') return amount
  if (characteristic === 'wisdom') return amount * 3
  const fullTiers = Math.floor(amount / 100)
  const remainder = amount % 100
  return (100 * fullTiers * (fullTiers + 1)) / 2 + remainder * (fullTiers + 1)
}

export function normalizeCharacteristicValues(values: Partial<Record<AllocatableCharacteristic, number>> | undefined, maximum = Number.MAX_SAFE_INTEGER): Record<AllocatableCharacteristic, number> {
  return Object.fromEntries(ALLOCATABLE_CHARACTERISTICS.map((key) => [key, normalizedCharacteristicValue(values?.[key], maximum)])) as Record<AllocatableCharacteristic, number>
}

export function characteristicAllocationTotal(values: Partial<Record<AllocatableCharacteristic, number>> | undefined): number {
  return ALLOCATABLE_CHARACTERISTICS.reduce((total, key) => total + characteristicAllocationCost(key, values?.[key] || 0), 0)
}

const SLOT_POSITIONS: Record<string, number[]> = {
  amulet: [0],
  weapon: [1],
  ring1: [2, 4],
  belt: [3],
  ring2: [2, 4],
  boots: [5],
  hat: [6],
  cloak: [7],
  pet: [8],
  dofus1: [9, 10, 11, 12, 13, 14],
  dofus2: [9, 10, 11, 12, 13, 14],
  dofus3: [9, 10, 11, 12, 13, 14],
  dofus4: [9, 10, 11, 12, 13, 14],
  dofus5: [9, 10, 11, 12, 13, 14],
  dofus6: [9, 10, 11, 12, 13, 14],
  shield: [15],
}

function raw(item: CatalogItem): string {
  return item.raw_type || item.type_name || ''
}

function type(item: CatalogItem): string {
  return item.type_name || item.raw_type || ''
}

function isCosmetic(item: CatalogItem): boolean {
  return COSMETIC_TYPES.has(raw(item)) || /apparat/i.test(type(item))
}

function isEquippableItem(item: CatalogItem): boolean {
  if (isCosmetic(item)) return false
  if (NON_BUILD_TYPES.has(raw(item)) || NON_BUILD_TYPES.has(type(item))) return false
  return item.item_type_category_id === 0 || item.item_type_category_id === 5
}

function matches(item: CatalogItem, values: string[]): boolean {
  const value = `${raw(item)} ${type(item)}`.toLocaleLowerCase('fr-FR')
  return values.some((candidate) => value.includes(candidate.toLocaleLowerCase('fr-FR')))
}

function hasAnyPosition(item: CatalogItem, positions: number[]): boolean {
  if (!Array.isArray(item.slot_positions) || !item.slot_positions.length) return false
  return item.slot_positions.some((position) => positions.includes(Number(position)))
}

function acceptsSlot(item: CatalogItem, slotKey: string, fallback: () => boolean): boolean {
  if (!isEquippableItem(item)) return false
  const positions = SLOT_POSITIONS[slotKey] || []
  if (positions.length && Array.isArray(item.slot_positions) && item.slot_positions.length) {
    return hasAnyPosition(item, positions)
  }
  return fallback()
}

function isPrysmaradite(item: CatalogItem): boolean {
  return type(item).toLocaleLowerCase('fr-FR').includes('prysmaradite')
}

function acceptsDofusSlot(item: CatalogItem, slotKey: string, allowsPrysmaradite = false): boolean {
  if (isPrysmaradite(item)) return allowsPrysmaradite && isEquippableItem(item)
  return acceptsSlot(item, slotKey, () => matches(item, ['Dofus', 'Trophée']))
}

export const BUILD_SLOTS: BuildSlot[] = [
  { key: 'weapon', label: 'Arme', shortLabel: 'Arme', positions: SLOT_POSITIONS.weapon, accepts: (item) => acceptsSlot(item, 'weapon', () => raw(item) === 'Arme' || matches(item, ['Épée', 'Dague', 'Marteau', 'Pelle', 'Baguette', 'Bâton', 'Arc', 'Hache', 'Pioche', 'Faux'])) },
  { key: 'shield', label: 'Bouclier', shortLabel: 'Bouclier', positions: SLOT_POSITIONS.shield, accepts: (item) => acceptsSlot(item, 'shield', () => matches(item, ['Bouclier'])) },
  { key: 'hat', label: 'Chapeau', shortLabel: 'Coiffe', positions: SLOT_POSITIONS.hat, accepts: (item) => acceptsSlot(item, 'hat', () => matches(item, ['Chapeau'])) },
  { key: 'cloak', label: 'Cape', shortLabel: 'Cape', positions: SLOT_POSITIONS.cloak, accepts: (item) => acceptsSlot(item, 'cloak', () => matches(item, ['Cape'])) },
  { key: 'amulet', label: 'Amulette', shortLabel: 'Amulette', positions: SLOT_POSITIONS.amulet, accepts: (item) => acceptsSlot(item, 'amulet', () => matches(item, ['Amulette'])) },
  { key: 'ring1', label: 'Anneau', shortLabel: 'Anneau', positions: SLOT_POSITIONS.ring1, accepts: (item) => acceptsSlot(item, 'ring1', () => matches(item, ['Anneau'])) },
  { key: 'ring2', label: 'Anneau', shortLabel: 'Anneau', positions: SLOT_POSITIONS.ring2, accepts: (item) => acceptsSlot(item, 'ring2', () => matches(item, ['Anneau'])) },
  { key: 'belt', label: 'Ceinture', shortLabel: 'Ceinture', positions: SLOT_POSITIONS.belt, accepts: (item) => acceptsSlot(item, 'belt', () => matches(item, ['Ceinture'])) },
  { key: 'boots', label: 'Bottes', shortLabel: 'Bottes', positions: SLOT_POSITIONS.boots, accepts: (item) => acceptsSlot(item, 'boots', () => matches(item, ['Bottes'])) },
  { key: 'pet', label: 'Familier / monture', shortLabel: 'Familier', positions: SLOT_POSITIONS.pet, accepts: (item) => acceptsSlot(item, 'pet', () => matches(item, ['Familier', 'Montilier', 'Monture'])) },
  { key: 'dofus1', label: 'Dofus 1', shortLabel: 'Dofus 1', positions: SLOT_POSITIONS.dofus1, accepts: (item) => acceptsDofusSlot(item, 'dofus1', true) },
  { key: 'dofus2', label: 'Dofus 2', shortLabel: 'Dofus 2', positions: SLOT_POSITIONS.dofus2, accepts: (item) => acceptsDofusSlot(item, 'dofus2') },
  { key: 'dofus3', label: 'Dofus 3', shortLabel: 'Dofus 3', positions: SLOT_POSITIONS.dofus3, accepts: (item) => acceptsDofusSlot(item, 'dofus3') },
  { key: 'dofus4', label: 'Dofus 4', shortLabel: 'Dofus 4', positions: SLOT_POSITIONS.dofus4, accepts: (item) => acceptsDofusSlot(item, 'dofus4') },
  { key: 'dofus5', label: 'Dofus 5', shortLabel: 'Dofus 5', positions: SLOT_POSITIONS.dofus5, accepts: (item) => acceptsDofusSlot(item, 'dofus5') },
  { key: 'dofus6', label: 'Dofus 6', shortLabel: 'Dofus 6', positions: SLOT_POSITIONS.dofus6, accepts: (item) => acceptsDofusSlot(item, 'dofus6') },
]

export function createEmptyBuildState(): BuildState {
  return {
    slots: Object.fromEntries(BUILD_SLOTS.map((slot) => [slot.key, null])),
    characterLevel: MAX_CHARACTER_LEVEL,
    classKey: 'iop',
    gender: 'male',
    orientation: 1,
    characteristicAllocation: normalizeCharacteristicValues(undefined),
    characteristicScroll: normalizeCharacteristicValues(undefined, 100),
    exoticBonuses: normalizeExoticBonuses(undefined),
    itemForgemagie: {},
  }
}

function normalizeExoticBonuses(values: Partial<Record<ExoticBonus, boolean>> | undefined): Record<ExoticBonus, boolean> {
  return Object.fromEntries(EXOTIC_BONUSES.map((key) => [key, Boolean(values?.[key])])) as Record<ExoticBonus, boolean>
}

function normalizeItemForgemagie(values: Record<string, Record<string, number>> | undefined): Record<string, Record<string, number>> {
  return Object.fromEntries(BUILD_SLOTS.map((slot) => {
    const source = values?.[slot.key] || {}
    const normalized = Object.fromEntries(Object.entries(source)
      .filter(([, value]) => Number.isFinite(Number(value)))
      .map(([key, value]) => [key, Math.trunc(Number(value))]))
    return [slot.key, normalized]
  }))
}

function normalizeCharacterLevel(value: unknown): number {
  const level = Math.trunc(Number(value))
  if (!Number.isFinite(level)) return MAX_CHARACTER_LEVEL
  return Math.max(1, Math.min(MAX_CHARACTER_LEVEL, level))
}

export function normalizeBuildState(state: BuildState | null | undefined): BuildState {
  const empty = createEmptyBuildState()
  const gender = state?.gender === 'female' ? 'female' : 'male'
  const classKey = typeof state?.classKey === 'string' && state.classKey ? state.classKey : (empty.classKey || 'iop')
  const orientation = Number.isInteger(Number(state?.orientation)) && Number(state?.orientation) >= 0 && Number(state?.orientation) <= 7
    ? Number(state?.orientation)
    : empty.orientation
  return {
    slots: Object.fromEntries(BUILD_SLOTS.map((slot) => {
      const slotValue = state?.slots?.[slot.key]
      return [
        slot.key,
        slotValue !== null && slotValue !== undefined && Number.isFinite(Number(slotValue)) && Number(slotValue) > 0
          ? Number(slotValue)
          : empty.slots[slot.key],
      ]
    })),
    characterLevel: normalizeCharacterLevel(state?.characterLevel ?? empty.characterLevel),
    classKey,
    gender,
    orientation,
    characterAppearance: normalizeCharacterAppearance(classKey, gender, state?.characterAppearance),
    characteristicAllocation: normalizeCharacteristicValues(state?.characteristicAllocation),
    characteristicScroll: normalizeCharacteristicValues(state?.characteristicScroll, 100),
    exoticBonuses: normalizeExoticBonuses(state?.exoticBonuses),
    itemForgemagie: normalizeItemForgemagie(state?.itemForgemagie),
  }
}

export function slotForKey(key: string): BuildSlot | undefined {
  return BUILD_SLOTS.find((slot) => slot.key === key)
}

export function itemCompatibleSlots(item: CatalogItem): BuildSlot[] {
  return BUILD_SLOTS.filter((slot) => slot.accepts(item))
}

export function resolveEquipmentSlot(item: CatalogItem, slots: BuildState['slots'], preferredSlotKey: string | null = null): EquipmentSlotResolution {
  const compatibleSlots = itemCompatibleSlots(item)
  if (preferredSlotKey && compatibleSlots.some((slot) => slot.key === preferredSlotKey)) {
    return { compatibleSlots, slotKey: preferredSlotKey, requiresReplacementChoice: false }
  }

  const emptySlot = compatibleSlots.find((slot) => !slots[slot.key])
  if (emptySlot) return { compatibleSlots, slotKey: emptySlot.key, requiresReplacementChoice: false }

  if (compatibleSlots.length === 1) {
    return { compatibleSlots, slotKey: compatibleSlots[0].key, requiresReplacementChoice: false }
  }

  return { compatibleSlots, slotKey: null, requiresReplacementChoice: compatibleSlots.length > 1 }
}

/**
 * Applies the existing immediate equip/replace semantics to one destination.
 * Re-selecting the item already in that destination is a true no-op so its
 * slot-owned forgemagie and the rest of the build cannot be damaged.
 */
export function replaceBuildItemInSlot(state: BuildState, slotKey: string, itemId: number): BuildState {
  if (state.slots[slotKey] === itemId) return state

  const slots = { ...state.slots }
  Object.entries(slots).forEach(([key, equippedId]) => {
    if (equippedId === itemId) slots[key] = null
  })
  slots[slotKey] = itemId

  const itemForgemagie = { ...state.itemForgemagie }
  Object.keys(itemForgemagie).forEach((key) => {
    if (key === slotKey || state.slots[key] === itemId) itemForgemagie[key] = {}
  })
  itemForgemagie[slotKey] = {}

  return { ...state, slots, itemForgemagie }
}

export function isBuildEquipment(item: CatalogItem): boolean {
  return itemCompatibleSlots(item).length > 0
}

export function createEquipmentSearchIndex(
  items: Record<string, CatalogItem>,
  itemSets: Record<string, ItemSet> = {},
): EquipmentSearchIndex {
  // Prepare each set once. Keystrokes use only these normalized terms, never
  // a catalogue join or the spell catalogue. Shared terms stay index-local.
  const aliases = new Map(Object.values(itemSets).map((set) => {
    const character = CLASS_EQUIPMENT_SEARCH_ALIASES[set.id]
    return [set.id, {
      // Source caches may use another normalizer (e.g. œ). New aliases must
      // normalize the real name with the same functions as the current query.
      setAlias: { normalized: normalizeText(set.name), compact: compactText(set.name) },
      classAlias: character ? { normalized: normalizeText(character.name), compact: compactText(character.name) } : undefined,
      classMembers: character ? new Set(set.item_ids) : undefined,
    }] as const
  }))
  return {
    rows: Object.values(items)
      .filter(isBuildEquipment)
      .filter((item) => !isEquipmentOfferExcluded(item.id))
      .map((item) => {
        const alias = item.item_set_id ? aliases.get(item.item_set_id) : undefined
        return {
          item, normalized: item.name_norm || normalizeText(item.name), compact: item.compact || compactText(item.name),
          exactNormalized: normalizeText(item.name),
          setAlias: alias?.setAlias,
          classAlias: alias?.classMembers?.has(item.id) ? alias.classAlias : undefined,
        }
      }),
  }
}

function score(query: string, compactQuery: string, normalized: string, compact: string): number {
  if (normalized === query) return 0
  if (normalized.startsWith(query)) return 1
  if (normalized.includes(query)) return 2
  if (compact.includes(compactQuery)) return 3
  return Number.POSITIVE_INFINITY
}

export function searchEquipment(index: EquipmentSearchIndex, query: string, limit = 80): CatalogItem[] {
  const normalized = normalizeText(query)
  if (!normalized) return []
  const compactQuery = normalized.replace(/\s/g, '')
  return index.rows
    .map((row) => ({ item: row.item, score: Math.min(
      score(normalized, compactQuery, row.normalized, row.compact),
      // Four existing match tiers per source: any direct name match outranks
      // a set alias, which outranks a class alias. Equal scores keep old sorting.
      row.setAlias ? 4 + score(normalized, compactQuery, row.setAlias.normalized, row.setAlias.compact) : Infinity,
      row.classAlias ? 8 + score(normalized, compactQuery, row.classAlias.normalized, row.classAlias.compact) : Infinity,
    ) }))
    .filter((row) => Number.isFinite(row.score))
    .sort((a, b) => a.score - b.score || (b.item.level || 0) - (a.item.level || 0) || a.item.name.localeCompare(b.item.name, 'fr'))
    .slice(0, limit)
    .map((row) => row.item)
}

export function equippedItems(data: CatalogData, state: BuildState): CatalogItem[] {
  return BUILD_SLOTS
    .map((slot) => state.slots[slot.key])
    .filter((id): id is number => Number.isFinite(Number(id)))
    .map((id) => data.items[String(id)])
    .filter((item): item is CatalogItem => Boolean(item))
}

export function equippedSlotEntries(data: CatalogData, state: BuildState): Array<{ slot: BuildSlot; item: CatalogItem }> {
  return BUILD_SLOTS
    .map((slot) => {
      const id = state.slots[slot.key]
      const item = Number.isFinite(Number(id)) ? data.items[String(id)] : null
      return item ? { slot, item } : null
    })
    .filter((entry): entry is { slot: BuildSlot; item: CatalogItem } => Boolean(entry))
}

export function buildConstraints(data: CatalogData, state: BuildState): BuildConstraint[] {
  const characterLevel = normalizeCharacterLevel(state.characterLevel)
  return equippedSlotEntries(data, state).flatMap(({ slot, item }) => {
    const rows: BuildConstraint[] = []
    if (Number(item.level || 0) > characterLevel) {
      rows.push({
        key: `${slot.key}-level`,
        severity: 'error',
        slot,
        item,
        message: `${item.name} demande le niveau ${item.level}, personnage niveau ${characterLevel}.`,
      })
    }
    if (!slot.accepts(item)) {
      rows.push({
        key: `${slot.key}-slot`,
        severity: 'error',
        slot,
        item,
        message: `${item.name} n'est pas compatible avec ${slot.label}.`,
      })
    }
    return rows
  })
}

function effectValue(effect: ItemEffect): number {
  if (effect.to === 0) return effect.from
  return Math.max(effect.from, effect.to)
}

export function itemEffectKey(effect: ItemEffect, index: number): string {
  return `${index}:${effect.effectId}:${effect.characteristic}:${effect.elementId}:${effect.from}:${effect.to}`
}

const ITEM_FORGEMAGIE_EXOTIC_PREFIX = 'exo:'

export function itemForgemagieExoticKey(characteristicId: number): string {
  return `${ITEM_FORGEMAGIE_EXOTIC_PREFIX}${Math.trunc(characteristicId)}`
}

export function itemForgemagieExoticCharacteristicId(key: string): number | null {
  if (!key.startsWith(ITEM_FORGEMAGIE_EXOTIC_PREFIX)) return null
  const characteristicId = Number(key.slice(ITEM_FORGEMAGIE_EXOTIC_PREFIX.length))
  return Number.isInteger(characteristicId) && characteristicId > 0 ? characteristicId : null
}

function addEffect(target: Map<number, number>, effect: ItemEffect, value = effectValue(effect)): void {
  if (!Number.isFinite(effect.characteristic) || effect.characteristic <= 0) return
  if (!Number.isFinite(value) || value === 0) return
  target.set(effect.characteristic, (target.get(effect.characteristic) || 0) + value)
}

function addEffects(target: Map<number, number>, effects: ItemEffect[]): void {
  for (const effect of effects || []) {
    addEffect(target, effect)
  }
}

/** Pk / BonusSetItemCriterion: sum(max(equipped pieces per set - 1, 0)).
 * Count equipment membership, not effect lines, complete sets or the largest set.
 * See the semantic proof in ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md. */
export function equippedSetBonusCount(items: CatalogItem[]): number {
  const seenSets = new Set<number>()
  let count = 0
  for (const item of items) {
    const setId = Number(item.item_set_id)
    if (!Number.isFinite(setId) || setId <= 0) continue
    if (seenSets.has(setId)) count += 1
    else seenSets.add(setId)
  }
  return count
}

export function selectedSetBonuses(data: CatalogData, items: CatalogItem[]): BuildSetBonus[] {
  return buildSetProgress(data, items)
    .filter((row) => row.equippedCount > 1 && row.activeEffects.length)
    .map((row) => ({
      itemSet: row.itemSet,
      equippedCount: row.equippedCount,
      itemCount: row.itemCount,
      effects: row.activeEffects,
    }))
}

export function buildSetProgress(data: CatalogData, items: CatalogItem[]): BuildSetProgress[] {
  const counts = new Map<number, number>()
  for (const item of items) {
    const id = Number(item.item_set_id)
    if (Number.isFinite(id) && id > 0) counts.set(id, (counts.get(id) || 0) + 1)
  }
  return [...counts.entries()]
    .map(([setId, equippedCount]) => {
      const itemSet = data.itemSets[String(setId)]
      if (!itemSet) return null
      const groups = itemSet.effects || []
      const activeEffects = equippedCount > 1 ? groups[Math.max(0, equippedCount - 1)] || [] : []
      const nextCount = equippedCount < itemSet.item_ids.length ? equippedCount + 1 : null
      const nextEffects = nextCount ? groups[Math.max(0, nextCount - 1)] || [] : []
      return { itemSet, equippedCount, itemCount: itemSet.item_ids.length, activeEffects, nextCount, nextEffects }
    })
    .filter((row): row is BuildSetProgress => Boolean(row))
    .sort((a, b) => b.equippedCount - a.equippedCount || a.itemSet.name.localeCompare(b.itemSet.name, 'fr'))
}

export function buildStats(data: CatalogData, state: BuildState, characteristics: Characteristic[]): BuildStat[] {
  const entries = equippedSlotEntries(data, state)
  const items = entries.map((entry) => entry.item)
  const totals = new Map<number, number>()
  const byId = new Map(characteristics.map((row) => [row.id, row]))
  const byKeyword = new Map(characteristics.map((row) => [row.keyword, row]))
  entries.forEach(({ slot, item }) => {
    ;(item.effects || []).forEach((effect, index) => {
      const override = state.itemForgemagie?.[slot.key]?.[itemEffectKey(effect, index)]
      addEffect(totals, effect, Number.isFinite(override) ? Number(override) : effectValue(effect))
    })
    Object.entries(state.itemForgemagie?.[slot.key] || {}).forEach(([key, value]) => {
      const characteristicId = itemForgemagieExoticCharacteristicId(key)
      if (characteristicId === null || !byId.has(characteristicId) || !Number.isFinite(Number(value))) return
      totals.set(characteristicId, (totals.get(characteristicId) || 0) + Math.trunc(Number(value)))
    })
  })
  selectedSetBonuses(data, items).forEach((bonus) => addEffects(totals, bonus.effects))
  EXOTIC_BONUSES.forEach((key) => {
    if (!state.exoticBonuses?.[key]) return
    const characteristic = byKeyword.get(key)
    if (!characteristic) return
    totals.set(characteristic.id, (totals.get(characteristic.id) || 0) + 1)
  })
  return [...totals.entries()]
    .map(([characteristicId, value]) => {
      const characteristic = byId.get(characteristicId)
      if (characteristic && characteristic.visible === false) return null
      return {
        characteristicId,
        keyword: characteristic?.keyword || '',
        name: characteristic?.name || `Stat ${characteristicId}`,
        value,
        order: characteristic?.order ?? 999,
        iconFile: characteristic?.icon_file || null,
        categoryId: characteristic?.category_id ?? null,
      }
    })
    .filter((row): row is BuildStat => Boolean(row))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'fr'))
}

const STAT_GROUPS: Array<{ key: string; label: string; matches: (stat: BuildStat) => boolean }> = [
  { key: 'primary', label: 'Base', matches: (stat) => ['actionPoints', 'movementPoints', 'range', 'maxSummonedCreaturesBoost', 'vitality', 'strength', 'intelligence', 'chance', 'agility', 'wisdom', 'initiative', 'criticalHit', 'healBonus'].includes(stat.keyword) },
  { key: 'combat', label: 'Combat', matches: (stat) => ['tackleBlock', 'tackleEvade', 'DodgeApLostProbability', 'DodgeMpLostProbability', 'apReduction', 'mpReduction', 'prospecting', 'pods'].includes(stat.keyword) },
  { key: 'damage', label: 'Dommages', matches: (stat) => stat.categoryId === 4 || /dommage|damage|poussée|poussee|critique/i.test(stat.name) },
  { key: 'resistance', label: 'Résistances', matches: (stat) => stat.categoryId === 5 || /résistance|resist|ré |res |fixe|\(%\)/i.test(stat.name) },
]

export function groupedBuildStats(stats: BuildStat[]): BuildStatGroup[] {
  const remaining = new Set(stats)
  const groups = STAT_GROUPS.map((group) => {
    const rows = stats.filter((stat) => remaining.has(stat) && group.matches(stat))
    rows.forEach((stat) => remaining.delete(stat))
    return { key: group.key, label: group.label, stats: rows }
  }).filter((group) => group.stats.length)
  const misc = stats.filter((stat) => remaining.has(stat))
  if (misc.length) groups.push({ key: 'misc', label: 'Autres', stats: misc })
  return groups
}

export function formatEffectValue(effect: ItemEffect): string {
  const value = effectValue(effect)
  return value > 0 ? `+${value}` : `${value}`
}
