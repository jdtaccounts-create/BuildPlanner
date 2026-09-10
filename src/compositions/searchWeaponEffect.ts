import type { SearchRichEffect } from './searchRichChoice'

export interface SearchWeaponEffect extends SearchRichEffect {
  standard: boolean
  accessibleText?: string
}

interface WeaponSource {
  id: string
  effectId: number
  value: string
  label: string
  iconFile: string
  tone: string
}

const DAMAGE_EFFECTS = new Set([100, 97, 99, 96, 98, 2822])
const LIFESTEAL_EFFECTS = new Set([95, 92, 94, 91, 93, 2828])
// Local effect definitions distinguish stealing from simple withdrawal.
const RESOURCE_STEAL: Readonly<Record<number, 'PA' | 'PM'>> = {
  84: 'PA', 440: 'PA', 77: 'PM', 441: 'PM',
}
// Existing SpellSimulator mappings, not a new icon vocabulary.
const MOVEMENT: Readonly<Record<number, { action: string; icon: string }>> = {
  5: { action: 'Repousse', icon: 'dmgPoussee.png' },
  6: { action: 'Attire', icon: 'attirer.png' },
  1042: { action: 'Avance', icon: 'dmgPoussee.png' },
}

export function searchWeaponIconFile(effect: WeaponSource): string {
  if (effect.effectId === 4) return 'teleporter.png'
  if (effect.effectId === 8) return 'echanger.png'
  if (effect.effectId === 101) return 'pa.png'
  if (effect.effectId === 127) return 'pm.png'
  if (RESOURCE_STEAL[effect.effectId]) return RESOURCE_STEAL[effect.effectId] === 'PA' ? 'pa.png' : 'pm.png'
  if (effect.effectId === 130) return 'kama.png'
  if (effect.effectId === 2822 || effect.effectId === 2828) return 'multiElement.png'
  // Effect 108 is explicitly "soins Feu" in the local definitions; its
  // weapon occurrences carry elementId 2. No elemental distinction is invented.
  if (effect.effectId === 108) return 'feu.png'
  return MOVEMENT[effect.effectId]?.icon || effect.iconFile
}

/** Search-only C9 projection. Range formatting, source data and the historical
 * equipped-card presentation remain untouched. The full description remains
 * accessible when the icon carries information omitted from the visible label. */
export function searchWeaponEffect(effect: WeaponSource, iconUrl: (file: string) => string): SearchWeaponEffect {
  const icon = iconUrl(searchWeaponIconFile(effect))
  const row: SearchWeaponEffect = {
    id: effect.id, value: effect.value, label: effect.label, icon,
    negative: effect.tone === 'negative', standard: false,
  }
  const label = DAMAGE_EFFECTS.has(effect.effectId) ? 'Dommages'
    : LIFESTEAL_EFFECTS.has(effect.effectId) ? 'Vol'
    : effect.effectId === 108 ? 'Soins' : null
  if (label) {
    // Until an existing icon is available, keep the complete visible label.
    if (!icon) return row
    return { ...row, label, standard: true, accessibleText: `${effect.value} ${effect.label}` }
  }
  if (effect.effectId === 101 || effect.effectId === 127) {
    const label = effect.effectId === 101 ? 'PA' : 'PM'
    return { ...row, label, standard: true, negative: false,
      accessibleText: `Retire ${effect.value.replace(/[-−]/g, '')} ${label}` }
  }
  const resource = RESOURCE_STEAL[effect.effectId]
  if (resource) return { ...row, label: `Vol ${resource}`, standard: true,
    accessibleText: `Vole ${effect.value} ${resource}` }
  if (effect.effectId === 130 && icon) return { ...row, label: 'Vol Kamas', standard: true,
    accessibleText: `Vole ${effect.value} Kamas` }
  const movement = MOVEMENT[effect.effectId]
  if (movement) {
    const label = effect.value === '1' ? 'case' : 'cases'
    // Do not lose the action while its existing asset is unavailable/loading.
    if (!icon) return row
    return { ...row, label, standard: true,
      accessibleText: `${movement.action} de ${effect.value} ${label}` }
  }
  return row
}
