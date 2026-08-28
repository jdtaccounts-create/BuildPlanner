import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')

test('legacy Liquid overlays keep one border-box and close-action geometry', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const liquid = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/liquid.css'), 'utf8')
  const overlayDialog = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/templates/DcOverlayDialog.vue'), 'utf8')

  assert.match(styles, /\.build-library-card\[data-liquid-overlay-panel\]\s*\{[\s\S]*?border: 0;/)
  assert.match(styles, /\.build-library-card\[data-liquid-overlay-panel\]\s*\{[\s\S]*?padding: var\(--dc-liquid-content-inset\)/)
  assert.match(styles, /\.clear-build-menu-card\.dc-liquid-overlay\s*\{[\s\S]*?padding: var\(--dc-liquid-content-inset\)/)
  assert.match(styles, /\.item-set-dialog-card\.glass-surface\s*\{[\s\S]*?border: 0 !important;/)
  assert.match(styles, /\.item-set-conflict-card\.glass-surface\s*\{[\s\S]*?border: 0 !important;/)
  assert.match(styles, /\.equipment-replacement-card\.glass-surface\s*\{[\s\S]*?border: 0 !important;/)
  assert.match(styles, /\.item-set-conflict-head > \.item-set-dialog-close\s*\{[\s\S]*?top: auto;[\s\S]*?right: auto;[\s\S]*?grid-column: 3;/)
  assert.match(app, /<DcOverlayDialog ref="conditionIssueDialogElement" class="condition-issues-dialog" role="dialog" aria-modal="true" aria-label="Problèmes de conditions" @click\.stop>/)
  assert.match(app, /<div v-if="conditionIssueDialogOpen" class="build-library-backdrop" aria-hidden="true"><\/div>\s*<div v-if="conditionIssueDialogOpen" class="build-library-dialog build-library-overlay"/)
  assert.doesNotMatch(app, /condition-issues-dialog frost-subpanel frost-overlay/)
  const tokens = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/tokens/theme.css'), 'utf8')
  assert.match(tokens, /--dc-liquid-edge-reserve: 1px;[\s\S]*?--dc-liquid-structural-inset: var\(--dc-space-panel\);[\s\S]*?--dc-liquid-content-inset: calc\(var\(--dc-liquid-edge-reserve\) \+ var\(--dc-liquid-structural-inset\)\);/)
  assert.match(liquid, /\.dc-liquid-overlay\s*\{[\s\S]*?box-sizing: border-box;[\s\S]*?border: 0;[\s\S]*?border-radius: var\(--dc-radius-liquid\);[\s\S]*?background: transparent;[\s\S]*?box-shadow: none;[\s\S]*?padding: var\(--dc-liquid-edge-reserve\);/)
  assert.match(overlayDialog, /\.dc-liquid-overlay\.dc-overlay-dialog\s*\{[\s\S]*?grid-template-rows: calc\(34px \+ var\(--dc-space-panel\)\) minmax\(0, 1fr\);[\s\S]*?padding: var\(--dc-liquid-edge-reserve\);/)
  assert.match(overlayDialog, /\.dc-overlay-dialog__header\s*\{[\s\S]*?margin: var\(--dc-space-panel\) var\(--dc-space-panel\) 0;/)
  assert.match(app, /<header class="dc-overlay-dialog__header condition-issues-dialog-head">/)
  assert.doesNotMatch(styles.match(/\.condition-issues-dialog \{[\s\S]*?(?=\n\})/)?.[0] ?? '', /grid-template-rows|gap:|padding:/)
  assert.match(styles, /\.condition-issues-dialog-head\s*\{[\s\S]*?grid-template-columns: minmax\(0, 1fr\) auto minmax\(0, 1fr\);/)
  assert.match(styles, /\.condition-issues-dialog-close\s*\{[\s\S]*?grid-column: 3;[\s\S]*?justify-self: end;/)
  assert.match(app, /<DcScrollArea class="condition-issues-list" axis="vertical" :gap="14" label="Liste des problèmes de conditions">/)
  assert.match(styles, /\.condition-issues-list\s*\{[\s\S]*?max-height:/)
  assert.match(styles, /\.condition-issues-grid\s*\{[\s\S]*?gap: var\(--dc-space-content\);/)
  assert.doesNotMatch(styles.match(/\.condition-issues-dialog \{[\s\S]*?(?=\n\})/)?.[0] ?? '', /border-radius|border:|background:|box-shadow:/)
})
