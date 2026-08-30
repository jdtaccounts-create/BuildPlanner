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

test('every literal shared JSON key used by BuildPlanner is explicitly allowed by Tauri', () => {
  const source = `${app}\n${spellSimulator}\n${read('src/data/sync.ts')}`
  const keys = [...source.matchAll(/(?:load|save)SharedJson(?:<[^;]+?>)?\(\s*'([^']+)'/g)].map((match) => match[1])
  assert.ok(keys.includes('spell-applied-buffs'))
  assert.ok(keys.includes('spell-applied-build-modifiers'))
  for (const key of new Set(keys)) assert.match(rust, new RegExp(`"${key}"\\s*=>`), `Tauri shared_json_path must allow ${key}`)
  assert.match(rust, /_ => return Err\("Clé de données commune non autorisée"\.to_string\(\)\)/)
})

test('spell and buff snapshots use deterministic BuildPlanner paths in the Tauri allowlist', () => {
  assert.match(rust, /"spell-applied-buffs"\s*=>\s*\["buildplanner",\s*"spell-applied-buffs\.json"\]/)
  assert.match(rust, /"spell-applied-build-modifiers"\s*=>\s*\["buildplanner",\s*"spell-applied-build-modifiers\.json"\]/)
})

test('an unavailable optional buff snapshot cannot disconnect the spell catalogue load', () => {
  const loadBlock = spellSimulator.slice(
    spellSimulator.indexOf('const [catalog, characteristics, spells'),
    spellSimulator.indexOf('const build: BuildState', spellSimulator.indexOf('const [catalog, characteristics, spells')),
  )
  assert.match(loadBlock, /loadSpellCatalog\(\)/)
  assert.match(loadBlock, /loadSharedJson<string\[\] \| Record<string, number>>\('spell-applied-buffs'\)\.catch\(\(\) => null\)/)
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
