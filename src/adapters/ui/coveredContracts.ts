/**
 * Certification consommateur BuildPlanner.
 *
 * Ce registre reste volontairement hors de @dofus-companion/ui : il documente
 * les occurrences applicatives déjà COVERED et les contrats communs qu'elles
 * consomment. Le package commun ne l'importe jamais.
 */
export const BUILDPLANNER_COVERED_CONTRACTS = [
  {
    consumerId: 'overview-frost-panels',
    contractId: 'frost-panel',
    sourceFile: 'src/App.vue',
    marker: '<DcFrostPanel class="overview-stats-card overview-stats-top">',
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
    consumerId: 'library-and-active-tags',
    contractId: 'frost-compact-control',
    sourceFile: 'src/App.vue',
    marker: '<DcCompactControl',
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
    marker: '<DcScrollArea class="condition-issues-list" axis="vertical" :gap="14" label="Liste des problèmes de conditions">',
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
] as const
