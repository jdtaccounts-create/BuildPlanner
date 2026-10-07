/** BuildPlanner geometry. Product lengths only; UI reference metrics are
 * resolved separately from the public package. Fixed bricks never absorb
 * residual space; materials are outside this allocator.
 */
export const GEOMETRY_REFERENCE_WIDTH = 1920

// SC2.2B: local Weapon Info cell, validated against all 769 Search weapons.
// Not a dense-stat-line numeric capacity; icon and value share this fixed box.
export const SEARCH_WEAPON_INFO_BLOCK_REFERENCE = 36

/** PIXEL_REMAINDER_DISTRIBUTION: balanced integer spaces, mirrored when possible.
 * An unavoidable odd pixel in an even group alternates side with `phase`.
 */
export function distributePixelRemainder(total: number, count: number, phase = 0): number[] {
  if (!Number.isInteger(total) || !Number.isInteger(count) || count < 1 || total < 0) throw new RangeError('Invalid integer space budget')
  const floor = Math.floor(total / count), remainder = total % count
  const spaces = Array<number>(count).fill(floor), half = Math.floor(count / 2)
  const pairs = Math.floor(remainder / 2)
  for (let i = 0; i < pairs; i++) {
    const index = Math.floor((i + .5) * half / pairs)
    spaces[index]!++; spaces[count - 1 - index]!++
  }
  if (remainder % 2) {
    if (count % 2) spaces[half]!++
    else {
      const available = spaces.slice(0, half).findIndex(value => value === floor)
      spaces[phase % 2 ? count - 1 - available : available]!++
    }
  }
  return spaces
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)
const tracks = (sizes: number[], gaps: number[]) => sizes.flatMap((size, i) => i ? [gaps[i - 1]!, size] : [size]).map(value => `${value}px`).join(' ')

/** A Replace destination row is a contiguous prefix of Search's projected
 * card tracks. Its supported compositions are intentionally finite: if the
 * domain changes from two ring slots or six Dofus slots, require a new review
 * instead of silently inventing another layout.
 */
export function deriveSearchCardRowGeometry(viewportWidth: number, count: number, itemMediaPrimaryReference: number) {
  if (count !== 2 && count !== 6) throw new RangeError(`Replace destination composition requires 2 or 6 Search card tracks; received ${count}`)
  const geometry = deriveBuildGeometry(viewportWidth, itemMediaPrimaryReference)
  const gaps = geometry.searchSpaces.slice(5, 5 + count - 1)
  const trackValues = Array.from({ length: count * 2 - 1 }, (_, index) => index % 2 ? gaps[(index - 1) / 2]! : geometry.card)
  return {
    count,
    cardWidth: geometry.card,
    gaps,
    rowWidth: count * geometry.card + sum(gaps),
    gridTemplateColumns: trackValues.map(value => `${value}px`).join(' '),
  }
}

export function deriveBuildGeometry(viewportWidth: number, itemMediaPrimaryReference: number) {
  if (!Number.isFinite(viewportWidth) || viewportWidth <= 0) throw new RangeError('Invalid viewport width')
  if (!Number.isFinite(itemMediaPrimaryReference) || itemMediaPrimaryReference <= 0) throw new RangeError('Invalid shared item media reference')
  // Below1920 is deliberately not a new responsive contract.
  const width = Math.max(GEOMETRY_REFERENCE_WIDTH, Math.round(viewportWidth))
  const scale = width / GEOMETRY_REFERENCE_WIDTH
  const q = (base: number) => Math.round(base * scale)
  const margin = q(12), side = q(416), gap = q(8)
  const center = width - 2 * margin - 2 * side - 2 * gap
  const slot = q(96), mini = q(40), bonus = q(200), exo = q(128), sideContent = q(400)
  const bonusSpaces = distributePixelRemainder(bonus - 4 * mini, 5)
  const centerSpaces = distributePixelRemainder(center - 2 * bonus - 6 * slot, 9)
  const sideInsets = distributePixelRemainder(side - sideContent, 2, width - GEOMETRY_REFERENCE_WIDTH)
  const exoGaps = distributePixelRemainder(sideContent - 3 * exo, 2, width - GEOMETRY_REFERENCE_WIDTH + 1)
  const card = q(192), quick = q(64), control = q(32), valueTrack = q(36), iconTrack = quick - valueTrack
  const searchWidth = width - 2 * margin
  const searchSpaces = distributePixelRemainder(searchWidth - 4 * quick - 8 * card, 13)
  const quickGaps = searchSpaces.slice(1, 4), cardGaps = searchSpaces.slice(5, 12)
  const quickModule = 4 * quick + sum(quickGaps), cardModule = 8 * card + sum(cardGaps)
  const centerGaps = centerSpaces.slice(1, 8)
  const variables: Record<string, string> = {}
  const px = (name: string, value: number) => { variables[`--bp-geo-${name}`] = `${value}px` }
  for (const [name, value] of Object.entries({
    width, margin, side, center, gap, slot, mini, bonus, exo, control,
    'search-card': card, 'filter-control': quick, 'filter-icon-track': iconTrack,
    'weapon-info-block': q(SEARCH_WEAPON_INFO_BLOCK_REFERENCE),
    'filter-value-track': valueTrack, 'filter-module': quickModule, 'card-module': cardModule,
    'center-inset-left': centerSpaces[0]!, 'center-inset-right': centerSpaces[8]!,
    'bonus-inset-left': bonusSpaces[0]!, 'bonus-inset-right': bonusSpaces[4]!,
    'side-inset-left': sideInsets[0]!, 'side-inset-right': sideInsets[1]!,
    'search-inset-left': searchSpaces[0]!, 'search-inset-right': searchSpaces[12]!,
    'search-module-gap': searchSpaces[4]!,
  })) px(name, value)
  // Quantized visual content metrics; these are not sinks for residual space.
  for (const base of [1,2,19,21,24,30,32,34,62,66,74,114,130,200]) px(`s${base}`, q(base))
  px('s48', q(itemMediaPrimaryReference))
  variables['--bp-geo-center-tracks'] = tracks([bonus, ...Array<number>(6).fill(slot), bonus], centerGaps)
  variables['--bp-geo-slot-tracks'] = tracks(Array<number>(6).fill(slot), centerGaps.slice(1, 6))
  variables['--bp-geo-bonus-tracks'] = tracks(Array<number>(4).fill(mini), bonusSpaces.slice(1, 4))
  variables['--bp-geo-exo-tracks'] = tracks(Array<number>(3).fill(exo), exoGaps)
  variables['--bp-geo-quick-tracks'] = tracks(Array<number>(4).fill(quick), quickGaps)
  variables['--bp-geo-card-tracks'] = tracks(Array<number>(8).fill(card), cardGaps)
  return {width, scale, margin, side, center, gap, slot, mini, bonus, exo, control, card, quick, iconTrack, valueTrack,
    centerSpaces, bonusSpaces, sideInsets, exoGaps, searchWidth, searchSpaces, quickModule, cardModule,
    // Physical portrait is inherited from the grid, never an independent input.
    portraitWidth: 4 * slot + sum(centerGaps.slice(2, 5)), portraitHeight: 5 * slot + 4 * gap,
    variables}
}
