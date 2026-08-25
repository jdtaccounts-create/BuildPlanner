import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { UI_CATALOG_BY_ID } from '../packages/dofus-companion-ui/src/catalog/registry'

const projectRoot = resolve(import.meta.dirname, '..')

test('DcField exposes search, text and dense numeric capacity 3 as stable contracts', () => {
  const field = UI_CATALOG_BY_ID.get('frost-field')
  assert.ok(field)
  assert.deepEqual(field.variants, ['search', 'text', 'number-dense-capacity-3'])
  assert.deepEqual(field.allowedProps, ['modelValue', 'type', 'variant'])
  assert.deepEqual(field.states, ['idle', 'hover', 'focus-visible'])
  assert.ok(field.tokenRefs.includes('--dc-type-content'))
  assert.ok(field.tokenRefs.includes('--dc-field-number-dense-capacity-3-width'))
  assert.ok(field.foundationRefs.includes('numeric-tabular'))
})

test('number dense capacity 3 owns 48 × 28 geometry without a rest shadow or cursor light', () => {
  const material = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  const tokens = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/tokens/theme.css'), 'utf8')
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(tokens, /font-variant-numeric: tabular-nums;/)
  assert.match(tokens, /--dc-field-number-dense-height: 28px;/)
  assert.match(tokens, /--dc-field-number-dense-capacity-3-width: 48px;/)
  assert.match(tokens, /--dc-field-number-dense-padding-inline: 8px;/)
  assert.match(material, /input\.dc-frost-field--number-dense \{[\s\S]*?width: var\(--dc-field-number-dense-capacity-3-width\);[\s\S]*?height: var\(--dc-field-number-dense-height\);[\s\S]*?padding: 0 var\(--dc-field-number-dense-padding-inline\);[\s\S]*?border-radius: var\(--dc-radius-compact\);[\s\S]*?box-shadow: none;[\s\S]*?font: var\(--dc-type-content\);[\s\S]*?text-align: center;/)
  assert.match(tokens, /:root,\s*:root \* \{\s+font-variant-numeric: tabular-nums !important;/)
  assert.match(material, /:root\[data-dc-input-modality='keyboard'\] input\.dc-frost-field--number-dense:focus-visible \{\s+border-color: var\(--dc-focus\);/)
  assert.match(material, /dc-frost-field--number-dense::-webkit-outer-spin-button/)
  assert.equal((app.match(/variant="number-dense"/g) ?? []).length, 2)
  assert.match(styles, /\.characteristic-allocation \{[\s\S]*?grid-template-rows: repeat\(8, 28px\);[\s\S]*?gap: var\(--dc-space-content\);/)
  assert.match(app, /@update:model-value="updateCharacteristicAllocationDraft\(row\.key, \$event\)"/)
  assert.match(app, /@update:model-value="updateCharacteristicScrollDraft\(row\.key, \$event\)"/)
})

test('the compact labelled number keeps its own single-shell contract', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const material = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(app, /<DcCompactLabeledNumber class="character-header-level">[\s\S]*?<input[\s\S]*?class="character-header-level-input"[\s\S]*?type="number"[\s\S]*?min="1"[\s\S]*?max="200"[\s\S]*?:value="characterLevelInputValue"/)
  assert.match(app, /@input="handleCharacterLevelInputEvent"[\s\S]*?@blur="commitCharacterLevelEdit"[\s\S]*?@keydown\.enter\.prevent="commitCharacterLevelEditFromKeyboard"[\s\S]*?@wheel\.prevent\.stop="adjustCharacterLevelWithWheel\(\$event\)"/)
  assert.match(app, /function handleCharacterLevelInput\(value: string\): void \{[\s\S]*?characterLevelDraft\.value = value/)
  assert.match(app, /function handleCharacterLevelInputEvent\(event: Event\): void \{[\s\S]*?handleCharacterLevelInput/)
  assert.match(styles, /\.character-header-level \{[\s\S]*?width: 114px;/)
  assert.match(material, /\.dc-compact-labeled-number \{[\s\S]*?grid-template-columns: minmax\(0, 1fr\) var\(--dc-field-number-dense-capacity-3-width\);[\s\S]*?height: var\(--dc-field-number-dense-height\);[\s\S]*?border: var\(--dc-material-border-width\) solid var\(--dc-frost-rim\);[\s\S]*?box-shadow: none;/)
  assert.match(material, /\.dc-compact-labeled-number > input \{[\s\S]*?width: var\(--dc-field-number-dense-capacity-3-width\);[\s\S]*?border: 0;[\s\S]*?text-align: center;/)
})

test('the character header is a covered BuildPlanner composition of stable primitives', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const coveredContracts = readFileSync(resolve(projectRoot, 'src/adapters/ui/coveredContracts.ts'), 'utf8')
  const material = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')

  assert.match(app, /class="character-header"[\s\S]*?class="character-header-group"[\s\S]*?<DcSegmentedChoice[\s\S]*?class="character-header-gender"[\s\S]*?<DcField[\s\S]*?class="character-header-build-name"[\s\S]*?variant="text"[\s\S]*?<DcCompactLabeledNumber class="character-header-level">/)
  assert.doesNotMatch(app, /data-liquid-emitter="gender"/)
  assert.doesNotMatch(app, /data-frost-surface[^\n]*character-header-gender/)
  assert.match(styles, /\.character-header \{[\s\S]*?container-type: inline-size;[\s\S]*?display: flex;[\s\S]*?justify-content: center;[\s\S]*?height: var\(--dc-field-number-dense-height\);/)
  assert.match(styles, /\.character-header-group \{[\s\S]*?gap: var\(--dc-space-panel\);[\s\S]*?width: fit-content;[\s\S]*?max-inline-size: 100%;/)
  assert.match(styles, /\.character-header-gender \{[\s\S]*?width: 130px;/)
  assert.match(styles, /\.character-header-build-name \{[\s\S]*?field-sizing: content;[\s\S]*?inline-size: calc-size\(auto, round\(up, size, 2px\)\);[\s\S]*?min-inline-size: 200px;[\s\S]*?max-inline-size: calc\(100cqi - 130px - 114px - var\(--dc-space-panel\) - var\(--dc-space-panel\)\);/)
  assert.doesNotMatch(styles.match(/\.character-header-(?:group|build-name) \{[\s\S]*?(?=\n\})/g)?.join('\n') ?? '', /(?:272|544)px/)
  assert.match(app, /<\/div>\s*<q-btn\s+v-if="hasConditionIssues"[\s\S]*?class="build-condition-alert"/)
  assert.match(styles, /\.build-condition-alert \{\s+justify-self: end;/)
  assert.doesNotMatch(styles, /\.build-condition-alert \{[^}]*position: absolute;/)
  assert.match(material, /\.dc-segmented-choice \{[\s\S]*?border: var\(--dc-material-border-width\) solid color-mix\(in srgb, var\(--dc-frost-colored-accent\) var\(--dc-frost-colored-asserted-rim-accent-weight\), var\(--dc-frost-colored-asserted-rim-neutral\)\);[\s\S]*?box-shadow: 0 4px 11px rgb\(0 0 0 \/ 11%\);/)
  assert.match(material, /\.dc-segmented-choice__option--selected \{[\s\S]*?radial-gradient\(var\(--dc-frost-colored-rest-radial-size\)/)
  assert.match(material, /\.dc-segmented-choice:focus-within \{\s+border-color: var\(--dc-focus\);/)
  assert.match(coveredContracts, /consumerId: 'character-header-build-name'/)
  assert.match(coveredContracts, /consumerId: 'character-header-gender'/)
  assert.match(coveredContracts, /consumerId: 'character-header-level'/)
})

test('search field material and Quasar adapter share the same stable contract', () => {
  const material = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  const adapter = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/adapters/DcQuasarFieldAdapter.vue'), 'utf8')
  assert.match(material, /--dc-field-search-height: 40px/)
  assert.match(material, /--dc-field-search-radius: var\(--dc-radius-action\)/)
  assert.match(material, /input\.dc-frost-field--search \{[\s\S]*?font: var\(--dc-type-content\);[\s\S]*?line-height: 1;/)
  assert.match(material, /\.dc-quasar-field-adapter\.dc-frost-field--search \.q-field__control-container \{\s+align-items: center;/)
  assert.match(material, /\.dc-quasar-field-adapter\.dc-frost-field--search \.q-field__native,[\s\S]*?height: auto;[\s\S]*?padding-block: 0;/)
  assert.doesNotMatch(material, /font:\s*14px\/28px\s+var\(--dc-font-ui\)/)
  assert.match(material, /\.dc-quasar-field-adapter\.dc-frost-field--search \.q-field__control/)
  assert.match(material, /\.q-field--focused \.q-field__control/)
  assert.match(adapter, /QInput/)
  assert.match(adapter, /DC_FIELD_SEARCH_CLASS/)
  assert.match(adapter, /defineExpose\(\{ focus, blur \}\)/)
})
