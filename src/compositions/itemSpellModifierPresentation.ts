import type { ItemSpellModifier } from '../domain/itemSpellModifiers'

/** Experimental, human-specified class-item grammar; not S1 or a shared UI
 * contract. Semantic/source text stays intact for accessibility and diagnostics.
 * Assets are the existing effects cache files used by stats / SpellSimulator.
 */
const COMPACT_FORMS = {
  'maximum-range': { iconFile: 'po.png', qualifier: 'Portée maximale' },
  'modifiable-range': { iconFile: 'po.png', qualifier: 'Portée modifiable' },
  damage: { iconFile: 'dommages.png', qualifier: 'Dommages' },
  cooldown: { iconFile: 'tour.png', qualifier: 'Tour de relance' },
  'critical-chance': { iconFile: 'critique.png', qualifier: '% Critique' },
  'linear-cast-required': { iconFile: 'po.png', qualifier: 'Sans lancer en ligne' },
  'line-of-sight-required': { iconFile: 'po.png', qualifier: 'Sans ligne de vue' },
  'casts-per-turn': { iconFile: 'dmgSort.png', qualifier: 'Lancer par tour' },
  'casts-per-target': { iconFile: 'dmgSort.png', qualifier: 'Lancer par cible' },
  'base-damage': { iconFile: 'dommages.png', qualifier: 'Dégâts de base' },
  'minimum-range': { iconFile: 'po.png', qualifier: 'Portée minimale' },
  'occupied-cell-required': { iconFile: 'dmgSort.png', qualifier: 'Sans case occupée' },
} as const satisfies Record<NonNullable<ItemSpellModifier['kind']>, { iconFile: string; qualifier: string }>

export const ITEM_SPELL_MODIFIER_ICON_FILES = [...new Set(Object.values(COMPACT_FORMS).map(form => form.iconFile))]
export type ItemSpellModifierView = ItemSpellModifier & { icon?: string }

/** Local structural tracks, measured with each card's actual rendered font.
 * Same ceil(max(width)) method as DS §7.1 / Conditions; no universal capacity.
 * Only numeric rows consume the track; boolean labels reserve no value cell. */
export function itemSpellModifierColumns(valueWidths: readonly number[]) {
  const capacity = (widths: readonly number[]) => {
    if (widths.some(width => !Number.isFinite(width) || width < 0)) throw new Error('Invalid modifier text measurement')
    return Math.ceil(Math.max(0, ...widths))
  }
  return { value: capacity(valueWidths) }
}

export function compactItemSpellModifier(modifier: ItemSpellModifier) {
  if (modifier.status !== 'resolved' || !modifier.kind || !modifier.spellName) return null
  const form = COMPACT_FORMS[modifier.kind]
  // Visible grammar only: positive amounts have no prefix or unit; a negative
  // amount keeps its sign. Full semantic text (including critical %) is intact.
  const value = typeof modifier.value === 'number' ? String(modifier.value) : ''
  // Only cooldown needs this bounded plural: the signed delta stays untouched.
  const label = modifier.kind === 'cooldown' && typeof modifier.value === 'number'
    && Math.abs(modifier.value) > 1 ? 'Tours de relance' : form.qualifier
  // Same local public asset route as SpellSimulator.spellIconPath. The iconId
  // comes from the loaded spell catalogue, never an item-specific mapping.
  const spellIconPath = Number.isSafeInteger(modifier.spellIconId) && modifier.spellIconId! > 0
    ? `/spell-icons/${modifier.spellIconId}.png` : null
  return { ...form, qualifier: label, value, label, text: [value, label].filter(Boolean).join(' '), spellIconPath }
}
