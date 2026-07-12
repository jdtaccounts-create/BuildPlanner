<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { Notify } from 'quasar'
import {
  BUILD_SLOTS,
  buildStats,
  createEmptyBuildState,
  createEquipmentSearchIndex,
  equippedItems,
  itemCompatibleSlots,
  normalizeBuildState,
  searchEquipment,
  selectedSetBonuses,
  slotForKey,
  type BuildStat,
} from './domain/build'
import type { BuildState, CatalogData, CatalogItem, Characteristic } from './domain/types'
import { loadCatalogData } from './data/repository'
import { checkCatalogStatus, ESTIMATED_IMAGE_BYTES, type SyncEndpoint, type SyncProgressEvent } from './data/sync'
import {
  acquireSharedSyncLock,
  heartbeatSharedSyncLock,
  loadCachedImagesForIds,
  loadCharacteristicIcons,
  loadPlannerState,
  loadSharedJson,
  readSharedSyncLock,
  releaseSharedSyncLock,
  savePlannerState,
  type SharedSyncLock,
} from './data/storage'

const data = shallowRef<CatalogData | null>(null)
const characteristics = ref<Characteristic[]>([])
const build = ref<BuildState>(createEmptyBuildState())
const query = ref('')
const searchOpen = ref(false)
const activeSlotKey = ref<string | null>(null)
const theme = ref<'dark' | 'light'>('dark')
const loading = ref(true)
const status = ref('Chargement des données locales...')
const cachedImageUrls = ref<Map<number, string>>(new Map())
const cachedStatIconUrls = ref<Map<string, string>>(new Map())
const appUpdate = shallowRef<any>(null)
const showAppUpdatePrompt = ref(false)
const checkingAppUpdate = ref(false)
const installingAppUpdate = ref(false)
const appUpdateProgress = ref('')
let saveStateTimer: number | undefined

const quantityFormatter = new Intl.NumberFormat('fr-FR')
const byteFormatter = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 1 })
const FORCE_FULL_SYNC_KEY = 'buildplanner-force-full-sync'
const FORCE_FULL_SYNC_PARAM = 'forceFullSync'
const EXTERNAL_SYNC_IDLE_CONFIRM_MS = 3500

type SyncTaskKey = SyncEndpoint | 'images' | 'statIcons'

interface SyncTaskState {
  key: SyncTaskKey
  label: string
  done: number
  total: number
  bytesDone: number
  bytesTotal?: number
}

const syncTaskOrder: SyncTaskKey[] = ['items', 'recipes', 'itemSets', 'characteristics', 'images', 'statIcons']
const syncTaskLabels: Record<SyncTaskKey, string> = {
  items: 'Items',
  recipes: 'Recettes',
  itemSets: 'Panoplies',
  characteristics: 'Stats',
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

const searchIndex = computed(() => data.value ? createEquipmentSearchIndex(data.value.items) : null)
const activeSlot = computed(() => activeSlotKey.value ? slotForKey(activeSlotKey.value) : null)
const searchResults = computed(() => {
  if (!searchIndex.value) return []
  const rows = searchEquipment(searchIndex.value, query.value, 80)
  return activeSlot.value ? rows.filter((item) => activeSlot.value!.accepts(item)) : rows
})
const showSearchResults = computed(() => searchOpen.value && query.value && searchResults.value.length)
const equipped = computed(() => data.value ? equippedItems(data.value, build.value) : [])
const slotItems = computed(() => Object.fromEntries(BUILD_SLOTS.map((slot) => {
  const itemId = build.value.slots[slot.key]
  return [slot.key, itemId && data.value ? data.value.items[String(itemId)] || null : null]
})) as Record<string, CatalogItem | null>)
const setBonuses = computed(() => data.value ? selectedSetBonuses(data.value, equipped.value) : [])
const stats = computed<BuildStat[]>(() => data.value ? buildStats(data.value, build.value, characteristics.value) : [])
const buildLevel = computed(() => equipped.value.reduce((max, item) => Math.max(max, item.level || 0), 0))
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

function formatSigned(value: number): string {
  const rounded = Math.round(value)
  return rounded > 0 ? `+${formatQuantity(rounded)}` : quantityFormatter.format(rounded)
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
    updateSyncTask(event.endpoint, { done: event.done, total: event.total, bytesDone: event.bytesDone })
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
    ...searchResults.value.map((item) => item.id),
    ...equipped.value.map((item) => item.id),
  ].filter((id): id is number => Number.isFinite(id))
}

function visibleIconFiles(): string[] {
  return [...new Set(stats.value.map((stat) => stat.iconFile).filter((file): file is string => Boolean(file)))]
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
  data.value = await loadCatalogData()
  characteristics.value = await loadSharedJson<Characteristic[]>('characteristics').catch(() => []) || []
  await Promise.all([
    ensureVisibleCachedImageUrls(),
    ensureVisibleStatIconUrls(),
  ])
}

async function synchronizeCatalogIfNeeded(): Promise<void> {
  if (!data.value) return
  const force = isForceFullSyncRequested()
  try {
    if (!force) {
      const info = await checkCatalogStatus(data.value)
      if (!info.needsSync) {
        status.value = catalogLoadedStatus()
        return
      }
      status.value = `Mise à jour disponible : ${info.labels.join(', ')}`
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
  return stat.iconFile ? cachedStatIconUrls.value.get(stat.iconFile) || '' : ''
}

function chooseSlotForItem(item: CatalogItem, preferredSlotKey = activeSlotKey.value): string | null {
  const compatible = itemCompatibleSlots(item)
  if (preferredSlotKey && compatible.some((slot) => slot.key === preferredSlotKey)) return preferredSlotKey
  return compatible.find((slot) => !build.value.slots[slot.key])?.key || compatible[0]?.key || null
}

function equipItem(item: CatalogItem, preferredSlotKey = activeSlotKey.value): void {
  const slotKey = chooseSlotForItem(item, preferredSlotKey)
  if (!slotKey) {
    Notify.create({ type: 'warning', message: `${item.name} ne correspond à aucun slot géré pour l'instant.` })
    return
  }
  const next = { ...build.value.slots }
  Object.entries(next).forEach(([key, itemId]) => {
    if (itemId === item.id) next[key] = null
  })
  next[slotKey] = item.id
  build.value = { slots: next }
  activeSlotKey.value = slotKey
  query.value = ''
  searchOpen.value = false
  status.value = `${item.name} équipé dans ${slotForKey(slotKey)?.label || slotKey}`
}

function clearSlot(slotKey: string): void {
  build.value = { slots: { ...build.value.slots, [slotKey]: null } }
}

function clearBuild(): void {
  build.value = createEmptyBuildState()
  status.value = 'Build vidé'
}

function openDofusDb(itemId: number): void {
  window.open(`https://dofusdb.fr/fr/database/object/${itemId}`, '_blank', 'noopener,noreferrer')
}

function toggleTheme(): void {
  theme.value = theme.value === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  localStorage.setItem('buildplanner-theme', theme.value)
}

function persistBuildState(): void {
  void savePlannerState(build.value)
}

watch(build, () => {
  if (saveStateTimer) window.clearTimeout(saveStateTimer)
  saveStateTimer = window.setTimeout(persistBuildState, 120)
}, { deep: true, flush: 'post' })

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

onMounted(async () => {
  window.addEventListener('beforeunload', persistBuildState)
  theme.value = localStorage.getItem('buildplanner-theme') === 'light' ? 'light' : 'dark'
  document.documentElement.dataset.theme = theme.value
  try {
    const loadedFromSharedSync = !isSmokeMode() && await waitForStartupSharedSync()
    if (!loadedFromSharedSync || !data.value) await reloadLocalData()
    build.value = normalizeBuildState(await loadPlannerState().catch(() => null))
    await Promise.all([ensureVisibleCachedImageUrls(), ensureVisibleStatIconUrls()])
    status.value = catalogLoadedStatus()
  } catch (error) {
    status.value = `Chargement impossible : ${String(error)}`
  } finally {
    loading.value = false
  }
  if (!isSmokeMode()) await synchronizeCatalogIfNeeded()
  await checkAppUpdate()
})

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', persistBuildState)
  cachedImageUrls.value.forEach((url) => URL.revokeObjectURL(url))
  cachedStatIconUrls.value.forEach((url) => URL.revokeObjectURL(url))
  if (saveStateTimer) window.clearTimeout(saveStateTimer)
  if (syncHideTimer) window.clearTimeout(syncHideTimer)
})
</script>

<template>
  <div class="app-shell" @click="searchOpen = false">
    <main class="build-workspace">
      <aside class="selection-sidebar glass-surface">
        <section class="selection-top">
          <section class="search-block" @click.stop>
            <q-input
              v-model="query"
              dense
              standout
              clearable
              :placeholder="activeSlot ? `Chercher pour ${activeSlot.label}...` : 'Rechercher un équipement...'"
              @focus="searchOpen = true"
              @update:model-value="searchOpen = true"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
            <div v-if="showSearchResults" class="search-results">
              <button
                v-for="item in searchResults"
                :key="item.id"
                class="search-result"
                type="button"
                @click="equipItem(item)"
              >
                <img v-if="imageUrl(item)" :src="imageUrl(item)" alt="">
                <span v-else class="image-fallback">{{ item.name.slice(0, 1) }}</span>
                <span>
                  <strong>{{ item.name }}</strong>
                  <small>Niv. {{ item.level || '?' }} · {{ item.type_name || item.raw_type }}</small>
                </span>
              </button>
            </div>
          </section>
          <div class="toolbar-row">
            <q-btn dense flat icon="delete_sweep" label="Vider" @click="clearBuild" />
            <q-btn dense flat :icon="theme === 'dark' ? 'light_mode' : 'dark_mode'" @click="toggleTheme" />
          </div>
        </section>
        <section class="build-summary">
          <header class="panel-heading">
            <span>Build</span>
            <h2>{{ equipped.length }}/{{ BUILD_SLOTS.length }} slots</h2>
          </header>
          <p>{{ status }}</p>
          <div class="summary-metrics">
            <span><strong>{{ formatQuantity(buildLevel) }}</strong>Niveau max</span>
            <span><strong>{{ formatQuantity(stats.length) }}</strong>Stats</span>
            <span><strong>{{ formatQuantity(setBonuses.length) }}</strong>Panoplies</span>
          </div>
        </section>
      </aside>

      <section class="build-panel glass-surface">
        <header class="column-heading build-main-heading">
          <div>
            <span>Stuff</span>
            <h2>Équipements</h2>
          </div>
          <q-badge rounded color="primary">{{ equipped.length }}/{{ BUILD_SLOTS.length }}</q-badge>
        </header>
        <div class="slot-grid">
          <article
            v-for="slot in BUILD_SLOTS"
            :key="slot.key"
            class="slot-card"
            :class="{ active: activeSlotKey === slot.key, filled: Boolean(slotItems[slot.key]) }"
            @click="activeSlotKey = slot.key; searchOpen = true"
          >
            <header>
              <span>{{ slot.label }}</span>
              <q-btn
                v-if="slotItems[slot.key]"
                dense
                round
                flat
                icon="close"
                @click.stop="clearSlot(slot.key)"
              />
            </header>
            <button
              v-if="slotItems[slot.key]"
              class="item-card build-item-card"
              type="button"
              @dblclick.stop="openDofusDb(slotItems[slot.key]!.id)"
            >
              <img v-if="imageUrl(slotItems[slot.key])" :src="imageUrl(slotItems[slot.key])" alt="">
              <span v-else class="image-fallback">{{ slotItems[slot.key]!.name.slice(0, 1) }}</span>
              <span class="item-copy">
                <strong>{{ slotItems[slot.key]!.name }}</strong>
                <small>Niv. {{ slotItems[slot.key]!.level || '?' }} · {{ slotItems[slot.key]!.type_name || slotItems[slot.key]!.raw_type }}</small>
              </span>
            </button>
            <div v-else class="empty-slot">Sélectionner</div>
          </article>
        </div>
      </section>

      <aside class="stats-panel glass-surface">
        <header class="column-heading">
          <div>
            <span>Jets max</span>
            <h2>Caractéristiques</h2>
          </div>
          <q-badge rounded color="primary">{{ stats.length }}</q-badge>
        </header>
        <div class="stats-list">
          <p v-if="!stats.length" class="empty-state compact">Aucune stat tant qu'aucun équipement n'est sélectionné.</p>
          <article v-for="stat in stats" :key="stat.characteristicId" class="stat-row">
            <img v-if="statIconUrl(stat)" :src="statIconUrl(stat)" alt="">
            <span v-else class="stat-dot"></span>
            <strong>{{ formatSigned(stat.value) }}</strong>
            <span>{{ stat.name }}</span>
          </article>
        </div>
        <section class="set-bonus-panel">
          <header>
            <span>Panoplies</span>
            <strong>{{ setBonuses.length }}</strong>
          </header>
          <p v-if="!setBonuses.length" class="empty-state compact">Aucun bonus de panoplie actif.</p>
          <article v-for="bonus in setBonuses" :key="bonus.itemSet.id" class="set-bonus-row">
            <strong>{{ bonus.itemSet.name }}</strong>
            <small>{{ bonus.equippedCount }}/{{ bonus.itemCount }} items · {{ bonus.effects.length }} bonus</small>
          </article>
        </section>
      </aside>
    </main>

    <div v-if="syncVisible" class="sync-dialog catalog-sync-dialog">
      <section class="sync-card sync-progress-card glass-surface" role="status" aria-live="polite">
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
      <section class="sync-card glass-surface">
        <h2>Mise à jour nécessaire</h2>
        <p>
          La version {{ appUpdate.version }} est disponible. BuildPlanner l'installe maintenant,
          puis redémarre automatiquement.
        </p>
        <p v-if="appUpdateProgress" class="update-progress">{{ appUpdateProgress }}</p>
      </section>
    </div>
  </div>
</template>
