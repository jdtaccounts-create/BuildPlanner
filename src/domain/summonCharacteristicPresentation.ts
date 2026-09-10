import { characteristicLabel } from './characteristicLabels'

/** Presentation adapter for the existing generated monster snapshot.
 * Category + icon identify the characteristic, never the displayed text.
 * Unknown snapshot rows keep their source label. No generated data is mutated. */
const ELEMENT_BY_ICON: Readonly<Record<string, string>> = {
  'resNeutre.png': 'neutral', 'resTerre.png': 'earth', 'resFeu.png': 'fire',
  'resEau.png': 'water', 'resAir.png': 'air',
}
const UTILITY_BY_ICON: Readonly<Record<string, string>> = {
  'fuite.png': 'tackleEvade', 'tacle.png': 'tackleBlock',
}
export function summonCharacteristicRow<T extends { label: string; value: number; iconFile: string }>(
  row: T, kind: 'utility' | 'flat' | 'percent',
): T & { key: string } {
  const element = ELEMENT_BY_ICON[row.iconFile]
  const keyword = kind === 'utility' ? UTILITY_BY_ICON[row.iconFile]
    : element ? `${element}${kind === 'flat' ? 'ElementReduction' : 'ElementResistPercent'}` : undefined
  return { ...row, key: keyword || `${kind}:${row.iconFile}`, label: keyword ? characteristicLabel(keyword, row.label) : row.label }
}

/** Resource asset names are stable IDs, not lowercased visible labels. */
export function summonResource(keyword: 'actionPoints' | 'movementPoints' | 'range', value: number) {
  const iconFile = { actionPoints: 'icon_pa.png', movementPoints: 'icon_pm.png', range: 'icon_po.png' }[keyword]
  return { key: keyword, label: characteristicLabel(keyword), value, iconFile }
}
