export const ITEM_CATEGORIES = ['Equipement', 'Consommable', 'Ressource'] as const

export type ItemCategory = (typeof ITEM_CATEGORIES)[number]

export interface CatalogItem {
  id: number
  name: string
  name_norm?: string
  compact?: string
  level?: number | null
  raw_type: string
  type_id: number | null
  type_name: string
  item_type_category_id: number | null
  item_type_in_encyclopedia?: boolean
  item_set_id?: number | null
  slot_positions?: number[]
  effects?: ItemEffect[]
  possible_effects?: unknown[]
  criterions?: string
  quests_that_use?: number[]
  quests_that_reward?: number[]
  image_url?: string
  image_path: string
}

export interface Recipe {
  result_id: number
  ingredient_ids: number[]
  quantities: number[]
}

export interface ItemSet {
  id: number
  name: string
  name_norm: string
  compact: string
  item_ids: number[]
  effects?: ItemEffect[][]
}

export interface ItemEffect {
  from: number
  to: number
  characteristic: number
  category: number
  elementId: number
  effectId: number
}

export interface Characteristic {
  id: number
  keyword: string
  name: string
  asset: string
  icon_file: string | null
  icon_path: string | null
  visible: boolean
  order: number
  category_id: number | null
  upgradable: boolean
}

export interface CatalogData {
  items: Record<string, CatalogItem>
  recipes: Record<string, Recipe>
  itemSets: Record<string, ItemSet>
  metadata: Record<string, unknown>
}

export interface BuildState {
  slots: Record<string, number | null>
}
