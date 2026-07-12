import type { CatalogData } from '../domain/types'
import { loadStoredCatalog, saveStoredCatalog } from './storage'
import { applyCuratedOverrides } from './curated'

function stripBundledImagePaths(data: CatalogData): { data: CatalogData; changed: boolean } {
  let changed = false
  const items = Object.fromEntries(Object.entries(data.items || {}).map(([id, item]) => {
    if (!item.image_path || item.image_path.startsWith('http://') || item.image_path.startsWith('https://')) return [id, item]
    changed = true
    return [id, { ...item, image_path: '' }]
  }))
  return { data: changed ? { ...data, items } : data, changed }
}

export async function loadCatalogData(): Promise<CatalogData> {
  const stored = await loadStoredCatalog().catch(() => null)
  if (stored) {
    const repaired = stripBundledImagePaths(stored)
    if (repaired.changed) await saveStoredCatalog(repaired.data).catch(() => {})
    return applyCuratedOverrides(repaired.data)
  }
  return applyCuratedOverrides({
    items: {},
    recipes: {},
    itemSets: {},
    metadata: { shared_sync_state: 'bootstrap' },
  })
}
