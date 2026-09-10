import type { CatalogItem } from './types'

export type ItemDescriptionIssue =
  | { kind: 'unknown-item'; id: string; source: string }
  | { kind: 'unknown-sprite'; source: string }

// Element sprites, not characteristic values or states. Evidence: the source
// description of spell 7331 and SpellSimulator's element/asset dictionary
// (eau.png = Eau, terre.png = Terre, air.png = Air, feu.png = Feu).
const ELEMENT_SPRITE_LABELS: Readonly<Record<string, string>> = {
  eau: 'Eau',
  terre: 'Terre',
  air: 'Air',
  feu: 'Feu',
}

/** Bounded plain-text projection. Never mutates the catalogue or renders HTML. */
export function projectItemDescription(
  description: string,
  items: Readonly<Record<string, Pick<CatalogItem, 'id' | 'name'>>>,
): { text: string; issues: ItemDescriptionIssue[] } {
  const issues: ItemDescriptionIssue[] = []
  // One pass: a resolved catalogue name is text, never parsed again as markup.
  const text = description.replace(/\{\{item,(\d+)(?:::[^{}]*)?\}\}|<sprite\b[^>]*>/g, (source, itemId: string | undefined) => {
    if (itemId !== undefined) {
      const id = Number(itemId)
      const item = Number.isSafeInteger(id) ? items[String(id)] : undefined
      if (item?.id === id && item.name.trim()) return item.name
      issues.push({ kind: 'unknown-item', id: itemId, source })
      // Explicit visible diagnostic; a stale embedded label is not authoritative.
      return `Objet introuvable (ID ${itemId})`
    }
    const sprite = /^<sprite\s+name=(["'])([^"']+)\1\s*\/?>$/.exec(source)
    const name = sprite?.[2]
    if (name && Object.prototype.hasOwnProperty.call(ELEMENT_SPRITE_LABELS, name)) return ELEMENT_SPRITE_LABELS[name]!
    // An unknown sprite may carry essential information: preserve it verbatim.
    issues.push({ kind: 'unknown-sprite', source })
    return source
  })
  return { text, issues }
}
