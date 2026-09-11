/** Local, revocable Search experiment. Not a shared UI contract. */
export type CharacteristicFilterState =
  | { kind: 'neutral' | 'excluded'; value: null }
  | { kind: 'numeric'; value: number }

export function clickCharacteristicFilter(state: CharacteristicFilterState): CharacteristicFilterState {
  return { kind: state.kind === 'neutral' ? 'excluded' : 'neutral', value: null }
}

/** Receives the existing accelerated wheel step; no second acceleration/timer. */
export function wheelCharacteristicFilter(state: CharacteristicFilterState, step: number): CharacteristicFilterState {
  if (!Number.isFinite(step) || step === 0) return state
  const current = state.value ?? 0
  const candidate = current + step
  if (!Number.isFinite(candidate)) return state
  const crossesZero = (current > 0 && candidate < 0) || (current < 0 && candidate > 0)
  return { kind: 'numeric', value: crossesZero ? 0 : candidate }
}

export function characteristicFilterAccessibleName(label: string, state: CharacteristicFilterState, formattedValue = ''): string {
  if (state.kind === 'neutral') return `${label} : filtre désactivé. Activer l'exclusion par clic ; régler le minimum à la molette.`
  if (state.kind === 'excluded') return `${label} : exclusion, caractéristique absente. Désactiver par clic ; régler le minimum à la molette.`
  return `${label} : filtre actif, minimum ${formattedValue || state.value}. Désactiver par clic ; régler à la molette.`
}
