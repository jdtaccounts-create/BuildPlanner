import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { UI_CATALOG_BY_ID } from '../packages/dofus-companion-ui/src/catalog/registry'

const projectRoot = resolve(import.meta.dirname, '..')

test('DcCompactControl exposes only the canonical depth and selected contracts', () => {
  const compactControl = UI_CATALOG_BY_ID.get('frost-compact-control')
  assert.ok(compactControl)
  assert.deepEqual(compactControl.allowedProps, ['type', 'depth'])
  assert.ok(compactControl.states.includes('selected'))
  assert.ok(compactControl.tokenRefs.includes('--dc-frost-selected-base'))
  assert.ok(compactControl.tokenRefs.includes('--dc-type-content'))
  assert.ok(compactControl.tokenRefs.includes('--dc-control-compact-height'))
  assert.ok(compactControl.foundationRefs.includes('control-compact-height'))
  assert.ok(compactControl.foundationRefs.includes('type-content-ui'))
})

test('compact-control material owns stacked depth and aria-pressed selection', () => {
  const source = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  assert.match(source, /\.dc-frost-compact-button\.dc-frost-depth-stacked/)
  assert.match(source, /\[aria-pressed='true'\]/)
  assert.match(source, /background: var\(--dc-frost-selected-base\)/)
  assert.match(source, /\.dc-frost-compact-button:not\(\.frost-control\) \{[\s\S]*?height: var\(--dc-control-compact-height\);[\s\S]*?font: var\(--dc-type-content\);/)
})

test('compact rack owns its fixed 34 px border-box geometry', () => {
  const source = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  assert.match(source, /\.dc-frost-compact-rack:not\(\.frost-compact-rack\)\s*\{[\s\S]*?box-sizing: border-box;[\s\S]*?height: 34px;[\s\S]*?min-height: 34px;[\s\S]*?padding: 2px;/)
})

test('library tag and budget controls use the shared compact-control contract', () => {
  const source = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  assert.match(source, /<DcCompactRack class="build-library-filter-panel build-library-filter-controls"/)
  assert.match(source, /class="build-tag-control frost-button dc-library-tag-control"/)
  assert.match(source, /class="build-library-budget-button frost-button dc-library-budget-control"/)
  assert.match(source, /depth="stacked"/)
  assert.match(source, /:data-app-tooltip="tag\.label"/)
})

test('character class picker uses the shared compact-rack and stacked selected control contracts', () => {
  const source = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(source, /<DcCompactRack class="class-picker" aria-label="Classe du personnage">/)
  assert.match(source, /<DcCompactControl[\s\S]*?class="class-choice"[\s\S]*?depth="stacked"[\s\S]*?:aria-pressed="build\.classKey === characterClass\.key"[\s\S]*?:data-app-tooltip="characterClass\.label"/)
  assert.doesNotMatch(source, /class="class-picker frost-subpanel frost-compact-rack"/)
  assert.doesNotMatch(source, /class="class-choice frost-control frost-button"/)
  assert.doesNotMatch(styles, /\.class-picker > \.class-choice\.frost-control\.active/)
})

test('allocation headings share the same explicit grid tracks as their values and fields', () => {
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(styles, /\.allocation-column-heading,\s*\.allocation-row \{[\s\S]*?grid-template-columns: 36px 24px minmax\(0, 1fr\) 42px 104px;/)
  assert.match(styles, /\.allocation-column-heading > span:first-child \{[\s\S]*?grid-column: 1 \/ 2;[\s\S]*?text-align: right;/)
  assert.match(styles, /\.allocation-input-headings,\s*\.allocation-edit-fields \{[\s\S]*?grid-template-columns: repeat\(2, 48px\);[\s\S]*?gap: var\(--space-8\);/)
  assert.match(styles, /\.allocation-power-heading \{\s*grid-column: 4;/)
  assert.match(styles, /\.allocation-input-headings \{\s*grid-column: 5;/)
})

test('active build tags use the shared compact-control contract and functional spacing', () => {
  const source = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  assert.match(source, /class="build-tag-control dc-active-build-tag-control"/)
  assert.match(source, /:aria-pressed="activeSavedBuild\.tags\.includes\(tag\.id\)"/)
  assert.doesNotMatch(source, /class="build-tag-control frost-control frost-button"/)
  assert.doesNotMatch(styles, /active-build-tag-group > div > \.build-tag-control\.frost-control/)
  assert.match(styles, /\.active-build-tag-group-usage > div \{[\s\S]*?grid-template-columns: 56px;/)
  assert.match(styles, /\.active-build-tag-groups \{[\s\S]*?gap: var\(--dc-space-content\);/)
  assert.match(styles, /\.active-build-tag-group > div \{[\s\S]*?gap: var\(--dc-space-content\);/)
  assert.match(styles, /\.active-build-tag-group > div > \.dc-active-build-tag-control\.text-tag \{[\s\S]*?padding: 0 5px;/)
  assert.doesNotMatch(styles, /\.active-build-tag-group > div > \.dc-active-build-tag-control\.text-tag\s*\{[^}]*\bfont(?:-size|-weight)?\s*:/)
  assert.doesNotMatch(styles, /\.build-library-tag-filter-segment > \.dc-library-tag-control\.text-tag\s*\{[^}]*\bfont(?:-size|-weight)?\s*:/)
  assert.match(source, /build-tag-material-glyph/)
  assert.match(styles, /\.build-tag-control > \.build-tag-material-glyph \{\s+color: var\(--dc-text-muted\);/)
  assert.doesNotMatch(styles, /\.active-build-tags-panel\.dc-frost-panel \.frost-control/, 'the retired legacy selector cannot override migrated compact controls')
})

test('characteristic quick actions preserve the former 0 and 100 behaviors through the compact context menu', () => {
  const source = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(source, /function applyAllocationQuickAction\(value: 0 \| 100\): void \{\s+setAllCharacteristicScroll\(value\)/)
  assert.match(source, /<DcQuasarActionAdapter[\s\S]*?class="allocation-quick-actions-trigger"[\s\S]*?icon="more_horiz"/)
  assert.match(source, /<DcContextMenu[\s\S]*?class="clear-build-menu-card contextual-liquid-menu allocation-quick-actions-menu"/)
  assert.match(source, /Mettre tous les parchemins à 0/)
  assert.match(source, /Mettre tous les parchemins à 100/)
  assert.match(source, /<DcMenuAction label="Mettre tous les parchemins à 0"/)
  assert.match(source, /<DcMenuAction label="Mettre tous les parchemins à 100"/)
  assert.doesNotMatch(source, /allocation-scroll-shortcut/)
  assert.doesNotMatch(source, /allocation-scroll-actions/)
  assert.doesNotMatch(styles, /\.allocation-quick-actions-menu \{\s+height:/)
})
