import { CHARACTER_APPEARANCE_CATALOG } from '../data/generated/characterAppearanceCatalog'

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

export interface CharacterAppearanceSelection {
  bodyId?: number
  headId?: number
  colors?: readonly number[]
}

export interface MountLookSeed {
  mountId: number
  familyId: number | null
  look: string
}

export interface RideMetadata {
  rideId: number
  speciesId: number | null
}

/**
 * Stable input for a character-rendering adapter.  The application can keep
 * using the 2D portrait until a licensed WebGL adapter is available; that
 * adapter receives this same object and can cache by `cacheKey`.
 */
export interface CharacterRenderRequest {
  cacheKey: string
  classKey: string
  gender: CharacterGender
  orientation: number
  equipmentItemIds: number[]
  baseLook: string | null
  mountedLook: string | null
  mountItemId: number | null
}

type CharacterClassKey = keyof typeof CHARACTER_APPEARANCE_CATALOG.classes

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

/** Lists all local body/head variants needed by the future Skin Studio. */
export function characterAppearanceOptions(classKey: string, gender: CharacterGender): {
  bodies: CharacterAppearanceVariant[]
  heads: CharacterAppearanceVariant[]
  defaultColors: number[]
} | null {
  if (!isCharacterClassKey(classKey)) return null
  const appearance = CHARACTER_APPEARANCE_CATALOG.classes[classKey].genders[gender]
  return {
    bodies: appearance.bodyVariants.map((variant) => ({ ...variant, skins: [...variant.skins] })),
    heads: appearance.headVariants.map((variant) => ({ ...variant, skins: [...variant.skins] })),
    defaultColors: [...appearance.colors],
  }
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

/**
 * Certificate items have a complete mount Look in MountsDataRoot.  Ride items
 * are deliberately kept separate: their data identifies a species, but does
 * not yet contain the exact visual variant to mount.
 */
export function mountLookSeed(itemId: number): MountLookSeed | null {
  const entries = CHARACTER_APPEARANCE_CATALOG.mountsByCertificateItemId as Record<string, { mountId: number; familyId: number | null; look: string }>
  const entry = entries[String(itemId)]
  if (!entry) return null
  return {
    mountId: entry.mountId,
    familyId: entry.familyId ?? null,
    look: entry.look,
  }
}

export function rideMetadata(itemId: number): RideMetadata | null {
  const entries = CHARACTER_APPEARANCE_CATALOG.ridesByLinkedItemId as Record<string, { rideId: number; speciesId: number | null }>
  const entry = entries[String(itemId)]
  if (!entry) return null
  return { rideId: entry.rideId, speciesId: entry.speciesId ?? null }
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
): string | null {
  const rider = characterLookString(classKey, gender)
  const mount = mountLookSeed(mountItemId)
  if (!rider || !mount) return null
  const mountInner = mount.look.startsWith('{') && mount.look.endsWith('}')
    ? mount.look.slice(1, -1)
    : mount.look
  const riderInner = rider.slice(1, -1)
  return `{${mountInner}|2@0={${CHARACTER_APPEARANCE_CATALOG.riderBone}|${riderInner.split('|').slice(1).join('|')}}}`
}

/**
 * Creates an adapter-neutral request.  Equipment ids are intentionally kept
 * in the request even though their visual skin mapping is not generated yet:
 * it makes cache invalidation correct from day one and avoids a future UI
 * rewrite when the local equipment catalogue is complete.
 */
export function createCharacterRenderRequest(options: {
  classKey: string
  gender: CharacterGender
  orientation: number
  equipmentItemIds?: readonly number[]
  mountItemId?: number | null
  appearance?: CharacterAppearanceSelection
}): CharacterRenderRequest {
  const equipmentItemIds = [...new Set((options.equipmentItemIds || [])
    .map((itemId) => Number(itemId))
    .filter((itemId) => Number.isInteger(itemId) && itemId > 0))]
    .sort((left, right) => left - right)
  const mountItemId = Number.isInteger(options.mountItemId) && Number(options.mountItemId) > 0
    ? Number(options.mountItemId)
    : null
  const baseLook = characterLookString(options.classKey, options.gender, options.appearance)
  const mountedLook = mountItemId
    ? mountedCharacterLookString(options.classKey, options.gender, mountItemId)
    : null
  const cacheKey = [
    CHARACTER_APPEARANCE_CATALOG.schemaVersion,
    options.classKey,
    options.gender,
    Math.trunc(options.orientation),
    mountItemId || 'none',
    equipmentItemIds.join(',') || 'none',
  ].join(':')

  return {
    cacheKey,
    classKey: options.classKey,
    gender: options.gender,
    orientation: Math.trunc(options.orientation),
    equipmentItemIds,
    baseLook,
    mountedLook,
    mountItemId,
  }
}
