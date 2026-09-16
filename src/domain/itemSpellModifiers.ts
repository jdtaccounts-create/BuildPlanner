import type { SpellCatalog } from './spells'
import type { CatalogItem, EffectDefinition, ItemEffect } from './types'

/** Display-only interpretation of the twelve class-item operations attested by
 * the catalogue audit. Neither character stats nor the combat engine consume it.
 * Templates remain owned by effects.json; this table identifies their semantics
 * and detects source drift rather than silently displaying a new interpretation.
 */
const RULES = {
  281: { kind: 'maximum-range', template: '#1 : +#3 Portée maximale', sign: 1 },
  282: { kind: 'modifiable-range', template: '#1 : Portée modifiable', enabled: true },
  283: { kind: 'damage', template: '#1 : +#3 Dommages', sign: 1 },
  286: { kind: 'cooldown', template: '#1 : -#3 de relance', sign: -1 },
  287: { kind: 'critical-chance', template: '#1 : +#3% Critique', sign: 1 },
  288: { kind: 'linear-cast-required', template: '#1 : lancer en ligne désactivé', enabled: false },
  289: { kind: 'line-of-sight-required', template: '#1 : ligne de vue désactivée', enabled: false },
  290: { kind: 'casts-per-turn', template: '#1 : +#3 lancer(s) par tour', sign: 1 },
  291: { kind: 'casts-per-target', template: '#1 : +#3 lancer(s) par cible', sign: 1 },
  293: { kind: 'base-damage', template: '#1 : +#3 dégâts de base', sign: 1 },
  295: { kind: 'minimum-range', template: '#1 : -#3 Portée minimale', sign: -1 },
  297: { kind: 'occupied-cell-required', template: '#1 : case occupée nécessaire désactivée', enabled: false },
} as const

type ModifierKind = (typeof RULES)[keyof typeof RULES]['kind']
export interface ItemSpellReference { id: number; name: string; classId: number; iconId: number }
export type ItemSpellReferenceIndex = ReadonlyMap<number, readonly ItemSpellReference[]>
export interface ItemSpellModifier {
  id: string
  effectId: number
  spellId: number
  spellName?: string
  spellIconId?: number
  classId?: number
  kind?: ModifierKind
  /** Signed delta or an explicit flag, never a character characteristic. */
  value?: number | boolean
  text: string
  status: 'resolved' | 'loading' | 'unresolved'
  issue?: 'unsupported-effect' | 'raw-join' | 'parameters' | 'definition' | 'spell-catalog-unavailable' | 'spell-reference'
  source: { normalized: ItemEffect; candidates: readonly unknown[] }
}

export function createItemSpellReferenceIndex(catalog: SpellCatalog): ItemSpellReferenceIndex {
  const index = new Map<number, ItemSpellReference[]>()
  for (const character of catalog.classes) {
    for (const spell of [...character.spells, ...character.variants.flatMap(variant => variant.spells)]) {
      const rows = index.get(spell.id) || []
      // Base/variant paths may repeat the same identity; a genuine class/name
      // collision remains ambiguous and is never resolved by last-write-wins.
      if (!rows.some(row => row.name === spell.name && row.classId === character.id && row.iconId === spell.iconId)) {
        rows.push({ id: spell.id, name: spell.name, classId: character.id, iconId: spell.iconId })
      }
      index.set(spell.id, rows)
    }
  }
  return index
}

export function hasItemSpellModifiers(item: CatalogItem): boolean {
  return Boolean(item.effects?.some(effect => effect.category === 3 && effect.characteristic === 0))
}

export function projectItemSpellModifiers(
  item: CatalogItem,
  definitions: ReadonlyMap<number, EffectDefinition>,
  spells: ItemSpellReferenceIndex | null,
  catalogFailed = false,
): ItemSpellModifier[] {
  return (item.effects || []).flatMap((effect, ordinal): ItemSpellModifier[] => {
    if (effect.category !== 3 || effect.characteristic !== 0) return []
    // from/diceNum identifies the spell, NOT the magnitude. In the attested
    // corpus to/diceSide is zero and raw.value holds #3 or a boolean sentinel.
    // baseEffectId differs for 293/295/297 and must not be used as a join key.
    const candidates = (item.possible_effects || []).filter(raw => {
      if (!raw || typeof raw !== 'object') return false
      const row = raw as Record<string, unknown>
      return row.effectId === effect.effectId && row.diceNum === effect.from
    })
    const base = {
      id: `modifier-${item.id}-${ordinal}`, effectId: effect.effectId, spellId: effect.from,
      source: { normalized: effect, candidates },
    }
    const unresolved = (issue: ItemSpellModifier['issue']): ItemSpellModifier[] => [{
      ...base, status: 'unresolved', issue, text: 'Modificateur de sort non résolu.',
    }]
    const rule = RULES[effect.effectId as keyof typeof RULES]
    if (!rule) return unresolved('unsupported-effect')
    if (candidates.length !== 1) return unresolved('raw-join')
    const raw = candidates[0] as Record<string, unknown>
    const magnitude = raw.value
    if (!Number.isSafeInteger(effect.from) || effect.from <= 0 || effect.to !== 0 || raw.diceSide !== 0
      || typeof magnitude !== 'number' || !Number.isSafeInteger(magnitude) || magnitude <= 0
      || ('enabled' in rule && magnitude !== 1)) return unresolved('parameters')
    const definition = definitions.get(effect.effectId)
    if (definition?.description !== rule.template) return unresolved('definition')
    if (!spells) return catalogFailed ? unresolved('spell-catalog-unavailable') : [{
      ...base, status: 'loading', text: 'Chargement du modificateur de sort…',
    }]
    const references = spells.get(effect.from)
    if (references?.length !== 1 || !references[0]!.name.trim() || /#\d/.test(references[0]!.name)) return unresolved('spell-reference')
    const spell = references[0]!
    return [{
      ...base, status: 'resolved', spellName: spell.name, spellIconId: spell.iconId, classId: spell.classId, kind: rule.kind,
      value: 'enabled' in rule ? rule.enabled : rule.sign * magnitude,
      // Exact source wording: no invented name, unit or motor interpretation.
      text: definition.description.replace('#1', () => spell.name).replace('#3', String(magnitude)),
    }]
  })
}
