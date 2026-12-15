import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { loadSpellCatalog } from '../src/data/spellCatalog'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')
const app = read('src/App.vue')
const spellSimulator = read('src/components/SpellSimulator.vue')
const rust = read('src-tauri/src/lib.rs')

test('only central catalog keys use the shared JSON reader', () => {
  const source = `${app}\n${spellSimulator}`
  const keys = [...source.matchAll(/loadSharedJson(?:<[^;]+?>)?\(\s*'([^']+)'/g)].map((match) => match[1])
  assert.deepEqual([...new Set(keys)].sort(), ['characteristics', 'effects'])
  for (const key of new Set(keys)) assert.match(rust, new RegExp(`"${key}"\\s*=>`), `Tauri shared_json_path must allow ${key}`)
  assert.match(rust, /_ => return Err\("Clé de données commune non autorisée"\.to_string\(\)\)/)
  assert.doesNotMatch(rust, /write_shared_json/)
  assert.doesNotMatch(rust, /fn http_get/)
})

test('spell and buff snapshots are stored locally and migrate old shared files read-only', () => {
  const storage = read('src/data/storage.ts')
  assert.match(spellSimulator, /saveBuildPlannerSetting\('spell-applied-buffs'/)
  assert.match(spellSimulator, /saveBuildPlannerSetting\('spell-applied-build-modifiers'/)
  assert.match(storage, /await save\(key, value\)/)
  assert.match(storage, /read_legacy_buildplanner_json/)
  assert.match(rust, /"spell-applied-buffs"\s*=>\s*\["buildplanner",\s*"spell-applied-buffs\.json"\]/)
  assert.match(rust, /"spell-applied-build-modifiers"\s*=>\s*\["buildplanner",\s*"spell-applied-build-modifiers\.json"\]/)
})

test('an unavailable optional buff snapshot cannot disconnect the spell catalogue load', () => {
  const loadBlock = spellSimulator.slice(
    spellSimulator.indexOf('const [catalog, characteristics, spells'),
    spellSimulator.indexOf('const build: BuildState', spellSimulator.indexOf('const [catalog, characteristics, spells')),
  )
  assert.match(loadBlock, /loadSpellCatalog\(\)/)
  assert.match(loadBlock, /loadBuildPlannerSetting<string\[\] \| Record<string, number>>\('spell-applied-buffs'\)\.catch\(\(\) => null\)/)
})

test('the generated spell catalogue still exposes every class and its complete spell pairs', async () => {
  const catalog = await loadSpellCatalog()
  assert.equal(catalog.classes.length, 19)
  assert.equal(catalog.triggeredSpells.length, 167)
  for (const classCatalog of catalog.classes) {
    assert.equal(classCatalog.spells.length, 44, `${classCatalog.name} spell count`)
    assert.equal(classCatalog.variants.length, 22, `${classCatalog.name} variant pair count`)
  }
})
