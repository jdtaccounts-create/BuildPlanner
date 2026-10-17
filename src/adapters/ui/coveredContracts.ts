/**
 * Certification consommateur BuildPlanner.
 *
 * Ce registre reste volontairement hors de @dofus-companion/ui : il documente
 * les occurrences applicatives déjà COVERED et les contrats communs qu'elles
 * consomment. Le package commun ne l'importe jamais.
 */
export const BUILDPLANNER_COVERED_CONTRACTS = [
  // Search globale / par slot : COMPOSITION COVERED sur l'arbre actuel audité.
  // Ownership par composition, sans réenregistrer les descendants Item Card
  // ni le portal de tooltips simples déjà certifiés. Les B métier restent
  // locaux justifiés ; Replace global (dont sa fiche équipée legacy), Conflicts,
  // surfaces riches et Library exclus. Le chooser Replace autonome est certifié
  // séparément par ses occurrences Liquid Overlay et action ci-dessous.
  {
    consumerId: 'search-slot-workspace',
    contractId: 'workspace-overlay',
    sourceFile: 'src/App.vue',
    marker: '<DcWorkspaceOverlay v-if="showSlotPicker" ref="searchWorkspace" class="search-choice-workspace"',
  },
  {
    consumerId: 'search-global-workspace',
    contractId: 'workspace-overlay',
    sourceFile: 'src/App.vue',
    marker: '<DcWorkspaceOverlay v-else-if="showGlobalSearchResults" ref="searchWorkspace" class="search-choice-workspace"',
  },
  {
    consumerId: 'search-slot-results-scroll',
    contractId: 'scroll-area',
    sourceFile: 'src/App.vue',
    marker: '<DcScrollArea ref="searchScrollArea" class="search-results-scroll-viewport" label="Résultats de recherche compatibles" visual-cue="edge-fade"',
  },
  {
    consumerId: 'search-global-results-scroll',
    contractId: 'scroll-area',
    sourceFile: 'src/App.vue',
    marker: '<DcScrollArea ref="searchScrollArea" class="search-results-scroll-viewport" label="Résultats de recherche globale" visual-cue="edge-fade"',
  },
  {
    consumerId: 'overview-frost-panels',
    contractId: 'frost-panel',
    sourceFile: 'src/App.vue',
    marker: '<DcFrostPanel class="overview-stats-card overview-stats-top dc-dense-stat-readout dc-dense-stat-readout__grid">',
  },
  {
    consumerId: 'library-quasar-actions',
    contractId: 'frost-action',
    sourceFile: 'src/App.vue',
    marker: '<DcQuasarActionAdapter',
  },
  {
    consumerId: 'library-search-and-allocation-number',
    contractId: 'frost-field',
    sourceFile: 'src/App.vue',
    marker: '<DcField',
  },
  {
    consumerId: 'library-tag-controls',
    contractId: 'frost-compact-control',
    sourceFile: 'src/App.vue',
    marker: 'class="build-tag-control frost-button dc-library-tag-control"',
  },
  // Tags actifs est une composition applicative STABLE / COVERED : sa coque
  // et ses contrôles consomment les contrats communs sans créer de primitive
  // package propre à cette grille métier.
  {
    consumerId: 'active-build-tags-shell',
    contractId: 'frost-panel',
    sourceFile: 'src/App.vue',
    marker: '<DcFrostPanel class="active-build-tags-panel">',
  },
  {
    consumerId: 'active-build-tags-controls',
    contractId: 'frost-compact-control',
    sourceFile: 'src/App.vue',
    marker: 'class="build-tag-control dc-active-build-tag-control"',
  },
  {
    consumerId: 'library-filter-rack',
    contractId: 'frost-compact-rack',
    sourceFile: 'src/App.vue',
    marker: '<DcCompactRack',
  },
  {
    consumerId: 'character-class-rack',
    contractId: 'frost-compact-rack',
    sourceFile: 'src/App.vue',
    marker: '<DcCompactRack class="class-picker" aria-label="Classe du personnage">',
  },
  {
    consumerId: 'character-class-controls',
    contractId: 'frost-compact-control',
    sourceFile: 'src/App.vue',
    marker: ':aria-pressed="build.classKey === characterClass.key"',
  },
  {
    consumerId: 'global-simple-tooltip-portal',
    contractId: 'frost-tooltip',
    sourceFile: 'src/App.vue',
    marker: ':is="appTooltip.text.includes(\'\\n\') ? \'div\' : DcTooltip"',
  },
  {
    consumerId: 'quick-characteristic-menu',
    contractId: 'context-menu',
    sourceFile: 'src/App.vue',
    marker: '<DcContextMenu',
  },
  {
    consumerId: 'contextual-menu-actions',
    contractId: 'menu-action',
    sourceFile: 'src/App.vue',
    marker: '<DcMenuAction',
  },
  {
    consumerId: 'repetitive-dense-data-panels',
    contractId: 'dense-data',
    sourceFile: 'src/App.vue',
    marker: 'dc-dense-data-heading',
  },
  // Allocation est une composition applicative STABLE / COVERED assemblée
  // depuis ces contrats communs. Elle ne crée pas de contrat package propre et
  // ne consomme pas le contrat complet dense-stat-readout.
  {
    consumerId: 'characteristic-allocation-shell',
    contractId: 'frost-panel',
    sourceFile: 'src/App.vue',
    marker: '<DcFrostPanel class="characteristic-allocation">',
  },
  {
    consumerId: 'characteristic-allocation-dense-data',
    contractId: 'dense-data',
    sourceFile: 'src/App.vue',
    marker: 'class="allocation-column-heading dc-dense-data-heading"',
  },
  {
    consumerId: 'characteristic-allocation-number-fields',
    contractId: 'frost-field',
    sourceFile: 'src/App.vue',
    marker: 'class="allocation-input"',
  },
  {
    consumerId: 'characteristic-allocation-quick-action',
    contractId: 'frost-action',
    sourceFile: 'src/App.vue',
    marker: 'class="allocation-quick-actions-trigger"',
  },
  {
    consumerId: 'four-dense-stat-readouts',
    contractId: 'dense-stat-readout',
    sourceFile: 'src/App.vue',
    marker: 'dc-dense-stat-readout',
  },
  // Forgemagie globale est une composition applicative COVERED : sa coque et
  // son scroll réemploient les contrats communs, tandis que ses états Exo /
  // Overmage / Undermage demeurent des sémantiques métier BuildPlanner.
  {
    consumerId: 'global-forgemagie-shell',
    contractId: 'frost-panel',
    sourceFile: 'src/App.vue',
    marker: '<DcFrostPanel class="stat-group global-forgemagie-panel">',
  },
  {
    consumerId: 'global-forgemagie-scroll',
    contractId: 'scroll-area',
    sourceFile: 'src/App.vue',
    marker: '<DcScrollArea ref="globalForgemagieScrollArea" class="global-forgemagie-scroll" axis="vertical" :gap="8" :viewport-tabbable="false"',
  },
  {
    consumerId: 'quick-exotic-toggles-colored-frost',
    contractId: 'frost-colored',
    sourceFile: 'src/App.vue',
    marker: ':profile="quickExoticAccentProfile(bonus.key)"',
  },
  {
    consumerId: 'character-equipment-item-slots-colored-frost',
    contractId: 'frost-colored',
    sourceFile: 'src/App.vue',
    marker: ':semantic-state="slotHasConditionIssues(slot.key) ? \'danger\' : undefined"',
  },
  {
    consumerId: 'character-header-build-name',
    contractId: 'frost-field',
    sourceFile: 'src/App.vue',
    marker: '<DcField\n                v-model="inlineBuildName"',
  },
  {
    consumerId: 'character-header-gender',
    contractId: 'segmented-choice',
    sourceFile: 'src/App.vue',
    marker: '<DcSegmentedChoice',
  },
  {
    consumerId: 'character-header-level',
    contractId: 'compact-labeled-number',
    sourceFile: 'src/App.vue',
    marker: '<DcCompactLabeledNumber class="character-header-level">',
  },
  {
    consumerId: 'character-condition-issues-trigger',
    contractId: 'frost-action',
    sourceFile: 'src/App.vue',
    marker: '<DcAction\n              v-if="hasConditionIssues"',
  },
  {
    consumerId: 'character-condition-issues-scroll',
    contractId: 'scroll-area',
    sourceFile: 'src/App.vue',
    marker: '<DcScrollArea class="condition-issues-list" visual-cue="edge-fade" label="Liste des problèmes de conditions">',
  },
  {
    consumerId: 'character-condition-issues-overlay-shell',
    contractId: 'overlay-dialog',
    sourceFile: 'src/App.vue',
    marker: '<DcOverlayDialog ref="conditionIssueDialogElement" class="condition-issues-dialog"',
  },
  {
    consumerId: 'item-set-add-selection-action',
    contractId: 'frost-action',
    sourceFile: 'src/App.vue',
    marker: 'label="Ajouter la sélection"',
  },
  // Bonus Pano: complete composition audited A/B, C=0 / D=0. Image filters
  // belong to the raster descendant; material shells remain unfiltered.
  {
    consumerId: 'bonus-pano-cards',
    contractId: 'frost-colored',
    sourceFile: 'src/App.vue',
    marker: 'class="set-bonus-card"',
  },
  {
    consumerId: 'bonus-pano-item-shells',
    contractId: 'frost-colored',
    sourceFile: 'src/App.vue',
    marker: 'class="set-bonus-item"',
  },
  {
    consumerId: 'bonus-pano-stat-lines',
    contractId: 'dense-stat-line',
    sourceFile: 'src/App.vue',
    marker: 'class="dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-4"',
  },
  {
    consumerId: 'bonus-pano-scroll-left',
    contractId: 'scroll-area',
    sourceFile: 'src/App.vue',
    marker: '<DcScrollArea class="set-bonus-scroll-viewport" label="Bonus de panoplie gauche" visual-cue="edge-fade">',
  },
  {
    consumerId: 'bonus-pano-scroll-right',
    contractId: 'scroll-area',
    sourceFile: 'src/App.vue',
    marker: '<DcScrollArea class="set-bonus-scroll-viewport" label="Bonus de panoplie droite" visual-cue="edge-fade">',
  },
  // Seul le chooser de destination depuis Search globale est COMPOSITION
  // COVERED. SearchRichItemCard garde son ownership certifié existant ; le
  // contrat expérimental partagé item-card n'est pas promu ici.
  {
    consumerId: 'replace-destination-chooser-shell',
    contractId: 'liquid-overlay',
    sourceFile: 'src/App.vue',
    marker: '<DcLiquidOverlay :ref="setEquipmentReplacementDialogRoot" class="equipment-replacement-card"',
  },
  {
    consumerId: 'replace-destination-chooser-close-action',
    contractId: 'frost-action',
    sourceFile: 'src/App.vue',
    marker: '<DcQuasarActionAdapter class="item-set-dialog-close" density="dense" flat icon="close" aria-label="Annuler le remplacement"',
  },
] as const
