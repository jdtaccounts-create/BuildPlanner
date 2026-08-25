export interface SpellEffect {
  effectId: number
  diceNum: number
  diceSide: number
  value: number
  duration: number
  delay: number
  zone: {
    shape: number
    param1: number
    param2: number
    efficiencyPercent?: number
    maxEfficiency?: number
  } | null
}

export interface SpellLevel {
  id: number
  grade: number
  minPlayerLevel: number
  apCost: number
  minRange: number
  range: number
  rangeCanBeBoosted: boolean
  castInLine: boolean
  castInDiagonal: boolean
  castTestLos: boolean
  maxCastPerTurn: number
  maxCastPerTarget: number
  minCastInterval: number
  initialCooldown: number
  criticalHitProbability: number
  criticalHitBonus?: number
  maxStack: number
  effects: SpellEffect[]
  criticalEffects: SpellEffect[]
  maxGlobalCastPerTurn: number
  maxGlobalCastPerTarget: number
  globalCooldown: number
  needFreeCell: boolean
  needTakenCell: boolean
}

export interface Spell {
  id: number
  order: number
  name: string
  description: string
  iconId: number
  levels: SpellLevel[]
}

export interface SpellClassCatalog {
  id: number
  name: string
  spells: Spell[]
  variants: SpellVariant[]
}

export interface SpellVariant {
  id: number
  spells: Spell[]
}

export interface SpellCatalog {
  schemaVersion: number
  generatedAt: string
  source: string
  classes: SpellClassCatalog[]
  triggeredSpells: Spell[]
}

export type SpellBuffRecipient = 'self' | 'ally' | 'enemy' | 'self-or-ally' | 'allies-in-zone' | 'attackers-of-target' | 'summon'

export type SpellBuffCategory = 'characteristic' | 'damage' | 'defense' | 'mobility' | 'range' | 'state' | 'utility'

export interface SpellBuffDefinition {
  classId: number
  spellId: number
  recipient: SpellBuffRecipient
  category: SpellBuffCategory
  label: string
  valueEffectId?: number
  valueText?: string
  displayText?: string
  valueTransform?: 'multiplier-to-percent'
  /** A stat-steal uses DofusDB's positive raw value for both sides of the effect. */
  valueSign?: -1 | 1
  duration?: number
  condition?: string
  /** A conditional combat effect can be presented as a malus without changing its real recipient. */
  displayAsMalus?: boolean
}
