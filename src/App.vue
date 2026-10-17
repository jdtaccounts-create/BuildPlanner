<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch, type ComponentPublicInstance } from 'vue'
import { DcAction, DcColoredFrost, DcCompactControl, DcCompactLabeledNumber, DcCompactRack, DcContextMenu, DcField, DcFrostPanel, DcLiquidOverlay, DcMenuAction, DcOverlayDialog, DcWorkspaceOverlay, DcQuasarFieldAdapter, DcScrollArea, DcSegmentedChoice, DcTooltip, createDcActiveSurfaceStack, positionDcContextMenu, resolveDcDenseStatState, type AccentLevel, type AccentProfile, type DcActiveSurfaceOptions, type DcActiveSurfaceRegistration } from '@dofus-companion/ui'
import { startSimpleTooltipGeometry, usesInternalRadiusContextualTooltip, usesSimpleTooltipGeometry } from './adapters/ui/simpleTooltipGeometry'
import DcQuasarActionAdapter from './adapters/ui/DcQuasarActionAdapter.vue'
import { Notify } from 'quasar'
import { getCurrentWindow, type Window as TauriWindow } from '@tauri-apps/api/window'
import {
  ALLOCATABLE_CHARACTERISTICS,
  BUILD_SLOTS,
  buildStats,
  characterBaseHitPoints,
  characteristicAllocationCost,
  characteristicAllocationTotal,
  characteristicPointsForLevel,
  characteristicThresholdBonus,
  createEmptyBuildState,
  createEquipmentSearchIndex,
  equippedItems,
  equippedSetBonusCount,
  itemEffectKey,
  itemForgemagieExoticCharacteristicId,
  itemForgemagieExoticKey,
  itemCompatibleSlots,
  normalizeBuildState,
  replaceBuildItemInSlot,
  resolveEquipmentSlot,
  searchEquipment,
  selectedSetBonuses,
  slotForKey,
  type BuildSlot,
  type BuildStat,
} from './domain/build'
import { BUILD_TAG_GROUPS, buildDisplayTags, cloneBuildState, createBuildLibraryWorkspace, createSavedBuild, normalizeBuildLibraryWorkspace, renameSavedBuild, sameBuildState, updateSavedBuild, updateSavedBuildTags } from './domain/library'
import { normalizeText } from './domain/catalog'
import { parseItemSearchQuery } from './domain/itemSearchQuery'
import { itemSetAdditionConflicts as getItemSetAdditionConflicts, itemSetAdditionApplicable, prepareFastItemSetAddition, initialItemSetResolutionChoices, toggleItemSetRingCandidate, chooseItemSetResolutionOption, itemSetResolutionOptionAvailable, resolveItemSetAddition, type ItemSetAdditionPlan, type ItemSetRingCandidate, type ItemSetResolutionChoices, type ItemSetResolutionDecision, type ItemSetResolutionOption } from './domain/itemSetAddition'
import { projectItemDescription } from './domain/itemDescription'
import { createItemSpellReferenceIndex, hasItemSpellModifiers, projectItemSpellModifiers, type ItemSpellReferenceIndex } from './domain/itemSpellModifiers'
import { characteristicLabel } from './domain/characteristicLabels'
import { characteristicLabelWithUnit, denseCharacteristicUsesPercent } from './domain/characteristicUnits'
import { characteristicSearchAliases } from './domain/characteristicSearchAliases'
import { createBuildSharePayload, decodeBuildShare, encodeBuildShare, type BuildSharePayload } from './domain/share'
import type { AllocatableCharacteristic, BuildLibraryWorkspace, BuildState, BuildTagId, CatalogData, CatalogItem, Characteristic, EffectDefinition, ExoticBonus, ItemEffect, ItemSpecialEffect, SavedBuild } from './domain/types'
import { loadCatalogData } from './data/repository'
import { loadSpellCatalog } from './data/spellCatalog'
import DofusCharacterRenderer from './components/DofusCharacterRenderer.vue'
import LiquidGlassLayer from './components/LiquidGlassLayer.vue'
import SpellSimulator from './components/SpellSimulator.vue'
import SearchRichItemCard from './components/SearchRichItemCard.vue'
import ItemSpellModifierList from './components/ItemSpellModifierList.vue'
import { compactItemSpellModifier, ITEM_SPELL_MODIFIER_ICON_FILES } from './compositions/itemSpellModifierPresentation'
import SearchQuickFilters from './components/SearchQuickFilters.vue'
import SearchTypeFilters from './components/SearchTypeFilters.vue'
import { readUiReferencePixels, useBuildGeometry } from './compositions/useBuildGeometry'
import { deriveSearchCardRowGeometry, distributePixelRemainder } from './compositions/buildGeometry'
import { cycleSearchTypeFilter, geometryQuickFilterColumns, hasCompleteQuickFilterInventory, matchesSearchTypeFilter, quickTypeFilters, searchTypeFilterState } from './compositions/searchQuickFilters'
import { fullSearchLevelRange, clampSearchLevelRange, stepSearchLevelRange, matchesSearchLevelRange, type SearchLevelBound } from './compositions/searchLevelRange'
import { clickCharacteristicFilter, normalizeCharacteristicFilterState, wheelCharacteristicFilter, type CharacteristicFilterState } from './compositions/characteristicFieldButton'
import { AppTooltipInteraction } from './compositions/appTooltipInteraction'
import { searchWeaponInformation, searchNeedsConditionExpression, searchStatSemantics, type SearchRichChoice } from './compositions/searchRichChoice'
import { searchWeaponEffect, searchWeaponIconFile } from './compositions/searchWeaponEffect'
import { STAT_ICON_FILES, localStatIconUrl, standardStatIconUrl } from './compositions/statIcons'
import { deriveConditionIssueColumns, deriveConditionIssueGridLayout } from './compositions/conditionIssueGrid'
import { packMeasuredSetBonusCards } from './compositions/setBonusLayout'
// Temporary D1 comparison; disabled unless explicitly requested by the DEV process.
import { bonusSurfaceComparisonEnabled } from './dev/bonusPanoSurfaceComparison'
import { checkCatalogStatus, ESTIMATED_IMAGE_BYTES, type SyncEndpoint, type SyncProgressEvent } from './data/sync'
import {
  acquireSharedSyncLock,
  heartbeatSharedSyncLock,
  loadCachedImagesForIds,
  loadCharacteristicIcons,
  loadEffectIcons,
  loadBuildLibraryWorkspace,
  loadPlannerState,
  loadSharedJson,
  readSharedSyncLock,
  releaseSharedSyncLock,
  saveBuildLibraryWorkspace,
  savePlannerState,
  type SharedSyncLock,
} from './data/storage'

// Canonical product geometry consumes the public UI reference metrics.
const { style: buildGeometryStyle, uiStyle: uiGeometryStyle, header: buildGeometryHeader } = useBuildGeometry()
const data = shallowRef<CatalogData | null>(null)
const characteristics = ref<Characteristic[]>([])
const effectDefinitions = ref<EffectDefinition[]>([])
const triggeredItemSpecialEffects = shallowRef<Map<number, ItemSpecialEffect>>(new Map())
let triggeredItemSpecialEffectsLoad: Promise<void> | null = null
const itemSpellReferences = shallowRef<ItemSpellReferenceIndex | null>(null)
const itemSpellCatalogFailed = ref(false)
let itemSpellReferencesLoad: Promise<void> | null = null
const build = ref<BuildState>(createEmptyBuildState())
const characterLevel = computed(() => Math.max(1, Math.min(200, Number(build.value.characterLevel || 200))))
const buildWorkspace = shallowRef<BuildLibraryWorkspace>(createBuildLibraryWorkspace())
const activeBuildId = ref<string | null>(null)
const buildLibraryOpen = ref(false)
const spellSimulatorOpen = ref(false)
const appliedBuildModifiers = ref<AppliedBuildModifier[]>([])
const librarySearchQuery = ref('')
const libraryTagFilters = ref<BuildTagId[]>([])
const libraryBudgetFilters = ref<Partial<Record<LibraryBudgetFilterKey, LibraryBudgetFilterValue>>>({})
const conditionIssueDialogOpen = ref(false)
const conditionIssueMeasurementRevision = ref(0)
const conditionIssueViewportWidth = ref(typeof window === 'undefined' ? 1920 : window.innerWidth)
type ConditionIssueLayoutElement = HTMLElement | { $el?: HTMLElement } | null
const conditionIssueDialogElement = ref<ConditionIssueLayoutElement>(null)
const conditionIssueGridElement = ref<HTMLElement | null>(null)
const buildNameDialogOpen = ref(false)
const buildNameDialogMode = ref<'save' | 'rename'>('save')
const buildNameDraft = ref('')
const buildNameDialogTargetId = ref<string | null>(null)
const inlineBuildName = ref('')
const searchField = ref<{ focus?: () => void } | null>(null)
const searchRow = ref<HTMLElement | null>(null)
const searchWorkspace = ref<InstanceType<typeof DcWorkspaceOverlay> | null>(null)
const searchFocusReturnTarget = shallowRef<HTMLElement | null>(null)
const searchFocusReturnSlotKey = ref<string | null>(null)
const searchFocusReturnMode = ref<'field' | 'slot'>('field')
let suppressSearchOpenOnFocus = false

const unsavedBuildDialogOpen = ref(false)
const deleteBuildDialogOpen = ref(false)
const pendingDeleteBuildId = ref<string | null>(null)
const importBuildDialogOpen = ref(false)
const pendingImportedBuild = ref<BuildSharePayload | null>(null)
const pendingImportAfterSave = ref(false)
const query = ref('')
const searchOpen = ref(false)
const suspendGlobalSearchForReplacement = computed(() => Boolean(
  pendingEquipmentReplacement.value
  && searchOpen.value
  && !activeSlot.value
))
const searchVisibleLimit = ref(72)
const searchScrollArea = ref<InstanceType<typeof DcScrollArea> | null>(null)
const searchHeaderHost = ref<HTMLElement | null>(null)
watch(searchHeaderHost, async (host) => {
  if (!host) return
  await nextTick()
  // Teleport preserves the input instance; reattach its focus after the DOM move.
  if (activeSurfaceStack.ownsInteraction('search')) searchField.value?.focus?.()
})

const includedItemSearchTypes = ref(new Set<string>())
const excludedItemSearchTypes = ref(new Set<string>())

const itemSearchStatMinimums = ref<Record<string, number>>({})
const itemSearchExcludedStatKeys = ref<string[]>([])
const searchLevelRange = ref(fullSearchLevelRange(characterLevel.value))
watch(characterLevel, (level, previousLevel) => {
  const range = searchLevelRange.value
  const followsBuild = level > previousLevel && range.max === previousLevel
  searchLevelRange.value = clampSearchLevelRange(followsBuild ? { ...range, max: level } : range, level)
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
}, { flush: 'sync' })
const activeSlotKey = ref<string | null>(null)
const replaceDestinationSlotKey = ref<string | null>(null)
const slotHoverPreview = ref<{ slotKey: string | null; item: CatalogItem; top: number; left: number; centered: boolean } | null>(null)
const activeItemSetId = ref<number | null>(null)
const activeItemSetSelection = ref<number[]>([])
const itemSetOpenedFromReplacement = ref(false)
const activeItemSetDialogCard = ref<HTMLElement | null>(null)
const pendingItemSetAddition = ref<ItemSetAdditionPlan | null>(null)
const pendingItemSetSource = ref<{ id: number; selection: number[]; openedFromReplacement: boolean } | null>(null)
const itemSetConflictChoices = ref<ItemSetResolutionChoices>({})
const itemSetRingSelection = ref<number[]>([])
const itemSetConflictDialogCard = ref<HTMLElement | null>(null)
function setConflictDialogRoot(element: Element | ComponentPublicInstance | null): void {
  itemSetConflictDialogCard.value = element && '$el' in element ? element.$el : element as HTMLElement | null
}
const pendingEquipmentReplacement = ref<PendingEquipmentReplacement | null>(null)
const equipmentReplacementDialogCard = ref<HTMLElement | null>(null)
function setEquipmentReplacementDialogRoot(element: Element | ComponentPublicInstance | null): void {
  const root = element && '$el' in element ? element.$el : element
  equipmentReplacementDialogCard.value = root instanceof HTMLElement ? root : null
}
const equipmentReplacementDialogHeight = ref<number | null>(null)
const equipmentReplacementLayout = shallowRef<{ left: number; top: number; width: number; titleWidth: number; headerTracks: string } | null>(null)
let equipmentReplacementLayoutFrame = 0
let equipmentReplacementLayoutRevision = 0
let equipmentReplacementContentObserver: ResizeObserver | undefined
const equipmentReplacementContentSizes = new Map<Element, string>()
const equipmentReplacementDialogOpener = shallowRef<HTMLElement | null>(null)
const itemSetFlowOpener = shallowRef<HTMLElement | null>(null)
// One interaction authority for the app. These handles only bind Vue roots to
// its public lifecycle; modal order/focus/gesture routing live in the shared UI.
const activeSurfaceStack = createDcActiveSurfaceStack(document)
type MigratedSurfaceId = 'search' | 'panoplie' | 'replace' | 'conflicts'
const activeSurfaceRegistrations: Partial<Record<MigratedSurfaceId, DcActiveSurfaceRegistration>> = {}
let passiveTooltipEscapeHeld = false
let itemSetResolutionLock = false
const forgemagieMode = ref(false)
const clearBuildMenuOpen = ref(false)
const clearBuildMenuAnchor = ref<HTMLElement | null>(null)
const clearBuildMenuPosition = ref({ top: 0, left: 0, width: 0, height: 0 })
const allocationQuickActionsOpen = ref(false)
const allocationQuickActionsAnchor = ref<HTMLElement | null>(null)
const allocationQuickActionsPosition = ref({ top: 0, left: 0, width: 0, height: 0 })
const savedBuildMenuOpen = ref(false)
const savedBuildMenuAnchor = ref<HTMLElement | null>(null)
const savedBuildMenuBuildId = ref<string | null>(null)
const savedBuildMenuPosition = ref({ top: 0, left: 0, width: 0, height: 0 })
type ContextMenuElementRef = HTMLElement | { $el?: HTMLElement } | null
type ContextMenuPosition = { top: number; left: number; width: number; height: number }
const clearBuildMenuElement = ref<ContextMenuElementRef>(null)
const allocationQuickActionsMenuElement = ref<ContextMenuElementRef>(null)
const savedBuildMenuElement = ref<ContextMenuElementRef>(null)
const theme = ref<'dark' | 'light'>('dark')
const tauriWindowMaximized = ref(false)
const tauriWindowShellReady = ref(false)
const loading = ref(true)
const status = ref('Chargement des données locales...')
const cachedImageUrls = ref<Map<number, string>>(new Map())
const cachedStatIconUrls = ref<Map<string, string>>(new Map())
const cachedEffectIconUrls = ref<Map<string, string>>(new Map())
const appUpdate = shallowRef<any>(null)
const showAppUpdatePrompt = ref(false)
const checkingAppUpdate = ref(false)
const installingAppUpdate = ref(false)
const appUpdateProgress = ref('')
const appTooltip = ref<{ text: string; iconUrl: string; x: number; y: number; canonical?: boolean } | null>(null)
const appTooltipTarget = ref<HTMLElement | null>(null)
const programmaticTooltipFocusTargets = new WeakSet<HTMLElement>()
const appTooltipInteraction = new AppTooltipInteraction((target) => {
  if (appTooltipTarget.value === target) hideAppTooltip()
})
let simpleTooltipGeometry: ReturnType<typeof startSimpleTooltipGeometry> | undefined
const characterCanvas = ref<HTMLCanvasElement | null>(null)
const characterLayout = ref<HTMLElement | null>(null)
const characterLayoutSnapX = ref(0)
const characteristicPanel = ref<HTMLElement | null>(null)
const statBoardList = ref<HTMLElement | null>(null)
const globalForgemagieScrollArea = ref<{ readonly viewportElement: HTMLElement | null } | null>(null)
const characteristicPanelHasScroll = ref(false)
const statBoardListHasScroll = ref(false)
const globalForgemagieColumnCapacity = ref(0)
const characterLevelDraft = ref<string | null>(null)
const numericDrafts = ref<Record<string, string>>({})
const exoticCharacteristicDraft = ref<number | null>(null)
const exoticValueDraft = ref('')
const exoticCharacteristicPickerOpen = ref(false)
let saveStateTimer: number | undefined
let buildWorkspaceHydrated = false
let panelOverflowFrame: number | undefined

let removeTauriWindowShellListeners: Array<() => void> = []
let tauriAppWindow: TauriWindow | undefined
let slotHoverPreviewTimer: number | undefined

const quantityFormatter = new Intl.NumberFormat('fr-FR')
const byteFormatter = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const FORCE_FULL_SYNC_KEY = 'buildplanner-force-full-sync'
const FORCE_FULL_SYNC_PARAM = 'forceFullSync'
const EXTERNAL_SYNC_IDLE_CONFIRM_MS = 3500
const GLOBAL_SEARCH_BATCH_SIZE = 72

type ItemSearchFilterGroupId = 'equipment' | 'dofus' | 'companion' | 'weapon'

interface ItemSearchFilterGroup {
  id: ItemSearchFilterGroupId
  label: string
}

interface ItemSearchTypeFilter {
  key: string
  label: string
  icon: string
  representative: CatalogItem
}

interface ItemSearchStatFilter {
  key: string
  label: string
  iconFile: string
  effectId?: number
}

const ITEM_SEARCH_FILTER_GROUPS: ItemSearchFilterGroup[] = [
  { id: 'equipment', label: 'Équipements' },
  { id: 'dofus', label: 'Dofus / trophées / prysmaradites' },
  { id: 'companion', label: 'Familier / monture' },
  { id: 'weapon', label: 'Armes' },
]

const HIDDEN_ITEM_SEARCH_TYPE_NAMES = new Set([
  'arme magique',
])

const ITEM_SEARCH_TYPE_ORDER: Record<ItemSearchFilterGroupId, string[]> = {
  equipment: ['chapeau', 'cape', 'ceinture', 'bottes', 'amulette', 'anneau', 'bouclier'],
  dofus: ['dofus', 'prysmaradite', 'trophee'],
  companion: ['familier', 'montilier', 'dragodinde', 'muldo', 'volkorne'],
  weapon: ['arc', 'baguette', 'baton', 'dague', 'epee', 'faux', 'hache', 'lance', 'marteau', 'pelle', 'pioche', 'outil'],
}

const ITEM_SEARCH_TYPE_REPRESENTATIVES: Record<string, string> = {
  dragodinde: 'Dragodinde Amande',
  muldo: 'Muldo Amande',
  volkorne: 'Volkorne Amande',
  montilier: 'Kramkram',
  lance: 'Lance corrompue',
  pelle: 'Pelle du Professeur Xa',
  faux: 'Faux Maudite du Saigneur Guerrier',
  baguette: 'Baguette Hernelle',
  baton: 'Sceptre du Minotot',
}

const HIDDEN_ITEM_SEARCH_STAT_KEYS = new Set([
  'extraScalePercent',
  'extraScale',
])
// These are technical actions rather than equipment effects: adding a
// temporary spell and Ankarton's internal durability/use counter.
const HIDDEN_ITEM_EFFECT_IDS = new Set([722, 812])

const ITEM_SEARCH_SPECIAL_STAT_FILTERS: ItemSearchStatFilter[] = [
  { key: 'effect:795', label: 'Arme de chasse', iconFile: 'armeChasse.png', effectId: 795 },
]

interface WheelAccelerationState {
  direction: 1 | -1
  at: number
  streak: number
}

interface PendingEquipmentReplacement {
  item: CatalogItem
  candidates: Array<{ slot: BuildSlot; existing: CatalogItem }>
}

const wheelAccelerationStates = new WeakMap<EventTarget, WheelAccelerationState>()

const CHARACTER_CLASSES = [
  { key: 'feca', label: 'Féca', id: 1, symbol: 'symbol_1.png' },
  { key: 'osamodas', label: 'Osamodas', id: 2, symbol: 'symbol_2.png' },
  { key: 'enutrof', label: 'Enutrof', id: 3, symbol: 'symbol_3.png' },
  { key: 'sram', label: 'Sram', id: 4, symbol: 'symbol_4.png' },
  { key: 'xelor', label: 'Xélor', id: 5, symbol: 'symbol_5.png' },
  { key: 'ecaflip', label: 'Ecaflip', id: 6, symbol: 'symbol_6.png' },
  { key: 'eniripsa', label: 'Eniripsa', id: 7, symbol: 'symbol_7.png' },
  { key: 'iop', label: 'Iop', id: 8, symbol: 'symbol_8.png' },
  { key: 'cra', label: 'Crâ', id: 9, symbol: 'symbol_9.png' },
  { key: 'sadida', label: 'Sadida', id: 10, symbol: 'symbol_10.png' },
  { key: 'sacrieur', label: 'Sacrieur', id: 11, symbol: 'symbol_11.png' },
  { key: 'pandawa', label: 'Pandawa', id: 12, symbol: 'symbol_12.png' },
  { key: 'roublard', label: 'Roublard', id: 13, symbol: 'symbol_13.png' },
  { key: 'zobal', label: 'Zobal', id: 14, symbol: 'symbol_14.png' },
  { key: 'steamer', label: 'Steamer', id: 15, symbol: 'symbol_15.png' },
  { key: 'eliotrope', label: 'Eliotrope', id: 16, symbol: 'symbol_16.png' },
  { key: 'huppermage', label: 'Huppermage', id: 17, symbol: 'symbol_17.png' },
  { key: 'ouginak', label: 'Ouginak', id: 18, symbol: 'symbol_18.png' },
  { key: 'forgelance', label: 'Forgelance', id: 20, symbol: 'symbol_20.png' },
]
const GENDERS = [
  { key: 'male' as const, label: 'Homme', accent: 'rgb(26 184 255)' },
  { key: 'female' as const, label: 'Femme', accent: 'rgb(255 61 186)' },
]
const CHARACTER_ORIENTATIONS = [0, 1, 2, 3, 4, 5, 6, 7] as const
const LEFT_CHARACTER_SLOT_KEYS = ['amulet', 'shield', 'ring1', 'belt', 'boots']
const RIGHT_CHARACTER_SLOT_KEYS = ['hat', 'weapon', 'ring2', 'cloak', 'pet']
const DOFUS_SLOT_KEYS = ['dofus1', 'dofus2', 'dofus3', 'dofus4', 'dofus5', 'dofus6']
const SET_ACCENT_KEYS = ['amber', 'violet', 'coral', 'turquoise', 'rose', 'bronze'] as const
const SET_ACCENT_FALLBACKS: Record<(typeof SET_ACCENT_KEYS)[number], string> = {
  amber: 'rgb(232 182 72)',
  violet: 'rgb(173 138 241)',
  coral: 'rgb(235 135 101)',
  turquoise: 'rgb(66 189 178)',
  rose: 'rgb(220 121 173)',
  bronze: 'rgb(183 131 93)',
}
const QUICK_EXOTIC_ACCENTS: Record<ExoticBonus, string> = {
  actionPoints: 'rgb(58 190 255)',
  movementPoints: 'rgb(104 216 108)',
  range: 'rgb(44 190 176)',
}
function legendaryAccentProfile(): AccentProfile {
  return {
    source: 'preset-gradient',
    colors: [
      { css: 'var(--dc-legendary-cyan)' },
      { css: 'var(--dc-legendary-neutral)' },
      { css: 'var(--dc-legendary-pink)' },
    ],
  }
}
// Slots ordinaires : profil historique inchangé. Les choix du comparatif DEV
// n'affectent jamais leur surface.
const LEGENDARY_ACCENT_PROFILE = legendaryAccentProfile()

/** La dominante est calculée par l'adaptateur depuis les pièces réelles, puis
 * consommée par le contrat Frost coloré ; la carte Bonus Pano ne possède pas
 * de recette matérielle propre. */
function setBonusAccentProfile(): AccentProfile {
  return {
    source: 'set-dominant',
    colors: [{ css: 'var(--bp-accent-color, var(--set-accent))' }],
  }
}
const SET_BONUS_ACCENT_PROFILE = setBonusAccentProfile()

type BuildClearScope = 'items' | 'stats' | 'forgemagie' | 'all'
type LibraryBudgetFilterKey = 'exos' | 'premiumDofus' | 'legendary'
type LibraryBudgetFilterValue = 'included' | 'excluded'
type PendingBuildAction =
  | { kind: 'open'; buildId: string }
  | { kind: 'new' }
  | { kind: 'duplicate'; buildId: string }

const pendingBuildAction = ref<PendingBuildAction | null>(null)
const pendingActionAfterSave = ref<PendingBuildAction | null>(null)

const BUILD_CLEAR_ACTIONS: Array<{ scope: BuildClearScope; label: string; icon: string }> = [
  { scope: 'items', label: 'Équipements', icon: 'inventory_2' },
  { scope: 'stats', label: 'Caractéristiques', icon: 'tune' },
  { scope: 'forgemagie', label: 'Forgemagie', icon: 'auto_fix_high' },
  { scope: 'all', label: 'Tout effacer', icon: 'delete_sweep' },
]

const BUILD_LIBRARY_TAG_GROUPS = BUILD_TAG_GROUPS.map((group) => group.id === 'elements'
  ? { ...group, tags: [...group.tags, { id: 'multi' as BuildTagId, label: 'Multi' }] }
  : group)

const BUILD_LIBRARY_SEARCH_TAGS = BUILD_LIBRARY_TAG_GROUPS
  .flatMap((group) => group.tags)
  .map((tag) => ({ ...tag, keyword: normalizeText(tag.label) }))
  .sort((left, right) => right.keyword.length - left.keyword.length)

const BUILD_LIBRARY_BUDGET_FILTERS: Array<{
  key: LibraryBudgetFilterKey
  label: string
  included: { label: string; iconFile: string }
  excluded: { label: string; iconFile: string }
}> = [
  { key: 'exos', label: 'Exos', included: { label: 'Avec exos', iconFile: 'budget-exos.png' }, excluded: { label: 'Sans exo', iconFile: 'budget-no-exos.png' } },
  { key: 'premiumDofus', label: 'Ocre ou Vulbis', included: { label: 'Avec Ocre ou Vulbis', iconFile: 'budget-dofus.png' }, excluded: { label: 'Sans Ocre ni Vulbis', iconFile: 'budget-no-dofus.png' } },
  { key: 'legendary', label: 'Légendaire', included: { label: 'Avec objet légendaire', iconFile: 'budget-legendary.png' }, excluded: { label: 'Sans objet légendaire', iconFile: 'budget-no-legendary.png' } },
]

type SyncTaskKey = SyncEndpoint | 'effects' | 'images' | 'statIcons'

interface MeshVertex {
  pos: { x: number; y: number }
  uv: { x: number; y: number }
}

interface MeshChunk {
  startVertexIndex: number
  startIndexIndex: number
  indexCount: number
}

interface MeshPart {
  name: string
  skinChunks: MeshChunk[]
}

interface MeshFrameRecord {
  node: number
  flags: number
  depth: number
  rawSymbol: number
  transform: {
    a: number
    b: number
    c: number
    d: number
    tx: number
    ty: number
  }
}

interface CharacterMeshData {
  atlas: string
  vertices: MeshVertex[]
  triangles: number[]
  graphics: MeshPart[]
  firstFrame?: MeshFrameRecord[]
}

interface SyncTaskState {
  key: SyncTaskKey
  label: string
  done: number
  total: number
  bytesDone: number
  bytesTotal?: number
}

interface OverviewStat {
  key: string
  label: string
  value: number
  iconFile: string
  materialIcon?: string
  maximum?: number
}

interface AppliedBuildModifier {
  statKey: string
  value: number
  count: number
  label: string
  spellName: string
  className: string
}

interface GlobalForgemagieBonus {
  key: string
  label: string
  iconFile: string
  amount: number
  tone: 'exotic' | 'overmage' | 'undermage'
}

interface ItemExoticForgemagieRow {
  characteristic: Characteristic
  key: string
  value: number
}

interface ItemConditionIssue {
  code: string
  label: string
  iconFile: string
  operator: string
  expected: number
  actual: number
  message: string
}

interface ItemConditionRow {
  id: string
  label: string
  iconFile: string
  operator: string
  expected: number
  actual: number | null
  satisfied: boolean | null
  joiner?: 'et' | 'ou'
}

interface ConditionEvaluationContext {
  level: number
  breed: number | null
  sex: number | null
  setBonusCount: number
  onlySetIds: Array<number | null>
  statValues: Map<string, number>
  characteristicValues: Map<AllocatableCharacteristic, number>
}

interface EquippedConditionIssue {
  slot: BuildSlot
  item: CatalogItem
  issues: ItemConditionIssue[]
}

interface ConditionIssueDialogEntry extends EquippedConditionIssue {
  dialogKey: string
}

const syncTaskOrder: SyncTaskKey[] = ['items', 'recipes', 'itemSets', 'characteristics', 'effects', 'images', 'statIcons']
const syncTaskLabels: Record<SyncTaskKey, string> = {
  items: 'Items',
  recipes: 'Recettes',
  itemSets: 'Panoplies',
  characteristics: 'Stats',
  effects: 'Effets spéciaux',
  images: 'Images',
  statIcons: 'Icônes stats',
}

function createSyncTasks(): Record<SyncTaskKey, SyncTaskState> {
  return Object.fromEntries(syncTaskOrder.map((key) => [key, {
    key,
    label: syncTaskLabels[key],
    done: 0,
    total: 0,
    bytesDone: 0,
  }])) as Record<SyncTaskKey, SyncTaskState>
}

const syncVisible = ref(false)
const syncExternalWait = ref(false)
const syncPhase = ref('Vérification des données DofusDB...')
const syncStartedAt = ref(Date.now())
const syncUpdatedAt = ref(Date.now())
const syncMeasuredSpeed = ref(0)
const syncTasks = ref<Record<SyncTaskKey, SyncTaskState>>(createSyncTasks())
let syncSpeedSamples: Array<{ at: number; bytesDone: number }> = []
let syncHideTimer: number | undefined
let experimentalCharacterMesh: CharacterMeshData | null = null
let experimentalCharacterAtlas: HTMLImageElement | null = null

const searchIndex = computed(() => data.value ? createEquipmentSearchIndex(data.value.items, data.value.itemSets) : null)
const activeSlot = computed(() => activeSlotKey.value ? slotForKey(activeSlotKey.value) : null)
const activeSlotItem = computed(() => activeSlot.value ? slotItems.value[activeSlot.value.key] || null : null)
const allEquipmentSearchResults = computed(() => searchIndex.value
  ? searchIndex.value.rows
    .map((row) => row.item)
    .sort((a, b) => (b.level || 0) - (a.level || 0) || a.name.localeCompare(b.name, 'fr'))
  : [])
const itemSearchTypeFiltersByGroup = computed(() => {
  const groups = new Map<ItemSearchFilterGroupId, Map<string, ItemSearchTypeFilter>>()
  ITEM_SEARCH_FILTER_GROUPS.forEach((group) => groups.set(group.id, new Map()))

  allEquipmentSearchResults.value.forEach((item) => {
    const key = itemSearchTypeKey(item)
    const label = itemSearchTypeLabel(item)
    if (HIDDEN_ITEM_SEARCH_TYPE_NAMES.has(normalizeText(label))) return
    const group = groups.get(itemSearchFilterGroup(item))
    if (!group) return
    const current = group.get(key)
    if (!current || itemSearchRepresentativeScore(item) < itemSearchRepresentativeScore(current.representative)) {
      group.set(key, { key, label, icon: itemSearchTypeIcon(label), representative: item })
    }
  })

  return ITEM_SEARCH_FILTER_GROUPS.map((group) => ({
    ...group,
    types: Array.from(groups.get(group.id)?.values() || []).sort((left, right) => compareItemSearchTypeFilters(group.id, left, right)),
  }))
})
// Availability comes from the current offer and the destination's canonical
// accepts predicate; no Search category/slot matrix is maintained here.
const activeSlotCompatibleTypeKeys = computed<ReadonlySet<string>>(() => {
  const slot = activeSlot.value
  if (!slot) return new Set()
  return new Set(allEquipmentSearchResults.value
    .filter(item => slot.accepts(item))
    .map(itemSearchTypeKey))
})
const activeSlotTypeFilterState = computed(() => {
  if (!activeSlot.value) return null
  const compatible = activeSlotCompatibleTypeKeys.value
  return {
    included: new Set([...includedItemSearchTypes.value].filter(key => compatible.has(key))),
    excluded: new Set([...excludedItemSearchTypes.value].filter(key => compatible.has(key))),
  }
})
const itemSearchTagIndex = computed(() => {
  const index = new Map<string, Set<number>>()
  allEquipmentSearchResults.value.forEach((item) => {
    itemVisibleEffects(item).forEach((effect) => {
      const characteristic = effectCharacteristic(effect)
      addItemSearchTag(index, effectDisplayName(effect), item.id)
      if (characteristic) {
        addItemSearchTag(index, characteristic.name, item.id)
        characteristicSearchAliases(characteristic.keyword).forEach((alias) => addItemSearchTag(index, alias, item.id))
      }
    })
  })
  return index
})
const itemSearchStatFilters = computed<ItemSearchStatFilter[]>(() => {
  const filters = new Map<string, ItemSearchStatFilter & { effect: ItemEffect }>()
  allEquipmentSearchResults.value.forEach((item) => {
    itemVisibleEffects(item).forEach((effect) => {
      const characteristic = effectCharacteristic(effect)
      if (!characteristic) return
      if (HIDDEN_ITEM_SEARCH_STAT_KEYS.has(characteristic.keyword)) return
      const key = exoticCharacteristicIdentity(characteristic, effect.characteristic)
      if (filters.has(key)) return
      filters.set(key, {
        key,
        label: effectDisplayName(effect),
        iconFile: effectIconFile(effect) || characteristic.icon_file || '',
        effect,
      })
    })
  })
  const standardFilters = [...filters.values()]
    .sort((left, right) => compareEffectsByDisplayOrder(left.effect, right.effect))
    .map(({ effect: _effect, ...filter }) => filter)
  const specialFilters = ITEM_SEARCH_SPECIAL_STAT_FILTERS.filter((filter) => allEquipmentSearchResults.value.some((item) =>
    (item.effects || []).some((effect) => effect.effectId === filter.effectId),
  ))
  return [...standardFilters, ...specialFilters]
})

const itemSearchQuickFilterColumns = computed(() => {
  const filters = itemSearchStatFilters.value
  if (!data.value || !hasCompleteQuickFilterInventory(filters)) return []
  return geometryQuickFilterColumns(filters).map(column => column.map(stat => {
    const state = characteristicFilterState(stat.key)
    return { key: stat.key, label: stat.label, icon: overviewIconUrl(stat.iconFile), state,
      formattedValue: state.value === null ? '' : formatEffectNumber(state.value) }
  }))
})
const itemSearchQuickTypes = computed(() => quickTypeFilters(
  itemSearchTypeFiltersByGroup.value.flatMap(group => group.types),
).map(type => ({
  key: type.key,
  label: type.key === 'equipment:chapeau' ? 'Coiffe' : type.key === 'weapon:dague' ? 'Dagues' : type.label,
  image: imageUrl(type.representative),
  icon: type.icon,
  state: activeSlot.value && !activeSlotCompatibleTypeKeys.value.has(type.key)
    ? 'neutral' as const
    : searchTypeFilterState(type.key, includedItemSearchTypes.value, excludedItemSearchTypes.value),
  unavailableFor: activeSlot.value && !activeSlotCompatibleTypeKeys.value.has(type.key)
    ? activeSlot.value.label
    : undefined,
})))
const itemSearchActiveStatMinimums = computed(() => itemSearchStatFilters.value.flatMap((filter) => {
  const min = itemSearchStatMinimums.value[filter.key]
  return min === undefined ? [] : [{ ...filter, min }]
}))

const parsedItemSearchQuery = computed(() => parseItemSearchQuery(query.value, itemSearchTagIndex.value, searchIndex.value))

const indexedSearchResults = computed(() => {
  if (!searchIndex.value) return []
  const parsed = parsedItemSearchQuery.value
  let candidates: CatalogItem[]

  if (parsed.text) {
    candidates = searchEquipment(searchIndex.value, parsed.text, 1000)
  } else if (parsed.itemIds) {
    candidates = [...parsed.itemIds]
      .map((id) => data.value?.items[String(id)] || null)
      .filter((item): item is CatalogItem => Boolean(item))
      .sort((left, right) => (right.level || 0) - (left.level || 0) || left.name.localeCompare(right.name, 'fr'))
  } else {
    candidates = allEquipmentSearchResults.value
  }

  if (parsed.itemIds && parsed.text) candidates = candidates.filter((item) => parsed.itemIds!.has(item.id))
  return candidates
})
const searchResults = computed(() => {
  const rows = indexedSearchResults.value.filter(matchesItemSearchFilters)
  return activeSlot.value ? rows.filter((item) => activeSlot.value!.accepts(item)) : rows
})
const visibleGlobalSearchResults = computed(() => searchResults.value.slice(0, searchVisibleLimit.value))
const slotPickerResults = computed(() => {
  if (!data.value || !activeSlot.value) return []
  const rows = query.value.trim() || parsedItemSearchQuery.value.tags.length
    ? searchResults.value
    : allEquipmentSearchResults.value
      .filter(matchesItemSearchFilters)
      .filter((item) => activeSlot.value!.accepts(item))
      .sort((a, b) => Number(isTooHighLevel(a)) - Number(isTooHighLevel(b)) || (b.level || 0) - (a.level || 0) || a.name.localeCompare(b.name, 'fr'))
  const replacingSlot = replaceDestinationSlotKey.value
  if (replacingSlot !== activeSlot.value.key) return rows
  const currentItemId = build.value.slots[replacingSlot]
  return currentItemId === null || currentItemId === undefined
    ? rows
    : rows.filter((item) => item.id !== currentItemId)
})
const visibleSlotPickerResults = computed(() => slotPickerResults.value.slice(0, searchVisibleLimit.value))
const visibleSearchItems = computed(() => {
  if (!searchOpen.value) return []
  return activeSlot.value ? visibleSlotPickerResults.value : visibleGlobalSearchResults.value
})
const visibleItemConditionPreviews = computed(() => {
  const previews = new Map<number, { rows: ItemConditionRow[]; valid: boolean | null; failures: ItemConditionIssue[]; className: string | null }>()
  visibleSearchItems.value.forEach((item) => {
    if (!itemConditions(item)) return
    const context = itemPreviewConditionContext(item)
    const evaluation = itemConditionEvaluation(item, context)
    previews.set(item.id, {
      rows: itemConditionRows(item, context),
      valid: evaluation.valid,
      failures: evaluation.criteria.issues,
      className: conditionPreviewClass(evaluation.valid),
    })
  })
  return previews
})
const showSlotPicker = computed(() => searchOpen.value && Boolean(activeSlot.value))
const showGlobalSearchResults = computed(() => searchOpen.value && !activeSlot.value)
const showEquippedSlotDetails = computed(() => Boolean(activeSlot.value && activeSlotItem.value && !searchOpen.value))
const equippedSlotDetailsWidth = computed(() => {
  const item = activeSlotItem.value
  if (!item) return 340
  const headerWidth = Math.max(item.name.length * 9 + 140, itemSetName(item).length * 7 + 140)
  const effectWidth = itemVisibleEffects(item).reduce((widest, effect) => {
    const labelWidth = effectDisplayName(effect).length * 7.3
    const amountWidth = effectDisplayAmount(effect).length * 8.1
    const rangeWidth = effectRangeLabel(effect).length * 6.2
    return Math.max(widest, labelWidth + amountWidth + rangeWidth + 74)
  }, 0)
  return Math.max(440, Math.min(600, Math.ceil(Math.max(headerWidth, effectWidth))))
})
const equipped = computed(() => data.value ? equippedItems(data.value, build.value) : [])
const setBonuses = computed(() => data.value ? selectedSetBonuses(data.value, equipped.value) : [])
const equippedSetIds = computed(() => [...new Set(equipped.value
  .map((item) => Number(item.item_set_id))
  .filter((setId) => Number.isFinite(setId) && setId > 0))]
  .sort((left, right) => left - right))
const activeSetIds = computed(() => [...new Set(setBonuses.value
  .map((bonus) => Number(bonus.itemSet.id))
  .filter((setId) => Number.isFinite(setId) && setId > 0))]
  .sort((left, right) => left - right))
const setAccentBySetId = computed(() => new Map(equippedSetIds.value.map((setId, index) => [
  setId,
  SET_ACCENT_KEYS[index % SET_ACCENT_KEYS.length],
])))
const singletonSetPaletteCards = computed(() => equippedSetIds.value
  .filter((setId) => !activeSetIds.value.includes(setId))
  .map((setId) => ({
    setId,
    items: (data.value?.itemSets[String(setId)]?.item_ids || [])
      .map((itemId) => data.value?.items[String(itemId)] || null)
      .filter((item): item is CatalogItem => Boolean(item)),
  })))
// Le mode DEV ne remplace jamais le build : les Bonus Pano restent dérivés du
// même équipement réel que toutes les autres surfaces de l'application.
const setBonusCards = computed(() => setBonuses.value.map((bonus) => ({
  ...bonus,
  accentClass: setAccentClassForSet(bonus.itemSet.id),
  items: bonus.itemSet.item_ids
    .map((itemId) => data.value?.items[String(itemId)] || null)
    .filter((item): item is CatalogItem => Boolean(item))
    .map((item) => ({ item, equipped: equipped.value.some((equippedItem) => equippedItem.id === item.id) }))
    .sort((left, right) => Number(right.equipped) - Number(left.equipped) || left.item.name.localeCompare(right.item.name, 'fr')),
  effects: bonus.effects
    .filter((effect) => Number.isFinite(effect.characteristic) && effect.characteristic > 0 && effectValue(effect) !== 0)
    .sort(compareEffectsByDisplayOrder),
})))
const setBonusMeasurements = shallowRef<{ heights: Map<number, number>; gap: number } | null>(null)
let setBonusResizeObserver: ResizeObserver | undefined
let setBonusMeasurementFrame = 0
/* Même répartition en deux piles, plus hautes cartes d'abord, mais à partir
   du DOM réel : largeur, titres wrappés, grille des pièces et police chargée. */
const setBonusColumns = computed(() => {
  const measurements = setBonusMeasurements.value
  // Monter tout le contenu avant la première mesure post-render, sans inventer
  // de hauteur de secours ni supprimer une carte pour la faire tenir.
  if (!measurements || setBonusCards.value.some((bonus) => !measurements.heights.has(bonus.itemSet.id))) {
    return [[...setBonusCards.value], []] as [typeof setBonusCards.value, typeof setBonusCards.value]
  }
  return packMeasuredSetBonusCards(
    setBonusCards.value,
    (bonus) => measurements.heights.get(bonus.itemSet.id)!,
    measurements.gap,
  )
})
const leftSetBonusCards = computed(() => setBonusColumns.value[0])
const rightSetBonusCards = computed(() => setBonusColumns.value[1])

function measureSetBonusCards(): void {
  const layout = characterLayout.value
  const stack = layout?.querySelector<HTMLElement>('.set-bonus-stack')
  if (!layout || !stack) return
  const gap = Number.parseFloat(getComputedStyle(stack).rowGap)
  if (!Number.isFinite(gap) || gap < 0) return
  const heights = new Map(Array.from(layout.querySelectorAll<HTMLElement>('.set-bonus-card'), (card) => [
    Number(card.dataset.setId), card.getBoundingClientRect().height,
  ]))
  const previous = setBonusMeasurements.value
  if (previous?.gap === gap && previous.heights.size === heights.size
    && [...heights].every(([id, height]) => previous.heights.get(id) === height)) return
  const focusedCard = document.activeElement instanceof HTMLElement
    && document.activeElement.matches('.set-bonus-card') && layout.contains(document.activeElement)
    ? document.activeElement : null
  setBonusMeasurements.value = { heights, gap }
  if (focusedCard) void nextTick(() => {
    // Changer de pile recrée le nœud Vue : conserver le focus par identité,
    // sans voler celui d'un contrôle activé entre-temps ni scroller la scène.
    if (focusedCard.isConnected || document.activeElement !== document.body) return
    Array.from(layout.querySelectorAll<HTMLElement>('.set-bonus-card'))
      .find((card) => card.dataset.setId === focusedCard.dataset.setId)?.focus({ preventScroll: true })
  })
}

function scheduleSetBonusMeasurement(): void {
  if (setBonusMeasurementFrame) return
  setBonusMeasurementFrame = requestAnimationFrame(() => {
    setBonusMeasurementFrame = 0
    measureSetBonusCards()
  })
}

function observeSetBonusCards(): void {
  setBonusResizeObserver?.disconnect()
  const layout = characterLayout.value
  if (!layout) return
  setBonusResizeObserver?.observe(layout)
  layout.querySelectorAll<HTMLElement>('.set-bonus-card').forEach((card) => setBonusResizeObserver?.observe(card))
  measureSetBonusCards()
}

watch([setBonusCards, setBonusColumns, characterLayout], observeSetBonusCards, { flush: 'post' })
const slotItems = computed(() => Object.fromEntries(BUILD_SLOTS.map((slot) => {
  const itemId = build.value.slots[slot.key]
  return [slot.key, itemId && data.value ? data.value.items[String(itemId)] || null : null]
})) as Record<string, CatalogItem | null>)
const activeItemSet = computed(() => {
  const setId = activeItemSetId.value
  return setId && data.value ? data.value.itemSets[String(setId)] || null : null
})
const activeItemSetItems = computed(() => activeItemSet.value?.item_ids
  .map((itemId) => data.value?.items[String(itemId)] || null)
  .filter((item): item is CatalogItem => Boolean(item))
  .filter((item) => itemCompatibleSlots(item).length > 0)
  .map((item) => ({
    item,
    selected: activeItemSetSelection.value.includes(item.id),
    equipped: equipped.value.some((equippedItem) => equippedItem.id === item.id),
    compatible: itemCompatibleSlots(item).length > 0,
  })) || [])
const activeItemSetSelectedCount = computed(() => activeItemSetItems.value.filter((entry) => entry.selected).length)
const itemSetAdditionConflicts = computed(() => getItemSetAdditionConflicts(pendingItemSetAddition.value))
const itemSetRingArbitration = computed(() => {
  const rings = pendingItemSetAddition.value?.rings
  return rings && rings.candidates.length > rings.requiredCount ? rings : null
})
// Visual order is independent of the selection/FIFO sequence and preserves
// each category's deterministic C1 order.
const itemSetRingDisplayCandidates = computed(() => {
  const candidates = itemSetRingArbitration.value?.candidates || []
  return [...candidates.filter(candidate => !candidate.sourceSlot), ...candidates.filter(candidate => candidate.sourceSlot)]
})
const itemSetConflictChoicesComplete = computed(() => itemSetAdditionApplicable(build.value, pendingItemSetAddition.value, itemSetConflictChoices.value, itemSetRingSelection.value))
const activeItemSetBonusTiers = computed(() => (activeItemSet.value?.effects || [])
  .map((effects, index) => ({
    count: index + 1,
    effects: effects
      .filter((effect) => Number.isFinite(effect.characteristic) && effect.characteristic > 0 && effectValue(effect) !== 0)
      .sort(compareEffectsByDisplayOrder),
  }))
  .filter((tier) => tier.count >= 2 && tier.count <= activeItemSetItems.value.length && tier.effects.length))
const activeItemSetBonusTrackValues = computed(() => activeItemSetBonusTiers.value
  .flatMap((tier) => tier.effects.map(setBonusEffectDisplayAmount)))
const activeItemSetBonusTrackSignature = computed(() => JSON.stringify([
  activeItemSet.value?.id ?? null,
  activeItemSetBonusTrackValues.value,
]))
const activeItemSetBonusTrackMeasurement = shallowRef<{ signature: string; width: number } | null>(null)
const activeItemSetBonusTrackStyle = computed(() => ({
  '--item-set-tier-value-track-width': activeItemSetBonusTrackMeasurement.value?.signature === activeItemSetBonusTrackSignature.value
    ? `${activeItemSetBonusTrackMeasurement.value.width}px`
    : 'max-content',
}))
const activeItemSetBonusTrackMeasureRoot = ref<HTMLElement | null>(null)
let activeItemSetBonusTrackResizeObserver: ResizeObserver | undefined
let activeItemSetBonusTrackFrame = 0
async function measureActiveItemSetBonusTrack(): Promise<void> {
  const signature = activeItemSetBonusTrackSignature.value
  if (!activeItemSet.value || !activeItemSetBonusTrackValues.value.length) return
  await document.fonts.ready
  await nextTick()
  if (signature !== activeItemSetBonusTrackSignature.value) return
  const values = Array.from(activeItemSetBonusTrackMeasureRoot.value?.querySelectorAll<HTMLElement>('[data-tier-value-measure]') || [])
  if (!values.length) return
  const width = Math.ceil(Math.max(...values.map((value) => value.getBoundingClientRect().width)))
  if (!Number.isFinite(width) || width < 0) return
  if (activeItemSetBonusTrackMeasurement.value?.signature === signature
    && activeItemSetBonusTrackMeasurement.value.width === width) return
  activeItemSetBonusTrackMeasurement.value = { signature, width }
}
function scheduleActiveItemSetBonusTrackMeasurement(): void {
  if (!activeItemSetBonusTrackSignature.value || activeItemSetBonusTrackFrame) return
  activeItemSetBonusTrackFrame = requestAnimationFrame(() => {
    activeItemSetBonusTrackFrame = 0
    void measureActiveItemSetBonusTrack()
  })
}
function observeActiveItemSetBonusTrackValues(): void {
  activeItemSetBonusTrackResizeObserver?.disconnect()
  activeItemSetBonusTrackMeasureRoot.value?.querySelectorAll<HTMLElement>('[data-tier-value-measure]')
    .forEach((value) => activeItemSetBonusTrackResizeObserver?.observe(value))
  scheduleActiveItemSetBonusTrackMeasurement()
}
watch([activeItemSetBonusTrackSignature, activeItemSetBonusTrackMeasureRoot], () => {
  activeItemSetBonusTrackMeasurement.value = null
  void nextTick(observeActiveItemSetBonusTrackValues)
}, { flush: 'post' })
watch(uiGeometryStyle, scheduleActiveItemSetBonusTrackMeasurement, { flush: 'post' })
const activeItemSetIntrinsicSignature = computed(() => activeItemSet.value
  ? JSON.stringify([activeItemSet.value.id, activeItemSetItems.value.map(({ item, equipped }) => [item.id, item.name, item.level, item.type_name, item.raw_type, equipped])])
  : '')
const activeItemSetPieceLayout = shallowRef<{
  signature: string
  intrinsicWidth: number
  cardWidth: number
  columns: number
  contentWidth: number
  envelopeWidth: number
  minimumHeight: number
  viewportWidth: number
  titleInlineSnap: number
} | null>(null)
let activeItemSetPieceLayoutFrame = 0
const activeItemSetDialogClass = computed(() => ({
  'is-compact': activeItemSetItems.value.length <= 4 && activeItemSetBonusTiers.value.length <= 4,
  'is-measured': activeItemSetPieceLayout.value?.signature === activeItemSetIntrinsicSignature.value,
  'is-quantized': activeItemSetVerticalLayout.value !== null,
}))
const activeItemSetDialogStyle = computed(() => {
  const itemCount = Math.max(1, activeItemSetItems.value.length)
  const layout = activeItemSetPieceLayout.value?.signature === activeItemSetIntrinsicSignature.value
    ? activeItemSetPieceLayout.value
    : null
  return {
    '--item-set-piece-columns': String(layout?.columns ?? Math.min(4, itemCount)),
    ...(layout ? {
      '--item-set-piece-card-width': `${layout.cardWidth}px`,
      '--item-set-piece-intrinsic-width': `${layout.intrinsicWidth}px`,
      '--item-set-dialog-content-width': `${layout.contentWidth}px`,
      '--item-set-equipment-width': `${layout.envelopeWidth}px`,
      '--item-set-equipment-min-height': `${layout.minimumHeight}px`,
      '--item-set-title-inline-snap': `${layout.titleInlineSnap}px`,
    } : {}),
  }
})
// Both rectangles share the viewport axis on integer CSS pixels. The extra
// parity pixel is a geometric remainder, not padding or a new spacing role.
function centredItemSetEnvelopeWidth(needed: number, available: number): number {
  const viewport = Math.round(window.innerWidth)
  let width = Math.min(Math.ceil(needed), Math.floor(available))
  if ((viewport - width) % 2) width += width < Math.floor(available) ? 1 : -1
  return Math.max(0, width)
}
const activeItemSetBonusLayoutSignature = computed(() => JSON.stringify([
  activeItemSetBonusTrackSignature.value,
  activeItemSetBonusTiers.value.map(tier => tier.effects.map(setBonusEffectDisplayName)),
  uiGeometryStyle.value,
]))
const activeItemSetBonusLayout = shallowRef<{
  signature: string; viewportWidth: number; cardWidth: number; columns: number; gridWidth: number
  leadingSpace: number; trailingSpace: number; envelopeWidth: number; minimumHeight: number
} | null>(null)
const activeItemSetBonusEnvelopeStyle = computed(() => {
  const layout = activeItemSetBonusLayout.value
  return layout?.signature === activeItemSetBonusLayoutSignature.value ? {
    '--item-set-tier-card-width': `${layout.cardWidth}px`,
    '--item-set-tier-columns': String(layout.columns),
    '--item-set-tier-grid-width': `${layout.gridWidth}px`,
    '--item-set-tier-leading-space': `${layout.leadingSpace}px`,
    '--item-set-tier-trailing-space': `${layout.trailingSpace}px`,
    '--item-set-bonus-width': `${layout.envelopeWidth}px`,
    '--item-set-bonus-min-height': `${layout.minimumHeight}px`,
  } : {}
})
let activeItemSetBonusLayoutFrame = 0
async function measureActiveItemSetBonusLayout(): Promise<void> {
  const signature = activeItemSetBonusLayoutSignature.value
  if (!activeItemSet.value) return
  await document.fonts.ready
  await nextTick()
  if (signature !== activeItemSetBonusLayoutSignature.value) return
  const current = activeItemSetBonusLayout.value
  if (current?.signature === signature && current.viewportWidth === window.innerWidth) return
  if (current) {
    activeItemSetBonusLayout.value = null
    await nextTick()
  }
  const owner = activeItemSetDialogCard.value
  const host = owner?.closest<HTMLElement>('.item-set-dialog')
  const panel = owner?.querySelector<HTMLElement>('.item-set-bonus-envelope')
  const scroll = panel?.querySelector<HTMLElement>('.item-set-bonus-scroll')
  const list = panel?.querySelector<HTMLElement>('.item-set-tier-list')
  if (!host || !panel || !scroll || !list) return
  const cards = Array.from(list.querySelectorAll<HTMLElement>('.item-set-tier'))
  if (!cards.length) return
  // Max-content is the preferred readable width, not a minimum safe width.
  // Quantize upward so rounding alone never introduces extra label wrapping.
  // Reduce columns first; wrap only if even one preferred card cannot fit.
  // The measurement includes the actual dynamic number track and Frost inset.
  const naturalWidths = cards.map(card => {
    const probe = card.cloneNode(true) as HTMLElement
    probe.setAttribute('aria-hidden', 'true')
    Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', width: 'max-content', maxWidth: 'none', pointerEvents: 'none' })
    list.append(probe)
    const width = probe.getBoundingClientRect().width
    probe.remove()
    return width
  })
  const css = getComputedStyle(panel), scrollCss = getComputedStyle(scroll), hostCss = getComputedStyle(host)
  const inset = Number.parseFloat(css.paddingInlineStart) + Number.parseFloat(css.paddingInlineEnd)
  const scrollInset = Number.parseFloat(scrollCss.paddingInlineStart) + Number.parseFloat(scrollCss.paddingInlineEnd)
  const available = host.clientWidth - Number.parseFloat(hostCss.paddingInlineStart) - Number.parseFloat(hostCss.paddingInlineEnd)
  const availableGridWidth = Math.floor(centredItemSetEnvelopeWidth(available, available) - inset - scrollInset)
  const gap = Number.parseFloat(getComputedStyle(list).columnGap)
  if (availableGridWidth <= 0 || !Number.isFinite(gap)) return
  const cardWidth = Math.min(Math.ceil(Math.max(...naturalWidths)), availableGridWidth)
  const columns = Math.min(cards.length, Math.max(1, Math.floor((availableGridWidth + gap) / (cardWidth + gap))))
  const gridWidth = columns * cardWidth + (columns - 1) * gap
  const envelopeWidth = centredItemSetEnvelopeWidth(gridWidth + inset + scrollInset, available)
  // The existing integer allocator owns the centering/parity remainder. It
  // changes only exterior space, never a card track or the canonical gap.
  const [leadingSpace = 0, trailingSpace = 0] = distributePixelRemainder(envelopeWidth - inset - scrollInset - gridWidth, 2)
  const card = cards[0], heading = card?.querySelector<HTMLElement>('header'), value = card?.querySelector<HTMLElement>('.item-set-tier-effect__value')
  const cardCss = card ? getComputedStyle(card) : null
  const minimumHeight = Math.ceil(inset + scrollInset + (heading?.getBoundingClientRect().height || 0)
    + (value ? Number.parseFloat(getComputedStyle(value).lineHeight) : 0)
    + (cardCss ? Number.parseFloat(cardCss.paddingBlockStart) + Number.parseFloat(cardCss.paddingBlockEnd)
      + Number.parseFloat(cardCss.borderBlockStartWidth) + Number.parseFloat(cardCss.borderBlockEndWidth) + Number.parseFloat(cardCss.rowGap) : 0))
  if (signature !== activeItemSetBonusLayoutSignature.value) return
  activeItemSetBonusLayout.value = {
    signature, viewportWidth: window.innerWidth, cardWidth, columns, gridWidth,
    leadingSpace, trailingSpace, envelopeWidth, minimumHeight,
  }
}
function scheduleActiveItemSetBonusLayout(): void {
  if (!activeItemSet.value || activeItemSetBonusLayoutFrame) return
  activeItemSetBonusLayoutFrame = requestAnimationFrame(() => {
    activeItemSetBonusLayoutFrame = 0
    void measureActiveItemSetBonusLayout()
  })
}
watch([activeItemSetBonusLayoutSignature, activeItemSetBonusTrackMeasurement], () => {
  activeItemSetBonusLayout.value = null
  scheduleActiveItemSetBonusLayout()
}, { flush: 'post' })
async function measureActiveItemSetPieceLayout(): Promise<void> {
  const signature = activeItemSetIntrinsicSignature.value
  if (!signature) return
  await document.fonts?.ready
  if (signature !== activeItemSetIntrinsicSignature.value) return
  if (activeItemSetPieceLayout.value?.signature === signature
    && activeItemSetPieceLayout.value.viewportWidth === window.innerWidth) return

  if (activeItemSetPieceLayout.value) {
    activeItemSetPieceLayout.value = null
    await nextTick()
  }

  const overlay = document.querySelector<HTMLElement>('.item-set-dialog')
  const panel = overlay?.querySelector<HTMLElement>('.item-set-equipment-envelope')
  const grid = panel?.querySelector<HTMLElement>('.item-set-piece-grid')
  const cards = grid ? Array.from(grid.querySelectorAll<HTMLElement>('.item-set-piece-card')) : []
  if (!overlay || !panel || !grid || !cards.length) return

  const naturalWidths = cards.map((card) => card.getBoundingClientRect().width)
  const intrinsicWidth = Math.max(...naturalWidths)
  const gap = Number.parseFloat(getComputedStyle(grid).columnGap)
  const overlayStyle = getComputedStyle(overlay)
  const panelStyle = getComputedStyle(panel)
  const sectionStyle = getComputedStyle(grid.parentElement!)
  const overlayPadding = Number.parseFloat(overlayStyle.paddingInlineStart) + Number.parseFloat(overlayStyle.paddingInlineEnd)
  const panelInset = Number.parseFloat(panelStyle.paddingInlineStart) + Number.parseFloat(panelStyle.paddingInlineEnd)
    + Number.parseFloat(panelStyle.borderInlineStartWidth) + Number.parseFloat(panelStyle.borderInlineEndWidth)
  const sectionInset = Number.parseFloat(sectionStyle.paddingInlineStart) + Number.parseFloat(sectionStyle.paddingInlineEnd)
  const availableGridWidth = Math.max(0, overlay.getBoundingClientRect().width - overlayPadding - panelInset - sectionInset)
  if (![intrinsicWidth, gap, availableGridWidth].every(Number.isFinite) || intrinsicWidth <= 0 || gap < 0) return

  // The viewport is the only width constraint: if one natural card cannot fit,
  // it may ellipsize to that real available width; otherwise no text cap applies.
  // Quantize the loaded-font intrinsic border box, not the glyphs. A card
  // never grows to absorb the centering remainder or exceeds the viewport.
  const cardWidth = Math.min(Math.ceil(intrinsicWidth), Math.floor(availableGridWidth))
  const columnsThatFit = Math.max(1, Math.floor((availableGridWidth + gap) / (cardWidth + gap)))
  const columns = Math.min(4, cards.length, columnsThatFit)
  const gridWidth = (columns * cardWidth) + ((columns - 1) * gap)
  const contentWidth = gridWidth + sectionInset
  const availableEnvelopeWidth = overlay.getBoundingClientRect().width - overlayPadding
  const envelopeWidth = centredItemSetEnvelopeWidth(contentWidth + panelInset, availableEnvelopeWidth)
  const header = panel.querySelector<HTMLElement>('.item-set-dialog-head')!
  const title = header.querySelector<HTMLElement>('.item-set-dialog-title')!
  // Like the selector's round(down) centering, keep the parity remainder in
  // empty space, not in a bordered box. Measure the actual capsule so either
  // title/viewport parity works without resizing it or moving its neighbours.
  const idealTitleX = (window.innerWidth - title.getBoundingClientRect().width) / 2
  const titleInlineSnap = Math.floor(idealTitleX) - idealTitleX
  const minimumHeight = Math.ceil(header.getBoundingClientRect().height + Number.parseFloat(panelStyle.rowGap)
    + panelInset + Math.max(...cards.map(card => card.getBoundingClientRect().height)))
  if (signature !== activeItemSetIntrinsicSignature.value) return
  activeItemSetPieceLayout.value = { signature, intrinsicWidth, cardWidth, columns, contentWidth, envelopeWidth, minimumHeight, viewportWidth: window.innerWidth, titleInlineSnap }
}
function scheduleActiveItemSetPieceLayout(): void {
  if (!activeItemSetIntrinsicSignature.value || activeItemSetPieceLayoutFrame) return
  activeItemSetPieceLayoutFrame = requestAnimationFrame(() => {
    activeItemSetPieceLayoutFrame = 0
    void measureActiveItemSetPieceLayout()
  })
}
watch(activeItemSetIntrinsicSignature, () => {
  activeItemSetPieceLayout.value = null
  scheduleActiveItemSetPieceLayout()
}, { flush: 'post' })
const activeItemSetVerticalLayout = shallowRef<{ upperHeight: number; lowerHeight: number; topSpace: number } | null>(null)
const activeItemSetOwnerStyle = computed(() => activeItemSetVerticalLayout.value ? {
  '--item-set-equipment-height': `${activeItemSetVerticalLayout.value.upperHeight}px`,
  '--item-set-bonus-height': `${activeItemSetVerticalLayout.value.lowerHeight}px`,
  '--item-set-owner-top-space': `${activeItemSetVerticalLayout.value.topSpace}px`,
} : {})
let activeItemSetVerticalLayoutFrame = 0
async function measureActiveItemSetVerticalLayout(): Promise<void> {
  // Keep the existing flex-shrink allocation, then distribute only its
  // subpixel remainder. This does not assign a new height policy to cards.
  activeItemSetVerticalLayout.value = null
  await nextTick()
  const owner = activeItemSetDialogCard.value
  const host = owner?.closest<HTMLElement>('.item-set-dialog')
  const upper = owner?.querySelector<HTMLElement>('.item-set-equipment-envelope')
  const lower = owner?.querySelector<HTMLElement>('.item-set-bonus-envelope')
  if (!host || !owner || !upper || !lower
    || activeItemSetPieceLayout.value?.viewportWidth !== window.innerWidth
    || activeItemSetBonusLayout.value?.viewportWidth !== window.innerWidth) return
  const ownerCss = getComputedStyle(owner), hostCss = getComputedStyle(host)
  const gap = Number.parseFloat(ownerCss.rowGap)
  const available = Math.floor(host.clientHeight - Number.parseFloat(hostCss.paddingBlockStart) - Number.parseFloat(hostCss.paddingBlockEnd))
  const actual = [upper.getBoundingClientRect().height, lower.getBoundingClientRect().height]
  const heights = actual.map(Math.floor)
  const total = Math.min(Math.round(actual[0]! + actual[1]!), available - gap)
  if (total < heights[0]! + heights[1]!) return
  const remainder = distributePixelRemainder(total - heights[0]! - heights[1]!, 2)
  activeItemSetVerticalLayout.value = {
    upperHeight: heights[0]! + remainder[0]!,
    lowerHeight: heights[1]! + remainder[1]!,
    // A spare centering pixel belongs to empty space below the composition.
    topSpace: Math.max(0, Math.floor((available - total - gap) / 2)),
  }
}
function scheduleActiveItemSetVerticalLayout(): void {
  activeItemSetVerticalLayout.value = null
  if (!activeItemSet.value || activeItemSetVerticalLayoutFrame) return
  activeItemSetVerticalLayoutFrame = requestAnimationFrame(() => {
    activeItemSetVerticalLayoutFrame = 0
    void measureActiveItemSetVerticalLayout()
  })
}
watch([activeItemSetPieceLayout, activeItemSetBonusLayout], scheduleActiveItemSetVerticalLayout, { flush: 'post' })
const equipmentReplacementDialogStyle = computed(() => {
  const pending = pendingEquipmentReplacement.value
  if (!pending) return {}
  const width = Number.parseFloat(buildGeometryStyle.value['--bp-geo-width'] || '')
  const margin = Number.parseFloat(buildGeometryStyle.value['--bp-geo-margin'] || '')
  const row = deriveSearchCardRowGeometry(width, pending.candidates.length, readUiReferencePixels('--dc-item-media-primary-size-48'))

  return {
    '--equipment-replacement-grid-template': row.gridTemplateColumns,
    '--equipment-replacement-safe-inset': `${margin}px`,
    '--equipment-replacement-dialog-height': equipmentReplacementDialogHeight.value ? `${equipmentReplacementDialogHeight.value}px` : undefined,
    '--equipment-replacement-left': equipmentReplacementLayout.value ? `${equipmentReplacementLayout.value.left}px` : undefined,
    '--equipment-replacement-top': equipmentReplacementLayout.value ? `${equipmentReplacementLayout.value.top}px` : undefined,
    '--equipment-replacement-width': equipmentReplacementLayout.value ? `${equipmentReplacementLayout.value.width}px` : undefined,
    '--equipment-replacement-title-width': equipmentReplacementLayout.value ? `${equipmentReplacementLayout.value.titleWidth}px` : undefined,
    '--equipment-replacement-header-tracks': equipmentReplacementLayout.value?.headerTracks,
  }
})
// All choices are first rendered at max-content with their actual shared font.
const conflictLayout = shallowRef<{ cardWidth: number; groupWidth: number; columns: number; ringColumns: number; ringCenterGap: number; contentWidth: number; left: number; top: number } | null>(null)
let conflictLayoutFrame = 0
const itemSetConflictDialogStyle = computed(() => conflictLayout.value ? {
  '--conflicts-card-width': `${conflictLayout.value.cardWidth}px`,
  '--conflicts-group-width': `${conflictLayout.value.groupWidth}px`,
  '--conflicts-columns': String(conflictLayout.value.columns),
  '--conflicts-ring-columns': String(conflictLayout.value.ringColumns),
  '--conflicts-ring-center-gap': `${conflictLayout.value.ringCenterGap}px`,
  '--conflicts-content-width': `${conflictLayout.value.contentWidth}px`,
  '--conflicts-left': `${conflictLayout.value.left}px`,
  '--conflicts-top': `${conflictLayout.value.top}px`,
} : {})
async function measureConflictLayout(): Promise<void> {
  const plan = pendingItemSetAddition.value
  if (!plan) return
  await document.fonts.ready
  if (pendingItemSetAddition.value !== plan) return
  conflictLayout.value = null
  await nextTick()
  const panel = itemSetConflictDialogCard.value
  const grid = panel?.querySelector<HTMLElement>('.conflicts-content')
  const overlay = panel?.closest<HTMLElement>('.item-set-conflict-dialog')
  const cards = grid ? [...grid.querySelectorAll<HTMLElement>('.conflicts-choice')] : []
  const groups = grid ? [...grid.querySelectorAll<HTMLElement>('.item-set-conflict-list > .item-set-conflict-row')] : []
  const ringGroup = grid?.querySelector<HTMLElement>('.conflicts-ring-section')
  if (!panel || !grid || !overlay || !cards.length) return
  const cardWidth = Math.ceil(Math.max(...cards.map(card => card.getBoundingClientRect().width)))
  const gap = parseFloat(getComputedStyle(grid).columnGap)
  const panelStyle = getComputedStyle(panel)
  const overlayStyle = getComputedStyle(overlay)
  const inset = parseFloat(panelStyle.paddingLeft) + parseFloat(panelStyle.paddingRight)
    + parseFloat(panelStyle.borderLeftWidth) + parseFloat(panelStyle.borderRightWidth)
  const available = overlay.getBoundingClientRect().width
    - parseFloat(overlayStyle.paddingLeft) - parseFloat(overlayStyle.paddingRight) - inset
  const groupWidth = Math.ceil(Math.max(0, ...groups.map(group => {
    const style = getComputedStyle(group)
    const pair = group.querySelector<HTMLElement>('.item-set-conflict-options')!
    const title = group.querySelector<HTMLElement>('.conflicts-group-title')!
    const pairWidth = 2 * cardWidth + parseFloat(getComputedStyle(pair).columnGap)
    return Math.max(pairWidth, title.getBoundingClientRect().width)
      + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
      + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth)
  })))
  // Never compress intrinsic cards or split a pair to manufacture columns.
  const columns = Math.min(2, Math.max(1, itemSetAdditionConflicts.value.length),
    Math.max(1, Math.floor((available + gap) / (groupWidth + gap))))
  const regularRowColumns = Math.min(2, Math.max(1, Math.floor((available + gap) / (groupWidth + gap))))
  const ringStyle = ringGroup ? getComputedStyle(ringGroup) : null
  const ringInset = ringStyle ? parseFloat(ringStyle.paddingLeft) + parseFloat(ringStyle.paddingRight)
    + parseFloat(ringStyle.borderLeftWidth) + parseFloat(ringStyle.borderRightWidth) : 0
  const ringOptions = ringGroup?.querySelector<HTMLElement>('.conflicts-ring-options')
  const ringPairGap = ringOptions ? parseFloat(getComputedStyle(ringOptions).columnGap) : gap
  const regularRowWidth = 2 * groupWidth + gap
  const fourRingCenterGap = regularRowWidth - ringInset - 4 * cardWidth - 2 * ringPairGap
  const fourRingSingleRow = Boolean(ringGroup && itemSetRingArbitration.value!.candidates.length === 4
    && regularRowColumns === 2 && fourRingCenterGap >= 0)
  const ringColumns = ringGroup
    ? fourRingSingleRow ? 4
      : itemSetRingArbitration.value!.candidates.length === 4 ? 2
        : Math.min(itemSetRingArbitration.value!.candidates.length,
          Math.max(1, Math.floor((available - ringInset + gap) / (cardWidth + gap))))
    : 1
  const ordinaryWidth = groups.length ? columns * groupWidth + (columns - 1) * gap : 0
  const ringWidth = ringGroup
    ? fourRingSingleRow ? regularRowWidth
      : ringColumns * cardWidth + (ringColumns - 1) * gap + ringInset
    : 0
  if (pendingItemSetAddition.value !== plan) return
  conflictLayout.value = { cardWidth, groupWidth, columns, ringColumns,
    ringCenterGap: fourRingSingleRow ? fourRingCenterGap : gap,
    contentWidth: Math.max(ordinaryWidth, ringWidth), left: 0, top: 0 }
  await nextTick()
  if (pendingItemSetAddition.value !== plan || !conflictLayout.value) return
  const rect = panel.getBoundingClientRect()
  // Snap the centered border box, never its intrinsic cards or inner spacing.
  conflictLayout.value = { ...conflictLayout.value,
    left: Math.floor((window.innerWidth - rect.width) / 2),
    top: Math.floor((window.innerHeight - rect.height) / 2),
  }
}
function scheduleConflictLayout(): void {
  if (!pendingItemSetAddition.value || conflictLayoutFrame) return
  conflictLayoutFrame = requestAnimationFrame(() => {
    conflictLayoutFrame = 0
    void measureConflictLayout()
  })
}
watch([itemSetAdditionConflicts, uiGeometryStyle], scheduleConflictLayout, { flush: 'post' })
const appliedBuildModifierTotals = computed(() => appliedBuildModifiers.value.reduce((totals, modifier) => {
  if (!modifier.statKey || !Number.isFinite(modifier.value) || !Number.isFinite(modifier.count)) return totals
  totals.set(modifier.statKey, (totals.get(modifier.statKey) || 0) + Math.trunc(modifier.value) * Math.max(0, Math.trunc(modifier.count)))
  return totals
}, new Map<string, number>()))
// Keep the unmodified equipment totals alongside the displayed totals.  This
// lets each stat explain its real sources without counting an applied spell
// buff twice through a derived stat such as Initiative or Pods.
const baseStats = computed<BuildStat[]>(() => (
  data.value ? buildStats(data.value, build.value, characteristics.value) : []
))
const baseStatByKeyword = computed(() => new Map(baseStats.value.map((stat) => [stat.keyword, stat])))
const itemStatSourceValues = computed(() => {
  const sources = new Map<string, Map<string, number>>()
  if (!data.value) return sources
  BUILD_SLOTS.forEach((slot) => {
    if (!build.value.slots[slot.key]) return
    const sourceState: BuildState = {
      ...build.value,
      slots: Object.fromEntries(BUILD_SLOTS.map((candidate) => [
        candidate.key,
        candidate.key === slot.key ? build.value.slots[slot.key] : null,
      ])),
      exoticBonuses: {},
      itemForgemagie: build.value.itemForgemagie?.[slot.key]
        ? { [slot.key]: build.value.itemForgemagie[slot.key] }
        : {},
    }
    sources.set(slot.key, new Map(buildStats(data.value!, sourceState, characteristics.value)
      .map((stat) => [stat.keyword, stat.value])))
  })
  return sources
})
const stats = computed<BuildStat[]>(() => {
  const rows = baseStats.value.map((stat) => ({ ...stat }))
  const byKeyword = new Map(rows.map((row) => [row.keyword, row]))
  appliedBuildModifierTotals.value.forEach((amount, keyword) => {
    if (!amount) return
    const existing = byKeyword.get(keyword)
    if (existing) {
      existing.value += amount
      return
    }
    const characteristic = characteristics.value.find((entry) => entry.keyword === keyword)
    // `finalDamagePercent`, for example, is used by the spell calculator but
    // is not a visible stat of a build. Do not fabricate an extra row for it.
    if (!characteristic || characteristic.visible === false) return
    const row: BuildStat = {
      characteristicId: characteristic.id,
      keyword,
      name: characteristic.name,
      value: amount,
      order: characteristic.order,
      iconFile: characteristic.icon_file,
      categoryId: characteristic.category_id,
    }
    rows.push(row)
    byKeyword.set(keyword, row)
  })
  return rows.sort((left, right) => left.order - right.order || left.name.localeCompare(right.name, 'fr'))
})
const characterLevelInputValue = computed(() => characterLevelDraft.value ?? String(characterLevel.value))
const characteristicById = computed(() => new Map(characteristics.value.map((row) => [row.id, row])))
const characteristicByKeyword = computed(() => new Map(characteristics.value.map((row) => [row.keyword, row])))
const effectDefinitionById = computed(() => new Map(effectDefinitions.value.map((row) => [row.id, row])))
const statByKeyword = computed(() => new Map(stats.value.map((stat) => [stat.keyword, stat])))
const characteristicPointBudget = computed(() => characteristicPointsForLevel(characterLevel.value))
const characteristicAllocationSpent = computed(() => characteristicAllocationTotal(build.value.characteristicAllocation))
const characteristicPointsRemaining = computed(() => characteristicPointBudget.value - characteristicAllocationSpent.value)
const characteristicBudgetState = computed(() => resolveDcDenseStatState({
  value: characteristicPointsRemaining.value,
  buffModified: false,
}))
const characteristicAllocationRows = computed(() => ALLOCATABLE_CHARACTERISTICS.map((key) => {
  const characteristic = characteristicByKeyword.value.get(key)
  const allocation = Math.max(0, Math.trunc(Number(build.value.characteristicAllocation?.[key]) || 0))
  const scroll = Math.max(0, Math.min(100, Math.trunc(Number(build.value.characteristicScroll?.[key]) || 0)))
  const equipment = statByKeyword.value.get(key)?.value || 0
  const receivesPower = key === 'strength' || key === 'intelligence' || key === 'chance' || key === 'agility'
  const total = allocation + scroll + equipment
  const totalState = resolveDcDenseStatState({
    value: total,
    buffModified: appliedBuildModifiers.value.some((modifier) => modifier.statKey === key && modifier.count > 0),
  })
  const equipmentWithPower = receivesPower ? total + statValue('damagePercent') : null
  const equipmentWithPowerState = equipmentWithPower === null
    ? null
    : resolveDcDenseStatState({
        value: equipmentWithPower,
        buffModified: appliedBuildModifiers.value.some((modifier) => (
          (modifier.statKey === key || modifier.statKey === 'damagePercent') && modifier.count > 0
        )),
      })
  return {
    key,
    label: characteristicLabel(key, characteristic?.name),
    // Les six caractéristiques emploient le mapping canonique de l'interface.
    // Les fichiers bruts du catalogue ne désignent pas toujours le bon symbole
    // (notamment les variantes élémentaires de résistance).
    iconFile: STAT_ICON_FILES[key] || characteristic?.icon_file || null,
    allocation,
    scroll,
    equipment,
    equipmentWithPower,
    equipmentWithPowerState,
    total,
    totalState,
  }
}))
const highestEquippedItemLevel = computed(() => equipped.value.reduce((highest, item) => Math.max(highest, Number(item.level) || 0), 0))
const quickExoticBonuses = computed(() => [
  { key: 'actionPoints' as const, label: characteristicLabel('actionPoints'), iconFile: STAT_ICON_FILES.actionPoints },
  { key: 'movementPoints' as const, label: characteristicLabel('movementPoints'), iconFile: STAT_ICON_FILES.movementPoints },
  { key: 'range' as const, label: characteristicLabel('range'), iconFile: STAT_ICON_FILES.range },
].map((bonus) => ({ ...bonus, active: Boolean(build.value.exoticBonuses?.[bonus.key]) })))
const activeItemExoticForgemagieRows = computed<ItemExoticForgemagieRow[]>(() => {
  if (!activeSlot.value) return []
  const overrides = build.value.itemForgemagie?.[activeSlot.value.key] || {}
  return Object.entries(overrides)
    .map(([key, value]) => {
      const characteristicId = itemForgemagieExoticCharacteristicId(key)
      const characteristic = characteristicId === null ? undefined : characteristicById.value.get(characteristicId)
      if (!characteristic || !Number.isFinite(Number(value))) return null
      return { characteristic, key, value: Math.trunc(Number(value)) }
    })
    .filter((row): row is ItemExoticForgemagieRow => Boolean(row))
    .sort((left, right) => compareGlobalForgemagieBonuses(
      { key: left.characteristic.keyword, label: forgemagieCharacteristicLabel(left.characteristic), iconFile: '', amount: left.value, tone: 'exotic' },
      { key: right.characteristic.keyword, label: forgemagieCharacteristicLabel(right.characteristic), iconFile: '', amount: right.value, tone: 'exotic' },
    ))
})

function exoticCharacteristicIdentity(characteristic: Characteristic | undefined, fallbackId?: number): string {
  // DofusDB exposes vitality and hit points separately although they share the same FM line in-game.
  if (characteristic?.keyword === 'vitality' || characteristic?.keyword === 'hitPoints') return 'vitality'
  return characteristic?.keyword ? `keyword:${characteristic.keyword}` : `id:${fallbackId ?? ''}`
}

const availableItemExoticCharacteristics = computed(() => {
  const item = activeSlotItem.value
  if (!item) return []
  const naturalCharacteristicIds = new Set((item.effects || []).map((effect) => exoticCharacteristicIdentity(
    characteristicById.value.get(effect.characteristic),
    effect.characteristic,
  )))
  const existingCharacteristicIds = new Set(activeItemExoticForgemagieRows.value.map((row) => exoticCharacteristicIdentity(row.characteristic)))
  return characteristics.value
    .filter((characteristic) => characteristic.visible !== false
      && Boolean(STAT_ICON_FILES[characteristic.keyword])
      && !naturalCharacteristicIds.has(exoticCharacteristicIdentity(characteristic))
      && !existingCharacteristicIds.has(exoticCharacteristicIdentity(characteristic)))
    .sort((left, right) => compareEffectDisplayOrder(left.keyword, left.name, right.keyword, right.name))
})
const exoticCharacteristicDraftEntry = computed(() => {
  if (exoticCharacteristicDraft.value === null) return null
  const characteristicId = Number(exoticCharacteristicDraft.value)
  return Number.isInteger(characteristicId) ? characteristicById.value.get(characteristicId) || null : null
})
const exoticCharacteristicDraftLabel = computed(() => {
  const characteristic = exoticCharacteristicDraftEntry.value
  return characteristic ? forgemagieCharacteristicLabel(characteristic) : 'Ajouter un exo…'
})
const itemExoticForgemagieBonuses = computed<GlobalForgemagieBonus[]>(() => {
  const totals = new Map<string, GlobalForgemagieBonus>()
  BUILD_SLOTS.forEach((slot) => {
    const overrides = build.value.itemForgemagie?.[slot.key] || {}
    Object.entries(overrides).forEach(([key, value]) => {
      const characteristicId = itemForgemagieExoticCharacteristicId(key)
      const characteristic = characteristicId === null ? undefined : characteristicById.value.get(characteristicId)
      const amount = Math.trunc(Number(value))
      if (!characteristic || !amount) return
      const existing = totals.get(characteristic.keyword)
      if (existing) existing.amount += amount
      else totals.set(characteristic.keyword, {
        key: characteristic.keyword,
        label: forgemagieCharacteristicLabel(characteristic),
        iconFile: STAT_ICON_FILES[characteristic.keyword] || characteristic.icon_file || '',
        amount,
        tone: 'exotic',
      })
    })
  })
  return [...totals.values()]
})
const itemOvermageBonuses = computed<GlobalForgemagieBonus[]>(() => {
  const overmageTotals = new Map<string, GlobalForgemagieBonus>()
  const undermageTotals = new Map<string, GlobalForgemagieBonus>()
  BUILD_SLOTS.forEach((slot) => {
    const item = slotItems.value[slot.key]
    if (!item) return
    itemVisibleEffectRows(item).forEach(({ effect, index }) => {
      const bounds = effect.to === 0 ? [effect.from] : [effect.from, effect.to]
      const minimum = Math.min(...bounds)
      const maximum = Math.max(...bounds)
      const current = itemEffectValue(slot.key, effect, index)
      const characteristic = characteristicById.value.get(effect.characteristic)
      const key = characteristic?.keyword || String(effect.characteristic)
      const target = current > maximum ? overmageTotals : current < minimum ? undermageTotals : null
      if (!target) return
      const amount = current > maximum ? current - maximum : current - minimum
      const existing = target.get(key)
      if (existing) existing.amount += amount
      else target.set(key, {
        key,
        label: forgemagieEffectLabel(effect),
        iconFile: effectIconFile(effect),
        amount,
        tone: current > maximum ? 'overmage' : 'undermage',
      })
    })
  })
  return [...overmageTotals.values(), ...undermageTotals.values()]
    .sort(compareGlobalForgemagieBonuses)
})
const globalForgemagieBonuses = computed<GlobalForgemagieBonus[]>(() => (
  aggregateGlobalForgemagieBonuses([
    ...quickExoticBonuses.value
      .filter((bonus) => bonus.active)
      .map(({ key, label, iconFile }) => ({ key, label, iconFile, amount: 1, tone: 'exotic' as const })),
    ...itemExoticForgemagieBonuses.value,
    ...itemOvermageBonuses.value,
  ]).sort(compareGlobalForgemagieBonuses)
))
const globalForgemagieUsesTwoColumns = computed(() => (
  globalForgemagieColumnCapacity.value > 0
  && globalForgemagieBonuses.value.length > globalForgemagieColumnCapacity.value
))
const globalForgemagieEntries = computed(() => {
  const capacity = Math.max(1, globalForgemagieColumnCapacity.value)
  return globalForgemagieBonuses.value.map((bonus, index) => {
    if (!globalForgemagieUsesTwoColumns.value) return { bonus, position: undefined }
    const isFirstColumn = index < capacity
    return {
      bonus,
      position: {
        gridColumn: isFirstColumn ? 1 : 2,
        gridRow: isFirstColumn ? index + 1 : index - capacity + 1,
      },
    }
  })
})

function statValue(...keywords: string[]): number {
  for (const keyword of keywords) {
    const stat = statByKeyword.value.get(keyword)
    if (stat) return stat.value
  }
  return 0
}

function appliedBuffSources(...keywords: string[]): AppliedBuildModifier[] {
  return appliedBuildModifiers.value.filter((modifier) => keywords.includes(modifier.statKey) && modifier.count > 0)
}

function appliedBuffLines(...keywords: string[]): string[] {
  const sources = appliedBuffSources(...keywords)
  return sources.map((source) => `${tooltipSignedValue(source.value * source.count)} ${source.label} · ${source.spellName} (${source.className})`)
}

function tooltipStatSuffix(keyword: string): string {
  return keyword === 'criticalHit'
    || keyword.endsWith('ElementResistPercent')
    || keyword.startsWith('dealtDamageMultiplier')
    || keyword.startsWith('receivedDamageMultiplier')
    || keyword === 'finalDamagePercent'
    ? ' %'
    : ''
}

function tooltipSignedValue(value: number, keyword = ''): string {
  return `${value >= 0 ? '+' : '-'} ${formatEffectNumber(Math.abs(value))}${tooltipStatSuffix(keyword)}`
}

function baseStatValue(keyword: string): number {
  return baseStatByKeyword.value.get(keyword)?.value || 0
}

function baseCharacteristicValue(key: AllocatableCharacteristic): number {
  const allocation = Math.max(0, Math.trunc(Number(build.value.characteristicAllocation?.[key]) || 0))
  const scroll = Math.max(0, Math.min(100, Math.trunc(Number(build.value.characteristicScroll?.[key]) || 0)))
  return allocation + scroll + baseStatValue(key)
}

function itemStatSourceValue(slot: BuildSlot, keyword: string): number {
  // The values are generated with the exact build calculator once per build
  // update, rather than reinterpreting the raw effect rows on every hover.
  return itemStatSourceValues.value.get(slot.key)?.get(keyword) || 0
}

function itemStatSourceLines(keyword: string): string[] {
  const lines: string[] = []
  BUILD_SLOTS.forEach((slot) => {
    const item = slotItems.value[slot.key]
    if (!item) return
    const value = itemStatSourceValue(slot, keyword)
    if (!value) return
    const hasForgemagie = (item.effects || []).some((effect, index) => (
      characteristicById.value.get(effect.characteristic)?.keyword === keyword
      && itemEffectValue(slot.key, effect, index) !== effectValue(effect)
    ))
    const hasExotic = Object.entries(build.value.itemForgemagie?.[slot.key] || {}).some(([key, rawValue]) => {
      const characteristicId = itemForgemagieExoticCharacteristicId(key)
      return characteristicId !== null
        && characteristicById.value.get(characteristicId)?.keyword === keyword
        && Boolean(Math.trunc(Number(rawValue)))
    })
    const sourceKind = hasForgemagie && hasExotic
      ? ' · forgemagie · exo'
      : hasForgemagie
        ? ' · forgemagie'
        : hasExotic
          ? ' · exo'
          : ''
    lines.push(`${tooltipSignedValue(value, keyword)} · ${item.name}${sourceKind}`)
  })
  setBonuses.value.forEach((bonus) => {
    bonus.effects.forEach((effect) => {
      const characteristic = characteristicById.value.get(effect.characteristic)
      if (characteristic?.keyword !== keyword) return
      const value = effectValue(effect)
      if (value) lines.push(`${tooltipSignedValue(value, keyword)} · ${bonus.itemSet.name}`)
    })
  })
  if (['actionPoints', 'movementPoints', 'range'].includes(keyword) && build.value.exoticBonuses?.[keyword as ExoticBonus]) {
    lines.push(`+ 1 · Exo rapide`)
  }
  return lines
}

function tooltipLineValue(line: string): number {
  const match = line.match(/^([+-])\s*([\d\s\u202f]+)/)
  if (!match) return 0
  const amount = Number(match[2].replace(/\D/g, '')) || 0
  return match[1] === '-' ? -amount : amount
}

function sortTooltipLines(lines: string[]): string[] {
  return [...lines].sort((left, right) => Math.abs(tooltipLineValue(right)) - Math.abs(tooltipLineValue(left)) || left.localeCompare(right, 'fr'))
}

function tooltipLineSetId(line: string): number | null {
  const setItem = equipped.value.find((item) => (
    line.includes(`· ${item.name}`)
    && activeSetIds.value.includes(Number(item.item_set_id))
  ))
  if (setItem) return Number(setItem.item_set_id)
  const setBonus = setBonuses.value.find((bonus) => line.includes(`· ${bonus.itemSet.name}`))
  return setBonus ? Number(setBonus.itemSet.id) : null
}

function tooltipLineSetAccent(line: string): string {
  return tooltipLineSetId(line) ? 'set-accent' : ''
}

function tooltipLineIsLegendary(line: string): boolean {
  return equipped.value.some((item) => isLegendaryItem(item) && line.includes(`· ${item.name}`))
}

function tooltipLineIsHeading(line: string): boolean {
  return ['Bonus sorts', 'Malus sorts', 'Caractéristiques', 'Bonus stuff', 'Malus stuff'].includes(line)
}

function tooltipLineParts(line: string): { value: string; source: string } {
  const match = line.match(/^([+-]\s*[\d\s\u202f]+(?:\s*%)?)(.*)$/)
  return match ? { value: match[1], source: match[2] } : { value: '', source: line }
}

function tooltipLineTone(line: string): 'positive' | 'negative' | '' {
  const value = tooltipLineValue(line)
  return value > 0 ? 'positive' : value < 0 ? 'negative' : ''
}

function statTooltipTitle(_label: string, keyword: string, detailLines: string[] = [], buffKeywords: string[] = [keyword]): string {
  const buffLines = appliedBuffLines(...buffKeywords)
  const itemLines = itemStatSourceLines(keyword)
  const sections: string[] = []
  const appendSection = (title: string, lines: string[]) => {
    if (lines.length) sections.push(`${title}\n${sortTooltipLines(lines).join('\n')}`)
  }
  appendSection('Bonus sorts', buffLines.filter((line) => tooltipLineValue(line) > 0))
  appendSection('Malus sorts', buffLines.filter((line) => tooltipLineValue(line) < 0))
  appendSection('Caractéristiques', detailLines)
  appendSection('Bonus stuff', itemLines.filter((line) => tooltipLineValue(line) > 0))
  appendSection('Malus stuff', itemLines.filter((line) => tooltipLineValue(line) < 0))
  if (!sections.length) sections.push('Aucune source externe')
  return sections.join('\n\n')
}

function overviewBuffKeys(key: string): string[] {
  if (key === 'hitPoints') return ['hitPoints', 'vitality']
  if (key === 'initiative') return ['initiative', 'strength', 'intelligence', 'chance', 'agility']
  if (key === 'prospecting') return ['magicFind', 'prospecting', 'chance']
  if (key === 'weight') return ['weight', 'pods', 'strength']
  if (key === 'tackleEvade') return ['tackleEvade', 'agility']
  if (key === 'tackleBlock') return ['tackleBlock', 'agility']
  if (key === 'dodgeAp') return ['DodgeApLostProbability', 'wisdom']
  if (key === 'dodgeMp') return ['DodgeMpLostProbability', 'wisdom']
  if (key === 'apReduction') return ['apReduction', 'wisdom']
  if (key === 'mpReduction') return ['mpReduction', 'wisdom']
  return [key]
}

function overviewStatHasBuff(stat: OverviewStat): boolean {
  return appliedBuffSources(...overviewBuffKeys(stat.key)).length > 0
}

function overviewStatTitle(stat: OverviewStat): string {
  const details: string[] = []
  if (stat.key === 'hitPoints') {
    details.push(`${tooltipSignedValue(characterBaseHitPoints(characterLevel.value))} · Niveau ${characterLevel.value}`)
    details.push(`${tooltipSignedValue(baseCharacteristicValue('vitality'))} · ${characteristicLabel('vitality')}`)
  } else if (stat.key === 'prospecting') {
    details.push('+ 100 · Base')
    details.push(`${tooltipSignedValue(characteristicThresholdBonus(baseCharacteristicValue('chance')))} · ${characteristicLabel('chance')} / 10`)
  } else if (stat.key === 'actionPoints') {
    details.push(`${tooltipSignedValue(6 + (characterLevel.value >= 100 ? 1 : 0))} · Base`)
  } else if (stat.key === 'movementPoints') {
    details.push('+ 3 · Base')
  } else if (stat.key === 'initiative') {
    ;(['strength', 'intelligence', 'chance', 'agility'] as AllocatableCharacteristic[]).forEach((key) => {
      const characteristic = characteristicByKeyword.value.get(key)
      details.push(`${tooltipSignedValue(baseCharacteristicValue(key))} · ${characteristicLabel(key, characteristic?.name)}`)
    })
  } else if (stat.key === 'summons') {
    details.push('+ 1 · Base')
  } else if (stat.key === 'tackleEvade' || stat.key === 'tackleBlock') {
    details.push(`${tooltipSignedValue(characteristicThresholdBonus(baseCharacteristicValue('agility')))} · ${characteristicLabel('agility')} / 10`)
  } else if (['dodgeAp', 'dodgeMp', 'apReduction', 'mpReduction'].includes(stat.key)) {
    details.push(`${tooltipSignedValue(characteristicThresholdBonus(baseCharacteristicValue('wisdom')))} · ${characteristicLabel('wisdom')} / 10`)
  } else if (stat.key === 'weight') {
    details.push('+ 1 000 · Base')
    details.push(`${tooltipSignedValue(baseCharacteristicValue('strength') * 5)} · ${characteristicLabel('strength')} × 5`)
  }
  const directKey = stat.key === 'summons' ? 'maxSummonedCreaturesBoost'
    : stat.key === 'prospecting' ? 'magicFind'
      : stat.key === 'weight' ? 'weight'
        : stat.key === 'dodgeAp' ? 'DodgeApLostProbability'
          : stat.key === 'dodgeMp' ? 'DodgeMpLostProbability'
            : stat.key
  return statTooltipTitle(stat.label, directKey, details, overviewBuffKeys(stat.key))
}

function characteristicTooltipTitle(key: AllocatableCharacteristic): string {
  const characteristic = characteristicByKeyword.value.get(key)
  const allocation = Math.max(0, Math.trunc(Number(build.value.characteristicAllocation?.[key]) || 0))
  const scroll = Math.max(0, Math.min(100, Math.trunc(Number(build.value.characteristicScroll?.[key]) || 0)))
  const details = [
    `${tooltipSignedValue(allocation)} · Points`,
    `${tooltipSignedValue(scroll)} · Parchemins`,
  ]
  return statTooltipTitle(characteristicLabel(key, characteristic?.name), key, details)
}

function allocatedCharacteristicValue(key: AllocatableCharacteristic): number {
  return characteristicAllocationRows.value.find((row) => row.key === key)?.total || 0
}

function toggleQuickExoticBonus(key: ExoticBonus): void {
  build.value = {
    ...build.value,
    exoticBonuses: {
      ...build.value.exoticBonuses,
      [key]: !build.value.exoticBonuses?.[key],
    },
  }
}

const overviewTopColumns = computed<OverviewStat[][]>(() => [
  [
    { key: 'hitPoints', label: characteristicLabel('hitPoints'), value: characterBaseHitPoints(characterLevel.value) + allocatedCharacteristicValue('vitality') + statValue('hitPoints'), iconFile: STAT_ICON_FILES.hitPoints },
    { key: 'prospecting', label: characteristicLabel('magicFind'), value: 100 + characteristicThresholdBonus(allocatedCharacteristicValue('chance')) + statValue('magicFind', 'prospecting'), iconFile: STAT_ICON_FILES.magicFind },
    { key: 'actionPoints', label: characteristicLabel('actionPoints'), value: 6 + (characterLevel.value >= 100 ? 1 : 0) + statValue('actionPoints'), iconFile: STAT_ICON_FILES.actionPoints, maximum: 12 },
    { key: 'movementPoints', label: characteristicLabel('movementPoints'), value: 3 + statValue('movementPoints'), iconFile: STAT_ICON_FILES.movementPoints, maximum: 6 },
    { key: 'range', label: characteristicLabel('range'), value: statValue('range'), iconFile: STAT_ICON_FILES.range, maximum: 6 },
  ],
  [
    { key: 'initiative', label: characteristicLabel('initiative'), value: allocatedCharacteristicValue('strength') + allocatedCharacteristicValue('intelligence') + allocatedCharacteristicValue('chance') + allocatedCharacteristicValue('agility') + statValue('initiative'), iconFile: STAT_ICON_FILES.initiative },
    { key: 'criticalHit', label: characteristicLabel('criticalHit'), value: statValue('criticalHit'), iconFile: STAT_ICON_FILES.criticalHit, maximum: 100 },
    { key: 'summons', label: characteristicLabel('maxSummonedCreaturesBoost'), value: 1 + statValue('maxSummonedCreaturesBoost'), iconFile: STAT_ICON_FILES.maxSummonedCreaturesBoost, maximum: 6 },
    { key: 'healBonus', label: characteristicLabel('healBonus'), value: statValue('healBonus'), iconFile: STAT_ICON_FILES.healBonus },
    { key: 'damagePercent', label: characteristicLabel('damagePercent'), value: statValue('damagePercent'), iconFile: STAT_ICON_FILES.damagePercent },
  ],
])

const overviewBottomColumns = computed<OverviewStat[][]>(() => [
  [
    { key: 'tackleEvade', label: characteristicLabel('tackleEvade'), value: characteristicThresholdBonus(allocatedCharacteristicValue('agility')) + statValue('tackleEvade'), iconFile: STAT_ICON_FILES.tackleEvade },
    { key: 'dodgeAp', label: characteristicLabel('DodgeApLostProbability'), value: characteristicThresholdBonus(allocatedCharacteristicValue('wisdom')) + statValue('DodgeApLostProbability'), iconFile: STAT_ICON_FILES.DodgeApLostProbability },
    { key: 'dodgeMp', label: characteristicLabel('DodgeMpLostProbability'), value: characteristicThresholdBonus(allocatedCharacteristicValue('wisdom')) + statValue('DodgeMpLostProbability'), iconFile: STAT_ICON_FILES.DodgeMpLostProbability },
    { key: 'weight', label: characteristicLabel('weight'), value: 1000 + allocatedCharacteristicValue('strength') * 5 + statValue('weight', 'pods'), iconFile: STAT_ICON_FILES.weight },
  ],
  [
    { key: 'tackleBlock', label: characteristicLabel('tackleBlock'), value: characteristicThresholdBonus(allocatedCharacteristicValue('agility')) + statValue('tackleBlock'), iconFile: STAT_ICON_FILES.tackleBlock },
    { key: 'apReduction', label: characteristicLabel('apReduction'), value: characteristicThresholdBonus(allocatedCharacteristicValue('wisdom')) + statValue('apReduction'), iconFile: STAT_ICON_FILES.apReduction },
    { key: 'mpReduction', label: characteristicLabel('mpReduction'), value: characteristicThresholdBonus(allocatedCharacteristicValue('wisdom')) + statValue('mpReduction'), iconFile: STAT_ICON_FILES.mpReduction },
    { key: 'stuffLevel', label: 'Niv. stuff', value: highestEquippedItemLevel.value, iconFile: '', materialIcon: 'arrow_upward' },
  ],
])
const statBoardGroups = computed(() => [
  {
    key: 'damage',
    label: 'Dommages',
    columns: [
      [
        statBoardRow('neutralDamageBonus'),
        statBoardRow('earthDamageBonus'),
        statBoardRow('fireDamageBonus'),
        statBoardRow('waterDamageBonus'),
        statBoardRow('airDamageBonus'),
        statBoardRow('allDamageBonus'),
      ],
      [
        statBoardRow('criticalDamageBonus'),
        statBoardRow('pushDamageBonus'),
        statBoardRow('dealtDamageMultiplierWeapon'),
        statBoardRow('dealtDamageMultiplierSpells'),
        statBoardRow('dealtDamageMultiplierMelee'),
        statBoardRow('dealtDamageMultiplierDistance'),
      ],
    ],
  },
  {
    key: 'resistance',
    label: 'Résistances',
    columns: [
      [
        statBoardRow('neutralElementReduction'),
        statBoardRow('earthElementReduction'),
        statBoardRow('fireElementReduction'),
        statBoardRow('waterElementReduction'),
        statBoardRow('airElementReduction'),
        statBoardRow('criticalDamageReduction'),
        statBoardRow('receivedDamageMultiplierMelee'),
        statBoardRow('receivedDamageMultiplierWeapon'),
      ],
      [
        statBoardRow('neutralElementResistPercent'),
        statBoardRow('earthElementResistPercent'),
        statBoardRow('fireElementResistPercent'),
        statBoardRow('waterElementResistPercent'),
        statBoardRow('airElementResistPercent'),
        statBoardRow('pushDamageReduction'),
        statBoardRow('receivedDamageMultiplierDistance'),
        statBoardRow('receivedDamageMultiplierSpells'),
      ],
    ],
  },
])
const activeCharacterClass = computed(() => CHARACTER_CLASSES.find((row) => row.key === build.value.classKey) || CHARACTER_CLASSES[7])
const activeCharacterGender = computed<'male' | 'female'>(() => build.value.gender === 'female' ? 'female' : 'male')
const DEFAULT_CHARACTER_ORIENTATION = 1
const activeCharacterOrientation = computed(() => CHARACTER_ORIENTATIONS.includes(build.value.orientation as any) ? build.value.orientation as number : DEFAULT_CHARACTER_ORIENTATION)
const useExperimentalCharacterRenderer = computed(() => false)
const characterPortraitPath = computed(() => characterRenderPath(activeCharacterClass.value.id, activeCharacterGender.value, activeCharacterOrientation.value))
const characterEquipmentIds = computed(() => Object.values(build.value.slots)
  .filter((itemId): itemId is number => Number.isInteger(itemId) && Number(itemId) > 0))
const characterMountItemId = computed(() => build.value.slots.pet || null)
const leftCharacterSlots = computed(() => LEFT_CHARACTER_SLOT_KEYS.map((key) => slotForKey(key)).filter((slot): slot is BuildSlot => Boolean(slot)))
const rightCharacterSlots = computed(() => RIGHT_CHARACTER_SLOT_KEYS.map((key) => slotForKey(key)).filter((slot): slot is BuildSlot => Boolean(slot)))
const dofusCharacterSlots = computed(() => DOFUS_SLOT_KEYS.map((key) => slotForKey(key)).filter((slot): slot is BuildSlot => Boolean(slot)))

const EMPTY_SLOT_ICON_NAMES: Record<string, string> = {
  amulet: 'collar',
  shield: 'shield',
  ring1: 'ring',
  ring2: 'ring',
  belt: 'belt',
  boots: 'shoe',
  hat: 'helmet',
  weapon: 'weapon',
  cloak: 'cape',
  pet: 'pet',
  dofus1: 'dofus',
  dofus2: 'dofus',
  dofus3: 'dofus',
  dofus4: 'dofus',
  dofus5: 'dofus',
  dofus6: 'dofus',
}

function emptySlotIconUrl(slotKey: string): string {
  const icon = EMPTY_SLOT_ICON_NAMES[slotKey]
  return icon ? `/ui-icons/slots/slot-${icon}.png` : ''
}

function slotEmptyLabelLines(slotKey: string): string[] {
  if (slotKey === 'pet') return ['Familier', 'Montilier', 'Monture']
  if (slotKey === 'dofus1') return ['Dofus', 'Trophée', 'Prysmaradite']
  if (slotKey.startsWith('dofus')) return ['Dofus', 'Trophée']
  return [slotForKey(slotKey)?.label || slotKey]
}

function slotDisplayLabel(slotKey: string): string {
  return slotEmptyLabelLines(slotKey).join(' · ')
}

function slotSearchLabel(slot: BuildSlot): string {
  return slot.label
}

function replacementDestinationLabel(slot: BuildSlot | string): string {
  const buildSlot = typeof slot === 'string' ? slotForKey(slot) : slot
  if (!buildSlot) return String(slot)
  const ringMatch = /^ring(\d+)$/.exec(buildSlot.key)
  if (ringMatch) return `Anneau ${ringMatch[1]}`
  const dofusMatch = /^dofus(\d+)$/.exec(buildSlot.key)
  if (dofusMatch) return `Dofus ${dofusMatch[1]}`
  return buildSlot.label
}
const syncRows = computed(() => {
  const rows = syncTaskOrder.map((key) => syncTasks.value[key])
  return syncVisible.value ? rows : rows.filter((task) => task.total > 0 || task.done > 0)
})
const syncTotals = computed(() => {
  const rows = syncRows.value
  const estimatedBytesTotal = rows.reduce((total, task) => total + estimatedTaskBytesTotal(task), 0)
  return {
    done: rows.reduce((total, task) => total + task.done, 0),
    total: rows.reduce((total, task) => total + task.total, 0),
    bytesDone: rows.reduce((total, task) => total + task.bytesDone, 0),
    bytesTotal: rows.reduce((total, task) => total + (task.bytesTotal || 0), 0),
    estimatedBytesTotal,
  }
})
const syncPercent = computed(() => {
  const countPercent = syncTotals.value.total > 0
    ? Math.min(100, Math.round((syncTotals.value.done / syncTotals.value.total) * 100))
    : 0
  if (syncTotals.value.estimatedBytesTotal > 0) {
    const bytePercent = Math.min(100, Math.round((syncTotals.value.bytesDone / syncTotals.value.estimatedBytesTotal) * 100))
    return Math.max(countPercent, bytePercent)
  }
  return countPercent
})
const syncEta = computed(() => {
  const speed = syncMeasuredSpeed.value
  const estimatedRemainingBytes = Math.max(0, syncTotals.value.estimatedBytesTotal - syncTotals.value.bytesDone)
  if (speed > 0 && estimatedRemainingBytes > 0) return formatDuration(estimatedRemainingBytes / speed)
  const done = syncTotals.value.done
  const total = syncTotals.value.total
  const elapsedSeconds = Math.max(1, (Date.now() - syncStartedAt.value) / 1000)
  if (done > 0 && total > done) return formatDuration((elapsedSeconds / done) * (total - done))
  return 'en estimation'
})
const syncDownloadDetails = computed(() => {
  const bytesDone = syncTotals.value.bytesDone
  const estimatedTotal = syncTotals.value.estimatedBytesTotal
  const allProcessed = syncTotals.value.total > 0 && syncTotals.value.done >= syncTotals.value.total
  const remaining = Math.max(0, estimatedTotal - bytesDone)
  return [
    { label: 'Total', value: estimatedTotal ? `${allProcessed || estimatedTotal <= bytesDone ? '' : '~'}${formatBytes(Math.max(estimatedTotal, bytesDone))}` : 'en estimation' },
    { label: 'Restant', value: allProcessed ? '0 o' : (estimatedTotal ? `~${formatBytes(remaining)}` : 'en estimation') },
    { label: 'Vitesse', value: syncMeasuredSpeed.value > 0 ? `${formatBytes(syncMeasuredSpeed.value)}/s` : 'en estimation' },
    { label: 'Temps restant', value: allProcessed ? '0 s' : syncEta.value },
  ]
})

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

const TAURI_WINDOW_INTERACTIVE_SELECTOR = [
  'a',
  'button',
  'input',
  'select',
  'textarea',
  'label',
  'summary',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]:not([tabindex="-1"])',
  '[role="button"]',
  '[role="link"]',
  '[role="menu"]',
  '[role="menuitem"]',
  '[role="tab"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="option"]',
  '[role="dialog"]',
  '[role="tooltip"]',
  '[aria-controls]',
  '[aria-expanded]',
  '[aria-haspopup]',
  '[aria-pressed]',
  '.slot-card',
  '.dc-scroll-area',
  '.dc-scroll-area *',
  '[data-app-tooltip]',
  '[data-app-tooltip-icon]',
].join(', ')

// Ces états sont précisément les surfaces qui se ferment déjà par un clic
// extérieur dans le shell. Tant que l'une d'elles est ouverte, le shell doit
// laisser le clic atteindre sa fermeture historique avant de proposer un drag.
const hasDismissibleSurfaceOpen = computed(() => Boolean(
  activeSlotKey.value
  || searchOpen.value

  || clearBuildMenuOpen.value
  || allocationQuickActionsOpen.value
  || savedBuildMenuOpen.value
  || exoticCharacteristicPickerOpen.value
  || buildLibraryOpen.value
  || conditionIssueDialogOpen.value
  || buildNameDialogOpen.value
  || unsavedBuildDialogOpen.value
  || deleteBuildDialogOpen.value
  || importBuildDialogOpen.value
  || activeItemSet.value
  || pendingItemSetAddition.value
  || pendingEquipmentReplacement.value,
))

function isTauriStructuralShellDragTarget(target: Element, shell: EventTarget | null): boolean {
  if (!(shell instanceof Element)) return false

  // Les seules régions de drag réservées sont le fond extérieur du shell et
  // les vrais interstices de sa grille principale, jamais les vides internes
  // d'une surface Liquid.
  return target === shell || target.matches('.build-workspace')
}

function handleTauriWindowPointerDown(event: MouseEvent): void {
  if (!activeSurfaceStack.ownsInteraction()) return
  if (event.button !== 0 || !tauriAppWindow || !(event.target instanceof Element)) return
  if (event.target.closest(TAURI_WINDOW_INTERACTIVE_SELECTOR)) return

  if (isTauriStructuralShellDragTarget(event.target, event.currentTarget)) {
    void tauriAppWindow.startDragging()
    return
  }

  if (hasDismissibleSurfaceOpen.value) return

  void tauriAppWindow.startDragging()
}

async function enableTauriWindowShell(): Promise<void> {
  if (!isTauriRuntime()) return

  tauriWindowShellReady.value = true
  document.documentElement.dataset.tauriWindowShell = 'true'
  tauriAppWindow = getCurrentWindow()
  const syncMaximizedState = async () => {
    tauriWindowMaximized.value = await tauriAppWindow!.isMaximized()
    document.documentElement.dataset.tauriWindowMaximized = tauriWindowMaximized.value ? 'true' : 'false'
  }

  await syncMaximizedState()
  removeTauriWindowShellListeners = [
    await tauriAppWindow.onResized(() => { void syncMaximizedState() }),
  ]
}

function isSmokeMode(): boolean {
  try {
    return sessionStorage.getItem('buildplanner-smoke-mode') === '1'
  } catch {
    return false
  }
}

function isForceFullSyncRequested(): boolean {
  const url = new URL(window.location.href)
  return url.searchParams.has(FORCE_FULL_SYNC_PARAM) || localStorage.getItem(FORCE_FULL_SYNC_KEY) === '1'
}

function clearForceFullSyncRequest(): void {
  try {
    localStorage.removeItem(FORCE_FULL_SYNC_KEY)
  } catch {
    // Best effort only.
  }
  const url = new URL(window.location.href)
  if (url.searchParams.has(FORCE_FULL_SYNC_PARAM)) {
    url.searchParams.delete(FORCE_FULL_SYNC_PARAM)
    window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
  }
}

async function checkAppUpdate(): Promise<void> {
  if (!isTauriRuntime() || checkingAppUpdate.value || installingAppUpdate.value) return
  checkingAppUpdate.value = true
  appUpdateProgress.value = ''
  try {
    const { check } = await import('@tauri-apps/plugin-updater')
    const update = await check()
    if (!update) return
    appUpdate.value = update
    showAppUpdatePrompt.value = true
    await installAppUpdate()
  } catch {
    // An unavailable updater must never prevent offline use.
  } finally {
    checkingAppUpdate.value = false
  }
}

async function acquireAppUpdateLock(): Promise<() => void> {
  let heartbeatTimer: number | undefined
  while (true) {
    try {
      const result = await acquireSharedSyncLock('BuildPlanner', 'app-update')
      if (result.acquired) {
        heartbeatTimer = window.setInterval(() => {
          void heartbeatSharedSyncLock('BuildPlanner', 'app-update').catch(() => {})
        }, 1000)
        return () => {
          if (heartbeatTimer) window.clearInterval(heartbeatTimer)
          void releaseSharedSyncLock().catch(() => {})
        }
      }
      const owner = result.lock?.app || 'Une autre app'
      appUpdateProgress.value = `${owner} termine une opération commune. BuildPlanner attend son tour...`
      await sleep(1500)
    } catch {
      return () => {}
    }
  }
}

async function installAppUpdate(): Promise<void> {
  if (!appUpdate.value || installingAppUpdate.value) return
  installingAppUpdate.value = true
  appUpdateProgress.value = 'Préparation de la mise à jour...'
  let downloaded = 0
  let total: number | undefined
  let releaseAppUpdateLock: (() => void) | null = null
  try {
    releaseAppUpdateLock = await acquireAppUpdateLock()
    appUpdateProgress.value = 'Téléchargement de la mise à jour...'
    await appUpdate.value.downloadAndInstall((event: any) => {
      if (event.event === 'Started') {
        downloaded = 0
        total = event.data?.contentLength
      } else if (event.event === 'Progress') {
        downloaded += event.data?.chunkLength || 0
        appUpdateProgress.value = total
          ? `Téléchargement : ${Math.min(100, Math.round((downloaded / total) * 100))}%`
          : `Téléchargement : ${Math.round(downloaded / 1024 / 1024)} Mo`
      } else {
        appUpdateProgress.value = 'Installation terminée, redémarrage...'
      }
    })
    releaseAppUpdateLock()
    releaseAppUpdateLock = null
    const { relaunch } = await import('@tauri-apps/plugin-process')
    await relaunch()
  } catch (error) {
    appUpdateProgress.value = `Mise à jour impossible : ${String(error)}`
  } finally {
    if (releaseAppUpdateLock) releaseAppUpdateLock()
    installingAppUpdate.value = false
  }
}

function formatQuantity(value: number): string {
  return quantityFormatter.format(Math.max(0, Math.floor(Number(value) || 0)))
}

function formatEffectNumber(value: number): string {
  return quantityFormatter.format(Math.round(Number(value) || 0))
}

function formatGlobalForgemagieAmount(value: number): string {
  const rounded = Math.round(Number(value) || 0)
  return quantityFormatter.format(rounded)
}

function formatStatBoardValue(value: number): string {
  return formatEffectNumber(value)
}

function statBoardRow(keyword: string): BuildStat {
  const name = characteristicLabelWithUnit(
    characteristicLabel(keyword, characteristicByKeyword.value.get(keyword)?.name),
    denseCharacteristicUsesPercent(keyword),
  )
  const stat = statByKeyword.value.get(keyword)
  if (stat) return { ...stat, name }
  const characteristic = characteristicByKeyword.value.get(keyword)
  return {
    characteristicId: characteristic?.id || 0,
    keyword,
    name,
    value: 0,
    order: characteristic?.order ?? 999,
    iconFile: characteristic?.icon_file || null,
    categoryId: characteristic?.category_id ?? null,
  }
}

function statBoardMaximum(stat: BuildStat): number | null {
  return /ElementResistPercent$/i.test(stat.keyword) ? 50 : null
}

function itemSetName(item: CatalogItem): string {
  const setId = Number(item.item_set_id)
  if (!data.value || !Number.isFinite(setId) || setId <= 0) return ''
  return data.value.itemSets[String(setId)]?.name || ''
}

function setAccentClassForSet(setId: number | string | null | undefined): string {
  const numericSetId = Number(setId)
  if (!Number.isFinite(numericSetId) || numericSetId <= 0) return ''
  const accent = setAccentBySetId.value.get(numericSetId)
    || SET_ACCENT_KEYS[Math.abs(numericSetId) % SET_ACCENT_KEYS.length]
  return accent ? `set-accent set-accent-${accent}` : ''
}

function itemSetIdForItem(item: CatalogItem | null | undefined): number | null {
  const setId = Number(item?.item_set_id)
  return item && Number.isFinite(setId) && setId > 0 ? setId : null
}

function activeSetIdForItem(item: CatalogItem | null | undefined): number | null {
  const setId = itemSetIdForItem(item)
  return setId && activeSetIds.value.includes(setId) ? setId : null
}

function setAccentFallbackForItem(item: CatalogItem | null | undefined): string {
  const setId = itemSetIdForItem(item)
  if (!setId) return 'rgb(179 165 255)'
  const key = setAccentBySetId.value.get(setId)
    || SET_ACCENT_KEYS[Math.abs(setId) % SET_ACCENT_KEYS.length]
  return SET_ACCENT_FALLBACKS[key]
}

function quickExoticAccentProfile(key: ExoticBonus): AccentProfile {
  return {
    source: 'icon-dominant',
    colors: [{ css: QUICK_EXOTIC_ACCENTS[key] }],
  }
}

function slotAccentProfile(item: CatalogItem | null | undefined, iconDominant = false): AccentProfile | undefined {
  if (!item) return undefined
  if (isLegendaryItem(item)) return LEGENDARY_ACCENT_PROFILE
  if (iconDominant) {
    return {
      source: 'icon-dominant',
      colors: [{ css: 'var(--bp-accent-color, rgb(179 165 255))' }],
    }
  }
  if (!itemSetIdForItem(item)) return undefined
  return {
    source: 'set-dominant',
    colors: [{ css: `var(--bp-accent-color, ${setAccentFallbackForItem(item)})` }],
  }
}

function slotAccentLevel(item: CatalogItem | null | undefined, iconDominant = false): AccentLevel | undefined {
  if (!item) return undefined
  if (isLegendaryItem(item) || iconDominant) return 'asserted'
  const setId = itemSetIdForItem(item)
  if (!setId) return undefined
  return activeSetIdForItem(item) ? 'asserted' : 'tinted'
}

/** Conditions réemploie l'identité résolue du slot équipé, sans profil local. */
function slotUsesIconDominantProfile(slot: BuildSlot): boolean {
  return DOFUS_SLOT_KEYS.includes(slot.key)
}

function effectValue(effect: ItemEffect): number {
  if (effect.to === 0) return effect.from
  return Math.max(effect.from, effect.to)
}

function effectCharacteristic(effect: ItemEffect): Characteristic | undefined {
  return characteristicById.value.get(effect.characteristic)
}


function effectDisplayName(effect: ItemEffect): string {
  if (effect.effectId === 795) return 'Arme de chasse'
  const characteristic = effectCharacteristic(effect)
  return characteristic
    ? characteristicLabel(characteristic.keyword, characteristic.name)
    : `Stat ${effect.characteristic}`
}

function itemSearchTypeKey(item: CatalogItem): string {
  return `${itemSearchFilterGroup(item)}:${normalizeText(itemSearchTypeLabel(item))}`
}

function itemSearchTypeLabel(item: CatalogItem): string {
  return (item.type_name || item.raw_type || 'Type inconnu').replace(/^Certificat de\s+/i, '')
}

function itemSearchTypeIcon(label: string): string {
  const type = normalizeText(label)
  if (type.includes('amulette')) return 'all_inclusive'
  if (type.includes('anneau')) return 'album'
  if (type.includes('bottes')) return 'hiking'
  if (type.includes('bouclier')) return 'shield'
  if (type.includes('cape')) return 'checkroom'
  if (type.includes('ceinture')) return 'horizontal_rule'
  if (type.includes('chapeau')) return 'face_3'
  if (type.includes('dofus')) return 'egg_alt'
  if (type.includes('prysmaradite')) return 'auto_awesome'
  if (type.includes('trophee')) return 'emoji_events'
  if (type.includes('familier')) return 'pets'
  if (type.includes('dragodinde') || type.includes('muldo') || type.includes('volkorne') || type.includes('montilier')) return 'directions_run'
  if (type.includes('arc')) return 'archery'
  if (type.includes('dague')) return 'content_cut'
  if (type.includes('faux')) return 'agriculture'
  if (type.includes('hache') || type.includes('marteau')) return 'hardware'
  if (type.includes('pelle') || type.includes('pioche') || type.includes('outil')) return 'construction'
  if (type.includes('epee') || type.includes('lance')) return 'swords'
  if (type.includes('baguette') || type.includes('baton') || type.includes('arme magique')) return 'auto_fix_high'
  return 'category'
}

function compareItemSearchTypeFilters(
  group: ItemSearchFilterGroupId,
  left: ItemSearchTypeFilter,
  right: ItemSearchTypeFilter,
): number {
  const order = ITEM_SEARCH_TYPE_ORDER[group]
  const leftIndex = order.indexOf(normalizeText(left.label))
  const rightIndex = order.indexOf(normalizeText(right.label))
  const resolvedLeft = leftIndex === -1 ? order.length : leftIndex
  const resolvedRight = rightIndex === -1 ? order.length : rightIndex
  return resolvedLeft - resolvedRight || left.label.localeCompare(right.label, 'fr')
}

function itemSearchRepresentativeScore(item: CatalogItem): number {
  const preferredName = ITEM_SEARCH_TYPE_REPRESENTATIVES[normalizeText(itemSearchTypeLabel(item))]
  if (preferredName && normalizeText(item.name) === normalizeText(preferredName)) return -1
  const level = Math.max(1, Number(item.level) || 1)
  const imagePenalty = item.image_path || item.image_url ? 0 : 1_000_000
  return imagePenalty + Math.abs(level - 100) * 10_000 + item.id
}

function itemSearchFilterGroup(item: CatalogItem): ItemSearchFilterGroupId {
  const type = normalizeText(`${item.type_name} ${item.raw_type}`)
  if (item.raw_type === 'Arme') return 'weapon'
  if (/(^| )(dofus|trophee|prysmaradite)( |$)/.test(type)) return 'dofus'
  if (/(familier|montilier|monture|dragodinde|muldo|volkorne)/.test(type)) return 'companion'
  return 'equipment'
}


function addItemSearchTag(index: Map<string, Set<number>>, label: string, itemId: number): void {
  const normalized = normalizeText(label)
  if (!normalized) return
  const terms = new Set([normalized])
  normalized.split(' ').forEach((term) => {
    if (term.length >= 3 || ['pa', 'pm', 'po', 'pv'].includes(term)) terms.add(term)
  })
  terms.forEach((term) => {
    const existing = index.get(term)
    if (existing) existing.add(itemId)
    else index.set(term, new Set([itemId]))
  })
}

function matchesItemSearchTypes(item: CatalogItem): boolean {
  const filters = activeSlotTypeFilterState.value
  return matchesSearchTypeFilter(itemSearchTypeKey(item),
    filters?.included || includedItemSearchTypes.value,
    filters?.excluded || excludedItemSearchTypes.value)
}

function itemSearchStatValue(item: CatalogItem, filterKey: string): number | null {
  const specialFilter = ITEM_SEARCH_SPECIAL_STAT_FILTERS.find((filter) => filter.key === filterKey)
  if (specialFilter?.effectId) {
    return (item.effects || []).some((effect) => effect.effectId === specialFilter.effectId) ? 1 : null
  }
  let found = false
  let total = 0
  // Filter against the same effects displayed on an equipment card. Some
  // class items and mounts contain hidden technical effects that reuse a stat
  // characteristic (notably vitality) but are not an item bonus.
  itemVisibleEffects(item).forEach((effect) => {
    const characteristic = effectCharacteristic(effect)
    if (exoticCharacteristicIdentity(characteristic, effect.characteristic) !== filterKey) return
    const value = effectValue(effect)
    // A few class and mount effects carry the same characteristic identifier
    // as a regular stat but no numeric range. Never let their NaN propagate:
    // JavaScript comparisons against NaN are false, which previously made an
    // item match every numeric threshold for that stat.
    if (!Number.isFinite(value)) return
    found = true
    total += value
  })
  return found && Number.isFinite(total) ? total : null
}

function matchesItemSearchFilters(item: CatalogItem): boolean {
  if (!matchesSearchLevelRange(Number(item.level || 0), searchLevelRange.value)) return false
  if (!matchesItemSearchTypes(item)) return false
  // Reuse the existing displayed-characteristic presence model; zero is present.
  if (itemSearchExcludedStatKeys.value.some(key => itemSearchStatValue(item, key) !== null)) return false

  return itemSearchActiveStatMinimums.value.every((range) => {
    const value = itemSearchStatValue(item, range.key)
    if (value === null) return false
    if (value < range.min) return false
    return true
  })
}

function forgemagieCharacteristicLabel(characteristic: Characteristic): string {
  return characteristicLabelWithUnit(
    characteristicLabel(characteristic.keyword, characteristic.name),
    denseCharacteristicUsesPercent(characteristic.keyword),
  )
}

function forgemagieEffectLabel(effect: ItemEffect): string {
  const characteristic = effectCharacteristic(effect)
  return characteristic ? forgemagieCharacteristicLabel(characteristic) : effectDisplayName(effect)
}

// This is the common reading order for effects shown outside an item's native card.
// It keeps set bonuses and global forgemagie easy to scan, even when DofusDB's
// source order differs between two items.
const EFFECT_DISPLAY_ORDER: Record<string, number> = {
  actionPoints: 10,
  movementPoints: 11,
  range: 12,
  maxSummonedCreaturesBoost: 13,

  vitality: 20,
  hitPoints: 20,
  wisdom: 21,
  strength: 30,
  intelligence: 31,
  chance: 32,
  agility: 33,
  damagePercent: 34,

  initiative: 40,
  magicFind: 41,
  criticalHit: 42,
  healBonus: 43,

  neutralDamageBonus: 50,
  earthDamageBonus: 51,
  fireDamageBonus: 52,
  waterDamageBonus: 53,
  airDamageBonus: 54,
  allDamageBonus: 55,
  criticalDamageBonus: 56,
  pushDamageBonus: 57,
  dealtDamageMultiplierWeapon: 58,
  dealtDamageMultiplierSpells: 59,
  dealtDamageMultiplierMelee: 60,
  dealtDamageMultiplierDistance: 61,

  neutralElementReduction: 70,
  earthElementReduction: 71,
  fireElementReduction: 72,
  waterElementReduction: 73,
  airElementReduction: 74,
  neutralElementResistPercent: 75,
  earthElementResistPercent: 76,
  fireElementResistPercent: 77,
  waterElementResistPercent: 78,
  airElementResistPercent: 79,
  criticalDamageReduction: 80,
  pushDamageReduction: 81,
  receivedDamageMultiplierMelee: 82,
  receivedDamageMultiplierWeapon: 83,
  receivedDamageMultiplierDistance: 84,
  receivedDamageMultiplierSpells: 85,

  tackleEvade: 90,
  tackleBlock: 91,
  apReduction: 92,
  DodgeApLostProbability: 93,
  mpReduction: 94,
  DodgeMpLostProbability: 95,
  weight: 96,
}

function compareEffectDisplayOrder(leftKey: string, leftLabel: string, rightKey: string, rightLabel: string): number {
  const leftOrder = EFFECT_DISPLAY_ORDER[leftKey] ?? Number.MAX_SAFE_INTEGER
  const rightOrder = EFFECT_DISPLAY_ORDER[rightKey] ?? Number.MAX_SAFE_INTEGER
  return leftOrder - rightOrder
    || leftLabel.localeCompare(rightLabel, 'fr')
    || leftKey.localeCompare(rightKey)
}

function compareEffectsByDisplayOrder(left: ItemEffect, right: ItemEffect): number {
  const leftCharacteristic = effectCharacteristic(left)
  const rightCharacteristic = effectCharacteristic(right)
  return compareEffectDisplayOrder(
    leftCharacteristic?.keyword || String(left.characteristic),
    effectDisplayName(left),
    rightCharacteristic?.keyword || String(right.characteristic),
    effectDisplayName(right),
  )
}

function compareGlobalForgemagieBonuses(left: GlobalForgemagieBonus, right: GlobalForgemagieBonus): number {
  return compareEffectDisplayOrder(left.key, left.label, right.key, right.label)
    || left.tone.localeCompare(right.tone, 'fr')
}

function aggregateGlobalForgemagieBonuses(entries: GlobalForgemagieBonus[]): GlobalForgemagieBonus[] {
  const totals = new Map<string, GlobalForgemagieBonus>()
  entries.forEach((entry) => {
    const aggregateKey = `${entry.tone}:${entry.key}`
    const existing = totals.get(aggregateKey)
    if (existing) existing.amount += entry.amount
    else totals.set(aggregateKey, { ...entry })
  })
  return [...totals.values()].filter((entry) => entry.amount !== 0)
}

/** SC2 presentation reuses the existing PA / PO / critical / sword assets. */
const SEARCH_COMPACT_INFO_ICONS: Record<string, string | undefined> = {
  cost: STAT_ICON_FILES.actionPoints,
  range: STAT_ICON_FILES.range,
  critical: STAT_ICON_FILES.criticalHit,
  casts: STAT_ICON_FILES.dealtDamageMultiplierWeapon,
}

const BUILD_TAG_ICON_FILES: Partial<Record<BuildTagId, string>> = {
  earth: STAT_ICON_FILES.strength,
  fire: STAT_ICON_FILES.intelligence,
  water: STAT_ICON_FILES.chance,
  air: STAT_ICON_FILES.agility,
  multi: 'multiElement.png',
  distance: STAT_ICON_FILES.dealtDamageMultiplierDistance,
  melee: STAT_ICON_FILES.dealtDamageMultiplierMelee,
  critical: STAT_ICON_FILES.criticalHit,
  'ap-withdrawal': STAT_ICON_FILES.apReduction,
  'mp-withdrawal': STAT_ICON_FILES.mpReduction,
  healing: STAT_ICON_FILES.healBonus,
  dodge: STAT_ICON_FILES.tackleEvade,
  tackle: STAT_ICON_FILES.tackleBlock,
  pushback: STAT_ICON_FILES.pushDamageBonus,
  initiative: STAT_ICON_FILES.initiative,
  pods: STAT_ICON_FILES.weight,
}

const BUILD_TAG_MATERIAL_ICONS: Partial<Record<BuildTagId, string>> = {
  tank: 'shield',
}

function effectIconFile(effect: ItemEffect): string {
  if (effect.effectId === 795) return 'armeChasse.png'
  const keyword = effectCharacteristic(effect)?.keyword || ''
  return STAT_ICON_FILES[keyword] || ''
}

function effectTone(effect: ItemEffect): string {
  if (effect.effectId === 795) return 'hunting'
  return effectToneForValue(effectValue(effect))
}

function effectToneForValue(value: number): string {
  return value < 0 ? 'negative' : 'positive'
}

function effectUsesPercent(effect: ItemEffect): boolean {
  const keyword = effectCharacteristic(effect)?.keyword || ''
  return keyword.endsWith('ElementResistPercent')
    || keyword === 'criticalHit'
    || keyword.startsWith('dealtDamageMultiplier')
    || keyword.startsWith('receivedDamageMultiplier')
}

function setBonusEffectDisplayAmount(effect: ItemEffect): string {
  return effect.effectId === 795 ? '' : formatEffectNumber(effectValue(effect))
}

function setBonusEffectDisplayName(effect: ItemEffect): string {
  const prefix = effectUsesPercent(effect) ? '% ' : ''
  return `${prefix}${effectDisplayName(effect)}`
}

function effectDisplayAmount(effect: ItemEffect, value = effectValue(effect)): string {
  if (effect.effectId === 795) return ''
  const suffix = effectUsesPercent(effect) ? '%' : ''
  return `${formatEffectNumber(value)}${suffix}`
}

function effectRangeLabel(effect: ItemEffect): string {
  const suffix = effectUsesPercent(effect) ? '%' : ''
  const minimum = effect.from
  const maximum = effect.to === 0 ? effect.from : effect.to
  return minimum === maximum
    ? `[${formatEffectNumber(minimum)}${suffix}]`
    : `[${formatEffectNumber(minimum)} à ${formatEffectNumber(maximum)}${suffix}]`
}

function itemVisibleEffects(item: CatalogItem): ItemEffect[] {
  return (item.effects || [])
    .filter((effect) => !HIDDEN_ITEM_EFFECT_IDS.has(effect.effectId))
    .filter((effect) => effect.effectId === 795 || (Number.isFinite(effect.characteristic) && effect.characteristic > 0 && effectValue(effect) !== 0))
}

function itemVisibleEffectRows(item: CatalogItem): Array<{ effect: ItemEffect; index: number }> {
  return (item.effects || [])
    .map((effect, index) => ({ effect, index }))
    .filter(({ effect }) => !HIDDEN_ITEM_EFFECT_IDS.has(effect.effectId))
    .filter(({ effect }) => Number.isFinite(effect.characteristic) && effect.characteristic > 0 && effectValue(effect) !== 0)
}

function itemEffectValue(slotKey: string, effect: ItemEffect, index: number): number {
  const override = build.value.itemForgemagie?.[slotKey]?.[itemEffectKey(effect, index)]
  return Number.isFinite(Number(override)) ? Math.trunc(Number(override)) : effectValue(effect)
}

function setItemEffectValue(slotKey: string, effect: ItemEffect, index: number, value: number | string | null): void {
  const requested = Math.trunc(Number(value))
  if (!Number.isFinite(requested)) return
  const key = itemEffectKey(effect, index)
  const itemForgemagie = { ...build.value.itemForgemagie }
  const slotForgemagie = { ...itemForgemagie[slotKey] }
  if (requested === effectValue(effect)) delete slotForgemagie[key]
  else slotForgemagie[key] = requested
  itemForgemagie[slotKey] = slotForgemagie
  build.value = { ...build.value, itemForgemagie }
}

function itemExoticDraftKey(slotKey: string, characteristicId: number): string {
  return `forgemagie:${slotKey}:${itemForgemagieExoticKey(characteristicId)}`
}

function itemExoticValue(slotKey: string, characteristicId: number): number {
  return Math.trunc(Number(build.value.itemForgemagie?.[slotKey]?.[itemForgemagieExoticKey(characteristicId)]) || 0)
}

function setItemExoticValue(slotKey: string, characteristicId: number, value: number | string | null): void {
  const requested = Math.trunc(Number(value))
  if (!Number.isFinite(requested)) return
  const itemForgemagie = { ...build.value.itemForgemagie }
  const slotForgemagie = { ...itemForgemagie[slotKey] }
  const key = itemForgemagieExoticKey(characteristicId)
  if (!requested) delete slotForgemagie[key]
  else slotForgemagie[key] = requested
  if (Object.keys(slotForgemagie).length) itemForgemagie[slotKey] = slotForgemagie
  else delete itemForgemagie[slotKey]
  build.value = { ...build.value, itemForgemagie }
}

function addActiveItemExotic(): void {
  const slotKey = activeSlot.value?.key
  if (exoticCharacteristicDraft.value === null) return
  const characteristicId = Number(exoticCharacteristicDraft.value)
  const amount = Math.trunc(Number(exoticValueDraft.value))
  if (!slotKey || !availableItemExoticCharacteristics.value.some((characteristic) => characteristic.id === characteristicId) || !Number.isFinite(amount) || !amount) return
  setItemExoticValue(slotKey, characteristicId, amount)
  exoticCharacteristicDraft.value = null
  exoticValueDraft.value = ''
  exoticCharacteristicPickerOpen.value = false
}

function toggleItemExoticCharacteristicPicker(): void {
  if (!availableItemExoticCharacteristics.value.length) return
  exoticCharacteristicPickerOpen.value = !exoticCharacteristicPickerOpen.value
}

function selectItemExoticCharacteristic(characteristicId: number): void {
  exoticCharacteristicDraft.value = characteristicId
  exoticValueDraft.value = '1'
  exoticCharacteristicPickerOpen.value = false
}

function adjustExoticValueDraftWithWheel(event: WheelEvent): void {
  const step = acceleratedWheelStep(event)
  if (!step) return
  const current = Number(exoticValueDraft.value)
  exoticValueDraft.value = String((Number.isFinite(current) ? Math.trunc(current) : 1) + step)
}

function handleItemExoticForgemagieInput(slotKey: string, characteristicId: number, event: Event): void {
  updateNumericDraft(itemExoticDraftKey(slotKey, characteristicId), event)
}

function commitItemExoticForgemagieEdit(slotKey: string, characteristicId: number): void {
  const draft = takeNumericDraft(itemExoticDraftKey(slotKey, characteristicId))
  if (draft === null || !draft.trim()) return
  const value = Number(draft.trim())
  if (Number.isFinite(value)) setItemExoticValue(slotKey, characteristicId, value)
}

function adjustItemExoticForgemagieWithWheel(slotKey: string, characteristicId: number, event: WheelEvent): void {
  const step = acceleratedWheelStep(event)
  if (!step) return
  clearNumericDraft(itemExoticDraftKey(slotKey, characteristicId))
  setItemExoticValue(slotKey, characteristicId, itemExoticValue(slotKey, characteristicId) + step)
}

function removeItemExotic(slotKey: string, characteristicId: number): void {
  setItemExoticValue(slotKey, characteristicId, 0)
}

function resetItemExoticDraft(): void {
  exoticCharacteristicDraft.value = null
  exoticValueDraft.value = ''
  exoticCharacteristicPickerOpen.value = false
}

function handleItemEffectForgemagieInput(slotKey: string, effect: ItemEffect, index: number, event: Event): void {
  updateNumericDraft(itemEffectDraftKey(slotKey, effect, index), event)
}

function commitItemEffectForgemagieEdit(slotKey: string, effect: ItemEffect, index: number): void {
  const draft = takeNumericDraft(itemEffectDraftKey(slotKey, effect, index))
  if (draft === null || !draft.trim()) return
  const value = Number(draft.trim())
  if (Number.isFinite(value)) setItemEffectValue(slotKey, effect, index, value)
}

function acceleratedWheelStep(event: WheelEvent): number {
  if (!event.deltaY) return 0
  const direction: 1 | -1 = event.deltaY < 0 ? 1 : -1
  const target = event.currentTarget || event.target
  if (!target) return direction

  const now = performance.now()
  const previous = wheelAccelerationStates.get(target)
  const continues = previous && previous.direction === direction && now - previous.at <= 360
  const streak = continues ? previous.streak + 1 : 1
  wheelAccelerationStates.set(target, { direction, at: now, streak })

  // One increment at first, then a gradual acceleration for sustained scrolling.
  return direction * Math.min(10, 1 + Math.floor((streak - 1) / 4))
}

function numericDraftValue(key: string, current: number): string {
  return numericDrafts.value[key] ?? String(current)
}

function beginNumericEdit(key: string, current: number): void {
  if (key in numericDrafts.value) return
  numericDrafts.value = { ...numericDrafts.value, [key]: String(current) }
}

function updateNumericDraft(key: string, event: Event): void {
  numericDrafts.value = {
    ...numericDrafts.value,
    [key]: (event.target as HTMLInputElement | null)?.value ?? '',
  }
}

function takeNumericDraft(key: string): string | null {
  if (!(key in numericDrafts.value)) return null
  const draft = numericDrafts.value[key]
  const { [key]: _removed, ...remaining } = numericDrafts.value
  numericDrafts.value = remaining
  return draft
}

function clearNumericDraft(key: string): void {
  if (!(key in numericDrafts.value)) return
  const { [key]: _removed, ...remaining } = numericDrafts.value
  numericDrafts.value = remaining
}

function commitNumericEditFromKeyboard(event: KeyboardEvent): void {
  ;(event.currentTarget as HTMLInputElement | null)?.blur()
}

function allocationDraftKey(key: AllocatableCharacteristic): string {
  return `allocation:${key}`
}

function scrollDraftKey(key: AllocatableCharacteristic): string {
  return `scroll:${key}`
}

function itemEffectDraftKey(slotKey: string, effect: ItemEffect, index: number): string {
  return `forgemagie:${slotKey}:${itemEffectKey(effect, index)}`
}

function adjustItemEffectForgemagieWithWheel(slotKey: string, effect: ItemEffect, index: number, event: WheelEvent): void {
  const step = acceleratedWheelStep(event)
  if (!step) return
  clearNumericDraft(itemEffectDraftKey(slotKey, effect, index))
  setItemEffectValue(slotKey, effect, index, itemEffectValue(slotKey, effect, index) + step)
}

function isWeaponItem(item: CatalogItem): boolean {
  return item.raw_type === 'Arme'
}

function specialEffectDescription(effect: ItemEffect, definition: EffectDefinition): string {
  const from = formatEffectNumber(effect.from)
  const to = formatEffectNumber(effect.to)
  const range = effect.to !== 0 && effect.to !== effect.from ? `${from} - ${to}` : from
  return definition.description
    .replace(/#1\{\{~1~2\s*(?:à|to|a|bis)?\s*\}\}#2/gi, range)
    .replace(/#1/g, from)
    .replace(/#2/g, effect.to !== 0 ? to : '')
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function weaponEffectLabel(definition: EffectDefinition): string {
  const label = definition.description
    .replace(/#1\{\{~1~2\s*(?:à|to|a|bis)?\s*\}\}#2/gi, '')
    .replace(/#1|#2/g, '')
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/^\s*-\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()

  return label ? `${label[0].toLocaleUpperCase('fr-FR')}${label.slice(1)}` : ''
}

function weaponEffectDisplayAmount(effect: ItemEffect): string {
  const suffix = effectUsesPercent(effect) ? '%' : ''
  const minimum = effect.from
  const maximum = effect.to === 0 ? effect.from : effect.to
  return minimum === maximum
    ? `${formatEffectNumber(minimum)}${suffix}`
    : `${formatEffectNumber(minimum)} à ${formatEffectNumber(maximum)}${suffix}`
}

function weaponEffectIcon(effect: ItemEffect, label: string): { iconFile: string; materialIcon: string } {
  const text = label.toLocaleLowerCase('fr-FR')
  if (text.includes('meilleur élément')) return { iconFile: 'multiElement.png', materialIcon: '' }
  if (text.includes('soin')) return { iconFile: STAT_ICON_FILES.vitality, materialIcon: '' }
  if (text.includes('kamas')) return { iconFile: 'kama.png', materialIcon: '' }
  const elementalIcon = ['neutre.png', 'terre.png', 'feu.png', 'eau.png', 'air.png'][effect.elementId]
  if (elementalIcon && (text.includes('dommage') || text.includes('vol'))) return { iconFile: elementalIcon, materialIcon: '' }
  if (text.includes('repouss') || text.includes('avance')) return { iconFile: 'dmgPoussee.png', materialIcon: '' }
  if (text.includes('attire') || text.includes('recul')) return { iconFile: 'attirer.png', materialIcon: '' }
  if (/\bpa\b/i.test(text)) return { iconFile: STAT_ICON_FILES.actionPoints, materialIcon: '' }
  if (/\bpm\b/i.test(text)) return { iconFile: STAT_ICON_FILES.movementPoints, materialIcon: '' }
  if (text.includes('invocation')) return { iconFile: STAT_ICON_FILES.maxSummonedCreaturesBoost, materialIcon: '' }
  // DofusDB does not associate a visual marker with every technical weapon
  // effect (notably temporary spells). Leave those rows intentionally blank
  // instead of falling back to the blue magic-wand glyph.
  return { iconFile: '', materialIcon: '' }
}

function itemWeaponEffects(item: CatalogItem): Array<{ id: string; effectId: number; value: string; label: string; iconFile: string; materialIcon: string; tone: string }> {
  if (!isWeaponItem(item)) return []
  return (item.effects || []).flatMap((effect) => {
    if (HIDDEN_ITEM_EFFECT_IDS.has(effect.effectId)) return []
    if (effect.characteristic > 0 || effectValue(effect) === 0) return []
    const definition = effectDefinitionById.value.get(effect.effectId)
    if (!definition?.description) return []
    const label = weaponEffectLabel(definition)
    if (!label) return []
    const icon = weaponEffectIcon(effect, label)
    return [{
      id: `effect-${effect.effectId}-${effect.characteristic}-${effect.from}-${effect.to}`,
      effectId: effect.effectId,
      value: weaponEffectDisplayAmount(effect),
      label,
      ...icon,
      tone: effectTone(effect),
    }]
  })
}

function weaponRangeLabel(minimum: number, maximum: number): string {
  if (minimum === maximum) return String(maximum)
  return `${minimum} à ${maximum}`
}

function itemWeaponInformation(item: CatalogItem): Array<{ id: string; label?: string; value: string }> {
  if (!isWeaponItem(item) || !item.weapon) return []
  const weapon = item.weapon
  const rows: Array<{ id: string; label?: string; value: string }> = [
    { id: 'cost', label: 'Coût', value: `${weapon.ap_cost} PA` },
    { id: 'range', label: 'Portée', value: weaponRangeLabel(weapon.min_range, weapon.max_range) },
  ]
  if (weapon.critical_hit_probability > 0) {
    rows.push({
      id: 'critical',
      label: 'Critique',
      value: `${weapon.critical_hit_probability}% (+${weapon.critical_hit_bonus} Dommages)`,
    })
  }
  if (weapon.cast_in_line) rows.push({ id: 'line', value: 'Lancé en ligne uniquement' })
  if (weapon.cast_in_diagonal) rows.push({ id: 'diagonal', value: 'Lancé en diagonale uniquement' })
  if (!weapon.cast_test_los) rows.push({ id: 'line-of-sight', value: 'Lancé sans ligne de vue' })
  if (weapon.max_cast_per_turn > 0) rows.push({ id: 'casts', label: 'Utilisations par tour :', value: String(weapon.max_cast_per_turn) })
  if (weapon.two_handed) rows.push({ id: 'two-handed', value: 'Arme à deux mains' })
  return rows
}

function triggeredSpecialSpellIds(item: CatalogItem): number[] {
  return (Array.isArray(item.possible_effects) ? item.possible_effects : [])
    .flatMap((rawEffect) => {
      const effect = rawEffect as Record<string, unknown>
      const isTriggeredSpell = Number(effect.effectId ?? effect.effect_id) === 1175
      const spellId = Number(effect.diceNum ?? effect.dice_num)
      return isTriggeredSpell && Number.isFinite(spellId) ? [spellId] : []
    })
}

function isLegendaryItem(item: CatalogItem | null | undefined): boolean {
  if (!item) return false
  if (item.is_legendary) return true
  // DofusDB ne renseigne pas encore ce drapeau pour tous les objets
  // légendaires. Ils possèdent néanmoins un effet passif (1175) ou un effet
  // spécial. Les Dofus et Prysmaradites ont le même mécanisme, mais restent
  // des familles à part : ils ne doivent pas hériter de ce contour.
  const type = normalizeText(`${item.type_name || ''} ${item.raw_type || ''}`)
  const isArtifact = /dofus|prysmaradite/.test(type)
  const hasPassive = Boolean(item.special_effects?.length || triggeredSpecialSpellIds(item).length)
  return Boolean(item.slot_positions?.length && hasPassive && !isArtifact)
}

function ensureTriggeredItemSpecialEffects(): void {
  if (triggeredItemSpecialEffects.value.size || triggeredItemSpecialEffectsLoad) return
  triggeredItemSpecialEffectsLoad = loadSpellCatalog()
    .then((catalog) => {
      triggeredItemSpecialEffects.value = new Map(catalog.triggeredSpells.map((spell) => [
        spell.id,
        { spell_id: spell.id, name: spell.name, description: spell.description },
      ]))
    })
    .catch(() => {
      // The normal item effects remain available if the optional spell catalogue
      // cannot be loaded. A later card render will retry the lookup.
    })
    .finally(() => {
      triggeredItemSpecialEffectsLoad = null
    })
}

function itemSpellModifiers(item: CatalogItem) {
  if (!hasItemSpellModifiers(item)) return []
  if (!itemSpellReferences.value && !itemSpellReferencesLoad && !itemSpellCatalogFailed.value) {
    itemSpellReferencesLoad = loadSpellCatalog()
      .then(catalog => { itemSpellReferences.value = createItemSpellReferenceIndex(catalog) })
      .catch(() => { itemSpellCatalogFailed.value = true })
      .finally(() => { itemSpellReferencesLoad = null })
  }
  return projectItemSpellModifiers(item, effectDefinitionById.value, itemSpellReferences.value, itemSpellCatalogFailed.value)
    .map(modifier => ({ ...modifier, icon: overviewIconUrl(compactItemSpellModifier(modifier)?.iconFile || '') }))
}

function itemSpecialEffects(item: CatalogItem): Array<{ id: string; name?: string; description: string }> {
  const describedEffects = isWeaponItem(item) ? [] : (item.effects || []).flatMap((effect) => {
    if (effect.characteristic > 0) return []
    const definition = effectDefinitionById.value.get(effect.effectId)
    // DofusDB category 7 contains quest actions (start/reset a quest, etc.).
    // They are internal progression conditions, never item effects.
    if (HIDDEN_ITEM_EFFECT_IDS.has(effect.effectId) || definition?.category === 7) return []
    if (!definition?.show_in_tooltip || !definition.description || definition.description === '#1') return []
    const description = specialEffectDescription(effect, definition)
    return description ? [{ id: `effect-${effect.effectId}`, description }] : []
  })
  const linkedSpellEffects = (item.special_effects?.length
    ? item.special_effects
    : (() => {
      const spellIds = triggeredSpecialSpellIds(item)
      if (spellIds.length) ensureTriggeredItemSpecialEffects()
      return spellIds
        .map((spellId) => triggeredItemSpecialEffects.value.get(spellId))
        .filter((effect): effect is ItemSpecialEffect => Boolean(effect))
    })())
    .filter((effect) => Boolean(effect.description?.trim()))
    .map((effect) => ({ id: `spell-${effect.spell_id}`, name: effect.name, description: effect.description.trim() }))
  return [...describedEffects, ...linkedSpellEffects].map((effect) => ({
    ...effect,
    description: projectItemDescription(effect.description, data.value?.items || {}).text,
  }))
}

function itemConditions(item: CatalogItem): string {
  // Unknown criteria, including quests, remain in their original AND/OR
  // expression. No quest state is available: their evaluation stays null.
  return String(item.criterions || '').trim()
}

function itemSetConflictDetailsId(optionId: string): string {
  return `item-set-conflict-details-${optionId}`
}

function itemSetConflictAccessibleDetails(item: CatalogItem): string {
  const sections = [
    itemWeaponInformation(item).map(info => `${info.label ? `${info.label} ` : ''}${info.value}`).join('; '),
    itemWeaponEffects(item).map(effect => `${effect.value} ${effect.label}`.trim()).join('; '),
    itemVisibleEffects(item).map(effect => `${effectDisplayAmount(effect)} ${effectDisplayName(effect)}`.trim()).join('; '),
    itemSpecialEffects(item).map(effect => [effect.name, effect.description].filter(Boolean).join(' : ')).join('; '),
    itemSpellModifiers(item).map(modifier => modifier.text).join('; '),
    itemPreviewConditionRows(item).map(condition => `${condition.label} ${condition.operator} ${formatEffectNumber(condition.expected)} (${condition.actual === null ? 'inconnu' : formatEffectNumber(condition.actual)})`).join('; '),
    itemConditions(item),
  ].filter(Boolean)
  return sections.length ? `Détails de ${item.name} : ${sections.join('. ')}` : `Aucun détail supplémentaire pour ${item.name}.`
}

function isTooHighLevel(item?: CatalogItem | null): boolean {
  return Boolean(item && Number(item.level || 0) > characterLevel.value)
}

const CONDITION_STATUSES: Record<string, { keyword: string | null; kind?: 'object-possession' | 'only-set' }> = {
  CS: { keyword: 'strength' },
  CI: { keyword: 'intelligence' },
  CC: { keyword: 'chance' },
  CA: { keyword: 'agility' },
  CW: { keyword: 'wisdom' },
  CV: { keyword: 'vitality' },
  CP: { keyword: 'actionPoints' },
  CM: { keyword: 'movementPoints' },
  // PO checks real inventory, not Range or just equipped slots. Without that
  // input it is recognized but unevaluable; null must never imply success.
  PO: { keyword: null, kind: 'object-possession' },
  OS: { keyword: null, kind: 'only-set' },
  PL: { keyword: 'level' },
  PG: { keyword: 'breed' },
  PS: { keyword: 'sex' },
  Pk: { keyword: 'setBonusCount' },
}

// OnlySetCriterion's occupied positions 0–7 and 15. Dofus/trophies and pet
// (including mounts) are deliberately outside this equipment constraint.
const ONLY_SET_CONDITION_SLOTS = ['weapon', 'hat', 'cloak', 'amulet', 'ring1', 'ring2', 'belt', 'boots', 'shield'] as const

function criterionMatches(actual: number, operator: string, expected: number): boolean {
  if (operator === '>') return actual > expected
  if (operator === '>=') return actual >= expected
  if (operator === '<') return actual < expected
  if (operator === '<=') return actual <= expected
  if (operator === '=') return actual === expected
  if (operator === '!=' || operator === '!') return actual !== expected
  return true
}

function conditionIconFile(code: string): string {
  const condition = CONDITION_STATUSES[code]
  return condition?.keyword && condition.keyword !== 'level' ? STAT_ICON_FILES[condition.keyword] || '' : ''
}

function createConditionEvaluationContext(state = build.value): ConditionEvaluationContext {
  const level = Math.max(1, Math.min(200, Number(state.characterLevel || 200)))
  const statValues = new Map((data.value ? buildStats(data.value, state, characteristics.value) : [])
    .map((stat) => [stat.keyword, stat.value]))
  const characteristicValues = new Map(ALLOCATABLE_CHARACTERISTICS.map((key) => {
    const allocation = Math.max(0, Math.trunc(Number(state.characteristicAllocation?.[key]) || 0))
    const scroll = Math.max(0, Math.min(100, Math.trunc(Number(state.characteristicScroll?.[key]) || 0)))
    return [key, allocation + scroll + (statValues.get(key) || 0)]
  }))
  const setBonusCount = data.value ? equippedSetBonusCount(equippedItems(data.value, state)) : 0
  const breed = CHARACTER_CLASSES.find((entry) => entry.key === state.classKey)?.id ?? null
  const sex = state.gender === 'male' ? 0 : state.gender === 'female' ? 1 : null
  const onlySetIds = ONLY_SET_CONDITION_SLOTS.flatMap((slot): Array<number | null> => {
    const id = state.slots[slot]
    if (id == null) return [] // Empty slots are valid, not missing data.
    const item = data.value?.items[id]
    if (!item) return [null] // An unresolved equipped ID cannot imply success.
    const setId = Number(item.item_set_id ?? 0)
    return [Number.isSafeInteger(setId) ? setId : null]
  })
  return { level, breed, sex, statValues, characteristicValues, setBonusCount, onlySetIds }
}

function conditionActualValue(keyword: string, context?: ConditionEvaluationContext): number | null {
  if (!context) return conditionActualValue(keyword, createConditionEvaluationContext())
  const statValueForContext = (...keywords: string[]) => {
    for (const candidate of keywords) {
      const value = context.statValues.get(candidate)
      if (value !== undefined) return value
    }
    return 0
  }
  if (keyword === 'level') return context.level
  if (keyword === 'breed') return context.breed ?? null
  if (keyword === 'sex') return context.sex ?? null
  if (keyword === 'setBonusCount') return context.setBonusCount
  if (keyword === 'actionPoints') {
    return 6 + (context.level >= 100 ? 1 : 0) + statValueForContext('actionPoints')
  }
  if (keyword === 'movementPoints') return 3 + statValueForContext('movementPoints')
  if (['strength', 'intelligence', 'chance', 'agility', 'wisdom', 'vitality'].includes(keyword)) {
    return context.characteristicValues.get(keyword as AllocatableCharacteristic) || 0
  }
  return statValueForContext(keyword)
}

function itemConditionRows(item: CatalogItem, context?: ConditionEvaluationContext): ItemConditionRow[] {
  const expression = itemConditions(item)
  const matches = [...expression.matchAll(/\b([A-Z][A-Za-z])\s*(>=|<=|!=|!|=|>|<)\s*(-?\d+)/g)]
  return matches
    .map<ItemConditionRow | null>((match, index) => {
      const [, code, operator, rawExpected] = match
      const condition = CONDITION_STATUSES[code]
      if (!condition?.keyword) return null
      const expected = Number(rawExpected)
      const actual = conditionActualValue(condition.keyword, context)
      const nextMatch = matches[index + 1]
      // Leaf rows are a partial projection. Never leave a connector pointing
      // at an unknown, unrendered leaf (nor bridge across that leaf).
      const betweenConditions = nextMatch && CONDITION_STATUSES[nextMatch[1]]?.keyword
        ? expression.slice((match.index || 0) + match[0].length, nextMatch.index || expression.length)
        : ''
      const joiner: ItemConditionRow['joiner'] = betweenConditions.includes('|')
        ? 'ou'
        : betweenConditions.includes('&')
          ? 'et'
          : undefined
      return {
        id: `${code}-${operator}-${rawExpected}-${index}`,
        label: condition.keyword === 'level' ? 'Niveau'
          : condition.keyword === 'breed' ? 'Classe'
            : condition.keyword === 'sex' ? 'Sexe'
              : condition.keyword === 'setBonusCount' ? 'Bonus de panoplie'
                : characteristicLabel(condition.keyword, characteristicByKeyword.value.get(condition.keyword)?.name),
        iconFile: conditionIconFile(code),
        operator,
        expected,
        actual,
        satisfied: actual === null ? null : criterionMatches(actual, operator, expected),
        joiner,
      }
    })
    .filter((row): row is ItemConditionRow => Boolean(row))
}

function trimCriterionParentheses(value: string): string {
  let expression = value.trim()
  while (expression.startsWith('(') && expression.endsWith(')')) {
    let depth = 0
    let wrapsAll = true
    for (let index = 0; index < expression.length; index += 1) {
      const character = expression[index]
      if (character === '(') depth += 1
      if (character === ')') depth -= 1
      if (depth === 0 && index < expression.length - 1) {
        wrapsAll = false
        break
      }
    }
    if (!wrapsAll) break
    expression = expression.slice(1, -1).trim()
  }
  return expression
}

function splitCriterionExpression(expression: string, separator: '&' | '|'): string[] {
  const parts: string[] = []
  let depth = 0
  let start = 0
  for (let index = 0; index < expression.length; index += 1) {
    const character = expression[index]
    if (character === '(') depth += 1
    else if (character === ')') depth -= 1
    else if (character === separator && depth === 0) {
      parts.push(expression.slice(start, index))
      start = index + 1
    }
  }
  parts.push(expression.slice(start))
  return parts.map((part) => part.trim()).filter(Boolean)
}

function evaluateCriterionExpression(rawExpression: string, context?: ConditionEvaluationContext): { valid: boolean | null; issues: ItemConditionIssue[] } {
  const expression = trimCriterionParentheses(rawExpression)
  const alternatives = splitCriterionExpression(expression, '|')
  if (alternatives.length > 1) {
    const evaluations = alternatives.map((alternative) => evaluateCriterionExpression(alternative, context))
    if (evaluations.some((entry) => entry.valid === true)) return { valid: true, issues: [] }
    if (evaluations.every((entry) => entry.valid === false)) return { valid: false, issues: evaluations.flatMap((entry) => entry.issues) }
    return { valid: null, issues: [] }
  }

  const requirements = splitCriterionExpression(expression, '&')
  if (requirements.length > 1) {
    const evaluations = requirements.map((requirement) => evaluateCriterionExpression(requirement, context))
    const failed = evaluations.filter((entry) => entry.valid === false)
    if (failed.length) return { valid: false, issues: failed.flatMap((entry) => entry.issues) }
    if (evaluations.every((entry) => entry.valid === true)) return { valid: true, issues: [] }
    return { valid: null, issues: [] }
  }

  const match = expression.match(/^([A-Z][A-Za-z])\s*(>=|<=|!=|!|=|>|<)\s*(-?\d+)$/)
  if (!match) return { valid: null, issues: [] }
  const [, code, operator, rawExpected] = match
  const condition = CONDITION_STATUSES[code]
  if (condition?.kind === 'only-set') {
    const expected = Number(rawExpected)
    // Only equality against a set ID is demonstrated; no invented !/> rules.
    if (operator !== '=' || !Number.isSafeInteger(expected) || expected <= 0) return { valid: null, issues: [] }
    const setIds = (context || createConditionEvaluationContext()).onlySetIds
    if (!setIds) return { valid: null, issues: [] }
    const incompatible = setIds.find((id): id is number => id !== null && id !== expected)
    if (incompatible === undefined) return { valid: setIds.includes(null) ? null : true, issues: [] }
    const label = 'Panoplie exclusive'
    const setName = data.value?.itemSets[expected]?.name || `#${expected}`
    return {
      valid: false,
      issues: [{ code, label, iconFile: '', operator, expected, actual: incompatible,
        message: `Seuls les objets de « ${setName} » sont autorisés dans les emplacements contrôlés.` }],
    }
  }
  if (!condition?.keyword) return { valid: null, issues: [] }

  const expected = Number(rawExpected)
  const actual = conditionActualValue(condition.keyword, context)
  if (actual === null) return { valid: null, issues: [] }
  if (criterionMatches(actual, operator, expected)) return { valid: true, issues: [] }
  const label = condition.keyword === 'level' ? 'Niveau'
    : condition.keyword === 'breed' ? 'Classe'
      : condition.keyword === 'sex' ? 'Sexe'
        : condition.keyword === 'setBonusCount' ? 'Bonus de panoplie'
          : characteristicLabel(condition.keyword, characteristicByKeyword.value.get(condition.keyword)?.name)
  return {
    valid: false,
    issues: [{
      code,
      label,
      iconFile: conditionIconFile(code),
      operator,
      expected,
      actual,
      message: `${label} ${operator} ${formatEffectNumber(expected)} requis, valeur actuelle : ${formatEffectNumber(actual)}`,
    }],
  }
}

function itemConditionEvaluation(item?: CatalogItem | null, context?: ConditionEvaluationContext): {
  valid: boolean | null; issues: ItemConditionIssue[]
  criteria: { valid: boolean | null; issues: ItemConditionIssue[] }
} {
  if (!item) return { valid: true, issues: [], criteria: { valid: true, issues: [] } }

  const evaluatedContext = context || createConditionEvaluationContext()

  const itemLevel = Number(item.level || 0)
  const levelIssues = itemLevel > evaluatedContext.level
    ? [{
      code: 'level',
      label: 'Niveau',
      iconFile: '',
      operator: '≥',
      expected: itemLevel,
      actual: evaluatedContext.level,
      message: `Niveau ${formatEffectNumber(itemLevel)} requis, personnage niveau ${formatEffectNumber(evaluatedContext.level)}`,
    }]
    : []
  const evaluatedCriteria = itemConditions(item) ? evaluateCriterionExpression(itemConditions(item), evaluatedContext) : { valid: true, issues: [] }
  return {
    valid: levelIssues.length ? false : evaluatedCriteria.valid,
    issues: [...levelIssues, ...evaluatedCriteria.issues],
    criteria: evaluatedCriteria,
  }
}

function itemConditionIssues(item?: CatalogItem | null, context?: ConditionEvaluationContext): ItemConditionIssue[] {
  // This failure-only projection does not claim unknown requirements pass.
  return itemConditionEvaluation(item, context).issues
}

function conditionPreviewClass(valid: boolean | null): string | null {
  if (valid === true) return 'conditions-preview-satisfied'
  if (valid === false) return 'conditions-preview-failed'
  return null
}

function itemPreviewConditionContext(item: CatalogItem): ConditionEvaluationContext {
  const resolution = resolveEquipmentSlot(item, build.value.slots, activeSlotKey.value)
  const slotKey = resolution.slotKey || resolution.compatibleSlots[0]?.key
  if (!slotKey) return createConditionEvaluationContext()

  const preview = cloneBuildState(build.value)
  Object.entries(preview.slots).forEach(([key, itemId]) => {
    if (itemId === item.id && key !== slotKey) preview.slots[key] = null
  })
  preview.slots = { ...preview.slots, [slotKey]: item.id }
  preview.itemForgemagie = { ...preview.itemForgemagie, [slotKey]: {} }
  return createConditionEvaluationContext(preview)
}

function itemPreviewConditionRows(item: CatalogItem): ItemConditionRow[] {
  return visibleItemConditionPreviews.value.get(item.id)?.rows || itemConditionRows(item)
}

/** Search-only projection: no change to equipped cards or condition evaluation. */
function searchRichChoice(item: CatalogItem): SearchRichChoice {
  const expression = itemConditions(item)
  const preview = visibleItemConditionPreviews.value.get(item.id)
  const evaluation = preview ? null : itemConditionEvaluation(item, itemPreviewConditionContext(item))
  return {
    id: item.id, name: item.name, image: imageUrl(item), level: item.level,
    type: item.type_name || item.raw_type, tooHigh: isTooHighLevel(item),
    setId: itemSetIdForItem(item), setName: itemSetName(item),
    profile: isLegendaryItem(item) ? LEGENDARY_ACCENT_PROFILE : undefined,
    accentLevel: isLegendaryItem(item) ? 'asserted' : undefined,
    information: searchWeaponInformation(itemWeaponInformation(item)).map(info => ({
      ...info, icon: overviewIconUrl(SEARCH_COMPACT_INFO_ICONS[info.id] || ''),
    })),
    weaponEffects: itemWeaponEffects(item).map((effect) => searchWeaponEffect(effect, overviewIconUrl)),
    effects: itemVisibleEffects(item).map((effect, index) => {
      const characteristic = effectCharacteristic(effect)
      return searchStatSemantics({
        id: `${effect.effectId}-${index}`,
        value: effectDisplayAmount(effect),
        label: effectDisplayName(effect), icon: effectIconUrl(effect), negative: effectTone(effect) === 'negative',
      }, characteristic ? forgemagieCharacteristicLabel(characteristic) : undefined)
    }),
    spellModifiers: itemSpellModifiers(item),
    specialEffects: itemSpecialEffects(item).map((special) => special.name === undefined ? special : {
      ...special, icon: overviewIconUrl(STAT_ICON_FILES.dealtDamageMultiplierSpells),
    }),
    conditionExpression: expression,
    // Preserve null itself: nullish coalescing would erase an unknown result.
    conditionValidity: preview ? preview.valid : evaluation!.valid,
    conditionFailures: (preview?.failures ?? evaluation!.criteria.issues)
      .map(({ code, label, iconFile }) => ({ code, label, icon: iconFile ? overviewIconUrl(iconFile) : '' })),
    conditions: itemPreviewConditionRows(item).map((condition) => ({
      ...condition, icon: condition.iconFile ? overviewIconUrl(condition.iconFile) : '',
      expected: formatEffectNumber(condition.expected), actual: condition.actual === null ? '?' : formatEffectNumber(condition.actual),
    })),
    showConditionExpression: searchNeedsConditionExpression(expression),
  }
}

/** Source de vérité unique des conditions des équipements réellement portés. */
const conditionIssues = computed<EquippedConditionIssue[]>(() => BUILD_SLOTS.flatMap((slot) => {
  const item = slotItems.value[slot.key]
  const issues = itemConditionIssues(item)
  return item && issues.length ? [{ slot, item, issues }] : []
}))
const hasConditionIssues = computed(() => conditionIssues.value.length > 0)
const conditionIssuesBySlot = computed(() => new Map(conditionIssues.value.map((entry) => [entry.slot.key, entry.issues])))

const conditionIssuesForDialog = computed<ConditionIssueDialogEntry[]>(() => {
  return conditionIssues.value.map((entry) => ({ ...entry, dialogKey: entry.slot.key }))
})

const CONDITION_ISSUE_LAYOUT = {
  /** Conditions reste hors projection viewport ; lire les références UI. */
  overlayInset: readUiReferencePixels('--dc-liquid-edge-reserve') + readUiReferencePixels('--dc-liquid-structural-inset'),
  /** Bord matériel Frost déjà défini par le contrat de la surface. */
  cardBorderWidth: readUiReferencePixels('--dc-material-border-width'),
  cardGap: readUiReferencePixels('--dc-space-content'),
  cardPadding: readUiReferencePixels('--dc-space-panel'),
  slotWidth: 116,
} as const
/** Le dialogue est composé dans le couloir hôte existant, paddé de 24 px. */
const CONDITION_ISSUE_DIALOG_HOST_INLINE_PADDING = 24

function measureConditionText(text: string, font: string): number {
  if (typeof document === 'undefined') return text.length * 8
  const canvas = document.createElement('canvas')
  const context = canvas.getContext('2d')
  if (!context) return text.length * 8
  context.font = font
  return context.measureText(text).width
}

/**
 * Cherche la plus petite largeur géométrique sûre pour le nom réellement
 * rendu : au plus quatre lignes du Label UI multiligne (21 px aujourd'hui),
 * sans casser les mots. Le comptage lit l'interligne résolu du témoin.
 */
function measureConditionSafeNameWidth(name: string, naturalWidth: number): number {
  if (typeof document === 'undefined') return Math.ceil(naturalWidth)

  const witness = document.createElement('span')
  witness.textContent = name
  witness.style.cssText = [
    'position:fixed',
    'visibility:hidden',
    'pointer-events:none',
    'inset:0 auto auto -10000px',
    'display:block',
    'box-sizing:border-box',
    'font:var(--dc-type-heading)',
    'white-space:normal',
    'overflow-wrap:normal',
    'word-break:normal',
  ].join(';')
  document.body.append(witness)

  try {
    const lineHeight = Number.parseFloat(getComputedStyle(witness).lineHeight)
    if (!Number.isFinite(lineHeight) || lineHeight <= 0) return Math.ceil(naturalWidth)
    let lower = 1
    let upper = Math.max(1, Math.ceil(naturalWidth))
    while (lower < upper) {
      const width = Math.floor((lower + upper) / 2)
      witness.style.width = `${width}px`
      const lineCount = Math.ceil(witness.getBoundingClientRect().height / lineHeight)
      const fits = lineCount <= 4 && witness.scrollWidth <= witness.clientWidth
      if (fits) upper = width
      else lower = width + 1
    }
    return upper
  } finally {
    witness.remove()
  }
}

function conditionIssueExclusiveSetName(issue: ItemConditionIssue): string | null {
  if (issue.code !== 'OS' || issue.operator !== '=') return null
  const name = data.value?.itemSets[issue.expected]?.name?.trim()
  // The modal already names the set relationship; omit only the redundant noun.
  // Missing catalogue names must not leak the technical set ID into the label.
  return name ? name.replace(/^Panoplie\s+/u, '') : 'Nom indisponible'
}

function conditionIssueCardMeasure(entry: EquippedConditionIssue) {
  const referenceStyle = getComputedStyle(document.documentElement)
  const labelFont = referenceStyle.getPropertyValue('--dc-type-heading').trim()
  const contentFont = referenceStyle.getPropertyValue('--dc-type-body').trim()
  const nameWidth = measureConditionText(entry.item.name, labelFont)
  const type = entry.item.type_name || entry.item.raw_type || 'Type inconnu'
  const typeWidth = measureConditionText(type, contentFont)
  const conditionColumns = deriveConditionIssueColumns(entry.issues.map((issue) => {
    const setName = conditionIssueExclusiveSetName(issue)
    const expression = setName === null
      ? `${issue.label} ${issue.operator} ${formatEffectNumber(issue.expected)}`
      : `${issue.label} : ${setName}`
    return measureConditionText(expression, contentFont)
  }), entry.issues.map((issue) => {
    if (conditionIssueExclusiveSetName(issue) !== null) return 0
    const actual = `(${formatEffectNumber(issue.actual)})`
    return measureConditionText(actual, contentFont)
  }))
  return {
    nameWidth,
    safeNameWidth: measureConditionSafeNameWidth(entry.item.name, nameWidth),
    typeWidth,
    expressionWidth: conditionColumns.expressionWidth,
    valueWidth: conditionColumns.valueWidth,
    conditionsWidth: conditionColumns.width,
  }
}

const conditionIssueMeasures = computed(() => {
  // La révision est incrémentée une fois Roboto réellement disponible : les
  // métriques et le minimum quatre lignes suivent alors le navigateur réel.
  conditionIssueMeasurementRevision.value
  return conditionIssuesForDialog.value.map(conditionIssueCardMeasure)
})

const conditionIssueGridLayout = computed(() => {
  return deriveConditionIssueGridLayout({
    itemCount: conditionIssuesForDialog.value.length,
    viewportWidth: conditionIssueViewportWidth.value - (2 * CONDITION_ISSUE_DIALOG_HOST_INLINE_PADDING),
    ...CONDITION_ISSUE_LAYOUT,
    measures: conditionIssueMeasures.value,
  })
})

function conditionIssueLayoutNode(value: ConditionIssueLayoutElement): HTMLElement | null {
  return value instanceof HTMLElement ? value : value?.$el instanceof HTMLElement ? value.$el : null
}

function applyConditionIssueGridLayout(): void {
  const layout = conditionIssueGridLayout.value
  const dialog = conditionIssueLayoutNode(conditionIssueDialogElement.value)
  const grid = conditionIssueGridElement.value
  dialog?.style.setProperty('--condition-dialog-width', `${layout.dialogWidth}px`)
  grid?.style.setProperty('--condition-identity-target', `${layout.identityTarget}px`)
  grid?.querySelectorAll<HTMLElement>('.condition-issues-card').forEach((card, index) => {
    const cardLayout = layout.cardLayouts[index]
    const measure = conditionIssueMeasures.value[index]
    if (!cardLayout || !measure) return
    card.style.setProperty('--condition-card-width', `${cardLayout.width}px`)
    card.style.setProperty('--condition-card-spacer-width', `${cardLayout.identityToConditionsSpace}px`)
    const block = card.querySelector<HTMLElement>('.condition-issues-card__conditions')
    if (!block) return
    block.style.setProperty('--condition-expression-width', `${measure.expressionWidth}px`)
    block.style.setProperty('--condition-value-width', `${measure.valueWidth}px`)
    block.style.setProperty('--condition-block-width', `${measure.conditionsWidth}px`)
  })
}

watch([conditionIssueGridLayout, conditionIssueDialogOpen], () => {
  void nextTick(applyConditionIssueGridLayout)
}, { flush: 'post' })

function slotHasConditionIssues(slotKey: BuildSlot['key']): boolean {
  return conditionIssuesBySlot.value.has(slotKey)
}

function formatBytes(value: number): string {
  const bytes = Math.max(0, Number(value) || 0)
  if (bytes < 1024) return `${Math.round(bytes)} o`
  const kb = bytes / 1024
  if (kb < 1024) return `${byteFormatter.format(kb)} Ko`
  const mb = kb / 1024
  if (mb < 1024) return `${byteFormatter.format(mb)} Mo`
  return `${byteFormatter.format(mb / 1024)} Go`
}

function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.round(Number(seconds) || 0))
  if (safe < 60) return `~${safe} s`
  const minutes = Math.floor(safe / 60)
  const rest = safe % 60
  if (minutes < 60) return `~${minutes} min ${rest} s`
  const hours = Math.floor(minutes / 60)
  return `~${hours} h ${minutes % 60} min`
}

function estimatedTaskBytesTotal(task: SyncTaskState): number {
  if (task.key === 'images') {
    const averageEstimate = task.total * ESTIMATED_IMAGE_BYTES
    if (task.bytesDone > 0 && task.done > 0) return Math.max(task.bytesDone, (task.bytesDone / task.done) * task.total, averageEstimate)
    return Math.max(task.bytesDone, task.bytesTotal || 0, averageEstimate)
  }
  return Math.max(task.bytesDone, task.bytesTotal || 0)
}

function resetSyncProgress(phase: string): void {
  if (syncHideTimer) {
    window.clearTimeout(syncHideTimer)
    syncHideTimer = undefined
  }
  syncTasks.value = createSyncTasks()
  syncStartedAt.value = Date.now()
  syncUpdatedAt.value = Date.now()
  syncMeasuredSpeed.value = 0
  syncExternalWait.value = false
  syncSpeedSamples = [{ at: syncStartedAt.value, bytesDone: 0 }]
  syncPhase.value = phase
  syncVisible.value = true
}

function completeSyncProgress(phase: string, hideDelay = 900): void {
  syncPhase.value = phase
  syncUpdatedAt.value = Date.now()
  if (syncHideTimer) window.clearTimeout(syncHideTimer)
  syncHideTimer = window.setTimeout(() => {
    syncVisible.value = false
    syncExternalWait.value = false
    syncHideTimer = undefined
  }, hideDelay)
}

function updateSyncTask(key: SyncTaskKey, patch: Partial<Omit<SyncTaskState, 'key' | 'label'>>): void {
  syncTasks.value = { ...syncTasks.value, [key]: { ...syncTasks.value[key], ...patch } }
  syncUpdatedAt.value = Date.now()
  recordSyncSpeedSample()
}

function recordSyncSpeedSample(): void {
  const now = Date.now()
  const bytesDone = syncTotals.value.bytesDone
  syncSpeedSamples.push({ at: now, bytesDone })
  syncSpeedSamples = syncSpeedSamples.filter((sample) => now - sample.at <= 15_000)
  const first = syncSpeedSamples[0]
  const last = syncSpeedSamples[syncSpeedSamples.length - 1]
  if (!first || !last || last.at <= first.at || last.bytesDone <= first.bytesDone) {
    syncMeasuredSpeed.value = 0
    return
  }
  syncMeasuredSpeed.value = (last.bytesDone - first.bytesDone) / ((last.at - first.at) / 1000)
}

function handleSyncProgress(event: SyncProgressEvent): void {
  if (event.kind === 'message') {
    syncPhase.value = event.message
    status.value = event.message
    syncUpdatedAt.value = Date.now()
    return
  }
  if (event.kind === 'endpoint') {
    if (event.endpoint in syncTasks.value) {
      updateSyncTask(event.endpoint as SyncTaskKey, { done: event.done, total: event.total, bytesDone: event.bytesDone })
    }
    return
  }
  if (event.kind === 'images') {
    updateSyncTask('images', { done: event.done, total: event.total, bytesDone: event.bytesDone, bytesTotal: event.bytesTotal })
    return
  }
  updateSyncTask('statIcons', { done: event.done, total: event.total, bytesDone: event.bytesDone, bytesTotal: event.bytesTotal })
}

function seedSharedSyncStatus(event: any): void {
  const remote = event.remote || {}
  if (remote.items?.total) updateSyncTask('items', { done: 0, total: Number(remote.items.total), bytesDone: 0 })
  if (remote.recipes?.total) updateSyncTask('recipes', { done: 0, total: Number(remote.recipes.total), bytesDone: 0 })
  if (remote.itemSets?.total) updateSyncTask('itemSets', { done: 0, total: Number(remote.itemSets.total), bytesDone: 0 })
  if (remote.characteristics?.total) updateSyncTask('characteristics', { done: 0, total: Number(remote.characteristics.total), bytesDone: 0 })
  if (remote.effects?.total) updateSyncTask('effects', { done: 0, total: Number(remote.effects.total), bytesDone: 0 })
  if (event.missingImages) updateSyncTask('images', { done: 0, total: Number(event.missingImages), bytesDone: 0, bytesTotal: Number(event.missingImages) * ESTIMATED_IMAGE_BYTES })
  if (event.missingStatIcons) updateSyncTask('statIcons', { done: 0, total: Number(event.missingStatIcons), bytesDone: 0 })
  status.value = event.needsSync ? `Mise à jour disponible : ${(event.labels || []).join(', ')}` : 'Base Dofus commune déjà synchronisée'
}

function handleSharedSyncEnginePayload(payload: string): void {
  const event = JSON.parse(payload)
  if (event.kind === 'status') {
    seedSharedSyncStatus(event)
    return
  }
  if (event.kind === 'complete') {
    status.value = event.changed ? 'Base Dofus commune synchronisée' : 'Base Dofus commune déjà synchronisée'
    return
  }
  if (event.kind === 'error') {
    status.value = `Synchronisation impossible : ${event.message}`
    return
  }
  if (event.kind === 'message' || event.kind === 'endpoint' || event.kind === 'images' || event.kind === 'statIcons') {
    handleSyncProgress(event as SyncProgressEvent)
  }
}

async function runSharedSyncEngine(appName: string, force: boolean): Promise<void> {
  const [{ invoke }, { listen }] = await Promise.all([
    import('@tauri-apps/api/core'),
    import('@tauri-apps/api/event'),
  ])
  const unlisten = await listen<string>('shared-sync-event', (event) => {
    try {
      handleSharedSyncEnginePayload(event.payload)
    } catch (error) {
      console.error('[BuildPlanner] shared sync event parse failed', error, event.payload)
    }
  })
  try {
    await invoke('run_shared_sync_engine', { appName, force })
  } finally {
    unlisten()
  }
}

function catalogLoadedStatus(): string {
  if (!data.value) return 'Catalogue indisponible'
  return `${formatQuantity(Object.keys(data.value.items).length)} items, ${formatQuantity(Object.keys(data.value.itemSets).length)} panoplies et ${formatQuantity(characteristics.value.length)} stats chargés`
}

function visibleImageIds(): number[] {
  return [
    ...visibleSearchItems.value.map((item) => item.id),
    ...(searchOpen.value
      ? itemSearchTypeFiltersByGroup.value.flatMap((group) => group.types.map((type) => type.representative.id))
      : []),
    ...equipped.value.map((item) => item.id),
    ...setBonusCards.value.flatMap((bonus) => bonus.items.map(({ item }) => item.id)),
    ...singletonSetPaletteCards.value.flatMap((probe) => probe.items.map((item) => item.id)),
    ...activeItemSetItems.value.map(({ item }) => item.id),
    ...(buildLibraryOpen.value ? sortedSavedBuilds.value.flatMap((entry) => savedBuildItems(entry).map((item) => item.id)) : []),
  ].filter((id): id is number => Number.isFinite(id))
}

function visibleIconFiles(): string[] {
  return [...new Set([
    ...stats.value.filter((stat) => !standardStatIconUrl(stat.keyword)).map((stat) => stat.iconFile),
    ...characteristicAllocationRows.value.filter((row) => !standardStatIconUrl(row.key)).map((row) => row.iconFile || ''),
    ...statBoardGroups.value.flatMap((group) => group.columns.flat().filter((stat) => !standardStatIconUrl(stat.keyword)).map((stat) => stat.iconFile)),
  ].filter((file): file is string => Boolean(file)))]
}

function visibleEffectIconFiles(): string[] {
  return [...new Set([
    ...ITEM_SPELL_MODIFIER_ICON_FILES,
    ...(searchOpen.value ? itemSearchStatFilters.value.map(filter => filter.iconFile) : []),
    ...(visibleSearchItems.value.some(isWeaponItem) ? Object.values(SEARCH_COMPACT_INFO_ICONS) : []),
    ...visibleSearchItems.value.flatMap(item => itemWeaponEffects(item).map(searchWeaponIconFile)),
    ...[
      ...visibleSearchItems.value,
      ...equipped.value,
      ...activeItemSetItems.value.map(({ item }) => item),
    ].flatMap((item) => [
      ...itemVisibleEffects(item).map(effectIconFile),
      ...itemWeaponEffects(item).map((effect) => effect.iconFile),
    ]),
    ...statBoardGroups.value.flatMap((group) => group.columns.flat().map((stat) => STAT_ICON_FILES[stat.keyword])),
    STAT_ICON_FILES.damagePercent,
    ...overviewTopColumns.value.flat().map((stat) => stat.iconFile),
    ...overviewBottomColumns.value.flat().map((stat) => stat.iconFile),
    ...characteristicAllocationRows.value.map((row) => row.iconFile || ''),
    ...Object.values(BUILD_TAG_ICON_FILES),
    ...ITEM_SEARCH_SPECIAL_STAT_FILTERS.map((filter) => filter.iconFile),
    ...globalForgemagieBonuses.value.map((bonus) => bonus.iconFile),
    ...activeItemSetBonusTiers.value.flatMap((tier) => tier.effects.map(effectIconFile)),
  ].filter((file): file is string => Boolean(file)))]
}

async function ensureCachedImageUrlsForIds(itemIds: Iterable<number>): Promise<void> {
  const ids = [...new Set([...itemIds].map(Number).filter(Number.isFinite))]
    .filter((itemId) => !cachedImageUrls.value.has(itemId))
  if (!ids.length) return
  const cached = await loadCachedImagesForIds(ids).catch(() => [])
  if (!cached.length) return
  const next = new Map(cachedImageUrls.value)
  cached.forEach(({ itemId, blob }) => {
    if (!next.has(itemId)) next.set(itemId, URL.createObjectURL(blob))
  })
  cachedImageUrls.value = next
}

async function ensureVisibleCachedImageUrls(): Promise<void> {
  await ensureCachedImageUrlsForIds(visibleImageIds())
}

async function ensureVisibleStatIconUrls(): Promise<void> {
  const files = visibleIconFiles().filter((file) => !cachedStatIconUrls.value.has(file))
  if (!files.length) return
  const cached = await loadCharacteristicIcons(files).catch(() => [])
  if (!cached.length) return
  const next = new Map(cachedStatIconUrls.value)
  cached.forEach(({ file, blob }) => {
    if (!next.has(file)) next.set(file, URL.createObjectURL(blob))
  })
  cachedStatIconUrls.value = next
}

async function ensureVisibleEffectIconUrls(): Promise<void> {
  const files = visibleEffectIconFiles().filter((file) => !localStatIconUrl(file) && !cachedEffectIconUrls.value.has(file))
  if (!files.length) return
  const cached = await loadEffectIcons(files).catch(() => [])
  if (!cached.length) return
  const next = new Map(cachedEffectIconUrls.value)
  cached.forEach(({ file, blob }) => {
    if (!next.has(file)) next.set(file, URL.createObjectURL(blob))
  })
  cachedEffectIconUrls.value = next
}

async function waitForSyncDialogPaint(): Promise<void> {
  await nextTick()
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function externalSyncMessage(lock: SharedSyncLock): string {
  const phase = lock.phase ? ` (${lock.phase})` : ''
  return `${lock.app} met à jour la base Dofus commune${phase}...`
}

async function waitForExternalSharedSync(lock: SharedSyncLock): Promise<void> {
  resetSyncProgress(externalSyncMessage(lock))
  syncExternalWait.value = true
  status.value = externalSyncMessage(lock)
  await waitForSyncDialogPaint()
  let activeLock: SharedSyncLock | null = lock
  while (activeLock) {
    syncPhase.value = externalSyncMessage(activeLock)
    await sleep(2000)
    activeLock = await readSharedSyncLock().catch(() => null)
    if (!activeLock) {
      syncPhase.value = 'Synchronisation commune presque terminée...'
      await sleep(EXTERNAL_SYNC_IDLE_CONFIRM_MS)
      activeLock = await readSharedSyncLock().catch(() => null)
    }
  }
  syncPhase.value = 'Synchronisation commune terminée, vérification locale...'
  await reloadLocalData()
}

async function waitForStartupSharedSync(): Promise<boolean> {
  const lock = await readSharedSyncLock().catch(() => null)
  if (!lock) return false
  await waitForExternalSharedSync(lock)
  completeSyncProgress('Synchronisation commune terminée')
  return true
}

async function reloadLocalData(): Promise<void> {
  const [loadedCatalog, loadedCharacteristics, loadedEffects] = await Promise.all([
    loadCatalogData(),
    loadSharedJson<Characteristic[]>('characteristics').catch(() => []),
    loadSharedJson<EffectDefinition[]>('effects').catch(() => []),
  ])
  characteristics.value = loadedCharacteristics || []
  effectDefinitions.value = loadedEffects || []
  // Publish the catalog only after its Search dependencies are ready. Search
  // can still open and retain a query while these reads are pending.
  data.value = loadedCatalog
  await Promise.all([
    ensureVisibleCachedImageUrls(),
    ensureVisibleStatIconUrls(),
  ])
}

async function synchronizeCatalogIfNeeded(): Promise<void> {
  if (!isTauriRuntime()) {
    status.value = catalogLoadedStatus()
    return
  }
  if (!data.value) return
  const force = isForceFullSyncRequested()
  try {
    if (!force) {
      const info = await checkCatalogStatus(data.value)
      const effectsMissing = effectDefinitions.value.length === 0
      if (!info.needsSync && !effectsMissing) {
        status.value = catalogLoadedStatus()
        return
      }
      status.value = effectsMissing
        ? 'Mise à jour disponible : effets spéciaux'
        : `Mise à jour disponible : ${info.labels.join(', ')}`
    }
    resetSyncProgress(force ? 'Synchronisation complète forcée...' : 'Synchronisation de la base Dofus commune...')
    await waitForSyncDialogPaint()
    await runSharedSyncEngine('BuildPlanner', force)
    await reloadLocalData()
    status.value = catalogLoadedStatus()
    completeSyncProgress(force ? 'Synchronisation complète terminée' : 'Données synchronisées')
    if (force) clearForceFullSyncRequest()
  } catch (error) {
    status.value = `Synchronisation impossible : ${String(error)}`
    completeSyncProgress('Synchronisation impossible, données locales conservées', 1600)
  }
}

function imageUrl(item?: CatalogItem | null): string {
  if (!item) return ''
  return cachedImageUrls.value.get(item.id) || ''
}

function statIconUrl(stat: BuildStat): string {
  return standardStatIconUrl(stat.keyword) || (stat.iconFile ? cachedStatIconUrls.value.get(stat.iconFile) || '' : '')
}

function statBoardIconUrl(stat: BuildStat): string {
  return overviewIconUrl(STAT_ICON_FILES[stat.keyword] || '') || statIconUrl(stat)
}

function allocationIconUrl(row: { key: AllocatableCharacteristic; iconFile: string | null }): string {
  return standardStatIconUrl(row.key)
    || (row.iconFile ? cachedStatIconUrls.value.get(row.iconFile) || '' : '')
    || ''
}

function overviewIconUrl(iconFile: string): string {
  return localStatIconUrl(iconFile) || (iconFile ? cachedEffectIconUrls.value.get(iconFile) || cachedStatIconUrls.value.get(iconFile) || '' : '')
}

function globalForgemagieIconUrl(iconFile: string): string {
  return localStatIconUrl(iconFile) || (iconFile ? cachedEffectIconUrls.value.get(iconFile) || cachedStatIconUrls.value.get(iconFile) || '' : '')
}

function effectIconUrl(effect: ItemEffect): string {
  // Stats and filters share local semantic assets; non-stat effects keep their own source.
  return overviewIconUrl(effectIconFile(effect))
}

function openItemSet(setId: number | string | null | undefined, event?: Event): void {
  // Un clic ayant validé une comparaison peut arriver sur la Panoplie qui
  // disparaît dans ce même cycle. Il ne doit jamais la rouvrir par rebond.
  if (itemSetResolutionLock) return
  const numericSetId = Number(setId)
  const itemSet = data.value?.itemSets[String(numericSetId)]
  if (!itemSet) return

  // Search transfers to Panoplie and its card disappears. Keep the real
  // underlying Search opener, not a detached card or BODY, for this flow.
  itemSetFlowOpener.value = searchOpen.value
    ? searchReturnElement()
    : event?.currentTarget instanceof HTMLElement
      ? event.currentTarget
      : document.activeElement instanceof HTMLElement && document.activeElement !== document.body
        ? document.activeElement
        : searchReturnElement()
  itemSetOpenedFromReplacement.value = Boolean(pendingEquipmentReplacement.value)

  const equippedIds = new Set(equipped.value.map((item) => item.id))
  const alreadyEquipped = itemSet.item_ids.filter((itemId) => equippedIds.has(itemId))
  activeItemSetId.value = numericSetId
  activeItemSetSelection.value = alreadyEquipped.length
    ? alreadyEquipped
    : itemSet.item_ids.filter((itemId) => Boolean(data.value?.items[String(itemId)]))
  activeSlotKey.value = null
  query.value = ''
  searchOpen.value = false
  forgemagieMode.value = false
}

function closeItemSet(): void {
  activeItemSetId.value = null
  activeItemSetSelection.value = []
  itemSetOpenedFromReplacement.value = false
  cancelItemSetConflictResolution(false)
}

/* Une résolution de conflit peut modifier le build dans le même cycle de rendu
   que la Panoplie. On ferme donc la source maintenant, puis une seconde fois
   après le flush Vue : aucune ancienne Panoplie ne peut réapparaître derrière
   un choix définitivement validé. L'annulation utilise seulement closeItemSet
   et conserve volontairement la Panoplie ouverte. */
function finishItemSetFlow(): void {
  itemSetResolutionLock = true
  closeItemSet()
  void nextTick(() => {
    activeItemSetId.value = null
    activeItemSetSelection.value = []
    requestAnimationFrame(() => {
      itemSetResolutionLock = false
    })
  })
}

/* Keep loaded-font intrinsic sizes; only empty centering space absorbs odd
   pixels, as in Conflicts/Panoplie. Cards and Search tracks are never resized. */
async function snapEquipmentReplacementDialogToPixels(): Promise<void> {
  const pending = pendingEquipmentReplacement.value
  const revision = ++equipmentReplacementLayoutRevision
  if (!pending) return
  await document.fonts.ready
  if (revision !== equipmentReplacementLayoutRevision || pendingEquipmentReplacement.value !== pending) return
  equipmentReplacementLayout.value = null
  equipmentReplacementDialogHeight.value = null
  await nextTick()
  const card = equipmentReplacementDialogCard.value
  if (!card || revision !== equipmentReplacementLayoutRevision || pendingEquipmentReplacement.value !== pending) return
  const header = card.querySelector<HTMLElement>('.equipment-replacement-head')!
  const title = card.querySelector<HTMLElement>('.equipment-replacement-title')!
  const measured = card.getBoundingClientRect()
  const width = Math.ceil(measured.width)
  const titleWidth = Math.ceil(title.getBoundingClientRect().width)
  const gap = Number.parseFloat(getComputedStyle(header).columnGap)
  const headerWidth = Math.round(header.getBoundingClientRect().width + width - measured.width)
  const emptyWidth = headerWidth - titleWidth - 2 * gap
  if (!Number.isInteger(emptyWidth) || emptyWidth < 0) return
  // Phase 1 leaves an unavoidable extra pixel on the trailing side: floor
  // centering, at most half a pixel from the ideal, without fractional tracks.
  const [leading, trailing] = distributePixelRemainder(emptyWidth, 2, 1)
  const measuredHeight = measured.height
  let snappedHeight = Math.ceil(measuredHeight)
  if (snappedHeight % 2 !== Math.round(window.innerHeight) % 2) snappedHeight += 1
  if (Math.abs(measuredHeight - snappedHeight) > .01) equipmentReplacementDialogHeight.value = snappedHeight
  equipmentReplacementLayout.value = {
    left: Math.floor((window.innerWidth - width) / 2),
    top: Math.floor((window.innerHeight - snappedHeight) / 2),
    width, titleWidth, headerTracks: `${leading}px ${titleWidth}px ${trailing}px`,
  }
  await nextTick()
  if (revision !== equipmentReplacementLayoutRevision || pendingEquipmentReplacement.value !== pending) return
  for (const element of equipmentReplacementContentSizes.keys()) {
    const rect = element.getBoundingClientRect()
    equipmentReplacementContentSizes.set(element, `${rect.width}:${rect.height}`)
  }
}

function scheduleEquipmentReplacementLayout(): void {
  if (!pendingEquipmentReplacement.value || equipmentReplacementLayoutFrame) return
  equipmentReplacementLayoutFrame = requestAnimationFrame(() => {
    equipmentReplacementLayoutFrame = 0
    void snapEquipmentReplacementDialogToPixels()
  })
}
watch(pendingEquipmentReplacement, async (pending) => {
  equipmentReplacementLayoutRevision++
  cancelAnimationFrame(equipmentReplacementLayoutFrame)
  equipmentReplacementLayoutFrame = 0
  equipmentReplacementContentObserver?.disconnect()
  equipmentReplacementContentSizes.clear()
  equipmentReplacementLayout.value = null
  equipmentReplacementDialogHeight.value = null
  if (!pending) return
  await nextTick()
  if (pendingEquipmentReplacement.value !== pending) return
  equipmentReplacementContentObserver = new ResizeObserver(entries => {
    if (entries.some(({ target }) => {
      const rect = target.getBoundingClientRect()
      return equipmentReplacementContentSizes.get(target) !== `${rect.width}:${rect.height}`
    })) scheduleEquipmentReplacementLayout()
  })
  const card = equipmentReplacementDialogCard.value
  for (const element of card?.querySelectorAll<HTMLElement>('.equipment-replacement-title h2, .equipment-replacement-options') || []) {
    equipmentReplacementContentSizes.set(element, '')
    equipmentReplacementContentObserver.observe(element)
  }
  scheduleEquipmentReplacementLayout()
})

watch(pendingItemSetAddition, (pending) => {
  conflictLayout.value = null
  if (pending) scheduleConflictLayout()
})

function toggleActiveItemSetItem(itemId: number): void {
  const selection = new Set(activeItemSetSelection.value)
  if (selection.has(itemId)) selection.delete(itemId)
  else selection.add(itemId)
  activeItemSetSelection.value = [...selection]
}

function addSelectedItemSetItems(): void {
  const selectedItems = activeItemSetItems.value
    .filter((entry) => entry.selected)
    .map((entry) => entry.item)
  if (!selectedItems.length) {
    Notify.create({ type: 'warning', message: 'Sélectionne au moins un item de la panoplie.' })
    return
  }

  const plan = prepareFastItemSetAddition(selectedItems, build.value.slots, data.value?.items || {})
  if (!plan.assignments.length) {
    const allSelectedItemsAreEquipped = selectedItems.every((item) => Object.values(build.value.slots).includes(item.id))
    if (allSelectedItemsAreEquipped) {
      closeItemSet()
      return
    }
    Notify.create({ type: 'warning', message: 'Les items sélectionnés sont déjà équipés ou ne correspondent à aucun slot disponible.' })
    return
  }

  const conflicts = plan.decisions
  if (conflicts.length || (plan.rings && plan.rings.candidates.length > plan.rings.requiredCount)) {
    hideSlotHoverPreview()
    pendingItemSetSource.value = activeItemSetId.value === null ? null : {
      id: activeItemSetId.value,
      selection: [...activeItemSetSelection.value],
      openedFromReplacement: itemSetOpenedFromReplacement.value,
    }
    itemSetConflictChoices.value = initialItemSetResolutionChoices(plan)
    itemSetRingSelection.value = [...(plan.rings?.initialSelection || [])]
    pendingItemSetAddition.value = plan
    return
  }

  applyItemSetAddition(plan, {})
}

function itemSetOptionAvailable(decision: ItemSetResolutionDecision, option: ItemSetResolutionOption): boolean {
  return Boolean(pendingItemSetAddition.value
    && itemSetResolutionOptionAvailable(pendingItemSetAddition.value, itemSetConflictChoices.value, decision.id, option.id))
}

function initialItemSetConflictFocus(): HTMLElement | null {
  return itemSetConflictDialogCard.value?.querySelector<HTMLElement>('[data-item-set-ring-id], [data-item-set-option-id]:not(:disabled)') || null
}

function chooseItemSetConflict(decisionId: string, optionId: string): void {
  const plan = pendingItemSetAddition.value
  if (!plan) return
  const choices = chooseItemSetResolutionOption(plan, itemSetConflictChoices.value, decisionId, optionId)
  if (!choices) return
  itemSetConflictChoices.value = choices
}

function chooseItemSetRing(itemId: number): void {
  const rings = itemSetRingArbitration.value
  if (rings) itemSetRingSelection.value = toggleItemSetRingCandidate(rings, itemSetRingSelection.value, itemId)
}

function itemSetConflictDisplayOptions(decision: ItemSetResolutionDecision): ItemSetResolutionOption[] {
  // Presentation only: preserve C1's option identities and reservation order.
  return [...decision.options.filter(option => option.outcome === 'EQUIP'),
    ...decision.options.filter(option => option.outcome !== 'EQUIP')]
}

function itemSetConflictChoiceName(decision: ItemSetResolutionDecision, option: ItemSetResolutionOption): string {
  if (option.outcome === 'KEEP') {
    const current = decision.destinations.map(({ slotKey, existing }) =>
      `${existing?.name || 'l’objet actuellement équipé'} dans ${replacementDestinationLabel(slotKey)}`).join(' et ')
    return `Garder ${current} ; ne pas équiper ${decision.item.name}`
  }
  const destination = decision.destinations.find((entry) => entry.slotKey === option.slotKey)
  return `Équiper ${decision.item.name} dans ${replacementDestinationLabel(option.slotKey!)} à la place de ${destination?.existing?.name || 'l’objet actuellement équipé'}`
}

interface ItemSetConflictDisplayItem {
  item: CatalogItem
  slotKey: string
}

function itemSetConflictOptionItems(decision: ItemSetResolutionDecision, option: ItemSetResolutionOption): ItemSetConflictDisplayItem[] {
  return option.outcome === 'KEEP'
    ? decision.destinations.flatMap(({ slotKey, existing }) => existing ? [{ item: existing, slotKey }] : [])
    : [{ item: decision.item, slotKey: option.slotKey || decision.destinations[0]?.slotKey || '' }]
}

function conflictItemAccentProfile(item: CatalogItem, slotKey: string | null | undefined): AccentProfile | undefined {
  if (!slotKey) return undefined
  const slot = slotForKey(slotKey)
  return slot ? slotAccentProfile(item, slotUsesIconDominantProfile(slot)) : undefined
}

function conflictItemAccentLevel(item: CatalogItem, slotKey: string | null | undefined, selected: boolean): AccentLevel | undefined {
  return conflictItemAccentProfile(item, slotKey) ? (selected ? 'asserted' : 'tinted') : undefined
}

function itemSetRingCandidateSlotKey(candidate: ItemSetRingCandidate): string | undefined {
  if (candidate.sourceSlot) return slotForKey(candidate.sourceSlot)?.key
  return itemSetRingArbitration.value?.incoming.find(assignment => assignment.item.id === candidate.item.id)?.slotKey
}

function itemSetConflictOptionProfile(decision: ItemSetResolutionDecision, option: ItemSetResolutionOption): AccentProfile | undefined {
  const displayed = itemSetConflictOptionItems(decision, option)[0]
  return displayed ? conflictItemAccentProfile(displayed.item, displayed.slotKey) : undefined
}

function itemSetConflictOptionSetId(decision: ItemSetResolutionDecision, option: ItemSetResolutionOption): number | undefined {
  const displayed = itemSetConflictOptionItems(decision, option)[0]
  return displayed ? itemSetIdForItem(displayed.item) || undefined : undefined
}

function itemSetConflictOptionAccentLevel(decision: ItemSetResolutionDecision, option: ItemSetResolutionOption): AccentLevel | undefined {
  const displayed = itemSetConflictOptionItems(decision, option)[0]
  return displayed
    ? conflictItemAccentLevel(displayed.item, displayed.slotKey, itemSetConflictChoices.value[decision.id] === option.id)
    : undefined
}

function itemSetConflictOptionDetails(decision: ItemSetResolutionDecision, option: ItemSetResolutionOption): string {
  return [itemSetConflictChoiceName(decision, option),
    ...itemSetConflictOptionItems(decision, option).map(({ item }) => itemSetConflictAccessibleDetails(item))].join('. ')
}

function handleItemSetConflictKeyboardClick(event: MouseEvent): void {
  // Pointerdown owns pointer gestures; Enter/Space native clicks have detail=0.
  if (event.detail !== 0) return
  const button = event.currentTarget instanceof HTMLButtonElement ? event.currentTarget : null
  const decisionId = button?.dataset.itemSetDecisionId
  const optionId = button?.dataset.itemSetOptionId
  const ringId = button?.dataset.itemSetRingId
  if (!button || button.disabled || (!ringId && (!decisionId || !optionId))
    || !activeSurfaceStack.ownsTarget('conflicts', button)) return
  event.preventDefault()
  if (ringId) chooseItemSetRing(Number(ringId))
  else chooseItemSetConflict(decisionId!, optionId!)
}

function handleItemSetConflictPointerDown(event: PointerEvent): void {
  const target = event.target instanceof Element ? event.target : null
  const button = target?.closest<HTMLButtonElement>('[data-item-set-option-id], [data-item-set-ring-id]')
  if (!button || button.disabled || event.button !== 0) return
  const decisionId = button.dataset.itemSetDecisionId
  const optionId = button.dataset.itemSetOptionId
  const ringId = button.dataset.itemSetRingId
  if ((!ringId && (!decisionId || !optionId)) || !activeSurfaceStack.guardPointer('conflicts', event)) return
  event.preventDefault()
  event.stopPropagation()
  button.focus({ preventScroll: true })
  if (ringId) chooseItemSetRing(Number(ringId))
  else chooseItemSetConflict(decisionId!, optionId!)
}

function cancelItemSetConflictResolution(restorePanoplie = true): void {
  const source = pendingItemSetSource.value
  pendingItemSetAddition.value = null
  itemSetConflictChoices.value = {}
  itemSetRingSelection.value = []
  pendingItemSetSource.value = null

  if (!restorePanoplie || !source) return
  activeItemSetId.value = source.id
  activeItemSetSelection.value = [...source.selection]
  itemSetOpenedFromReplacement.value = source.openedFromReplacement
  // The original close button may have been detached when the source was
  // temporarily hidden after a partial choice. Focus its restored instance.
  void nextTick(() => activeItemSetDialogCard.value?.querySelector<HTMLElement>('[aria-label="Fermer la panoplie"]')?.focus({ preventScroll: true }))
}

function confirmItemSetConflictResolution(): void {
  const plan = pendingItemSetAddition.value
  if (!plan || !itemSetConflictChoicesComplete.value) return
  applyItemSetAddition(plan, itemSetConflictChoices.value, itemSetRingSelection.value)
}

function applyItemSetAddition(plan: ItemSetAdditionPlan, choices: ItemSetResolutionChoices, ringSelection?: readonly number[]): void {
  const outcome = resolveItemSetAddition(build.value, plan, choices, ringSelection)
  if (!outcome) return
  build.value = outcome.state
  finishItemSetFlow()
  const replacementLabel = outcome.replaced ? `, ${outcome.replaced} remplacement${outcome.replaced > 1 ? 's' : ''}` : ''
  const retainedLabel = outcome.retained ? `, ${outcome.retained} item${outcome.retained > 1 ? 's' : ''} conservé${outcome.retained > 1 ? 's' : ''}` : ''
  const skippedLabel = outcome.skipped ? `, ${outcome.skipped} item${outcome.skipped > 1 ? 's' : ''} non équipable${outcome.skipped > 1 ? 's' : ''}` : ''
  status.value = `${outcome.added} item${outcome.added > 1 ? 's' : ''} ajouté${outcome.added > 1 ? 's' : ''}${replacementLabel}${retainedLabel}${skippedLabel}`
}

function captureEquipmentReplacementOpener(event?: Event): HTMLElement | null {
  const eventTargets = [event?.target, event?.currentTarget]
    .filter((target): target is Element => target instanceof Element)
  for (const target of eventTargets) {
    const directAction = target.closest<HTMLElement>('button.search-rich-card__equip')
    if (directAction?.isConnected) return directAction
    const searchCardAction = target.closest<HTMLElement>('.search-rich-card')
      ?.querySelector<HTMLElement>('button.search-rich-card__equip')
    if (searchCardAction?.isConnected) return searchCardAction
  }

  const active = document.activeElement instanceof HTMLElement && document.activeElement !== document.body
    ? document.activeElement
    : null
  if (active) return active

  const slotKey = searchFocusReturnSlotKey.value
  if (slotKey) {
    const slot = document.querySelector<HTMLElement>(`[data-search-slot-key="${CSS.escape(slotKey)}"]`)
    if (slot) return slot
  }
  return searchRow.value?.querySelector<HTMLElement>('input') || null
}

function openEquipmentReplacementDialog(pending: PendingEquipmentReplacement, event?: Event): void {
  equipmentReplacementDialogOpener.value = captureEquipmentReplacementOpener(event)
  if (searchOpen.value && !activeSlot.value) hideAppTooltip()
  pendingEquipmentReplacement.value = pending
}

function cancelEquipmentReplacement(): void {
  const globalSearchOpener = suspendGlobalSearchForReplacement.value
    ? equipmentReplacementDialogOpener.value
    : null
  pendingEquipmentReplacement.value = null
  equipmentReplacementDialogOpener.value = null
  if (globalSearchOpener) void nextTick(() => {
    if (!searchOpen.value || activeSlot.value || !globalSearchOpener.isConnected) return
    const root = searchWorkspace.value?.$el as HTMLElement | undefined
    if (!root || getComputedStyle(root).display === 'none') return
    globalSearchOpener.focus({ preventScroll: true })
  })
}

function equipItemInSlot(item: CatalogItem, slotKey: string): void {
  // Replacing a hovered slot must also dismiss the native title tooltip
  // associated with the former item.
  hideSlotHoverPreview()
  build.value = replaceBuildItemInSlot(build.value, slotKey, item.id)
  activeSlotKey.value = null
  replaceDestinationSlotKey.value = null
  forgemagieMode.value = false
  query.value = ''
  searchOpen.value = false
  status.value = `${item.name} équipé dans ${slotForKey(slotKey)?.label || slotKey}`
}

function chooseEquipmentReplacement(slotKey: string): void {
  const pending = pendingEquipmentReplacement.value
  if (!pending || !pending.candidates.some((candidate) => candidate.slot.key === slotKey)) return
  equipItemInSlot(pending.item, slotKey)
  cancelEquipmentReplacement()
}

function equipItem(item: CatalogItem, preferredSlotKey = activeSlotKey.value, initiatingEvent?: Event): void {
  const resolution = resolveEquipmentSlot(item, build.value.slots, preferredSlotKey)
  const slotKey = resolution.slotKey
  if (!slotKey) {
    if (resolution.requiresReplacementChoice) {
      const candidates = resolution.compatibleSlots.flatMap((slot) => {
        const existing = slotItems.value[slot.key]
        return existing ? [{ slot, existing }] : []
      })
      if (candidates.length) {
        openEquipmentReplacementDialog({ item, candidates }, initiatingEvent)
        return
      }
    }
    Notify.create({ type: 'warning', message: `${item.name} ne correspond à aucun slot géré pour l'instant.` })
    return
  }
  equipItemInSlot(item, slotKey)
}

function setCharacterLevel(value: number | string | null): void {
  const requested = Math.max(1, Math.min(200, Math.trunc(Number(value) || 1)))
  build.value = { ...build.value, characterLevel: requested }
  const remaining = characteristicPointsForLevel(requested) - characteristicAllocationTotal(build.value.characteristicAllocation)
  if (remaining < 0) status.value = 'Répartition conservée, mais le budget de points est dépassé pour ce niveau'
}

function beginCharacterLevelEdit(): void {
  characterLevelDraft.value = String(characterLevel.value)
}

function handleCharacterLevelInput(value: string): void {
  // Keep temporary text local while the user is typing: an empty field is valid mid-edit.
  characterLevelDraft.value = value
}

function handleCharacterLevelInputEvent(event: Event): void {
  handleCharacterLevelInput((event.currentTarget as HTMLInputElement | null)?.value ?? '')
}

function commitCharacterLevelEdit(): void {
  const draft = characterLevelDraft.value
  characterLevelDraft.value = null
  if (draft === null) return
  const numeric = Number(draft.trim())
  setCharacterLevel(Number.isFinite(numeric) ? numeric : 1)
}

function commitCharacterLevelEditFromKeyboard(event: KeyboardEvent): void {
  ;(event.currentTarget as HTMLInputElement | null)?.blur()
}

function adjustCharacterLevelWithWheel(event: WheelEvent): void {
  const step = acceleratedWheelStep(event)
  if (!step) return
  characterLevelDraft.value = null
  setCharacterLevel(characterLevel.value + step)
}

function setCharacteristicAllocation(key: AllocatableCharacteristic, value: number | string | null): void {
  const requested = Math.max(0, Math.trunc(Number(value) || 0))
  const allocation = { ...build.value.characteristicAllocation, [key]: 0 }
  const budgetForStat = Math.max(0, characteristicPointBudget.value - characteristicAllocationTotal(allocation))
  let minimum = 0
  let maximum = requested
  while (minimum < maximum) {
    const candidate = Math.ceil((minimum + maximum + 1) / 2)
    if (characteristicAllocationCost(key, candidate) <= budgetForStat) minimum = candidate
    else maximum = candidate - 1
  }
  build.value = {
    ...build.value,
    characteristicAllocation: { ...build.value.characteristicAllocation, [key]: minimum },
  }
}

function setCharacteristicScroll(key: AllocatableCharacteristic, value: number | string | null): void {
  const scroll = Math.max(0, Math.min(100, Math.trunc(Number(value) || 0)))
  build.value = {
    ...build.value,
    characteristicScroll: { ...build.value.characteristicScroll, [key]: scroll },
  }
}

function setAllCharacteristicScroll(value: 0 | 100): void {
  build.value = {
    ...build.value,
    characteristicScroll: Object.fromEntries(ALLOCATABLE_CHARACTERISTICS.map((key) => [key, value])) as Record<AllocatableCharacteristic, number>,
  }
}

function applyAllocationQuickAction(value: 0 | 100): void {
  setAllCharacteristicScroll(value)
  closeAllocationQuickActions()
}

function updateCharacteristicAllocationDraft(key: AllocatableCharacteristic, value: string): void {
  numericDrafts.value = { ...numericDrafts.value, [allocationDraftKey(key)]: value }
}

function commitCharacteristicAllocationEdit(key: AllocatableCharacteristic): void {
  const draft = takeNumericDraft(allocationDraftKey(key))
  if (draft === null) return
  const value = Number(draft.trim())
  setCharacteristicAllocation(key, Number.isFinite(value) ? value : 0)
}

function adjustCharacteristicAllocationWithWheel(key: AllocatableCharacteristic, current: number, event: WheelEvent): void {
  const step = acceleratedWheelStep(event)
  if (!step) return
  clearNumericDraft(allocationDraftKey(key))
  setCharacteristicAllocation(key, current + step)
}

function updateCharacteristicScrollDraft(key: AllocatableCharacteristic, value: string): void {
  numericDrafts.value = { ...numericDrafts.value, [scrollDraftKey(key)]: value }
}

function commitCharacteristicScrollEdit(key: AllocatableCharacteristic): void {
  const draft = takeNumericDraft(scrollDraftKey(key))
  if (draft === null) return
  const value = Number(draft.trim())
  setCharacteristicScroll(key, Number.isFinite(value) ? value : 0)
}

function adjustCharacteristicScrollWithWheel(key: AllocatableCharacteristic, current: number, event: WheelEvent): void {
  const step = acceleratedWheelStep(event)
  if (!step) return
  clearNumericDraft(scrollDraftKey(key))
  setCharacteristicScroll(key, current + step)
}

function clearSlot(slotKey: string): void {
  hideSlotHoverPreview()
  build.value = {
    ...build.value,
    slots: { ...build.value.slots, [slotKey]: null },
    itemForgemagie: { ...build.value.itemForgemagie, [slotKey]: {} },
  }
  forgemagieMode.value = false
}

function replaceActiveSlotItem(event?: Event): void {
  if (!activeSlot.value) return
  replaceDestinationSlotKey.value = activeSlot.value.key
  searchFocusReturnMode.value = 'slot'
  searchFocusReturnSlotKey.value = activeSlot.value.key
  searchFocusReturnTarget.value = event?.currentTarget instanceof HTMLElement ? event.currentTarget : null
  forgemagieMode.value = false
  query.value = ''
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
  searchOpen.value = true
  focusSearchField()
}

function toggleForgemagie(): void {
  if (!activeSlotItem.value) return
  forgemagieMode.value = !forgemagieMode.value
  if (!forgemagieMode.value) resetItemExoticDraft()
}

function resetActiveItemForgemagie(): void {
  if (!activeSlot.value || !activeSlotItem.value) return
  build.value = {
    ...build.value,
    itemForgemagie: { ...build.value.itemForgemagie, [activeSlot.value.key]: {} },
  }
  resetItemExoticDraft()
  status.value = `Jet parfait rétabli pour ${activeSlotItem.value.name}`
}

function removeActiveSlotItem(): void {
  if (!activeSlot.value) return
  const item = activeSlotItem.value
  clearSlot(activeSlot.value.key)
  closeSlotPicker()
  if (item) status.value = `${item.name} retiré du stuff`
}

function clearBuild(scope: BuildClearScope): void {
  clearBuildMenuOpen.value = false
  const empty = createEmptyBuildState()
  let next = build.value

  if (scope === 'items' || scope === 'all') {
    next = { ...next, slots: empty.slots, itemForgemagie: {} }
    closeSlotPicker()
    closeItemSet()
  }

  if (scope === 'stats' || scope === 'all') {
    next = {
      ...next,
      characteristicAllocation: empty.characteristicAllocation,
      characteristicScroll: empty.characteristicScroll,
    }
    numericDrafts.value = {}
  }

  if (scope === 'forgemagie' || scope === 'all') {
    next = {
      ...next,
      exoticBonuses: empty.exoticBonuses,
      itemForgemagie: {},
    }
    numericDrafts.value = {}
  }

  build.value = next
  status.value = scope === 'all' ? 'Build réinitialisé' : `${BUILD_CLEAR_ACTIONS.find((action) => action.scope === scope)?.label || 'Éléments'} supprimés`
}

const activeSavedBuild = computed(() => activeBuildId.value
  ? buildWorkspace.value.builds.find((entry) => entry.id === activeBuildId.value) || null
  : null)
const savedBuildMenuEntry = computed(() => savedBuildMenuBuildId.value
  ? buildWorkspace.value.builds.find((entry) => entry.id === savedBuildMenuBuildId.value) || null
  : null)
const currentBuildName = computed(() => activeSavedBuild.value?.name || 'Brouillon non enregistré')
const currentBuildIsDirty = computed(() => activeSavedBuild.value
  ? !sameBuildState(build.value, activeSavedBuild.value.state)
  : !sameBuildState(build.value, createEmptyBuildState()))
const saveActionDisabled = computed(() => Boolean(activeSavedBuild.value && !currentBuildIsDirty.value))
const canRevertToLastSave = computed(() => Boolean(activeSavedBuild.value && currentBuildIsDirty.value))
const buildShareCode = computed(() => encodeBuildShare(createBuildSharePayload(
  activeSavedBuild.value?.name || inlineBuildName.value || 'Build exporté',
  build.value,
  activeSavedBuild.value?.tags || [],
)))
const sortedSavedBuilds = computed(() => [...buildWorkspace.value.builds]
  .sort((left, right) => Date.parse(right.updatedAt) - Date.parse(left.updatedAt) || left.name.localeCompare(right.name, 'fr')))

interface SavedBuildBudgetProfile {
  exos: boolean
  premiumDofus: boolean
  legendary: boolean
}

function savedBuildBudgetProfile(entry: SavedBuild): SavedBuildBudgetProfile {
  const quickExos = Object.values(entry.state.exoticBonuses || {}).some(Boolean)
  const itemExos = Object.values(entry.state.itemForgemagie || {})
    .flatMap((overrides) => Object.keys(overrides || {}))
    .some((key) => itemForgemagieExoticCharacteristicId(key) !== null)
  const items = savedBuildItems(entry)

  return {
    exos: quickExos || itemExos,
    premiumDofus: items.some((item) => /dofus(?:ocre|vulbis)/.test(normalizeText(item.compact || item.name))),
    legendary: items.some(isLegendaryItem),
  }
}

const libraryHasActiveFilters = computed(() => Boolean(
  parsedLibrarySearch.value.text
  || parsedLibrarySearch.value.tags.length
  || libraryTagFilters.value.length
  || Object.keys(libraryBudgetFilters.value).length,
))

function parseLibrarySearch(value: string): { text: string; tags: BuildTagId[] } {
  let remaining = ` ${normalizeText(value)} `
  const tags: BuildTagId[] = []

  BUILD_LIBRARY_SEARCH_TAGS.forEach((tag) => {
    const escapedKeyword = tag.keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const expression = new RegExp(`(^|\\s)${escapedKeyword}(?=\\s|$)`, 'g')
    if (!expression.test(remaining)) return
    tags.push(tag.id)
    remaining = remaining.replace(expression, '$1')
  })

  return {
    text: remaining.replace(/\s+/g, ' ').trim(),
    tags,
  }
}

const parsedLibrarySearch = computed(() => parseLibrarySearch(librarySearchQuery.value))

const filteredSavedBuilds = computed(() => {
  const searchTerms = parsedLibrarySearch.value.text.split(' ').filter(Boolean)
  const tags = [...new Set([...libraryTagFilters.value, ...parsedLibrarySearch.value.tags])]
  const budgetFilters = Object.entries(libraryBudgetFilters.value) as Array<[LibraryBudgetFilterKey, LibraryBudgetFilterValue]>

  return sortedSavedBuilds.value.filter((entry) => {
    const characterClass = savedBuildClass(entry)
    const searchTarget = normalizeText(`${entry.name} ${characterClass.label}`)
    if (!searchTerms.every((term) => searchTarget.includes(term))) return false

    const entryTags = new Set(buildDisplayTags(entry.tags))
    if (!tags.every((tag) => entryTags.has(tag))) return false

    const budget = savedBuildBudgetProfile(entry)
    return budgetFilters.every(([key, value]) => budget[key] === (value === 'included'))
  })
})

function toggleLibraryTagFilter(tagId: BuildTagId): void {
  libraryTagFilters.value = libraryTagFilters.value.includes(tagId)
    ? libraryTagFilters.value.filter((id) => id !== tagId)
    : [...libraryTagFilters.value, tagId]
}

function toggleLibraryBudgetFilter(key: LibraryBudgetFilterKey, value: LibraryBudgetFilterValue): void {
  const next = { ...libraryBudgetFilters.value }
  if (next[key] === value) delete next[key]
  else next[key] = value
  libraryBudgetFilters.value = next
}

function clearLibraryFilters(): void {
  librarySearchQuery.value = ''
  libraryTagFilters.value = []
  libraryBudgetFilters.value = {}
}

watch(activeSavedBuild, (entry) => {
  inlineBuildName.value = entry?.name || ''
}, { immediate: true })

watch(buildLibraryOpen, (isOpen) => {
  if (!isOpen) closeSavedBuildMenu()
})

function buildId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `build-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}

function saveWorkspace(): void {
  if (!buildWorkspaceHydrated) return
  const workspace: BuildLibraryWorkspace = {
    ...buildWorkspace.value,
    activeBuildId: activeBuildId.value,
    draft: cloneBuildState(build.value),
  }
  buildWorkspace.value = workspace
  void Promise.all([
    saveBuildLibraryWorkspace(workspace),
    // Keep the former single-build key during the transition so no existing local work is lost.
    savePlannerState(workspace.draft),
  ]).catch((error) => {
    status.value = `Sauvegarde locale impossible : ${String(error)}`
    Notify.create({ type: 'negative', message: 'Impossible de sauvegarder le build sur cet appareil.' })
  })
}

function resetTransientBuildUi(): void {
  closeSlotPicker()
  closeItemSet()
  clearBuildMenuOpen.value = false
  numericDrafts.value = {}
  characterLevelDraft.value = null
}

function saveCurrentBuild(name?: string): boolean {
  const now = new Date().toISOString()
  if (activeSavedBuild.value) {
    const updated = updateSavedBuild(activeSavedBuild.value, build.value, now)
    buildWorkspace.value = {
      ...buildWorkspace.value,
      builds: buildWorkspace.value.builds.map((entry) => entry.id === updated.id ? updated : entry),
    }
    saveWorkspace()
    status.value = `« ${updated.name} » sauvegardé`
    return true
  }
  if (!name?.trim()) return false

  const created = createSavedBuild(buildId(), name, build.value, now)
  activeBuildId.value = created.id
  buildWorkspace.value = { ...buildWorkspace.value, builds: [created, ...buildWorkspace.value.builds] }
  saveWorkspace()
  status.value = `« ${created.name} » sauvegardé`
  return true
}

function openBuildNameDialog(mode: 'save' | 'rename', targetId = activeBuildId.value): void {
  buildNameDialogMode.value = mode
  buildNameDialogTargetId.value = mode === 'rename' ? targetId : null
  const target = mode === 'rename' ? buildWorkspace.value.builds.find((entry) => entry.id === targetId) : null
  buildNameDraft.value = mode === 'rename' ? target?.name || '' : currentBuildName.value === 'Brouillon non enregistré' ? '' : currentBuildName.value
  buildNameDialogOpen.value = true
}

function cancelBuildNameDialog(): void {
  buildNameDialogOpen.value = false
  buildNameDialogTargetId.value = null
  pendingActionAfterSave.value = null
  if (pendingImportAfterSave.value) {
    pendingImportAfterSave.value = false
    pendingImportedBuild.value = null
  }
}

function commitInlineBuildName(): void {
  const name = inlineBuildName.value.trim()
  const target = activeSavedBuild.value
  if (!target) {
    inlineBuildName.value = name
    return
  }
  if (!name) {
    inlineBuildName.value = target.name
    return
  }
  if (name === target.name) return

  const renamed = renameSavedBuild(target, name, new Date().toISOString())
  buildWorkspace.value = {
    ...buildWorkspace.value,
    builds: buildWorkspace.value.builds.map((entry) => entry.id === renamed.id ? renamed : entry),
  }
  saveWorkspace()
  status.value = `Build renommé en « ${renamed.name} »`
}

function requestSaveCurrentBuild(): void {
  if (activeSavedBuild.value) {
    commitInlineBuildName()
    saveCurrentBuild()
    return
  }
  if (inlineBuildName.value.trim()) {
    saveCurrentBuild(inlineBuildName.value.trim())
    return
  }
  openBuildNameDialog('save')
}

async function writeBuildShareToClipboard(code: string, label: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(code)
    status.value = `${label} copié`
    Notify.create({
      position: 'bottom',
      timeout: 1600,
      icon: 'check_circle',
      message: `${label} copié`,
      classes: 'build-copy-notice',
    })
  } catch {
    Notify.create({ type: 'negative', message: 'Impossible d’accéder au presse-papiers.' })
  }
}

function copyCurrentBuildShare(): void {
  void writeBuildShareToClipboard(buildShareCode.value, 'Code du build')
}

function copySavedBuildShare(entry: SavedBuild): void {
  const code = encodeBuildShare(createBuildSharePayload(entry.name, entry.state, entry.tags))
  void writeBuildShareToClipboard(code, `Code de « ${entry.name} »`)
}

async function pasteBuildShareCode(): Promise<void> {
  try {
    const code = await navigator.clipboard.readText()
    const imported = decodeBuildShare(code)
    if (!imported) {
      Notify.create({ type: 'negative', message: 'Ce code de build est invalide ou n’est pas pris en charge.' })
      return
    }
    pendingImportedBuild.value = imported
    if (currentBuildIsDirty.value) {
      importBuildDialogOpen.value = true
    } else {
      applyImportedBuild()
    }
  } catch {
    Notify.create({ type: 'negative', message: 'Impossible de lire le presse-papiers.' })
  }
}

function applyImportedBuild(): void {
  const imported = pendingImportedBuild.value
  if (!imported) return
  const saved = createSavedBuild(buildId(), imported.name, imported.state, new Date().toISOString(), imported.tags)
  activeBuildId.value = saved.id
  build.value = cloneBuildState(saved.state)
  inlineBuildName.value = saved.name
  buildWorkspace.value = { ...buildWorkspace.value, builds: [saved, ...buildWorkspace.value.builds] }
  pendingImportedBuild.value = null
  importBuildDialogOpen.value = false
  resetTransientBuildUi()
  saveWorkspace()
  buildLibraryOpen.value = false
  status.value = `« ${saved.name} » importé`
}

function resolveBuildImport(choice: 'save' | 'overwrite' | 'cancel'): void {
  if (choice === 'cancel') {
    pendingImportedBuild.value = null
    pendingImportAfterSave.value = false
    importBuildDialogOpen.value = false
    return
  }

  if (choice === 'save' && currentBuildIsDirty.value) {
    if (activeSavedBuild.value) {
      saveCurrentBuild()
    } else if (inlineBuildName.value.trim()) {
      saveCurrentBuild(inlineBuildName.value.trim())
    } else {
      pendingImportAfterSave.value = true
      importBuildDialogOpen.value = false
      openBuildNameDialog('save')
      return
    }
  }
  applyImportedBuild()
}

function submitBuildName(): void {
  const name = buildNameDraft.value.trim()
  if (!name) return
  if (buildNameDialogMode.value === 'rename' && buildNameDialogTargetId.value) {
    const target = buildWorkspace.value.builds.find((entry) => entry.id === buildNameDialogTargetId.value)
    if (!target) return
    const renamed = renameSavedBuild(target, name, new Date().toISOString())
    buildWorkspace.value = {
      ...buildWorkspace.value,
      builds: buildWorkspace.value.builds.map((entry) => entry.id === renamed.id ? renamed : entry),
    }
    saveWorkspace()
    status.value = `Build renommé en « ${renamed.name} »`
  } else {
    saveCurrentBuild(name)
  }
  inlineBuildName.value = name
  buildNameDialogOpen.value = false
  buildNameDialogTargetId.value = null
  if (pendingImportAfterSave.value) {
    pendingImportAfterSave.value = false
    applyImportedBuild()
    return
  }
  const action = pendingActionAfterSave.value
  pendingActionAfterSave.value = null
  if (action) performBuildAction(action)
}

function performBuildAction(action: PendingBuildAction): void {
  if (action.kind === 'open') {
    const target = buildWorkspace.value.builds.find((entry) => entry.id === action.buildId)
    if (!target) return
    activeBuildId.value = target.id
    build.value = cloneBuildState(target.state)
    resetTransientBuildUi()
    saveWorkspace()
    buildLibraryOpen.value = false
    status.value = `« ${target.name} » ouvert`
    return
  }
  if (action.kind === 'new') {
    activeBuildId.value = null
    build.value = createEmptyBuildState()
    resetTransientBuildUi()
    saveWorkspace()
    buildLibraryOpen.value = false
    status.value = 'Nouveau brouillon créé'
    return
  }

  const source = buildWorkspace.value.builds.find((entry) => entry.id === action.buildId)
  if (!source) return
  const copy = createSavedBuild(buildId(), `${source.name} - copie`, source.state, new Date().toISOString(), source.tags)
  activeBuildId.value = copy.id
  build.value = cloneBuildState(copy.state)
  buildWorkspace.value = { ...buildWorkspace.value, builds: [copy, ...buildWorkspace.value.builds] }
  resetTransientBuildUi()
  saveWorkspace()
  buildLibraryOpen.value = false
  status.value = `« ${copy.name} » créé`
}

function requestBuildAction(action: PendingBuildAction): void {
  if (action.kind === 'open' && action.buildId === activeBuildId.value) {
    buildLibraryOpen.value = false
    return
  }
  if (currentBuildIsDirty.value) {
    pendingBuildAction.value = action
    unsavedBuildDialogOpen.value = true
    return
  }
  performBuildAction(action)
}

function resolveUnsavedBuild(choice: 'save' | 'discard' | 'cancel'): void {
  const action = pendingBuildAction.value
  pendingBuildAction.value = null
  unsavedBuildDialogOpen.value = false
  if (!action || choice === 'cancel') return
  if (choice === 'discard') {
    performBuildAction(action)
    return
  }
  if (activeSavedBuild.value) {
    saveCurrentBuild()
    performBuildAction(action)
    return
  }
  pendingActionAfterSave.value = action
  openBuildNameDialog('save')
}

function requestDeleteSavedBuild(entry: SavedBuild): void {
  pendingDeleteBuildId.value = entry.id
  deleteBuildDialogOpen.value = true
}

function formatSavedBuildDate(value: string): string {
  const date = new Date(value)
  if (!Number.isFinite(date.getTime())) return 'Date inconnue'
  const time = new Intl.DateTimeFormat('fr-FR', { timeStyle: 'short' }).format(date)
  const day = new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium' }).format(date)
  return `${time} · ${day}`
}

function savedBuildClass(entry: SavedBuild) {
  return CHARACTER_CLASSES.find((entryClass) => entryClass.key === entry.state.classKey) || CHARACTER_CLASSES.find((entryClass) => entryClass.key === 'iop')!
}

function savedBuildSlotItem(entry: SavedBuild, slotKey: string): CatalogItem | null {
  const itemId = entry.state.slots[slotKey]
  return itemId && data.value ? data.value.items[String(itemId)] || null : null
}

function savedBuildPortraitPath(entry: SavedBuild): string {
  const characterClass = savedBuildClass(entry)
  const gender = entry.state.gender === 'female' ? 'female' : 'male'
  const orientation = CHARACTER_ORIENTATIONS.includes(entry.state.orientation as any)
    ? entry.state.orientation as number
    : DEFAULT_CHARACTER_ORIENTATION
  return characterRenderPath(characterClass.id, gender, orientation)
}

function savedBuildItems(entry: SavedBuild): CatalogItem[] {
  return BUILD_SLOTS.flatMap((slot) => {
    const item = savedBuildSlotItem(entry, slot.key)
    return item ? [item] : []
  })
}

function toggleTagForBuild(target: SavedBuild, tagId: BuildTagId): void {
  const selected = new Set(target.tags)
  if (selected.has(tagId)) {
    selected.delete(tagId)
  } else {
    selected.add(tagId)
  }

  const tags = BUILD_TAG_GROUPS.flatMap((group) => group.tags.map((tag) => tag.id)).filter((id) => selected.has(id))
  const updated = updateSavedBuildTags(target, tags, new Date().toISOString())
  buildWorkspace.value = {
    ...buildWorkspace.value,
    builds: buildWorkspace.value.builds.map((entry) => entry.id === updated.id ? updated : entry),
  }
  saveWorkspace()
}

function toggleActiveBuildTag(tagId: BuildTagId): void {
  const target = activeSavedBuild.value
  if (target) toggleTagForBuild(target, tagId)
}

function savedBuildTechnicalBadges(entry: SavedBuild): Array<{ id: string; label: string; tone: 'muted' | 'accent' | 'legendary'; iconFile?: string }> {
  const badges: Array<{ id: string; label: string; tone: 'muted' | 'accent' | 'legendary'; iconFile?: string }> = []
  const exoticKeys: ExoticBonus[] = ['actionPoints', 'movementPoints', 'range']
  const quickExos = exoticKeys.filter(key => entry.state.exoticBonuses?.[key]).map(key => characteristicLabel(key))
  const budget = savedBuildBudgetProfile(entry)
  badges.push(budget.exos
    ? { id: 'exos', label: quickExos.length ? (quickExos.length === 1 ? `Exo ${quickExos[0]}` : `Exos ${quickExos.join(' · ')}`) : 'Exo d’item', tone: 'accent', iconFile: 'budget-exos.png' }
    : { id: 'no-exo', label: 'Sans exo', tone: 'muted', iconFile: 'budget-no-exos.png' })

  badges.push(budget.premiumDofus
    ? { id: 'premium-dofus', label: 'Ocre ou Vulbis', tone: 'accent', iconFile: 'budget-dofus.png' }
    : { id: 'no-premium-dofus', label: 'Sans Ocre ni Vulbis', tone: 'muted', iconFile: 'budget-no-dofus.png' })

  badges.push(budget.legendary
    ? { id: 'legendary', label: 'Objet légendaire', tone: 'legendary', iconFile: 'budget-legendary.png' }
    : { id: 'no-legendary', label: 'Sans objet légendaire', tone: 'muted', iconFile: 'budget-no-legendary.png' })
  return badges
}

function savedBuildTags(entry: SavedBuild): Array<{ id: BuildTagId; label: string }> {
  const tagLabels = new Map([
    ...BUILD_TAG_GROUPS.flatMap((group) => group.tags),
    { id: 'multi' as BuildTagId, label: 'Multi' },
  ].map((tag) => [tag.id, tag.label]))
  return buildDisplayTags(entry.tags)
    .map((id) => ({ id, label: tagLabels.get(id) || id }))
}

function buildTagIconUrl(tagId: BuildTagId): string {
  return overviewIconUrl(BUILD_TAG_ICON_FILES[tagId] || '')
}

function buildTagMaterialIcon(tagId: BuildTagId): string {
  return BUILD_TAG_MATERIAL_ICONS[tagId] || ''
}

function buildBudgetIconUrl(iconFile: string): string {
  return iconFile ? `/build-budget-icons/${iconFile}?v=2` : ''
}

function revertToLastSave(): void {
  const saved = activeSavedBuild.value
  if (!saved) return
  clearBuildMenuOpen.value = false
  build.value = cloneBuildState(saved.state)
  resetTransientBuildUi()
  status.value = `Modifications annulées : « ${saved.name} » restauré`
}

function deleteSavedBuild(): void {
  const id = pendingDeleteBuildId.value
  const target = buildWorkspace.value.builds.find((entry) => entry.id === id)
  pendingDeleteBuildId.value = null
  deleteBuildDialogOpen.value = false
  if (!target) return
  buildWorkspace.value = {
    ...buildWorkspace.value,
    builds: buildWorkspace.value.builds.filter((entry) => entry.id !== target.id),
  }
  if (activeBuildId.value === target.id) {
    activeBuildId.value = null
    build.value = createEmptyBuildState()
    resetTransientBuildUi()
  }
  saveWorkspace()
  status.value = `« ${target.name} » supprimé`
}

function contextualMenuPosition(anchor: HTMLElement, width: number, height: number): ContextMenuPosition {
  const rect = anchor.getBoundingClientRect()
  return positionDcContextMenu(
    { left: rect.left, top: rect.top, width: rect.width, bottom: rect.bottom },
    { width, height },
    { width: window.innerWidth, height: window.innerHeight },
  )
}

function measuredContextualMenuPosition(anchor: HTMLElement, elementRef: ContextMenuElementRef, fallback: ContextMenuPosition): ContextMenuPosition {
  const element = elementRef instanceof HTMLElement ? elementRef : elementRef?.$el
  if (!element) return fallback
  const rect = element.getBoundingClientRect()
  return contextualMenuPosition(anchor, rect.width || fallback.width, rect.height || fallback.height)
}

function positionClearBuildMenu(): void {
  const anchor = clearBuildMenuAnchor.value
  if (!anchor) return

  clearBuildMenuPosition.value = contextualMenuPosition(anchor, 0, 0)
}

function closeAllocationQuickActions(): void {
  allocationQuickActionsOpen.value = false
  allocationQuickActionsAnchor.value = null
}

function positionAllocationQuickActions(): void {
  const anchor = allocationQuickActionsAnchor.value
  if (!anchor) return

  allocationQuickActionsPosition.value = contextualMenuPosition(anchor, 0, 0)
}

function toggleAllocationQuickActions(): void {
  if (allocationQuickActionsOpen.value) {
    closeAllocationQuickActions()
    return
  }

  // The adapter deliberately keeps Quasar's native event forwarding opaque.
  // This sole trigger has a stable, unique class: resolve its rendered shell
  // instead of relying on an implementation-specific event currentTarget.
  const anchor = document.querySelector<HTMLElement>('.allocation-quick-actions-trigger')
  if (!anchor) return
  allocationQuickActionsAnchor.value = anchor
  positionAllocationQuickActions()
  allocationQuickActionsOpen.value = true
  void nextTick(() => {
    if (allocationQuickActionsAnchor.value && allocationQuickActionsMenuElement.value) {
      allocationQuickActionsPosition.value = measuredContextualMenuPosition(allocationQuickActionsAnchor.value, allocationQuickActionsMenuElement.value, allocationQuickActionsPosition.value)
    }
  })
}

function toggleClearBuildMenu(event: Event): void {
  if (clearBuildMenuOpen.value) {
    clearBuildMenuOpen.value = false
    return
  }

  if (!(event.currentTarget instanceof HTMLElement)) return
  clearBuildMenuAnchor.value = event.currentTarget
  positionClearBuildMenu()
  clearBuildMenuOpen.value = true
  void nextTick(() => {
    if (clearBuildMenuAnchor.value && clearBuildMenuElement.value) {
      clearBuildMenuPosition.value = measuredContextualMenuPosition(clearBuildMenuAnchor.value, clearBuildMenuElement.value, clearBuildMenuPosition.value)
    }
  })
}

function closeSavedBuildMenu(): void {
  savedBuildMenuOpen.value = false
  savedBuildMenuAnchor.value = null
  savedBuildMenuBuildId.value = null
}

function positionSavedBuildMenu(): void {
  const anchor = savedBuildMenuAnchor.value
  if (!anchor) return

  savedBuildMenuPosition.value = contextualMenuPosition(anchor, 0, 0)
}

function toggleSavedBuildMenu(entry: SavedBuild, event: Event): void {
  if (savedBuildMenuOpen.value && savedBuildMenuBuildId.value === entry.id) {
    closeSavedBuildMenu()
    return
  }

  if (!(event.currentTarget instanceof HTMLElement)) return
  savedBuildMenuAnchor.value = event.currentTarget
  savedBuildMenuBuildId.value = entry.id
  positionSavedBuildMenu()
  savedBuildMenuOpen.value = true
  void nextTick(() => {
    if (savedBuildMenuAnchor.value && savedBuildMenuElement.value) {
      savedBuildMenuPosition.value = measuredContextualMenuPosition(savedBuildMenuAnchor.value, savedBuildMenuElement.value, savedBuildMenuPosition.value)
    }
  })
}

function closeContextualMenuOnEscape(event: KeyboardEvent): void {
  if (!activeSurfaceStack.ownsInteraction()) return
  if (event.key !== 'Escape') return
  if (appTooltipTarget.value) {
    appTooltipInteraction.dismissWithEscape(appTooltipTarget.value)
    hideAppTooltip(undefined, true)
  }
  if (allocationQuickActionsOpen.value) {
    closeAllocationQuickActions()
    return
  }
  if (clearBuildMenuOpen.value) {
    clearBuildMenuOpen.value = false
    return
  }
  if (savedBuildMenuOpen.value) closeSavedBuildMenu()
}

function setCharacterClass(classKey: string): void {
  build.value = { ...build.value, classKey }
}

function setCharacterGender(gender: string): void {
  if (gender !== 'male' && gender !== 'female') return
  build.value = { ...build.value, gender }
}

function rotateCharacter(step: -1 | 1): void {
  const currentIndex = CHARACTER_ORIENTATIONS.indexOf(activeCharacterOrientation.value as any)
  const nextIndex = (currentIndex + step + CHARACTER_ORIENTATIONS.length) % CHARACTER_ORIENTATIONS.length
  build.value = { ...build.value, orientation: CHARACTER_ORIENTATIONS[nextIndex] }
}

function classIconPath(symbol: string): string {
  return `/choice-icons/classes/${symbol}`
}

function openSpellSimulator(): void {
  spellSimulatorOpen.value = true
}

function classLogoPath(classId: number): string {
  return `/character-assets/logos/logo_transparent_${classId}.png`
}

const CHARACTER_PORTRAIT_ASSET_VERSION = 'orientations-light-qa-2026-07-16'

function characterRenderPath(classId: number, gender: 'male' | 'female', _orientation: number): string {
  const characterClass = CHARACTER_CLASSES.find((entry) => entry.id === classId)
  const classKey = characterClass?.key || 'feca'
  const sex = gender === 'female' ? 'f' : 'm'
  return `/character-assets/dofusroom-skins/${classKey}-${sex}.png?v=${CHARACTER_PORTRAIT_ASSET_VERSION}`
}

async function loadExperimentalCharacterMesh(): Promise<{ data: CharacterMeshData; image: HTMLImageElement }> {
  if (experimentalCharacterMesh && experimentalCharacterAtlas) {
    return { data: experimentalCharacterMesh, image: experimentalCharacterAtlas }
  }
  const data = await fetch('/character-renderer/iop-static.json').then((response) => {
    if (!response.ok) throw new Error(`Renderer data unavailable (${response.status})`)
    return response.json() as Promise<CharacterMeshData>
  })
  const image = new Image()
  image.src = `/character-renderer/${data.atlas}`
  await new Promise<void>((resolve, reject) => {
    image.onload = () => resolve()
    image.onerror = () => reject(new Error('Renderer atlas unavailable'))
  })
  experimentalCharacterMesh = data
  experimentalCharacterAtlas = image
  return { data, image }
}

function drawTexturedTriangle(
  context: CanvasRenderingContext2D,
  image: HTMLImageElement,
  source: Array<{ x: number; y: number }>,
  target: Array<{ x: number; y: number }>,
): void {
  const [s0, s1, s2] = source
  const [d0, d1, d2] = target
  const denom = s0.x * (s1.y - s2.y) + s1.x * (s2.y - s0.y) + s2.x * (s0.y - s1.y)
  if (Math.abs(denom) < 0.00001) return

  const a = (d0.x * (s1.y - s2.y) + d1.x * (s2.y - s0.y) + d2.x * (s0.y - s1.y)) / denom
  const b = (d0.y * (s1.y - s2.y) + d1.y * (s2.y - s0.y) + d2.y * (s0.y - s1.y)) / denom
  const c = (d0.x * (s2.x - s1.x) + d1.x * (s0.x - s2.x) + d2.x * (s1.x - s0.x)) / denom
  const d = (d0.y * (s2.x - s1.x) + d1.y * (s0.x - s2.x) + d2.y * (s1.x - s0.x)) / denom
  const e = (
    d0.x * (s1.x * s2.y - s2.x * s1.y)
    + d1.x * (s2.x * s0.y - s0.x * s2.y)
    + d2.x * (s0.x * s1.y - s1.x * s0.y)
  ) / denom
  const f = (
    d0.y * (s1.x * s2.y - s2.x * s1.y)
    + d1.y * (s2.x * s0.y - s0.x * s2.y)
    + d2.y * (s0.x * s1.y - s1.x * s0.y)
  ) / denom

  context.save()
  context.beginPath()
  context.moveTo(d0.x, d0.y)
  context.lineTo(d1.x, d1.y)
  context.lineTo(d2.x, d2.y)
  context.closePath()
  context.clip()
  context.transform(a, b, c, d, e, f)
  context.drawImage(image, 0, 0)
  context.restore()
}

function renderCharacterMesh(
  canvas: HTMLCanvasElement,
  data: CharacterMeshData,
  image: HTMLImageElement,
): void {
  const rect = canvas.getBoundingClientRect()
  const pixelRatio = window.devicePixelRatio || 1
  const width = Math.max(1, Math.round(rect.width * pixelRatio))
  const height = Math.max(1, Math.round(rect.height * pixelRatio))
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width
    canvas.height = height
  }
  const context = canvas.getContext('2d')
  if (!context) return
  context.setTransform(1, 0, 0, 1, 0, 0)
  context.clearRect(0, 0, width, height)
  context.imageSmoothingEnabled = true
  context.imageSmoothingQuality = 'high'

  const frameParts = (data.firstFrame?.length ? data.firstFrame : data.graphics.map((_, index) => ({
    node: index,
    flags: 0,
    depth: index,
    rawSymbol: index,
    transform: { a: 1, b: 0, c: 0, d: 1, tx: 0, ty: 0 },
  }))).map((record) => ({
    record,
    part: data.graphics[record.node],
  })).filter((entry): entry is { record: MeshFrameRecord; part: MeshPart } => Boolean(entry.part))

  const transformPoint = (vertex: MeshVertex, transform: MeshFrameRecord['transform']) => ({
    x: transform.a * vertex.pos.x + transform.c * vertex.pos.y + transform.tx,
    y: transform.b * vertex.pos.x + transform.d * vertex.pos.y + transform.ty,
  })

  const usedIndexes = new Set<number>()
  frameParts.forEach(({ part }) => {
    part.skinChunks.forEach((chunk) => {
      for (let i = chunk.startIndexIndex; i < chunk.startIndexIndex + chunk.indexCount; i += 1) {
        const index = chunk.startVertexIndex + data.triangles[i]
        if (Number.isFinite(index)) usedIndexes.add(index)
      }
    })
  })
  const usedVertices = [...usedIndexes].map((index) => data.vertices[index]).filter(Boolean)
  if (!usedVertices.length) return

  const transformedVertices = frameParts.flatMap(({ part, record }) => part.skinChunks.flatMap((chunk) => {
    const vertices: Array<{ x: number; y: number }> = []
    for (let i = chunk.startIndexIndex; i < chunk.startIndexIndex + chunk.indexCount; i += 1) {
      const index = chunk.startVertexIndex + data.triangles[i]
      const vertex = data.vertices[index]
      if (vertex) vertices.push(transformPoint(vertex, record.transform))
    }
    return vertices
  }))
  if (!transformedVertices.length) return

  const minX = Math.min(...transformedVertices.map((vertex) => vertex.x))
  const maxX = Math.max(...transformedVertices.map((vertex) => vertex.x))
  const minY = Math.min(...transformedVertices.map((vertex) => vertex.y))
  const maxY = Math.max(...transformedVertices.map((vertex) => vertex.y))
  const meshWidth = Math.max(1, maxX - minX)
  const meshHeight = Math.max(1, maxY - minY)
  const padding = 18 * pixelRatio
  const scale = Math.min((width - padding * 2) / meshWidth, (height - padding * 2) / meshHeight)
  const offsetX = (width - meshWidth * scale) / 2 - minX * scale
  const offsetY = (height - meshHeight * scale) / 2 - minY * scale

  frameParts.sort((a, b) => a.record.depth - b.record.depth).forEach(({ part, record }) => {
    part.skinChunks.forEach((chunk) => {
      for (let i = chunk.startIndexIndex; i < chunk.startIndexIndex + chunk.indexCount; i += 3) {
        const triangle = [
          chunk.startVertexIndex + data.triangles[i],
          chunk.startVertexIndex + data.triangles[i + 1],
          chunk.startVertexIndex + data.triangles[i + 2],
        ]
        if (triangle.some((index) => !Number.isFinite(index))) continue
        const vertices = triangle.map((index) => data.vertices[index])
        if (vertices.some((vertex) => !vertex)) continue
        drawTexturedTriangle(
          context,
          image,
          vertices.map((vertex) => ({
            x: vertex.uv.x * image.naturalWidth,
            y: (1 - vertex.uv.y) * image.naturalHeight,
          })),
          vertices.map((vertex) => ({
            x: transformPoint(vertex, record.transform).x * scale + offsetX,
            y: transformPoint(vertex, record.transform).y * scale + offsetY,
          })),
        )
      }
    })
  })
}

async function renderExperimentalCharacter(): Promise<void> {
  if (!useExperimentalCharacterRenderer.value || !characterCanvas.value) return
  try {
    const { data, image } = await loadExperimentalCharacterMesh()
    renderCharacterMesh(characterCanvas.value, data, image)
  } catch (error) {
    console.error('[BuildPlanner] experimental character renderer failed', error)
  }
}

function openDofusDb(itemId: number): void {
  window.open(`https://dofusdb.fr/fr/database/object/${itemId}`, '_blank', 'noopener,noreferrer')
}

function openSlotPicker(slotKey: string, event?: MouseEvent): void {
  hideSlotHoverPreview()
  replaceDestinationSlotKey.value = null
  searchFocusReturnMode.value = 'slot'
  searchFocusReturnSlotKey.value = slotKey
  searchFocusReturnTarget.value = event?.currentTarget instanceof HTMLElement ? event.currentTarget : null
  activeSlotKey.value = slotKey
  resetItemExoticDraft()
  forgemagieMode.value = false
  query.value = ''
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
  searchOpen.value = !slotItems.value[slotKey]
  if (searchOpen.value) {
    focusSearchField()
  }
}

function closeSlotPicker(): void {
  hideSlotHoverPreview()
  replaceDestinationSlotKey.value = null
  searchOpen.value = false
  activeSlotKey.value = null
  query.value = ''
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
}

function focusSearchReturnTarget(): void {
  if (activeSurfaceStack.hasBlockingSurface) return
  if (searchFocusReturnMode.value === 'slot') {
    const storedTarget = searchFocusReturnTarget.value
    const target = storedTarget?.isConnected && !storedTarget.matches(':disabled')
      ? storedTarget
      : searchFocusReturnSlotKey.value
        ? document.querySelector<HTMLElement>(`[data-search-slot-key="${CSS.escape(searchFocusReturnSlotKey.value)}"]`)
        : null
    if (target?.isConnected && !target.matches(':disabled')) {
      target.focus()
      return
    }
  }

  // The query field also opens Search on focus. Suppress only the focus event
  // caused by returning focus after an explicit close.
  suppressSearchOpenOnFocus = true
  searchField.value?.focus?.()
  void nextTick(() => { suppressSearchOpenOnFocus = false })
}

function closeSearch(): void {
  closeSlotPicker()
  void nextTick(focusSearchReturnTarget)
}

function openSearchFromField(target: HTMLElement | null): void {
  if (!searchOpen.value) {
    searchFocusReturnMode.value = 'field'
    searchFocusReturnTarget.value = target
    searchFocusReturnSlotKey.value = null
  }
  searchOpen.value = true
}

function handleSearchFieldFocus(event: FocusEvent): void {
  if (!suppressSearchOpenOnFocus) {
    openSearchFromField(event.target instanceof HTMLElement ? event.target : null)
  }
}

function handleSearchRowClick(event: MouseEvent): void {
  // Closing Search deliberately returns focus to its persistent field. A
  // subsequent click on that already-focused field emits no focus event.
  if (searchOpen.value || !(event.target instanceof Element)
    || event.target.closest('.q-field__focusable-action')) return
  const input = event.target.closest('.q-field')?.querySelector('input')
  if (input instanceof HTMLInputElement) openSearchFromField(input)
}

function showSlotHoverPreview(slotKey: string, event: MouseEvent): void {
  const item = slotItems.value[slotKey]
  if (!item) return
  showItemHoverPreview(item, event, slotKey, true)
}

function showItemHoverPreview(item: CatalogItem, event: Event, slotKey: string | null = null, centered = false, allowDuringConflicts = false): void {
  if (!allowDuringConflicts && (activeSlotKey.value || searchOpen.value)) return
  const anchor = event.currentTarget instanceof HTMLElement ? event.currentTarget : null
  if (!anchor) return

  if (slotHoverPreviewTimer) window.clearTimeout(slotHoverPreviewTimer)
  const rect = anchor.getBoundingClientRect()
  slotHoverPreviewTimer = window.setTimeout(() => {
    const gap = 8
    const left = centered ? window.innerWidth / 2 : rect.left + rect.width / 2
    const top = centered ? window.innerHeight / 2 : rect.bottom + gap
    slotHoverPreview.value = { slotKey, item, top, left, centered }
    if (!centered) {
      void nextTick(() => {
        const preview = document.querySelector<HTMLElement>('.slot-hover-preview')
        if (!preview || !slotHoverPreview.value) return
        const previewBounds = preview.getBoundingClientRect()
        const opensAbove = rect.bottom + gap + previewBounds.height > window.innerHeight - gap
        slotHoverPreview.value = {
          ...slotHoverPreview.value,
          left: Math.max(gap, Math.min(rect.left + rect.width / 2 - previewBounds.width / 2, window.innerWidth - previewBounds.width - gap)),
          top: Math.max(gap, Math.min(opensAbove ? rect.top - gap - previewBounds.height : rect.bottom + gap, window.innerHeight - previewBounds.height - gap)),
        }
      })
    }
    slotHoverPreviewTimer = undefined
  }, 180)
}

function hideSlotHoverPreview(): void {
  if (slotHoverPreviewTimer) window.clearTimeout(slotHoverPreviewTimer)
  slotHoverPreviewTimer = undefined
  slotHoverPreview.value = null
}

function focusSearchField(): void {
  void nextTick(() => searchField.value?.focus?.())
}

function handleSearchInput(value: string | number | null): void {
  query.value = value == null ? '' : String(value)
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
  searchOpen.value = true
}

function clearSearchInput(): void {
  query.value = ''
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
  searchOpen.value = true
  focusSearchField()
}

function cycleItemSearchTypeFilter(typeKey: string): void {
  if (activeSlot.value && !activeSlotCompatibleTypeKeys.value.has(typeKey)) return
  cycleSearchTypeFilter(typeKey, includedItemSearchTypes.value, excludedItemSearchTypes.value)
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
}

function characteristicFilterState(key: string): CharacteristicFilterState {
  if (itemSearchExcludedStatKeys.value.includes(key)) return { kind: 'excluded', value: null }
  const value = itemSearchStatMinimums.value[key]
  if (value === undefined) return { kind: 'neutral', value: null }
  const state: CharacteristicFilterState = { kind: 'numeric', value }
  return key === 'effect:795' ? state : normalizeCharacteristicFilterState(state)
}

function resetSearchLevelRange(): void {
  searchLevelRange.value = fullSearchLevelRange(characterLevel.value)
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
}

function wheelSearchLevelRange(bound: SearchLevelBound, event: WheelEvent): void {
  const step = acceleratedWheelStep(event)
  if (!step) return
  event.preventDefault()
  event.stopPropagation()
  searchLevelRange.value = stepSearchLevelRange(searchLevelRange.value, bound, step, characterLevel.value)
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
}

function resetSearchFilters(): void {
  itemSearchStatMinimums.value = {}
  itemSearchExcludedStatKeys.value = []
  includedItemSearchTypes.value.clear()
  excludedItemSearchTypes.value.clear()
  resetSearchLevelRange()
}

function applyCharacteristicFilterState(key: string, state: CharacteristicFilterState): void {
  if (key !== 'effect:795') state = normalizeCharacteristicFilterState(state)
  itemSearchExcludedStatKeys.value = itemSearchExcludedStatKeys.value.filter(entry => entry !== key)
  if (state.kind === 'numeric') {
    itemSearchStatMinimums.value = { ...itemSearchStatMinimums.value, [key]: state.value }
  } else {
    clearItemSearchStatMinimum(key)
    if (state.kind === 'excluded') itemSearchExcludedStatKeys.value.push(key)
  }
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
}

function clickCharacteristicField(key: string): void {
  applyCharacteristicFilterState(key, clickCharacteristicFilter(characteristicFilterState(key)))
}

function wheelCharacteristicField(key: string, event: WheelEvent): void {
  applyCharacteristicFilterState(key, wheelCharacteristicFilter(characteristicFilterState(key), acceleratedWheelStep(event), key !== 'effect:795'))
}

function clearItemSearchStatMinimum(key: string): void {
  itemSearchExcludedStatKeys.value = itemSearchExcludedStatKeys.value.filter(entry => entry !== key)
  const { [key]: _removed, ...remaining } = itemSearchStatMinimums.value
  itemSearchStatMinimums.value = remaining
  searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
}

function handleSearchBlur(): void {
  window.setTimeout(() => {
    if (activeSurfaceStack.hasBlockingSurface) return
    if (searchRow.value?.contains(document.activeElement)
      || searchWorkspace.value?.$el?.contains(document.activeElement)) return
    if (!searchOpen.value) query.value = ''
    else if (!activeSlot.value) {
      query.value = ''
      searchOpen.value = false
      searchVisibleLimit.value = GLOBAL_SEARCH_BATCH_SIZE
    }
  })
}

function loadMoreSearchResults(event: Event): void {
  const results = activeSlot.value ? slotPickerResults.value : searchResults.value
  if (searchVisibleLimit.value >= results.length) return
  const list = searchScrollArea.value?.viewportElement
  if (!list || event.target !== list) return
  const remainingDistance = list.scrollHeight - list.scrollTop - list.clientHeight
  if (remainingDistance > 180) return
  searchVisibleLimit.value = Math.min(
    results.length,
    searchVisibleLimit.value + GLOBAL_SEARCH_BATCH_SIZE,
  )
}

function handleAppShellClick(): void {
  if (!activeSurfaceStack.ownsInteraction()) return
  hideSlotHoverPreview()
  closeSlotPicker()

  clearBuildMenuOpen.value = false
  closeAllocationQuickActions()
  closeSavedBuildMenu()
  exoticCharacteristicPickerOpen.value = false
}

function openConditionIssues(event: MouseEvent): void {
  event.stopPropagation()
  conditionIssueDialogOpen.value = true
}

function updateScrollablePanelOverflow(): void {
  const characteristicContent = characteristicPanel.value
  const boardList = statBoardList.value
  const forgemagieViewport = globalForgemagieScrollArea.value?.viewportElement
  const forgemagieList = forgemagieViewport?.querySelector<HTMLElement>('.global-forgemagie-list')
  const forgemagieRow = forgemagieList?.querySelector<HTMLElement>('.global-forgemagie-row')
  characteristicPanelHasScroll.value = Boolean(characteristicContent && characteristicContent.scrollHeight > characteristicContent.clientHeight + 1)
  statBoardListHasScroll.value = Boolean(boardList && boardList.scrollHeight > boardList.clientHeight + 1)
  if (!forgemagieViewport || !forgemagieList || !forgemagieRow) {
    globalForgemagieColumnCapacity.value = 0
    return
  }

  const rowGap = Number.parseFloat(getComputedStyle(forgemagieList).rowGap) || 0
  const rowPitch = forgemagieRow.getBoundingClientRect().height + rowGap
  globalForgemagieColumnCapacity.value = rowPitch > 0
    ? Math.max(1, Math.floor((forgemagieViewport.clientHeight + rowGap) / rowPitch))
    : 0
}

function scheduleScrollablePanelOverflowUpdate(): void {
  if (panelOverflowFrame) window.cancelAnimationFrame(panelOverflowFrame)
  void nextTick(() => {
    panelOverflowFrame = window.requestAnimationFrame(() => {
      panelOverflowFrame = undefined
      updateScrollablePanelOverflow()
    })
  })
}

function toggleTheme(): void {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  localStorage.setItem('buildplanner-theme', theme.value)
}

async function minimizeTauriWindow(): Promise<void> {
  if (tauriAppWindow) await tauriAppWindow.minimize()
}

async function toggleTauriWindowMaximize(): Promise<void> {
  if (!tauriAppWindow) return
  await tauriAppWindow.toggleMaximize()
  tauriWindowMaximized.value = await tauriAppWindow.isMaximized()
  document.documentElement.dataset.tauriWindowMaximized = tauriWindowMaximized.value ? 'true' : 'false'
}

async function closeTauriWindow(): Promise<void> {
  if (tauriAppWindow) await tauriAppWindow.close()
}

function persistBuildState(): void {
  saveWorkspace()
}

watch(build, () => {
  if (saveStateTimer) window.clearTimeout(saveStateTimer)
  saveStateTimer = window.setTimeout(persistBuildState, 120)
  scheduleScrollablePanelOverflowUpdate()
}, { deep: true, flush: 'post' })

watch(availableItemExoticCharacteristics, (available) => {
  if (exoticCharacteristicDraft.value === null) return
  const draftId = Number(exoticCharacteristicDraft.value)
  if (!Number.isInteger(draftId)) return
  if (available.some((characteristic) => characteristic.id === draftId)) return
  resetItemExoticDraft()
})

watch(
  () => visibleImageIds().join(','),
  () => { void ensureVisibleCachedImageUrls() },
  { flush: 'post' },
)

watch(
  () => visibleIconFiles().join(','),
  () => { void ensureVisibleStatIconUrls() },
  { flush: 'post' },
)

watch(
  () => visibleEffectIconFiles().join(','),
  () => { void ensureVisibleEffectIconUrls() },
  { flush: 'post' },
)

watch(
  useExperimentalCharacterRenderer,
  async () => {
    await nextTick()
    await renderExperimentalCharacter()
  },
  { flush: 'post' },
)

function handleCharacterRendererResize(): void {
  snapCharacterLayoutToPixel()
  conditionIssueViewportWidth.value = window.innerWidth
  void renderExperimentalCharacter()
  scheduleScrollablePanelOverflowUpdate()

  if (allocationQuickActionsOpen.value) positionAllocationQuickActions()
  if (clearBuildMenuOpen.value) positionClearBuildMenu()
  if (savedBuildMenuOpen.value) positionSavedBuildMenu()
}

function snapCharacterLayoutToPixel(): void {
  const element = characterLayout.value
  if (!element) return
  const visibleCore = element.querySelector<HTMLElement>('.character-center')
  if (!visibleCore) return
  const baseCoreLeft = visibleCore.getBoundingClientRect().left - characterLayoutSnapX.value
  const nextSnap = Math.round(baseCoreLeft) - baseCoreLeft
  const normalizedSnap = Math.abs(nextSnap) < .001 ? 0 : nextSnap
  element.style.setProperty('--build-layout-snap-x', `${normalizedSnap}px`)
  characterLayoutSnapX.value = normalizedSnap
  window.dispatchEvent(new CustomEvent('buildplanner:liquid-layout-change'))
}

function normalizeAppliedBuildModifiers(value: unknown): AppliedBuildModifier[] {
  if (!Array.isArray(value)) return []
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== 'object') return []
    const candidate = entry as Partial<AppliedBuildModifier>
    const statKey = typeof candidate.statKey === 'string' ? candidate.statKey : ''
    const numericValue = Math.trunc(Number(candidate.value) || 0)
    const count = Math.max(0, Math.trunc(Number(candidate.count) || 0))
    if (!statKey || !numericValue || !count) return []
    return [{
      statKey,
      value: numericValue,
      count,
      label: typeof candidate.label === 'string' ? candidate.label : statKey,
      spellName: typeof candidate.spellName === 'string' ? candidate.spellName : 'Sort inconnu',
      className: typeof candidate.className === 'string' ? candidate.className : 'Classe inconnue',
    }]
  })
}

function setAppliedBuildModifiers(value: unknown): void {
  appliedBuildModifiers.value = normalizeAppliedBuildModifiers(value)
}

function handleAppliedBuffChange(event: Event): void {
  setAppliedBuildModifiers((event as CustomEvent<unknown>).detail)
}

function tooltipTarget(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null
  return target.closest<HTMLElement>('[title], [data-app-tooltip]')
}

function showAppTooltip(event: MouseEvent | FocusEvent): void {
  const target = tooltipTarget(event.target)
  if (!target) return
  if (event.type === 'focusin' && programmaticTooltipFocusTargets.delete(target)) return
  const owner = activeSurfaceStack.topBlocking
  if (owner && !activeSurfaceStack.ownsTarget(owner.id, target)) return
  const modality = event.type === 'focusin' ? 'focus' : 'pointer'
  if (!appTooltipInteraction.enterAnchor(target, modality)) return
  showTooltipForTarget(target)
}

function markSharedKeyboardModalityBeforeActiveSurfaceRouting(event: KeyboardEvent): void {
  if (!activeSurfaceStack.hasBlockingSurface) return
  if (event.key === 'Tab' || event.key.startsWith('Arrow') || event.key === 'Home' || event.key === 'End' || event.key === 'PageUp' || event.key === 'PageDown') {
    // The shared stack owns window-capture Tab routing and stops the event
    // before DcAction's shared document-capture modality listener can see it.
    // Forward the same modality signal before that routing; all focus visuals
    // still come exclusively from the shared primitive.
    document.documentElement.dataset.dcInputModality = 'keyboard'
  }
}

function handleAppTooltipPointerOut(event: PointerEvent): void {
  const target = tooltipTarget(event.target)
  if (!target) return
  const related = event.relatedTarget
  appTooltipInteraction.leaveAnchor(target, 'pointer', related instanceof Node && target.contains(related))
}

function handleAppTooltipFocusOut(event: FocusEvent): void {
  const target = tooltipTarget(event.target)
  if (!target) return
  const related = event.relatedTarget
  appTooltipInteraction.leaveAnchor(target, 'focus', related instanceof Node && target.contains(related))
}

function handleAppTooltipPointerEnter(): void {
  appTooltipInteraction.enterSurface(appTooltipTarget.value)
}

function handleAppTooltipPointerLeave(): void {
  appTooltipInteraction.leaveSurface(appTooltipTarget.value)
}

function showTooltipForTarget(target: HTMLElement): void {
  const legacyText = target.dataset.appTooltip || target.getAttribute('title') || ''
  const isEligible = usesSimpleTooltipGeometry(target, legacyText)
  // Only migrated sources refresh a native title rewritten by Vue after its
  // initial interception. Non-migrated sources keep their historical behavior.
  const nativeTitle = target.getAttribute('title')
  const text = isEligible && nativeTitle !== null ? nativeTitle : legacyText
  if (!text.trim()) {
    if (appTooltip.value?.canonical && appTooltipTarget.value === target) hideAppTooltip()
    return
  }
  // Title would otherwise also summon the native browser bubble after its
  // delay. Keep its value as data and use our shared Dofus-styled surface.
  if (target.dataset.appTooltip !== text) target.dataset.appTooltip = text
  if (target.hasAttribute('title')) target.removeAttribute('title')
  if (appTooltipTarget.value === target && appTooltip.value?.text === text
    && (!appTooltip.value.canonical || appTooltip.value.iconUrl === (target.dataset.appTooltipIcon || ''))) {
    simpleTooltipGeometry?.refresh()
    return
  }
  simpleTooltipGeometry?.destroy()
  simpleTooltipGeometry = undefined
  if (usesSimpleTooltipGeometry(target, text)) {
    appTooltipTarget.value = target
    const tooltipState = { text, iconUrl: target.dataset.appTooltipIcon || '', x: 0, y: 0, canonical: true }
    appTooltip.value = tooltipState
    void nextTick(() => {
      if (appTooltipTarget.value !== target || appTooltip.value?.text !== text || !appTooltip.value.canonical) return
      const tooltip = document.querySelector<HTMLElement>('.app-global-tooltip')
      if (!tooltip) return
      simpleTooltipGeometry?.destroy()
      simpleTooltipGeometry = startSimpleTooltipGeometry(tooltip, target, {
        contentChanged: () => showTooltipForTarget(target),
        unavailable: () => hideAppTooltip(),
      })
    })
    return
  }
  // Non-migrated simple sources and every rich branch retain their placement.
  const bounds = target.getBoundingClientRect()
  const gap = 8
  appTooltipTarget.value = target
  appTooltip.value = {
    text,
    iconUrl: target.dataset.appTooltipIcon || '',
    x: bounds.left + bounds.width / 2,
    y: bounds.bottom + gap,
  }
  void nextTick(() => {
    const tooltip = document.querySelector<HTMLElement>('.app-global-tooltip')
    if (!tooltip || !appTooltip.value || appTooltip.value.canonical) return
    const tooltipBounds = tooltip.getBoundingClientRect()
    const opensAbove = bounds.bottom + gap + tooltipBounds.height > window.innerHeight - gap
    appTooltip.value = {
      ...appTooltip.value,
      x: Math.max(gap, Math.min(bounds.left + bounds.width / 2 - tooltipBounds.width / 2, window.innerWidth - tooltipBounds.width - gap)),
      y: Math.max(gap, Math.min(opensAbove ? bounds.top - gap - tooltipBounds.height : bounds.bottom + gap, window.innerHeight - tooltipBounds.height - gap)),
    }
  })
}

function hideAppTooltip(event?: MouseEvent | FocusEvent, preserveEscapeSuppression = false): void {
  const target = tooltipTarget(event?.target || null)
  const related = event?.relatedTarget
  if (target && related instanceof Node && target.contains(related)) return
  if (!preserveEscapeSuppression) appTooltipInteraction.reset()
  simpleTooltipGeometry?.destroy()
  simpleTooltipGeometry = undefined
  appTooltipTarget.value = null
  appTooltip.value = null
}

// This capture listener precedes the lazy shared stack listeners. A passive
// tooltip consumes its own Escape without becoming an active/modal surface.
function dismissPassiveTooltipOnEscape(event: KeyboardEvent): void {
  if (event.key !== 'Escape') return
  // Search's passive help has its existing Escape priority. Other migrated
  // dialogs keep Escape equivalent to their semantic close/cancel action.
  if (!passiveTooltipEscapeHeld && activeSurfaceStack.topBlocking?.id !== 'search') return
  if (!passiveTooltipEscapeHeld && (!appTooltipTarget.value
    || (activeSurfaceStack.topBlocking && !activeSurfaceStack.ownsTarget(activeSurfaceStack.topBlocking.id, appTooltipTarget.value)))) return
  event.preventDefault()
  event.stopImmediatePropagation()
  if (passiveTooltipEscapeHeld) return
  passiveTooltipEscapeHeld = true
  if (appTooltipTarget.value) appTooltipInteraction.dismissWithEscape(appTooltipTarget.value)
  hideAppTooltip(undefined, true)
}

function releasePassiveTooltipEscape(event: KeyboardEvent): void {
  if (event.key !== 'Escape' || !passiveTooltipEscapeHeld) return
  event.preventDefault()
  event.stopImmediatePropagation()
  passiveTooltipEscapeHeld = false
}

function searchReturnElement(): HTMLElement | null {
  if (searchFocusReturnMode.value === 'slot') {
    // A slot's temporary details action may disappear when Search opens.
    const slotKey = searchFocusReturnSlotKey.value
    const slot = slotKey ? document.querySelector<HTMLElement>(`[data-search-slot-key="${CSS.escape(slotKey)}"]`) : null
    return searchFocusReturnTarget.value?.isConnected ? searchFocusReturnTarget.value : slot
  }
  return searchRow.value?.querySelector<HTMLElement>('input') || null
}

function guardSurfaceBackdrop(id: MigratedSurfaceId, event: MouseEvent, close: () => void): void {
  if (activeSurfaceStack.guardPointer(id, event)) close()
}

watch([
  () => searchOpen.value ? searchWorkspace.value?.$el as HTMLElement | undefined : null,
  () => activeItemSetId.value ? activeItemSetDialogCard.value : null,
  () => pendingEquipmentReplacement.value ? equipmentReplacementDialogCard.value : null,
  () => pendingItemSetAddition.value ? itemSetConflictDialogCard.value : null,
], ([searchRoot, setRoot, replaceRoot, conflictsRoot]) => {
  const bindings: Array<{ id: MigratedSurfaceId; root: HTMLElement | null | undefined; options: Omit<DcActiveSurfaceOptions, 'id' | 'mode' | 'root'> }> = [
    { id: 'search', root: searchRoot, options: {
      opener: searchReturnElement(), initialFocus: () => {
        const input = searchRow.value?.querySelector<HTMLElement>('input') || null
        // The child header teleports the query after this root mounts. Hold
        // focus on the root, not an unrelated type, until its canonical focus.
        return input && searchRoot?.contains(input) ? input : searchRoot || null
      },
      fallbackFocus: () => searchRow.value?.querySelector<HTMLElement>('input') || null,
      closeOnEscape: true, closeOnOutsidePointer: true, onRequestClose: closeSearch,
    } },
    { id: 'panoplie', root: setRoot, options: {
      opener: itemSetFlowOpener.value,
      ownedRoots: [() => activeItemSetDialogCard.value?.closest<HTMLElement>('.item-set-dialog') || null],
      initialFocus: () => {
        const target = activeItemSetDialogCard.value?.querySelector<HTMLElement>('[aria-label="Fermer la panoplie"]') || null
        if (target) programmaticTooltipFocusTargets.add(target)
        return target
      },
      closeOnEscape: true, closeOnOutsidePointer: true, onRequestClose: closeItemSet,
    } },
    { id: 'replace', root: replaceRoot, options: {
      opener: equipmentReplacementDialogOpener.value,
      ownedRoots: [() => equipmentReplacementDialogCard.value?.closest<HTMLElement>('.equipment-replacement-dialog') || null],
      initialFocus: () => equipmentReplacementDialogCard.value?.querySelector<HTMLElement>('.equipment-replacement-destination .search-rich-card__equip:not(:disabled)') || null,
      closeOnEscape: true, closeOnOutsidePointer: true, onRequestClose: cancelEquipmentReplacement,
    } },
    { id: 'conflicts', root: conflictsRoot, options: {
      opener: activeItemSetDialogCard.value?.querySelector<HTMLElement>('[aria-label="Fermer la panoplie"]') || itemSetFlowOpener.value,
      initialFocus: () => initialItemSetConflictFocus(),
      ownedRoots: [() => itemSetConflictDialogCard.value?.closest<HTMLElement>('.item-set-conflict-dialog') || null],
      closeOnEscape: true, closeOnOutsidePointer: true, onRequestClose: () => cancelItemSetConflictResolution(),
    } },
  ]
  const wasBlocking = activeSurfaceStack.hasBlockingSurface
  // A transfer removes its real source before registering its destination.
  // Suppress only the query's open-on-focus during shared focus restoration.
  suppressSearchOpenOnFocus = true
  for (const { id, root } of bindings) {
    if (root?.isConnected || !activeSurfaceRegistrations[id]) continue
    activeSurfaceRegistrations[id]!.dispose()
    delete activeSurfaceRegistrations[id]
  }
  for (const { id, root, options } of bindings) {
    if (!root?.isConnected) continue
    if (activeSurfaceRegistrations[id]) {
      const { opener: _capturedOpener, ...policies } = options
      activeSurfaceRegistrations[id]!.update({ root, ...policies })
    }
    else {
      hideAppTooltip()
      activeSurfaceRegistrations[id] = activeSurfaceStack.register({ id, root, mode: 'blocking', ...options })
    }
  }
  // Applying an item can unmount its Search opener. The app supplies the real
  // field/slot context when no remaining shared surface can restore it.
  if (wasBlocking && !activeSurfaceStack.hasBlockingSurface && document.activeElement === document.body) focusSearchReturnTarget()
  void nextTick(() => { suppressSearchOpenOnFocus = false })
}, { flush: 'post' })

onMounted(async () => {
  window.addEventListener('keydown', markSharedKeyboardModalityBeforeActiveSurfaceRouting, true)
  window.addEventListener('keydown', dismissPassiveTooltipOnEscape, true)
  window.addEventListener('keyup', releasePassiveTooltipEscape, true)
  window.addEventListener('resize', scheduleActiveItemSetPieceLayout, { passive: true })
  window.addEventListener('resize', scheduleActiveItemSetBonusTrackMeasurement, { passive: true })
  window.addEventListener('resize', scheduleActiveItemSetBonusLayout, { passive: true })
  window.addEventListener('resize', scheduleActiveItemSetVerticalLayout, { passive: true })
  window.addEventListener('resize', scheduleConflictLayout, { passive: true })
  window.addEventListener('resize', scheduleEquipmentReplacementLayout, { passive: true })
  document.fonts.addEventListener('loadingdone', scheduleEquipmentReplacementLayout)
  void document.fonts?.ready.then(scheduleActiveItemSetPieceLayout)
  activeItemSetBonusTrackResizeObserver = new ResizeObserver(scheduleActiveItemSetBonusTrackMeasurement)
  document.fonts.addEventListener('loadingdone', scheduleActiveItemSetBonusTrackMeasurement)
  document.fonts.addEventListener('loadingerror', scheduleActiveItemSetBonusTrackMeasurement)
  document.fonts.addEventListener('loadingdone', scheduleActiveItemSetBonusLayout)
  setBonusResizeObserver = new ResizeObserver(scheduleSetBonusMeasurement)
  observeSetBonusCards()
  await enableTauriWindowShell()
  window.addEventListener('resize', handleCharacterRendererResize)
  window.addEventListener('buildplanner:applied-buffs-change', handleAppliedBuffChange)
  document.addEventListener('pointerover', showAppTooltip, true)
  document.addEventListener('pointermove', showAppTooltip, true)
  document.addEventListener('pointerdown', hideAppTooltip, true)
  document.addEventListener('pointerout', handleAppTooltipPointerOut, true)
  document.addEventListener('focusin', showAppTooltip, true)
  document.addEventListener('focusout', handleAppTooltipFocusOut, true)
  document.addEventListener('keydown', closeContextualMenuOnEscape)
  void document.fonts?.ready.then(() => { conditionIssueMeasurementRevision.value += 1 })

  theme.value = localStorage.getItem('buildplanner-theme') === 'light' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value

  // Hydrate the durable workspace before any catalogue/network await can give
  // HMR or beforeunload a chance to persist the initial empty refs.
  try {
    const legacyDraft = normalizeBuildState(await loadPlannerState().catch(() => null))
    const loadedWorkspace = await loadBuildLibraryWorkspace()
    buildWorkspace.value = createBuildLibraryWorkspace(legacyDraft)
    if (loadedWorkspace) {
      const normalizedWorkspace = normalizeBuildLibraryWorkspace(loadedWorkspace, legacyDraft)
      buildWorkspace.value = normalizedWorkspace
      activeBuildId.value = normalizedWorkspace.activeBuildId
      build.value = cloneBuildState(normalizedWorkspace.draft)
    } else {
      build.value = legacyDraft
    }
    buildWorkspaceHydrated = true
    // Initial range follows the hydrated build, not the temporary empty draft.
    resetSearchLevelRange()
    window.addEventListener('beforeunload', persistBuildState)
  } catch (error) {
    status.value = `Bibliothèque locale illisible : ${String(error)}`
    Notify.create({ type: 'negative', message: 'La bibliothèque locale est illisible et a été conservée sans être écrasée.' })
  }

  try {
    const loadedFromSharedSync = !bonusSurfaceComparisonEnabled && !isSmokeMode() && await waitForStartupSharedSync()
    if (!loadedFromSharedSync || !data.value) await reloadLocalData()
    setAppliedBuildModifiers(await loadSharedJson<AppliedBuildModifier[]>('spell-applied-build-modifiers').catch(() => []))
    await Promise.all([ensureVisibleCachedImageUrls(), ensureVisibleStatIconUrls(), ensureVisibleEffectIconUrls()])
    status.value = catalogLoadedStatus()
  } catch (error) {
    status.value = `Chargement impossible : ${String(error)}`
  } finally {
    loading.value = false
  }
  if (!bonusSurfaceComparisonEnabled) {
    if (!isSmokeMode()) await synchronizeCatalogIfNeeded()
    await checkAppUpdate()
  }
  await nextTick()
  snapCharacterLayoutToPixel()
  scheduleScrollablePanelOverflowUpdate()
  await renderExperimentalCharacter()
})

onBeforeUnmount(() => {
  activeSurfaceStack.dispose()
  equipmentReplacementLayoutRevision++
  cancelAnimationFrame(equipmentReplacementLayoutFrame)
  equipmentReplacementContentObserver?.disconnect()
  equipmentReplacementContentSizes.clear()
  window.removeEventListener('resize', scheduleEquipmentReplacementLayout)
  document.fonts.removeEventListener('loadingdone', scheduleEquipmentReplacementLayout)
  window.removeEventListener('keydown', markSharedKeyboardModalityBeforeActiveSurfaceRouting, true)
  window.removeEventListener('resize', scheduleActiveItemSetPieceLayout)
  window.removeEventListener('resize', scheduleActiveItemSetBonusTrackMeasurement)
  window.removeEventListener('resize', scheduleActiveItemSetBonusLayout)
  window.removeEventListener('resize', scheduleActiveItemSetVerticalLayout)
  window.removeEventListener('resize', scheduleConflictLayout)
  if (conflictLayoutFrame) cancelAnimationFrame(conflictLayoutFrame)
  if (activeItemSetPieceLayoutFrame) cancelAnimationFrame(activeItemSetPieceLayoutFrame)
  if (activeItemSetVerticalLayoutFrame) cancelAnimationFrame(activeItemSetVerticalLayoutFrame)
  if (activeItemSetBonusTrackFrame) cancelAnimationFrame(activeItemSetBonusTrackFrame)
  if (activeItemSetBonusLayoutFrame) cancelAnimationFrame(activeItemSetBonusLayoutFrame)
  activeItemSetBonusTrackResizeObserver?.disconnect()
  document.fonts.removeEventListener('loadingdone', scheduleActiveItemSetBonusTrackMeasurement)
  document.fonts.removeEventListener('loadingerror', scheduleActiveItemSetBonusTrackMeasurement)
  document.fonts.removeEventListener('loadingdone', scheduleActiveItemSetBonusLayout)
  window.removeEventListener('keydown', dismissPassiveTooltipOnEscape, true)
  window.removeEventListener('keyup', releasePassiveTooltipEscape, true)
  hideAppTooltip()
  setBonusResizeObserver?.disconnect()
  if (setBonusMeasurementFrame) cancelAnimationFrame(setBonusMeasurementFrame)
  removeTauriWindowShellListeners.forEach((remove) => remove())
  removeTauriWindowShellListeners = []
  tauriAppWindow = undefined
  delete document.documentElement.dataset.tauriWindowShell
  delete document.documentElement.dataset.tauriWindowMaximized
  window.removeEventListener('beforeunload', persistBuildState)
  window.removeEventListener('resize', handleCharacterRendererResize)
  window.removeEventListener('buildplanner:applied-buffs-change', handleAppliedBuffChange)
  document.removeEventListener('pointerover', showAppTooltip, true)
  document.removeEventListener('pointermove', showAppTooltip, true)
  document.removeEventListener('pointerdown', hideAppTooltip, true)
  document.removeEventListener('pointerout', handleAppTooltipPointerOut, true)
  document.removeEventListener('focusin', showAppTooltip, true)
  document.removeEventListener('focusout', handleAppTooltipFocusOut, true)
  document.removeEventListener('keydown', closeContextualMenuOnEscape)
  cachedImageUrls.value.forEach((url) => URL.revokeObjectURL(url))
  cachedStatIconUrls.value.forEach((url) => URL.revokeObjectURL(url))
  cachedEffectIconUrls.value.forEach((url) => URL.revokeObjectURL(url))
  if (saveStateTimer) window.clearTimeout(saveStateTimer)
  if (syncHideTimer) window.clearTimeout(syncHideTimer)
  if (panelOverflowFrame) window.cancelAnimationFrame(panelOverflowFrame)

  if (slotHoverPreviewTimer) window.clearTimeout(slotHoverPreviewTimer)

})
</script>

<template>
  <div class="app-shell" @mousedown="handleTauriWindowPointerDown" :style="buildGeometryStyle" @click="handleAppShellClick">
    <LiquidGlassLayer />
    <div class="frameless-mini-chrome dc-geometry-context" :style="uiGeometryStyle" role="group" aria-label="Barre des commandes d’application">
      <button
        class="frameless-mini-chrome__button frameless-mini-chrome__button--theme"
        type="button"
        data-frameless-chrome-control="theme"
        :aria-label="theme === 'dark' ? 'Passer en mode clair' : 'Passer en mode sombre'"
        @mousedown.prevent
        @click.stop="toggleTheme"
      ><span class="frameless-mini-chrome__bar" aria-hidden="true"></span></button>
      <div v-if="tauriWindowShellReady" class="frameless-mini-chrome__window-controls" role="group" aria-label="Commandes de fenêtre">
        <button
          class="frameless-mini-chrome__button frameless-mini-chrome__button--minimize"
          type="button"
          data-frameless-chrome-control="minimize"
          aria-label="Réduire la fenêtre"
          @mousedown.prevent
          @click.stop="minimizeTauriWindow"
        ><span class="frameless-mini-chrome__bar" aria-hidden="true"></span></button>
        <button
          class="frameless-mini-chrome__button frameless-mini-chrome__button--maximize"
          type="button"
          data-frameless-chrome-control="maximize"
          :aria-label="tauriWindowMaximized ? 'Restaurer la fenêtre' : 'Agrandir la fenêtre'"
          @mousedown.prevent
          @click.stop="toggleTauriWindowMaximize"
        ><span class="frameless-mini-chrome__bar" aria-hidden="true"></span></button>
        <button
          class="frameless-mini-chrome__button frameless-mini-chrome__button--close"
          type="button"
          data-frameless-chrome-control="close"
          aria-label="Fermer la fenêtre"
          @mousedown.prevent
          @click.stop="closeTauriWindow"
        ><span class="frameless-mini-chrome__bar" aria-hidden="true"></span></button>
      </div>
    </div>
    <div v-if="loading" class="app-loading-overlay" role="status" aria-live="polite">
      <div class="app-loading-card glass-surface">
        <q-icon class="app-loading-spinner" name="progress_activity" />
        <strong>Chargement du catalogue</strong>
        <span>{{ status }}</span>
      </div>
    </div>
    <main class="build-workspace" :class="{ 'search-active': searchOpen }">
      <aside class="stats-panel build-left-panel glass-surface dc-geometry-context" :style="uiGeometryStyle" data-liquid-panel :inert="searchOpen">
        <div ref="characteristicPanel" class="characteristic-panel-content" :class="{ 'has-scroll': characteristicPanelHasScroll }">
          <DcFrostPanel class="overview-stats-card overview-stats-top dc-dense-stat-readout dc-dense-stat-readout__grid">
            <div v-for="(column, columnIndex) in overviewTopColumns" :key="columnIndex" class="overview-stats-column dc-dense-stat-readout__column">
              <article v-for="stat in column" :key="stat.key" class="overview-stat-row dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" :data-dense-stat-state="resolveDcDenseStatState({ value: stat.value, buffModified: overviewStatHasBuff(stat), maximum: stat.maximum })" :title="overviewStatTitle(stat)" :data-app-tooltip-icon="overviewIconUrl(stat.iconFile)">
                <span class="dc-dense-stat-line__icon">
                  <img v-if="overviewIconUrl(stat.iconFile)" :src="overviewIconUrl(stat.iconFile)" alt="">
                  <q-icon v-else-if="stat.materialIcon" class="overview-level-icon" :name="stat.materialIcon" />
                  <span v-else class="stat-dot"></span>
                </span>
                <strong class="dc-dense-data-value dc-dense-stat-line__value">{{ formatEffectNumber(stat.value) }}</strong>
                <span class="dc-dense-data-label dc-dense-stat-line__label">{{ stat.label }}</span>
              </article>
            </div>
          </DcFrostPanel>
          <section class="quick-exotic-panel" aria-label="Exos rapides">
            <DcColoredFrost
              v-for="bonus in quickExoticBonuses"
              :key="bonus.key"
              as="button"
              class="quick-exotic-toggle"
              radius="compact"
              :profile="quickExoticAccentProfile(bonus.key)"
              :accent-level="bonus.active ? 'asserted' : undefined"
              type="button"
              :aria-pressed="bonus.active"
              :aria-label="`${bonus.active ? 'Retirer' : 'Ajouter'} l'exo ${bonus.label}`"
              :data-app-tooltip="`${bonus.active ? 'Retirer' : 'Ajouter'} l'exo ${bonus.label}`"
              @click="toggleQuickExoticBonus(bonus.key)"
            >
              <img v-if="overviewIconUrl(bonus.iconFile)" :src="overviewIconUrl(bonus.iconFile)" alt="">
              <q-icon v-else :name="bonus.key === 'actionPoints' ? 'star' : bonus.key === 'movementPoints' ? 'diamond' : 'visibility'" />
              <span>{{ bonus.label }}</span>
            </DcColoredFrost>
          </section>
          <DcFrostPanel class="characteristic-allocation">
          <div class="allocation-column-heading dc-dense-data-heading" aria-hidden="true">
            <span class="allocation-primary-heading"><span>Total</span></span>
            <span class="allocation-power-heading">
              <b>+</b>
              <img v-if="overviewIconUrl(STAT_ICON_FILES.damagePercent)" :src="overviewIconUrl(STAT_ICON_FILES.damagePercent)" alt="">
              <q-icon v-else name="bolt" />
            </span>
            <span class="allocation-input-headings">
              <span>Base</span>
              <span>Parcho</span>
            </span>
          </div>
          <article v-for="row in characteristicAllocationRows" :key="row.key" class="allocation-row" :title="characteristicTooltipTitle(row.key)" :data-app-tooltip-icon="allocationIconUrl(row)">
            <span class="allocation-primary-triplet dc-dense-stat-line" data-dense-stat-line-icon-track="roomy" data-dense-stat-line-value-capacity="capacity-5">
              <span class="dc-dense-stat-line__icon">
                <img v-if="allocationIconUrl(row)" :src="allocationIconUrl(row)" alt="">
                <span v-else class="stat-dot"></span>
              </span>
              <strong class="dc-dense-data-value dc-dense-stat-line__value" :data-allocation-value-state="row.totalState">{{ formatEffectNumber(row.total) }}</strong>
              <span class="allocation-label dc-dense-data-label dc-dense-stat-line__label">{{ row.label }}</span>
            </span>
            <strong v-if="row.equipmentWithPower !== null && row.equipmentWithPower !== 0" class="allocation-equipment-total dc-dense-data-value" :data-allocation-value-state="row.equipmentWithPowerState">{{ formatEffectNumber(row.equipmentWithPower) }}</strong>
            <span v-else class="allocation-equipment-total"></span>
            <span class="allocation-edit-fields">
              <DcField
                class="allocation-input"
                variant="number-dense"
                type="number"
                min="0"
                :model-value="numericDraftValue(allocationDraftKey(row.key), row.allocation)"
                :title="`Base ${row.label}`"
                @focus="beginNumericEdit(allocationDraftKey(row.key), row.allocation)"
                @update:model-value="updateCharacteristicAllocationDraft(row.key, $event)"
                @blur="commitCharacteristicAllocationEdit(row.key)"
                @keydown.enter.prevent="commitNumericEditFromKeyboard"
                @wheel.prevent.stop="adjustCharacteristicAllocationWithWheel(row.key, row.allocation, $event)"
                @click.stop
              />
              <DcField
                class="allocation-input"
                variant="number-dense"
                type="number"
                min="0"
                max="100"
                :model-value="numericDraftValue(scrollDraftKey(row.key), row.scroll)"
                :title="`Parchemins ${row.label}`"
                @focus="beginNumericEdit(scrollDraftKey(row.key), row.scroll)"
                @update:model-value="updateCharacteristicScrollDraft(row.key, $event)"
                @blur="commitCharacteristicScrollEdit(row.key)"
                @keydown.enter.prevent="commitNumericEditFromKeyboard"
                @wheel.prevent.stop="adjustCharacteristicScrollWithWheel(row.key, row.scroll, $event)"
                @click.stop
              />
            </span>
          </article>
          <section class="allocation-budget-bottom">
            <span class="allocation-budget-label dc-dense-data-footer-label">Points à répartir</span>
            <span class="allocation-footer-controls">
              <strong class="dc-dense-data-budget" :data-allocation-value-state="characteristicBudgetState">{{ formatEffectNumber(characteristicPointsRemaining) }} / {{ formatQuantity(characteristicPointBudget) }}</strong>
              <DcQuasarActionAdapter
                class="allocation-quick-actions-trigger"
                density="dense"
                dense
                flat
                icon="more_horiz"
                aria-label="Actions rapides des parchemins"
                tooltip="Actions rapides des parchemins"
                @click.stop="toggleAllocationQuickActions"
              />
            </span>
          </section>
          </DcFrostPanel>
          <DcFrostPanel class="overview-stats-card overview-stats-bottom dc-dense-stat-readout dc-dense-stat-readout__grid">
            <div v-for="(column, columnIndex) in overviewBottomColumns" :key="columnIndex" class="overview-stats-column dc-dense-stat-readout__column">
              <article v-for="stat in column" :key="stat.key" class="overview-stat-row dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" :data-dense-stat-state="resolveDcDenseStatState({ value: stat.value, buffModified: overviewStatHasBuff(stat), maximum: stat.maximum })" :title="overviewStatTitle(stat)" :data-app-tooltip-icon="overviewIconUrl(stat.iconFile)">
                <span class="dc-dense-stat-line__icon">
                  <img v-if="overviewIconUrl(stat.iconFile)" :src="overviewIconUrl(stat.iconFile)" alt="">
                  <q-icon v-else-if="stat.materialIcon" class="overview-level-icon" :name="stat.materialIcon" />
                  <span v-else class="stat-dot"></span>
                </span>
                <strong class="dc-dense-data-value dc-dense-stat-line__value">{{ formatEffectNumber(stat.value) }}</strong>
                <span class="dc-dense-data-label dc-dense-stat-line__label">{{ stat.label }}</span>
              </article>
            </div>
          </DcFrostPanel>
          <DcFrostPanel class="active-build-tags-panel">
            <header v-if="!activeSavedBuild">
              <small>Sauvegarde le build pour ajouter des tags</small>
            </header>
            <div v-else class="active-build-tag-groups">
              <section v-for="group in BUILD_TAG_GROUPS" :key="group.id" class="active-build-tag-group" :class="`active-build-tag-group-${group.id}`">
                <div>
                  <DcCompactControl
                    v-for="tag in group.tags"
                    :key="tag.id"
                    type="button"
                    class="build-tag-control dc-active-build-tag-control"
                    :class="{ 'text-tag': !buildTagIconUrl(tag.id) && !buildTagMaterialIcon(tag.id) }"
                    :aria-label="tag.label"
                    :aria-pressed="activeSavedBuild.tags.includes(tag.id)"
                    :data-app-tooltip="tag.label"
                    @click="toggleActiveBuildTag(tag.id)"
                  >
                    <img v-if="buildTagIconUrl(tag.id)" :src="buildTagIconUrl(tag.id)" alt="">
                    <q-icon v-else-if="buildTagMaterialIcon(tag.id)" :name="buildTagMaterialIcon(tag.id)" class="build-tag-material-glyph" />
                    <span v-else>{{ tag.label }}</span>
                  </DcCompactControl>
                </div>
              </section>
            </div>
          </DcFrostPanel>
        </div>
      </aside>

      <section class="build-panel glass-surface" data-liquid-panel :inert="searchOpen" :class="{ 'clear-menu-open': clearBuildMenuOpen }">
        <Teleport :to="searchHeaderHost || 'body'" :disabled="!searchOpen || !searchHeaderHost">
        <section
          ref="searchRow"
          class="build-search-row dc-geometry-context" :style="uiGeometryStyle"
          @click.stop="handleSearchRowClick"
        >
          <DcQuasarFieldAdapter
            ref="searchField"
            v-model="query"
            variant="search"
            dense
            standout
            clearable
            :placeholder="activeSlot ? `Chercher pour ${slotSearchLabel(activeSlot)}...` : 'Rechercher un équipement...'"
            @focus="handleSearchFieldFocus"
            @blur="handleSearchBlur"
            @clear="clearSearchInput"
            @update:model-value="handleSearchInput"
          >
            <template #prepend>
              <span v-if="activeSlot" class="search-destination-prefix" data-search-destination-prefix>{{ activeSlot.label }} ·</span>
              <q-icon v-else name="search" />
            </template>
          </DcQuasarFieldAdapter>

          <div
            v-if="showEquippedSlotDetails && activeSlotItem"
            class="slot-picker-panel equipped-slot-details frost-subpanel"
            :style="{ '--equipped-slot-detail-width': `${equippedSlotDetailsWidth}px` }"
          >
            <header class="slot-picker-head equipped-slot-details-head">
              <div v-if="forgemagieMode">
                <DcQuasarActionAdapter variant="text" density="dense" flat icon="restart_alt" label="Réinitialiser" style="--dc-surface-radius: var(--dc-radius-internal)" @click="resetActiveItemForgemagie" />
                <DcQuasarActionAdapter variant="text" density="dense" flat icon="check" label="Terminer" style="--dc-surface-radius: var(--dc-radius-internal)" @click="toggleForgemagie" />
              </div>
              <div v-else>
                <DcQuasarActionAdapter variant="text" density="dense" flat icon="swap_horiz" label="Remplacer" style="--dc-surface-radius: var(--dc-radius-internal)" @click="replaceActiveSlotItem($event)" />
                <DcQuasarActionAdapter variant="text" density="dense" flat icon="auto_fix_high" label="Forgemager" style="--dc-surface-radius: var(--dc-radius-internal)" @click="toggleForgemagie" />
                <DcAction variant="text" density="dense" material="colored" semantic-state="danger" aria-label="Supprimer" style="--dc-surface-radius: var(--dc-radius-internal)" @click="removeActiveSlotItem">
                  <q-icon name="delete" />Supprimer
                </DcAction>
              </div>
            </header>
            <article class="equipped-slot-item-card frost-subpanel frost-item-card" :class="{ legendary: isLegendaryItem(activeSlotItem) }">
              <header>
                <img v-if="imageUrl(activeSlotItem)" :src="imageUrl(activeSlotItem)" alt="">
                <span v-else class="image-fallback">{{ activeSlotItem.name.slice(0, 1) }}</span>
                <div>
                  <strong>{{ activeSlotItem.name }}</strong>
                  <!-- Keep the legacy visual host; emulate native Space-on-release until its separate migration. -->
                  <small
                    v-if="itemSetName(activeSlotItem)"
                    class="set-link"
                    role="button"
                    tabindex="0"
                    @click.stop="openItemSet(activeSlotItem.item_set_id, $event)"
                    @keydown.enter.stop.prevent="openItemSet(activeSlotItem.item_set_id, $event)"
                    @keydown.space.stop.prevent
                    @keyup.space.stop.prevent="openItemSet(activeSlotItem.item_set_id, $event)"
                  >{{ itemSetName(activeSlotItem) }}</small>
                  <span>Niveau {{ activeSlotItem.level || '?' }} · {{ activeSlotItem.type_name || activeSlotItem.raw_type }}</span>
                </div>
              </header>
              <section v-if="itemWeaponInformation(activeSlotItem).length" class="equipment-weapon-information">
                <span class="equipment-effects-title">Informations</span>
                <span v-for="info in itemWeaponInformation(activeSlotItem)" :key="`${activeSlotItem.id}-weapon-info-${info.id}`" class="equipment-weapon-info-row">
                  <span v-if="info.label">{{ info.label }}</span>
                  <strong>{{ info.value }}</strong>
                </span>
              </section>
              <section v-if="itemWeaponEffects(activeSlotItem).length" class="equipment-effects equipment-weapon-effects">
                <span class="equipment-effects-title">Dégâts et effets d'arme</span>
                <span
                  v-for="effect in itemWeaponEffects(activeSlotItem)"
                  :key="`${activeSlotItem.id}-weapon-${effect.id}`"
                  class="equipment-effect-row weapon-effect-row"
                  :class="`tone-${effect.tone}`"
                >
                  <img v-if="effect.iconFile && overviewIconUrl(effect.iconFile)" class="effect-stat-icon" :src="overviewIconUrl(effect.iconFile)" alt="">
                  <q-icon v-else-if="effect.materialIcon" class="weapon-effect-icon" :name="effect.materialIcon" />
                  <strong>{{ effect.value }}</strong>
                  <span>{{ effect.label }}</span>
                </span>
              </section>
              <section v-if="itemVisibleEffectRows(activeSlotItem).length || activeItemExoticForgemagieRows.length || forgemagieMode" class="equipment-effects" :class="{ 'forgemagie-effect-list': forgemagieMode }">
                <span class="equipment-effects-title">Effets</span>
                <span v-if="forgemagieMode" class="equipment-effect-row forgemagie-exotic-add-row">
                  <q-icon name="add_circle_outline" />
                  <div class="forgemagie-exotic-picker" @click.stop>
                    <button
                      class="forgemagie-exotic-select"
                      type="button"
                      :aria-expanded="exoticCharacteristicPickerOpen"
                      aria-haspopup="listbox"
                      title="Stat exotique à ajouter"
                      @click="toggleItemExoticCharacteristicPicker"
                    >
                      <img v-if="exoticCharacteristicDraftEntry && globalForgemagieIconUrl(STAT_ICON_FILES[exoticCharacteristicDraftEntry.keyword] || exoticCharacteristicDraftEntry.icon_file || '')" class="forgemagie-exotic-selected-icon" :src="globalForgemagieIconUrl(STAT_ICON_FILES[exoticCharacteristicDraftEntry.keyword] || exoticCharacteristicDraftEntry.icon_file || '')" alt="">
                      <span>{{ exoticCharacteristicDraftLabel }}</span>
                      <q-icon name="expand_more" />
                    </button>
                    <div v-if="exoticCharacteristicPickerOpen" class="forgemagie-exotic-options" role="listbox" aria-label="Stat exotique à ajouter">
                      <button
                        v-for="characteristic in availableItemExoticCharacteristics"
                        :key="characteristic.id"
                        class="forgemagie-exotic-option"
                        :class="{ selected: exoticCharacteristicDraft === characteristic.id }"
                        type="button"
                        role="option"
                        :aria-selected="exoticCharacteristicDraft === characteristic.id"
                        @click="selectItemExoticCharacteristic(characteristic.id)"
                      >
                        <img v-if="globalForgemagieIconUrl(STAT_ICON_FILES[characteristic.keyword] || characteristic.icon_file || '')" :src="globalForgemagieIconUrl(STAT_ICON_FILES[characteristic.keyword] || characteristic.icon_file || '')" alt="">
                        <span v-else class="stat-dot"></span>
                        <span>{{ forgemagieCharacteristicLabel(characteristic) }}</span>
                      </button>
                    </div>
                  </div>
                  <input v-model="exoticValueDraft" class="forgemagie-effect-input" type="number" placeholder="Valeur" title="Valeur de l'exo" @keydown.enter.prevent="addActiveItemExotic" @wheel.prevent.stop="adjustExoticValueDraftWithWheel" @click.stop>
                  <button class="forgemagie-exotic-add" type="button" :disabled="exoticCharacteristicDraft === null || !exoticValueDraft" title="Ajouter l'exo" @click.stop="addActiveItemExotic">
                    <q-icon name="add" />
                  </button>
                </span>
                <span
                  v-for="exo in activeItemExoticForgemagieRows"
                  :key="`${activeSlotKey}-${exo.key}`"
                  class="equipment-effect-row tone-exotic"
                >
                  <img v-if="globalForgemagieIconUrl(STAT_ICON_FILES[exo.characteristic.keyword] || exo.characteristic.icon_file || '')" class="effect-stat-icon" :src="globalForgemagieIconUrl(STAT_ICON_FILES[exo.characteristic.keyword] || exo.characteristic.icon_file || '')" alt="">
                  <span v-else class="stat-dot"></span>
                  <input
                    v-if="forgemagieMode"
                    class="forgemagie-effect-input"
                    type="number"
                    :value="numericDraftValue(itemExoticDraftKey(activeSlotKey || '', exo.characteristic.id), exo.value)"
                    :title="`Exo ${forgemagieCharacteristicLabel(exo.characteristic)}`"
                    @focus="beginNumericEdit(itemExoticDraftKey(activeSlotKey || '', exo.characteristic.id), exo.value)"
                    @input="handleItemExoticForgemagieInput(activeSlotKey || '', exo.characteristic.id, $event)"
                    @blur="commitItemExoticForgemagieEdit(activeSlotKey || '', exo.characteristic.id)"
                    @keydown.enter.prevent="commitNumericEditFromKeyboard"
                    @wheel.prevent.stop="adjustItemExoticForgemagieWithWheel(activeSlotKey || '', exo.characteristic.id, $event)"
                    @click.stop
                  >
                  <strong v-else>{{ exo.value > 0 ? '+' : '' }}{{ exo.value }}</strong>
                  <span>{{ forgemagieCharacteristicLabel(exo.characteristic) }}</span>
                  <button
                    v-if="forgemagieMode"
                    class="forgemagie-exotic-remove"
                    type="button"
                    :title="`Retirer l'exo ${forgemagieCharacteristicLabel(exo.characteristic)}`"
                    @click="removeItemExotic(activeSlotKey || '', exo.characteristic.id)"
                  >
                    <q-icon name="close" />
                  </button>
                </span>
                <span
                  v-for="row in itemVisibleEffectRows(activeSlotItem)"
                  :key="`${activeSlotItem.id}-${row.index}-${row.effect.effectId}-${row.effect.characteristic}`"
                  class="equipment-effect-row"
                  :class="`tone-${effectToneForValue(itemEffectValue(activeSlotKey || '', row.effect, row.index))}`"
                >
                  <img v-if="effectIconUrl(row.effect)" class="effect-stat-icon" :src="effectIconUrl(row.effect)" alt="">
                  <span v-else class="stat-dot"></span>
                  <input
                    v-if="forgemagieMode"
                    class="forgemagie-effect-input"
                    type="number"
                    :value="numericDraftValue(itemEffectDraftKey(activeSlotKey || '', row.effect, row.index), itemEffectValue(activeSlotKey || '', row.effect, row.index))"
                    :title="`Jet de ${effectDisplayName(row.effect)}`"
                    @focus="beginNumericEdit(itemEffectDraftKey(activeSlotKey || '', row.effect, row.index), itemEffectValue(activeSlotKey || '', row.effect, row.index))"
                    @input="handleItemEffectForgemagieInput(activeSlotKey || '', row.effect, row.index, $event)"
                    @blur="commitItemEffectForgemagieEdit(activeSlotKey || '', row.effect, row.index)"
                    @keydown.enter.prevent="commitNumericEditFromKeyboard"
                    @wheel.prevent.stop="adjustItemEffectForgemagieWithWheel(activeSlotKey || '', row.effect, row.index, $event)"
                    @click.stop
                  >
                  <strong v-else>{{ effectDisplayAmount(row.effect, itemEffectValue(activeSlotKey || '', row.effect, row.index)) }}</strong>
                  <span>{{ effectDisplayName(row.effect) }}</span>
                  <small class="effect-range">{{ effectRangeLabel(row.effect) }}</small>
                </span>
              </section>
              <ItemSpellModifierList :modifiers="itemSpellModifiers(activeSlotItem)" />
              <section v-if="itemSpecialEffects(activeSlotItem).length" class="equipment-special-effects">
                <span class="equipment-effects-title">Effets spéciaux</span>
                <span v-for="special in itemSpecialEffects(activeSlotItem)" :key="`${activeSlotItem.id}-special-${special.id}`" class="equipment-special-effect-row">
                  <q-icon name="auto_awesome" />
                  <span>{{ special.description }}</span>
                </span>
              </section>
              <section v-if="itemConditions(activeSlotItem)" class="equipment-conditions">
                <span class="equipment-effects-title">Conditions</span>
              <template v-if="itemConditionRows(activeSlotItem).length">
                <template v-for="condition in itemConditionRows(activeSlotItem)" :key="`${activeSlotItem.id}-${condition.id}`">
                  <span
                    class="equipment-condition-row"
                    :class="{ satisfied: condition.satisfied === true, failed: condition.satisfied === false }"
                  >
                    <img v-if="condition.iconFile && overviewIconUrl(condition.iconFile)" :src="overviewIconUrl(condition.iconFile)" alt="">
                    <q-icon v-else name="rule" />
                    <span class="condition-expression"><span>{{ condition.label }} {{ condition.operator }}</span> <strong>{{ formatEffectNumber(condition.expected) }}</strong></span>
                    <small>({{ condition.actual === null ? '?' : formatEffectNumber(condition.actual) }})</small>
                  </span>
                  <span v-if="condition.joiner" class="equipment-condition-joiner">{{ condition.joiner }}</span>
                </template>
              </template>
                <span v-else class="equipment-condition-row condition-unknown">
                  <q-icon name="rule" />
                  <span>Condition spéciale</span>
                  <small>{{ itemConditions(activeSlotItem) }}</small>
                </span>
              </section>
            </article>
          </div>
        </section>

        </Teleport>
        <section class="character-controls dc-geometry-context" :style="uiGeometryStyle">
          <div class="character-class-row">
            <DcAction
              v-if="hasConditionIssues"
              class="build-condition-alert"
              variant="text"
              density="dense"
              material="colored"
              semantic-state="danger"
              type="button"
              aria-label="Voir les problèmes de conditions"
              data-app-tooltip="Problèmes de conditions"
              @click="openConditionIssues"
            >
              <q-icon name="error_outline" />
              <span>{{ `Conditions (${conditionIssues.length})` }}</span>
            </DcAction>
            <DcCompactRack class="class-picker" aria-label="Classe du personnage">
              <DcCompactControl
                v-for="characterClass in CHARACTER_CLASSES"
                :key="characterClass.key"
                class="class-choice"
                type="button"
                depth="stacked"
                :aria-label="characterClass.label"
                :aria-pressed="build.classKey === characterClass.key"
                :data-app-tooltip="characterClass.label"
                @click.stop="setCharacterClass(characterClass.key)"
              >
                <img :src="classIconPath(characterClass.symbol)" :alt="characterClass.label">
              </DcCompactControl>
            </DcCompactRack>
            <div class="build-header-actions dc-geometry-context" :style="uiGeometryStyle">
              <DcQuasarActionAdapter density="dense" flat icon="folder_open" aria-label="Bibliothèque" tooltip="Bibliothèque" @click.stop="buildLibraryOpen = true" />
              <DcQuasarActionAdapter density="dense" flat icon="ios_share" aria-label="Exporter le build" tooltip="Exporter" @click.stop="copyCurrentBuildShare" />
              <DcQuasarActionAdapter density="dense" flat icon="save" aria-label="Sauvegarder" :tooltip="saveActionDisabled ? 'Aucune modification à sauvegarder' : 'Sauvegarder'" :disable="saveActionDisabled" @click.stop="requestSaveCurrentBuild" />
              <DcQuasarActionAdapter destructive density="dense" flat icon="delete_sweep" aria-label="Supprimer le build" tooltip="Supprimer le build" @click.stop="toggleClearBuildMenu" />
            </div>
          </div>
          <div ref="buildGeometryHeader" class="character-header" aria-label="Informations du personnage">
            <div class="character-header-group">
              <DcSegmentedChoice
                class="character-header-gender"
                :model-value="build.gender ?? 'male'"
                :options="GENDERS.map(({ key, label, accent }) => ({ value: key, label, accent }))"
                aria-label="Genre du personnage"
                @update:model-value="setCharacterGender"
              />
              <DcField
                v-model="inlineBuildName"
                class="character-header-build-name"
                variant="text"
                maxlength="80"
                placeholder="Nom du build"
                aria-label="Nom du build"
                @blur="commitInlineBuildName"
                @keydown.enter.prevent="commitInlineBuildName"
                @click.stop
              />
              <DcCompactLabeledNumber class="character-header-level">
                <template #label>Niveau</template>
                <input
                  class="character-header-level-input"
                  type="number"
                  min="1"
                  max="200"
                  :value="characterLevelInputValue"
                  aria-label="Niveau du personnage"
                  @focus="beginCharacterLevelEdit"
                  @input="handleCharacterLevelInputEvent"
                  @blur="commitCharacterLevelEdit"
                  @keydown.enter.prevent="commitCharacterLevelEditFromKeyboard"
                  @wheel.prevent.stop="adjustCharacterLevelWithWheel($event)"
                  @click.stop
                >
              </DcCompactLabeledNumber>
            </div>
          </div>
        </section>

        <div class="character-stage">
          <div class="set-palette-probes" aria-hidden="true">
            <span
              v-for="probe in singletonSetPaletteCards"
              :key="probe.setId"
              class="set-palette-probe"
              data-set-palette
              :data-set-id="probe.setId"
            >
              <span class="set-bonus-items">
                <img v-for="item in probe.items" :key="item.id" v-show="imageUrl(item)" :src="imageUrl(item)" alt="">
              </span>
            </span>
          </div>

          <div
            ref="characterLayout"
            class="character-layout"
            :style="{ '--build-layout-snap-x': `${characterLayoutSnapX}px` }"
          >
            <div class="set-bonus-host left dc-geometry-context" :style="uiGeometryStyle">
              <DcScrollArea class="set-bonus-scroll-viewport" label="Bonus de panoplie gauche" visual-cue="edge-fade">
                <aside v-if="leftSetBonusCards.length" class="set-bonus-stack left" aria-label="Bonus de panoplie">
              <DcColoredFrost v-for="bonus in leftSetBonusCards" :key="bonus.itemSet.id" as="article" class="set-bonus-card" radius="action" pressable :profile="SET_BONUS_ACCENT_PROFILE" accent-level="asserted" data-set-palette :data-set-id="bonus.itemSet.id" :class="bonus.accentClass" role="button" tabindex="0" @click.stop="openItemSet(bonus.itemSet.id, $event)" @keydown.enter.prevent="openItemSet(bonus.itemSet.id, $event)" @keydown.space.prevent @keyup.space.prevent="openItemSet(bonus.itemSet.id, $event)">
                <header>
                  <h3>{{ bonus.itemSet.name }}</h3>
                  <span>{{ bonus.equippedCount }} / {{ bonus.itemCount }}</span>
                </header>
                <div class="set-bonus-items" :aria-label="`Pièces de ${bonus.itemSet.name}`">
                  <DcColoredFrost
                    v-for="entry in bonus.items"
                    :key="entry.item.id"
                    as="span"
                    class="set-bonus-item"
                    radius="compact"
                    :profile="SET_BONUS_ACCENT_PROFILE"
                    :accent-level="entry.equipped ? 'asserted' : 'tinted'"
                    :class="[bonus.accentClass, { equipped: entry.equipped, 'set-bonus-item--image': Boolean(imageUrl(entry.item)) }]"
                    :data-set-id="bonus.itemSet.id"
                    @mouseenter="showItemHoverPreview(entry.item, $event, null, true)"
                    @mouseleave="hideSlotHoverPreview"
                  >
                    <span v-if="imageUrl(entry.item)" class="set-bonus-item-fragment">
                      <img :src="imageUrl(entry.item)" alt="">
                    </span>
                    <b v-else>{{ entry.item.name.slice(0, 1) }}</b>
                  </DcColoredFrost>
                </div>
                <div class="set-bonus-effects">
                  <span v-for="effect in bonus.effects" :key="`${bonus.itemSet.id}-${effect.effectId}-${effect.characteristic}`" class="dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-4" :class="`tone-${effectToneForValue(effectValue(effect))}`">
                    <span class="dc-dense-stat-line__icon">
                      <img v-if="effectIconUrl(effect)" :src="effectIconUrl(effect)" alt="">
                      <span v-else class="set-bonus-stat-fallback" aria-hidden="true">•</span>
                    </span>
                    <strong class="dc-dense-data-value dc-dense-stat-line__value">{{ setBonusEffectDisplayAmount(effect) }}</strong>
                    <b class="dc-dense-data-label dc-dense-stat-line__label">{{ setBonusEffectDisplayName(effect) }}</b>
                  </span>
                </div>
              </DcColoredFrost>
                </aside>
              </DcScrollArea>
            </div>
            <div class="character-slots left">
              <div
                v-for="slot in leftCharacterSlots"
                :key="`${slot.key}:${slotItems[slot.key]?.id || 'empty'}`"
                class="slot-line left"
              >
                <DcColoredFrost
                  as="button"
                  class="slot-card compact-slot-card"
                  radius="compact"
                  pressable
                  :profile="slotAccentProfile(slotItems[slot.key])"
                  :accent-level="slotAccentLevel(slotItems[slot.key])"
                  :data-set-id="itemSetIdForItem(slotItems[slot.key])"
                  :semantic-state="slotHasConditionIssues(slot.key) ? 'danger' : undefined"
                  :class="{ active: activeSlotKey === slot.key, filled: Boolean(slotItems[slot.key]) }"
                  type="button"
                  :aria-label="slotItems[slot.key] ? `${slot.label} : ${slotItems[slot.key]!.name}` : slotDisplayLabel(slot.key)"
                  @mouseenter="showSlotHoverPreview(slot.key, $event)"
                  @mouseleave="hideSlotHoverPreview"
                  :data-search-slot-key="slot.key"
                  @click.stop="openSlotPicker(slot.key, $event)"
                >
                  <span
                    v-if="slotItems[slot.key]"
                    class="icon-slot-item"
                    @dblclick.stop="openDofusDb(slotItems[slot.key]!.id)"
                  >
                    <img v-if="imageUrl(slotItems[slot.key])" :src="imageUrl(slotItems[slot.key])" alt="">
                    <span v-else class="image-fallback">{{ slotItems[slot.key]!.name.slice(0, 1) }}</span>
                  </span>
                  <span v-else class="empty-slot icon-empty-slot" :title="slotDisplayLabel(slot.key)" :aria-label="slotDisplayLabel(slot.key)">
                    <img v-if="emptySlotIconUrl(slot.key)" class="empty-slot-icon" :src="emptySlotIconUrl(slot.key)" alt="">
                    <span v-else v-for="line in slotEmptyLabelLines(slot.key)" :key="line">{{ line }}</span>
                  </span>
                </DcColoredFrost>
              </div>
            </div>

            <section class="character-center">
              <div
                class="character-portrait glass-surface"
                data-liquid-panel
                :class="[`class-${activeCharacterClass.key}`, activeCharacterGender]"
                :style="{ '--class-symbol': `url(${classLogoPath(activeCharacterClass.id)})` }"
              >
                <div class="portrait-game-backdrop" aria-hidden="true">
                  <img class="portrait-backdrop-grid" src="/character-assets/inventory-backdrop/character-grid.png" alt="">
                  <img class="portrait-backdrop-symbol" src="/character-assets/inventory-backdrop/portrait-background.png" alt="">
                  <img class="portrait-backdrop-light" src="/character-assets/inventory-backdrop/light-character.png" alt="">
                  <img class="portrait-backdrop-platform" src="/character-assets/inventory-backdrop/character-platform.png" alt="">
                </div>
                <div class="portrait-halo"></div>
                <button
                  class="portrait-rotate previous"
                  type="button"
                  title="Orientation précédente"
                  @click.stop="rotateCharacter(-1)"
                >
                  ‹
                </button>
                <button
                  class="portrait-rotate next"
                  type="button"
                  title="Orientation suivante"
                  @click.stop="rotateCharacter(1)"
                >
                  ›
                </button>
                <DofusCharacterRenderer
                  :class-key="activeCharacterClass.key"
                  :gender="activeCharacterGender"
                  :orientation="activeCharacterOrientation"
                  :equipment-item-ids="characterEquipmentIds"
                  :mount-item-id="characterMountItemId"
                  :fallback-src="characterPortraitPath"
                  :alt="`${activeCharacterClass.label} ${activeCharacterGender === 'female' ? 'femme' : 'homme'}`"
                />
              </div>
            </section>

            <div class="character-slots right">
              <div
                v-for="slot in rightCharacterSlots"
                :key="`${slot.key}:${slotItems[slot.key]?.id || 'empty'}`"
                class="slot-line right"
              >
                <DcColoredFrost
                  as="button"
                  class="slot-card compact-slot-card"
                  radius="compact"
                  pressable
                  :profile="slotAccentProfile(slotItems[slot.key])"
                  :accent-level="slotAccentLevel(slotItems[slot.key])"
                  :data-set-id="itemSetIdForItem(slotItems[slot.key])"
                  :semantic-state="slotHasConditionIssues(slot.key) ? 'danger' : undefined"
                  :class="{ active: activeSlotKey === slot.key, filled: Boolean(slotItems[slot.key]) }"
                  type="button"
                  :aria-label="slotItems[slot.key] ? `${slot.label} : ${slotItems[slot.key]!.name}` : slotDisplayLabel(slot.key)"
                  @mouseenter="showSlotHoverPreview(slot.key, $event)"
                  @mouseleave="hideSlotHoverPreview"
                  :data-search-slot-key="slot.key"
                  @click.stop="openSlotPicker(slot.key, $event)"
                >
                  <span
                    v-if="slotItems[slot.key]"
                    class="icon-slot-item"
                    @dblclick.stop="openDofusDb(slotItems[slot.key]!.id)"
                  >
                    <img v-if="imageUrl(slotItems[slot.key])" :src="imageUrl(slotItems[slot.key])" alt="">
                    <span v-else class="image-fallback">{{ slotItems[slot.key]!.name.slice(0, 1) }}</span>
                  </span>
                  <span v-else class="empty-slot icon-empty-slot" :title="slotDisplayLabel(slot.key)" :aria-label="slotDisplayLabel(slot.key)">
                    <img v-if="emptySlotIconUrl(slot.key)" class="empty-slot-icon" :src="emptySlotIconUrl(slot.key)" alt="">
                    <span v-else v-for="line in slotEmptyLabelLines(slot.key)" :key="line">{{ line }}</span>
                  </span>
                </DcColoredFrost>
              </div>
            </div>

            <div class="set-bonus-host right dc-geometry-context" :style="uiGeometryStyle">
              <DcScrollArea class="set-bonus-scroll-viewport" label="Bonus de panoplie droite" visual-cue="edge-fade">
                <aside v-if="rightSetBonusCards.length" class="set-bonus-stack right" aria-label="Bonus de panoplie">
              <DcColoredFrost v-for="bonus in rightSetBonusCards" :key="bonus.itemSet.id" as="article" class="set-bonus-card" radius="action" pressable :profile="SET_BONUS_ACCENT_PROFILE" accent-level="asserted" data-set-palette :data-set-id="bonus.itemSet.id" :class="bonus.accentClass" role="button" tabindex="0" @click.stop="openItemSet(bonus.itemSet.id, $event)" @keydown.enter.prevent="openItemSet(bonus.itemSet.id, $event)" @keydown.space.prevent @keyup.space.prevent="openItemSet(bonus.itemSet.id, $event)">
                <header>
                  <h3>{{ bonus.itemSet.name }}</h3>
                  <span>{{ bonus.equippedCount }} / {{ bonus.itemCount }}</span>
                </header>
                <div class="set-bonus-items" :aria-label="`Pièces de ${bonus.itemSet.name}`">
                  <DcColoredFrost
                    v-for="entry in bonus.items"
                    :key="entry.item.id"
                    as="span"
                    class="set-bonus-item"
                    radius="compact"
                    :profile="SET_BONUS_ACCENT_PROFILE"
                    :accent-level="entry.equipped ? 'asserted' : 'tinted'"
                    :class="[bonus.accentClass, { equipped: entry.equipped, 'set-bonus-item--image': Boolean(imageUrl(entry.item)) }]"
                    :data-set-id="bonus.itemSet.id"
                    @mouseenter="showItemHoverPreview(entry.item, $event, null, true)"
                    @mouseleave="hideSlotHoverPreview"
                  >
                    <span v-if="imageUrl(entry.item)" class="set-bonus-item-fragment">
                      <img :src="imageUrl(entry.item)" alt="">
                    </span>
                    <b v-else>{{ entry.item.name.slice(0, 1) }}</b>
                  </DcColoredFrost>
                </div>
                <div class="set-bonus-effects">
                  <span v-for="effect in bonus.effects" :key="`${bonus.itemSet.id}-${effect.effectId}-${effect.characteristic}`" class="dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-4" :class="`tone-${effectToneForValue(effectValue(effect))}`">
                    <span class="dc-dense-stat-line__icon">
                      <img v-if="effectIconUrl(effect)" :src="effectIconUrl(effect)" alt="">
                      <span v-else class="set-bonus-stat-fallback" aria-hidden="true">•</span>
                    </span>
                    <strong class="dc-dense-data-value dc-dense-stat-line__value">{{ setBonusEffectDisplayAmount(effect) }}</strong>
                    <b class="dc-dense-data-label dc-dense-stat-line__label">{{ setBonusEffectDisplayName(effect) }}</b>
                  </span>
                </div>
              </DcColoredFrost>
                </aside>
              </DcScrollArea>
            </div>

            <div class="dofus-slot-row" aria-label="Slots Dofus et trophées">
              <DcColoredFrost
                v-for="slot in dofusCharacterSlots"
                :key="`${slot.key}:${slotItems[slot.key]?.id || 'empty'}`"
                as="button"
                class="slot-card compact-slot-card dofus-slot-card"
                radius="compact"
                pressable
                :profile="slotAccentProfile(slotItems[slot.key], true)"
                :accent-level="slotAccentLevel(slotItems[slot.key], true)"
                :semantic-state="slotHasConditionIssues(slot.key) ? 'danger' : undefined"
                :class="{ active: activeSlotKey === slot.key, filled: Boolean(slotItems[slot.key]), 'iconic-relic': Boolean(slotItems[slot.key]) }"
                type="button"
                :aria-label="slotItems[slot.key] ? `${slot.label} : ${slotItems[slot.key]!.name}` : slotDisplayLabel(slot.key)"
                @mouseenter="showSlotHoverPreview(slot.key, $event)"
                @mouseleave="hideSlotHoverPreview"
                :data-search-slot-key="slot.key"
                @click.stop="openSlotPicker(slot.key, $event)"
              >
                <span
                  v-if="slotItems[slot.key]"
                  class="icon-slot-item"
                  @dblclick.stop="openDofusDb(slotItems[slot.key]!.id)"
                >
                  <img v-if="imageUrl(slotItems[slot.key])" :src="imageUrl(slotItems[slot.key])" alt="">
                  <span v-else class="image-fallback">{{ slotItems[slot.key]!.name.slice(0, 1) }}</span>
                </span>
                <span v-else class="empty-slot icon-empty-slot" :title="slotDisplayLabel(slot.key)" :aria-label="slotDisplayLabel(slot.key)">
                  <img v-if="emptySlotIconUrl(slot.key)" class="empty-slot-icon" :src="emptySlotIconUrl(slot.key)" alt="">
                  <span v-else v-for="line in slotEmptyLabelLines(slot.key)" :key="line">{{ line }}</span>
                </span>
              </DcColoredFrost>
            </div>
          </div>
        </div>
        <q-btn
              class="spell-preview-action"
              v-if="!searchOpen"
          data-liquid-panel
          data-liquid-primary
          no-caps
          icon="auto_awesome"
          label="Prévisualisation des dégâts"
          aria-label="Ouvrir la prévisualisation des dégâts"
          @click.stop="openSpellSimulator"
        />
      </section>

      <aside class="stats-panel build-right-panel glass-surface dc-geometry-context" :style="uiGeometryStyle" data-liquid-panel :inert="searchOpen">
        <div ref="statBoardList" class="stats-list" :class="{ 'has-scroll': statBoardListHasScroll }">
          <DcFrostPanel v-for="group in statBoardGroups" :key="group.key" class="stat-group stat-board-group dc-dense-stat-readout">
            <div class="stat-board-columns dc-dense-stat-readout__grid">
              <div v-for="(column, index) in group.columns" :key="index" class="stat-board-column dc-dense-stat-readout__column">
                <article v-for="stat in column" :key="stat.keyword" class="stat-board-row dc-dense-stat-readout__row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" :data-dense-stat-state="resolveDcDenseStatState({ value: stat.value, buffModified: appliedBuffSources(stat.keyword).length > 0, maximum: statBoardMaximum(stat) })" :title="statTooltipTitle(stat.name, stat.keyword)" :data-app-tooltip-icon="statBoardIconUrl(stat)">
                  <span class="dc-dense-stat-line__icon">
                    <img v-if="statBoardIconUrl(stat)" :src="statBoardIconUrl(stat)" alt="">
                    <span v-else class="stat-dot"></span>
                  </span>
                  <strong class="dc-dense-data-value dc-dense-stat-line__value">{{ formatStatBoardValue(stat.value) }}</strong>
                  <span class="dc-dense-data-label dc-dense-stat-line__label">{{ stat.name }}</span>
                </article>
              </div>
            </div>
          </DcFrostPanel>
        </div>
        <DcFrostPanel class="stat-group global-forgemagie-panel">
          <DcScrollArea ref="globalForgemagieScrollArea" class="global-forgemagie-scroll" axis="vertical" :gap="8" :viewport-tabbable="false" label="Bonus de forgemagie globale">
            <p v-if="!globalForgemagieBonuses.length" class="empty-state compact">Aucun bonus de forgemagie.</p>
            <div v-else class="global-forgemagie-list" :class="{ 'two-columns': globalForgemagieUsesTwoColumns }">
              <article v-for="entry in globalForgemagieEntries" :key="`${entry.bonus.tone}-${entry.bonus.key}`" class="global-forgemagie-row dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-5" :class="`tone-${entry.bonus.tone}`" :style="entry.position">
                <span class="dc-dense-stat-line__icon">
                  <img v-if="globalForgemagieIconUrl(entry.bonus.iconFile)" :src="globalForgemagieIconUrl(entry.bonus.iconFile)" alt="">
                  <span v-else class="global-forgemagie-icon-placeholder" aria-hidden="true"></span>
                </span>
                <strong class="dc-dense-data-value dc-dense-stat-line__value">{{ formatGlobalForgemagieAmount(entry.bonus.amount) }}</strong>
                <span class="dc-dense-data-label dc-dense-stat-line__label">{{ entry.bonus.label }}</span>
              </article>
            </div>
          </DcScrollArea>
        </DcFrostPanel>
      </aside>
        <DcWorkspaceOverlay v-if="showSlotPicker" ref="searchWorkspace" class="search-choice-workspace" :class="{ 'bp-search-surface-suspended': suspendGlobalSearchForReplacement }" aria-label="Recherche d’équipement" v-show="!suspendGlobalSearchForReplacement" @click.stop>
          <div class="search-choice-header dc-geometry-context" :style="uiGeometryStyle">
            <SearchTypeFilters :types="itemSearchQuickTypes" @cycle-type="cycleItemSearchTypeFilter" />
            <div ref="searchHeaderHost" class="search-choice-input-host"></div>
            <DcAction class="search-choice-close" variant="icon" aria-label="Fermer la recherche" data-app-tooltip="Fermer" @click="closeSearch">
              <span class="material-icons" aria-hidden="true">close</span>
            </DcAction>
          </div>
          <div class="search-choice-workspace__inset">
            <SearchQuickFilters class="dc-geometry-context" :style="uiGeometryStyle" :columns="itemSearchQuickFilterColumns" :level-range="searchLevelRange" @click="clickCharacteristicField" @wheel="wheelCharacteristicField" @level-wheel="wheelSearchLevelRange" @reset-level="resetSearchLevelRange" @reset-filters="resetSearchFilters" />
            <DcScrollArea ref="searchScrollArea" class="search-results-scroll-viewport" label="Résultats de recherche compatibles" visual-cue="edge-fade" @scroll.capture="loadMoreSearchResults">
              <div class="search-choice-grid">
                <SearchRichItemCard class="dc-geometry-context" :style="uiGeometryStyle" v-for="item in visibleSlotPickerResults" :key="item.id"
                  :choice="searchRichChoice(item)" @equip="equipItem(item, activeSlotKey, $event)" @open-set="openItemSet" />
                <p v-if="!slotPickerResults.length" class="search-choice-empty">Aucun équipement trouvé.</p>
              </div>
            </DcScrollArea>
          </div>
        </DcWorkspaceOverlay>
        <DcWorkspaceOverlay v-else-if="showGlobalSearchResults" ref="searchWorkspace" class="search-choice-workspace" :class="{ 'bp-search-surface-suspended': suspendGlobalSearchForReplacement }" aria-label="Recherche d’équipement" v-show="!suspendGlobalSearchForReplacement" @click.stop>
          <div class="search-choice-header dc-geometry-context" :style="uiGeometryStyle">
            <SearchTypeFilters :types="itemSearchQuickTypes" @cycle-type="cycleItemSearchTypeFilter" />
            <div ref="searchHeaderHost" class="search-choice-input-host"></div>
            <DcAction class="search-choice-close" variant="icon" aria-label="Fermer la recherche" data-app-tooltip="Fermer" @click="closeSearch">
              <span class="material-icons" aria-hidden="true">close</span>
            </DcAction>
          </div>
          <div class="search-choice-workspace__inset">
            <SearchQuickFilters class="dc-geometry-context" :style="uiGeometryStyle" :columns="itemSearchQuickFilterColumns" :level-range="searchLevelRange" @click="clickCharacteristicField" @wheel="wheelCharacteristicField" @level-wheel="wheelSearchLevelRange" @reset-level="resetSearchLevelRange" @reset-filters="resetSearchFilters" />
            <DcScrollArea ref="searchScrollArea" class="search-results-scroll-viewport" label="Résultats de recherche globale" visual-cue="edge-fade" @scroll.capture="loadMoreSearchResults">
              <div class="search-choice-grid">
                <SearchRichItemCard class="dc-geometry-context" :style="uiGeometryStyle" v-for="item in visibleGlobalSearchResults" :key="item.id"
                  :choice="searchRichChoice(item)" @equip="equipItem(item, activeSlotKey, $event)" @open-set="openItemSet" />
                <p v-if="!searchResults.length" class="search-choice-empty">Aucun équipement trouvé.</p>
              </div>
            </DcScrollArea>
          </div>
        </DcWorkspaceOverlay>
    </main>

    <Teleport to="body">
      <article
        v-if="slotHoverPreview"
        class="slot-hover-preview frost-tooltip is-rich frost-tooltip-rich-card"
        :class="{ 'is-centered': slotHoverPreview.centered }"
        :style="{ top: `${slotHoverPreview.top}px`, left: `${slotHoverPreview.left}px` }"
        aria-hidden="true"
      >
        <header>
          <img v-if="imageUrl(slotHoverPreview.item)" :src="imageUrl(slotHoverPreview.item)" alt="">
          <span v-else class="image-fallback">{{ slotHoverPreview.item.name.slice(0, 1) }}</span>
          <div>
            <strong>{{ slotHoverPreview.item.name }}</strong>
            <small v-if="itemSetName(slotHoverPreview.item)">{{ itemSetName(slotHoverPreview.item) }}</small>
            <span>Niveau {{ slotHoverPreview.item.level || '?' }} · {{ slotHoverPreview.item.type_name || slotHoverPreview.item.raw_type }}</span>
          </div>
        </header>
        <section v-if="itemWeaponInformation(slotHoverPreview.item).length" class="equipment-weapon-information">
          <span class="equipment-effects-title">Informations</span>
          <span v-for="info in itemWeaponInformation(slotHoverPreview.item)" :key="`${slotHoverPreview.item.id}-hover-weapon-info-${info.id}`" class="equipment-weapon-info-row">
            <span v-if="info.label">{{ info.label }}</span>
            <strong>{{ info.value }}</strong>
          </span>
        </section>
        <section v-if="itemWeaponEffects(slotHoverPreview.item).length" class="equipment-effects equipment-weapon-effects">
          <span class="equipment-effects-title">Dégâts et effets d'arme</span>
          <span v-for="effect in itemWeaponEffects(slotHoverPreview.item)" :key="`${slotHoverPreview.item.id}-hover-weapon-${effect.id}`" class="equipment-effect-row weapon-effect-row" :class="`tone-${effect.tone}`">
            <img v-if="effect.iconFile && overviewIconUrl(effect.iconFile)" class="effect-stat-icon" :src="overviewIconUrl(effect.iconFile)" alt="">
            <q-icon v-else-if="effect.materialIcon" class="weapon-effect-icon" :name="effect.materialIcon" />
            <strong>{{ effect.value }}</strong>
            <span>{{ effect.label }}</span>
          </span>
        </section>
        <section v-if="itemVisibleEffectRows(slotHoverPreview.item).length" class="equipment-effects">
          <span class="equipment-effects-title">Effets</span>
          <span
            v-for="row in itemVisibleEffectRows(slotHoverPreview.item)"
            :key="`${slotHoverPreview.item.id}-hover-${row.index}-${row.effect.effectId}-${row.effect.characteristic}`"
            class="equipment-effect-row"
            :class="`tone-${effectToneForValue(itemEffectValue(slotHoverPreview.slotKey || '', row.effect, row.index))}`"
          >
            <img v-if="effectIconUrl(row.effect)" class="effect-stat-icon" :src="effectIconUrl(row.effect)" alt="">
            <span v-else class="stat-dot"></span>
            <strong>{{ effectDisplayAmount(row.effect, itemEffectValue(slotHoverPreview.slotKey || '', row.effect, row.index)) }}</strong>
            <span>{{ effectDisplayName(row.effect) }}</span>
            <small class="effect-range">{{ effectRangeLabel(row.effect) }}</small>
          </span>
        </section>
        <ItemSpellModifierList :modifiers="itemSpellModifiers(slotHoverPreview.item)" />
        <section v-if="itemSpecialEffects(slotHoverPreview.item).length" class="equipment-special-effects">
          <span class="equipment-effects-title">Effets spéciaux</span>
          <span v-for="special in itemSpecialEffects(slotHoverPreview.item)" :key="`${slotHoverPreview.item.id}-hover-special-${special.id}`" class="equipment-special-effect-row">
            <q-icon name="auto_awesome" />
            <span>{{ special.description }}</span>
          </span>
        </section>
      </article>
    </Teleport>

    <div v-if="allocationQuickActionsOpen" class="clear-build-menu-layer allocation-quick-actions-layer" @click.self="closeAllocationQuickActions">
      <DcContextMenu
        ref="allocationQuickActionsMenuElement"
        class="clear-build-menu-card contextual-liquid-menu allocation-quick-actions-menu"
        :style="{ top: `${allocationQuickActionsPosition.top}px`, left: `${allocationQuickActionsPosition.left}px` }"
        aria-label="Actions rapides des parchemins"
        @click.stop
      >
        <DcMenuAction label="Mettre tous les parchemins à 0" @click="applyAllocationQuickAction(0)" />
        <DcMenuAction label="Mettre tous les parchemins à 100" @click="applyAllocationQuickAction(100)" />
      </DcContextMenu>
    </div>

    <div v-if="clearBuildMenuOpen" class="clear-build-menu-layer" @click.self="clearBuildMenuOpen = false">
        <DcContextMenu
          ref="clearBuildMenuElement"
          class="clear-build-menu-card contextual-liquid-menu glass-surface"
          :style="{ top: `${clearBuildMenuPosition.top}px`, left: `${clearBuildMenuPosition.left}px` }"
          aria-label="Options de suppression du build"
          @click.stop
        >
          <DcMenuAction v-if="canRevertToLastSave" label="Annuler les changements" icon="restart_alt" @click="revertToLastSave" />
          <DcMenuAction
            v-for="action in BUILD_CLEAR_ACTIONS"
            :key="action.scope"
            :label="action.label"
            :icon="action.icon"
            :destructive="action.scope === 'all'"
            @click="clearBuild(action.scope)"
          />
        </DcContextMenu>
      </div>

    <div v-if="buildLibraryOpen && savedBuildMenuOpen && savedBuildMenuEntry" class="clear-build-menu-layer" @click.self="closeSavedBuildMenu">
        <DcContextMenu
          ref="savedBuildMenuElement"
          class="clear-build-menu-card contextual-liquid-menu glass-surface"
          :style="{ top: `${savedBuildMenuPosition.top}px`, left: `${savedBuildMenuPosition.left}px` }"
          :aria-label="`Options pour ${savedBuildMenuEntry.name}`"
          @click.stop
        >
          <DcMenuAction label="Exporter" icon="ios_share" @click="copySavedBuildShare(savedBuildMenuEntry); closeSavedBuildMenu()" />
          <DcMenuAction label="Renommer" icon="edit" @click="openBuildNameDialog('rename', savedBuildMenuEntry.id); closeSavedBuildMenu()" />
          <DcMenuAction label="Dupliquer" icon="content_copy" @click="requestBuildAction({ kind: 'duplicate', buildId: savedBuildMenuEntry.id }); closeSavedBuildMenu()" />
          <DcMenuAction label="Supprimer" icon="delete" destructive @click="requestDeleteSavedBuild(savedBuildMenuEntry); closeSavedBuildMenu()" />
        </DcContextMenu>
      </div>

    <div v-if="buildLibraryOpen" class="build-library-backdrop" aria-hidden="true"></div>
    <div v-if="buildLibraryOpen" class="build-library-dialog" role="presentation" @click.self="buildLibraryOpen = false">
      <section class="build-library-card glass-surface" :class="{ 'has-library-scroll': filteredSavedBuilds.length > 5 }" data-liquid-overlay-panel role="dialog" aria-modal="true" aria-label="Bibliothèque de builds" @click.stop>
        <header class="build-library-head">
          <DcFrostPanel as="div" :surface="false" class="build-library-title" aria-label="Bibliothèque">
            <h2>Bibliothèque</h2>
          </DcFrostPanel>
          <div class="build-library-head-actions">
            <DcQuasarActionAdapter variant="text" dense flat icon="content_paste" label="Importer" aria-label="Importer" tooltip="Importe un build depuis un code valide présent dans le presse-papiers." @click="pasteBuildShareCode" />
            <DcQuasarActionAdapter variant="text" dense flat icon="add" label="Nouveau brouillon" tooltip="Crée un build vide. Une confirmation est demandée si le build actuel contient des modifications non sauvegardées." @click="requestBuildAction({ kind: 'new' })" />
            <DcQuasarActionAdapter class="build-library-close" density="dense" dense flat icon="close" aria-label="Fermer la bibliothèque" tooltip="Fermer" @click="buildLibraryOpen = false" />
          </div>
        </header>
        <section class="build-library-filters" aria-label="Filtres de bibliothèque">
          <DcQuasarFieldAdapter
            v-model="librarySearchQuery"
            variant="search"
            class="build-library-filter-search"
            dense
            standout
            clearable
            placeholder="Rechercher un build, une classe ou un tag..."
            aria-label="Rechercher un build, une classe ou un tag"
          >
            <template #prepend><q-icon name="search" /></template>
          </DcQuasarFieldAdapter>
          <div class="build-library-filter-row">
            <DcCompactRack class="build-library-filter-panel build-library-filter-controls" role="group" aria-label="Filtres de bibliothèque">
              <div class="build-library-filter-group" aria-label="Filtrer par tags">
                <div class="build-library-tag-filters">
                  <div v-for="group in BUILD_LIBRARY_TAG_GROUPS" :key="group.id" class="build-library-tag-filter-segment">
                    <DcCompactControl
                      v-for="tag in group.tags"
                      :key="tag.id"
                      depth="stacked"
                      type="button"
                      class="build-tag-control frost-button dc-library-tag-control"
                      :class="{ 'text-tag': !buildTagIconUrl(tag.id) && !buildTagMaterialIcon(tag.id) }"
                      :aria-label="tag.label"
                      :aria-pressed="libraryTagFilters.includes(tag.id)"
                      :data-app-tooltip="tag.label"
                      @click="toggleLibraryTagFilter(tag.id)"
                    >
                      <img v-if="buildTagIconUrl(tag.id)" :src="buildTagIconUrl(tag.id)" alt="">
                      <q-icon v-else-if="buildTagMaterialIcon(tag.id)" :name="buildTagMaterialIcon(tag.id)" class="build-tag-material-glyph" />
                      <span v-else>{{ tag.label }}</span>
                    </DcCompactControl>
                  </div>
                </div>
              </div>
              <div class="build-library-filter-group build-library-budget-group" aria-label="Filtrer par budget">
                <div class="build-library-budget-filters">
                  <div v-for="filter in BUILD_LIBRARY_BUDGET_FILTERS" :key="filter.key" class="build-library-budget-filter">
                    <DcCompactControl
                      type="button"
                      :aria-label="filter.included.label"
                      :aria-pressed="libraryBudgetFilters[filter.key] === 'included'"
                      :data-app-tooltip="filter.included.label"
                      @click="toggleLibraryBudgetFilter(filter.key, 'included')"
                      depth="stacked"
                      class="build-library-budget-button frost-button dc-library-budget-control"
                    >
                      <img :src="buildBudgetIconUrl(filter.included.iconFile)" alt="">
                    </DcCompactControl>
                    <DcCompactControl
                      type="button"
                      :aria-label="filter.excluded.label"
                      :aria-pressed="libraryBudgetFilters[filter.key] === 'excluded'"
                      :data-app-tooltip="filter.excluded.label"
                      @click="toggleLibraryBudgetFilter(filter.key, 'excluded')"
                      depth="stacked"
                      class="build-library-budget-button frost-button dc-library-budget-control"
                    >
                      <img :src="buildBudgetIconUrl(filter.excluded.iconFile)" alt="">
                    </DcCompactControl>
                  </div>
                </div>
              </div>
              <DcCompactControl
                type="button"
                depth="stacked"
                class="build-library-filter-reset frost-button"
                aria-label="Réinitialiser les filtres"
                data-app-tooltip="Réinitialiser les filtres"
                :disabled="!libraryHasActiveFilters"
                @click="clearLibraryFilters"
              >
                <q-icon name="restart_alt" />
              </DcCompactControl>
            </DcCompactRack>
          </div>
        </section>
        <div class="build-library-list">
          <article v-for="entry in filteredSavedBuilds" :key="entry.id" class="saved-build-card frost-subpanel" data-liquid-occluder="opaque" :class="{ active: entry.id === activeBuildId }">
            <button class="saved-build-open" type="button" @click="requestBuildAction({ kind: 'open', buildId: entry.id })">
              <span class="saved-build-updated">{{ formatSavedBuildDate(entry.updatedAt) }}</span>
              <header>
                <img class="saved-build-class-icon" :src="classIconPath(savedBuildClass(entry).symbol)" :alt="savedBuildClass(entry).label">
                <span>
                  <strong>{{ entry.name }}</strong>
                  <small>{{ savedBuildClass(entry).label }} · Niveau {{ entry.state.characterLevel || 1 }}</small>
                </span>
              </header>
              <div class="saved-build-preview" :aria-label="`Équipements de ${entry.name}`">
                <div class="saved-build-slot-stack saved-build-slot-stack-left">
                  <span v-for="slot in leftCharacterSlots" :key="slot.key" class="saved-build-slot frost-control" :title="slot.label">
                    <img v-if="savedBuildSlotItem(entry, slot.key)" :src="imageUrl(savedBuildSlotItem(entry, slot.key)!)" :alt="savedBuildSlotItem(entry, slot.key)!.name">
                  </span>
                </div>
                <div class="saved-build-portrait">
                  <img :src="savedBuildPortraitPath(entry)" :alt="`${savedBuildClass(entry).label}, ${entry.state.gender === 'female' ? 'modèle féminin' : 'modèle masculin'}`">
                </div>
                <div class="saved-build-slot-stack saved-build-slot-stack-right">
                  <span v-for="slot in rightCharacterSlots" :key="slot.key" class="saved-build-slot frost-control" :title="slot.label">
                    <img v-if="savedBuildSlotItem(entry, slot.key)" :src="imageUrl(savedBuildSlotItem(entry, slot.key)!)" :alt="savedBuildSlotItem(entry, slot.key)!.name">
                  </span>
                </div>
                <div class="saved-build-dofus-slots">
                  <span v-for="slot in dofusCharacterSlots" :key="slot.key" class="saved-build-slot frost-control" :title="slot.label">
                    <img v-if="savedBuildSlotItem(entry, slot.key)" :src="imageUrl(savedBuildSlotItem(entry, slot.key)!)" :alt="savedBuildSlotItem(entry, slot.key)!.name">
                  </span>
                </div>
              </div>
              <div class="saved-build-markers">
                <div class="saved-build-marker-line saved-build-personal-tags" :class="{ empty: !entry.tags.length }">
                  <template v-if="entry.tags.length">
                    <span v-for="tag in savedBuildTags(entry)" :key="tag.id" class="saved-build-tag-marker" :title="tag.label">
                      <img v-if="buildTagIconUrl(tag.id)" :src="buildTagIconUrl(tag.id)" alt="">
                      <q-icon v-else-if="buildTagMaterialIcon(tag.id)" :name="buildTagMaterialIcon(tag.id)" />
                      <span v-else>{{ tag.label }}</span>
                    </span>
                  </template>
                  <span v-else class="saved-build-empty-marker">Tags</span>
                </div>
                <div class="saved-build-marker-line saved-build-technical-tags">
                  <span v-for="badge in savedBuildTechnicalBadges(entry)" :key="badge.id" class="saved-build-technical-marker" :class="`tone-${badge.tone}`" :title="badge.label">
                    <img v-if="badge.iconFile" :src="buildBudgetIconUrl(badge.iconFile)" alt="">
                    <q-icon v-else name="auto_fix_high" />
                  </span>
                </div>
              </div>
            </button>
            <div class="saved-build-actions">
              <DcQuasarActionAdapter class="saved-build-menu-trigger" density="dense" dense flat icon="more_horiz" :aria-label="`Options pour ${entry.name}`" tooltip="Options" @click.stop="toggleSavedBuildMenu(entry, $event)" />
            </div>
          </article>
          <p v-if="!sortedSavedBuilds.length" class="build-library-empty">Aucun build enregistré. Sauvegarde ton brouillon pour le retrouver ici.</p>
          <div v-else-if="!filteredSavedBuilds.length" class="build-library-empty">
            <span>Aucun build ne correspond aux filtres sélectionnés.</span>
            <DcQuasarActionAdapter variant="text" dense flat icon="restart_alt" label="Réinitialiser les filtres" aria-label="Réinitialiser les filtres" @click="clearLibraryFilters" />
          </div>
        </div>
      </section>
    </div>

    <div v-if="conditionIssueDialogOpen" class="build-library-backdrop" aria-hidden="true"></div>
    <div v-if="conditionIssueDialogOpen" class="build-library-dialog build-library-overlay" role="presentation" @click.self="conditionIssueDialogOpen = false">
      <DcOverlayDialog ref="conditionIssueDialogElement" class="condition-issues-dialog" role="dialog" aria-modal="true" aria-label="Problèmes de conditions" @click.stop>
        <header class="dc-overlay-dialog__header condition-issues-dialog-head">
          <DcFrostPanel as="div" :surface="false" class="condition-issues-dialog-title">
            <h2>Problèmes de conditions</h2>
          </DcFrostPanel>
          <DcQuasarActionAdapter class="condition-issues-dialog-close" density="dense" dense flat icon="close" aria-label="Fermer les problèmes de conditions" tooltip="Fermer" @click="conditionIssueDialogOpen = false" />
        </header>
        <DcScrollArea class="condition-issues-list" visual-cue="edge-fade" label="Liste des problèmes de conditions">
          <div class="condition-issues-list__content">
            <div
              ref="conditionIssueGridElement"
              class="condition-issues-grid"
              :style="{ '--condition-identity-target': `${conditionIssueGridLayout.identityTarget}px` }"
            >
              <DcFrostPanel
                v-for="(entry, entryIndex) in conditionIssuesForDialog"
                :key="entry.dialogKey"
                as="article"
                :surface="false"
                class="condition-issues-card"
                :style="{
                  '--condition-card-width': `${conditionIssueGridLayout.cardLayouts[entryIndex]?.width ?? 0}px`,
                  '--condition-card-spacer-width': `${conditionIssueGridLayout.cardLayouts[entryIndex]?.identityToConditionsSpace ?? CONDITION_ISSUE_LAYOUT.cardGap}px`,
                }"
              >
                <DcColoredFrost
                  as="div"
                  class="slot-card compact-slot-card condition-issues-card__slot"
                  radius="compact"
                  :profile="slotAccentProfile(entry.item, slotUsesIconDominantProfile(entry.slot))"
                  :accent-level="slotAccentLevel(entry.item, slotUsesIconDominantProfile(entry.slot))"
                  :data-set-id="itemSetIdForItem(entry.item)"
                  :class="{ filled: true }"
                  :aria-label="`${entry.slot.label} : ${entry.item.name}`"
                >
                  <span class="icon-slot-item">
                    <img v-if="imageUrl(entry.item)" :src="imageUrl(entry.item)" :alt="entry.item.name">
                    <span v-else class="image-fallback" aria-hidden="true">{{ entry.item.name.slice(0, 1) }}</span>
                  </span>
                </DcColoredFrost>
                <div class="condition-issues-card__identity">
                  <strong>{{ entry.item.name }}</strong>
                  <small>{{ entry.item.type_name || entry.item.raw_type || 'Type inconnu' }}</small>
                </div>
                <div class="condition-issues-card__conditions" :aria-label="`Conditions invalides de ${entry.item.name}`">
                  <span v-for="(issue, issueIndex) in entry.issues" :key="`${entry.slot.key}-${issue.code}-${issue.operator}-${issue.expected}-${issueIndex}`" class="condition-issues-card__condition">
                    <img v-if="issue.iconFile && overviewIconUrl(issue.iconFile)" :src="overviewIconUrl(issue.iconFile)" alt="">
                    <q-icon v-else name="rule" />
                    <span v-if="conditionIssueExclusiveSetName(issue) !== null" class="condition-expression"><span>{{ issue.label }} :</span> <strong>{{ conditionIssueExclusiveSetName(issue) }}</strong></span>
                    <template v-else>
                      <span class="condition-expression"><span>{{ issue.label }} {{ issue.operator }}</span> <strong>{{ formatEffectNumber(issue.expected) }}</strong></span>
                      <small>({{ formatEffectNumber(issue.actual) }})</small>
                    </template>
                  </span>
                </div>
              </DcFrostPanel>
            </div>
          </div>
        </DcScrollArea>
      </DcOverlayDialog>
    </div>

    <div v-if="buildNameDialogOpen" class="build-library-dialog build-library-overlay" role="presentation" @click.self="cancelBuildNameDialog">
      <section class="build-name-dialog frost-subpanel frost-overlay" data-frost-surface role="dialog" aria-modal="true" :aria-label="buildNameDialogMode === 'rename' ? 'Renommer le build' : 'Nommer le build'" @click.stop>
        <h2>{{ buildNameDialogMode === 'rename' ? 'Renommer le build' : 'Nommer le build' }}</h2>
        <p>{{ buildNameDialogMode === 'rename' ? 'Choisis un nom clair pour retrouver ce build.' : 'Donne un nom à cette version avant de la sauvegarder.' }}</p>
        <input v-model="buildNameDraft" maxlength="80" placeholder="Ex. Iop terre critique" autofocus @keydown.enter.prevent="submitBuildName">
        <footer>
          <q-btn class="frost-subpanel frost-action" data-frost-surface unelevated label="Annuler" @click="cancelBuildNameDialog" />
          <q-btn class="frost-subpanel frost-action" data-frost-surface color="primary" unelevated label="Enregistrer" :disable="!buildNameDraft.trim()" @click="submitBuildName" />
        </footer>
      </section>
    </div>

    <div v-if="unsavedBuildDialogOpen" class="build-library-dialog build-library-overlay" role="presentation" @click.self="resolveUnsavedBuild('cancel')">
      <section class="build-name-dialog unsaved-build-dialog frost-subpanel frost-overlay" data-frost-surface role="dialog" aria-modal="true" aria-label="Modifications non enregistrées" @click.stop>
        <q-icon name="warning_amber" />
        <h2>Modifications non enregistrées</h2>
        <p>Ce build a été modifié. Veux-tu le sauvegarder avant de continuer ?</p>
        <footer>
          <q-btn class="frost-subpanel frost-action" data-frost-surface unelevated label="Annuler" @click="resolveUnsavedBuild('cancel')" />
          <q-btn class="frost-subpanel frost-action" data-frost-surface color="negative" unelevated label="Ignorer" @click="resolveUnsavedBuild('discard')" />
          <q-btn class="frost-subpanel frost-action" data-frost-surface color="primary" unelevated icon="save" label="Sauvegarder" @click="resolveUnsavedBuild('save')" />
        </footer>
      </section>
    </div>

    <div v-if="deleteBuildDialogOpen" class="build-library-dialog build-library-overlay" role="presentation" @click.self="deleteBuildDialogOpen = false">
      <section class="build-name-dialog unsaved-build-dialog frost-subpanel frost-overlay" data-frost-surface role="dialog" aria-modal="true" aria-label="Supprimer le build" @click.stop>
        <q-icon name="delete_forever" color="negative" />
        <h2>Supprimer ce build ?</h2>
        <p>Cette action retire définitivement « {{ buildWorkspace.builds.find((entry) => entry.id === pendingDeleteBuildId)?.name || 'ce build' }} » de la bibliothèque.</p>
        <footer>
          <q-btn class="frost-subpanel frost-action" data-frost-surface unelevated label="Annuler" @click="deleteBuildDialogOpen = false" />
          <q-btn class="frost-subpanel frost-action" data-frost-surface color="negative" unelevated icon="delete" label="Supprimer" @click="deleteSavedBuild" />
        </footer>
      </section>
    </div>

    <div v-if="importBuildDialogOpen && pendingImportedBuild" class="build-library-dialog build-library-overlay" role="presentation" @click.self="resolveBuildImport('cancel')">
      <section class="build-name-dialog unsaved-build-dialog build-import-dialog frost-subpanel frost-overlay" data-frost-surface role="dialog" aria-modal="true" aria-label="Importer un build" @click.stop>
        <h2>Importer « {{ pendingImportedBuild.name }} » ?</h2>
        <p>Ce build sera ajouté à la bibliothèque. Que souhaites-tu faire du build affiché ?</p>
        <footer>
          <q-btn class="frost-subpanel frost-action" data-frost-surface unelevated label="Annuler" @click="resolveBuildImport('cancel')" />
          <q-btn class="frost-subpanel frost-action" data-frost-surface color="negative" unelevated icon="delete_outline" label="Écraser" @click="resolveBuildImport('overwrite')" />
          <q-btn class="frost-subpanel frost-action" data-frost-surface unelevated icon="save" label="Sauvegarder" @click="resolveBuildImport('save')" />
        </footer>
      </section>
    </div>

    <div v-if="activeItemSet" class="item-set-backdrop" aria-hidden="true"></div>
    <div v-if="activeItemSet" class="item-set-dialog dc-geometry-context" :class="{ 'item-set-dialog--replace-child': itemSetOpenedFromReplacement }" :style="uiGeometryStyle" role="presentation" @click.self="guardSurfaceBackdrop('panoplie', $event, closeItemSet)">
      <section ref="activeItemSetDialogCard" class="item-set-dialog-card" data-set-palette :data-set-id="activeItemSet.id" :class="activeItemSetDialogClass" :style="activeItemSetOwnerStyle" role="dialog" aria-modal="true" :aria-label="`Panoplie ${activeItemSet.name}`" @click.stop>
        <DcLiquidOverlay class="item-set-equipment-envelope" :data-dc-overlay-plane="itemSetOpenedFromReplacement ? 'contextual' : undefined" :style="activeItemSetDialogStyle" style="--dc-surface-radius: var(--dc-radius-envelope)">
        <header class="item-set-dialog-head">
          <DcFrostPanel as="div" :surface="false" class="item-set-dialog-title" :aria-label="activeItemSet.name" style="--dc-surface-radius: var(--dc-radius-internal)">
            <h2>{{ activeItemSet.name }}</h2>
          </DcFrostPanel>
          <div class="item-set-dialog-controls">
            <DcQuasarActionAdapter
              class="item-set-dialog-add-selection"
              density="dense"
              dense
              flat
              style="--dc-surface-radius: var(--dc-radius-internal)"
              icon="playlist_add"
              aria-label="Ajouter la sélection"
              tooltip="Ajouter la sélection"
              :disable="!activeItemSetSelectedCount"
              @click="addSelectedItemSetItems"
            />
            <DcQuasarActionAdapter class="item-set-dialog-close" density="dense" dense flat icon="close" aria-label="Fermer la panoplie" style="--dc-surface-radius: var(--dc-radius-internal)" tooltip="Fermer" @click="closeItemSet" />
          </div>
        </header>

        <DcScrollArea class="item-set-dialog-content" visual-cue="edge-fade" label="Sélecteur des équipements">
          <section class="item-set-piece-section" aria-label="Pièces de la panoplie">
            <div class="item-set-piece-grid">
              <DcColoredFrost
                v-for="entry in activeItemSetItems"
                :key="entry.item.id"
                as="button"
                radius="compact"
                :profile="entry.selected ? SET_BONUS_ACCENT_PROFILE : undefined"
                :accent-level="entry.selected ? 'asserted' : undefined"
                class="item-set-piece-card"
                :class="{ selected: entry.selected, equipped: entry.equipped, 'legendary': isLegendaryItem(entry.item), unavailable: !entry.compatible }"
                :data-set-id="activeItemSet.id"
                :data-item-id="entry.item.id"
                type="button"
                :aria-pressed="entry.selected"
                @mouseenter="showItemHoverPreview(entry.item, $event)"
                @mouseleave="hideSlotHoverPreview"
                @click="toggleActiveItemSetItem(entry.item.id)"
              >
                <img v-if="imageUrl(entry.item)" :src="imageUrl(entry.item)" alt="">
                <span v-else class="image-fallback" aria-hidden="true">{{ entry.item.name.slice(0, 1) }}</span>
                <span class="item-set-piece-copy">
                  <strong class="item-set-piece-copy__name dc-type-heading">{{ entry.item.name }}</strong>
                  <span class="item-set-piece-meta dc-type-body">
                    <span class="item-set-piece-meta__details">Niveau {{ entry.item.level || '?' }} · {{ entry.item.type_name || entry.item.raw_type }}</span>
                    <span v-if="entry.equipped" class="item-set-piece-meta__state">· Équipé</span>
                  </span>
                </span>
              </DcColoredFrost>
            </div>
          </section>

        </DcScrollArea>
        </DcLiquidOverlay>
        <DcLiquidOverlay class="item-set-bonus-envelope" :data-dc-overlay-plane="itemSetOpenedFromReplacement ? 'contextual' : undefined" :style="activeItemSetBonusEnvelopeStyle" style="--dc-surface-radius: var(--dc-radius-envelope)">
          <DcScrollArea class="item-set-bonus-scroll" visual-cue="rail" :gap="8" label="Paliers Bonus de panoplie">
          <aside class="item-set-bonus-section" aria-label="Bonus de panoplie">
            <div class="item-set-tier-value-measure" ref="activeItemSetBonusTrackMeasureRoot" aria-hidden="true">
              <span v-for="(value, index) in activeItemSetBonusTrackValues" :key="`${activeItemSetBonusTrackSignature}-${index}`" class="dc-dense-data-value item-set-tier-effect__value" data-tier-value-measure>{{ value }}</span>
            </div>
            <div class="item-set-tier-list" :style="activeItemSetBonusTrackStyle">
              <DcColoredFrost
                v-for="tier in activeItemSetBonusTiers"
                :key="tier.count"
                as="article"
                class="item-set-tier"
                :class="{ active: activeItemSetSelectedCount >= tier.count, inactive: activeItemSetSelectedCount < tier.count }"
                :profile="SET_BONUS_ACCENT_PROFILE"
                :accent-level="activeItemSetSelectedCount >= tier.count ? 'asserted' : 'tinted'"
                radius="compact"
                :data-set-id="activeItemSet.id"
                :data-bonus-tier-count="tier.count"
                :data-bonus-tier-state="activeItemSetSelectedCount >= tier.count ? 'active' : 'inactive'"
              >
                <header>
                  <strong class="dc-dense-data-heading">{{ tier.count }} items</strong>
                </header>
                <div class="item-set-tier-effects">
                  <span
                    v-for="effect in tier.effects"
                    :key="`${tier.count}-${effect.effectId}-${effect.characteristic}`"
                    class="item-set-tier-effect"
                    :class="`tone-${effectToneForValue(effectValue(effect))}`"
                  >
                    <span class="item-set-tier-effect__icon">
                      <img v-if="effectIconUrl(effect)" :src="effectIconUrl(effect)" alt="">
                      <span v-else class="item-set-tier-stat-fallback" aria-hidden="true">•</span>
                    </span>
                    <strong class="dc-dense-data-value item-set-tier-effect__value">{{ setBonusEffectDisplayAmount(effect) }}</strong>
                    <b class="dc-dense-data-label item-set-tier-effect__label">{{ setBonusEffectDisplayName(effect) }}</b>
                  </span>
                </div>
              </DcColoredFrost>
              <p v-if="!activeItemSetBonusTiers.length" class="empty-state compact">Aucun bonus de panoplie disponible.</p>
            </div>
          </aside>
          </DcScrollArea>
        </DcLiquidOverlay>

      </section>
    </div>

    <div v-if="pendingItemSetAddition" class="item-set-conflict-backdrop" aria-hidden="true"></div>
    <div v-if="pendingItemSetAddition" class="item-set-conflict-dialog dc-geometry-context" :class="{ 'conflicts-measured': conflictLayout }" :style="[itemSetConflictDialogStyle, uiGeometryStyle]" role="presentation" @pointerdown.capture="handleItemSetConflictPointerDown" @click.self="guardSurfaceBackdrop('conflicts', $event, cancelItemSetConflictResolution)">
      <DcOverlayDialog :ref="setConflictDialogRoot" class="conflicts-panel" :data-set-id="pendingItemSetSource?.id" data-dc-overlay-plane="contextual" role="dialog" aria-modal="true" aria-label="Choisir quel item garder" style="--dc-surface-radius: var(--dc-radius-envelope)" @click.stop>
        <header class="conflicts-header">
          <DcFrostPanel as="div" :surface="false" class="conflicts-title" aria-label="Choisir quel item garder" style="--dc-surface-radius: var(--dc-radius-internal)">
            <h2>Choisir quel item garder</h2>
          </DcFrostPanel>
          <div class="conflicts-header-actions">
            <DcQuasarActionAdapter class="conflicts-confirm" density="dense" dense flat icon="check" aria-label="Confirmer la sélection" tooltip="Confirmer la sélection" style="--dc-surface-radius: var(--dc-radius-internal)" :disable="!itemSetConflictChoicesComplete" @click="confirmItemSetConflictResolution" />
            <DcQuasarActionAdapter class="conflicts-close" density="dense" dense flat icon="close" aria-label="Annuler l'ajout de la panoplie" tooltip="Annuler l'ajout de la panoplie" style="--dc-surface-radius: var(--dc-radius-internal)" @click="cancelItemSetConflictResolution" />
          </div>
        </header>
        <DcScrollArea class="conflicts-scroll" visual-cue="edge-fade" label="Choix des équipements à conserver">
          <div class="conflicts-content">
          <DcFrostPanel v-if="itemSetRingArbitration" as="section" :surface="false" class="item-set-conflict-row conflicts-ring-section" style="--dc-surface-radius: var(--dc-radius-internal)" role="group" aria-label="Anneaux à conserver" aria-describedby="conflicts-ring-instructions">
            <h3 class="conflicts-group-title dc-type-heading" aria-hidden="true">Anneaux</h3>
            <p id="conflicts-ring-instructions" class="conflicts-ring-instructions item-set-conflict-details-sr-only dc-type-body">Sélectionnez deux anneaux à conserver.</p>
            <div class="conflicts-ring-options" :class="{ 'conflicts-ring-options--four': conflictLayout?.ringColumns === 4 }">
              <DcColoredFrost v-for="candidate in itemSetRingDisplayCandidates" :key="candidate.item.id" as="button" radius="compact" pressable selectable
                :profile="conflictItemAccentProfile(candidate.item, itemSetRingCandidateSlotKey(candidate))"
                :accent-level="conflictItemAccentLevel(candidate.item, itemSetRingCandidateSlotKey(candidate), itemSetRingSelection.includes(candidate.item.id))"
                :selected="itemSetRingSelection.includes(candidate.item.id)"
                :data-set-id="itemSetIdForItem(candidate.item) || undefined"
                class="conflicts-choice" type="button"
                :aria-label="`Retenir ${candidate.item.name}${candidate.sourceSlot ? ` — équipé dans ${replacementDestinationLabel(candidate.sourceSlot)}` : ' — entrant'}`"
                :aria-describedby="itemSetConflictDetailsId(`ring:${candidate.item.id}`)" :data-item-set-ring-id="candidate.item.id"
                :data-item-set-ring-source-slot="candidate.sourceSlot || undefined"
                :data-item-set-ring-slot-key="itemSetRingCandidateSlotKey(candidate)"
                @click="handleItemSetConflictKeyboardClick">
                <span class="item-set-conflict-details-sr-only" :id="itemSetConflictDetailsId(`ring:${candidate.item.id}`)">{{ itemSetConflictAccessibleDetails(candidate.item) }}</span>
                <span v-if="imageUrl(candidate.item)" class="icon-slot-item conflicts-choice-icon"><img :src="imageUrl(candidate.item)" alt=""></span>
                <DcFrostPanel v-else as="span" :surface="false" class="conflicts-choice-media-fallback dc-type-heading" style="--dc-surface-radius: var(--dc-radius-internal)" aria-hidden="true">{{ candidate.item.name.slice(0, 1) }}</DcFrostPanel>
                <span class="item-set-piece-copy">
                  <strong class="equipment-choice-name dc-type-heading">{{ candidate.item.name }}</strong>
                  <span class="item-set-piece-meta dc-type-body">Niveau {{ candidate.item.level || '?' }} · {{ candidate.item.type_name || candidate.item.raw_type }}</span>
                </span>
              </DcColoredFrost>
            </div>
          </DcFrostPanel>
          <div class="item-set-conflict-list">
            <DcFrostPanel v-for="conflict in itemSetAdditionConflicts" :key="conflict.id" as="article" :surface="false" class="item-set-conflict-row" style="--dc-surface-radius: var(--dc-radius-internal)" role="group" :aria-label="`Choix pour ${conflict.item.name} — ${conflict.destinations.map(destination => replacementDestinationLabel(destination.slotKey)).join(' / ')}`" :data-item-set-decision-id="conflict.id" :data-item-set-decision-type="conflict.type">
              <!-- The group name already includes this visible slot label. -->
              <h3 class="conflicts-group-title dc-type-heading" aria-hidden="true">{{ conflict.destinations.map(destination => replacementDestinationLabel(destination.slotKey)).join(' / ') }}</h3>
              <div class="item-set-conflict-options">
                <DcColoredFrost
                  v-for="option in itemSetConflictDisplayOptions(conflict)" :key="option.id"
                  as="button" radius="compact" pressable selectable
                  :profile="itemSetConflictOptionProfile(conflict, option)"
                  :accent-level="itemSetConflictOptionAccentLevel(conflict, option)"
                  :selected="itemSetConflictChoices[conflict.id] === option.id"
                  :data-set-id="itemSetConflictOptionSetId(conflict, option)"
                  class="conflicts-choice"
                  type="button"
                  :disabled="!itemSetOptionAvailable(conflict, option)"
                  :aria-label="itemSetConflictChoiceName(conflict, option)"
                  :aria-describedby="itemSetConflictDetailsId(option.id)"
                  :data-item-set-decision-id="conflict.id"
                  :data-item-set-option-id="option.id"
                  :data-item-set-conflict-choice="option.outcome === 'KEEP' ? 'keep' : 'replace'"
                  :data-item-set-conflict-slot-key="option.slotKey || conflict.destinations[0]?.slotKey"
                  @click="handleItemSetConflictKeyboardClick"
                >
                  <span class="item-set-conflict-details-sr-only" :id="itemSetConflictDetailsId(option.id)">{{ itemSetConflictOptionDetails(conflict, option) }}</span>
                  <template v-for="displayed in itemSetConflictOptionItems(conflict, option)" :key="`${displayed.slotKey}:${displayed.item.id}`">
                    <span v-if="imageUrl(displayed.item)" class="icon-slot-item conflicts-choice-icon"><img :src="imageUrl(displayed.item)" alt=""></span>
                    <DcFrostPanel v-else as="span" :surface="false" class="conflicts-choice-media-fallback dc-type-heading" style="--dc-surface-radius: var(--dc-radius-internal)" aria-hidden="true">{{ displayed.item.name.slice(0, 1) }}</DcFrostPanel>
                    <span class="item-set-piece-copy" :data-conflict-item-id="displayed.item.id" :data-conflict-item-slot-key="displayed.slotKey">
                      <strong class="equipment-choice-name dc-type-heading">{{ displayed.item.name }}</strong>
                      <span class="item-set-piece-meta dc-type-body">Niveau {{ displayed.item.level || '?' }} · {{ displayed.item.type_name || displayed.item.raw_type }}</span>
                    </span>
                  </template>
                </DcColoredFrost>
              </div>
            </DcFrostPanel>
          </div>
          </div>
        </DcScrollArea>
      </DcOverlayDialog>
    </div>

    <div v-if="pendingEquipmentReplacement" class="equipment-replacement-backdrop" aria-hidden="true"></div>
    <div v-if="pendingEquipmentReplacement" class="equipment-replacement-dialog" :style="equipmentReplacementDialogStyle" role="presentation" @click.self="guardSurfaceBackdrop('replace', $event, cancelEquipmentReplacement)">
      <DcLiquidOverlay :ref="setEquipmentReplacementDialogRoot" class="equipment-replacement-card" :class="{ 'equipment-replacement-card--measured': equipmentReplacementLayout }" data-dc-overlay-plane="contextual" :style="{ ...equipmentReplacementDialogStyle, '--dc-surface-radius': 'var(--dc-radius-envelope)' }" role="dialog" aria-modal="true" aria-label="Quel item remplacer ?" @click.stop>
        <header class="equipment-replacement-head">
          <DcFrostPanel as="div" :surface="false" class="equipment-replacement-title" style="--dc-surface-radius: var(--dc-radius-internal)">
            <h2>Quel item remplacer ?</h2>
          </DcFrostPanel>
          <DcQuasarActionAdapter class="item-set-dialog-close" density="dense" flat icon="close" aria-label="Annuler le remplacement" style="--dc-surface-radius: var(--dc-radius-internal)" @click="cancelEquipmentReplacement" />
        </header>

        <div class="equipment-replacement-options">
          <div
            v-for="(candidate, index) in pendingEquipmentReplacement.candidates"
            :key="candidate.slot.key"
            class="equipment-replacement-destination"
            role="group"
            :aria-label="`Destination à remplacer : ${replacementDestinationLabel(candidate.slot)}. Actuellement équipé : ${candidate.existing.name}. Activer la carte pour remplacer cet objet par ${pendingEquipmentReplacement.item.name}.`"
            :data-replace-destination-slot="candidate.slot.key"
            :style="{ gridColumn: String(index * 2 + 1) }"
          >
            <SearchRichItemCard
              class="dc-geometry-context"
              :style="uiGeometryStyle"
              :choice="searchRichChoice(candidate.existing)"
              @equip="chooseEquipmentReplacement(candidate.slot.key)"
              @open-set="openItemSet"
            />
          </div>
        </div>
      </DcLiquidOverlay>
    </div>

    <div v-if="syncVisible" class="sync-dialog catalog-sync-dialog">
      <section class="sync-card sync-progress-card frost-subpanel frost-overlay" data-frost-surface role="status" aria-live="polite">
        <header class="sync-progress-head">
          <div>
            <span>Synchronisation des données DofusDB</span>
            <h2>{{ syncPhase }}</h2>
          </div>
          <strong v-if="!syncExternalWait">{{ syncPercent }}%</strong>
        </header>
        <template v-if="!syncExternalWait">
          <div class="sync-progress-track">
            <span :style="{ width: `${syncPercent}%` }"></span>
          </div>
          <div class="sync-progress-rows">
            <div v-for="task in syncRows" :key="task.key" class="sync-progress-row">
              <span>{{ task.label }}</span>
              <strong>{{ formatQuantity(task.done) }} / {{ formatQuantity(task.total) }}</strong>
            </div>
          </div>
          <div class="sync-progress-details" aria-label="Détails du téléchargement">
            <span v-for="detail in syncDownloadDetails" :key="detail.label">
              {{ detail.label }} :
              <strong>{{ detail.value }}</strong>
            </span>
          </div>
        </template>
        <p v-else>Cette app attend que la synchronisation commune se termine.</p>
      </section>
    </div>

    <div v-if="showAppUpdatePrompt && appUpdate && !syncVisible" class="sync-dialog">
      <section class="sync-card frost-subpanel frost-overlay" data-frost-surface>
        <h2>Mise à jour nécessaire</h2>
        <p>
          La version {{ appUpdate.version }} est disponible. BuildPlanner l'installe maintenant,
          puis redémarre automatiquement.
        </p>
        <p v-if="appUpdateProgress" class="update-progress">{{ appUpdateProgress }}</p>
      </section>
    </div>

    <Teleport to="body">
  <component
    :is="appTooltip.text.includes('\n') ? 'div' : DcTooltip"
    v-if="appTooltip"
    class="app-global-tooltip"
    :class="{ 'frost-tooltip': appTooltip.text.includes('\n'), 'is-rich': appTooltip.text.includes('\n') }"
    role="tooltip"
    @pointerenter="handleAppTooltipPointerEnter"
    @pointerleave="handleAppTooltipPointerLeave"
    :style="appTooltip.canonical
      ? (appTooltipTarget && usesInternalRadiusContextualTooltip(appTooltipTarget) ? { '--dc-surface-radius': 'var(--dc-radius-internal)' } : undefined)
      : { left: `${appTooltip.x}px`, top: `${appTooltip.y}px` }"
  >
    <img v-if="appTooltip.iconUrl" class="app-global-tooltip-icon" :src="appTooltip.iconUrl" alt="">
    <span
      v-for="(line, lineIndex) in appTooltip.text.split('\n')"
      :key="`${lineIndex}-${line}`"
      class="app-global-tooltip-line"
      :class="{ 'is-empty': !line, 'is-heading': tooltipLineIsHeading(line) }"
    >
      <template v-if="!tooltipLineIsHeading(line) && tooltipLineParts(line).value">
        <strong class="app-global-tooltip-value" :class="`tone-${tooltipLineTone(line)}`">{{ tooltipLineParts(line).value }}</strong>
        <span class="app-global-tooltip-source" :class="[tooltipLineSetAccent(line), { legendary: tooltipLineIsLegendary(line) }]" :data-set-id="tooltipLineSetId(line) || undefined">{{ tooltipLineParts(line).source }}</span>
      </template>
      <template v-else>{{ line || '\u00a0' }}</template>
    </span>
  </component>
    </Teleport>

    <Teleport to="body">
      <div v-if="spellSimulatorOpen" class="spell-simulator-overlay" role="dialog" aria-modal="true" aria-label="Simulation des sorts">
        <SpellSimulator :build="build" @close="spellSimulatorOpen = false" />
      </div>
    </Teleport>
  </div>
</template>
