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
  description?: string
  important_notice?: string
  is_legendary?: boolean
  special_effects?: ItemSpecialEffect[]
  criterions?: string
  weapon?: ItemWeaponInfo | null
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

export interface EffectDefinition {
  id: number
  description: string
  /** DofusDB effect family: 2 is a direct combat effect, 0 a stat/state effect. */
  category?: number
  show_in_tooltip: boolean
  hide_value_in_tooltip: boolean
  use_dice: boolean
  is_in_percent: boolean
  icon_id: number
}

export interface ItemSpecialEffect {
  spell_id: number
  name: string
  description: string
}

export interface ItemWeaponInfo {
  ap_cost: number
  min_range: number
  max_range: number
  critical_hit_probability: number
  critical_hit_bonus: number
  max_cast_per_turn: number
  cast_in_line: boolean
  cast_in_diagonal: boolean
  cast_test_los: boolean
  two_handed: boolean
  raw_zone: string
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
  characterLevel?: number
  classKey?: string
  gender?: 'male' | 'female'
  orientation?: number
  characterAppearance?: CharacterAppearanceSelection
  characteristicAllocation?: Partial<Record<AllocatableCharacteristic, number>>
  characteristicScroll?: Partial<Record<AllocatableCharacteristic, number>>
  exoticBonuses?: Partial<Record<ExoticBonus, boolean>>
  itemForgemagie?: Record<string, Record<string, number>>
}

export interface CharacterAppearanceSelection {
  bodyId?: number
  headId?: number
  colors?: number[]
}

export interface SavedBuild {
  id: string
  name: string
  tags: BuildTagId[]
  state: BuildState
  createdAt: string
  updatedAt: string
}

export interface BuildLibraryWorkspace {
  version: number
  activeBuildId: string | null
  draft: BuildState
  builds: SavedBuild[]
}

export type AllocatableCharacteristic = 'vitality' | 'wisdom' | 'strength' | 'intelligence' | 'chance' | 'agility'
export type ExoticBonus = 'actionPoints' | 'movementPoints' | 'range'
export type BuildTagId =
  | 'earth'
  | 'fire'
  | 'water'
  | 'air'
  | 'multi'
  | 'tank'
  | 'distance'
  | 'melee'
  | 'critical'
  | 'ap-withdrawal'
  | 'mp-withdrawal'
  | 'healing'
  | 'dodge'
  | 'tackle'
  | 'pushback'
  | 'initiative'
  | 'pods'
  | 'pvm'
  | 'pvp'
