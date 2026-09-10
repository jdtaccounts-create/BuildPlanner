/** Visible names of simple Dofus characteristics. One name per stable keyword.
 * No units, search synonyms, layout, item IDs or combat-description rewriting.
 * The host keeps totals / PV max / conditional buffs semantically distinct. */
export const CHARACTERISTIC_LABELS = Object.freeze({
  hitPoints: 'Points de vie',
  actionPoints: 'PA',
  strength: 'Force',
  vitality: 'Vitalité',
  wisdom: 'Sagesse',
  chance: 'Chance',
  agility: 'Agilité',
  intelligence: 'Intelligence',
  allDamageBonus: 'Dommages',
  criticalHit: 'Critique',
  range: 'Portée',
  movementPoints: 'PM',
  damagePercent: 'Puissance',
  maxSummonedCreaturesBoost: 'Invocation',
  DodgeApLostProbability: 'Esquive PA',
  DodgeMpLostProbability: 'Esquive PM',
  earthElementResistPercent: 'Ré Terre',
  fireElementResistPercent: 'Ré Feu',
  waterElementResistPercent: 'Ré Eau',
  airElementResistPercent: 'Ré Air',
  neutralElementResistPercent: 'Ré Neutre',
  weight: 'Pods',
  initiative: 'Initiative',
  magicFind: 'Prospection',
  healBonus: 'Soins',
  reflectDamage: 'Renvoi',
  earthElementReduction: 'Ré Terre',
  receivedDamageMultiplierMelee: 'Ré Mêlée',
  dealtDamageMultiplierMelee: 'Do Mêlée',
  extraScalePercent: 'Scale',
  receivedDamageMultiplierSpells: 'Ré Sorts',
  receivedDamageMultiplierWeapon: 'Ré Armes',
  fireElementReduction: 'Ré Feu',
  waterElementReduction: 'Ré Eau',
  airElementReduction: 'Ré Air',
  neutralElementReduction: 'Ré Neutre',
  trapDamageBonusPercent: 'Puissance Pièges',
  trapDamageBonus: 'Do Pièges',
  tackleEvade: 'Fuite',
  tackleBlock: 'Tacle',
  apReduction: 'Retrait PA',
  mpReduction: 'Retrait PM',
  pushDamageBonus: 'Do Poussée',
  pushDamageReduction: 'Ré Poussée',
  criticalDamageBonus: 'Do Critique',
  criticalDamageReduction: 'Ré Critique',
  earthDamageBonus: 'Do Terre',
  fireDamageBonus: 'Do Feu',
  waterDamageBonus: 'Do Eau',
  airDamageBonus: 'Do Air',
  neutralDamageBonus: 'Do Neutre',
  dealtDamageMultiplierDistance: 'Do Distance',
  receivedDamageMultiplierDistance: 'Ré Distance',
  dealtDamageMultiplierWeapon: 'Do Armes',
  dealtDamageMultiplierSpells: 'Do Sorts',
} as const)

export type CanonicalCharacteristicKeyword = keyof typeof CHARACTERISTIC_LABELS

/** Unknown keywords preserve the supplied catalogue name; without one, expose
 * the keyword rather than inventing a characteristic or hiding information. */
export function characteristicLabel(keyword: string, catalogueName?: string): string {
  return Object.prototype.hasOwnProperty.call(CHARACTERISTIC_LABELS, keyword)
    ? CHARACTERISTIC_LABELS[keyword as CanonicalCharacteristicKeyword]
    : catalogueName || keyword
}
