import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { BUILDPLANNER_COVERED_CONTRACTS } from '../src/adapters/ui/coveredContracts'

const projectRoot = resolve(import.meta.dirname, '..')

function lastCssRule(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = [...source.matchAll(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g'))]
  assert.ok(matches.length > 0, `missing CSS rule: ${selector}`)
  return matches.at(-1)![1]
}

test('the Conditions trigger consumes the public compact colored action without a domain recipe', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const coveredContracts = readFileSync(resolve(projectRoot, 'src/adapters/ui/coveredContracts.ts'), 'utf8')

  assert.match(app, /<DcAction[\s\S]*?v-if="hasConditionIssues"[\s\S]*?class="build-condition-alert"[\s\S]*?variant="text"[\s\S]*?density="dense"[\s\S]*?material="colored"[\s\S]*?semantic-state="danger"[\s\S]*?data-app-tooltip="Problèmes de conditions"[\s\S]*?@click="openConditionIssues"/)
  assert.doesNotMatch(app, /<DcColoredFrost[\s\S]{0,500}class="build-condition-alert"/)
  assert.match(styles, /\.build-condition-alert \{\s*\/\*[\s\S]*?grid-area: condition;[\s\S]*?justify-self: start;[\s\S]*?\}/)
  assert.doesNotMatch(styles.match(/\.build-condition-alert \{[\s\S]*?(?=\n\})/)?.[0] ?? '', /(?:height|min-height|padding|gap|color|font|cursor|border|background|box-shadow|border-radius):/)
  assert.doesNotMatch(styles, /build-condition-alert \.q-icon|button\.dc-frost-colored\.build-condition-alert/)
  assert.match(coveredContracts, /consumerId: 'character-condition-issues-trigger'[\s\S]*?contractId: 'frost-action'/)
})

test('BuildPlanner dense icon actions use the public density without local shell geometry', () => {
  const adapter = readFileSync(resolve(projectRoot, 'src/adapters/ui/DcQuasarActionAdapter.vue'), 'utf8')
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(adapter, /density\?: 'default' \| 'dense'/)
  assert.match(app, /class="allocation-quick-actions-trigger"\s+density="dense"/)
  assert.match(styles, /\.allocation-quick-actions-trigger \{\s+justify-self: end;/)
})

test('allocation resolves Buff and Negative from the shared data-state pigments without glow', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(app, /const characteristicBudgetState = computed\(\(\) => resolveDcDenseStatState\(\{\s+value: characteristicPointsRemaining\.value,\s+buffModified: false,/)
  assert.match(app, /const totalState = resolveDcDenseStatState\(\{\s+value: total,\s+buffModified:/)
  assert.match(app, /const equipmentWithPowerState = equipmentWithPower === null[\s\S]*?resolveDcDenseStatState\(\{[\s\S]*?value: equipmentWithPower,[\s\S]*?modifier\.statKey === 'damagePercent'/)
  assert.match(app, /dc-dense-data-value dc-dense-stat-line__value" :data-allocation-value-state="row\.totalState"/)
  assert.match(app, /allocation-equipment-total dc-dense-data-value" :data-allocation-value-state="row\.equipmentWithPowerState"/)
  assert.match(app, /dc-dense-data-budget" :data-allocation-value-state="characteristicBudgetState"/)
  assert.match(app, /allocation-budget-label dc-dense-data-footer-label">Points à répartir/)
  assert.match(styles, /\.characteristic-allocation \[data-allocation-value-state='negative'\] \{\s+color: var\(--dc-data-state-negative\);/)
  assert.match(styles, /\.characteristic-allocation \[data-allocation-value-state='buff'\] \{\s+color: var\(--dc-data-state-buff\);/)
  assert.doesNotMatch(styles, /\.allocation-row\.buff-modified|allocation-budget-state--negative/)
  assert.doesNotMatch(styles, /\.characteristic-allocation[^}]*text-shadow|\.allocation-row[^}]*text-shadow/)
  assert.doesNotMatch(styles, /data-allocation-value-state[^}]*var\(--(?:success|danger)/)
})

test('covered BuildPlanner statistics keep icon-led rows free of host minimum heights', () => {
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const forgemagieRow = styles.match(/\.global-forgemagie-row \{[\s\S]*?\n\}/)?.[0] ?? ''

  assert.match(app, /overview-stat-row dc-dense-stat-readout__row/)
  assert.match(app, /stat-board-row dc-dense-stat-readout__row/)
  assert.match(app, /overview-stat-row dc-dense-stat-readout__row dc-dense-stat-line/)
  assert.match(app, /stat-board-row dc-dense-stat-readout__row dc-dense-stat-line/)
  assert.match(app, /global-forgemagie-row dc-dense-stat-line/)
  assert.match(app, /dc-dense-stat-line__icon/)
  assert.doesNotMatch(forgemagieRow, /grid-template-columns|min-height|height|padding/)
})

test('the BuildPlanner Quasar adapter delegates neutral actions without local material overrides', () => {
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const adapter = readFileSync(resolve(projectRoot, 'src/adapters/ui/DcQuasarActionAdapter.vue'), 'utf8')

  assert.match(adapter, /QBtn/)
  assert.match(adapter, /DC_ACTION_CLASS/)
  assert.match(adapter, /DC_ACTION_ICON_CLASS/)
  assert.match(adapter, /DC_ACTION_DESTRUCTIVE_CLASS/)
  assert.match(adapter, /tooltip\?: string/)
  assert.match(adapter, /:data-app-tooltip="resolvedTooltip"/)
  assert.match(adapter, /onMounted\(ensureDcFocusModality\)/)
  assert.match(adapter, /v-bind="forwardedAttrs"/)
  assert.match(adapter, /title: _nativeTitle/)
  assert.match(adapter, /:ripple="false"/)
  assert.doesNotMatch(legacyStyles, /24\.01px/)
})

test('BuildPlanner legacy and rich tooltips keep their host typography boundaries', () => {
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(legacyStyles, /\.frost-tooltip \{[\s\S]*?font: var\(--dc-type-body\);/)
  assert.doesNotMatch(legacyStyles.match(/\.frost-tooltip \{[\s\S]*?\n\}/)?.[0] ?? '', /line-height:/)
  assert.match(legacyStyles, /\.frost-tooltip\.is-rich \{[\s\S]*?font: 700 12px\/1\.42 var\(--font\);/)
  assert.doesNotMatch(legacyStyles, /\.clear-build-menu-option/)
})

test('covered Liquid Overlay headers use Heading and the panoply add action reuses the compact DcAction contract', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const coveredContracts = readFileSync(resolve(projectRoot, 'src/adapters/ui/coveredContracts.ts'), 'utf8')

  assert.match(app, /<DcQuasarActionAdapter\s+class="item-set-dialog-add-selection"\s+density="dense"\s+dense\s+flat\s+style="--dc-surface-radius: var\(--dc-radius-internal\)"\s+icon="playlist_add"\s+aria-label="Ajouter la sélection"\s+tooltip="Ajouter la sélection"\s+:disable="!activeItemSetSelectedCount"\s+@click="addSelectedItemSetItems"\s*\/>/)
  const addActionMarkup = app.match(/<DcQuasarActionAdapter class="item-set-dialog-add-selection"[^>]*\/>/)?.[0] ?? ''
  assert.doesNotMatch(addActionMarkup, /\slabel="Ajouter la sélection"/)
  assert.doesNotMatch(app, /class="item-set-add-action frost-subpanel frost-action"/)
  assert.ok(BUILDPLANNER_COVERED_CONTRACTS.some((entry) => entry.consumerId === 'item-set-add-selection-action' && entry.contractId === 'frost-action'))

  for (const selector of ['.build-library-head h2', '.item-set-dialog-head h2', '.equipment-replacement-title h2', '.item-set-conflict-title h2', '.condition-issues-dialog-title h2']) {
    const rule = lastCssRule(styles, selector)
    assert.match(rule, /color: var\(--dc-gray-245-005\)/, `${selector} uses the canonical primary pigment`)
    assert.match(rule, /font: var\(--dc-type-heading\)/, `${selector} uses Heading`)
    assert.doesNotMatch(rule, /font-weight: 750/, `${selector} keeps no legacy 750 weight`)
  }
})

test('the global destructive trigger uses the shared action semantic without changing its workflow', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(app, /<DcQuasarActionAdapter destructive density="dense" flat icon="delete_sweep" aria-label="Supprimer le build" tooltip="Supprimer le build" @click\.stop="toggleClearBuildMenu"/)
  assert.doesNotMatch(app, /<q-btn class="clear-build-action frost-subpanel frost-action"[^>]+delete_sweep/)
  assert.doesNotMatch(legacyStyles, /\.clear-build-action/)
})

test('the saved-build ellipsis trigger uses DcAction without changing its contextual-menu anchor workflow', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(app, /<DcQuasarActionAdapter class="saved-build-menu-trigger" density="dense" dense flat icon="more_horiz" :aria-label="`Options pour \$\{entry\.name\}`" tooltip="Options" @click\.stop="toggleSavedBuildMenu\(entry, \$event\)"/)
  assert.doesNotMatch(app, /<q-btn class="saved-build-menu-trigger frost-subpanel frost-action"/)
  assert.doesNotMatch(app, /saved-build-menu-trigger[^>]+\btitle=/)
  assert.doesNotMatch(legacyStyles, /\.saved-build-menu-trigger\.frost-action\.frost-subpanel/)
  assert.doesNotMatch(legacyStyles, /\.saved-build-menu-trigger \.q-icon/)
  assert.match(app, /event\.currentTarget instanceof HTMLElement/)
  assert.match(app, /positionDcContextMenu\(/)
  assert.doesNotMatch(app, /contextualMenuPosition\(anchor, 264, 188\)/)
})

test('the condition-issues close action uses DcAction in the canonical Overlay header grid', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(app, /<DcQuasarActionAdapter class="condition-issues-dialog-close" density="dense" dense flat icon="close" aria-label="Fermer les problèmes de conditions" tooltip="Fermer" @click="conditionIssueDialogOpen = false"/)
  assert.doesNotMatch(app, /<q-btn class="condition-issues-dialog-close frost-subpanel frost-action"[^>]+Fermer les problèmes de conditions/)
  assert.doesNotMatch(app, /Fermer les problèmes de conditions" title=/)
  assert.doesNotMatch(app, /Fermer les problèmes de conditions"[^>]+\bround\b/)
  assert.doesNotMatch(legacyStyles, /\.condition-issues-dialog-close\.frost-action\.frost-subpanel/)
  assert.match(legacyStyles, /\.condition-issues-dialog-close \{[\s\S]*?grid-column: 3;[\s\S]*?justify-self: end;/)
  const conditionClose = legacyStyles.match(/\.condition-issues-dialog-close \{[\s\S]*?\n\}/)?.[0] ?? ''
  assert.doesNotMatch(conditionClose, /position: absolute|transform:/)
})

test('Save keeps its BuildPlanner disabled condition and tooltip workflow', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')

  assert.match(app, /const saveActionDisabled = computed\(\(\) => Boolean\(activeSavedBuild\.value && !currentBuildIsDirty\.value\)\)/)
  assert.match(app, /<DcQuasarActionAdapter density="dense" flat icon="save" aria-label="Sauvegarder" :tooltip="saveActionDisabled \? 'Aucune modification à sauvegarder' : 'Sauvegarder'" :disable="saveActionDisabled"/)
  assert.match(app, /document\.addEventListener\('pointerdown', hideAppTooltip, true\)/)
  assert.match(app, /document\.addEventListener\('pointermove', showAppTooltip, true\)/)
  assert.doesNotMatch(app, /<DcQuasarActionAdapter[^>]+\btitle=/)
  assert.doesNotMatch(app, /<q-btn class="frost-subpanel frost-action" data-frost-surface dense flat icon="save" aria-label="Sauvegarder"/)
})

test('the Library text actions use neutral DcAction text without changing their workflows', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')

  assert.match(app, /<DcQuasarActionAdapter variant="text" dense flat icon="content_paste" label="Importer" aria-label="Importer" tooltip="Importe un build depuis un code valide présent dans le presse-papiers\." @click="pasteBuildShareCode"/)
  assert.doesNotMatch(app, /<q-btn class="frost-subpanel frost-action" data-frost-surface dense flat icon="content_paste" label="Importer"/)
  assert.match(app, /<DcQuasarActionAdapter variant="text" dense flat icon="add" label="Nouveau brouillon" tooltip="Crée un build vide\. Une confirmation est demandée si le build actuel contient des modifications non sauvegardées\." @click="requestBuildAction\(\{ kind: 'new' \}\)"/)
  assert.doesNotMatch(app, /<q-btn class="frost-subpanel frost-action" data-frost-surface dense flat icon="add" label="Nouveau brouillon"/)
  assert.doesNotMatch(app, /label="Importer"[^>]*\btitle=/)
  assert.doesNotMatch(app, /label="Nouveau brouillon"[^>]*\btitle=/)
})

test('first legacy sweep only migrates exact neutral Frost, action and compact-control matches', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(app, /<DcFrostPanel class="characteristic-allocation">/)
  assert.match(app, /<DcFrostPanel class="active-build-tags-panel">/)
  assert.match(app, /<DcCompactControl[\s\S]*?depth="stacked"[\s\S]*?class="build-library-filter-reset frost-button"/)
  assert.match(app, /<DcQuasarActionAdapter[\s\S]*?variant="text"[\s\S]*?label="Réinitialiser les filtres"/)
  assert.doesNotMatch(app, /build-library-filter-reset[^>]+\btitle=/)
  assert.doesNotMatch(legacyStyles, /\.build-library-empty \.q-btn/)
})
