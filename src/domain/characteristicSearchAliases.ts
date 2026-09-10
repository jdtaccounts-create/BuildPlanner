/** Search-only synonyms and former visible names. Never use this table to
 * render a characteristic. Keeping old complete names preserves existing
 * queries when the canonical visible vocabulary changes. Raw catalogue names
 * are also indexed independently by the host. */
const CHARACTERISTIC_SEARCH_ALIASES: Readonly<Record<string, readonly string[]>> = {
  hitPoints: ['vitalité', 'points de vie', 'vie', 'pv'],
  actionPoints: ['pa'],
  vitality: ['vitalité', 'points de vie', 'vie', 'pv'],
  range: ['po', 'portée'],
  movementPoints: ['pm'],
  damagePercent: ['puissance'],
  earthElementResistPercent: ['Résistance Terre'],
  fireElementResistPercent: ['Résistance Feu'],
  waterElementResistPercent: ['Résistance Eau'],
  airElementResistPercent: ['Résistance Air'],
  neutralElementResistPercent: ['Résistance Neutre'],
  earthElementReduction: ['Résistance Terre'],
  receivedDamageMultiplierMelee: ['Résistance Mêlée'],
  dealtDamageMultiplierMelee: ['Dommages Mêlée'],
  receivedDamageMultiplierSpells: ['Résistance Sorts'],
  receivedDamageMultiplierWeapon: ['Résistance Armes'],
  fireElementReduction: ['Résistance Feu'],
  waterElementReduction: ['Résistance Eau'],
  airElementReduction: ['Résistance Air'],
  neutralElementReduction: ['Résistance Neutre'],
  trapDamageBonus: ['Dommages Pièges'],
  pushDamageBonus: ['Dommages Poussée'],
  pushDamageReduction: ['Résistance Poussée'],
  criticalDamageBonus: ['Dommages Critiques'],
  criticalDamageReduction: ['Résistances Critiques'],
  earthDamageBonus: ['Dommages Terre'],
  fireDamageBonus: ['Dommages Feu'],
  waterDamageBonus: ['Dommages Eau'],
  airDamageBonus: ['Dommages Air'],
  neutralDamageBonus: ['Dommages Neutre'],
  dealtDamageMultiplierDistance: ['Dommages Distance'],
  receivedDamageMultiplierDistance: ['Résistance Distance'],
  dealtDamageMultiplierWeapon: ['Dommages Armes'],
  dealtDamageMultiplierSpells: ['Dommages Sorts'],
}

export function characteristicSearchAliases(keyword: string): readonly string[] {
  return CHARACTERISTIC_SEARCH_ALIASES[keyword] || []
}
