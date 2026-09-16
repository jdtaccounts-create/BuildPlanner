import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import ts from 'typescript'
import {
  CONDITION_GRID_MAX_COLUMNS,
  CONDITION_ISSUE_COLUMN_GAP,
  CONDITION_ISSUE_ICON_WIDTH,
  deriveConditionIssueColumns,
  deriveConditionIssueGridLayout,
  type ConditionIssueCardMeasure,
} from '../src/compositions/conditionIssueGrid'

const projectRoot = resolve(import.meta.dirname, '..')
const defaultMeasure: ConditionIssueCardMeasure = {
  nameWidth: 120,
  safeNameWidth: 72,
  typeWidth: 64,
  expressionWidth: 96,
  valueWidth: 24,
  conditionsWidth: 144,
}

function layout(measures: readonly ConditionIssueCardMeasure[], viewportWidth = 1920 - (2 * 24)) {
  return deriveConditionIssueGridLayout({
    itemCount: measures.length,
    viewportWidth,
    overlayInset: 9,
    cardBorderWidth: 1,
    cardGap: 8,
    cardPadding: 8,
    slotWidth: 116,
    measures,
  })
}

function measure(overrides: Partial<ConditionIssueCardMeasure> = {}): ConditionIssueCardMeasure {
  return { ...defaultMeasure, ...overrides }
}

test('Conditions retains the fixed physical geometry and the four-card maximum', () => {
  const result = layout([measure(), measure(), measure(), measure(), measure()])

  assert.equal(CONDITION_GRID_MAX_COLUMNS, 4)
  assert.equal(result.columns, 4)
  assert.equal(result.commonCardMax, 457)
  assert.deepEqual(result.rowWidths, [(4 * result.commonCardWidth) + (3 * 8), result.commonCardWidth])
  assert.equal(result.dialogWidth, 18 + result.rowWidths[0])
})

test('A: several similarly small current names retain their own identities within one common card width', () => {
  const result = layout([
    measure({ nameWidth: 76, safeNameWidth: 54, typeWidth: 64, conditionsWidth: 80 }),
    measure({ nameWidth: 80, safeNameWidth: 56, typeWidth: 64, conditionsWidth: 80 }),
    measure({ nameWidth: 84, safeNameWidth: 58, typeWidth: 64, conditionsWidth: 80 }),
  ])

  assert.equal(result.nameMedian, 80)
  assert.equal(result.identityTarget, 80)
  assert.deepEqual(result.cardLayouts.map(({ identityWidth }) => identityWidth), [76, 80, 80])
  assert.equal(new Set(result.cardLayouts.map(({ width }) => width)).size, 1)
})

test('B: a large outlier does not impose its max-content width beyond the current dynamic target', () => {
  const result = layout([
    measure({ nameWidth: 80, safeNameWidth: 52, conditionsWidth: 96 }),
    measure({ nameWidth: 84, safeNameWidth: 56, conditionsWidth: 96 }),
    measure({ nameWidth: 300, safeNameWidth: 92, conditionsWidth: 96 }),
  ])

  assert.equal(result.nameMedian, 84)
  assert.equal(result.identityTargetRaw, 92)
  assert.equal(result.identityTarget, 92)
  assert.equal(result.cardLayouts[2]?.identityWidth, 92)
})

test('C: the largest current safe name width prevents a fifth line', () => {
  const result = layout([
    measure({ nameWidth: 80, safeNameWidth: 52, conditionsWidth: 96 }),
    measure({ nameWidth: 100, safeNameWidth: 95, conditionsWidth: 96 }),
    measure({ nameWidth: 86, safeNameWidth: 54, conditionsWidth: 96 }),
  ])

  assert.equal(result.safeNameWidth, 95)
  assert.equal(result.identityTargetRaw, 95)
  assert.ok(result.identityTarget >= result.safeNameWidth)
})

test('D/E: current-name median uses the statistical even and odd definitions', () => {
  const even = layout([
    measure({ nameWidth: 80, safeNameWidth: 50 }),
    measure({ nameWidth: 120, safeNameWidth: 50 }),
  ])
  const odd = layout([
    measure({ nameWidth: 80, safeNameWidth: 50 }),
    measure({ nameWidth: 120, safeNameWidth: 50 }),
    measure({ nameWidth: 200, safeNameWidth: 50 }),
  ])

  assert.equal(even.nameMedian, 100)
  assert.equal(odd.nameMedian, 120)
})

test('F: a current category wider than the median controls the identity target', () => {
  const result = layout([
    measure({ nameWidth: 80, safeNameWidth: 50, typeWidth: 126, conditionsWidth: 96 }),
    measure({ nameWidth: 84, safeNameWidth: 50, typeWidth: 64, conditionsWidth: 96 }),
  ])

  assert.equal(result.typeMaxWidth, 126)
  assert.equal(result.identityTargetRaw, 126)
  assert.equal(result.identityTarget, 126)
})

test('G: a median candidate that fits uses the raw current target directly', () => {
  const result = layout([
    measure({ nameWidth: 180, safeNameWidth: 80, conditionsWidth: 80 }),
    measure({ nameWidth: 200, safeNameWidth: 80, conditionsWidth: 80 }),
    measure({ nameWidth: 220, safeNameWidth: 80, conditionsWidth: 80 }),
    measure({ nameWidth: 200, safeNameWidth: 80, conditionsWidth: 80 }),
  ])

  assert.equal(result.identityTargetRaw, 200)
  assert.equal(result.identityTarget, 200)
  assert.ok(result.commonCardWidth <= 457)
  assert.equal(result.hasGeometryContradiction, false)
})

test('H: a candidate above the four-card cap is reduced only to the greatest safe fitting target', () => {
  const result = layout([
    measure({ nameWidth: 200, safeNameWidth: 80, conditionsWidth: 200 }),
    measure({ nameWidth: 200, safeNameWidth: 80, conditionsWidth: 200 }),
    measure({ nameWidth: 200, safeNameWidth: 80, conditionsWidth: 200 }),
    measure({ nameWidth: 200, safeNameWidth: 80, conditionsWidth: 200 }),
  ])

  assert.equal(result.identityTargetRaw, 200)
  assert.equal(result.identityTarget, 107, 'smaller canonical insets free 15px of identity capacity')
  assert.equal(result.commonCardWidth, 457)
  assert.equal(result.hasGeometryContradiction, false)
})

test('I: an impossible four-card composition is detected without a silent fallback', () => {
  const result = layout([
    measure({ nameWidth: 300, safeNameWidth: 300, typeWidth: 80, conditionsWidth: 161 }),
    measure({ nameWidth: 300, safeNameWidth: 300, typeWidth: 80, conditionsWidth: 161 }),
  ])

  assert.equal(result.identityTarget, 300)
  assert.equal(result.commonCardWidth, 611)
  assert.equal(result.hasGeometryContradiction, true)
  assert.equal(result.columns, 2)
})

test('J: cards share their current common width and place all equalisation only in the identity-to-conditions spacer', () => {
  const result = layout([
    measure({ nameWidth: 80, safeNameWidth: 52, typeWidth: 64, conditionsWidth: 80 }),
    measure({ nameWidth: 120, safeNameWidth: 60, typeWidth: 64, conditionsWidth: 144 }),
  ])
  const [shortCard, longCard] = result.cardLayouts

  assert.equal(result.commonCardWidth, longCard?.naturalWidth)
  assert.equal(shortCard?.width, longCard?.width)
  assert.equal(shortCard?.residualSpace, result.commonCardWidth - (shortCard?.naturalWidth ?? 0))
  assert.equal(shortCard?.identityToConditionsSpace, 8 + (shortCard?.residualSpace ?? 0))
  assert.equal(longCard?.residualSpace, 0)
  assert.equal(longCard?.identityToConditionsSpace, 8)
})

test('K: the current failing value uses canonical Danger while the expression remains neutral', () => {
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')

  assert.match(styles, /\.condition-issues-card__condition \{[\s\S]*?color: var\(--dc-text\);/)
  assert.match(styles, /\.condition-issues-card__condition small \{[\s\S]*?color: var\(--dc-danger\);/)
  assert.match(app, /<small>\(\{\{ formatEffectNumber\(issue\.actual\) \}\}\)<\/small>/)
})

test('Conditions uses current runtime measurements, a dedicated spacer track, and no global identity cap', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const grid = styles.match(/\.condition-issues-grid \{[\s\S]*?\n\}/)?.[0] ?? ''
  const card = styles.match(/\.condition-issues-card \{[\s\S]*?\n\}/)?.[0] ?? ''

  assert.match(grid, /display: flex;/)
  assert.match(grid, /flex-wrap: wrap;/)
  assert.match(grid, /justify-content: center;/)
  assert.match(grid, /gap: var\(--dc-space-content\);/)
  assert.match(card, /grid-template-columns: 116px var\(--dc-space-content\) max-content var\(--condition-card-spacer-width\) var\(--condition-block-width, max-content\);/)
  for (const token of ['--dc-liquid-edge-reserve', '--dc-liquid-structural-inset', '--dc-material-border-width', '--dc-space-content', '--dc-space-panel']) {
    assert.ok(app.includes(`readUiReferencePixels('${token}')`), token)
  }
  assert.doesNotMatch(app, /overlayInset: 15|cardPadding: 14|'800 14px Roboto'|'700 12px Roboto'/)
  assert.match(card, /width: var\(--condition-card-width\);/)
  assert.match(styles, /\.condition-issues-card__identity \{[\s\S]*?max-inline-size: var\(--condition-identity-target\);/)
  assert.match(styles, /\.condition-issues-card__identity strong \{\s*color: var\(--dc-text\);[\s\S]*?overflow-wrap: normal;[\s\S]*?word-break: normal;\s*\}/)
  assert.match(styles, /\.condition-issues-card__conditions \{[\s\S]*?grid-column: 5;[\s\S]*?justify-self: end;/)
  assert.match(styles, /grid-template-columns: 16px var\(--condition-expression-width, max-content\) var\(--condition-value-width, max-content\);[\s\S]*?column-gap: 4px;[\s\S]*?row-gap: 4px;/)
  assert.match(app, /function measureConditionSafeNameWidth/)
  assert.match(app, /conditionIssuesForDialog\.value\.map\(conditionIssueCardMeasure\)/)
  assert.match(app, /safeNameWidth: measureConditionSafeNameWidth/)
  assert.match(app, /condition-card-spacer-width/)
  assert.match(app, /condition-identity-target/)
  assert.doesNotMatch(app, /CONDITION_ISSUE_IDENTITY_MAX_WIDTH/)
  assert.match(app, /slotWidth: 116/)
  assert.match(app, /conditionIssueViewportWidth\.value - \(2 \* CONDITION_ISSUE_DIALOG_HOST_INLINE_PADDING\)/)
})

test('Conditions gives every expression and current value of one item a true shared column', () => {
  const columns = deriveConditionIssueColumns([112.25, 38.5, 59.75, 71.1], [26.2, 11.6, 18.4, 34.01])

  assert.equal(columns.expressionWidth, 113)
  assert.equal(columns.valueWidth, 35)
  assert.equal(columns.width, 16 + 4 + 113 + 4 + 35)
  const longestExpressionRight = CONDITION_ISSUE_ICON_WIDTH + CONDITION_ISSUE_COLUMN_GAP + columns.expressionWidth
  const valueColumnLeft = longestExpressionRight + CONDITION_ISSUE_COLUMN_GAP
  assert.equal(valueColumnLeft - longestExpressionRight, CONDITION_ISSUE_COLUMN_GAP)
})

// Exercise the modal's actual projection and measurement, without replacing its evaluator.
function dialogProjectionHarness() {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const source = app.slice(app.indexOf('function conditionIssueExclusiveSetName('), app.indexOf('const conditionIssueMeasures ='))
  const data: { value: { itemSets: Record<number, { name: string }> } | null } = {
    value: { itemSets: { 505: { name: 'Panoplie Ankarton' }, 777: { name: 'Panoplie Témoin' }, 778: { name: 'Autre ensemble' } } },
  }
  const measured: string[] = []
  const deps = {
    data, document: { documentElement: {} },
    getComputedStyle: () => ({ getPropertyValue: () => '700 12px Roboto' }),
    measureConditionText: (text: string) => { measured.push(text); return text.length },
    measureConditionSafeNameWidth: () => 0, deriveConditionIssueColumns,
    formatEffectNumber: (value: number) => String(value),
  }
  const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
  const api = new Function(...Object.keys(deps), `${compiled}; return { conditionIssueExclusiveSetName, conditionIssueCardMeasure };`)(...Object.values(deps))
  return { api, data, measured, app }
}

test('OS modal resolves the catalogue name generically without changing its condition issue', () => {
  const { api, data } = dialogProjectionHarness()
  const issue = Object.freeze({ code: 'OS', label: 'Panoplie exclusive', operator: '=', expected: 505, actual: -1 })
  assert.equal(api.conditionIssueExclusiveSetName(issue), 'Ankarton')
  assert.equal(api.conditionIssueExclusiveSetName({ ...issue, expected: 777 }), 'Témoin')
  assert.equal(api.conditionIssueExclusiveSetName({ ...issue, expected: 778 }), 'Autre ensemble')
  data.value!.itemSets[505]!.name = 'Panoplie Renommée'
  assert.equal(api.conditionIssueExclusiveSetName(issue), 'Renommée', 'use current data, not a hardcoded name')
  assert.equal(issue.expected, 505)
  assert.equal(issue.actual, -1)
})

test('OS modal has a non-technical fallback and preserves exact token/operator boundaries', () => {
  const { api, data } = dialogProjectionHarness()
  const issue = { code: 'OS', operator: '=', expected: 999, actual: -1 }
  assert.equal(api.conditionIssueExclusiveSetName(issue), 'Nom indisponible')
  data.value = null
  assert.equal(api.conditionIssueExclusiveSetName(issue), 'Nom indisponible')
  for (const code of ['Os', 'os', 'Pk', 'PG', 'PS', 'PO', 'CW', 'PN', 'Pm']) {
    assert.equal(api.conditionIssueExclusiveSetName({ ...issue, code }), null, code)
  }
  assert.equal(api.conditionIssueExclusiveSetName({ ...issue, operator: '<' }), null)
})

test('OS modal measures its visible named expression only, with no internal actual-value column', () => {
  const { api, measured, app } = dialogProjectionHarness()
  const result = api.conditionIssueCardMeasure({ item: { name: 'Témoin', type_name: 'Amulette' }, issues: [
    { code: 'OS', label: 'Panoplie exclusive', operator: '=', expected: 505, actual: -1 },
  ] })
  assert.deepEqual(measured, ['Témoin', 'Amulette', 'Panoplie exclusive : Ankarton'])
  assert.equal(result.valueWidth, 0)
  assert.equal(result.expressionWidth, 'Panoplie exclusive : Ankarton'.length)
  assert.match(app, /<span v-if="conditionIssueExclusiveSetName\(issue\) !== null" class="condition-expression"><span>\{\{ issue\.label \}\} :<\/span> <strong>\{\{ conditionIssueExclusiveSetName\(issue\) \}\}<\/strong><\/span>\s*<template v-else>/)
})

test('Pk, PG/PS and other modal comparisons keep their exact expression and actual value', () => {
  const { api, measured, app } = dialogProjectionHarness()
  const issues = [
    { code: 'Pk', label: 'Bonus de panoplie', operator: '<', expected: 3, actual: 3 },
    { code: 'PG', label: 'Classe', operator: '=', expected: 8, actual: 1 },
    { code: 'PS', label: 'Sexe', operator: '=', expected: 1, actual: 0 },
    { code: 'CW', label: 'Sagesse', operator: '>', expected: 100, actual: 0 },
  ]
  api.conditionIssueCardMeasure({ item: { name: 'Témoin', type_name: 'Trophée' }, issues })
  assert.deepEqual(measured, ['Témoin', 'Trophée', 'Bonus de panoplie < 3', 'Classe = 8', 'Sexe = 1', 'Sagesse > 100', '(3)', '(1)', '(0)', '(0)'])
  assert.match(app, /<template v-else>\s*<span class="condition-expression"><span>\{\{ issue\.label \}\} \{\{ issue\.operator \}\}<\/span> <strong>\{\{ formatEffectNumber\(issue\.expected\) \}\}<\/strong><\/span>\s*<small>\(\{\{ formatEffectNumber\(issue\.actual\) \}\}\)<\/small>/)
})
