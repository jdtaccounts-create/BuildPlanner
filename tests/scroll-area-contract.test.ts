import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')

test('Conditions consumes stable edge-fade while global forgemagie keeps its canonical rail gap', () => {
  const app = read('src/App.vue')
  assert.match(app, /<DcScrollArea class="condition-issues-list" visual-cue="edge-fade" label="Liste des problèmes de conditions">/)
  assert.match(app, /<DcScrollArea ref="globalForgemagieScrollArea" class="global-forgemagie-scroll" axis="vertical" :gap="8" label="Bonus de forgemagie globale">/)
  assert.equal((app.match(/<DcScrollArea/g) ?? []).length, 6)
  const styles = read('src/style.css')
  const conditions = styles.match(/\.condition-issues-list \{[\s\S]*?\n\}/)?.[0] ?? ''
  assert.doesNotMatch(conditions, /padding|width|mask|filter|scrollbar/)
  assert.doesNotMatch(styles, /\.condition-issues[^\n{]*(?:rail|thumb|dc-scroll-area__viewport)/)
})

test('Conditions owns canonical block spacing outside the edge-fade viewport, without horizontal compensation', () => {
  const styles = read('src/style.css')
  const conditions = styles.match(/\.condition-issues-list \{[\s\S]*?\n\}/)?.[0] ?? ''
  const compositionRules = [...styles.matchAll(/\.condition-issues[^{}]*\{([^{}]*)\}/g)]
    .map((match) => match[1]).join('\n')

  assert.match(conditions, /margin-block: var\(--dc-space-panel\);/)
  assert.deepEqual(conditions.match(/margin[\w-]*:/g), ['margin-block:'])
  assert.doesNotMatch(conditions, /padding[\w-]*:|\b14px\b|--dc-scroll-gap/)
  assert.doesNotMatch(compositionRules, /--dc-scroll-gap|--bp-condition-gap|\b(?:mask|filter):/)

  const content = styles.match(/\.condition-issues-list__content \{[\s\S]*?\n\}/)?.[0] ?? ''
  const grid = styles.match(/\.condition-issues-grid \{[\s\S]*?\n\}/)?.[0] ?? ''
  const card = styles.match(/\.condition-issues-card \{[\s\S]*?\n\}/)?.[0] ?? ''
  assert.doesNotMatch(content + grid, /(?:padding|margin)[\w-]*:/)
  assert.match(grid, /justify-content: center;/)
  assert.match(grid, /gap: var\(--dc-space-content\);/)
  assert.match(card, /flex: 0 0 var\(--condition-card-width\);/)
  assert.match(card, /height: 146px;/)
  assert.match(card, /padding: var\(--dc-space-panel\);/)
})
