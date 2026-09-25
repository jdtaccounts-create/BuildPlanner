import { normalizeText } from './catalog'
import type { EquipmentSearchIndex } from './build'

export interface ParsedItemSearchQuery {
  text: string
  tags: string[]
  itemIds: Set<number> | null
}

function hasExactIndexedNameOrAlias(index: EquipmentSearchIndex | null, normalizedQuery: string): boolean {
  if (!index || !normalizedQuery) return false
  return index.rows.some((row) => row.exactNormalized === normalizedQuery
    || row.setAlias?.normalized === normalizedQuery
    || row.classAlias?.normalized === normalizedQuery)
}

function escapeSearchTerm(term: string): string {
  return [...term]
    .map((character) => '\\.^$|?*+()[]{}'.includes(character) ? `\\${character}` : character)
    .join('')
}

export function parseItemSearchQuery(
  value: string,
  tagIndex: Map<string, Set<number>>,
  searchIndex: EquipmentSearchIndex | null = null,
): ParsedItemSearchQuery {
  const normalizedQuery = normalizeText(value)
  if (hasExactIndexedNameOrAlias(searchIndex, normalizedQuery)) {
    return { text: normalizedQuery, tags: [], itemIds: null }
  }

  let remaining = normalizedQuery
  const tags: string[] = []
  const matchedSets: Set<number>[] = []

  ;[...tagIndex.keys()]
    .sort((left, right) => right.length - left.length || left.localeCompare(right, 'fr'))
    .forEach((term) => {
      const expression = new RegExp(`(^| )${escapeSearchTerm(term)}(?= |$)`)
      if (!expression.test(remaining)) return
      remaining = remaining.replace(expression, ' ').replace(/\s+/g, ' ').trim()
      tags.push(term)
      const ids = tagIndex.get(term)
      if (ids) matchedSets.push(ids)
    })

  if (!matchedSets.length) return { text: remaining, tags, itemIds: null }
  const smallest = [...matchedSets].sort((left, right) => left.size - right.size)[0]
  const itemIds = new Set([...smallest].filter((id) => matchedSets.every((ids) => ids.has(id))))
  return { text: remaining, tags, itemIds }
}
