/** Unit projection is deliberately separate from the name registry.
 * Existing pure-number dense boards/FM put these percentages on the label.
 * Critical chance keeps its existing board/FM convention; effect-based
 * consumers decide their unit from the effect formatter instead. */
const DENSE_PERCENT_KEYWORDS = new Set([
  'earthElementResistPercent',
  'fireElementResistPercent',
  'waterElementResistPercent',
  'airElementResistPercent',
  'neutralElementResistPercent',
  'receivedDamageMultiplierMelee',
  'dealtDamageMultiplierMelee',
  'receivedDamageMultiplierSpells',
  'receivedDamageMultiplierWeapon',
  'dealtDamageMultiplierDistance',
  'receivedDamageMultiplierDistance',
  'dealtDamageMultiplierWeapon',
  'dealtDamageMultiplierSpells',
])

export function denseCharacteristicUsesPercent(keyword: string): boolean {
  return DENSE_PERCENT_KEYWORDS.has(keyword)
}

export function characteristicLabelWithUnit(label: string, percent: boolean): string {
  return percent ? `% ${label}` : label
}
