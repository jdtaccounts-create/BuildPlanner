import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { UI_CATALOG_BY_ID } from '../packages/dofus-companion-ui/src/catalog/registry'
import { BUILDPLANNER_COVERED_CONTRACTS } from '../src/adapters/ui/coveredContracts'

const projectRoot = resolve(import.meta.dirname, '..')

function lastCssRule(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = [...source.matchAll(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g'))]
  assert.ok(matches.length > 0, `missing CSS rule: ${selector}`)
  return matches.at(-1)![1]
}

test('DcAction exposes stable icon, neutral text and compact colored text semantics with canonical sizing', () => {
  const action = UI_CATALOG_BY_ID.get('frost-action')
  assert.ok(action)
  assert.deepEqual(action.variants, ['icon', 'icon-dense', 'icon-destructive', 'text-neutral', 'text-compact-colored-danger'])
  assert.deepEqual(action.allowedProps, ['type', 'tone', 'variant', 'density', 'material', 'semanticState'])
  assert.deepEqual(action.states, ['idle', 'hover', 'focus-visible', 'pressed', 'disabled'])
  assert.ok(action.forbiddenCustomizations.includes('taille de glyph locale'))
  assert.ok(action.forbiddenCustomizations.includes('foreground destructif local'))
  assert.ok(action.forbiddenCustomizations.includes('recette hover visuelle locale'))
})

test('the compact colored text action composes DcColoredFrost without a domain recipe', () => {
  const action = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/primitives/DcAction.vue'), 'utf8')
  const material = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const coveredContracts = readFileSync(resolve(projectRoot, 'src/adapters/ui/coveredContracts.ts'), 'utf8')

  assert.match(action, /material\?: 'neutral' \| 'colored'/)
  assert.match(action, /semanticState\?: FrostSemanticState/)
  assert.match(action, /<DcColoredFrost[\s\S]*?as="button"[\s\S]*?:radius="props\.density === 'dense' \? 'compact' : 'action'"[\s\S]*?:semantic-state="props\.semanticState"[\s\S]*?pressable/)
  assert.doesNotMatch(action, /Conditions|conditionIssues|equipment|Dofus/i)
  assert.match(material, /\.dc-frost-colored-action\.dc-frost-action--text:not\(\.frost-action\) \{[\s\S]*?inline-size: calc-size\(max-content, round\(up, size, 1px\)\);[\s\S]*?gap: var\(--dc-action-text-gap\);[\s\S]*?padding-inline: var\(--dc-action-text-padding-inline\);[\s\S]*?font: var\(--dc-type-content\);/)
  assert.match(material, /\.dc-frost-colored-action\.dc-frost-action--text\.dc-frost-action--dense:not\(\.frost-action\) \{[\s\S]*?height: var\(--dc-control-compact-height\);/)
  assert.match(material, /\.dc-frost-colored-action\.dc-frost-action--text\.dc-frost-colored--danger:not\(\.frost-action\) \{[\s\S]*?color: var\(--dc-danger\);/)
  assert.match(app, /<DcAction[\s\S]*?v-if="hasConditionIssues"[\s\S]*?class="build-condition-alert"[\s\S]*?variant="text"[\s\S]*?density="dense"[\s\S]*?material="colored"[\s\S]*?semantic-state="danger"[\s\S]*?data-app-tooltip="Problèmes de conditions"[\s\S]*?@click="openConditionIssues"/)
  assert.doesNotMatch(app, /<DcColoredFrost[\s\S]{0,500}class="build-condition-alert"/)
  assert.match(styles, /\.build-condition-alert \{\s*\/\*[\s\S]*?grid-area: condition;[\s\S]*?justify-self: start;[\s\S]*?\}/)
  assert.doesNotMatch(styles.match(/\.build-condition-alert \{[\s\S]*?(?=\n\})/)?.[0] ?? '', /(?:height|min-height|padding|gap|color|font|cursor|border|background|box-shadow|border-radius):/)
  assert.doesNotMatch(styles, /build-condition-alert \.q-icon|button\.dc-frost-colored\.build-condition-alert/)
  assert.match(coveredContracts, /consumerId: 'character-condition-issues-trigger'[\s\S]*?contractId: 'frost-action'/)
})

test('DcAction icon dense retains the action contract with only its dense shell geometry', () => {
  const material = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  const primitive = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/primitives/DcAction.vue'), 'utf8')
  const adapter = readFileSync(resolve(projectRoot, 'src/adapters/ui/DcQuasarActionAdapter.vue'), 'utf8')
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(primitive, /density\?: 'default' \| 'dense'/)
  assert.match(adapter, /density\?: 'default' \| 'dense'/)
  assert.match(material, /\.dc-frost-action--dense:not\(\.frost-action\) \{[\s\S]*?width: var\(--dc-control-compact-height\);[\s\S]*?height: var\(--dc-control-compact-height\);[\s\S]*?border-radius: var\(--dc-radius-compact\);/)
  assert.doesNotMatch(material, /dc-frost-action--dense[\s\S]{0,400}scale/)
  assert.match(app, /class="allocation-quick-actions-trigger"\s+density="dense"/)
  assert.match(styles, /\.allocation-quick-actions-trigger \{\s+justify-self: end;/)
})

test('allocation resolves Buff and Negative from the shared data-state pigments without glow', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const tokens = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/tokens/theme.css'), 'utf8')

  assert.match(app, /const characteristicBudgetState = computed\(\(\) => resolveDcDenseStatState\(\{\s+value: characteristicPointsRemaining\.value,\s+buffModified: false,/)
  assert.match(app, /const totalState = resolveDcDenseStatState\(\{\s+value: total,\s+buffModified:/)
  assert.match(app, /const equipmentWithPowerState = equipmentWithPower === null[\s\S]*?resolveDcDenseStatState\(\{[\s\S]*?value: equipmentWithPower,[\s\S]*?modifier\.statKey === 'damagePercent'/)
  assert.match(app, /dc-dense-data-value" :data-allocation-value-state="row\.totalState"/)
  assert.match(app, /allocation-equipment-total dc-dense-data-value" :data-allocation-value-state="row\.equipmentWithPowerState"/)
  assert.match(app, /dc-dense-data-budget" :data-allocation-value-state="characteristicBudgetState"/)
  assert.match(app, /allocation-budget-label dc-dense-data-footer-label">Points à répartir/)
  assert.match(styles, /\.characteristic-allocation \[data-allocation-value-state='negative'\] \{\s+color: var\(--dc-data-state-negative\);/)
  assert.match(styles, /\.characteristic-allocation \[data-allocation-value-state='buff'\] \{\s+color: var\(--dc-data-state-buff\);/)
  assert.match(tokens, /--dc-data-state-negative:\s*oklch\(70% 0\.17 25\);/)
  assert.match(tokens, /--dc-data-state-buff:\s*oklch\(70% 0\.17 145\);/)
  assert.doesNotMatch(styles, /\.allocation-row\.buff-modified|allocation-budget-state--negative/)
  assert.doesNotMatch(styles, /\.characteristic-allocation[^}]*text-shadow|\.allocation-row[^}]*text-shadow/)
  assert.doesNotMatch(styles, /data-allocation-value-state[^}]*var\(--(?:success|danger)/)
})

test('covered dense statistics use their intrinsic 18px icon-led row height without a legacy minimum', () => {
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const denseStatStyles = readFileSync(
    resolve(projectRoot, 'packages/dofus-companion-ui/src/compositions/denseStatReadout.css'),
    'utf8',
  )
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const denseStatRow = denseStatStyles.match(/\.dc-dense-stat-readout__row \{[\s\S]*?\n\}/)?.[0] ?? ''
  const forgemagieRow = styles.match(/\.global-forgemagie-row \{[\s\S]*?\n\}/)?.[0] ?? ''

  assert.match(denseStatRow, /grid-template-columns: [^;]+ 18px minmax\(0, 1fr\);[\s\S]*?align-items: center;/)
  assert.match(app, /overview-stat-row dc-dense-stat-readout__row/)
  assert.match(app, /stat-board-row dc-dense-stat-readout__row/)
  assert.match(styles, /\.overview-stat-row > img,[\s\S]*?width: 18px;[\s\S]*?height: 18px;/)
  assert.match(forgemagieRow, /grid-template-columns: [^;]+ 18px minmax\(0, 1fr\);[\s\S]*?align-items: center;/)
  assert.doesNotMatch(denseStatRow, /min-height|height|padding/)
  assert.doesNotMatch(forgemagieRow, /min-height|height|padding/)
})

test('colored Frost is stable while item cards remain experimental', () => {
  assert.equal(UI_CATALOG_BY_ID.get('frost-colored')?.status, 'stable')
  assert.equal(UI_CATALOG_BY_ID.get('item-card')?.status, 'experimental')
})

test('DcAction owns its neutral material without becoming a cursor-lit Frost panel', () => {
  const material = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  const tokens = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/tokens/theme.css'), 'utf8')
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const primitive = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/primitives/DcAction.vue'), 'utf8')
  const focusModality = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/primitives/focusModality.ts'), 'utf8')
  const adapter = readFileSync(resolve(projectRoot, 'src/adapters/ui/DcQuasarActionAdapter.vue'), 'utf8')

  assert.match(material, /\.dc-frost-action:not\(\.frost-action\)/)
  assert.match(material, /background: var\(--dc-gray-024-243\)/)
  assert.match(material, /box-shadow: var\(--dc-frost-action-shadow\)/)
  assert.match(material, /\.dc-frost-panel:not\(\.frost-subpanel\)[\s\S]*?box-shadow: 0 4px 11px/)
  assert.match(material, /:root\[data-theme='light'\] \.dc-frost-panel:not\(\.frost-subpanel\)[\s\S]*?box-shadow: 0 4px 11px rgb\(0 0 0 \/ 8%\)/)
  assert.match(material, /background: var\(--dc-frost-action-pressed-bg\)/)
  assert.match(material, /:root\[data-dc-input-modality='keyboard'\] \.dc-frost-action:not\(\.frost-action\):not\(:disabled\):not\(\.q-btn--disabled\):focus-visible\s*\{\s*border-color: var\(--dc-gray-255-000\);\s*outline: none;/)
  assert.doesNotMatch(material, /\.dc-frost-action:not\(\.frost-action\)[^{]*:hover/)
  assert.match(primitive, /DC_ACTION_ICON_CLASS/)
  assert.match(primitive, /DC_ACTION_TEXT_CLASS/)
  assert.match(primitive, /DC_ACTION_DESTRUCTIVE_CLASS/)
  assert.match(primitive, /onMounted\(ensureDcFocusModality\)/)
  assert.match(focusModality, /dataset\.dcInputModality = 'keyboard'/)
  assert.match(focusModality, /dataset\.dcInputModality = 'pointer'/)
  assert.match(material, /\.q-btn--disabled/)
  assert.doesNotMatch(primitive, /dc-frost-panel/)
  assert.match(adapter, /QBtn/)
  assert.match(adapter, /DC_ACTION_CLASS/)
  assert.match(adapter, /DC_ACTION_ICON_CLASS/)
  assert.match(adapter, /DC_ACTION_DESTRUCTIVE_CLASS/)
  assert.match(adapter, /tooltip\?: string/)
  assert.match(adapter, /:data-app-tooltip="resolvedTooltip"/)
  assert.match(adapter, /onMounted\(ensureDcFocusModality\)/)
  assert.match(adapter, /v-bind="forwardedAttrs"/)
  assert.match(adapter, /title: _nativeTitle/)
  assert.match(tokens, /--dc-action-icon-size: 20px/)
  assert.match(tokens, /--dc-type-label: 800 14px\/1 var\(--dc-font-ui\)/)
  assert.match(tokens, /--dc-type-content: 700 12px\/1 var\(--dc-font-ui\)/)
  assert.doesNotMatch(tokens, /--dc-action-text-font-size/)
  assert.match(tokens, /--dc-action-text-icon-size: var\(--dc-action-icon-size\)/)
  assert.match(tokens, /--dc-action-text-padding-inline: 8px/)
  assert.doesNotMatch(tokens, /--dc-action-text-padding-inline: 14px/)
  assert.match(tokens, /--dc-action-text-gap: var\(--dc-space-content\)/)
  assert.match(tokens, /--dc-danger: rgb\(200 0 0\)/)
  assert.match(tokens, /--dc-action-destructive-foreground: var\(--dc-danger\)/)
  assert.doesNotMatch(tokens, /--dc-danger:.*(?:q-negative|c10015)/i)
  assert.match(tokens, /--dc-disabled-opacity: \.50/)
  assert.match(tokens, /--dc-frost-action-pressed-bg: var\(--dc-gray-050-230\)/)
  assert.match(tokens, /--dc-gray-255-000: rgb\(255 255 255\)/)
  assert.match(tokens, /--dc-gray-255-000: rgb\(0 0 0\)/)
  assert.match(tokens, /--dc-focus: var\(--dc-gray-255-000\)/)
  assert.match(tokens, /--dc-frost-focus-rim: var\(--dc-focus\)/)
  assert.match(material, /\.dc-quasar-action-adapter\.dc-frost-action:not\(\.frost-action\) \.q-icon/)
  assert.match(material, /width: var\(--dc-action-icon-size\)/)
  assert.match(material, /height: var\(--dc-action-icon-size\)/)
  assert.match(material, /font-size: var\(--dc-action-icon-size\)/)
  assert.match(material, /\.dc-frost-action--icon:not\(\.frost-action\) > \.material-icons/)
  assert.match(material, /\.dc-frost-action--text:not\(\.frost-action\)/)
  assert.match(material, /font: var\(--dc-type-label\)/)
  assert.match(material, /\.dc-frost-action--text:not\(\.frost-action\) > \.material-icons,[\s\S]*?width: var\(--dc-action-text-icon-size\);[\s\S]*?height: var\(--dc-action-text-icon-size\);[\s\S]*?font-size: var\(--dc-action-text-icon-size\);/)
  assert.match(material, /padding-inline: var\(--dc-action-text-padding-inline\)/)
  assert.match(material, /\.dc-quasar-action-adapter\.dc-frost-action--text:not\(\.frost-action\) \{\s+padding-inline: var\(--dc-action-text-padding-inline\) !important;/)
  assert.match(material, /\.dc-quasar-action-adapter\.dc-frost-action--text:not\(\.frost-action\) \.q-btn__content \{\s+gap: var\(--dc-action-text-gap\);/)
  assert.match(material, /\.q-btn__content > \.q-icon\.on-left/)
  assert.match(adapter, /:ripple="false"/)
  assert.match(material, /\.dc-frost-action--destructive:not\(\.frost-action\)/)
  assert.match(material, /color: var\(--dc-danger\)/)
  assert.doesNotMatch(legacyStyles, /24\.01px/)
})

test('covered DcAction text, Tooltip and contextual menu use the two canonical typography roles', () => {
  const material = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const menuAction = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/primitives/DcMenuAction.vue'), 'utf8')

  assert.match(material, /\.dc-frost-action:not\(\.frost-action\) \{[\s\S]*?font: var\(--dc-type-label\)/)
  assert.match(material, /\.dc-frost-tooltip:not\(\.frost-tooltip\) \{[\s\S]*?font: var\(--dc-type-content\);[\s\S]*?line-height: 1\.5;/)
  assert.match(legacyStyles, /\.frost-tooltip \{[\s\S]*?font: var\(--dc-type-content\);[\s\S]*?line-height: 1\.5;/)
  assert.match(legacyStyles, /\.frost-tooltip\.is-rich \{[\s\S]*?font: 700 12px\/1\.42 var\(--font\);/)
  assert.match(menuAction, /label: string/)
  assert.match(material, /\.dc-menu-action \{[\s\S]*?font: var\(--dc-type-content\);/)
  assert.doesNotMatch(legacyStyles, /\.clear-build-menu-option/)
})

test('covered Liquid Overlay headers use Label UI and the panoply action reuses DcAction text', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')
  const coveredContracts = readFileSync(resolve(projectRoot, 'src/adapters/ui/coveredContracts.ts'), 'utf8')

  assert.match(app, /<DcQuasarActionAdapter[\s\S]*?variant="text"[\s\S]*?icon="playlist_add"[\s\S]*?label="Ajouter la sélection"[\s\S]*?:disable="!activeItemSetSelectedCount"[\s\S]*?@click="addSelectedItemSetItems"/)
  assert.doesNotMatch(app, /class="item-set-add-action frost-subpanel frost-action"/)
  assert.ok(BUILDPLANNER_COVERED_CONTRACTS.some((entry) => entry.consumerId === 'item-set-add-selection-action' && entry.contractId === 'frost-action'))

  for (const selector of ['.build-library-head h2', '.item-set-dialog-head h2', '.equipment-replacement-title h2', '.item-set-conflict-title h2', '.condition-issues-dialog-title h2']) {
    const rule = lastCssRule(styles, selector)
    assert.match(rule, /color: var\(--dc-gray-245-005\)/, `${selector} uses the canonical primary pigment`)
    assert.match(rule, /font: var\(--dc-type-label\)/, `${selector} uses Label UI`)
    assert.doesNotMatch(rule, /font-weight: 750/, `${selector} keeps no legacy 750 weight`)
  }
})

test('the global destructive trigger uses the shared action semantic without changing its workflow', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(app, /<DcQuasarActionAdapter destructive dense flat icon="delete_sweep" aria-label="Supprimer le build" tooltip="Supprimer le build" @click\.stop="toggleClearBuildMenu"/)
  assert.doesNotMatch(app, /<q-btn class="clear-build-action frost-subpanel frost-action"[^>]+delete_sweep/)
  assert.doesNotMatch(legacyStyles, /\.clear-build-action/)
})

test('the saved-build ellipsis trigger uses DcAction without changing its contextual-menu anchor workflow', () => {
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
  const legacyStyles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

  assert.match(app, /<DcQuasarActionAdapter class="saved-build-menu-trigger" dense flat icon="more_horiz" :aria-label="`Options pour \$\{entry\.name\}`" tooltip="Options" @click\.stop="toggleSavedBuildMenu\(entry, \$event\)"/)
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

  assert.match(app, /<DcQuasarActionAdapter class="condition-issues-dialog-close" dense flat icon="close" aria-label="Fermer les problèmes de conditions" tooltip="Fermer" @click="conditionIssueDialogOpen = false"/)
  assert.doesNotMatch(app, /<q-btn class="condition-issues-dialog-close frost-subpanel frost-action"[^>]+Fermer les problèmes de conditions/)
  assert.doesNotMatch(app, /Fermer les problèmes de conditions" title=/)
  assert.doesNotMatch(app, /Fermer les problèmes de conditions"[^>]+\bround\b/)
  assert.doesNotMatch(legacyStyles, /\.condition-issues-dialog-close\.frost-action\.frost-subpanel/)
  assert.match(legacyStyles, /\.condition-issues-dialog-close \{[\s\S]*?grid-column: 3;[\s\S]*?justify-self: end;/)
  const conditionClose = legacyStyles.match(/\.condition-issues-dialog-close \{[\s\S]*?\n\}/)?.[0] ?? ''
  assert.doesNotMatch(conditionClose, /position: absolute|transform:/)
})

test('DcAction disabled uses the human-approved common opacity and Save keeps its domain condition', () => {
  const material = readFileSync(resolve(projectRoot, 'packages/dofus-companion-ui/src/materials/frost.css'), 'utf8')
  const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')

  assert.match(material, /opacity: var\(--dc-disabled-opacity\) !important/)
  assert.match(material, /\.dc-frost-compact-button:not\(\.frost-control\):disabled \{\s+opacity: var\(--dc-disabled-opacity\)/)
  assert.match(app, /const saveActionDisabled = computed\(\(\) => Boolean\(activeSavedBuild\.value && !currentBuildIsDirty\.value\)\)/)
  assert.match(app, /<DcQuasarActionAdapter dense flat icon="save" aria-label="Sauvegarder" :tooltip="saveActionDisabled \? 'Aucune modification à sauvegarder' : 'Sauvegarder'" :disable="saveActionDisabled"/)
  assert.match(app, /document\.addEventListener\('pointerdown', hideAppTooltip, true\)/)
  assert.match(app, /document\.addEventListener\('pointermove', showAppTooltip, true\)/)
  assert.doesNotMatch(app, /<DcQuasarActionAdapter[^>]+\btitle=/)
  assert.doesNotMatch(app, /<q-btn class="frost-subpanel frost-action" data-frost-surface dense flat icon="save" aria-label="Sauvegarder"/)
  assert.match(material, /opacity \.16s ease/)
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
  assert.match(app, /<section\s+ref="itemSearchFilterPanel"[\s\S]*?class="item-search-filter-panel frost-subpanel"/)
  assert.doesNotMatch(app, /item-search-filter-panel dc-frost-panel/)
  assert.doesNotMatch(app, /build-library-filter-reset[^>]+\btitle=/)
  assert.doesNotMatch(legacyStyles, /\.build-library-empty \.q-btn/)
})
