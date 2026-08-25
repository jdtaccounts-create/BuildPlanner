import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateSpellDamage, calculateSpellDamageRange } from '../src/domain/spellDamage'

test('spell damage scales its base jet with element and power before flat damage', () => {
  assert.equal(calculateSpellDamage({
    baseDamage: 30,
    elementCharacteristic: 250,
    power: 50,
    elementalDamage: 12,
    allDamage: 8,
  }), 140)
})

test('critical damage is a flat bonus reserved for critical rolls', () => {
  const common = {
    baseDamage: 30,
    elementCharacteristic: 200,
    allDamage: 10,
    criticalDamage: 15,
  }
  assert.equal(calculateSpellDamage(common), 100)
  assert.equal(calculateSpellDamage({ ...common, isCritical: true }), 115)
})

test('spell and contextual damage modifiers multiply after target reductions', () => {
  assert.equal(calculateSpellDamage({
    baseDamage: 40,
    elementCharacteristic: 100,
    allDamage: 10,
    targetFixedReduction: 5,
    targetPercentReduction: 20,
    spellDamagePercent: 10,
    rangeDamagePercent: 15,
    finalDamagePercent: 20,
    targetReceivedDamagePercent: 25,
  }), 129)
})

test('negative fixed resistance increases damage and critical reduction only affects critical rolls', () => {
  const common = {
    baseDamage: 30,
    elementCharacteristic: 0,
    targetFixedReduction: -5,
    targetCriticalReduction: 7,
  }
  assert.equal(calculateSpellDamage(common), 35)
  assert.equal(calculateSpellDamage({ ...common, isCritical: true }), 28)
})

test('a damage range preserves its low and high rolls after calculation', () => {
  assert.deepEqual(calculateSpellDamageRange(20, 25, {
    elementCharacteristic: 100,
    allDamage: 5,
  }), { minimum: 45, maximum: 55 })
})
