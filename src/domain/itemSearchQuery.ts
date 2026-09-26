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

export function parseItemSearchQuery(
  value: string,
  tagIndex: Map<string, Set<number>>,
  searchIndex: EquipmentSearchIndex | null = null,
): ParsedItemSearchQuery {
  const normalizedQuery = normalizeText(value)
  if (hasExactIndexedNameOrAlias(searchIndex, normalizedQuery)) {
    return { text: normalizedQuery, tags: [], itemIds: null }
  }

  const tags: string[] = []
  const matchedSets: Set<number>[] = []
  const freeTextSegments: string[] = []
  const seenTags = new Set<string>()

  // Commas are semantic boundaries, so split before normalizeText turns them
  // into ordinary spaces. A filter is recognized only for a whole segment.
  for (const rawSegment of value.split(',')) {
    const segment = normalizeText(rawSegment)
    if (!segment) continue

    const ids = tagIndex.get(segment)
    if (!ids) {
      freeTextSegments.push(segment)
      continue
    }
    if (seenTags.has(segment)) continue

    seenTags.add(segment)
    tags.push(segment)
    matchedSets.push(ids)
  }

  const text = normalizeText(freeTextSegments.join(' '))
  if (!matchedSets.length) return { text, tags, itemIds: null }
  const smallest = [...matchedSets].sort((left, right) => left.size - right.size)[0]
  const itemIds = new Set([...smallest].filter((id) => matchedSets.every((ids) => ids.has(id))))
  return { text, tags, itemIds }
}
