import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { GEOMETRY_QUICK_FILTER_COLUMNS, geometryQuickFilterColumns } from '../src/compositions/searchQuickFilters'

test('Search preserves the exact human four-column order, 51 unique keys without Hunter', () => {
  const expected = [
    'actionPoints movementPoints range vitality agility chance strength intelligence damagePercent criticalHit wisdom',
    'apReduction DodgeApLostProbability mpReduction DodgeMpLostProbability healBonus tackleBlock tackleEvade initiative maxSummonedCreaturesBoost magicFind weight',
    'allDamageBonus neutralDamageBonus earthDamageBonus fireDamageBonus waterDamageBonus airDamageBonus trapDamageBonus trapDamageBonusPercent dealtDamageMultiplierSpells dealtDamageMultiplierWeapon criticalDamageBonus pushDamageBonus dealtDamageMultiplierDistance dealtDamageMultiplierMelee reflectDamage',
    'neutralElementReduction neutralElementResistPercent earthElementReduction earthElementResistPercent fireElementReduction fireElementResistPercent waterElementReduction waterElementResistPercent airElementReduction airElementResistPercent criticalDamageReduction pushDamageReduction receivedDamageMultiplierDistance receivedDamageMultiplierMelee',
  ].map(column => column.split(' '))
  assert.deepEqual(GEOMETRY_QUICK_FILTER_COLUMNS, expected)
  assert.equal(new Set(expected.flat()).size, 51)
  const descriptors = expected.flat().map(key => ({key:`keyword:${key}`,label:key,iconFile:key+'.png'}))
  descriptors.push({key:'effect:795',label:'Arme de chasse',iconFile:'chasse.png'})
  // Vitality is the existing synthetic, unprefixed Search descriptor.
  descriptors.find(filter => filter.key === 'keyword:vitality')!.key = 'vitality'
  const actual = geometryQuickFilterColumns(descriptors)
  assert.deepEqual(actual.map(c => c.length), [11,11,15,14])
  assert.ok(actual.flat().every(filter => descriptors.includes(filter)))
  assert.ok(actual.flat().every(filter => filter.key !== 'effect:795'))
  assert.throws(() => geometryQuickFilterColumns(descriptors.slice(1)), /missing quick filter actionPoints/)
})

test('Search retains historical detailed group/inputs and Hunter without a parallel filtering engine', () => {
  const app = readFileSync(new URL('../src/App.vue', import.meta.url), 'utf8')
  assert.match(app, /v-for="group in itemSearchStatFiltersByGroup"/)
  assert.match(app, /class="item-search-stat-group-title"/)
  assert.match(app, /stat.key === 'effect:795' \? 1 : undefined/)
  assert.match(app, /:value="itemSearchRangeValue\(stat.key, 'min'\)"/)
  assert.match(app, /@input="handleItemSearchRangeInput\(stat.key, 'min', \$event\)"/)
})
