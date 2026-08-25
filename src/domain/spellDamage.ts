export type SpellDamageElement = 'neutral' | 'earth' | 'fire' | 'water' | 'air'

export interface SpellDamageCalculationInput {
  baseDamage: number
  elementCharacteristic: number
  power?: number
  elementalDamage?: number
  allDamage?: number
  criticalDamage?: number
  isCritical?: boolean
  spellDamagePercent?: number
  rangeDamagePercent?: number
  finalDamagePercent?: number
  targetFixedReduction?: number
  targetCriticalReduction?: number
  targetPercentReduction?: number
  targetReceivedDamagePercent?: number
}

/**
 * Computes one direct spell damage roll.
 *
 * The intermediate floors are intentional: the game resolves the elemental
 * scaling and the final coefficient as integer values.  Target reductions are
 * optional so the catalogue can already display offensive values before the
 * target simulator exists.
 */
export function calculateSpellDamage(input: SpellDamageCalculationInput): number {
  const elementalMultiplier = 1 + ((input.elementCharacteristic || 0) + (input.power || 0)) / 100
  const baseWithCharacteristics = Math.floor(Math.max(0, input.baseDamage) * elementalMultiplier)
  const fixedDamage = (input.elementalDamage || 0)
    + (input.allDamage || 0)
    + (input.isCritical ? (input.criticalDamage || 0) : 0)
  const beforeTargetReduction = Math.floor(baseWithCharacteristics + fixedDamage)
  const targetFixedReduction = (input.targetFixedReduction || 0)
    + (input.isCritical ? (input.targetCriticalReduction || 0) : 0)
  const afterFixedReduction = Math.max(0, beforeTargetReduction - targetFixedReduction)
  const afterPercentReduction = Math.floor(afterFixedReduction * Math.max(0, 1 - (input.targetPercentReduction || 0) / 100))
  const finalMultiplier = (1 + (input.spellDamagePercent || 0) / 100)
    * (1 + (input.rangeDamagePercent || 0) / 100)
    * (1 + (input.finalDamagePercent || 0) / 100)
    * (1 + (input.targetReceivedDamagePercent || 0) / 100)

  return Math.max(0, Math.floor(afterPercentReduction * finalMultiplier))
}

export function calculateSpellDamageRange(
  minimum: number,
  maximum: number,
  input: Omit<SpellDamageCalculationInput, 'baseDamage'>,
): { minimum: number; maximum: number } {
  const lower = calculateSpellDamage({ ...input, baseDamage: minimum })
  const upper = calculateSpellDamage({ ...input, baseDamage: maximum })
  return lower <= upper ? { minimum: lower, maximum: upper } : { minimum: upper, maximum: lower }
}
