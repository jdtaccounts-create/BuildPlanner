export const CONDITION_GRID_MAX_COLUMNS = 4
export const CONDITION_ISSUE_ICON_WIDTH = 16
/** Géométrie locale validée entre l'icône, l'expression et la valeur. */
export const CONDITION_ISSUE_COLUMN_GAP = 4

export interface ConditionIssueColumns {
  expressionWidth: number
  valueWidth: number
  width: number
}

/**
 * Chaque relevé d'un item partage des pistes réelles, entières, pour son
 * expression et sa valeur actuelle.
 */
export function deriveConditionIssueColumns(
  expressionWidths: readonly number[],
  valueWidths: readonly number[],
): ConditionIssueColumns {
  const expressionWidth = Math.max(0, ...expressionWidths.map(Math.ceil))
  const valueWidth = Math.max(0, ...valueWidths.map(Math.ceil))
  return {
    expressionWidth,
    valueWidth,
    width: CONDITION_ISSUE_ICON_WIDTH
      + CONDITION_ISSUE_COLUMN_GAP
      + expressionWidth
      + CONDITION_ISSUE_COLUMN_GAP
      + valueWidth,
  }
}

export interface ConditionIssueCardMeasure {
  /** Largeur du type métier dans la typographie Contenu UI. */
  typeWidth: number
  /** Largeur max-content du nom dans la typographie Label UI. */
  nameWidth: number
  /** Plus petite largeur entière qui garde ce nom sur quatre lignes au plus. */
  safeNameWidth: number
  /** Colonne commune des expressions de condition pour un item. */
  expressionWidth: number
  /** Colonne commune des valeurs actuelles pour un item. */
  valueWidth: number
  /** Largeur du relevé Conditions, chrome et gaps compris. */
  conditionsWidth: number
}

export interface ConditionIssueGridLayout {
  /** Nombre de cartes réellement présentes dans une rangée, plafonné à quatre. */
  columns: number
  dialogWidth: number
  /** Médiane runtime des noms réellement rendus, arrondie au pixel CSS supérieur. */
  nameMedian: number
  /** Minimum runtime qui évite une cinquième ligne pour tout nom courant. */
  safeNameWidth: number
  /** Largeur maximale des types réellement rendus. */
  typeMaxWidth: number
  /** Candidat avant contrainte des quatre cartes. */
  identityTargetRaw: number
  /** Cap d'identité résolu pour la collection actuellement rendue. */
  identityTarget: number
  /** Largeur commune à toutes les cartes de la collection courante. */
  commonCardWidth: number
  /** Maximum compatible avec quatre cartes dans la grille canonique. */
  commonCardMax: number
  /** Aucun compromis silencieux n'est appliqué quand cette contradiction apparaît. */
  hasGeometryContradiction: boolean
  cardLayouts: readonly ConditionIssueCardLayout[]
  rowWidths: readonly number[]
}

export interface ConditionIssueCardLayout {
  identityWidth: number
  conditionsWidth: number
  /** Largeur intrinsèque avant égalisation de la rangée courante. */
  naturalWidth: number
  /** Largeur commune de toutes les cartes actuellement rendues. */
  width: number
  /** Égalisation placée uniquement entre identité et Conditions. */
  residualSpace: number
  /** Gap canonique de 8 px + espace d'égalisation. */
  identityToConditionsSpace: number
}

export interface ConditionIssueGridOptions {
  itemCount: number
  viewportWidth: number
  overlayInset: number
  cardBorderWidth: number
  cardGap: number
  cardPadding: number
  slotWidth: number
  measures: readonly ConditionIssueCardMeasure[]
}

function median(values: readonly number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 === 1
    ? sorted[middle]
    : (sorted[middle - 1] + sorted[middle]) / 2
}

function normaliseMeasure(measure: ConditionIssueCardMeasure | undefined): ConditionIssueCardMeasure {
  return measure ?? {
    nameWidth: 0,
    safeNameWidth: 0,
    typeWidth: 0,
    expressionWidth: 0,
    valueWidth: 0,
    conditionsWidth: 0,
  }
}

/**
 * Calcule exclusivement depuis la collection Conditions actuellement rendue.
 * Le cap n'est pas un token global : il est dérivé à chaque changement du
 * corpus, puis borné uniquement par la contrainte physique de quatre cartes.
 */
export function deriveConditionIssueGridLayout(options: ConditionIssueGridOptions): ConditionIssueGridLayout {
  const availableRowWidth = Math.max(0, Math.floor(options.viewportWidth - (2 * options.overlayInset)))
  const fixedCardChrome = (2 * options.cardBorderWidth)
    + (2 * options.cardPadding)
    + options.slotWidth
    + (2 * options.cardGap)
  const commonCardMax = Math.floor(
    (availableRowWidth - ((CONDITION_GRID_MAX_COLUMNS - 1) * options.cardGap))
    / CONDITION_GRID_MAX_COLUMNS,
  )
  const measures = Array.from({ length: options.itemCount }, (_, index) => normaliseMeasure(options.measures[index]))
  const nameMedian = Math.ceil(median(measures.map(({ nameWidth }) => nameWidth)))
  const safeNameWidth = Math.max(0, ...measures.map(({ safeNameWidth }) => Math.ceil(safeNameWidth)))
  const typeMaxWidth = Math.max(0, ...measures.map(({ typeWidth }) => Math.ceil(typeWidth)))
  const identityMinimum = Math.max(safeNameWidth, typeMaxWidth)
  const identityTargetRaw = Math.max(nameMedian, identityMinimum)

  const deriveCards = (identityTarget: number): Omit<ConditionIssueCardLayout, 'width' | 'residualSpace' | 'identityToConditionsSpace'>[] => (
    measures.map((measure) => {
      const identityWidth = Math.max(
        Math.min(Math.ceil(measure.nameWidth), identityTarget),
        Math.ceil(measure.typeWidth),
      )
      const conditionsWidth = Math.ceil(measure.conditionsWidth)
      return {
        identityWidth,
        conditionsWidth,
        naturalWidth: fixedCardChrome + identityWidth + conditionsWidth,
      }
    })
  )

  let identityTarget = identityTargetRaw
  let cards = deriveCards(identityTarget)
  let commonCardWidth = Math.max(0, ...cards.map(({ naturalWidth }) => naturalWidth))

  // Le cap décroît seulement jusqu'au minimum sûr ; aucune cinquième ligne ou
  // type cassé n'est accepté pour préserver artificiellement quatre colonnes.
  while (commonCardWidth > commonCardMax && identityTarget > identityMinimum) {
    identityTarget -= 1
    cards = deriveCards(identityTarget)
    commonCardWidth = Math.max(0, ...cards.map(({ naturalWidth }) => naturalWidth))
  }

  const hasGeometryContradiction = commonCardWidth > commonCardMax
  const cardLayouts = cards.map((card): ConditionIssueCardLayout => {
    const residualSpace = commonCardWidth - card.naturalWidth
    return {
      ...card,
      width: commonCardWidth,
      residualSpace,
      identityToConditionsSpace: options.cardGap + residualSpace,
    }
  })

  const columns = Math.min(options.itemCount, CONDITION_GRID_MAX_COLUMNS)
  const rowWidths: number[] = []
  for (let start = 0; start < options.itemCount; start += CONDITION_GRID_MAX_COLUMNS) {
    const cardsInRow = Math.min(CONDITION_GRID_MAX_COLUMNS, options.itemCount - start)
    rowWidths.push((cardsInRow * commonCardWidth) + ((cardsInRow - 1) * options.cardGap))
  }
  const widestRow = Math.max(0, ...rowWidths)
  const dialogWidth = Math.min(options.viewportWidth, (2 * options.overlayInset) + widestRow)

  return {
    columns,
    dialogWidth,
    nameMedian,
    safeNameWidth,
    typeMaxWidth,
    identityTargetRaw,
    identityTarget,
    commonCardWidth,
    commonCardMax,
    hasGeometryContradiction,
    cardLayouts,
    rowWidths,
  }
}
