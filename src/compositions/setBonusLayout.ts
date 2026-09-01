/**
 * Packs the existing two set-bonus stacks using the rendered card heights.
 * The host owns measurement and resolves the CSS gap; no visual dimensions
 * or fallback estimates belong to this composition.
 */
export function packMeasuredSetBonusCards<T>(
  cards: readonly T[],
  getHeight: (card: T) => number,
  gap: number,
): [T[], T[]] {
  if (!Number.isFinite(gap) || gap < 0) {
    throw new RangeError('Set bonus stack gap must be a finite non-negative number.')
  }

  const measured = cards.map((card, index) => {
    const height = getHeight(card)
    if (!Number.isFinite(height) || height < 0) {
      throw new RangeError(`Set bonus card height at index ${index} must be a finite non-negative number.`)
    }
    return { card, height, index }
  })
  measured.sort((left, right) => right.height - left.height || left.index - right.index)

  const columns: [T[], T[]] = [[], []]
  const heights = [0, 0]
  for (const { card, height } of measured) {
    const target = heights[0] <= heights[1] ? 0 : 1
    const nextHeight = heights[target] + (columns[target].length ? gap : 0) + height
    if (!Number.isFinite(nextHeight)) {
      throw new RangeError('Measured set bonus stack height exceeds the finite numeric range.')
    }
    columns[target].push(card)
    heights[target] = nextHeight
  }
  return columns
}
