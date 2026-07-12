import { compactText, normalizeText } from './catalog'
import type { BuildState, CatalogData, CatalogItem, Characteristic, ItemEffect, ItemSet } from './types'

export interface BuildSlot {
  key: string
  label: string
  shortLabel: string
  accepts: (item: CatalogItem) => boolean
}

export interface BuildStat {
  characteristicId: number
  name: string
  value: number
  order: number
  iconFile: string | null
}

export interface BuildSetBonus {
  itemSet: ItemSet
  equippedCount: number
  itemCount: number
  effects: ItemEffect[]
}

export interface EquipmentSearchIndex {
  rows: Array<{ item: CatalogItem; normalized: string; compact: string }>
}

const COSMETIC_TYPES = new Set(['Cosmétiques', 'Costume'])

function raw(item: CatalogItem): string {
  return item.raw_type || item.type_name || ''
}

function type(item: CatalogItem): string {
  return item.type_name || item.raw_type || ''
}

function isCosmetic(item: CatalogItem): boolean {
  return COSMETIC_TYPES.has(raw(item)) || /apparat/i.test(type(item))
}

function isRealEquipment(item: CatalogItem): boolean {
  return !isCosmetic(item) && (item.item_type_category_id === 0 || item.item_type_category_id === 5)
}

function matches(item: CatalogItem, values: string[]): boolean {
  const value = `${raw(item)} ${type(item)}`.toLocaleLowerCase('fr-FR')
  return values.some((candidate) => value.includes(candidate.toLocaleLowerCase('fr-FR')))
}

export const BUILD_SLOTS: BuildSlot[] = [
  { key: 'weapon', label: 'Arme', shortLabel: 'Arme', accepts: (item) => isRealEquipment(item) && raw(item) === 'Arme' },
  { key: 'shield', label: 'Bouclier', shortLabel: 'Bouclier', accepts: (item) => isRealEquipment(item) && matches(item, ['Bouclier']) },
  { key: 'hat', label: 'Chapeau', shortLabel: 'Coiffe', accepts: (item) => isRealEquipment(item) && matches(item, ['Chapeau']) },
  { key: 'cloak', label: 'Cape', shortLabel: 'Cape', accepts: (item) => isRealEquipment(item) && matches(item, ['Cape']) },
  { key: 'amulet', label: 'Amulette', shortLabel: 'Amu', accepts: (item) => isRealEquipment(item) && matches(item, ['Amulette']) },
  { key: 'ring1', label: 'Anneau 1', shortLabel: 'Ann. 1', accepts: (item) => isRealEquipment(item) && matches(item, ['Anneau']) },
  { key: 'ring2', label: 'Anneau 2', shortLabel: 'Ann. 2', accepts: (item) => isRealEquipment(item) && matches(item, ['Anneau']) },
  { key: 'belt', label: 'Ceinture', shortLabel: 'Ceinture', accepts: (item) => isRealEquipment(item) && matches(item, ['Ceinture']) },
  { key: 'boots', label: 'Bottes', shortLabel: 'Bottes', accepts: (item) => isRealEquipment(item) && matches(item, ['Bottes']) },
  { key: 'pet', label: 'Familier / monture', shortLabel: 'Familier', accepts: (item) => isRealEquipment(item) && matches(item, ['Familier', 'Montilier', 'Monture']) },
  { key: 'dofus1', label: 'Dofus 1', shortLabel: 'Dofus 1', accepts: (item) => isRealEquipment(item) && matches(item, ['Dofus', 'Trophée', 'Prysmaradite']) },
  { key: 'dofus2', label: 'Dofus 2', shortLabel: 'Dofus 2', accepts: (item) => isRealEquipment(item) && matches(item, ['Dofus', 'Trophée', 'Prysmaradite']) },
  { key: 'dofus3', label: 'Dofus 3', shortLabel: 'Dofus 3', accepts: (item) => isRealEquipment(item) && matches(item, ['Dofus', 'Trophée', 'Prysmaradite']) },
  { key: 'dofus4', label: 'Dofus 4', shortLabel: 'Dofus 4', accepts: (item) => isRealEquipment(item) && matches(item, ['Dofus', 'Trophée', 'Prysmaradite']) },
  { key: 'dofus5', label: 'Dofus 5', shortLabel: 'Dofus 5', accepts: (item) => isRealEquipment(item) && matches(item, ['Dofus', 'Trophée', 'Prysmaradite']) },
  { key: 'dofus6', label: 'Dofus 6', shortLabel: 'Dofus 6', accepts: (item) => isRealEquipment(item) && matches(item, ['Dofus', 'Trophée', 'Prysmaradite']) },
]

export function createEmptyBuildState(): BuildState {
  return { slots: Object.fromEntries(BUILD_SLOTS.map((slot) => [slot.key, null])) }
}

export function normalizeBuildState(state: BuildState | null | undefined): BuildState {
  const empty = createEmptyBuildState()
  return {
    slots: Object.fromEntries(BUILD_SLOTS.map((slot) => [
      slot.key,
      Number.isFinite(Number(state?.slots?.[slot.key])) ? Number(state!.slots[slot.key]) : empty.slots[slot.key],
    ])),
  }
}

export function slotForKey(key: string): BuildSlot | undefined {
  return BUILD_SLOTS.find((slot) => slot.key === key)
}

export function itemCompatibleSlots(item: CatalogItem): BuildSlot[] {
  return BUILD_SLOTS.filter((slot) => slot.accepts(item))
}

export function isBuildEquipment(item: CatalogItem): boolean {
  return itemCompatibleSlots(item).length > 0
}

export function createEquipmentSearchIndex(items: Record<string, CatalogItem>): EquipmentSearchIndex {
  return {
    rows: Object.values(items)
      .filter(isBuildEquipment)
      .map((item) => ({ item, normalized: item.name_norm || normalizeText(item.name), compact: item.compact || compactText(item.name) })),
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
    .map((row) => ({ item: row.item, score: score(normalized, compactQuery, row.normalized, row.compact) }))
    .filter((row) => Number.isFinite(row.score))
    .sort((a, b) => a.score - b.score || (a.item.level || 0) - (b.item.level || 0) || a.item.name.localeCompare(b.item.name, 'fr'))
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

function effectValue(effect: ItemEffect): number {
  if (effect.to !== 0) return effect.to
  return effect.from
}

function addEffects(target: Map<number, number>, effects: ItemEffect[]): void {
  for (const effect of effects || []) {
    if (!Number.isFinite(effect.characteristic) || effect.characteristic <= 0) continue
    const value = effectValue(effect)
    if (!value) continue
    target.set(effect.characteristic, (target.get(effect.characteristic) || 0) + value)
  }
}

export function selectedSetBonuses(data: CatalogData, items: CatalogItem[]): BuildSetBonus[] {
  const counts = new Map<number, number>()
  for (const item of items) {
    const id = Number(item.item_set_id)
    if (Number.isFinite(id) && id > 0) counts.set(id, (counts.get(id) || 0) + 1)
  }
  return [...counts.entries()]
    .map(([setId, equippedCount]) => {
      const itemSet = data.itemSets[String(setId)]
      if (!itemSet) return null
      const effects = itemSet.effects?.[Math.max(0, equippedCount - 1)] || []
      return { itemSet, equippedCount, itemCount: itemSet.item_ids.length, effects }
    })
    .filter((row): row is BuildSetBonus => Boolean(row && row.equippedCount > 1 && row.effects.length))
}

export function buildStats(data: CatalogData, state: BuildState, characteristics: Characteristic[]): BuildStat[] {
  const items = equippedItems(data, state)
  const totals = new Map<number, number>()
  items.forEach((item) => addEffects(totals, item.effects || []))
  selectedSetBonuses(data, items).forEach((bonus) => addEffects(totals, bonus.effects))
  const byId = new Map(characteristics.map((row) => [row.id, row]))
  return [...totals.entries()]
    .map(([characteristicId, value]) => {
      const characteristic = byId.get(characteristicId)
      return {
        characteristicId,
        name: characteristic?.name || `Stat ${characteristicId}`,
        value,
        order: characteristic?.order ?? 999,
        iconFile: characteristic?.icon_file || null,
      }
    })
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name, 'fr'))
}
