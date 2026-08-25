import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')

test('legacy Liquid overlays keep one border-box and close-action geometry', () => {
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(styles, /\.build-library-card\[data-liquid-overlay-panel\]\s*\{[\s\S]*?border: 0;/)
  assert.match(styles, /\.build-library-card\[data-liquid-overlay-panel\]\s*\{[\s\S]*?padding: var\(--space-14\)/)
  assert.match(styles, /\.item-set-dialog-card\.glass-surface\s*\{[\s\S]*?border: 0 !important;/)
  assert.match(styles, /\.item-set-conflict-card\.glass-surface\s*\{[\s\S]*?border: 0 !important;/)
  assert.match(styles, /\.equipment-replacement-card\.glass-surface\s*\{[\s\S]*?border: 0 !important;/)
  assert.match(styles, /\.item-set-conflict-head > \.item-set-dialog-close\s*\{[\s\S]*?top: auto;[\s\S]*?right: auto;[\s\S]*?grid-column: 3;/)
})
