import { BUILD_LIBRARY_VERSION } from '../domain/library'
import type { BuildLibraryWorkspace, BuildState, CatalogData } from '../domain/types'

const DB_NAME = 'buildplanner'
const DB_VERSION = 2
const STORE_NAME = 'json'
const IMAGE_STORE_NAME = 'images'
export const BUILD_LIBRARY_STORAGE_KEY = 'buildplanner-library-workspace'
const BUILDPLANNER_SETTING_KEYS = new Set(['spell-applied-buffs', 'spell-applied-build-modifiers'])
const SHARED_JSON_KEYS = new Set([
  'catalog',
  'failed-images',
  'characteristics',
  'effects',
  'characteristic-icons',
  'characteristic-icon-aliases',
  'sync-manifest',
])

type SharedImageRow = {
  item_id: number
  bytes: number[]
}

type SharedAssetRow = {
  file: string
  bytes: number[]
}

export interface SharedSyncLock {
  app: string
  pid: number
  started_at: number
  heartbeat_at: number
  phase: string
}

export interface SharedSyncLockStatus {
  acquired: boolean
  lock: SharedSyncLock | null
}

function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window
}

function canUseDevSharedData(): boolean {
  try {
    if (sessionStorage.getItem('buildplanner-smoke-mode') === '1') return false
  } catch {
    // Ignore unavailable session storage.
  }
  return !isTauriRuntime() && Boolean(import.meta.env.DEV)
}

async function invokeShared<T>(command: string, args?: Record<string, unknown>): Promise<T> {
  const { invoke } = await import('@tauri-apps/api/core')
  return invoke<T>(command, args)
}

function bytesToBlob(bytes: number[]): Blob {
  return new Blob([new Uint8Array(bytes)], { type: 'image/png' })
}

async function loadDevSharedJson<T>(key: string): Promise<T | null> {
  if (!canUseDevSharedData()) return null
  const response = await fetch(`/__dofus-companion/${key}.json`, { cache: 'no-store' }).catch(() => null)
  if (!response?.ok) return null
  return response.json() as Promise<T>
}

async function loadDevSharedImage(path: string): Promise<Blob | null> {
  if (!canUseDevSharedData()) return null
  const response = await fetch(path, { cache: 'no-store' }).catch(() => null)
  if (!response?.ok) return null
  return response.blob()
}

export function usesSharedTauriStorage(): boolean {
  return isTauriRuntime()
}

export async function readSharedSyncLock(): Promise<SharedSyncLock | null> {
  if (!isTauriRuntime()) return null
  return invokeShared<SharedSyncLock | null>('read_shared_sync_lock')
}

export async function acquireSharedSyncLock(app: string, phase: string): Promise<SharedSyncLockStatus> {
  if (!isTauriRuntime()) return { acquired: true, lock: null }
  return invokeShared<SharedSyncLockStatus>('acquire_shared_sync_lock', { app, phase })
}

export async function heartbeatSharedSyncLock(app: string, phase: string): Promise<SharedSyncLock | null> {
  if (!isTauriRuntime()) return null
  return invokeShared<SharedSyncLock | null>('heartbeat_shared_sync_lock', { app, phase })
}

export async function releaseSharedSyncLock(): Promise<void> {
  if (!isTauriRuntime()) return
  await invokeShared('release_shared_sync_lock')
}

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) request.result.createObjectStore(STORE_NAME)
      if (!request.result.objectStoreNames.contains(IMAGE_STORE_NAME)) request.result.createObjectStore(IMAGE_STORE_NAME)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

async function load<T>(key: string): Promise<T | null> {
  const database = await openDatabase()
  return new Promise<T | null>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(key)
    request.onsuccess = () => resolve((request.result as T | undefined) || null)
    request.onerror = () => reject(request.error)
    transaction.oncomplete = () => database.close()
  })
}

async function save<T>(key: string, value: T): Promise<void> {
  const database = await openDatabase()
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put(value, key)
    transaction.oncomplete = () => { database.close(); resolve() }
    transaction.onerror = () => reject(transaction.error)
  })
}

export async function saveBuildPlannerSetting(key: string, value: unknown): Promise<void> {
  if (!BUILDPLANNER_SETTING_KEYS.has(key)) throw new Error('Clé de préférence BuildPlanner non autorisée')
  await save(key, value)
}

export async function loadSharedJson<T>(key: string): Promise<T | null> {
  if (!SHARED_JSON_KEYS.has(key)) throw new Error('Clé de données communes non autorisée')
  if (isTauriRuntime()) {
    const text = await invokeShared<string | null>('read_shared_json', { key })
    return text ? JSON.parse(text) as T : null
  }
  const devValue = await loadDevSharedJson<T>(key)
  if (devValue) return devValue
  return load<T>(key)
}

export async function loadBuildPlannerSetting<T>(key: string): Promise<T | null> {
  if (!BUILDPLANNER_SETTING_KEYS.has(key)) throw new Error('Clé de préférence BuildPlanner non autorisée')
  const stored = await load<T>(key)
  if (stored !== null || !isTauriRuntime()) return stored

  const text = await invokeShared<string | null>('read_legacy_buildplanner_json', { key })
  if (!text) return null
  const value = JSON.parse(text) as T
  await save(key, value)
  return value
}

export async function loadStoredCatalog(): Promise<CatalogData | null> {
  if (isTauriRuntime()) {
    const text = await invokeShared<string | null>('read_shared_json', { key: 'catalog' })
    return text ? JSON.parse(text) as CatalogData : null
  }
  const devValue = await loadDevSharedJson<CatalogData>('catalog')
  if (devValue) return devValue
  return load('catalog')
}

export async function loadCachedImagesForIds(itemIds: Iterable<number>): Promise<Array<{ itemId: number; blob: Blob }>> {
  const ids = [...new Set([...itemIds].map(Number).filter(Number.isFinite))]
  if (!ids.length) return []
  if (isTauriRuntime()) {
    const rows = await invokeShared<SharedImageRow[]>('read_shared_images', { itemIds: ids })
    return rows.map((row) => ({ itemId: row.item_id, blob: bytesToBlob(row.bytes) }))
  }
  const database = await openDatabase()
  return new Promise<Array<{ itemId: number; blob: Blob }>>((resolve, reject) => {
    const transaction = database.transaction(IMAGE_STORE_NAME, 'readonly')
    const store = transaction.objectStore(IMAGE_STORE_NAME)
    const rows: Array<{ itemId: number; blob: Blob }> = []
    let pending = ids.length
    for (const itemId of ids) {
      const request = store.get(itemId)
      request.onsuccess = () => {
        if (request.result instanceof Blob) rows.push({ itemId, blob: request.result })
        pending -= 1
        if (pending === 0) resolve(rows)
      }
      request.onerror = () => reject(request.error)
    }
    transaction.oncomplete = () => database.close()
    transaction.onerror = () => reject(transaction.error)
  }).then(async (rows) => {
    const loadedIds = new Set(rows.map((row) => row.itemId))
    const missing = ids.filter((itemId) => !loadedIds.has(itemId))
    if (!missing.length) return rows
    const devRows = await Promise.all(missing.map(async (itemId) => {
      const blob = await loadDevSharedImage(`/__dofus-companion/images/items/${itemId}.png`)
      return blob ? { itemId, blob } : null
    }))
    return [...rows, ...devRows.filter((row): row is { itemId: number; blob: Blob } => Boolean(row))]
  })
}

export async function loadCharacteristicIcons(files: Iterable<string>): Promise<Array<{ file: string; blob: Blob }>> {
  const uniqueFiles = [...new Set([...files].filter(Boolean))]
  if (!uniqueFiles.length) return []
  if (isTauriRuntime()) {
    const rows = await invokeShared<SharedAssetRow[]>('read_shared_characteristic_icons', { files: uniqueFiles })
    return rows.map((row) => ({ file: row.file, blob: bytesToBlob(row.bytes) }))
  }
  const rows = await Promise.all(uniqueFiles.map(async (file) => {
    const blob = await loadDevSharedImage(`/__dofus-companion/stat-icons/${encodeURIComponent(file)}`)
    return blob ? { file, blob } : null
  }))
  return rows.filter((row): row is { file: string; blob: Blob } => Boolean(row))
}

export async function loadEffectIcons(files: Iterable<string>): Promise<Array<{ file: string; blob: Blob }>> {
  const uniqueFiles = [...new Set([...files].filter(Boolean))]
  if (!uniqueFiles.length) return []
  if (isTauriRuntime()) {
    const rows = await invokeShared<SharedAssetRow[]>('read_shared_effect_icons', { files: uniqueFiles })
    return rows.map((row) => ({ file: row.file, blob: bytesToBlob(row.bytes) }))
  }
  const rows = await Promise.all(uniqueFiles.map(async (file) => {
    const blob = await loadDevSharedImage(`/__dofus-companion/effect-icons/${encodeURIComponent(file)}`)
    return blob ? { file, blob } : null
  }))
  return rows.filter((row): row is { file: string; blob: Blob } => Boolean(row))
}

export async function loadPlannerState(): Promise<BuildState | null> {
  try {
    return JSON.parse(localStorage.getItem('buildplanner-state') || 'null')
  } catch {
    return null
  }
}

export async function savePlannerState(state: BuildState): Promise<void> {
  localStorage.setItem('buildplanner-state', JSON.stringify(state))
}

type BuildLibraryStorage = Pick<Storage, 'getItem' | 'setItem'>

export async function loadBuildLibraryWorkspace(storage: BuildLibraryStorage = localStorage): Promise<BuildLibraryWorkspace | null> {
  const serialized = storage.getItem(BUILD_LIBRARY_STORAGE_KEY)
  if (serialized === null) return null

  const parsed: unknown = JSON.parse(serialized)
  if (!parsed || typeof parsed !== 'object') throw new Error('Bibliothèque de builds locale invalide')
  const version = (parsed as { version?: unknown }).version
  if (version !== BUILD_LIBRARY_VERSION) {
    throw new Error(`Version de bibliothèque de builds non prise en charge : ${String(version)}`)
  }
  return parsed as BuildLibraryWorkspace
}

export async function saveBuildLibraryWorkspace(workspace: BuildLibraryWorkspace, storage: BuildLibraryStorage = localStorage): Promise<void> {
  storage.setItem(BUILD_LIBRARY_STORAGE_KEY, JSON.stringify(workspace))
}

