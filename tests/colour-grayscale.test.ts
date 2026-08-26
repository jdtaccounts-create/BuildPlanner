import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')
const tokensPath = resolve(projectRoot, 'packages/dofus-companion-ui/src/tokens/theme.css')
const designSystemPath = resolve(projectRoot, 'packages/dofus-companion-ui/docs/DOFUS_APP_DESIGN_SYSTEM.md')

const CONTRAST_NEUTRAL_PAIRS = {
  text: [245, 5],
  textMuted: [165, 45],
  focus: [255, 0],
} as const

const CANONICAL_SURFACE_NEUTRALS = {
  frostBase: [24, 243],
  frostStacked: [30, 240],
  frostRim: [40, 235],
  frostSelected: [50, 230],
} as const

test('contrast neutrals retain their own grayscale pairs and surface pigments use the canonical neutral rule', () => {
  const tokens = readFileSync(tokensPath, 'utf8')

  for (const [name, [dark, light]] of Object.entries(CONTRAST_NEUTRAL_PAIRS)) {
    const source = name === 'text' ? 10 : name === 'textMuted' ? 90 : 0
    if (name === 'focus') assert.equal(dark + light, 255, `${name} must satisfy light = 255 - dark`)
    else {
      assert.equal(dark, 255 - source, `${name} dark value derives from its human-approved source`)
      assert.equal(light, source / 2, `${name} light value derives from its human-approved source`)
    }
    assert.match(tokens, new RegExp(`rgb\\(${dark} ${dark} ${dark}\\)`), `${name} dark token is grayscale`)
    assert.match(tokens, new RegExp(`rgb\\(${light} ${light} ${light}\\)`), `${name} light token is grayscale`)
  }

  for (const [name, [dark, light]] of Object.entries(CANONICAL_SURFACE_NEUTRALS)) {
    assert.equal(dark % 2, 0, `${name} canonical dark value must be even`)
    assert.equal(light, 255 - dark / 2, `${name} must satisfy light = 255 - dark / 2`)
    assert.match(tokens, new RegExp(`rgb\\(${dark} ${dark} ${dark}\\)`), `${name} dark token is grayscale`)
    assert.match(tokens, new RegExp(`rgb\\(${light} ${light} ${light}\\)`), `${name} light token is grayscale`)
  }

  assert.match(tokens, /--dc-gray-245-005: rgb\(245 245 245\)/)
  assert.match(tokens, /--dc-gray-245-005: rgb\(5 5 5\)/)
  assert.match(tokens, /--dc-gray-165-045: rgb\(165 165 165\)/)
  assert.match(tokens, /--dc-gray-165-045: rgb\(45 45 45\)/)
  assert.match(tokens, /--dc-text: var\(--dc-gray-245-005\)/)
  assert.match(tokens, /--dc-text-muted: var\(--dc-gray-165-045\)/)
  assert.match(tokens, /--dc-frost-focus-rim: var\(--dc-focus\)/)
  assert.match(tokens, /--dc-action-destructive-foreground: var\(--dc-danger\)/)
})

test('danger is the fixed chromatic exception and the canonical documentation records the promoted neutral rule', () => {
  const tokens = readFileSync(tokensPath, 'utf8')
  const designSystem = readFileSync(designSystemPath, 'utf8')
  const compatibility = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/tokens/compatibility.css'), 'utf8')

  assert.equal((tokens.match(/--dc-danger: rgb\(200 0 0\)/g) ?? []).length, 3)
  assert.match(designSystem, /neutres de surface Frost du tableau suivent\s+canoniquement `clair = 255 − sombre \/ 2`/)
  assert.doesNotMatch(designSystem, /palette claire candidate/)
  assert.match(designSystem, /Danger est une exception sémantique[\s\S]*chromatique/)
  assert.doesNotMatch(designSystem, /[H][S][B]|[H][S][V]|B[_]clair/)
  assert.doesNotMatch(compatibility, /--frost-(?:base|stacked-base|rim|focus-rim|focus-halo): var\(--dc-/)
})
