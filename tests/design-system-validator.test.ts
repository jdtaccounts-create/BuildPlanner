import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { selectorSubjectClasses } from '../scripts/css-selector-subject.mjs'

const projectRoot = resolve(import.meta.dirname, '..')
const validator = resolve(projectRoot, 'scripts/validate-design-system.mjs')

function validateFixture(name: 'covered-boundaries' | 'covered-baseline-exact' | 'covered-baseline-value-modified' | 'covered-baseline-property-modified' | 'covered-baseline-stale' | 'selector-descendant-canonical' | 'selector-owned-material') {
  const fixtureRoot = resolve(projectRoot, 'tests/fixtures/design-system-validator', name)
  try {
    return {
      status: 0,
      output: execFileSync(process.execPath, [validator, '--strict', '--json', '--root', fixtureRoot], { encoding: 'utf8' }),
    }
  } catch (error: any) {
    return { status: error.status, output: error.stdout }
  }
}

test('covered contracts are strict only for their owned roots while legacy parents and dynamic styles stay report-only', () => {
  const result = validateFixture('covered-boundaries')
  assert.equal(result.status, 1)
  const output = JSON.parse(result.output) as {
    errors: Array<{ rule: string, contracts?: string[], property?: string }>
    legacy: Array<{ rule: string, value: string }>
    dynamicUnresolved: Array<{ rule: string }>
    coveredOverrideViolations: Array<{ rule: string, contracts?: string[] }>
  }
  assert.ok(output.errors.some((entry) => entry.rule === 'covered-contract-local-override' && entry.contracts?.includes('frost-colored')))
  assert.ok(output.errors.some((entry) => entry.rule === 'covered-contract-local-override' && entry.contracts?.includes('frost-field')))
  assert.ok(output.errors.some((entry) => entry.property === 'width' && entry.contracts?.includes('frost-colored')), 'Le shrink responsive d’un Slot COVERED doit être strictement détecté.')
  assert.ok(output.errors.some((entry) => entry.rule === 'covered-contract-forbidden-material-marker'))
  assert.ok(output.errors.some((entry) => entry.property === 'box-shadow' && entry.contracts?.includes('frost-colored')), 'L’ancien glow Slot doit être strictement détecté.')
  assert.ok(output.errors.some((entry) => entry.property === 'border-color' && entry.contracts?.includes('frost-colored')), 'Un override Danger/preset-gradient doit être strictement détecté.')
  assert.ok(output.errors.some((entry) => entry.property === 'background' && entry.contracts?.includes('frost-colored')), 'coveredSlotGeometryClasses ne doit jamais devenir une allowlist de matériau Slot.')
  assert.ok(!output.errors.some((entry) => entry.property === 'background' && entry.contracts?.includes('context-menu')), 'Le parent legacy ne devient pas strict par proximité.')
  assert.ok(output.legacy.some((entry) => entry.value.includes('#101010')), 'Le matériau du clear legacy doit rester report-only.')
  assert.ok(output.dynamicUnresolved.some((entry) => entry.rule === 'DYNAMIC_STYLE_UNRESOLVED'), 'Un :style métier non résoluble doit rester explicitement signalé.')
  assert.ok(output.coveredOverrideViolations.length >= 3, 'La sortie JSON doit séparer les violations Covered.')
})

test('an exact covered baseline fingerprint remains report-only and exposes an auditable entry', () => {
  const result = validateFixture('covered-baseline-exact')
  assert.equal(result.status, 0)
  const output = JSON.parse(result.output) as {
    errors: Array<{ rule: string }>
    coveredBaselineReport: { entries: Array<{ status: string, property?: string, value?: string, coveredOccurrences?: string[] }>, staleFingerprints: string[] }
  }
  assert.deepEqual(output.errors, [])
  assert.equal(output.coveredBaselineReport.entries.length, 1)
  assert.equal(output.coveredBaselineReport.entries[0].status, 'active')
  assert.equal(output.coveredBaselineReport.entries[0].property, 'background')
  assert.equal(output.coveredBaselineReport.entries[0].value, '#101010')
  assert.deepEqual(output.coveredBaselineReport.entries[0].coveredOccurrences, ['slots'])
  assert.deepEqual(output.coveredBaselineReport.staleFingerprints, [])
})

test('a changed covered value, property or new covered occurrence cannot reuse a baseline fingerprint', () => {
  for (const fixture of ['covered-baseline-value-modified', 'covered-baseline-property-modified', 'covered-boundaries'] as const) {
    const result = validateFixture(fixture)
    assert.equal(result.status, 1, fixture)
    const errors = JSON.parse(result.output).errors as Array<{ rule: string }>
    assert.ok(errors.some((entry) => entry.rule === 'covered-contract-local-override'), fixture)
  }
})

test('a stale covered baseline fingerprint is a strict failure', () => {
  const result = validateFixture('covered-baseline-stale')
  assert.equal(result.status, 1)
  const output = JSON.parse(result.output) as {
    errors: Array<{ rule: string, fingerprint?: string }>
    staleCoveredBaselineFingerprints: string[]
  }
  assert.ok(output.errors.some((entry) => entry.rule === 'STALE_COVERED_BASELINE_FINGERPRINT'))
  assert.deepEqual(output.staleCoveredBaselineFingerprints, ['ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff'])
})

test('selector ownership follows the final subject through lists, combinators and selector functions', () => {
  const cases: Array<[string, string[]]> = [
    ['.shell img', []],
    ['.shell > .child', ['child']],
    ['.shell + .child ~ .target', ['target']],
    ['.shell:hover::before', ['shell']],
    ['.shell:not(.other):has(> .child)', ['shell']],
    ['img:not(.shell):has(+ .shell)', []],
    [':is(.shell img, .child)', ['child']],
    [':where(.shell, :is(.other > .child))', ['shell', 'child']],
    ['.ancestor > :is(.shell, .other):focus', ['shell', 'other']],
    ['.shell img, .shell:active', ['shell']],
    ['img[data-note=".shell, > .child"]', []],
    [':nth-child(2n of .shell, .ancestor > .child)', ['shell', 'child']],
    [String.raw`.\73 hell > .child`, ['child']],
    [String.raw`.ancestor > .\73 hell`, ['shell']],
    [String.raw`.shell\.alias`, ['shell.alias']],
    ['.shell\n\t> img', []],
  ]
  for (const [selector, expected] of cases) assert.deepEqual(selectorSubjectClasses(selector), expected, selector)
})

test('canonical descendant image grayscale does not override an ancestor COVERED shell or primitive', () => {
  const result = validateFixture('selector-descendant-canonical')
  assert.equal(result.status, 0, result.output)
  const report = JSON.parse(result.output)
  assert.deepEqual(report.errors, [])
  assert.deepEqual(report.legacy, [])
  assert.deepEqual(report.coveredOverrideViolations, [])
  // The fixture references the actual public foundation, not a fixture token
  // definition or a composition-specific allowlist.
  const css = readFileSync(new URL(import.meta.resolve('@dofus-companion/ui/styles.css')), 'utf8')
  assert.match(css, /--dc-deemphasized-grayscale\s*:\s*0?\.8(?:0*)?\s*[;}]/)
})

test('direct COVERED material overrides stay strict including tokenized filter and pseudo-elements', () => {
  const result = validateFixture('selector-owned-material')
  assert.equal(result.status, 1)
  const report = JSON.parse(result.output)
  const direct = report.errors.filter((entry: any) => entry.selector === '.sample-shell')
  assert.deepEqual(direct.map((entry: any) => entry.property).sort(), ['background', 'border', 'border-radius', 'box-shadow', 'filter'])
  for (const entry of direct) assert.deepEqual(entry.coveredConsumerIds, ['sample-shell'])
  for (const selector of [':is(.sample-shell, .unrelated):hover', ':where(.sample-shell):focus-visible', '.sample-shell::before', '.sample-shell img, .sample-shell:active']) {
    assert.ok(report.errors.some((entry: any) => entry.selector === selector && entry.rule === 'covered-contract-local-override'), selector)
  }
  assert.ok(report.legacy.some((entry: any) => entry.rule === 'primitive-material-override' && entry.value === '.dc-frost-colored → filter'))
})

test('a descendant is audited against its own contract and unregistered descendants retain normal auditing', () => {
  const report = JSON.parse(validateFixture('selector-owned-material').output)
  const child = report.errors.filter((entry: any) => entry.selector === '.sample-shell > .nested-control')
  assert.deepEqual(child.map((entry: any) => entry.property).sort(), ['filter', 'opacity'])
  for (const entry of child) {
    assert.deepEqual(entry.contracts, ['frost-compact-control'])
    assert.deepEqual(entry.coveredConsumerIds, ['nested-control'])
  }
  assert.ok(report.legacy.some((entry: any) => entry.rule === 'local-material-background' && entry.value === '#112233'))
  assert.ok(!report.errors.some((entry: any) => entry.selector === '.sample-shell > .legacy-descendant'))
})
