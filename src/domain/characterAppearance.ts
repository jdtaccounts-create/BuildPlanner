import { CHARACTER_APPEARANCE_CATALOG } from '../data/generated/characterAppearanceCatalog'
import equipmentSkinMap from '../data/external/dofus-forge-character-gear.json'
import petBoneMap from '../data/external/dofus-forge-character-pets.json'
import jondoAppearanceMap from '../data/external/jondoemu-character-appearances.json'
import type { CharacterAppearanceSelection as BuildCharacterAppearanceSelection } from './types'

export type CharacterGender = 'male' | 'female'

export interface CharacterLookSeed {
  boneId: number
  skins: number[]
  indexedColors: number[]
  scale: number
}

export interface CharacterAppearanceVariant {
  id: number
  skins: readonly number[]
  label: string
  order: number
  availableAtCreation: boolean
  payable: boolean
}

export type CharacterAppearanceSelection = BuildCharacterAppearanceSelection

export interface CharacterAppearanceOptions {
  bodies: CharacterAppearanceVariant[]
  heads: CharacterAppearanceVariant[]
  defaultBodyId: number
  defaultHeadId: number
  defaultColors: number[]
}

export interface MountLookSeed {
  mountId: number
  familyId: number | null
  look: string
}

export interface CompanionLookSeed {
  itemId: number
  boneId: number
  scale: number
  indexedColors: number[]
  look: string
}

export interface RideMetadata {
  rideId: number
  speciesId: number | null
}

/** Stable render request shared by the 3D renderer, fallback and cache key. */
export interface CharacterRenderRequest {
  cacheKey: string
  classKey: string
  gender: CharacterGender
  orientation: number
  equipmentItemIds: number[]
  equipmentSkinIds: number[]
  unmappedAppearanceItemIds: number[]
  appearance: CharacterAppearanceSelection | undefined
  baseLook: string | null
  mountedLook: string | null
  mountItemId: number | null
}

type CharacterClassKey = keyof typeof CHARACTER_APPEARANCE_CATALOG.classes
type SkinValue = number | number[]
interface JondoLookRecord {
  b: number
  s?: number
  p?: number
  c?: string
}

const CHARACTER_EQUIPMENT_SKIN_MAP = equipmentSkinMap as Record<string, number>
const CHARACTER_PET_BONE_MAP = petBoneMap as Record<string, { boneId: number; scale: number; colors?: number[] }>
const JONDO_APPEARANCE_MAP = jondoAppearanceMap as {
  skins: Record<string, SkinValue>
  pets: Record<string, JondoLookRecord>
  mounts: Record<string, JondoLookRecord>
}

function equipmentSkinsForItem(itemId: number): number[] {
  const value = JONDO_APPEARANCE_MAP.skins[String(itemId)] ?? CHARACTER_EQUIPMENT_SKIN_MAP[String(itemId)]
  const skins = typeof value === 'number' ? [value] : value || []
  return skins.filter((skinId) => Number.isInteger(skinId) && skinId > 0)
}

/** Decodes JondoEmu's captured packed Look color bytes. */
function colorAssignmentsFromPackedHex(value: string | undefined, inherited: readonly number[] = []): number[] {
  if (!value) return []
  if (value.toLowerCase() === 'portador') return [...inherited]
  if (!/^(?:[\da-f]{2})+$/i.test(value)) return []

  const bytes = value.match(/[\da-f]{2}/gi)?.map((byte) => Number.parseInt(byte, 16)) || []
  const colors: number[] = []
  let current = 0
  let shift = 0
  for (const byte of bytes) {
    current += (byte & 0x7f) * 2 ** shift
    shift += 7
    if (byte & 0x80) {
      if (shift >= 35) return []
      continue
    }
    if (current > 0xffff_ffff) return []
    colors.push(current >>> 0)
    current = 0
    shift = 0
  }
  return shift === 0 ? colors : []
}

function lookColorString(colors: readonly number[]): string {
  return colors.map((value) => `${(value >>> 24) & 0xff}=${value & 0x00ff_ffff}`).join(',')
}

function lookFromJondoRecord(record: JondoLookRecord, inheritedColors: readonly number[] = []): string | null {
  if (!Number.isInteger(record.b) || record.b <= 0) return null
  const skins = Number.isInteger(record.p) && Number(record.p) > 0 ? String(record.p) : ''
  const colors = lookColorString(colorAssignmentsFromPackedHex(record.c, inheritedColors))
  const scale = Number.isInteger(record.s) && Number(record.s) > 0 ? Number(record.s) : 100
  return `{${record.b}|${skins}|${colors}|${scale}}`
}

function isCharacterClassKey(value: string): value is CharacterClassKey {
  return Object.prototype.hasOwnProperty.call(CHARACTER_APPEARANCE_CATALOG.classes, value)
}

function indexedColors(colors: readonly number[]): number[] {
  return colors.map((color, index) => ((index + 1) << 24) | color)
}

function variantsFor(
  variants: readonly CharacterAppearanceVariant[],
  selectedId: number | undefined,
  fallback: CharacterAppearanceVariant,
): CharacterAppearanceVariant {
  return variants.find((variant) => variant.id === selectedId) || fallback
}

function validColors(colors: readonly number[] | undefined, fallback: readonly number[]): readonly number[] {
  if (!colors || colors.length !== fallback.length || colors.some((color) => !Number.isInteger(color) || color < 0 || color > 0x00ff_ffff)) {
    return fallback
  }
  return colors
}

/** Lists the local body/head variants displayed by the appearance editor. */
export function characterAppearanceOptions(classKey: string, gender: CharacterGender): CharacterAppearanceOptions | null {
  if (!isCharacterClassKey(classKey)) return null
  const appearance = CHARACTER_APPEARANCE_CATALOG.classes[classKey].genders[gender]
  return {
    bodies: appearance.bodyVariants.map((variant) => ({ ...variant, skins: [...variant.skins] })),
    heads: appearance.headVariants.map((variant) => ({ ...variant, skins: [...variant.skins] })),
    defaultBodyId: appearance.body.id,
    defaultHeadId: appearance.head.id,
    defaultColors: [...appearance.colors],
  }
}

export function unmappedCharacterAppearanceItemIds(itemIds: readonly number[]): number[] {
  return [...new Set(itemIds
    .map((itemId) => Number(itemId))
    .filter((itemId) => Number.isInteger(itemId) && itemId > 0))]
    .filter((itemId) => !equipmentSkinsForItem(itemId).length
      && !companionLookSeed(itemId)
      && !mountLookSeed(itemId))
}

/** Drops invalid or default values so shares stay compact and class changes stay safe. */
export function normalizeCharacterAppearance(
  classKey: string,
  gender: CharacterGender,
  selection: CharacterAppearanceSelection | undefined,
): CharacterAppearanceSelection | undefined {
  if (!selection) return undefined
  const options = characterAppearanceOptions(classKey, gender)
  if (!options) return undefined

  const normalized: CharacterAppearanceSelection = {}
  const bodyId = Number(selection.bodyId)
  if (Number.isInteger(bodyId)
    && bodyId !== options.defaultBodyId
    && options.bodies.some((variant) => variant.id === bodyId)) {
    normalized.bodyId = bodyId
  }

  const headId = Number(selection.headId)
  if (Number.isInteger(headId)
    && headId !== options.defaultHeadId
    && options.heads.some((variant) => variant.id === headId)) {
    normalized.headId = headId
  }

  const colors = selection.colors
  if (Array.isArray(colors)
    && colors.length === options.defaultColors.length
    && colors.every((color) => Number.isInteger(color) && color >= 0 && color <= 0x00ff_ffff)
    && colors.some((color, index) => color !== options.defaultColors[index])) {
    normalized.colors = [...colors]
  }

  return Object.keys(normalized).length ? normalized : undefined
}

/**
 * Builds the canonical, un-equipped player Look directly from Dofus' local
 * BodiesDataRoot, HeadsDataRoot and BreedsDataRoot exports.
 */
export function characterLookSeed(
  classKey: string,
  gender: CharacterGender,
  selection: CharacterAppearanceSelection = {},
): CharacterLookSeed | null {
  if (!isCharacterClassKey(classKey)) return null
  const appearance = CHARACTER_APPEARANCE_CATALOG.classes[classKey].genders[gender]
  const body = variantsFor(appearance.bodyVariants, selection.bodyId, appearance.body)
  const head = variantsFor(appearance.headVariants, selection.headId, appearance.head)
  return {
    boneId: 1,
    skins: [...body.skins, ...head.skins],
    indexedColors: indexedColors(validColors(selection.colors, appearance.colors)),
    scale: appearance.scale,
  }
}

export function characterLookString(
  classKey: string,
  gender: CharacterGender,
  selection: CharacterAppearanceSelection = {},
): string | null {
  const seed = characterLookSeed(classKey, gender, selection)
  if (!seed) return null
  const colors = seed.indexedColors
    .map((value) => `${(value >>> 24) & 0xff}=${value & 0x00ff_ffff}`)
    .join(',')
  return `{${seed.boneId}|${seed.skins.join(',')}|${colors}|${seed.scale}}`
}

function appendEquipmentSkins(look: string | null, skinIds: readonly number[]): string | null {
  if (!look || !skinIds.length) return look
  const inner = look.startsWith('{') && look.endsWith('}') ? look.slice(1, -1) : look
  const parts = inner.split('|')
  if (parts.length < 4) return look
  const skins = parts[1]!.split(',').filter(Boolean).map(Number)
  parts[1] = [...skins, ...skinIds].join(',')
  return `{${parts.join('|')}}`
}

/**
 * Certificate items have a complete mount Look in MountsDataRoot.  Ride items
 * are deliberately kept separate: their data identifies a species, but does
 * not yet contain the exact visual variant to mount.
 */
export function mountLookSeed(itemId: number, characterColors: readonly number[] = []): MountLookSeed | null {
  const entries = CHARACTER_APPEARANCE_CATALOG.mountsByCertificateItemId as Record<string, { mountId: number; familyId: number | null; look: string }>
  const entry = entries[String(itemId)]
  if (entry) {
    return {
      mountId: entry.mountId,
      familyId: entry.familyId ?? null,
      look: entry.look,
    }
  }

  const external = JONDO_APPEARANCE_MAP.mounts[String(itemId)]
  const look = external ? lookFromJondoRecord(external, characterColors) : null
  return look ? { mountId: itemId, familyId: null, look } : null
}

export function rideMetadata(itemId: number): RideMetadata | null {
  const entries = CHARACTER_APPEARANCE_CATALOG.ridesByLinkedItemId as Record<string, { rideId: number; speciesId: number | null }>
  const entry = entries[String(itemId)]
  if (!entry) return null
  return { rideId: entry.rideId, speciesId: entry.speciesId ?? null }
}

/** Local measured familiar look, with the older dofus-forge table as fallback. */
export function companionLookSeed(itemId: number, characterColors: readonly number[] = []): CompanionLookSeed | null {
  const external = JONDO_APPEARANCE_MAP.pets[String(itemId)]
  if (external && Number.isInteger(external.b) && external.b > 0) {
    const indexedColors = colorAssignmentsFromPackedHex(external.c, characterColors)
    const scale = Number.isInteger(external.s) && Number(external.s) > 0 ? Number(external.s) : 100
    return {
      itemId,
      boneId: external.b,
      scale,
      indexedColors,
      look: `{${external.b}||${lookColorString(indexedColors)}|${scale}}`,
    }
  }

  const entry = CHARACTER_PET_BONE_MAP[String(itemId)]
  if (!entry || !Number.isInteger(entry.boneId) || entry.boneId <= 0) return null
  const indexedColors = Array.isArray(entry.colors)
    ? entry.colors.filter((color) => Number.isInteger(color) && color >= 0 && color <= 0x00ff_ffff)
      .map((color, index) => ((index + 1) << 24) | color)
    : []
  const scale = Number.isInteger(entry.scale) && entry.scale > 0 ? entry.scale : 100
  return {
    itemId,
    boneId: entry.boneId,
    scale,
    indexedColors,
    look: `{${entry.boneId}||${lookColorString(indexedColors)}|${scale}}`,
  }
}

function appendSubEntityLook(look: string | null, category: number, subLook: string | null): string | null {
  if (!look || !subLook) return look
  const inner = look.startsWith('{') && look.endsWith('}') ? look.slice(1, -1) : look
  return `{${inner}${category}@0=${subLook}}`
}

/**
 * Combines a mount root Look with a seated rider.  Category 2 is Dofus'
 * MOUNT_DRIVER binding point; the rider uses the dedicated bone exported in
 * RiderBonesDataRoot rather than the standing character bone.
 */
export function mountedCharacterLookString(
  classKey: string,
  gender: CharacterGender,
  mountItemId: number,
  equipmentSkinIds: readonly number[] = [],
  appearance: CharacterAppearanceSelection = {},
): string | null {
  const rider = appendEquipmentSkins(characterLookString(classKey, gender, appearance), equipmentSkinIds)
  const characterColors = characterLookSeed(classKey, gender, appearance)?.indexedColors || []
  const mount = mountLookSeed(mountItemId, characterColors)
  if (!rider || !mount) return null
  const mountInner = mount.look.startsWith('{') && mount.look.endsWith('}')
    ? mount.look.slice(1, -1)
    : mount.look
  const riderInner = rider.slice(1, -1)
  return `{${mountInner}|2@0={${CHARACTER_APPEARANCE_CATALOG.riderBone}|${riderInner.split('|').slice(1).join('|')}}}`
}

/**
 * Creates a renderer request. Equipment ids remain in the cache key even when
 * the current partial local mapping cannot yet draw every selected item.
 */
export function createCharacterRenderRequest(options: {
  classKey: string
  gender: CharacterGender
  orientation: number
  equipmentItemIds?: readonly number[]
  appearanceItemIds?: readonly number[]
  mountItemId?: number | null
  appearance?: CharacterAppearanceSelection
}): CharacterRenderRequest {
  const equipmentItemIds = [...new Set((options.equipmentItemIds || [])
    .map((itemId) => Number(itemId))
    .filter((itemId) => Number.isInteger(itemId) && itemId > 0))]
    .sort((left, right) => left - right)
  const appearanceItemIds = [...new Set((options.appearanceItemIds || equipmentItemIds)
    .map((itemId) => Number(itemId))
    .filter((itemId) => Number.isInteger(itemId) && itemId > 0))]
  const equipmentSkinIds = [...new Set(appearanceItemIds
    .flatMap(equipmentSkinsForItem))]
  const unmappedAppearanceItemIds = unmappedCharacterAppearanceItemIds(appearanceItemIds)
  const appearance = normalizeCharacterAppearance(options.classKey, options.gender, options.appearance)
  const characterColors = characterLookSeed(options.classKey, options.gender, appearance)?.indexedColors || []
  const mountItemId = Number.isInteger(options.mountItemId) && Number(options.mountItemId) > 0
    ? Number(options.mountItemId)
    : null
  const mount = mountItemId ? mountLookSeed(mountItemId, characterColors) : null
  const companion = mountItemId && !mount ? companionLookSeed(mountItemId, characterColors) : null
  const baseLook = appendSubEntityLook(appendEquipmentSkins(
    characterLookString(options.classKey, options.gender, appearance),
    equipmentSkinIds,
  ), 1, companion?.look || null)
  const mountedLook = mountItemId && mount
    ? mountedCharacterLookString(options.classKey, options.gender, mountItemId, equipmentSkinIds, appearance)
    : null
  const appearanceKey = appearance
    ? `${appearance.bodyId ?? 'd'}:${appearance.headId ?? 'd'}:${appearance.colors?.join('.') ?? 'd'}`
    : 'default'
  const cacheKeyParts = [
    CHARACTER_APPEARANCE_CATALOG.schemaVersion,
    options.classKey,
    options.gender,
    Math.trunc(options.orientation),
    mountItemId || 'none',
    equipmentItemIds.join(',') || 'none',
  ]
  if (appearance) cacheKeyParts.push(`appearance-${appearanceKey}`)
  const cacheKey = cacheKeyParts.join(':')

  return {
    cacheKey,
    classKey: options.classKey,
    gender: options.gender,
    orientation: Math.trunc(options.orientation),
    equipmentItemIds,
    equipmentSkinIds,
    unmappedAppearanceItemIds,
    appearance,
    baseLook,
    mountedLook,
    mountItemId,
  }
}
