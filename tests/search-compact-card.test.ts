import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { SEARCH_COMPACT_HIDDEN_CONDITION_CODES, searchCompactConditions, searchCompactCritical, searchCompactGrid, searchCompactInformation } from '../src/compositions/searchCompactCard'
import type { SearchRichChoice } from '../src/compositions/searchRichChoice'
import { UI_FOUNDATION_BY_ID } from '@dofus-companion/ui/catalog'
import { DC_GEOMETRY_METRIC_PROPERTIES } from '@dofus-companion/ui'
import { deriveBuildGeometry, SEARCH_WEAPON_INFO_BLOCK_REFERENCE } from '../src/compositions/buildGeometry'
import { sharedItemMediaPrimaryReference } from './helpers/buildGeometryFixture'
import ts from 'typescript'
import { ALLOCATABLE_CHARACTERISTICS, BUILD_SLOTS, buildStats, createEmptyBuildState, createEquipmentSearchIndex, equippedItems, equippedSetBonusCount, resolveEquipmentSlot } from '../src/domain/build'
import { cloneBuildState } from '../src/domain/library'
import { characteristicLabel } from '../src/domain/characteristicLabels'
import type { CatalogData, CatalogItem, Characteristic } from '../src/domain/types'

const card = readFileSync(new URL('../src/components/SearchRichItemCard.vue', import.meta.url), 'utf8')
const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
const failure = (code = 'CS', label = 'Force'): SearchRichChoice['conditionFailures'][number] => ({
  code, label, icon: `${code}.png`,
})

// Exercise the actual App evaluator and preview, not a second test evaluator.
// Isolated in-memory catalogue; no user build, storage, network or app writes.
function conditionHarness() {
  const candidate: CatalogItem = {
    id: 1, name: 'Self-satisfying witness', raw_type: 'Amulette', type_id: 1,
    type_name: 'Amulette', item_type_category_id: 0, slot_positions: [0], image_path: '',
    criterions: 'CV>=600', effects: [{ from: 100, to: 100, characteristic: 11, category: 0, elementId: -1, effectId: 125 }],
  }
  const state = createEmptyBuildState()
  state.characteristicAllocation = { vitality: 500 }
  const characteristics = [
    { id: 11, keyword: 'vitality', name: 'Vitalité' }, { id: 10, keyword: 'strength', name: 'Force' },
    { id: 13, keyword: 'agility', name: 'Agilité' }, { id: 12, keyword: 'wisdom', name: 'Sagesse' },
  ].map((c, order): Characteristic => ({ ...c, asset: '', icon_file: null, icon_path: null, visible: true, order, category_id: 2, upgradable: true }))
  const data: CatalogData = { items: { 1: candidate }, recipes: {}, itemSets: {}, metadata: {} }
  const deps = {
    CHARACTER_CLASSES: new Function(ts.transpileModule(app.slice(app.indexOf('const CHARACTER_CLASSES ='), app.indexOf('const GENDERS =')), { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText + ';return CHARACTER_CLASSES')(),
    build: { value: state }, data: { value: data }, characteristics: { value: characteristics },
    characteristicByKeyword: { value: new Map(characteristics.map(c => [c.keyword, c])) },
    activeSlotKey: { value: null as string | null }, ALLOCATABLE_CHARACTERISTICS, buildStats, cloneBuildState, equippedItems, equippedSetBonusCount,
    resolveEquipmentSlot, characteristicLabel, STAT_ICON_FILES: { vitality: 'pv.png', strength: 'force.png', agility: 'agilite.png', wisdom: 'sagesse.png' },
    formatEffectNumber: (n: number) => String(n),
  }
  const source = app.slice(app.indexOf('function itemConditions('), app.indexOf('function itemPreviewConditionRows('))
  const compiled = ts.transpileModule(source, { compilerOptions: { target: ts.ScriptTarget.ES2022 } }).outputText
  const api = new Function(...Object.keys(deps), `${compiled}; return { CONDITION_STATUSES, conditionIconFile, evaluateCriterionExpression, itemPreviewConditionContext, createConditionEvaluationContext, conditionActualValue, itemConditions, itemConditionRows, itemConditionIssues, itemConditionEvaluation, conditionPreviewClass, splitCriterionExpression };`)(...Object.values(deps))
  return { api, candidate, state, data, activeSlotKey: deps.activeSlotKey }
}

test('SC2.5 actual evaluator omits success/unknown/fulfilled OR and retains known failures in mixed AND', () => {
  const { api, state } = conditionHarness()
  state.characteristicAllocation.strength = 110
  const codes = (expression: string) => api.evaluateCriterionExpression(expression).issues.map((x: { code: string }) => x.code)
  for (const expression of ['', 'CS>=100', 'CS>=100|CA>=100', 'PZ=1&(Qa=2035)', 'BI=1', 'OS=505', 'CA>=100|PZ=1']) {
    assert.deepEqual(codes(expression), [], expression)
  }
  assert.deepEqual(codes('CA>=100'), ['CA'])
  assert.deepEqual(codes('CA>=100&CW>=50'), ['CA', 'CW'])
  assert.deepEqual(codes('CW>=50&Ps=1'), ['CW'])
  assert.deepEqual(codes('CS>300&CS<50'), ['CS', 'CS'], 'keep complete domain issues; only compact icons deduplicate')
})

test('compact omits only the exact human-approved non-build codes, including calendar display opt-in', () => {
  const hidden = ['Qa', 'Qf', 'Qo', 'Pa', 'Ps', 'PJ', 'PK', 'SG', 'Sd', 'BI', 'Sc', 'PX', 'PN']
  assert.deepEqual(SEARCH_COMPACT_HIDDEN_CONDITION_CODES, hidden)
  for (const code of hidden) {
    const choice = { conditionFailures: [failure(code, `Raw ${code}`)] }
    const before = structuredClone(choice)
    assert.equal(searchCompactConditions(choice), null, code)
    assert.deepEqual(choice, before, 'full projection remains available to other consumers')
    const mixed = searchCompactConditions({ conditionFailures: [...choice.conditionFailures, failure(), failure()] })!
    assert.deepEqual(mixed.failures, [failure()])
    assert.equal(mixed.accessibleText, 'Conditions non respectées : Force')
  }
  for (const code of ['PG', 'PS', 'Pk', 'PO', 'OS', 'Pm', 'Pn', 'pn', 'ZZ', 'qa', 'SC', 'sd', 'sg', 'CW']) {
    assert.deepEqual(searchCompactConditions({ conditionFailures: [failure(code)] })!.failures, [failure(code)], `no generic unknown or case-folding filter: ${code}`)
  }
})

test('non-build hiding preserves raw expressions and the existing tri-state AND/OR engine', () => {
  const h = conditionHarness()
  for (const raw of ['Qa=1', 'Qf=2', 'Qo>3', 'Pa>20', 'Ps=1', 'PJ=1', 'PK>100', 'SG=03', 'Sd<9', 'BI=1', 'Sc=14', 'PX=A', 'PN~Silaisie']) {
    h.candidate.criterions = raw
    assert.equal(h.api.itemConditions(h.candidate), raw)
    assert.deepEqual(h.api.evaluateCriterionExpression(raw), { valid: null, issues: [] })
    assert.equal(searchCompactConditions({ conditionFailures: h.api.evaluateCriterionExpression(raw).issues }), null)
    assert.equal(h.api.evaluateCriterionExpression(`CS=0&(${raw})`).valid, null)
    assert.equal(h.api.evaluateCriterionExpression(`CS=0|(${raw})`).valid, true)
    assert.equal(h.api.evaluateCriterionExpression(`CS>100|(${raw})`).valid, null)
    const mixed = h.api.evaluateCriterionExpression(`CS>100&(${raw})`)
    assert.equal(mixed.valid, false)
    assert.deepEqual(searchCompactConditions({ conditionFailures: mixed.issues })!.failures.map((f: { code: string }) => f.code), ['CS'])
  }
  h.candidate.criterions = '(Sc=994&SG=03&Sd<9)|PX=A'
  assert.equal(h.api.itemConditions(h.candidate), '(Sc=994&SG=03&Sd<9)|PX=A')
  assert.equal(h.api.evaluateCriterionExpression(h.candidate.criterions).valid, null)
})

test('PN omission keeps the five offered IDs and complete raw criteria, without turning unknown into success', () => {
  const h = conditionHarness()
  // Exact raw expressions from the audited catalogue 61169e5d...c1f21.
  const witnesses = [
    [2154, 'PN~Silaisie&BI=1'], [2155, 'PN~Silaisie&BI=1'],
    [2156, 'PN~Silaisie&BI=1'], [6713, 'PN~Lordsoth'],
    [8575, 'PN~xxramboplxx&BI=1'],
  ] as const
  for (const [id, raw] of witnesses) {
    const item = { ...h.candidate, id, criterions: raw }
    h.data.items[id] = item
    const before = structuredClone(item)
    assert.equal(h.api.itemConditions(item), raw)
    assert.deepEqual(h.api.splitCriterionExpression(raw, '&'), raw.split('&'), 'PN and BI remain in the expression tree')
    const evaluation = h.api.evaluateCriterionExpression(raw, h.api.itemPreviewConditionContext(item))
    assert.deepEqual(evaluation, { valid: null, issues: [] })
    assert.equal(searchCompactConditions({ conditionFailures: evaluation.issues }), null)
    assert.deepEqual(item, before)
  }
  const offered = new Set(createEquipmentSearchIndex(h.data.items, h.data.itemSets).rows.map(row => row.item.id))
  for (const [id] of witnesses) assert(offered.has(id), `PN is not an offer exclusion: ${id}`)
})

test('PN cannot produce compact text or aria even as a failure; unrelated failures remain intact', () => {
  const pn = failure('PN', 'Nom du personnage : Silaisie')
  const onlyPn = { conditionFailures: [pn] }
  const before = structuredClone(onlyPn)
  assert.equal(searchCompactConditions(onlyPn), null, 'no Conditions section or separator for PN only')
  assert.deepEqual(onlyPn, before, 'other consumers keep the full input')
  const others = [failure('PG', 'Classe'), failure('PS', 'Sexe'), failure('Pk', 'Bonus de panoplie'),
    failure('PO', 'Objet équipé'), failure('OS', 'OS inchangé'), failure('Pm', 'Pm inchangé')]
  const mixed = searchCompactConditions({ conditionFailures: [pn, ...others] })!
  assert.deepEqual(mixed.failures, others)
  assert.equal(mixed.accessibleText, 'Conditions non respectées : Classe, Sexe, Bonus de panoplie, Objet équipé, OS inchangé, Pm inchangé')
})

const ANKARTON_WITNESSES = [
  [27265, 'amulet', 'La Broche Céleste Ankarton'], [27266, 'belt', 'Ceinture du Meulou Ankarton'],
  [27267, 'cloak', 'Cape Fulgurante Ankarton'], [27268, 'weapon', 'Goultard Ankarton'],
  [27278, 'boots', 'Geta Ankarton'], [27280, 'shield', 'Bouclier de Bowisse Ankarton'],
  [27282, 'hat', 'Coiffe du Bouftou Ankarton'], [27284, 'ring1', 'Gelano Ankarton'],
] as const

function onlySetHarness() {
  const h = conditionHarness()
  for (const [id, slot, name] of ANKARTON_WITNESSES) {
    h.data.items[id] = { ...h.candidate, id, name, level: 1, item_set_id: 505, effects: [],
      criterions: 'OS=505', slot_positions: BUILD_SLOTS.find(s => s.key === slot)!.positions }
  }
  return h
}

test('OS reproduces the nine audited cases A–I on the actual resulting-build evaluator', () => {
  const cases: [string, string | null, number | null, boolean][] = [
    ['A: one Ankarton', null, null, true], ['B: two Ankarton', 'belt', 505, true],
    ['C: foreign hat', 'hat', 42, false], ['D: foreign weapon', 'weapon', 42, false],
    ['E: Dofus', 'dofus1', -1, true], ['F: trophy', 'dofus2', -1, true],
    ['G: familiar', 'pet', -1, true], ['H: mount/mountpet', 'pet', 42, true],
    ['I: foreign shield', 'shield', -1, false],
  ]
  for (const [name, slot, setId, expected] of cases) {
    const h = onlySetHarness(), candidate = h.data.items[27265]!
    if (slot) {
      h.data.items[2] = { ...h.candidate, id: 2, item_set_id: setId, effects: [], criterions: '' }
      h.state.slots[slot] = 2
    }
    const before = structuredClone(h.state)
    const result = h.api.evaluateCriterionExpression(candidate.criterions, h.api.itemPreviewConditionContext(candidate))
    assert.equal(result.valid, expected, name)
    const compact = searchCompactConditions({ id: candidate.id, conditionFailures: result.issues.map((i: { code: string; label: string; iconFile: string }) => ({ code: i.code, label: i.label, icon: i.iconFile })) })
    if (expected) assert.equal(compact, null)
    else {
      assert.equal(compact!.accessibleText, 'Conditions non respectées : Panoplie exclusive')
      assert.deepEqual(compact!.failures, [{ code: 'OS', label: 'Panoplie exclusive', icon: '' }])
    }
    assert.deepEqual(h.state, before, 'preview is never a write to the live build')
  }
})

test('OS controls exactly nine slots, both rings, empty slots and absence of a set; no minimum piece count', () => {
  const h = onlySetHarness()
  assert.equal(h.api.evaluateCriterionExpression('OS=505').valid, true, 'empty equipment is valid')
  const controlled = ['weapon', 'hat', 'cloak', 'amulet', 'ring1', 'ring2', 'belt', 'boots', 'shield']
  for (const slot of BUILD_SLOTS) {
    for (const setId of [undefined, null, -1, 0, 42, 505]) {
      for (const key of Object.keys(h.state.slots)) h.state.slots[key] = null
      h.data.items[2] = { ...h.candidate, id: 2, item_set_id: setId, effects: [] }
      h.state.slots[slot.key] = 2
      assert.equal(h.api.evaluateCriterionExpression('OS=505').valid, !controlled.includes(slot.key) || setId === 505, `${slot.key}/${setId}`)
    }
  }
})

test('all eight Ankarton remain offered; OS is generic by set ID, not a whitelist of items or set 505', () => {
  const h = onlySetHarness()
  const offered = new Set(createEquipmentSearchIndex(h.data.items, h.data.itemSets).rows.map(r => r.item.id))
  for (const [id] of ANKARTON_WITNESSES) {
    const item = h.data.items[id]!, before = structuredClone(item)
    assert(offered.has(id))
    assert.equal(h.api.itemConditionEvaluation(item, h.api.itemPreviewConditionContext(item)).criteria.valid, true)
    h.data.items[2] = { ...h.candidate, id: 2, effects: [], item_set_id: 42 }
    h.state.slots[id === 27265 ? 'hat' : 'amulet'] = 2
    assert.equal(h.api.itemConditionEvaluation(item, h.api.itemPreviewConditionContext(item)).criteria.valid, false)
    for (const key of Object.keys(h.state.slots)) h.state.slots[key] = null
    assert.deepEqual(item, before)
  }
  h.data.items[2] = { ...h.candidate, id: 2, effects: [], item_set_id: 777 }
  h.state.slots.weapon = 2
  assert.equal(h.api.evaluateCriterionExpression('OS=777').valid, true)
  assert.equal(h.api.evaluateCriterionExpression('OS=505').valid, false)
})

test('OS uses the post-replacement state in global and slot Search, including both rings', () => {
  for (const [id, slot] of ANKARTON_WITNESSES) {
    for (const active of [null, slot]) {
      const h = onlySetHarness(), item = h.data.items[id]!
      h.data.items[2] = { ...item, id: 2, item_set_id: -1, criterions: '' }
      h.state.slots[slot] = 2
      h.activeSlotKey.value = active
      const before = structuredClone(h.state)
      assert.equal(h.api.evaluateCriterionExpression('OS=505').valid, false)
      assert.equal(h.api.itemConditionEvaluation(item, h.api.itemPreviewConditionContext(item)).criteria.valid,
        !(slot === 'ring1' && active === null), `${id}/${active}: global Search fills empty ring2 instead of replacing ring1`)
      assert.deepEqual(h.state, before)
    }
  }
  const h = onlySetHarness(), ring = h.data.items[27284]!
  h.data.items[2] = { ...ring, id: 2, item_set_id: 42, criterions: '' }
  h.data.items[3] = { ...ring, id: 3, item_set_id: 505, criterions: '' }
  h.state.slots.ring1 = 3
  h.state.slots.ring2 = 2
  h.activeSlotKey.value = 'ring2'
  assert.equal(h.api.itemConditionEvaluation(ring, h.api.itemPreviewConditionContext(ring)).criteria.valid, true)
  h.activeSlotKey.value = 'ring1'
  assert.equal(h.api.itemConditionEvaluation(ring, h.api.itemPreviewConditionContext(ring)).criteria.valid, false, 'ring2 foreign item is still checked')
  h.state.slots.ring1 = 2
  h.state.slots.ring2 = null
  h.activeSlotKey.value = null
  assert.equal(h.api.itemConditionEvaluation(ring, h.api.itemPreviewConditionContext(ring)).criteria.valid, false, 'global Search fills ring2 and preserves the foreign ring1')
})

test('OS preserves uncertainty only for unavailable membership data, exact case, demonstrated equality and AND/OR', () => {
  const h = onlySetHarness()
  h.state.slots.hat = 999999
  assert.deepEqual(h.api.evaluateCriterionExpression('OS=505'), { valid: null, issues: [] })
  h.data.items[999999] = { ...h.candidate, id: 999999, item_set_id: Number.NaN }
  assert.deepEqual(h.api.evaluateCriterionExpression('OS=505'), { valid: null, issues: [] }, 'malformed membership is unavailable, not a known foreign set')
  h.data.items[2] = { ...h.candidate, id: 2, effects: [], item_set_id: 42 }
  h.state.slots.weapon = 2
  assert.equal(h.api.evaluateCriterionExpression('OS=505').valid, false, 'known violation dominates missing member')
  h.state.slots.hat = null
  for (const expression of ['Os=505', 'os=505', 'OS!505', 'OS!=505', 'OS>505', 'OS<505', 'OS>=505', 'OS<=505', 'OS=0', 'OS=-1']) {
    assert.deepEqual(h.api.evaluateCriterionExpression(expression), { valid: null, issues: [] }, expression)
  }
  assert.equal(h.api.evaluateCriterionExpression('OS=505|CS=0').valid, true)
  assert.equal(h.api.evaluateCriterionExpression('OS=505|Pm=181404680').valid, null)
  assert.equal(h.api.evaluateCriterionExpression('OS=505&Pm=181404680').valid, false)
  const result = h.api.evaluateCriterionExpression('OS=505&OS=505')
  assert.equal(result.issues.length, 2)
  assert.equal(searchCompactConditions({ conditionFailures: result.issues })!.failures.length, 1)
  h.state.slots.weapon = null
  assert.equal(h.api.evaluateCriterionExpression('OS=505&Pm=181404680').valid, null)
  assert.equal(h.api.evaluateCriterionExpression('OS=505|Pm=181404680').valid, true)
})

test('Pm compact omission is bounded to Réanimée 19105; source, expression, unknown state and offer survive', () => {
  const h = conditionHarness()
  const raw = 'Pm=181404680&Qa=1865&Qo>12441&Qo<12443'
  const item = { ...h.candidate, id: 19105, name: 'Épée Langue de Feu Réanimée', slot_positions: [1], criterions: raw }
  h.data.items[item.id] = item
  const before = structuredClone(item)
  assert.equal(h.api.itemConditions(item), raw)
  assert.deepEqual(h.api.splitCriterionExpression(raw, '&'), ['Pm=181404680', 'Qa=1865', 'Qo>12441', 'Qo<12443'])
  const result = h.api.itemConditionEvaluation(item, h.api.itemPreviewConditionContext(item))
  assert.equal(result.valid, null)
  assert.equal(searchCompactConditions({ id: item.id, conditionFailures: result.criteria.issues }), null)
  const mapFailure = failure('Pm', 'Carte 181404680')
  const choice = { id: item.id, conditionFailures: [mapFailure] }
  assert.equal(searchCompactConditions(choice), null, 'no block, text, aria or reserved separator')
  assert.deepEqual(choice.conditionFailures, [mapFailure], 'full projection not mutated')
  const mixed = searchCompactConditions({ id: item.id, conditionFailures: [mapFailure, failure(), failure()] })!
  assert.deepEqual(mixed.failures, [failure()])
  assert.equal(mixed.accessibleText, 'Conditions non respectées : Force')
  for (const id of [18853, 1]) assert.deepEqual(searchCompactConditions({ id, conditionFailures: [mapFailure] })!.failures, [mapFailure], 'no wider Pm decision')
  for (const code of ['PM', 'pm', 'OS']) assert(searchCompactConditions({ id: item.id, conditionFailures: [failure(code)] }))
  assert(createEquipmentSearchIndex(h.data.items, h.data.itemSets).rows.some(row => row.item.id === 19105))
  assert.deepEqual(item, before)
})

test('SC2.5 actual preview evaluates own stats and replacement without mutating the live build', () => {
  const { api, candidate, state, data } = conditionHarness()
  const before = structuredClone(state)
  assert.equal(api.conditionActualValue('vitality'), 500)
  assert.equal(api.evaluateCriterionExpression(candidate.criterions).valid, false)
  const context = api.itemPreviewConditionContext(candidate)
  assert.equal(api.conditionActualValue('vitality', context), 600)
  assert.deepEqual(api.evaluateCriterionExpression(candidate.criterions, context).issues, [])
  assert.deepEqual(state, before)
  data.items[2] = { ...candidate, id: 2, effects: [{ ...candidate.effects![0]!, from: 200, to: 200 }] }
  state.slots.amulet = 2
  const occupied = structuredClone(state)
  assert.equal(api.conditionActualValue('vitality'), 700)
  assert.equal(api.conditionActualValue('vitality', api.itemPreviewConditionContext(candidate)), 600, 'replace, never add both items')
  assert.deepEqual(state, occupied)
})

// Exact Pk<3 cohort checked against the authoritative 2026-09-14 snapshot
// 61169e5d...c1f21 and the 2026-09-13 inventory. No AppData dependency in tests.
const PK_TROPHY_IDS = [
  16182, 16183, 16184, 16185, 16186, 16187, 16188, 16189, 16190, 16191, 16192, 16193, 16194, 16195, 16196,
  16202, 16203, 16204, 16243, 16244, 16245, 16246, 16247, 16248, 16249, 16250, 16251, 16252, 16253, 16254,
  16255, 16256, 16257, 16258, 16259, 16260, 16262, 16263, 16264, 16265, 16266, 16267, 16274, 16275, 16281,
  16282, 16283, 16284, 16292, 16293, 16294, 16300, 16301, 16302, 16303, 16305, 16306, 16308, 16309, 16310,
  16311, 16312, 16313, 16314, 16315, 16316, 16318, 16319, 16320, 16321, 16322, 16323, 16324, 16325, 16326,
  16327, 16328, 16329, 16330, 16331, 16332, 16333, 16335, 16336, 16337, 16338, 16339,
]

function equipSyntheticMembership(harness: ReturnType<typeof conditionHarness>, setIds: number[]) {
  const { state, data, candidate } = harness
  for (const key of Object.keys(state.slots)) state.slots[key] = null
  const slots = BUILD_SLOTS.filter(slot => !slot.key.startsWith('dofus'))
  setIds.forEach((setId, index) => {
    const slot = slots[index]!
    const id = 100 + index
    data.items[id] = { ...candidate, id, item_set_id: setId, slot_positions: slot.positions, effects: [], criterions: '' }
    state.slots[slot.key] = id
  })
}

test('Pk measures the sum of additional equipped set pieces, not max set size, effect lines or active sets', () => {
  const h = conditionHarness()
  const cases: [number[], number, boolean][] = [
    [[], 0, true], [[1], 0, true], [[1, 1], 1, true], [[1, 1, 1], 2, true],
    [[1, 1, 1, 1], 3, false], [[1, 1, 1, 1, 1], 4, false],
    [[1, 1, 2, 2], 2, true], [[1, 1, 1, 2, 2], 3, false], [[1, 1, 2, 2, 3, 3], 3, false],
    [[1, 2, 3, 4], 0, true], [[-1, 0, -1], 0, true], [[1, 1, -1, 0], 1, true],
  ]
  for (const [memberships, count, respected] of cases) {
    equipSyntheticMembership(h, memberships)
    const before = structuredClone(h.state)
    const context = h.api.createConditionEvaluationContext()
    assert.equal(context.setBonusCount, count, JSON.stringify(memberships))
    assert.equal(h.api.evaluateCriterionExpression('Pk<3', context).valid, respected)
    assert.deepEqual(h.state, before)
  }
  assert.deepEqual(h.data.itemSets, {}, 'membership alone determines Pk; no dependency on projected bonus effects')
})

test('Pk recognizes all 87 trophies and preserves the source operator, threshold, label and SC2.5 failure signal', () => {
  assert.equal(PK_TROPHY_IDS.length, 87)
  assert.equal(new Set(PK_TROPHY_IDS).size, 87)
  const h = conditionHarness()
  for (const id of PK_TROPHY_IDS) {
    const trophy = { ...h.candidate, id, raw_type: 'Trophée', type_name: 'Trophée', slot_positions: [9, 10, 11, 12, 13, 14], item_set_id: -1, criterions: 'Pk<3', effects: [] }
    h.data.items[id] = trophy
    for (const [memberships, actual, passed] of [[[1, 1, 1], 2, true], [[1, 1, 1, 1], 3, false]] as [number[], number, boolean][]) {
      equipSyntheticMembership(h, memberships)
      const before = structuredClone(h.state)
      const context = h.api.itemPreviewConditionContext(trophy)
      const result = h.api.evaluateCriterionExpression(h.api.itemConditions(trophy), context)
      assert.equal(context.setBonusCount, actual)
      assert.equal(result.valid, passed, String(id))
      const [row] = h.api.itemConditionRows(trophy, context)
      assert.equal(row.label, 'Bonus de panoplie')
      assert.equal(row.operator, '<')
      assert.equal(row.expected, 3)
      assert.equal(row.actual, actual)
      const summary = searchCompactConditions({ conditionFailures: result.issues.map((issue: { code: string; label: string; iconFile: string }) => ({ code: issue.code, label: issue.label, icon: issue.iconFile })) })
      if (passed) assert.equal(summary, null)
      else {
        assert.equal(summary!.accessibleText, 'Conditions non respectées : Bonus de panoplie')
        assert.deepEqual(summary!.failures, [{ code: 'Pk', label: 'Bonus de panoplie', icon: '' }])
      }
      assert.deepEqual(h.state, before)
      assert.equal(trophy.criterions, 'Pk<3')
    }
  }
})

test('Pk uses the resulting equipment including replacement, never the live pre-equip count', () => {
  const h = conditionHarness()
  equipSyntheticMembership(h, [1, 1, 1])
  const trophy = { ...h.candidate, id: 16182, raw_type: 'Trophée', type_name: 'Trophée', slot_positions: [9], item_set_id: -1, criterions: 'Pk<3', effects: [] }
  h.data.items[trophy.id] = trophy
  h.data.items[2] = { ...trophy, id: 2, item_set_id: 1 }
  h.state.slots.dofus1 = 2
  h.activeSlotKey.value = 'dofus1'
  const before = structuredClone(h.state)
  assert.equal(h.api.evaluateCriterionExpression('Pk<3').valid, false, 'four members before replacement')
  const preview = h.api.itemPreviewConditionContext(trophy)
  assert.equal(preview.setBonusCount, 2)
  assert.equal(h.api.evaluateCriterionExpression('Pk<3', preview).valid, true)
  assert.deepEqual(h.state, before)
  h.state.slots.dofus1 = trophy.id
  assert.equal(h.api.createConditionEvaluationContext().setBonusCount, 2, 'equipped trophy without a set adds no bonus')
})

test('Pk preserves case, all comparison operators, known stat tokens and three-valued unknown/OR behavior', () => {
  const h = conditionHarness()
  equipSyntheticMembership(h, [1, 1, 1, 1])
  for (const expression of ['Pk=3', 'Pk>=3', 'Pk<=3', 'Pk>2', 'Pk<4', 'Pk!2', 'Pk!=2']) {
    assert.equal(h.api.evaluateCriterionExpression(expression).valid, true, expression)
  }
  for (const expression of ['PK<3', 'pk<3', 'PZ=1', 'BI=1', 'Os=505', 'Pk<3|PZ=1']) {
    assert.equal(h.api.evaluateCriterionExpression(expression).valid, null, expression)
    assert.deepEqual(h.api.evaluateCriterionExpression(expression).issues, [])
  }
  assert.equal(h.api.evaluateCriterionExpression('Pk<3|CS=0').valid, true)
  assert.deepEqual(h.api.evaluateCriterionExpression('Pk<3&PZ=1').issues.map((x: { code: string }) => x.code), ['Pk'])
  const failed = h.api.evaluateCriterionExpression('Pk<3&Pk<2').issues
  assert.equal(searchCompactConditions({ conditionFailures: failed.map((x: { code: string; label: string }) => ({ ...x, icon: '' })) })!.failures.length, 1)
  for (const [code, keyword] of Object.entries({ CS: 'strength', CI: 'intelligence', CC: 'chance', CA: 'agility', CW: 'wisdom', CV: 'vitality', CP: 'actionPoints', CM: 'movementPoints', PL: 'level' })) {
    const value = h.api.conditionActualValue(keyword)
    assert.equal(h.api.evaluateCriterionExpression(`${code}=${value}`).valid, true)
    assert.equal(h.api.evaluateCriterionExpression(`${code}>${value}`).valid, false)
  }
})

test('PO is recognized as inventory possession, never evaluated as Range or inferred from equipment', () => {
  const { api } = conditionHarness()
  assert.deepEqual(api.CONDITION_STATUSES.PO, { keyword: null, kind: 'object-possession' })
  assert.equal(api.conditionIconFile('PO'), '')
  for (const range of [0, 1, 6, 10119]) {
    const context = api.createConditionEvaluationContext()
    context.statValues.set('range', range)
    assert.equal(api.conditionActualValue('range', context), range, 'actual Range stat remains available')
    for (const expression of ['PO!10119', 'PO=10119', 'PO!42', 'PO>7', 'PO!=1', 'Po!10119', 'po!10119']) {
      assert.deepEqual(api.evaluateCriterionExpression(expression, context), { valid: null, issues: [] }, `${expression}, range=${range}`)
    }
  }
})

test('all six Vampyre remain offered with their raw PO criterion and no fabricated compact success/failure', () => {
  const h = conditionHarness()
  const witnesses: [number, string, string, number[]][] = [
    [10054, 'Anneau du Vampyre', 'Anneau', [2, 4]],
    [10055, 'Amulette du Vampyre', 'Amulette', [0]],
    [10056, 'Ceinture du Vampyre', 'Ceinture', [3]],
    [10058, 'Cape du Vampyre', 'Cape', [7]],
    [10061, 'Bottes du Vampyre', 'Bottes', [5]],
    [10102, 'Masque du Vampyre', 'Chapeau', [6]],
  ]
  for (const [id, name, type, positions] of witnesses) {
    h.data.items[id] = { ...h.candidate, id, name, type_name: type, raw_type: type, slot_positions: positions, criterions: 'PO!10119', effects: [] }
  }
  const before = structuredClone(h.data)
  const offered = new Set(createEquipmentSearchIndex(h.data.items, h.data.itemSets).rows.map(row => row.item.id))
  for (const [id] of witnesses) {
    assert.ok(offered.has(id), String(id))
    const item = h.data.items[id]!
    const context = h.api.itemPreviewConditionContext(item)
    assert.equal(h.api.itemConditions(item), 'PO!10119')
    const result = h.api.evaluateCriterionExpression(item.criterions, context)
    assert.equal(result.valid, null, String(id))
    assert.deepEqual(result.issues, [])
    assert.deepEqual(h.api.itemConditionRows(item, context), [])
    assert.deepEqual(h.api.itemConditionIssues(item, context), [])
    assert.equal(searchCompactConditions({ conditionFailures: result.issues }), null)
  }
  assert.deepEqual(h.data, before, 'no criteria removal or catalogue mutation')
})

test('unevaluable PO preserves known failures, OR uncertainty, Pk and compact icon deduplication', () => {
  const h = conditionHarness()
  for (const expression of ['PO!10119', 'CS=0&PO!10119', 'CS>100|PO!10119', 'Pk<3&PO!10119']) {
    assert.deepEqual(h.api.evaluateCriterionExpression(expression), { valid: null, issues: [] }, expression)
  }
  assert.deepEqual(h.api.evaluateCriterionExpression('CS=0|PO!10119'), { valid: true, issues: [] })
  const known = h.api.evaluateCriterionExpression('CS>100&CA>100&CS>200')
  const mixed = h.api.evaluateCriterionExpression('PO!10119&CS>100&CA>100&CS>200')
  assert.deepEqual(mixed, known)
  const summary = searchCompactConditions({ conditionFailures: mixed.issues.map((issue: { code: string; label: string; iconFile: string }) => ({ code: issue.code, label: issue.label, icon: issue.iconFile })) })!
  assert.deepEqual(summary.failures.map(issue => issue.code), ['CS', 'CA'])
  assert.equal(summary.accessibleText, 'Conditions non respectées : Force, Agilité')
  assert.equal(h.api.evaluateCriterionExpression('Pk<3').valid, true)
})

test('SC2.5 projection uses candidate context and complete evaluator; compact never parses or guesses failure', () => {
  assert.match(app, /const evaluation = itemConditionEvaluation\(item, context\)/)
  assert.match(app, /failures: evaluation.criteria.issues/)
  assert.match(app, /conditionValidity: preview \? preview.valid : evaluation!.valid/)
  assert.match(app, /conditionFailures: \(preview\?\.failures \?\? evaluation!.criteria.issues\)/)
  const compact = readFileSync(new URL('../src/compositions/searchCompactCard.ts', import.meta.url), 'utf8')
  assert.doesNotMatch(compact, /searchNeedsConditionExpression|condition\.satisfied|matchAll/)
  assert.match(card, /gap: var\(--dc-dense-inline-gap\)/)
  assert.match(card, /\.search-rich-card__special-name \{[\s\S]*?grid-template-columns: var\(--dc-data-icon-track-size-dense\) minmax\(0, 1fr\)/)
  assert.match(readFileSync(new URL('../src/compositions/statIcons.ts', import.meta.url), 'utf8'), /dealtDamageMultiplierSpells: 'stat-icons\/dmgSort\.png'/)
})

test('PG class and PS sex use the passed build state and stay distinct from lowercase Ps', () => {
  const h = conditionHarness()
  const evaluate = (expression: string) => h.api.evaluateCriterionExpression(expression, h.api.itemPreviewConditionContext(h.candidate))
  h.state.classKey = 'enutrof'
  h.state.gender = 'male'
  assert.equal(evaluate('PG=3').valid, true)
  assert.equal(evaluate('PG=6').valid, false)
  assert.equal(evaluate('PS=0').valid, true)
  assert.equal(evaluate('PS=1').valid, false)
  h.state.classKey = 'ecaflip'
  h.state.gender = 'female'
  assert.equal(evaluate('PG=6&PS=1').valid, true)
  assert.equal(evaluate('PG=6&PS=0').valid, false)
  assert.equal(evaluate('PG=3|PS=1').valid, true)
  assert.equal(evaluate('PG=3|PS=0').valid, false)
  assert.equal(evaluate('Ps=1').valid, null, 'alignment is not sex')
  assert.equal(evaluate('PG=6&CV>=600').valid, true, 'candidate stats included')
  const context = h.api.createConditionEvaluationContext({ ...h.state, classKey: 'iop', gender: 'male' })
  assert.equal(context.breed, 8)
  assert.equal(context.sex, 0, 'derive from the passed state, not active refs')
  const rows = h.api.itemConditionRows({ ...h.candidate, criterions: 'PG=6&PS=1' })
  assert.deepEqual(rows.map((row: { label: string; actual: number; satisfied: boolean }) => [row.label, row.actual, row.satisfied]), [['Classe', 6, true], ['Sexe', 1, true]])
})

test('missing class/sex remains null, never satisfied or failed in row/preview consumers', () => {
  const h = conditionHarness()
  const context = h.api.createConditionEvaluationContext({ ...h.state, classKey: 'unknown', gender: undefined })
  for (const expression of ['PG=3', 'PS=0']) {
    const item = { ...h.candidate, criterions: expression }
    assert.equal(h.api.evaluateCriterionExpression(expression, context).valid, null)
    const [row] = h.api.itemConditionRows(item, context)
    assert.equal(row.actual, null)
    assert.equal(row.satisfied, null)
    assert.equal(h.api.conditionPreviewClass(row.satisfied), null)
  }
  assert.equal(h.api.conditionPreviewClass(true), 'conditions-preview-satisfied')
  assert.equal(h.api.conditionPreviewClass(false), 'conditions-preview-failed')
  assert.equal(h.api.conditionPreviewClass(null), null)
  assert.equal((app.match(/satisfied: condition.satisfied === true, failed: condition.satisfied === false/g) || [] ).length, 1,
    'rich condition rows remain; compact Conflicts retains them in accessible descriptions')
  assert.match(app, /itemPreviewConditionRows\(item\)\.map\(condition =>/,
    'each item represented by a unified option retains its three-valued condition rows')
  assert.doesNotMatch(app, /failed: !condition.satisfied|itemConditionIssues\(item, context\).length \? 'conditions-preview-failed' : 'conditions-preview-satisfied'/)
})

// Exact ten quest expressions among the audited 55, source 61169e5d…c1f21.
const QUEST_EXPRESSIONS = [
  [8513, 'Qa=166'], [12237, 'PS=0&Qf=714'], [12238, 'PS=1&Qf=714'],
  [19105, 'Pm=181404680&Qa=1865&Qo>12441&Qo<12443'], [19482, 'Qa=1936|Qf=1936'],
  [22027, 'Qa=2113&Qo=15771'], [23501, 'Qf=2183'], [23522, 'Qf=2181'],
  [25235, 'Qa=2415'], [29110, 'Qa=2488&Qo>18967'],
] as const

test('all ten quest expressions survive projection and seven formerly empty expressions remain evaluable as unknown', () => {
  const h = conditionHarness()
  const formerlyEmpty = new Set([8513, 19482, 22027, 23501, 23522, 25235, 29110])
  const preservedEmpty: number[] = []
  for (const [id, expression] of QUEST_EXPRESSIONS) {
    const item = { ...h.candidate, id, criterions: expression }
    // Set the known sex atom to satisfied; it must not satisfy the unknown quest.
    h.state.gender = id === 12238 ? 'female' : 'male'
    assert.equal(h.api.itemConditions(item), expression)
    assert.equal(item.criterions, expression, 'no source mutation')
    assert.equal(h.api.itemConditionEvaluation(item).valid, null)
    assert.deepEqual(h.api.itemConditionIssues(item), [])
    if (formerlyEmpty.has(id)) preservedEmpty.push(id)
    for (const raw of expression.match(/Q[a-zA-Z][^&|()]+/g) || []) {
      assert.deepEqual(h.api.evaluateCriterionExpression(raw), { valid: null, issues: [] }, raw)
    }
  }
  assert.equal(QUEST_EXPRESSIONS.length, 10)
  assert.equal(preservedEmpty.length, 7)
  const nested = '(Qa=1936|Qf=1936)&(PS=0|PG=3)'
  assert.equal(h.api.itemConditions({ ...h.candidate, criterions: nested }), nested)
  assert.deepEqual(h.api.splitCriterionExpression(nested, '&'), ['(Qa=1936|Qf=1936)', '(PS=0|PG=3)'])
  assert.equal(h.api.evaluateCriterionExpression(nested).valid, null)
  for (const expression of ['PS=0&Qf=714', 'PS=0|Qf=714', 'PS=0&Qf=714&PG=3']) {
    const rows = h.api.itemConditionRows({ ...h.candidate, criterions: expression })
    assert.equal(rows[0].joiner, undefined, 'no orphan connector or invented bridge across an unknown leaf')
  }
  assert.equal(h.api.itemConditionRows({ ...h.candidate, criterions: 'PS=0&PG=3' })[0].joiner, 'et')
  assert.equal(h.api.itemConditionRows({ ...h.candidate, criterions: 'PS=0|PG=3' })[0].joiner, 'ou')
})

test('complete three-valued AND/OR table is preserved with known sex and unknown quest', () => {
  const h = conditionHarness()
  h.state.gender = 'male'
  const values = [[true, 'PS=0'], [false, 'PS=1'], [null, 'Qf=714']] as const
  for (const [a, left] of values) for (const [b, right] of values) {
    const and = a === false || b === false ? false : a === true && b === true ? true : null
    const or = a === true || b === true ? true : a === false && b === false ? false : null
    for (const [operator, expected] of [['&', and], ['|', or]] as const) {
      const expression = `(${left})${operator}(${right})`
      const result = h.api.evaluateCriterionExpression(expression)
      assert.equal(result.valid, expected, expression)
      assert.equal(result.issues.length > 0, expected === false, expression)
    }
  }
})

test('full item tri-state reaches failure-only consumers without turning unknown or low level into false quest failures', () => {
  const h = conditionHarness()
  h.state.gender = 'male'
  const compact = (expression: string) => {
    const result = h.api.itemConditionEvaluation({ ...h.candidate, criterions: expression })
    return { result, signal: searchCompactConditions({ conditionFailures: result.criteria.issues.map((issue: { code: string; label: string; iconFile: string }) => ({ code: issue.code, label: issue.label, icon: issue.iconFile })) }) }
  }
  for (const expression of ['Qa=166', 'PS=0&Qf=714', 'PS=1|Qf=714', 'PO!10119']) {
    const { result, signal } = compact(expression)
    assert.equal(result.valid, null, expression)
    assert.equal(signal, null)
    assert.equal(h.api.conditionPreviewClass(result.valid), null)
  }
  assert.equal(compact('PS=0').result.valid, true)
  assert.equal(compact('PS=0').signal, null)
  const failed = compact('PS=1&Qf=714')
  assert.equal(failed.result.valid, false)
  assert.deepEqual(failed.signal!.failures.map(row => row.code), ['PS'])
  assert.equal(failed.signal!.accessibleText, 'Conditions non respectées : Sexe')
  h.state.characterLevel = 1
  const high = h.api.itemConditionEvaluation({ ...h.candidate, level: 100, criterions: 'Qa=166' })
  assert.equal(high.valid, false)
  assert.equal(high.criteria.valid, null)
  assert.deepEqual(high.issues.map((issue: { code: string }) => issue.code), ['level'])
  assert.deepEqual(high.criteria.issues, [], 'existing level signal remains separate from compact criteria')
  assert.equal(h.api.itemConditionEvaluation({ ...h.candidate, criterions: '' }).valid, true, 'genuinely absent requirements, not unknown')
})

test('only the six PG/PS-only audited items become fully supported, not the two mixed quest items', () => {
  const h = conditionHarness()
  const rows = [[1499, 'PG=3'], [6506, 'PG=3'], [6660, 'PS=0'], [6662, 'PS=1'], [6839, 'PG=6&PS=0'], [6840, 'PG=6&PS=1']] as const
  for (const [id, expression] of rows) {
    h.state.classKey = expression.includes('PG=3') ? 'enutrof' : 'ecaflip'
    h.state.gender = expression.includes('PS=1') ? 'female' : 'male'
    assert.equal(h.api.itemConditionEvaluation({ ...h.candidate, id, criterions: expression }).valid, true)
    h.state.classKey = 'iop'
    h.state.gender = h.state.gender === 'male' ? 'female' : 'male'
    assert.equal(h.api.itemConditionEvaluation({ ...h.candidate, id, criterions: expression }).valid, false)
  }
  for (const [id, expression] of QUEST_EXPRESSIONS.filter(([id]) => id === 12237 || id === 12238)) {
    h.state.gender = id === 12237 ? 'male' : 'female'
    assert.equal(h.api.itemConditionEvaluation({ ...h.candidate, id, criterions: expression }).valid, null)
  }
})

test('SC2 maps semantic slots in fixed order without rewriting the complete information model', () => {
  const rows = [
    { id: 'hands', value: 'Arme à deux mains' },
    { id: 'critical', label: 'Critique', value: '10% (+7 Dommages)', icon: 'critique.png' },
    { id: 'casts', label: 'Utilisations par tour', value: '2', icon: 'dmgArme.png' },
    { id: 'range', label: 'Portée', value: '20 à 21', icon: 'po.png' },
    { id: 'cost', label: 'Coût', value: '4 PA', icon: 'pa.png' },
  ]
  const before = structuredClone(rows)
  const compact = searchCompactInformation(rows)
  assert.deepEqual(compact.map(info => [info.id, info.column, info.value]), [
    ['cost', 1, '4'], ['range', 2, '20–21'], ['critical', 3, '10%'], ['casts', 4, '2'],
  ])
  assert.equal(compact[0]!.accessibleText, 'Coût : 4 PA')
  assert.equal(compact[1]!.accessibleText, 'Portée : 20 à 21')
  assert.equal(compact[2]!.accessibleText, 'Critique : 10% (+7 Dommages)')
  assert.deepEqual(rows, before)
  assert.equal(compact.some(info => info.id === 'hands'), false)
  assert.deepEqual(searchCompactInformation(rows.filter(row => row.id === 'range')).map(info => info.column), [1])
  assert.deepEqual(searchCompactInformation([{ id: 'los', value: 'Sans ligne de vue' }]), [])
})

test('SC2.2B range uses U+2013 without spaces, leaves single/unknown ranges and other formats intact', () => {
  for (const [id, value, expected] of [
    ['cost', '4 PA', '4'], ['cost', '20 PA', '20'],
    ['range', '2 à 7', '2–7'], ['range', '20 à 21', '20–21'], ['range', '1', '1'], ['range', '0', '0'],
    ['range', 'inconnu', 'inconnu'], ['range', '2 à 7 modifiable', '2 à 7 modifiable'],
    ['cost', '4 PA supplémentaires', '4 PA supplémentaires'], ['casts', '2', '2'],
  ]) {
    const rows = [{ id: id!, value: value! }]
    const [compact] = searchCompactInformation(rows)
    assert.equal(compact!.value, expected)
    assert.equal(rows[0]!.value, value)
  }
  assert.equal(searchCompactInformation([{ id: 'range', value: '2 à 7' }])[0]!.value.codePointAt(1), 0x2013)
  const sourceRange = app.slice(app.indexOf('function weaponRangeLabel('), app.indexOf('function itemWeaponInformation('))
  assert.ok(sourceRange.includes('${minimum} à ${maximum}'), 'global range formatter remains unchanged')
})

test('SC2.2B omits impossible criticals without empty columns, zero text or invented casts', () => {
  const projection = app.slice(app.indexOf('function itemWeaponInformation('), app.indexOf('function itemSpecialEffects('))
  assert.match(projection, /if \(weapon.critical_hit_probability > 0\) \{\s*rows.push\(\{\s*id: 'critical'/)
  assert.match(projection, /if \(weapon.max_cast_per_turn > 0\)/)
  const without = searchCompactInformation([
    { id: 'cost', value: '4 PA' }, { id: 'range', value: '2 à 7' }, { id: 'casts', value: '1' },
  ])
  assert.deepEqual(without.map(row => [row.id, row.column, row.value]), [
    ['cost', 1, '4'], ['range', 2, '2–7'], ['casts', 3, '1'],
  ])
  assert.equal(without.some(row => row.id === 'critical' || row.value === '0%'), false)
  assert.equal(searchCompactInformation([{ id: 'cost', value: '0 PA' }, { id: 'range', value: '0' }]).length, 2)
})

test('SC2.1 preserves actual special names and complete descriptions without guessing names', () => {
  const projection = app.slice(app.indexOf('function itemSpecialEffects('), app.indexOf('function itemConditions('))
  assert.match(projection, /name: effect.name, description: effect.description.trim\(\)/)
  assert.match(projection, /\.\.\.effect,\s*description: projectItemDescription\(effect.description/)
  assert.match(card, /v-if="special.name !== undefined" class="search-rich-card__special-name"/)
  assert.match(card, /<img v-if="special.icon" :src="special.icon" alt="" aria-hidden="true">/)
  assert.doesNotMatch(card, /auto_awesome/)
  assert.match(app, /specialEffects: itemSpecialEffects\(item\)\.map\(\(special\) => special.name === undefined \? special : \{\s*\.\.\.special, icon: overviewIconUrl\(STAT_ICON_FILES.dealtDamageMultiplierSpells\)/)
  assert.match(card, /\.search-rich-card__special-name > img,[\s\S]*?width: var\(--dc-data-icon-track-size-dense\);[\s\S]*?height: var\(--dc-data-icon-track-size-dense\);/)
  assert.match(card, /<span>\{\{ special.name \}\}<\/span>/)
  assert.match(card, /<p v-else>\{\{ special.description \}\}<\/p>/)
  assert.doesNotMatch(projection, /name:\s*effect.description|name:[^,\n]*(?:split|slice|substring)/)
})

test('SC2 compact critical extraction is bounded, keeps the full bonus and flags unknown formats', () => {
  assert.equal(searchCompactCritical('10% (+7 Dommages)'), '10%')
  assert.equal(searchCompactCritical('30% (+14 Dommages)'), '30%')
  assert.equal(searchCompactCritical('100% (+0 Dommages)'), '100%')
  for (const value of ['Critique 10%', '10% / 30%', 'inconnu', '10% (++7 Dommages)', '10% (+7 Dommages) suite']) {
    assert.equal(searchCompactCritical(value), null)
    const [row] = searchCompactInformation([{ id: 'critical', value }])
    assert.equal(row!.value, value, 'unknown information is never guessed or deleted')
    assert.equal(row!.unrecognizedCritical, true)
  }
})

test('SC2.5 no evaluated failure means no compact block; one failure keeps its accessible meaning', () => {
  assert.equal(searchCompactConditions({ conditionFailures: [] }), null)
  assert.deepEqual(searchCompactConditions({ conditionFailures: [failure()] }), {
    failures: [failure()], accessibleText: 'Conditions non respectées : Force',
  })
})

test('SC2.5 deduplicates only icons by business code, preserves first appearance and does not mutate issues', () => {
  const failures = [failure('CA', 'Agilité'), failure(), failure('CA', 'Agilité')]
  const before = structuredClone(failures)
  assert.deepEqual(searchCompactConditions({ conditionFailures: failures }), {
    failures: failures.slice(0, 2), accessibleText: 'Conditions non respectées : Agilité, Force',
  })
  assert.deepEqual(failures, before)
})

test('SC2.2B fixed cells project 36/48/72 with 4 or 3 real blocks and exact common centers', () => {
  assert.equal(SEARCH_WEAPON_INFO_BLOCK_REFERENCE, 36)
  for (const [viewport, available, block, icon, gap, four, three] of [
    [1920, 174, 36, 18, 8, 168, 124],
    [2560, 232, 48, 24, 11, 225, 166],
    [3840, 350, 72, 36, 16, 336, 248],
  ]) {
    assert.equal(deriveBuildGeometry(viewport!, sharedItemMediaPrimaryReference).variables['--bp-geo-weapon-info-block'], `${block}px`)
    for (const count of [4, 3]) {
      const args = [available!, block!, icon!, gap!, count] as const
      const layout = searchCompactGrid(...args)
      assert.equal(layout.width, count === 4 ? four : three)
      assert.equal(layout.fits, true)
      assert.deepEqual(layout.tracks, Array(count).fill(block))
      for (const n of [...layout.tracks, layout.leading, layout.iconLeading]) assert.ok(Number.isInteger(n))
      assert.deepEqual(searchCompactGrid(...args), layout)
      assert.ok(Math.abs(available! - layout.width - 2 * layout.leading) <= 1)
      assert.equal(layout.iconLeading + icon! / 2, block! / 2)
    }
  }
  assert.equal(searchCompactGrid(174, 36, 18, 8, 4).leading, 3)
  assert.equal(searchCompactGrid(174, 36, 18, 8, 3).leading, 25)
  assert.equal(searchCompactGrid(150, 36, 18, 8, 4).fits, false, 'never shrink cells to hide a failed capacity gate')
  assert.equal(searchCompactGrid(174, 36, 18, 8, 0).width, 0)
})

test('SC2 header, semantic sections and separators cannot render orphan lines or empty headings', () => {
  const template = card.slice(card.indexOf('<template>'), card.indexOf('<style scoped>'))
  assert.doesNotMatch(template, /<h4|<hr|Expression :|v-for="condition/)
  const header = template.slice(template.indexOf('<header'), template.indexOf('</header>'))
  const sequence = ['class="search-rich-card__image"', '<h3', 'class="search-rich-card__meta"', 'class="search-rich-card__set dc-inline-action"']
  assert.ok(sequence.every((part, i) => header.indexOf(part) >= 0 && (!i || header.indexOf(part) > header.indexOf(sequence[i - 1]!))))
  assert.match(header, /<\/span> · <span>\{\{ choice.type \}\}/)
  assert.equal((template.match(/<section v-if=/g) || []).length, 6)
  assert.match(card, /\.search-rich-card__section \+ \.search-rich-card__section\s*\{\s*border-top: var\(--dc-material-border-width\) solid var\(--dc-gray-040-235\);\s*padding-top: var\(--dc-space-content\)/)
  assert.match(template, /v-if="conditionSummary" class="search-rich-card__section search-rich-card__conditions"/)
  assert.match(template, /role="img" :aria-label="conditionSummary.accessibleText"/)
  assert.match(template, /name="error_outline" class="search-rich-card__danger" aria-hidden="true"/)
  assert.match(template, /:key="failure.code"/)
  assert.doesNotMatch(template, /conditionSummary.text|condition-summary|>Conditions</)
  assert.match(card, /getBoundingClientRect\(\).width/)
  assert.match(card, /document.fonts.ready/)
})

test('SC2 reuses existing semantic icon files and explicitly loads only visible weapon info assets', () => {
  for (const pair of ['cost: STAT_ICON_FILES.actionPoints', 'range: STAT_ICON_FILES.range', 'critical: STAT_ICON_FILES.criticalHit', 'casts: STAT_ICON_FILES.dealtDamageMultiplierWeapon']) assert.ok(app.includes(pair))
  assert.match(app, /visibleSearchItems.value.some\(isWeaponItem\) \? Object.values\(SEARCH_COMPACT_INFO_ICONS\)/)
  assert.match(card, /width: var\(--dc-data-icon-track-size-dense\);\s*height: var\(--dc-data-icon-track-size-dense\)/)
  assert.match(card, /grid-template-rows: var\(--dc-data-icon-track-size-dense\) var\(--dc-type-data-line-box\)/)
  assert.match(card, /:title="info.accessibleText" :aria-label="info.accessibleText" role="group"/)
})

test('SC2.4 shares the canonical dense icon metric without a residual vertical offset', () => {
  assert.equal(UI_FOUNDATION_BY_ID.get('data-icon-track-dense')!.token, '--dc-data-icon-track-size-dense')
  assert.equal(UI_FOUNDATION_BY_ID.get('data-icon-track-dense')!.status, 'stable')
  assert.ok(DC_GEOMETRY_METRIC_PROPERTIES.includes('--dc-data-icon-track-size-dense'))
  assert.match(card, /style.getPropertyValue\('--dc-data-icon-track-size-dense'\)/)
  assert.match(card, /style.getPropertyValue\('--bp-geo-weapon-info-block'\)/)
  assert.match(card, /grid-auto-columns: var\(--bp-geo-weapon-info-block\)/)
  assert.doesNotMatch(card, /data-sc2-track-value|createRange|gridColumn: info.column|repeat\(4, var\(--bp-geo-s32\)/)
  assert.match(card, /grid-row: 1 \/ span 2/)
  assert.match(card, /grid-template-rows: subgrid/)
  assert.match(card, /<img v-if="info.icon" :src="info.icon" alt="">\s*<strong aria-hidden="true">\{\{ info.value \}\}<\/strong>/)
  assert.doesNotMatch(card, /--dc-data-value-track-capacity/)
  assert.doesNotMatch(card, /--bp-geo-s28|--sc21-icon-top|margin-block-start|translateY/)
})

test('SC2.3 separates the dense vertical rhythm from unchanged horizontal Weapon Info spacing', () => {
  const grid = card.match(/\.search-rich-card__weapon-info-grid\s*\{([^}]+)\}/)![1]!
  assert.match(grid, /column-gap: var\(--dc-space-content\)/)
  assert.match(grid, /row-gap: var\(--dc-dense-row-gap\)/)
  assert.match(grid, /grid-auto-columns: var\(--bp-geo-weapon-info-block\)/)
  assert.match(grid, /grid-template-rows: var\(--dc-data-icon-track-size-dense\) var\(--dc-type-data-line-box\)/)
  assert.doesNotMatch(grid, /(?:padding|margin|min-height|transform)\s*:/)
  assert.ok(DC_GEOMETRY_METRIC_PROPERTIES.includes('--dc-dense-row-gap'))
  assert.equal(UI_FOUNDATION_BY_ID.get('dense-row-gap')!.token, '--dc-dense-row-gap')
})

test('SC2.4 real stylesheet keeps the image-to-value distance equal to the projected dense gap', async () => {
  const require = createRequire(import.meta.url)
  const ui = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const local = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  const scoped = card.split('<style scoped>')[1]!.split('</style>')[0]!
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage()
    for (const theme of ['dark', 'light']) for (const width of [1920, 2560, 3840]) for (const count of [4, 3]) {
      const g = deriveBuildGeometry(width, sharedItemMediaPrimaryReference)
      await page.setContent(`<style>${ui}\n${local}\n${scoped}</style><article class="search-rich-card"><div class="search-rich-card__weapon-info-grid">${Array.from({ length: count }, () => '<div class="search-rich-card__information"><img alt=""><strong>20–21</strong></div>').join('')}</div></article>`)
      const result = await page.evaluate(({ theme, scale, block }) => {
        document.documentElement.dataset.theme = theme
        const host = document.querySelector<HTMLElement>('article')!
        const reference = getComputedStyle(document.documentElement)
        for (const name of ['--dc-data-icon-track-size-dense', '--dc-type-data-line-box', '--dc-dense-row-gap', '--dc-space-content', '--dc-type-body-size']) {
          host.style.setProperty(name, `${Math.round(parseFloat(reference.getPropertyValue(name)) * scale)}px`)
        }
        host.style.setProperty('--bp-geo-weapon-info-block', block)
        const grid = host.querySelector<HTMLElement>('.search-rich-card__weapon-info-grid')!
        const style = getComputedStyle(grid), iconSize = parseFloat(style.getPropertyValue('--dc-data-icon-track-size-dense'))
        host.style.setProperty('--sc2-icon-leading', `${(parseFloat(block) - iconSize) / 2}px`)
        return {
          rows: getComputedStyle(grid).gridTemplateRows, height: grid.getBoundingClientRect().height,
          gap: parseFloat(style.rowGap), horizontalGap: parseFloat(style.columnGap),
          cells: [...grid.children].map(cell => {
            const image = cell.querySelector('img')!, value = cell.querySelector('strong')!
            const c = cell.getBoundingClientRect(), i = image.getBoundingClientRect(), v = value.getBoundingClientRect()
            return { cell: [c.width, c.height], icon: [i.width, i.height], valueHeight: v.height,
              realGap: v.top - i.bottom, imageOffset: i.top - c.top,
              centers: [c.x + c.width / 2, i.x + i.width / 2, v.x + v.width / 2] }
          }),
        }
      }, { theme, scale: g.scale, block: g.variables['--bp-geo-weapon-info-block']! })
      const icon = Math.round(18 * g.scale), gap = Math.round(4 * g.scale), height = icon + gap + Math.round(18 * g.scale)
      assert.equal(result.rows, `${icon}px ${icon}px`)
      assert.equal(result.gap, gap)
      assert.equal(result.horizontalGap, Math.round(8 * g.scale))
      assert.equal(result.height, height)
      for (const cell of result.cells) {
        assert.deepEqual(cell.cell, [Math.round(36 * g.scale), height])
        assert.deepEqual(cell.icon, [icon, icon])
        assert.equal(cell.valueHeight, icon)
        assert.equal(cell.realGap, gap)
        assert.equal(cell.imageOffset, 0)
        assert.ok(cell.centers.every(center => center === cell.centers[0]))
        assert.ok([...cell.cell, ...cell.icon, cell.realGap, ...cell.centers].every(Number.isInteger))
      }
    }
  } finally { await browser.close() }
})

test('SC2.3 real stylesheet draws exactly one separator per body block, never on a header-only card', async () => {
  const require = createRequire(import.meta.url)
  const ui = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
  const local = readFileSync(new URL('../src/style.css', import.meta.url), 'utf8')
  const scoped = card.split('<style scoped>')[1]!.split('</style>')[0]!
  assert.match(scoped, /\.search-rich-card__identity \+ \.search-rich-card__section,\s*\.search-rich-card__section \+ \.search-rich-card__section/)
  const browser = await chromium.launch({ channel: 'msedge', headless: true })
  try {
    const page = await browser.newPage()
    for (const theme of ['dark', 'light']) for (const hasSet of [false, true]) for (const count of [0, 1, 3, 5]) {
      await page.setContent(`<style>${ui}\n${local}\n${scoped}</style><div class="search-rich-card__content"><header class="search-rich-card__identity"><h3>Item</h3><div>Niveau · Type</div>${hasSet ? '<button class="search-rich-card__set dc-inline-action">Panoplie</button>' : ''}</header>${'<section class="search-rich-card__section"><p>Contenu réel</p></section>'.repeat(count)}</div>`)
      await page.evaluate(theme => { document.documentElement.dataset.theme = theme }, theme)
      const result = await page.evaluate(() => {
        const header = document.querySelector('header')!
        return { headerBorder: getComputedStyle(header).borderBottomWidth, setInHeader: !!header.querySelector('button'), rows: [...document.querySelectorAll('section')].map(e => {
          const s = getComputedStyle(e), previous = e.previousElementSibling!.getBoundingClientRect(), r = e.getBoundingClientRect()
          return { border: s.borderTopWidth, bottom: s.borderBottomWidth, padding: s.paddingTop, gap: r.top - previous.bottom, pigment: s.borderTopColor }
        }) }
      })
      assert.equal(result.headerBorder, '0px')
      assert.equal(result.setInHeader, hasSet)
      assert.equal(result.rows.length, count)
      for (const row of result.rows) assert.deepEqual(row, { border: '1px', bottom: '0px', padding: '8px', gap: 8, pigment: theme === 'dark' ? 'rgb(40, 40, 40)' : 'rgb(235, 235, 235)' })
    }
  } finally { await browser.close() }
})
