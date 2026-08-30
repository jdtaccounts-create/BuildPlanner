import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'
import { UI_FOUNDATION_BY_ID, UI_FOUNDATIONS } from '../packages/dofus-companion-ui/src/catalog/foundations'
import { CATALOG_CONTRACT_ORDER, UI_CATALOG_CONTRACTS } from '../packages/dofus-companion-ui/src/catalog/contracts'
import { EQUIPMENT_GRID_CANDIDATE, deriveEquipmentGridGeometry } from '../packages/dofus-companion-ui/src/catalog/labs/equipmentGridCandidate'
import { UI_CATALOG } from '../packages/dofus-companion-ui/src/catalog/registry'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')

test('the living catalogue exposes every auditable family and the fixed reading order', () => {
  const catalog = read('packages/dofus-companion-ui/src/catalog/UiCatalog.vue')
  const details = read('packages/dofus-companion-ui/src/catalog/CatalogContractDetails.vue')

  for (const section of ['FONDATIONS', 'MATÉRIAUX', 'ACTIONS', 'CHAMPS ET CONTRÔLES', 'TOOLTIPS', 'MENUS ET TEMPLATES', 'Références de chantier']) assert.match(catalog, new RegExp(section))
  for (const primitive of ['DcAction icon neutre', 'DcAction icon destructive', 'DcAction text neutre', 'DcField search', 'DcField text', 'DcSegmentedChoice', 'DcCompactLabeledNumber', 'DcCompactControl', 'DcCompactRack', 'DcMenuAction']) assert.match(catalog, new RegExp(primitive))
  assert.match(catalog, /Action de menu/)
  assert.match(catalog, /pressed, disabled et destructive B/)
  assert.doesNotMatch(catalog, /A — signal minimal|B — surface active|C — foreground destructif étendu/)
  assert.match(catalog, /Aperçu visuel indisponible — renderer Liquid non intégré au\s+catalogue/)
  assert.match(catalog, /Ombres des matériaux couverts/)
  assert.match(catalog, /Clair : rgb\(0 0 0 \/ 8%\)/)
  assert.match(details, /CATALOG_CONTRACT_ORDER/)
  assert.deepEqual(CATALOG_CONTRACT_ORDER, ['states', 'material', 'geometry', 'typography', 'spacing', 'colours', 'border', 'shadow', 'interactive', 'motion', 'behaviour', 'reference'])
})

test('the stable Frost accent contract remains autonomous and generic', () => {
  const catalog = read('packages/dofus-companion-ui/src/catalog/UiCatalog.vue')
  const coloredFrost = read('packages/dofus-companion-ui/src/primitives/DcColoredFrost.vue')
  const contracts = read('packages/dofus-companion-ui/src/contracts.ts')
  const material = read('packages/dofus-companion-ui/src/materials/frost.css')
  // Ancre structurelle volontairement indépendante du libellé humain du
  // commentaire (anciennement « Frost coloré », désormais « Frost accentué »).
  const coloredMaterial = material.slice(material.indexOf('.dc-frost-colored:not'))

  assert.match(catalog, /CONTRAT STABLE/)
  assert.match(catalog, /Frost accentué/)
  assert.match(catalog, /émission[^.]*n’est pas simulée|n'est jamais simulée/i)
  assert.match(catalog, /Exos Full HD · 118 × 34 px/)
  assert.match(catalog, /Slot Full HD · 88 × 88 px/)
  assert.match(catalog, /accent-level="tinted"/)
  assert.match(catalog, /accent-level="asserted"/)
  assert.match(contracts, /AccentProfileSource = 'icon-dominant' \| 'set-dominant' \| 'preset-gradient'/)
  assert.match(contracts, /AccentLevel = 'tinted' \| 'asserted'/)
  assert.match(coloredFrost, /profile\?: AccentProfile/)
  assert.match(coloredFrost, /accentLevel\?: AccentLevel/)
  assert.match(coloredFrost, /semanticState\?: FrostSemanticState/)
  assert.match(coloredFrost, /:data-liquid-emitter="isAsserted && !isDanger \? 'accent' : undefined"/)
  assert.match(coloredFrost, /props\.profile && `dc-frost-colored--\$\{props\.profile\.source\}`/)
  assert.match(coloredFrost, /:data-accent-profile="props\.profile\?\.source"/)
  assert.doesNotMatch(coloredFrost, /exo|relic|legendary|dofus|item/i)
  assert.match(material, /intensification validée/)
  assert.equal(UI_CATALOG.find((entry) => entry.id === 'frost-colored')?.status, 'stable')

  // icon-dominant et set-dominant ne sélectionnent aucune physique propre :
  // seule la couleur résolue varie, preset-gradient restant la composition multicolore explicite.
  assert.doesNotMatch(coloredMaterial, /\.dc-frost-colored--(?:icon|set)-dominant/)
  assert.match(coloredMaterial, /\.dc-frost-colored--accented:not\(\.frost-colored\) \{[\s\S]*?radial-gradient\(var\(--dc-frost-colored-rest-radial-size\) var\(--dc-frost-colored-rest-radial-size\) at 50% 50%, color-mix\(in srgb, var\(--dc-frost-colored-accent\) var\(--dc-frost-colored-rest-radial-alpha\), transparent\), transparent var\(--dc-frost-colored-rest-radial-stop\)\)/)
  assert.match(coloredMaterial, /\.dc-frost-colored--asserted:not\(\.frost-colored\) \{[\s\S]*?border-color: color-mix\(in srgb, var\(--dc-frost-colored-accent\) var\(--dc-frost-colored-asserted-rim-accent-weight\), var\(--dc-frost-colored-asserted-rim-neutral\)\);/)
  // Danger est une recette unique prioritaire : même radial, même rim et
  // aucune topologie propre au preset cyan/blanc/rose.
  const dangerRest = coloredMaterial.match(/\.dc-frost-colored\.dc-frost-colored--danger:not\(\.frost-colored\) \{([\s\S]*?)\n\}/)?.[1] ?? ''
  const dangerPressed = coloredMaterial.match(/\.dc-frost-colored\.dc-frost-colored--danger\.dc-frost-colored--pressed:not\(\.frost-colored\),[\s\S]*?\{([\s\S]*?)\n\}/)?.[1] ?? ''
  const lightDangerRest = coloredMaterial.match(/data-dc-theme='light'\]\) \.dc-frost-colored\.dc-frost-colored--danger:not\(\.frost-colored\) \{([\s\S]*?)\n\}/)?.[1] ?? ''
  const lightDangerPressed = coloredMaterial.match(/data-dc-theme='light'\]\) \.dc-frost-colored\.dc-frost-colored--danger\.dc-frost-colored--pressed:not\(\.frost-colored\),[\s\S]*?\{([\s\S]*?)\n\}/)?.[1] ?? ''
  for (const rule of [dangerRest, dangerPressed, lightDangerRest, lightDangerPressed]) {
    assert.equal((rule.match(/radial-gradient/g) ?? []).length, 1, 'Danger contains exactly one radial')
    assert.match(rule, /var\(--dc-danger\)/)
    assert.doesNotMatch(rule, /accent-color-[123]|preset-rim|padding-box|border-box/)
  }
  assert.match(dangerRest, /118px 118px[\s\S]*?var\(--dc-danger\) 15%/)
  assert.match(dangerRest, /border-color: color-mix\(in srgb, var\(--dc-danger\) 76%, white 24%\)/)
  assert.match(dangerPressed, /124px 124px[\s\S]*?var\(--dc-danger\) 36%/)
  assert.match(dangerPressed, /border-color: color-mix\(in srgb, var\(--dc-danger\) 76%, white 24%\)/)
  assert.match(lightDangerRest, /118px 118px[\s\S]*?var\(--dc-danger\) 12%/)
  assert.match(lightDangerRest, /border-color: color-mix\(in srgb, var\(--dc-danger\) 64%, rgb\(29 29 31 \/ 34%\)\)/)
  assert.match(lightDangerPressed, /124px 124px[\s\S]*?var\(--dc-danger\) 30%/)
  assert.match(lightDangerPressed, /border-color: color-mix\(in srgb, var\(--dc-danger\) 64%, rgb\(29 29 31 \/ 34%\)\)/)
  assert.doesNotMatch(coloredMaterial, /dc-frost-colored--danger[^\n{]*preset-gradient|preset-gradient[^\n{]*dc-frost-colored--danger/, 'Danger never declares a preset-specific recipe')
  assert.doesNotMatch(coloredMaterial, /\.dc-frost-colored--tinted[^\n{]*\{/, 'tinted keeps the inherited neutral Frost rim')
  assert.match(coloredMaterial, /\.dc-frost-colored--accented\.dc-frost-colored--pressed:not\(\.frost-colored\),\s*\.dc-frost-colored--accented\.dc-frost-colored--pressable:not\(\.frost-colored\):active \{[\s\S]*?radial-gradient\(124px 124px at 50% 50%, color-mix\(in srgb, var\(--dc-accent-color-1\) 36%, transparent\), transparent 73%\)/)
  assert.match(coloredMaterial, /data-dc-theme='light'[\s\S]*?\.dc-frost-colored--accented:not\(\.frost-colored\) \{[\s\S]*?var\(--dc-accent-color-1\) 12%/)
  assert.match(coloredMaterial, /data-dc-theme='light'[\s\S]*?\.dc-frost-colored--accented\.dc-frost-colored--pressed:not\(\.frost-colored\),\s*:is\(:root\[data-theme='light'\], \[data-dc-theme='light'\]\) \.dc-frost-colored--accented\.dc-frost-colored--pressable:not\(\.frost-colored\):active \{[\s\S]*?var\(--dc-accent-color-1\) 30%/)

  // Le preset peint son unique arête matérielle via la dernière couche border-box.
  const presetActive = coloredMaterial.match(/\.dc-frost-colored--asserted\.dc-frost-colored--preset-gradient:not\(\.frost-colored\) \{([\s\S]*?)\n\}/)?.[1] ?? ''
  assert.match(coloredMaterial, /--dc-frost-colored-preset-rim:[\s\S]*?conic-gradient\([\s\S]*?\) border-box;/)
  assert.match(presetActive, /border-color: transparent;/)
  assert.match(presetActive, /padding-box[\s\S]*?var\(--dc-frost-colored-preset-rim\);/)
  assert.doesNotMatch(coloredMaterial, /::(?:before|after)|(?:^|[;{]\s*)mask(?:-image)?\s*:|border-image\s*:|box-shadow\s*:[^;}]*\binset\b/m)

  // Le focus remplace ce même rim ; il n'ajoute ni outline ni seconde arête.
  assert.match(coloredMaterial, /\.dc-frost-colored:not\(\.frost-colored\):focus-visible[\s\S]*?border-color: var\(--dc-gray-255-000\) !important/)
  assert.match(coloredMaterial, /dc-frost-colored--preset-gradient:not\(\.frost-colored\):focus-visible[\s\S]*?--dc-frost-colored-preset-rim: linear-gradient\(var\(--dc-gray-255-000\), var\(--dc-gray-255-000\)\) border-box;[\s\S]*?border-color: transparent !important;/)
  assert.match(coloredMaterial, /\.dc-frost-colored\.dc-frost-colored--danger:not\(\.frost-colored\):focus-visible \{[\s\S]*?border-color: var\(--dc-gray-255-000\) !important/)
})

test('the covered pilot equipment grid is derived only from slotSize and the functional gap', () => {
  const catalog = read('packages/dofus-companion-ui/src/catalog/UiCatalog.vue')
  const helper = read('packages/dofus-companion-ui/src/catalog/labs/equipmentGridCandidate.ts')
  const style = catalog.slice(catalog.indexOf('<style scoped>'))

  assert.deepEqual(EQUIPMENT_GRID_CANDIDATE, { slotSize: 88, gap: 8 })
  assert.deepEqual(deriveEquipmentGridGeometry(88, 8), {
    frameWidth: 376,
    frameHeight: 472,
    totalWidth: 568,
    totalHeight: 568,
  })
  assert.deepEqual(deriveEquipmentGridGeometry(76, 8), {
    frameWidth: 328,
    frameHeight: 412,
    totalWidth: 496,
    totalHeight: 496,
  })

  assert.equal(helper.match(/slotSize:\s*88/g)?.length, 1, 'the Full HD slot plateau must have one catalogue owner')
  assert.equal(helper.match(/gap:\s*8/g)?.length, 1, 'gap 8 must have one numeric owner')
  assert.equal(catalog.match(/["']--catalog-equipment-slot-size["']\s*:/g)?.length, 1, 'the CSS slot variable must have one owner')
  assert.equal(catalog.match(/["']--catalog-equipment-gap["']\s*:/g)?.length, 1, 'the CSS gap variable must have one owner')
  assert.match(catalog, /["']--catalog-equipment-gap["']\s*:\s*["']var\(--dc-space-content\)["']/)

  assert.match(style, /\.catalog-accent-candidate-figure\s*\{[\s\S]*?grid-template-columns:\s*repeat\(6,\s*var\(--catalog-equipment-slot-size\)\);[\s\S]*?grid-template-rows:\s*repeat\(6,\s*var\(--catalog-equipment-slot-size\)\);[\s\S]*?gap:\s*var\(--catalog-equipment-gap\);/)
  assert.match(style, /\.catalog-accent-candidate-liquid-frame\s*\{[\s\S]*?grid-column:\s*2\s*\/\s*span 4;[\s\S]*?grid-row:\s*1\s*\/\s*span 5;/)
  assert.doesNotMatch(style, /\b(?:376|472|568)px\b/, 'derived frame and total sizes must not be CSS layout constants')
})

test('the stable dense data composition stays autonomous and exposes only its real foundations', () => {
  const catalog = read('packages/dofus-companion-ui/src/catalog/UiCatalog.vue')
  const composition = read('packages/dofus-companion-ui/src/compositions/denseData.css')

  assert.match(catalog, /Données denses et compteurs/)
  assert.match(catalog, /COMPOSITION STABLE/)
  assert.match(catalog, /Budget disponible/)
  assert.match(catalog, /href="#foundation-type-label-ui"/)
  assert.match(catalog, /href="#foundation-type-content-ui"/)
  assert.match(catalog, /href="#foundation-text-muted"/)
  assert.match(catalog, /href="#foundation-text-primary"/)
  assert.match(catalog, /href="#foundation-numeric-tabular"/)
  assert.doesNotMatch(catalog, /Laboratoire DA — données denses et compteurs/)
  assert.doesNotMatch(catalog, /A — repères compacts|B — en-têtes affirmés|C — lignes affirmées/)
  assert.match(composition, /\.dc-dense-data-heading[\s\S]*?color: var\(--dc-gray-245-005\);[\s\S]*?font: var\(--dc-type-label\);/)
  assert.match(composition, /\.dc-dense-data-label,[\s\S]*?color: var\(--dc-gray-165-045\);[\s\S]*?font: var\(--dc-type-content\);/)
  assert.match(composition, /\.dc-dense-data-value,[\s\S]*?font-variant-numeric: tabular-nums;/)
  assert.doesNotMatch(composition, /BuildPlanner/)
})

test('the promoted header primitives have stable, neutral catalog specimens', () => {
  const catalog = read('packages/dofus-companion-ui/src/catalog/UiCatalog.vue')
  const material = read('packages/dofus-companion-ui/src/materials/frost.css')
  const fields = UI_CATALOG.find((entry) => entry.id === 'frost-field')
  const segmented = UI_CATALOG.find((entry) => entry.id === 'segmented-choice')
  const labelledNumber = UI_CATALOG.find((entry) => entry.id === 'compact-labeled-number')

  assert.equal(fields?.status, 'stable')
  assert.ok(fields?.variants.includes('text'))
  assert.equal(segmented?.status, 'stable')
  assert.equal(labelledNumber?.status, 'stable')
  assert.match(catalog, /component-field-text-\$\{theme\.id\}/)
  assert.match(catalog, /component-segmented-choice-\$\{theme\.id\}/)
  assert.match(catalog, /component-compact-labeled-number-\$\{theme\.id\}/)
  assert.match(catalog, /Option A/)
  assert.match(catalog, /Option B/)
  assert.doesNotMatch(catalog, /character-header-28-lab|level-b-anchor-lab|Niveau B — ancrage sans coque/)
  assert.doesNotMatch(catalog, /Homme \/ Femme/)
  assert.match(material, /input\.dc-frost-field--text \{[\s\S]*?height: var\(--dc-control-compact-height\);[\s\S]*?border-radius: var\(--dc-radius-compact\);[\s\S]*?box-shadow: none;/)
  assert.match(material, /\.dc-segmented-choice \{[\s\S]*?height: var\(--dc-control-compact-height\);[\s\S]*?overflow: hidden;/)
  assert.match(material, /\.dc-compact-labeled-number \{[\s\S]*?grid-template-columns: minmax\(0, 1fr\) var\(--dc-field-number-dense-capacity-3-width\);/)
})

test('only real common foundations are navigable from component contracts', () => {
  const knownStatuses = new Set(['stable', 'candidate', 'experimental', 'legacy', 'uncertain', 'reference', 'deferred', 'component-specific'])
  const themeCss = read('packages/dofus-companion-ui/src/tokens/theme.css')

  assert.ok(UI_FOUNDATIONS.length >= 15)
  assert.ok(!UI_FOUNDATIONS.some((entry) => ['frost-action-shadow', 'action-icon-size', 'action-pressed', 'action-transition', 'space-compact-inset'].includes(entry.id)))
  for (const foundation of UI_FOUNDATIONS) {
    assert.ok(knownStatuses.has(foundation.status), `unknown foundation status: ${foundation.id}`)
    assert.ok(foundation.name && foundation.role && foundation.scope && foundation.sourceName && foundation.sourceReference)
    if (foundation.token) assert.match(themeCss, new RegExp(foundation.token.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')))
  }

  for (const [contractId, lines] of Object.entries(UI_CATALOG_CONTRACTS)) {
    let previousIndex = -1
    for (const line of lines) {
      const index = CATALOG_CONTRACT_ORDER.indexOf(line.section)
      assert.ok(index >= previousIndex, `${contractId} breaks canonical order at ${line.label}`)
      previousIndex = index
      if (line.trace === 'foundation') {
        assert.ok(line.foundationId, `${contractId}/${line.label} misses its foundation`)
        assert.ok(UI_FOUNDATION_BY_ID.has(line.foundationId!), `${contractId}/${line.label} references an unknown foundation`)
      } else {
        assert.equal(line.foundationId, undefined, `${contractId}/${line.label} promotes a non-foundation`)
        assert.ok(line.value, `${contractId}/${line.label} misses its explicit provenance`)
      }
    }
  }
  assert.match(UI_CATALOG_CONTRACTS.actionText.find((line) => line.label === 'Gap icône / libellé')?.value ?? '', /sans en consommer la sémantique/)
  assert.match(UI_CATALOG_CONTRACTS.contextMenu.find((line) => line.label === 'Position')?.value ?? '', /non liée au groupe fonctionnel compact/)
  assert.match(UI_CATALOG_CONTRACTS.compactRack.find((line) => line.label === 'Inset visuel enfant')?.value ?? '', /1 px \+ padding CSS 2 px/)
  assert.match(UI_CATALOG_CONTRACTS.denseStatReadout.find((line) => line.label === 'Micro-gap inline partagé')?.value ?? '', /--dc-dense-inline-gap: 4 px[\s\S]*Allocation[\s\S]*sans devenir une fondation globale/)
  assert.equal(UI_FOUNDATION_BY_ID.get('space-dense'), undefined)
  assert.equal(UI_FOUNDATION_BY_ID.get('space-content')?.token, '--dc-space-content')
})

test('registry entries expose only their actual shared foundations', () => {
  for (const entry of UI_CATALOG) {
    for (const foundationId of entry.foundationRefs) assert.ok(UI_FOUNDATION_BY_ID.has(foundationId), `${entry.id} references an unknown foundation ${foundationId}`)
  }
  assert.deepEqual(UI_CATALOG.find((entry) => entry.id === 'frost-compact-rack')?.foundationRefs.includes('space-content'), false)
  assert.ok(UI_CATALOG.find((entry) => entry.id === 'context-menu')?.foundationRefs.includes('space-content'))
  assert.equal(UI_CATALOG.find((entry) => entry.id === 'context-menu')?.status, 'stable')
  assert.equal(UI_CATALOG.find((entry) => entry.id === 'menu-action')?.status, 'stable')
  const coloredFrost = UI_CATALOG.find((entry) => entry.id === 'frost-colored')
  assert.deepEqual(coloredFrost?.allowedProps, ['profile', 'accentLevel', 'pressed', 'pressable', 'semanticState', 'radius'])
  assert.ok(coloredFrost?.states.includes('tinted'))
  assert.ok(coloredFrost?.states.includes('asserted'))
  assert.ok(coloredFrost?.states.includes('danger-masks-identity-topology-and-suspends-emitter'))
  assert.ok(!coloredFrost?.allowedProps.includes('active'))
  assert.ok(!coloredFrost?.allowedProps.includes('emitter'), 'emission is derived exclusively from asserted')
})

test('canonical typography, Action shadow, Frost Overlay opacity and tooltip composition are explicit', () => {
  const tokens = read('packages/dofus-companion-ui/src/tokens/theme.css')
  const material = read('packages/dofus-companion-ui/src/materials/frost.css')
  const catalogContracts = read('packages/dofus-companion-ui/src/catalog/contracts.ts')

  assert.match(tokens, /--dc-type-label: 800 14px\/1 var\(--dc-font-ui\)/)
  assert.match(tokens, /--dc-type-content: 700 12px\/1 var\(--dc-font-ui\)/)
  assert.match(tokens, /--dc-frost-action-shadow: 0 3px 8px rgb\(0 0 0 \/ 6%\)/)
  assert.match(tokens, /--dc-frost-overlay-opacity: \.90/)
  assert.match(material, /color-mix\(in srgb, var\(--dc-gray-030-240\) calc\(var\(--dc-frost-overlay-opacity\) \* 100%\), transparent\)/)
  assert.match(material, /:root\[data-theme='light'\] \.dc-frost-panel:not\(\.frost-subpanel\)[\s\S]*?box-shadow: 0 4px 11px rgb\(0 0 0 \/ 8%\)/)
  assert.match(material, /\.dc-frost-tooltip:not\(\.frost-tooltip\) \{[\s\S]*?font: var\(--dc-type-content\);[\s\S]*?line-height: 1\.5;/)
  assert.match(catalogContracts, /Hérite actuellement de DcFrostPanel/)
  assert.match(catalogContracts, /foundation\('typography', 'Libellé texte', 'type-content-ui'\)/)
})

test('Search remains represented through its actual Quasar adapter', () => {
  const catalog = read('packages/dofus-companion-ui/src/catalog/UiCatalog.vue')
  const app = read('src/App.vue')
  const adapter = read('packages/dofus-companion-ui/src/adapters/DcQuasarFieldAdapter.vue')
  assert.match(catalog, /<DcQuasarFieldAdapter\s+v-model="catalogSearchQuery\[theme\.id\]"\s+variant="search"\s+dense\s+standout\s+clearable/)
  assert.match(app, /<DcQuasarFieldAdapter\s+ref="searchField"\s+v-model="query"\s+variant="search"/)
  assert.match(app, /<DcQuasarFieldAdapter\s+v-model="librarySearchQuery"\s+variant="search"/)
  assert.match(adapter, /defineExpose\(\{ focus, blur \}\)/)
})
