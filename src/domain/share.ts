import { createEmptyBuildState, normalizeBuildState } from './build'
import { normalizeBuildTags } from './library'
import type { BuildState, BuildTagId } from './types'

export const BUILD_SHARE_PREFIX = 'BP1.'

export interface BuildSharePayload {
  version: 1
  name: string
  tags: BuildTagId[]
  state: BuildState
}

interface BuildShareWire {
  version: 1
  name: string
  tags: BuildTagId[]
  state?: BuildState
  s?: Record<string, unknown>
}

function normalizedName(value: unknown): string {
  const name = typeof value === 'string' ? value.trim().replace(/\s+/g, ' ') : ''
  return (name || 'Build importé').slice(0, 80)
}

function encodeBase64Url(value: string): string {
  const bytes = new TextEncoder().encode(value)
  let binary = ''
  for (let index = 0; index < bytes.length; index += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000))
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function decodeBase64Url(value: string): string | null {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) return null
  try {
    const padded = `${value}${'='.repeat((4 - (value.length % 4)) % 4)}`.replace(/-/g, '+').replace(/_/g, '/')
    const binary = atob(padded)
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  } catch {
    return null
  }
}

export function createBuildSharePayload(name: string, state: BuildState, tags: BuildTagId[] = []): BuildSharePayload {
  return {
    version: 1,
    name: normalizedName(name),
    tags: normalizeBuildTags(tags),
    state: normalizeBuildState(state),
  }
}

function recordDifferences(source: Record<string, unknown> | undefined, defaults: Record<string, unknown> | undefined): Record<string, unknown> {
  return Object.fromEntries(Object.entries(source || {}).filter(([key, value]) => value !== defaults?.[key]))
}

function compactState(state: BuildState): Record<string, unknown> {
  const normalized = normalizeBuildState(state)
  const empty = createEmptyBuildState()
  const slots = Object.fromEntries(Object.entries(normalized.slots).filter(([, itemId]) => itemId !== null))
  const itemForgemagie = Object.fromEntries(Object.entries(normalized.itemForgemagie || {}).filter(([, entries]) => Object.keys(entries).length))
  const compact: Record<string, unknown> = {}
  if (Object.keys(slots).length) compact.s = slots
  if (normalized.characterLevel !== empty.characterLevel) compact.l = normalized.characterLevel
  if (normalized.classKey !== empty.classKey) compact.c = normalized.classKey
  if (normalized.gender !== empty.gender) compact.g = normalized.gender
  if (normalized.orientation !== empty.orientation) compact.o = normalized.orientation
  if (normalized.characterAppearance) {
    const appearance: Record<string, unknown> = {}
    if (normalized.characterAppearance.bodyId !== undefined) appearance.b = normalized.characterAppearance.bodyId
    if (normalized.characterAppearance.headId !== undefined) appearance.h = normalized.characterAppearance.headId
    if (normalized.characterAppearance.colors !== undefined) appearance.c = normalized.characterAppearance.colors
    if (Object.keys(appearance).length) compact.v = appearance
  }
  const allocation = recordDifferences(normalized.characteristicAllocation, empty.characteristicAllocation)
  const scroll = recordDifferences(normalized.characteristicScroll, empty.characteristicScroll)
  const exotics = recordDifferences(normalized.exoticBonuses, empty.exoticBonuses)
  if (Object.keys(allocation).length) compact.a = allocation
  if (Object.keys(scroll).length) compact.p = scroll
  if (Object.keys(exotics).length) compact.e = exotics
  if (Object.keys(itemForgemagie).length) compact.f = itemForgemagie
  return compact
}

function expandedCompactState(source: unknown): BuildState {
  if (!source || typeof source !== 'object') return createEmptyBuildState()
  const compact = source as Record<string, unknown>
  const appearance = compact.v && typeof compact.v === 'object' ? compact.v as Record<string, unknown> : undefined
  return normalizeBuildState({
    slots: compact.s as BuildState['slots'],
    characterLevel: compact.l as number | undefined,
    classKey: compact.c as string | undefined,
    gender: compact.g as BuildState['gender'],
    orientation: compact.o as number | undefined,
    characterAppearance: appearance ? {
      bodyId: appearance.b as number | undefined,
      headId: appearance.h as number | undefined,
      colors: Array.isArray(appearance.c) ? appearance.c as number[] : undefined,
    } : undefined,
    characteristicAllocation: compact.a as BuildState['characteristicAllocation'],
    characteristicScroll: compact.p as BuildState['characteristicScroll'],
    exoticBonuses: compact.e as BuildState['exoticBonuses'],
    itemForgemagie: compact.f as BuildState['itemForgemagie'],
  })
}

export function encodeBuildShare(payload: BuildSharePayload): string {
  const normalized = createBuildSharePayload(payload.name, payload.state, payload.tags)
  const wire: BuildShareWire = {
    version: 1,
    name: normalized.name,
    tags: normalized.tags,
    s: compactState(normalized.state),
  }
  return `${BUILD_SHARE_PREFIX}${encodeBase64Url(JSON.stringify(wire))}`
}

export function decodeBuildShare(code: string): BuildSharePayload | null {
  const normalizedCode = code.trim()
  if (!normalizedCode.startsWith(BUILD_SHARE_PREFIX)) return null
  const decoded = decodeBase64Url(normalizedCode.slice(BUILD_SHARE_PREFIX.length))
  if (!decoded) return null
  try {
    const source = JSON.parse(decoded) as BuildShareWire
    if (!source || source.version !== 1 || (!source.state && !source.s)) return null
    const state = source.state && typeof source.state === 'object' ? source.state : expandedCompactState(source.s)
    return createBuildSharePayload(source.name || '', state, Array.isArray(source.tags) ? source.tags : [])
  } catch {
    return null
  }
}
