import { createEmptyBuildState, normalizeBuildState } from './build'
import type { BuildLibraryWorkspace, BuildState, BuildTagId, SavedBuild } from './types'

export const BUILD_LIBRARY_VERSION = 1

export const BUILD_TAG_GROUPS: Array<{ id: string; label: string; tags: Array<{ id: BuildTagId; label: string }> }> = [
  {
    id: 'elements',
    label: 'Éléments',
    tags: [
      { id: 'earth', label: 'Terre' },
      { id: 'fire', label: 'Feu' },
      { id: 'water', label: 'Eau' },
      { id: 'air', label: 'Air' },
    ],
  },
  {
    id: 'orientation',
    label: 'Orientation',
    tags: [
      { id: 'tank', label: 'Tank' },
      { id: 'distance', label: 'Distance' },
      { id: 'melee', label: 'Mêlée' },
      { id: 'critical', label: 'Critique' },
      { id: 'ap-withdrawal', label: 'Retrait PA' },
      { id: 'mp-withdrawal', label: 'Retrait PM' },
      { id: 'healing', label: 'Soin' },
      { id: 'dodge', label: 'Fuite' },
      { id: 'tackle', label: 'Tacle' },
      { id: 'pushback', label: 'Do poussée' },
      { id: 'initiative', label: 'Initiative' },
      { id: 'pods', label: 'Pods' },
    ],
  },
  {
    id: 'usage',
    label: 'Usage',
    tags: [
      { id: 'pvm', label: 'PvM' },
      { id: 'pvp', label: 'PvP' },
    ],
  },
]

const BUILD_TAG_IDS = new Set<BuildTagId>([
  ...BUILD_TAG_GROUPS.flatMap((group) => group.tags.map((tag) => tag.id)),
  'multi',
])

const ELEMENT_BUILD_TAG_IDS = new Set<BuildTagId>(['earth', 'fire', 'water', 'air'])

function normalizedName(value: unknown, fallback = 'Build sans nom'): string {
  const name = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
  return (name || fallback).slice(0, 80)
}

function normalizedDate(value: unknown, fallback: string): string {
  return typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : fallback
}

export function normalizeBuildTags(value: unknown): BuildTagId[] {
  if (!Array.isArray(value)) return []
  const seen = new Set<BuildTagId>()
  return value.flatMap((entry) => {
    const tag = typeof entry === 'string' ? entry.trim() as BuildTagId : null
    if (!tag || !BUILD_TAG_IDS.has(tag) || seen.has(tag)) return []
    seen.add(tag)
    return [tag]
  })
}

export function buildDisplayTags(value: BuildTagId[]): BuildTagId[] {
  const selected = normalizeBuildTags(value).filter((tag) => tag !== 'multi')
  const elementCount = selected.filter((tag) => ELEMENT_BUILD_TAG_IDS.has(tag)).length
  return elementCount >= 2 ? [...selected, 'multi'] : selected
}

function normalizedEntry(value: unknown, index: number, fallbackDate: string): SavedBuild | null {
  if (!value || typeof value !== 'object') return null
  const entry = value as Partial<SavedBuild>
  const id = typeof entry.id === 'string' ? entry.id.trim() : ''
  if (!id) return null
  return {
    id,
    name: normalizedName(entry.name, `Build ${index + 1}`),
    tags: normalizeBuildTags(entry.tags),
    state: normalizeBuildState(entry.state),
    createdAt: normalizedDate(entry.createdAt, fallbackDate),
    updatedAt: normalizedDate(entry.updatedAt, fallbackDate),
  }
}

export function createBuildLibraryWorkspace(draft: BuildState = createEmptyBuildState()): BuildLibraryWorkspace {
  return {
    version: BUILD_LIBRARY_VERSION,
    activeBuildId: null,
    draft: normalizeBuildState(draft),
    builds: [],
  }
}

export function normalizeBuildLibraryWorkspace(value: unknown, fallbackDraft?: BuildState): BuildLibraryWorkspace {
  const fallback = createBuildLibraryWorkspace(fallbackDraft)
  if (!value || typeof value !== 'object') return fallback
  const workspace = value as Partial<BuildLibraryWorkspace>
  const now = new Date(0).toISOString()
  const buildIds = new Set<string>()
  const builds = Array.isArray(workspace.builds)
    ? workspace.builds.flatMap((entry, index) => {
      const normalized = normalizedEntry(entry, index, now)
      if (!normalized || buildIds.has(normalized.id)) return []
      buildIds.add(normalized.id)
      return [normalized]
    })
    : []
  const activeBuildId = typeof workspace.activeBuildId === 'string' && buildIds.has(workspace.activeBuildId)
    ? workspace.activeBuildId
    : null
  return {
    version: BUILD_LIBRARY_VERSION,
    activeBuildId,
    draft: normalizeBuildState(workspace.draft ?? fallback.draft),
    builds,
  }
}

export function cloneBuildState(state: BuildState): BuildState {
  return normalizeBuildState(state)
}

export function sameBuildState(left: BuildState, right: BuildState): boolean {
  return JSON.stringify(normalizeBuildState(left)) === JSON.stringify(normalizeBuildState(right))
}

export function createSavedBuild(id: string, name: string, state: BuildState, now: string, tags: BuildTagId[] = []): SavedBuild {
  return {
    id,
    name: normalizedName(name),
    tags: normalizeBuildTags(tags),
    state: cloneBuildState(state),
    createdAt: now,
    updatedAt: now,
  }
}

export function renameSavedBuild(build: SavedBuild, name: string, now: string): SavedBuild {
  return { ...build, name: normalizedName(name, build.name), updatedAt: now }
}

export function updateSavedBuild(build: SavedBuild, state: BuildState, now: string): SavedBuild {
  return { ...build, state: cloneBuildState(state), updatedAt: now }
}

export function updateSavedBuildTags(build: SavedBuild, tags: BuildTagId[], now: string): SavedBuild {
  return { ...build, tags: normalizeBuildTags(tags), updatedAt: now }
}
