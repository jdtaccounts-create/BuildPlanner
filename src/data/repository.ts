import type { CatalogData } from '../domain/types'
import { loadStoredCatalog } from './storage'
import { applyCuratedOverrides } from './curated'

function stripBundledImagePaths(data: CatalogData): CatalogData {
  const items = Object.fromEntries(Object.entries(data.items || {}).map(([id, item]) => {
    if (!item.image_path || item.image_path.startsWith('http://') || item.image_path.startsWith('https://')) return [id, item]
    return [id, { ...item, image_path: '' }]
  }))
  return { ...data, items }
}

export async function loadCatalogData(): Promise<CatalogData> {
  const stored = await loadStoredCatalog().catch(() => null)
  if (stored) {
    const repaired = stripBundledImagePaths(stored)
    return applyCuratedOverrides(repaired)
  }
  return applyCuratedOverrides({
    items: {},
    recipes: {},
    itemSets: {},
    metadata: { shared_sync_state: 'bootstrap' },
  })
}
