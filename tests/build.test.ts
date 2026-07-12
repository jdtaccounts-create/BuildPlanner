import test from 'node:test'
import assert from 'node:assert/strict'
import { buildStats, createEmptyBuildState, itemCompatibleSlots } from '../src/domain/build'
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

const catalog: CatalogData = {
  items: { 44: sword },
  recipes: {},
  itemSets: {},
  metadata: {},
}

const characteristics: Characteristic[] = [
  { id: 10, keyword: 'strength', name: 'Force', asset: 'tx_strength', icon_file: null, icon_path: null, visible: true, order: 5, category_id: 2, upgradable: true },
]

test('weapon item is compatible with the weapon slot', () => {
  assert.deepEqual(itemCompatibleSlots(sword).map((slot) => slot.key), ['weapon'])
})

test('build stats use maximum item jet values by default', () => {
  const state = createEmptyBuildState()
  state.slots.weapon = 44
  assert.deepEqual(buildStats(catalog, state, characteristics), [{
    characteristicId: 10,
    name: 'Force',
    value: 10,
    order: 5,
    iconFile: null,
  }])
})
