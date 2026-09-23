import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import test from 'node:test'
import ts from 'typescript'
import { STANDARD_STAT_ICON_FILES, STAT_ICON_FILES, localStatIconUrl, standardStatIconUrl } from '../src/compositions/statIcons'
import { GEOMETRY_QUICK_FILTER_COLUMNS } from '../src/compositions/searchQuickFilters'

const read = (path: string) => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const app = read('src/App.vue')
const expected = {
  actionPoints: 'pa.png',
  movementPoints: 'pm.png',
  range: 'po.png',
  vitality: 'pv.png',
  agility: 'air.png',
  chance: 'eau.png',
  strength: 'terre.png',
  intelligence: 'feu.png',
  damagePercent: 'puissance.png',
  criticalHit: 'critique.png',
  wisdom: 'sagesse.png',
  apReduction: 'retraitPA.png',
  DodgeApLostProbability: 'esquivePA.png',
  mpReduction: 'retraitPM.png',
  DodgeMpLostProbability: 'esquivePM.png',
  healBonus: 'soin.png',
  tackleBlock: 'tacle.png',
  tackleEvade: 'fuite.png',
  initiative: 'initiative.png',
  maxSummonedCreaturesBoost: 'invocation.png',
  magicFind: 'pp.png',
  weight: 'pod.png',
  allDamageBonus: 'dommages.png',
  neutralDamageBonus: 'neutre.png',
  earthDamageBonus: 'terre.png',
  fireDamageBonus: 'feu.png',
  waterDamageBonus: 'eau.png',
  airDamageBonus: 'air.png',
  trapDamageBonus: 'tx_trap.png',
  trapDamageBonusPercent: 'tx_trapPercent.png',
  dealtDamageMultiplierSpells: 'dmgSort.png',
  dealtDamageMultiplierWeapon: 'dmgArme.png',
  criticalDamageBonus: 'dmgCritique.png',
  pushDamageBonus: 'dmgPoussee.png',
  dealtDamageMultiplierDistance: 'dmgDistance.png',
  dealtDamageMultiplierMelee: 'dmgMelee.png',
  reflectDamage: 'tx_return.png',
  neutralElementReduction: 'resNeutre.png',
  neutralElementResistPercent: 'resNeutre.png',
  earthElementReduction: 'resTerre.png',
  earthElementResistPercent: 'resTerre.png',
  fireElementReduction: 'resFeu.png',
  fireElementResistPercent: 'resFeu.png',
  waterElementReduction: 'resEau.png',
  waterElementResistPercent: 'resEau.png',
  airElementReduction: 'resAir.png',
  airElementResistPercent: 'resAir.png',
  criticalDamageReduction: 'resCrit.png',
  pushDamageReduction: 'resPoussee.png',
  receivedDamageMultiplierDistance: 'resDistance.png',
  receivedDamageMultiplierMelee: 'resMelee.png',
} as const

test('exact human-approved 51 semantic identities, filenames and quick-filter order', () => {
  assert.equal(Object.keys(STANDARD_STAT_ICON_FILES).length, 51)
  assert.deepEqual(STANDARD_STAT_ICON_FILES, Object.fromEntries(Object.entries(expected).map(([key, file]) => [key, 'stat-icons/' + file])))
  assert.deepEqual(GEOMETRY_QUICK_FILTER_COLUMNS.flat().filter(key => key !== 'effect:795'), Object.keys(expected))
  for (const [key, file] of Object.entries(expected)) {
    assert.equal(standardStatIconUrl(key), '/stat-icons/' + file)
    assert.doesNotMatch(file, /^(sp|ps|chs)\.png$/)
  }
})

test('42 shared PNGs preserve all 51 per-stat hashes; historical collisions never lose artwork', () => {
  const manifest = JSON.parse(read('tests/fixtures/stat-icons-manifest.json'))
  assert.deepEqual(readdirSync(new URL('../public/stat-icons/', import.meta.url)).sort(), [...new Set(Object.values(expected))].sort())
  assert.equal(Object.keys(manifest.assets).length, 42)
  for (const [file, entry] of Object.entries(manifest.assets) as [string, {sha256: string; bytes: number; width: number; height: number}][]) {
    const bytes = readFileSync(new URL('../public/stat-icons/' + file, import.meta.url))
    assert.equal(bytes.subarray(0, 8).toString('hex'), '89504e470d0a1a0a')
    assert.equal(createHash('sha256').update(bytes).digest('hex'), entry.sha256, file)
    assert.equal(bytes.length, entry.bytes)
    assert.equal(bytes.readUInt32BE(16), entry.width)
    assert.equal(bytes.readUInt32BE(20), entry.height)
  }
  assert.deepEqual(Object.keys(manifest.semanticSha256), Object.keys(expected))
  for (const [key, file] of Object.entries(expected)) {
    assert.equal(manifest.assets[file].sha256, manifest.semanticSha256[key], key)
  }
  // Distinct stat identities share a physical file only with their original equal bytes.
  const shared = [
    ['agility', 'airDamageBonus'], ['chance', 'waterDamageBonus'],
    ['strength', 'earthDamageBonus'], ['intelligence', 'fireDamageBonus'],
    ['neutralElementReduction', 'neutralElementResistPercent'],
    ['earthElementReduction', 'earthElementResistPercent'],
    ['fireElementReduction', 'fireElementResistPercent'],
    ['waterElementReduction', 'waterElementResistPercent'],
    ['airElementReduction', 'airElementResistPercent'],
  ] as const
  for (const [first, second] of shared) {
    assert.equal(STANDARD_STAT_ICON_FILES[first], STANDARD_STAT_ICON_FILES[second])
    assert.equal(manifest.semanticSha256[first], manifest.semanticSha256[second])
  }
  assert.equal(new Set(Object.values(manifest.assets).map(entry => (entry as {sha256: string}).sha256)).size, 42)
})

test('standard assets bypass both legacy caches, including stats, allocation, FM and cards', () => {
  const start = app.indexOf('function statIconUrl('), end = app.indexOf('function openItemSet(')
  const source = ts.transpileModule(app.slice(start, end), {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
  const forbiddenCache = {value:{get() { throw new Error('standard stat consulted the old cache') }}}
  const api = new Function('STAT_ICON_FILES','localStatIconUrl','standardStatIconUrl','cachedStatIconUrls','cachedEffectIconUrls','effectIconFile',
    source + ';return {statIconUrl,statBoardIconUrl,allocationIconUrl,overviewIconUrl,globalForgemagieIconUrl,effectIconUrl};')(
      STAT_ICON_FILES,localStatIconUrl,standardStatIconUrl,forbiddenCache,forbiddenCache,(e:{keyword:string}) => STAT_ICON_FILES[e.keyword])
  for (const [keyword, file] of Object.entries(STANDARD_STAT_ICON_FILES)) {
    const url = '/' + file
    assert.equal(api.statIconUrl({keyword,iconFile:'old.png'}), url)
    assert.equal(api.statBoardIconUrl({keyword,iconFile:'old.png'}), url)
    assert.equal(api.allocationIconUrl({key:keyword,iconFile:'old.png'}), url)
    assert.equal(api.overviewIconUrl(file), url)
    assert.equal(api.globalForgemagieIconUrl(file), url)
    assert.equal(api.effectIconUrl({keyword}), url)
  }
  assert.match(app, /!localStatIconUrl\(file\) && !cachedEffectIconUrls/)
  assert.match(app, /icon: overviewIconUrl\(stat.iconFile\)/)
  assert.match(app, /icon: effectIconUrl\(effect\)/)
})

test('Hunter and unmapped Scale are unchanged; raw combat icons are not globally remapped', () => {
  assert.match(app, /key: 'effect:795', label: 'Arme de chasse', iconFile: 'armeChasse.png'/)
  assert.match(app, /if \(effect.effectId === 795\) return 'armeChasse.png'/)
  for (const file of ['armeChasse.png','pa.png','tx_return.png','teleporter.png','resSort.png','']) assert.equal(localStatIconUrl(file), '')
  assert.equal(standardStatIconUrl('Scale'), '')
  assert.equal(standardStatIconUrl('scale'), '')
  assert.equal(STAT_ICON_FILES.receivedDamageMultiplierSpells, 'resSort.png')
  assert.equal(STAT_ICON_FILES.receivedDamageMultiplierWeapon, 'resArme.png')
})

test('no special framing, graphics transformation, external fetching or import-time dependency at runtime', () => {
  for (const path of ['src/compositions/searchStatIconFraming.ts','tests/search-stat-icon-framing.test.ts']) assert.equal(existsSync(new URL('../'+path,import.meta.url)), false)
  for (const path of ['src/App.vue','src/components/SearchQuickFilters.vue','src/components/CharacteristicFieldButton.vue','src/components/SearchRichItemCard.vue','src/compositions/searchRichChoice.ts']) {
    assert.doesNotMatch(read(path), /iconFraming|icon-framing|iconSources|icon-sources|framed-stat-icon|framed-icon|searchStatIconFraming/)
  }
  assert.doesNotMatch(read('src/compositions/statIcons.ts'), /base64|fetch\(|Téléchargements|https?:|viewBox|resize|canvas|alphaBounds/)
  assert.match(read('src/components/CharacteristicFieldButton.vue'), /<img v-if="icon" :src="icon" alt=""/)
  assert.match(read('src/components/SearchRichItemCard.vue'), /<img v-if="effect.icon" :src="effect.icon" alt=""/)
})

test('existing stat aliases and natural simulator stat consumers share the one canonical family', () => {
  assert.equal(standardStatIconUrl('hitPoints'), standardStatIconUrl('vitality'))
  const simulator = read('src/components/SpellSimulator.vue')
  assert.match(simulator, /from '..\/compositions\/statIcons'/)
  assert.match(simulator, /standardStatIconUrl\(keyword\) \|\| buffIconUrl/)
  assert.match(simulator, /summonStatIconUrl\(stat.iconFile, stat.key\)/)
  assert.match(simulator, /Puissance: STAT_ICON_FILES.damagePercent/)
  assert.match(simulator, /function damageIconUrl\(iconFile: string\): string \{\s*return damageIconUrls.value.get\(iconFile\) \|\| ''/)
})

test('simulator reuses its proven fixed/percent semantics instead of guessing from identical images', () => {
  const simulator = read('src/components/SpellSimulator.vue')
  const source = ts.transpileModule(simulator.slice(simulator.indexOf('function buildStatKeysForBuff('), simulator.indexOf('const appliedBuffStatTotals =')), {compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText
  const resolve = new Function('STAT_ICON_FILES','standardStatIconUrl','BUILD_STAT_KEY_BY_BUFF_LABEL','BUFF_ICON_BY_LABEL', source + ';return canonicalBuffIconFile;')(
    STAT_ICON_FILES, standardStatIconUrl, {}, {Résistances: 'resMultiElement.png'})
  for (const [label, prefix] of [['Neutre','neutral'],['Terre','earth'],['Feu','fire'],['Eau','water'],['Air','air']]) {
    assert.equal(resolve({label:'Résistances ' + label}, '+20'), STAT_ICON_FILES[prefix+'ElementReduction'])
    assert.equal(resolve({label:'Résistances ' + label}, '+20%'), STAT_ICON_FILES[prefix+'ElementResistPercent'])
  }
  assert.equal(resolve({label:'Résistances'}, '+20%'), 'resMultiElement.png', 'multi-stat icon never becomes the first element')
})
