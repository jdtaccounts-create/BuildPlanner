/** Search-only range; its upper bound is the already resolved character level. */
export interface SearchLevelRange { min: number; max: number }
export type SearchLevelBound = 'min' | 'max'

export function fullSearchLevelRange(buildLevel: number): SearchLevelRange {
  return { min: 1, max: buildLevel }
}

export function clampSearchLevelRange(range: SearchLevelRange, buildLevel: number): SearchLevelRange {
  const max = Math.max(1, Math.min(range.max, buildLevel))
  return { min: Math.max(1, Math.min(range.min, max)), max }
}

/** Receives the real product wheel engine's step, never a parallel accelerator. */
export function stepSearchLevelRange(range: SearchLevelRange, bound: SearchLevelBound, step: number, buildLevel: number): SearchLevelRange {
  const current = clampSearchLevelRange(range, buildLevel)
  if (!Number.isFinite(step) || !step) return current
  return bound === 'min'
    ? { min: Math.max(1, Math.min(current.min + step, current.max)), max: current.max }
    : { min: current.min, max: Math.max(current.min, Math.min(current.max + step, buildLevel)) }
}

export function matchesSearchLevelRange(level: number, range: SearchLevelRange): boolean {
  return level >= range.min && level <= range.max
}
