/** Canonical stat artwork, imported byte-for-byte from the human-supplied
 * export. Semantic identities remain distinct even when PNG bytes are equal.
 * Filenames retain the historical DofusDB names; equal artwork shares one file.
 * Namespaced paths cannot collide with the shared game effect-icon cache.
 */
export const STANDARD_STAT_ICON_FILES = Object.freeze({
  actionPoints: 'stat-icons/pa.png',
  movementPoints: 'stat-icons/pm.png',
  range: 'stat-icons/po.png',
  vitality: 'stat-icons/pv.png',
  agility: 'stat-icons/air.png',
  chance: 'stat-icons/eau.png',
  strength: 'stat-icons/terre.png',
  intelligence: 'stat-icons/feu.png',
  damagePercent: 'stat-icons/puissance.png',
  criticalHit: 'stat-icons/critique.png',
  wisdom: 'stat-icons/sagesse.png',
  apReduction: 'stat-icons/retraitPA.png',
  DodgeApLostProbability: 'stat-icons/esquivePA.png',
  mpReduction: 'stat-icons/retraitPM.png',
  DodgeMpLostProbability: 'stat-icons/esquivePM.png',
  healBonus: 'stat-icons/soin.png',
  tackleBlock: 'stat-icons/tacle.png',
  tackleEvade: 'stat-icons/fuite.png',
  initiative: 'stat-icons/initiative.png',
  maxSummonedCreaturesBoost: 'stat-icons/invocation.png',
  magicFind: 'stat-icons/pp.png',
  weight: 'stat-icons/pod.png',
  allDamageBonus: 'stat-icons/dommages.png',
  neutralDamageBonus: 'stat-icons/neutre.png',
  earthDamageBonus: 'stat-icons/terre.png',
  fireDamageBonus: 'stat-icons/feu.png',
  waterDamageBonus: 'stat-icons/eau.png',
  airDamageBonus: 'stat-icons/air.png',
  trapDamageBonus: 'stat-icons/tx_trap.png',
  trapDamageBonusPercent: 'stat-icons/tx_trapPercent.png',
  dealtDamageMultiplierSpells: 'stat-icons/dmgSort.png',
  dealtDamageMultiplierWeapon: 'stat-icons/dmgArme.png',
  criticalDamageBonus: 'stat-icons/dmgCritique.png',
  pushDamageBonus: 'stat-icons/dmgPoussee.png',
  dealtDamageMultiplierDistance: 'stat-icons/dmgDistance.png',
  dealtDamageMultiplierMelee: 'stat-icons/dmgMelee.png',
  reflectDamage: 'stat-icons/tx_return.png',
  neutralElementReduction: 'stat-icons/resNeutre.png',
  neutralElementResistPercent: 'stat-icons/resNeutre.png',
  earthElementReduction: 'stat-icons/resTerre.png',
  earthElementResistPercent: 'stat-icons/resTerre.png',
  fireElementReduction: 'stat-icons/resFeu.png',
  fireElementResistPercent: 'stat-icons/resFeu.png',
  waterElementReduction: 'stat-icons/resEau.png',
  waterElementResistPercent: 'stat-icons/resEau.png',
  airElementReduction: 'stat-icons/resAir.png',
  airElementResistPercent: 'stat-icons/resAir.png',
  criticalDamageReduction: 'stat-icons/resCrit.png',
  pushDamageReduction: 'stat-icons/resPoussee.png',
  receivedDamageMultiplierDistance: 'stat-icons/resDistance.png',
  receivedDamageMultiplierMelee: 'stat-icons/resMelee.png',
} as const)

export type StandardStatIconKey = keyof typeof STANDARD_STAT_ICON_FILES

/** Existing aliases / nonstandard stats, not additions to the 51-key family. */
export const STAT_ICON_FILES: Readonly<Record<string, string>> = Object.freeze({
  ...STANDARD_STAT_ICON_FILES,
  hitPoints: STANDARD_STAT_ICON_FILES.vitality,
  receivedDamageMultiplierWeapon: 'resArme.png',
  receivedDamageMultiplierSpells: 'resSort.png',
})

const localFiles: ReadonlySet<string> = new Set(Object.values(STANDARD_STAT_ICON_FILES))

/** A known stat always resolves locally, never to legacy caches or a network URL. */
export function localStatIconUrl(file: string): string {
  return localFiles.has(file) ? `/${file}` : ''
}

export function standardStatIconUrl(keyword: string): string {
  return localStatIconUrl(STAT_ICON_FILES[keyword] || '')
}
