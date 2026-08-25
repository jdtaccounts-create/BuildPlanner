import assert from 'node:assert/strict'
import test from 'node:test'
import { characterAppearanceOptions, characterLookSeed, characterLookString, createCharacterRenderRequest, mountLookSeed, mountedCharacterLookString, rideMetadata } from '../src/domain/characterAppearance'
import { CHARACTER_APPEARANCE_CATALOG } from '../src/data/generated/characterAppearanceCatalog'

test('builds an offline base Look for every playable class and gender', () => {
  assert.equal(Object.keys(CHARACTER_APPEARANCE_CATALOG.classes).length, 19)
  for (const classKey of Object.keys(CHARACTER_APPEARANCE_CATALOG.classes)) {
    for (const gender of ['male', 'female'] as const) {
      const seed = characterLookSeed(classKey, gender)
      assert.ok(seed)
      assert.equal(seed.boneId, 1)
      assert.ok(seed.skins.length >= 2)
      assert.equal(seed.indexedColors.length, 6)
      assert.ok(seed.scale > 0)
      assert.match(characterLookString(classKey, gender) || '', /^\{1\|.+\|.+\|\d+\}$/)
    }
  }
})

test('exposes bodies, faces and six-color palettes for the future Skin Studio', () => {
  const options = characterAppearanceOptions('sram', 'female')
  assert.ok(options)
  assert.ok(options.bodies.length > 0)
  assert.ok(options.heads.length > 1)
  assert.equal(options.defaultColors.length, 6)

  const alternateHead = options.heads.at(-1)!
  const defaultLook = characterLookString('sram', 'female')
  const selectedLook = characterLookString('sram', 'female', { headId: alternateHead.id })
  assert.notEqual(selectedLook, defaultLook)
})

test('uses all eight Dofus directions and keeps equipment changes cache-safe', () => {
  const request = createCharacterRenderRequest({
    classKey: 'sram',
    gender: 'female',
    orientation: 7,
    equipmentItemIds: [25379, 14076, 15242, 14076],
  })
  assert.equal(request.orientation, 7)
  assert.deepEqual(request.equipmentItemIds, [14076, 15242, 25379])
  assert.match(request.cacheKey, /:7:none:14076,15242,25379$/)
})

test('keeps the distinction between full mount Looks and ride species metadata', () => {
  const mount = mountLookSeed(7807)
  assert.ok(mount)
  assert.match(mount.look, /^\{\d+\|/)

  const ride = rideMetadata(33020)
  assert.deepEqual(ride, { rideId: 3, speciesId: 1 })
  assert.equal(mountLookSeed(33020), null)
})

test('mounts a seated rider through Dofus MOUNT_DRIVER category', () => {
  const look = mountedCharacterLookString('sram', 'female', 7807)
  assert.ok(look)
  assert.match(look, /\|2@0=\{2\|/)
})
