import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { test } from 'node:test'
import { resolve } from 'node:path'

const projectRoot = resolve(import.meta.dirname, '..')
const validator = resolve(projectRoot, 'scripts/validate-design-system.mjs')

function validateFixture(name: 'valid' | 'invalid' | 'side-border' | 'multiline' | 'covered-boundaries' | 'covered-baseline-exact' | 'covered-baseline-value-modified' | 'covered-baseline-property-modified' | 'covered-baseline-stale') {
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

test('design-system validator accepts a tokenized material recipe in an authorized file', () => {
  const result = validateFixture('valid')
  assert.equal(result.status, 0)
  assert.deepEqual(JSON.parse(result.output).errors, [])
})

test('design-system validator rejects direct material recipes outside the authorized layer', () => {
  const result = validateFixture('invalid')
  assert.equal(result.status, 1)
  const rules = new Set(JSON.parse(result.output).errors.map((entry: { rule: string }) => entry.rule))
  for (const expected of [
    'non-canonical-radius',
    'local-material-background',
    'local-material-border',
    'local-material-shadow',
    'local-material-blur',
    'direct-material-attribute',
    'physical-constant-outside-token',
    'primitive-material-override',
  ]) assert.ok(rules.has(expected), `Règle attendue absente : ${expected}`)
  assert.ok(JSON.parse(result.output).errors.some((entry: { path: string }) => entry.path === 'src/migrated.css'), 'Un fichier explicitement migré doit être strict')
})

test('design-system validator rejects a physical side border outside the material authority', () => {
  const result = validateFixture('side-border')
  assert.equal(result.status, 1)
  const errors = JSON.parse(result.output).errors
  assert.deepEqual(errors.map((entry: { rule: string }) => entry.rule), ['local-material-border'])
  assert.equal(errors[0].detector, 'side-border-hardening-2026-08-24')
})

test('design-system validator parses physical CSS declarations across lines, functions and comments', () => {
  const result = validateFixture('multiline')
  assert.equal(result.status, 1)
  const errors = JSON.parse(result.output).errors as Array<{ rule: string, value: string }>
  for (const expected of [
    'local-material-background',
    'local-material-border',
    'local-material-shadow',
    'local-material-outline',
    'local-material-blur',
    'non-canonical-radius',
  ]) assert.ok(errors.some((entry) => entry.rule === expected), `Détection multiline attendue absente : ${expected}`)
  assert.ok(errors.some((entry) => entry.value.includes('linear-gradient')), 'Le background multilignes doit conserver sa valeur complète.')
  assert.ok(errors.some((entry) => entry.value.includes('0 3px 8px')), 'Les multiples box-shadow doivent être lus comme une déclaration unique.')
})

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
