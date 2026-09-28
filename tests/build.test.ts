import test from 'node:test'
import assert from 'node:assert/strict'
import { buildConstraints, buildSetProgress, buildStats, characterBaseHitPoints, characteristicAllocationCost, characteristicAllocationTotal, characteristicPointsForLevel, characteristicThresholdBonus, createEmptyBuildState, createEquipmentSearchIndex, itemCompatibleSlots, itemEffectKey, itemForgemagieExoticKey, normalizeBuildState, replaceBuildItemInSlot, resolveEquipmentSlot, searchEquipment } from '../src/domain/build'
import { buildDisplayTags, createBuildLibraryWorkspace, createSavedBuild, normalizeBuildLibraryWorkspace, sameBuildState, updateSavedBuild, updateSavedBuildTags } from '../src/domain/library'
import { BUILD_SHARE_PREFIX, createBuildSharePayload, decodeBuildShare, encodeBuildShare } from '../src/domain/share'
import type { CatalogData, CatalogItem, Characteristic } from '../src/domain/types'

const sword: CatalogItem = {
  id: 44,
  name: 'Épée de Boisaille',
  name_norm: 'epee de boisaille',
  compact: 'epeedeboisaille',
  level: 1,
  raw_type: 'Arme',
  type_id: 6,
  type_name: 'Épée',
  item_type_category_id: 0,
  item_type_in_encyclopedia: true,
  item_set_id: null,
  slot_positions: [1],
  effects: [{ from: 5, to: 10, characteristic: 10, category: 0, elementId: 1, effectId: 118 }],
  possible_effects: [],
  criterions: '',
  quests_that_use: [],
  quests_that_reward: [],
  image_url: '',
  image_path: '',
}

const amulet: CatalogItem = {
  id: 70,
  name: 'Amulette du Hibou',
  name_norm: 'amulette du hibou',
  compact: 'amuletteduhibou',
  level: 25,
  raw_type: 'Amulette',
  type_id: 1,
  type_name: 'Amulette',
  item_type_category_id: 0,
  item_type_in_encyclopedia: true,
  item_set_id: 1,
  slot_positions: [0],
  effects: [{ from: 3, to: 5, characteristic: 10, category: 0, elementId: 1, effectId: 118 }],
  possible_effects: [],
  criterions: '',
  quests_that_use: [],
  quests_that_reward: [],
  image_url: '',
  image_path: '',
}

const ring: CatalogItem = {
  id: 71,
  name: 'Anneau du Hibou',
  name_norm: 'anneau du hibou',
  compact: 'anneauduhibou',
  level: 25,
  raw_type: 'Anneau',
  type_id: 9,
  type_name: 'Anneau',
  item_type_category_id: 0,
  item_type_in_encyclopedia: true,
  item_set_id: 1,
  slot_positions: [2, 4],
  effects: [],
  possible_effects: [],
  criterions: '',
  quests_that_use: [],
  quests_that_reward: [],
  image_url: '',
  image_path: '',
}
const replacementRing: CatalogItem = { ...ring, id: 74, name: 'Anneau de remplacement' }

const dofus: CatalogItem = {
  ...ring,
  id: 72,
  name: 'Dofus de test',
  raw_type: 'Dofus / Trophée / Prysmaradite',
  type_name: 'Dofus',
  slot_positions: [9, 10, 11, 12, 13, 14],
}

const prysmaradite: CatalogItem = {
  ...ring,
  id: 73,
  name: 'Prysmaradite de test',
  raw_type: 'Prysmaradite',
  type_name: 'Prysmaradite',
  slot_positions: [9],
}

const cosmeticDagger: CatalogItem = {
  id: 10187,
  name: 'Dagues de Noké',
  name_norm: 'dagues de noke',
  compact: 'daguesdenoke',
  level: 1,
  raw_type: 'Cosmétiques',
  type_id: 203,
  type_name: "Arme d'apparat",
  item_type_category_id: 5,
  item_type_in_encyclopedia: true,
  item_set_id: null,
  slot_positions: [0, 2, 3, 4, 5, 6, 7, 8],
  effects: [],
  possible_effects: [],
  criterions: '',
  quests_that_use: [],
  quests_that_reward: [],
  image_url: '',
  image_path: '',
}

const cosmeticPet: CatalogItem = {
  ...cosmeticDagger,
  id: 10188,
  name: 'Apparat de familier de test',
  type_name: 'Apparat de familier',
  slot_positions: [8],
}

const perceptorItem: CatalogItem = {
  ...amulet,
  id: 300,
  name: 'Chapeau de Percepteur',
  name_norm: 'chapeau de percepteur',
  compact: 'chapeaudepercepteur',
  raw_type: 'Équipement de percepteur',
  type_name: 'Chapeau',
  slot_positions: [6],
}

const companionItem: CatalogItem = {
  ...amulet,
  id: 301,
  name: 'Signe de Lumino',
  name_norm: 'signe de lumino',
  compact: 'signedelumino',
  raw_type: 'Compagnon',
  type_name: 'Compagnon',
  slot_positions: [28],
}

const negativeCriticalItem: CatalogItem = {
  ...sword,
  id: 302,
  name: 'Chapeau à malus',
  raw_type: 'Chapeau',
  type_name: 'Chapeau',
  slot_positions: [6],
  effects: [{ from: -4, to: -5, characteristic: 12, category: 0, elementId: -1, effectId: 115 }],
}

const catalog: CatalogData = {
  items: { 44: sword, 70: amulet, 71: ring },
  recipes: {},
  itemSets: {
    1: {
      id: 1,
      name: 'Panoplie du Hibou',
      name_norm: 'panoplie du hibou',
      compact: 'panoplieduhibou',
      item_ids: [70, 71],
      effects: [
        [],
        [{ from: 1, to: 0, characteristic: 1, category: 0, elementId: -1, effectId: 111 }],
      ],
    },
  },
  metadata: {},
}

const characteristics: Characteristic[] = [
  { id: 1, keyword: 'actionPoints', name: 'PA', asset: 'tx_actionPoints', icon_file: null, icon_path: null, visible: true, order: 0, category_id: 2, upgradable: false },
  { id: 10, keyword: 'strength', name: 'Force', asset: 'tx_strength', icon_file: null, icon_path: null, visible: true, order: 5, category_id: 2, upgradable: true },
  { id: 12, keyword: 'criticalHit', name: 'Critique', asset: 'tx_criticalHit', icon_file: null, icon_path: null, visible: true, order: 6, category_id: 2, upgradable: false },
]

test('weapon item is compatible with the weapon slot', () => {
  assert.deepEqual(itemCompatibleSlots(sword).map((slot) => slot.key), ['weapon'])
})

test('multiple slots fill an empty compatible slot before asking for a replacement', () => {
  const state = createEmptyBuildState()
  state.slots.ring1 = 700
  assert.deepEqual(resolveEquipmentSlot(ring, state.slots), {
    compatibleSlots: itemCompatibleSlots(ring),
    slotKey: 'ring2',
    requiresReplacementChoice: false,
  })

  state.slots.ring2 = 701
  const resolution = resolveEquipmentSlot(ring, state.slots)
  assert.equal(resolution.slotKey, null)
  assert.equal(resolution.requiresReplacementChoice, true)
  assert.deepEqual(resolution.compatibleSlots.map((slot) => slot.key), ['ring1', 'ring2'])
})

test('Dofus slots fill their first empty slot and Prysmaradites only use the first slot without position data', () => {
  const state = createEmptyBuildState()
  state.slots.dofus1 = 700
  assert.equal(resolveEquipmentSlot(dofus, state.slots).slotKey, 'dofus2')
  assert.deepEqual(itemCompatibleSlots(dofus).map((slot) => slot.key), ['dofus1', 'dofus2', 'dofus3', 'dofus4', 'dofus5', 'dofus6'])
  assert.deepEqual(itemCompatibleSlots(prysmaradite).map((slot) => slot.key), ['dofus1'])
})

test('replacing an item with itself in the same slot is a true no-op preserving all build state', () => {
  const state = {
    ...createEmptyBuildState(),
    slots: { ...createEmptyBuildState().slots, ring1: ring.id, weapon: sword.id },
    itemForgemagie: { ring1: { 'exo:actionPoints': 1, 'effect:118:0': 7 }, weapon: { 'exo:range': 2 } },
    exoticBonuses: { actionPoints: true, movementPoints: false, range: true },
  }

  const result = replaceBuildItemInSlot(state, 'ring1', ring.id)

  assert.strictEqual(result, state)
  assert.deepEqual(result, state)
  assert.deepEqual(result.itemForgemagie?.ring1, { 'exo:actionPoints': 1, 'effect:118:0': 7 })
  assert.deepEqual(result.exoticBonuses, { actionPoints: true, movementPoints: false, range: true })
})

test('replacing with a different item clears only destination/source FM and preserves other slots and global exos', () => {
  const state = {
    ...createEmptyBuildState(),
    slots: { ...createEmptyBuildState().slots, ring1: ring.id, ring2: 72, weapon: sword.id },
    itemForgemagie: {
      ring1: { 'exo:actionPoints': 1 },
      ring2: { 'exo:movementPoints': 1 },
      weapon: { 'exo:range': 2 },
    },
    exoticBonuses: { actionPoints: true, movementPoints: false, range: true },
  }

  const result = replaceBuildItemInSlot(state, 'ring1', replacementRing.id)

  assert.equal(result.slots.ring1, replacementRing.id)
  assert.equal(result.slots.ring2, 72)
  assert.equal(result.slots.weapon, sword.id)
  assert.deepEqual(result.itemForgemagie?.ring1, {})
  assert.deepEqual(result.itemForgemagie?.ring2, { 'exo:movementPoints': 1 })
  assert.deepEqual(result.itemForgemagie?.weapon, { 'exo:range': 2 })
  assert.deepEqual(result.exoticBonuses, state.exoticBonuses)
})

test('appearance equipment is excluded from every build slot', () => {
  assert.deepEqual(itemCompatibleSlots(cosmeticDagger), [])
  assert.deepEqual(itemCompatibleSlots(cosmeticPet), [])
})

test('non-stuff equipment categories are excluded from build slots', () => {
  assert.deepEqual(itemCompatibleSlots(perceptorItem), [])
  assert.deepEqual(itemCompatibleSlots(companionItem), [])
})

test('equipment search keeps high level type matches visible first', () => {
  const low: CatalogItem = { ...amulet, id: 170, name: 'Petite Amulette', name_norm: 'petite amulette', compact: 'petiteamulette', level: 10 }
  const high: CatalogItem = { ...amulet, id: 171, name: 'Grande Amulette', name_norm: 'grande amulette', compact: 'grandeamulette', level: 200 }
  const index = createEquipmentSearchIndex({ 170: low, 171: high })
  assert.deepEqual(searchEquipment(index, 'amulette', 2).map((item) => item.id), [171, 170])
})

test('characteristic allocation follows Dofus capital costs', () => {
  assert.equal(characteristicPointsForLevel(1), 0)
  assert.equal(characteristicPointsForLevel(200), 995)
  assert.equal(characteristicAllocationCost('vitality', 450), 450)
  assert.equal(characteristicAllocationCost('wisdom', 100), 300)
  assert.equal(characteristicAllocationCost('strength', 100), 100)
  assert.equal(characteristicAllocationCost('strength', 101), 102)
  assert.equal(characteristicAllocationCost('strength', 200), 300)
  assert.equal(characteristicAllocationTotal({ strength: 100, wisdom: 100 }), 400)
})

test('lowering the character level preserves an over-budget allocation for display', () => {
  const spent = characteristicAllocationTotal({ strength: 100, wisdom: 100 })
  assert.equal(characteristicPointsForLevel(1) - spent, -400)
})

test('character base health and threshold bonuses follow the level formulas', () => {
  assert.equal(characterBaseHitPoints(1), 55)
  assert.equal(characterBaseHitPoints(200), 1050)
  assert.equal(characteristicThresholdBonus(9), 0)
  assert.equal(characteristicThresholdBonus(10), 1)
  assert.equal(characteristicThresholdBonus(109), 10)
})

test('characteristic scroll values never exceed 100', () => {
  const state = normalizeBuildState({
    ...createEmptyBuildState(),
    characteristicScroll: { vitality: 140, wisdom: -12, strength: 100 },
  })
  assert.equal(state.characteristicScroll?.vitality, 100)
  assert.equal(state.characteristicScroll?.wisdom, 0)
  assert.equal(state.characteristicScroll?.strength, 100)
})

test('build normalization keeps empty slots empty instead of assigning item id zero', () => {
  const state = normalizeBuildState({ ...createEmptyBuildState(), slots: { amulet: null } })
  assert.equal(state.slots.amulet, null)
})

test('build stats use maximum item jet values by default', () => {
  const state = createEmptyBuildState()
  state.slots.weapon = 44
  assert.deepEqual(buildStats(catalog, state, characteristics), [{
    characteristicId: 10,
    keyword: 'strength',
    name: 'Force',
    value: 10,
    order: 5,
    iconFile: null,
    categoryId: 2,
  }])
})

test('quick exotic bonuses add each selected stat once to the build totals', () => {
  const state = createEmptyBuildState()
  state.exoticBonuses = { actionPoints: true, movementPoints: false, range: false }
  assert.equal(buildStats(catalog, state, characteristics).find((stat) => stat.keyword === 'actionPoints')?.value, 1)
})

test('item forgemagie overrides replace the maximum jet in build stats', () => {
  const state = createEmptyBuildState()
  state.slots.weapon = 44
  state.itemForgemagie = {
    weapon: { [itemEffectKey(sword.effects[0], 0)]: 17 },
  }
  assert.equal(buildStats(catalog, state, characteristics).find((stat) => stat.keyword === 'strength')?.value, 17)
})

test('item exotic forgemagie adds a non-native stat once without altering the natural jet', () => {
  const state = createEmptyBuildState()
  state.slots.weapon = 44
  state.itemForgemagie = {
    weapon: { [itemForgemagieExoticKey(12)]: 3 },
  }
  const stats = buildStats(catalog, state, characteristics)
  assert.equal(stats.find((stat) => stat.keyword === 'strength')?.value, 10)
  assert.equal(stats.find((stat) => stat.keyword === 'criticalHit')?.value, 3)
})

test('quick and item exotic bonuses each contribute once', () => {
  const state = createEmptyBuildState()
  state.slots.weapon = 44
  state.exoticBonuses = { actionPoints: true, movementPoints: false, range: false }
  state.itemForgemagie = {
    weapon: { [itemForgemagieExoticKey(1)]: 1 },
  }

  assert.equal(buildStats(catalog, state, characteristics).find((stat) => stat.keyword === 'actionPoints')?.value, 2)
})

test('negative effect ranges use the least penalizing value as the perfect jet', () => {
  const state = createEmptyBuildState()
  state.slots.hat = 302
  const negativeCatalog: CatalogData = { ...catalog, items: { ...catalog.items, 302: negativeCriticalItem } }
  assert.equal(buildStats(negativeCatalog, state, characteristics).find((stat) => stat.keyword === 'criticalHit')?.value, -4)
})

test('set progress exposes active bonus tiers', () => {
  const state = createEmptyBuildState()
  state.slots.amulet = 70
  state.slots.ring1 = 71
  const progress = buildSetProgress(catalog, [amulet, ring])
  assert.equal(progress.length, 1)
  assert.equal(progress[0].equippedCount, 2)
  assert.equal(progress[0].activeEffects.length, 1)
  assert.equal(buildStats(catalog, state, characteristics).find((stat) => stat.characteristicId === 1)?.value, 1)
})

test('level constraints flag equipment above character level', () => {
  const state = createEmptyBuildState()
  state.characterLevel = 10
  state.slots.amulet = 70
  const constraints = buildConstraints(catalog, state)
  assert.equal(constraints.length, 1)
  assert.match(constraints[0].message, /niveau 25/)
})

test('build library normalizes saved builds and preserves an active draft', () => {
  const saved = createSavedBuild('test-build', ' Iop  terre  ', { ...createEmptyBuildState(), characterLevel: 180 }, '2026-07-21T12:00:00.000Z')
  const workspace = normalizeBuildLibraryWorkspace({
    version: 0,
    activeBuildId: saved.id,
    draft: { ...saved.state, characterLevel: 181 },
    builds: [saved, { ...saved, id: saved.id }],
  })
  assert.equal(workspace.activeBuildId, 'test-build')
  assert.equal(workspace.builds.length, 1)
  assert.equal(workspace.builds[0].name, 'Iop terre')
  assert.equal(workspace.draft.characterLevel, 181)
})

test('saved build snapshots stay independent from the working draft', () => {
  const state = createEmptyBuildState()
  const saved = createSavedBuild('stable', 'Stable', state, '2026-07-21T12:00:00.000Z')
  state.characterLevel = 50
  assert.equal(saved.state.characterLevel, 200)
  assert.equal(sameBuildState(saved.state, state), false)
  const updated = updateSavedBuild(saved, state, '2026-07-21T12:05:00.000Z')
  assert.equal(updated.state.characterLevel, 50)
  assert.equal(updated.updatedAt, '2026-07-21T12:05:00.000Z')
  assert.equal(createBuildLibraryWorkspace().builds.length, 0)
})

test('build library keeps only known tags and preserves them on copies', () => {
  const saved = createSavedBuild('tagged', 'Tagué', createEmptyBuildState(), '2026-07-21T12:00:00.000Z', ['earth', 'pvm'])
  const tagged = updateSavedBuildTags(saved, ['earth', 'earth', 'critical', 'initiative', 'pods', 'unknown' as any], '2026-07-21T12:05:00.000Z')
  assert.deepEqual(tagged.tags, ['earth', 'critical', 'initiative', 'pods'])
  assert.deepEqual(normalizeBuildLibraryWorkspace({ builds: [{ ...tagged, tags: ['water', 'initiative', 'not-a-tag'] }] }).builds[0].tags, ['water', 'initiative'])
})

test('multi is derived from at least two selected elemental tags', () => {
  assert.deepEqual(buildDisplayTags(['earth']), ['earth'])
  assert.deepEqual(buildDisplayTags(['earth', 'water']), ['earth', 'water', 'multi'])
  assert.deepEqual(buildDisplayTags(['earth', 'water', 'multi']), ['earth', 'water', 'multi'])
})

test('build share code round-trips a normalized build and supported tags', () => {
  const state = createEmptyBuildState()
  state.characterLevel = 160
  state.slots.amulet = 70
  state.itemForgemagie = { amulet: { exotic_12: 3 } }
  const code = encodeBuildShare(createBuildSharePayload('  Crâ eau  ', state, ['water', 'pvm', 'unknown' as any]))
  assert.ok(code.startsWith(BUILD_SHARE_PREFIX))
  const restored = decodeBuildShare(code)
  assert.ok(restored)
  assert.equal(restored.name, 'Crâ eau')
  assert.deepEqual(restored.tags, ['water', 'pvm'])
  assert.equal(restored.state.characterLevel, 160)
  assert.equal(restored.state.slots.amulet, 70)
  assert.equal(restored.state.itemForgemagie?.amulet?.exotic_12, 3)
})

test('build share rejects unknown formats and versions', () => {
  assert.equal(decodeBuildShare('not a build'), null)
  assert.equal(decodeBuildShare(`${BUILD_SHARE_PREFIX}eyJ2ZXJzaW9uIjoyfQ`), null)
})
