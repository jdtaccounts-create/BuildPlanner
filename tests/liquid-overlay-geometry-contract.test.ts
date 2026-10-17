import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')

test('legacy Liquid overlays keep one border-box and close-action geometry', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(styles, /\.build-library-card\[data-liquid-overlay-panel\]\s*\{[\s\S]*?border: 0;/)
  assert.match(styles, /\.build-library-card\[data-liquid-overlay-panel\]\s*\{[\s\S]*?padding: var\(--dc-liquid-content-inset\)/)
  assert.match(styles, /\.clear-build-menu-card\.dc-liquid-overlay\s*\{[\s\S]*?padding: var\(--dc-liquid-content-inset\)/)
  assert.match(app, /<DcLiquidOverlay class="item-set-equipment-envelope"/)
  assert.match(app, /<DcLiquidOverlay class="item-set-bonus-envelope"/)
  const panoplieEnvelopes = styles.match(/\.dc-liquid-overlay\.item-set-equipment-envelope,\s*\.dc-liquid-overlay\.item-set-bonus-envelope\s*\{([^}]*)\}/)?.[1]
  assert.ok(panoplieEnvelopes, 'both Panoplie rectangles consume the shared Liquid primitive')
  const upperPanoplie = styles.match(/^\.dc-liquid-overlay\.item-set-equipment-envelope\s*\{([^}]*)\}/m)?.[1] ?? ''
  const lowerPanoplie = [...styles.matchAll(/^\.dc-liquid-overlay\.item-set-bonus-envelope\s*\{([^}]*)\}/gm)].at(-1)?.[1] ?? ''
  assert.match(upperPanoplie, /padding: var\(--dc-liquid-content-inset\)/)
  assert.match(lowerPanoplie, /padding: var\(--dc-liquid-edge-reserve\)/)
  assert.doesNotMatch(panoplieEnvelopes, /border(?:-radius)?:|background:|box-shadow:/)
  assert.match(app, /<DcOverlayDialog :ref="setConflictDialogRoot" class="conflicts-panel"/)
  const conflictsLayout = styles.match(/\.dc-liquid-overlay\.dc-overlay-dialog\.conflicts-panel\s*\{([^}]*)\}/)?.[1]
  assert.ok(conflictsLayout, 'Conflicts consumes the shared overlay with bounded layout only')
  assert.match(conflictsLayout, /padding: var\(--dc-liquid-content-inset\)/)
  assert.doesNotMatch(conflictsLayout, /border(?:-radius)?:|background:|box-shadow:/)
  const replacement = app.match(/<DcLiquidOverlay\s+:ref="setEquipmentReplacementDialogRoot"\s+class="equipment-replacement-card"[^>]*>/)?.[0]
  assert.ok(replacement, 'Replace consumes the public Liquid primitive and resolves its DOM root')
  assert.match(replacement, /data-dc-overlay-plane="contextual"/)
  assert.match(replacement, /role="dialog" aria-modal="true" aria-label="Quel item remplacer \?"/)
  assert.doesNotMatch(replacement, /glass-surface|data-liquid-overlay-panel/)
  assert.doesNotMatch(app, /<section[^>]*class="equipment-replacement-card/)
  const replacementLayout = styles.match(/\.dc-liquid-overlay\.equipment-replacement-card\s*\{([^}]*)\}/)?.[1]
  assert.ok(replacementLayout, 'Replace owns layout only, not a local Liquid material recipe')
  assert.match(replacementLayout, /padding: var\(--dc-liquid-content-inset\)/)
  assert.doesNotMatch(replacementLayout, /border(?:-[\w-]+)?:|background(?:-[\w-]+)?:|box-shadow:|backdrop-filter:|overflow:/)
  assert.match(styles, /\.conflicts-header-actions\s*\{[\s\S]*?grid-column: 3;[\s\S]*?justify-self: end;/)
  assert.match(app, /<DcOverlayDialog ref="conditionIssueDialogElement" class="condition-issues-dialog" role="dialog" aria-modal="true" aria-label="Problèmes de conditions" @click\.stop>/)
  assert.match(app, /<div v-if="conditionIssueDialogOpen" class="build-library-backdrop" aria-hidden="true"><\/div>\s*<div v-if="conditionIssueDialogOpen" class="build-library-dialog build-library-overlay"/)
  assert.doesNotMatch(app, /condition-issues-dialog frost-subpanel frost-overlay/)
  assert.match(app, /<header class="dc-overlay-dialog__header condition-issues-dialog-head">/)
  assert.doesNotMatch(styles.match(/\.condition-issues-dialog \{[\s\S]*?(?=\n\})/)?.[0] ?? '', /grid-template-rows|gap:|padding:/)
  assert.match(styles, /\.condition-issues-dialog-head\s*\{[\s\S]*?grid-template-columns: minmax\(0, 1fr\) auto minmax\(0, 1fr\);/)
  assert.match(styles, /\.condition-issues-dialog-close\s*\{[\s\S]*?grid-column: 3;[\s\S]*?justify-self: end;/)
  assert.match(app, /<DcScrollArea class="condition-issues-list" visual-cue="edge-fade" label="Liste des problèmes de conditions">/)
  assert.match(styles, /\.condition-issues-list\s*\{[\s\S]*?max-height:/)
  assert.match(styles, /\.condition-issues-grid\s*\{[\s\S]*?gap: var\(--dc-space-content\);/)
  assert.doesNotMatch(styles.match(/\.condition-issues-dialog \{[\s\S]*?(?=\n\})/)?.[0] ?? '', /border-radius|border:|background:|box-shadow:/)
})
