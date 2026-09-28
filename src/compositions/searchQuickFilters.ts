// Human-validated Search order. Labels/assets/filter semantics stay in
// the existing Search descriptors. No second domain vocabulary or filter engine.
export const GEOMETRY_QUICK_FILTER_COLUMNS = [
  ['actionPoints', 'movementPoints', 'range', 'vitality', 'agility', 'chance', 'strength', 'intelligence', 'damagePercent', 'criticalHit', 'wisdom'],
  ['apReduction', 'DodgeApLostProbability', 'mpReduction', 'DodgeMpLostProbability', 'healBonus', 'tackleBlock', 'tackleEvade', 'initiative', 'maxSummonedCreaturesBoost', 'magicFind', 'weight'],
  ['allDamageBonus', 'neutralDamageBonus', 'earthDamageBonus', 'fireDamageBonus', 'waterDamageBonus', 'airDamageBonus', 'trapDamageBonus', 'trapDamageBonusPercent', 'dealtDamageMultiplierSpells', 'dealtDamageMultiplierWeapon', 'criticalDamageBonus', 'pushDamageBonus', 'dealtDamageMultiplierDistance', 'dealtDamageMultiplierMelee', 'reflectDamage'],
  ['neutralElementReduction', 'neutralElementResistPercent', 'earthElementReduction', 'earthElementResistPercent', 'fireElementReduction', 'fireElementResistPercent', 'waterElementReduction', 'waterElementResistPercent', 'airElementReduction', 'airElementResistPercent', 'criticalDamageReduction', 'pushDamageReduction', 'receivedDamageMultiplierDistance', 'receivedDamageMultiplierMelee', 'effect:795'],
] as const

export function hasCompleteQuickFilterInventory<T extends { key: string }>(filters: readonly T[]): boolean {
  const availableKeys = new Set(filters.map(filter => filter.key))
  return GEOMETRY_QUICK_FILTER_COLUMNS.every(column => column.every(key =>
    availableKeys.has(key) || availableKeys.has(`keyword:${key}`),
  ))
}

export function geometryQuickFilterColumns<T extends { key: string }>(filters: readonly T[]): T[][] {
  const byKey = new Map(filters.map(filter => [filter.key, filter]))
  return GEOMETRY_QUICK_FILTER_COLUMNS.map(column => column.map(keyword => {
    const filter = byKey.get(keyword) || byKey.get(`keyword:${keyword}`)
    if (!filter) throw new Error(`Search: missing quick filter ${keyword}`)
    return filter
  }))
}

// Semantic order retained from the former 7 / 3 / 5 / 6 / 6 rows.
// Presentation is one continuous row; absent source types are never fabricated.
export const QUICK_TYPE_FILTER_ORDER = [
  'equipment:chapeau', 'equipment:cape', 'equipment:ceinture', 'equipment:bottes', 'equipment:amulette', 'equipment:anneau', 'equipment:bouclier',
  'dofus:dofus', 'dofus:prysmaradite', 'dofus:trophee',
  'companion:familier', 'companion:montilier', 'companion:dragodinde', 'companion:muldo', 'companion:volkorne',
  'weapon:arc', 'weapon:baguette', 'weapon:baton', 'weapon:dague', 'weapon:epee', 'weapon:faux',
  'weapon:hache', 'weapon:lance', 'weapon:marteau', 'weapon:pelle', 'weapon:pioche', 'weapon:outil',
] as const

export function quickTypeFilters<T extends { key: string }>(filters: readonly T[]): T[] {
  const byKey = new Map(filters.map(filter => [filter.key, filter]))
  return QUICK_TYPE_FILTER_ORDER.flatMap(key => {
    const filter = byKey.get(key)
    return filter ? [filter] : []
  })
}

export type SearchTypeFilterState = 'neutral' | 'included' | 'excluded'

export function searchTypeFilterState(key: string, included: ReadonlySet<string>, excluded: ReadonlySet<string>): SearchTypeFilterState {
  if (excluded.has(key)) return 'excluded'
  return included.has(key) ? 'included' : 'neutral'
}

export function cycleSearchTypeFilter(key: string, included: Set<string>, excluded: Set<string>): void {
  const state = searchTypeFilterState(key, included, excluded)
  included.delete(key)
  excluded.delete(key)
  if (state === 'neutral') included.add(key)
  else if (state === 'included') excluded.add(key)
}

export function matchesSearchTypeFilter(key: string, included: ReadonlySet<string>, excluded: ReadonlySet<string>): boolean {
  // No inclusions means wildcard, including when the last green becomes red.
  return !excluded.has(key) && (included.size === 0 || included.has(key))
}

export function searchTypeFilterAccessibleName(label: string, state: SearchTypeFilterState): string {
  const labels: Record<SearchTypeFilterState, string> = { neutral: 'neutre', included: 'inclus', excluded: 'exclu' }
  return `${label} — ${labels[state]}`
}

export function unavailableSearchTypeFilterAccessibleName(label: string, destination: string): string {
  return `${label} — indisponible pour ${destination}`
}
