import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')
const geometry = readFileSync(resolve(projectRoot, 'src/compositions/buildGeometry.css'), 'utf8')

test('BuildPlanner allocation uses the public dense numeric field contract without local geometry', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.equal((app.match(/variant="number-dense"/g) ?? []).length, 2)
  assert.match(styles, /\.characteristic-allocation \{[\s\S]*?grid-template-rows: repeat\(8, var\(--dc-control-compact-height\)\);[\s\S]*?gap: var\(--dc-space-content\);/)
  assert.match(app, /@update:model-value="updateCharacteristicAllocationDraft\(row\.key, \$event\)"/)
  assert.match(app, /@update:model-value="updateCharacteristicScrollDraft\(row\.key, \$event\)"/)
})

test('the compact labelled number keeps its own single-shell contract', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(app, /<DcCompactLabeledNumber class="character-header-level">[\s\S]*?<input[\s\S]*?class="character-header-level-input"[\s\S]*?type="number"[\s\S]*?min="1"[\s\S]*?max="200"[\s\S]*?:value="characterLevelInputValue"/)
  assert.match(app, /@input="handleCharacterLevelInputEvent"[\s\S]*?@blur="commitCharacterLevelEdit"[\s\S]*?@keydown\.enter\.prevent="commitCharacterLevelEditFromKeyboard"[\s\S]*?@wheel\.prevent\.stop="adjustCharacterLevelWithWheel\(\$event\)"/)
  assert.match(app, /function handleCharacterLevelInput\(value: string\): void \{[\s\S]*?characterLevelDraft\.value = value/)
  assert.match(app, /function handleCharacterLevelInputEvent\(event: Event\): void \{[\s\S]*?handleCharacterLevelInput/)
  assert.match(geometry, /\.app-shell \.character-header-level \{ width: var\(--bp-geo-s114\); \}/)
})

test('the character header is a covered BuildPlanner composition of stable primitives', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const coveredContracts = readFileSync(resolve(projectRoot, 'src/adapters/ui/coveredContracts.ts'), 'utf8')

  assert.match(app, /class="character-header"[\s\S]*?class="character-header-group"[\s\S]*?<DcSegmentedChoice[\s\S]*?class="character-header-gender"[\s\S]*?<DcField[\s\S]*?class="character-header-build-name"[\s\S]*?variant="text"[\s\S]*?<DcCompactLabeledNumber class="character-header-level">/)
  assert.doesNotMatch(app, /data-liquid-emitter="gender"/)
  assert.doesNotMatch(app, /data-frost-surface[^\n]*character-header-gender/)
  assert.match(styles, /\.character-header \{[^}]*container-type: inline-size;[^}]*height: var\(--dc-control-compact-height\);/)
  assert.match(geometry, /\.app-shell \.character-header \{\s*display: grid;\s*grid-template-columns: var\(--bp-geo-header-leading-space, 0px\) max-content minmax\(0, 1fr\);/)
  assert.match(styles, /\.character-header-group \{[^}]*width: fit-content;[^}]*max-inline-size: 100%;/)
  assert.match(geometry, /\.character-header-group \{ height: var\(--dc-control-compact-height\); gap: var\(--bp-geo-gap\);/)
  assert.match(geometry, /\.character-header-gender \{ width: var\(--bp-geo-s130\);/)
  assert.match(styles, /\.character-header-build-name \{[^}]*field-sizing: content;[^}]*inline-size: calc-size\(auto, round\(up, size, 2px\)\);/)
  assert.match(geometry, /\.character-header-build-name \{\s*min-inline-size: var\(--bp-geo-s200\);\s*max-inline-size: calc\(100cqi - var\(--bp-geo-s130\) - var\(--bp-geo-s114\) - var\(--dc-space-panel\) - var\(--dc-space-panel\)\);/)
  assert.doesNotMatch(styles.match(/\.character-header-(?:group|build-name) \{[\s\S]*?(?=\n\})/g)?.join('\n') ?? '', /(?:272|544)px/)
  assert.match(app, /<div class="character-class-row">[\s\S]*?<DcAction[\s\S]*?v-if="hasConditionIssues"[\s\S]*?class="build-condition-alert"[\s\S]*?variant="text"[\s\S]*?density="dense"[\s\S]*?material="colored"[\s\S]*?semantic-state="danger"[\s\S]*?data-app-tooltip="Problèmes de conditions"[\s\S]*?<q-icon name="error_outline"\s*\/>[\s\S]*?Conditions \(\$\{conditionIssues\.length\}\)/)
  assert.match(app, /function openConditionIssues\(event: MouseEvent\): void \{\s+event\.stopPropagation\(\)\s+conditionIssueDialogOpen\.value = true/)
  assert.match(app, /data-app-tooltip="Problèmes de conditions"\s+@click="openConditionIssues"/)
  assert.doesNotMatch(app, /title="Problèmes de conditions"/)
  assert.doesNotMatch(app, /<q-btn[^>]*class="build-condition-alert"/)
  assert.match(styles, /\.build-condition-alert \{[\s\S]*?grid-area: condition;[\s\S]*?justify-self: start;/)
  assert.doesNotMatch(styles.match(/\.build-condition-alert \{[\s\S]*?(?=\n\})/)?.[0] ?? '', /(?:height|min-height|padding|gap|color|font|cursor|line-height):/)
  assert.match(styles, /\.character-class-row \{[\s\S]*?grid-template-areas: 'condition classes actions';/)
  assert.match(styles, /@media \(max-width: 1450px\) \{[\s\S]*?grid-template-areas:\s*'condition \. actions'\s*'classes classes classes';/)
  assert.doesNotMatch(styles, /\.build-condition-alert \{[^}]*position: absolute;/)
  assert.match(coveredContracts, /consumerId: 'character-header-build-name'/)
  assert.match(coveredContracts, /consumerId: 'character-header-gender'/)
  assert.match(coveredContracts, /consumerId: 'character-header-level'/)
  assert.match(coveredContracts, /consumerId: 'character-condition-issues-trigger'/)
})

test('both BuildPlanner search workflows use the public Quasar field adapter', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  assert.match(app, /<DcQuasarFieldAdapter\s+ref="searchField"\s+v-model="query"\s+variant="search"/)
  assert.match(app, /<DcQuasarFieldAdapter\s+v-model="librarySearchQuery"\s+variant="search"/)
  assert.equal((app.match(/<DcQuasarFieldAdapter\b/g) ?? []).length, 2)
})
