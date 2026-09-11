// Human-validated Search order. Labels/assets/filter semantics stay in
// the existing Search descriptors. No second domain vocabulary or filter engine.
export const GEOMETRY_QUICK_FILTER_COLUMNS = [
  ['actionPoints', 'movementPoints', 'range', 'vitality', 'agility', 'chance', 'strength', 'intelligence', 'damagePercent', 'criticalHit', 'wisdom'],
  ['apReduction', 'DodgeApLostProbability', 'mpReduction', 'DodgeMpLostProbability', 'healBonus', 'tackleBlock', 'tackleEvade', 'initiative', 'maxSummonedCreaturesBoost', 'magicFind', 'weight'],
  ['allDamageBonus', 'neutralDamageBonus', 'earthDamageBonus', 'fireDamageBonus', 'waterDamageBonus', 'airDamageBonus', 'trapDamageBonus', 'trapDamageBonusPercent', 'dealtDamageMultiplierSpells', 'dealtDamageMultiplierWeapon', 'criticalDamageBonus', 'pushDamageBonus', 'dealtDamageMultiplierDistance', 'dealtDamageMultiplierMelee', 'reflectDamage'],
  ['neutralElementReduction', 'neutralElementResistPercent', 'earthElementReduction', 'earthElementResistPercent', 'fireElementReduction', 'fireElementResistPercent', 'waterElementReduction', 'waterElementResistPercent', 'airElementReduction', 'airElementResistPercent', 'criticalDamageReduction', 'pushDamageReduction', 'receivedDamageMultiplierDistance', 'receivedDamageMultiplierMelee'],
] as const

export function geometryQuickFilterColumns<T extends { key: string }>(filters: readonly T[]): T[][] {
  const byKey = new Map(filters.map(filter => [filter.key, filter]))
  return GEOMETRY_QUICK_FILTER_COLUMNS.map(column => column.map(keyword => {
    const filter = byKey.get(keyword) || byKey.get(`keyword:${keyword}`)
    if (!filter) throw new Error(`Search: missing quick filter ${keyword}`)
    return filter
  }))
}
