import { distributePixelRemainder } from './buildGeometry'
import type { SearchRichChoice } from './searchRichChoice'

/** SC2 display slots only; the complete information model remains unchanged. */
export const SEARCH_COMPACT_INFO_KEYS = ['cost', 'range', 'critical', 'casts'] as const

export function searchCompactCritical(value: string): string | null {
  return /^(\d+%) \(\+-?\d+ Dommages\)$/.exec(value)?.[1] ?? null
}

export function searchCompactInformation(rows: SearchRichChoice['information']) {
  return SEARCH_COMPACT_INFO_KEYS.flatMap(id => {
    const row = rows.find(info => info.id === id)
    if (!row) return [] // No invented zero/unlimited value for a missing field.
    const compactCritical = id === 'critical' ? searchCompactCritical(row.value) : null
    // Search Weapon Info only; keep the complete model and accessible text.
    const value = id === 'cost' ? row.value.replace(/^(\d+) PA$/, '$1')
      : id === 'range' ? row.value.replace(/^(\d+) à (\d+)$/, '$1–$2')
      : compactCritical ?? row.value
    return [{
      ...row, value,
      accessibleText: `${row.label ? `${row.label} : ` : ''}${row.value}`,
      unrecognizedCritical: id === 'critical' && compactCritical === null,
    }]
  }).map((row, index) => ({ ...row, column: index + 1 }))
}

/** SC2.5 temporary compact signal. Evaluation belongs to the existing engine;
 * unknown criteria are not successes, and never invent a compact failure.
 * Deduplicate by the evaluator's business code, keeping first appearance. */
export function searchCompactConditions(choice: Pick<SearchRichChoice, 'conditionFailures'>) {
  const seen = new Set<string>()
  const failures = choice.conditionFailures.filter(failure => {
    if (seen.has(failure.code)) return false
    seen.add(failure.code)
    return true
  })
  if (!failures.length) return null
  return {
    failures,
    accessibleText: `Conditions non respectées : ${failures.map(failure => failure.label).join(', ')}`,
  }
}

/** SC2.2B fixed, projected cells for present fields only. Corpus/formatter/font
 * changes require a new capacity preflight, never automatic track growth.
 * Preserve Geometry's integer horizontal remainder policy. Vertical icon
 * geometry is owned by the canonical dense icon metric in CSS. */
export function searchCompactGrid(available: number, block: number, icon: number, gap: number, count: number) {
  const tracks = Array<number>(count).fill(block)
  const width = count * block + Math.max(0, count - 1) * gap
  return {
    tracks, width,
    leading: distributePixelRemainder(Math.max(0, Math.floor(available) - width), 2)[0]!,
    iconLeading: distributePixelRemainder(Math.max(0, block - icon), 2)[0]!,
    fits: width <= available,
  }
}
