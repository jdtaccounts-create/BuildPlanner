import type { AccentLevel, AccentProfile } from '@dofus-companion/ui'
import type { SearchWeaponEffect } from './searchWeaponEffect'

/** Local rich-choice presentation, not a shared item-card contract. */
export interface SearchRichEffect {
  id: string
  value: string
  label: string
  icon: string
  negative: boolean
}

export interface SearchRichStat extends SearchRichEffect {
  kind: 'S1' | 'S2' | 'D'
}

/** Known integer characteristics, including simple percentages, reuse the
 * covered number/sign → unit + label structure. Other units/ranges and
 * descriptions keep their rich presentation. Capacity/wrap remain local. */
export function searchStatSemantics(effect: SearchRichEffect, canonicalLabel?: string): SearchRichStat {
  const percent = canonicalLabel && /^([-−]?\d[\d\s]*)%$/.exec(effect.value)
  const kind = !effect.value ? 'D'
    : canonicalLabel && (/^[-−]?\d[\d\s]*$/.test(effect.value) || percent) ? 'S1' : 'S2'
  return {
    ...effect,
    kind,
    value: percent ? percent[1]!.trimEnd() : effect.value,
    label: kind === 'S1'
      ? percent ? `% ${canonicalLabel!.replace(/^%\s*/, '')}` : canonicalLabel!
      : effect.label,
  }
}

export interface SearchRichChoice {
  id: number
  name: string
  image: string
  level: number | null | undefined
  type: string
  tooHigh: boolean
  setId: number | null
  setName: string
  profile?: AccentProfile
  accentLevel?: AccentLevel
  information: Array<{ id: string; label?: string; value: string; icon?: string }>
  weaponEffects: SearchWeaponEffect[]
  effects: SearchRichStat[]
  // Only ItemSpecialEffect supplies a real name. Descriptive item effects
  // (e.g. granted titles) remain unnamed; never infer a name from their text.
  specialEffects: Array<{ id: string; name?: string; description: string; icon?: string }>
  conditionExpression: string
  // Failures of the complete existing evaluator, with the candidate equipped.
  // Unlike leaf rows, these respect satisfied OR branches and unknown criteria.
  conditionFailures: Array<{ code: string; label: string; icon: string }>
  conditions: Array<{
    id: string; label: string; operator: string; expected: string; actual: string
    satisfied: boolean; icon: string; joiner?: string
  }>
  showConditionExpression: boolean
}

/** Search owns the label/value separator, not the shared equipped-card
 * formatter. Descriptive rows have no label and remain complete/unprefixed. */
export function searchWeaponInformation(rows: SearchRichChoice['information']): SearchRichChoice['information'] {
  return rows.map(row => row.label ? { ...row, label: row.label.replace(/\s*:\s*$/, '') } : { ...row })
}

/** Keep group syntax / unknown criteria visible in addition to existing
 * evaluated rows. No new evaluator or acquisition-condition normalization. */
export function searchNeedsConditionExpression(expression: string): boolean {
  return /[()]/.test(expression) || Boolean(expression
    .replace(/\b(?:CS|CI|CC|CA|CW|CV|CP|CM|PO|PL)\s*(?:>=|<=|!=|!|=|>|<)\s*-?\d+/g, '')
    .replace(/[&|\s]/g, ''))
}
