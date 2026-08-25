import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const API_ROOT = 'https://api.dofusdb.fr'
const OUTPUT_PATH = resolve('public/data/generated/spell_catalog.json')
const MODULE_OUTPUT_PATH = resolve('src/data/generated/spellCatalog.ts')
const ICON_DIRECTORY = resolve('public/spell-icons')
const BATCH_SIZE = 80
const TRIGGERED_SPELL_EFFECT_IDS = new Set([400, 401, 402, 1091, 1165])
const LOCAL_CATALOG_PATH = process.env.BUILDPLANNER_CATALOG_PATH
  || (process.env.LOCALAPPDATA ? resolve(process.env.LOCALAPPDATA, 'DofusCompanionData/catalog/catalog.json') : '')

async function fetchJson(path) {
  const response = await fetch(`${API_ROOT}${path}`)
  if (!response.ok) throw new Error(`${response.status} ${response.statusText} for ${path}`)
  return response.json()
}

async function fetchByIds(resource, ids) {
  const rows = []
  for (let index = 0; index < ids.length; index += BATCH_SIZE) {
    const batch = ids.slice(index, index + BATCH_SIZE)
    const query = new URLSearchParams({ $limit: String(BATCH_SIZE) })
    for (const id of batch) query.append('id[$in]', String(id))
    const response = await fetchJson(`/${resource}?${query}`)
    rows.push(...response.data)
    process.stdout.write(`\r${resource}: ${Math.min(index + batch.length, ids.length)}/${ids.length}`)
  }
  process.stdout.write('\n')
  const receivedIds = new Set(rows.map((row) => row.id))
  const missingIds = ids.filter((id) => !receivedIds.has(id))
  if (!missingIds.length) return rows

  // The API occasionally drops valid IDs from a large $in request. Retry only
  // those IDs individually so the generated snapshot is complete and stable.
  const recovered = []
  const RETRY_BATCH_SIZE = 12
  for (let index = 0; index < missingIds.length; index += RETRY_BATCH_SIZE) {
    const retryBatch = missingIds.slice(index, index + RETRY_BATCH_SIZE)
    const retries = await Promise.all(retryBatch.map(async (id) => {
      const response = await fetchJson(`/${resource}?id=${id}`)
      return response.data[0] || null
    }))
    recovered.push(...retries.filter(Boolean))
    process.stdout.write(`\r${resource}: recovering ${Math.min(index + retryBatch.length, missingIds.length)}/${missingIds.length}`)
  }
  process.stdout.write('\n')
  console.log(`${resource}: recovered ${recovered.length}/${missingIds.length} individual records`)
  return [...rows, ...recovered]
}

function french(value) {
  return typeof value === 'string' ? value : value?.fr || ''
}

function normalizeEffect(effect) {
  return {
    effectId: effect.effectId,
    diceNum: effect.diceNum,
    diceSide: effect.diceSide,
    value: effect.value,
    duration: effect.duration,
    delay: effect.delay,
    zone: effect.zoneDescr ? {
      shape: effect.zoneDescr.shape,
      param1: effect.zoneDescr.param1,
      param2: effect.zoneDescr.param2,
      efficiencyPercent: effect.zoneDescr.efficiencyPercent,
      maxEfficiency: effect.zoneDescr.maxEfficiency,
    } : null,
  }
}

function normalizeLevel(level) {
  return {
    id: level.id,
    grade: level.grade,
    minPlayerLevel: level.minPlayerLevel,
    apCost: level.apCost,
    minRange: level.minRange,
    range: level.range,
    rangeCanBeBoosted: level.rangeCanBeBoosted,
    castInLine: level.castInLine,
    castInDiagonal: level.castInDiagonal,
    castTestLos: level.castTestLos,
    maxCastPerTurn: level.maxCastPerTurn,
    maxCastPerTarget: level.maxCastPerTarget,
    minCastInterval: level.minCastInterval,
    initialCooldown: level.initialCooldown,
    criticalHitProbability: level.criticalHitProbability,
    criticalHitBonus: level.criticalHitBonus,
    maxStack: level.maxStack,
    maxGlobalCastPerTurn: level.maxGlobalCastPerTurn,
    maxGlobalCastPerTarget: level.maxGlobalCastPerTarget,
    globalCooldown: level.globalCooldown,
    needFreeCell: level.needFreeCell,
    needTakenCell: level.needTakenCell,
    effects: (level.effects || []).map(normalizeEffect),
    criticalEffects: (level.criticalEffect || []).map(normalizeEffect),
  }
}

async function downloadSpellIcons(spells) {
  const iconIds = [...new Set(spells.map((spell) => Number(spell.iconId)).filter(Number.isFinite))]
  await mkdir(ICON_DIRECTORY, { recursive: true })
  const concurrency = 12
  for (let index = 0; index < iconIds.length; index += concurrency) {
    const batch = iconIds.slice(index, index + concurrency)
    await Promise.all(batch.map(async (iconId) => {
      const response = await fetch(`${API_ROOT}/img/spells/sort_${iconId}.png`)
      if (!response.ok) return
      await writeFile(resolve(ICON_DIRECTORY, `${iconId}.png`), new Uint8Array(await response.arrayBuffer()))
    }))
    process.stdout.write(`\rspell-icons: ${Math.min(index + batch.length, iconIds.length)}/${iconIds.length}`)
  }
  process.stdout.write('\n')
}

const breedsResponse = await fetchJson('/breeds?$limit=100')
const breeds = breedsResponse.data
const variantResponses = await Promise.all(breeds.map(async (breed) => ({
  breedId: breed.id,
  variants: (await fetchJson(`/spell-variants?breedId=${breed.id}&$limit=50`)).data,
})))
const variantsByBreed = new Map(variantResponses.map(({ breedId, variants }) => [breedId, variants]))
const spellIds = [...new Set([
  ...breeds.flatMap((breed) => breed.breedSpellsId || []),
  ...variantResponses.flatMap(({ variants }) => variants.flatMap((variant) => variant.spellIds || [])),
])]
const spells = await fetchByIds('spells', spellIds)
const levelIds = [...new Set(spells.flatMap((spell) => spell.spellLevels || []))]
const levels = await fetchByIds('spell-levels', levelIds)
function triggeredSpellIdsFromLevels(sourceLevels) {
  return [...new Set(sourceLevels.flatMap((level) => (level.effects || [])
    .filter((effect) => TRIGGERED_SPELL_EFFECT_IDS.has(effect.effectId))
    .map((effect) => Number(effect.diceNum))
    .filter(Number.isFinite)))]
}

function isExternalBuffItem(item) {
  const triggersPassiveSpell = (item.possible_effects || [])
    .some((effect) => Number(effect.effectId ?? effect.effect_id) === 1175)
  // Current DofusDB item payloads omit `is_legendary`, including Ardour
  // d'Oto Mustam and Ferveur d'Amayiro. Keep every equipable item which has a
  // special effect, rather than guessing by its type or its display name.
  return Boolean(item.slot_positions?.length && ((item.special_effects || []).length || triggersPassiveSpell))
}

async function externalEffectSpellIdsFromCatalog() {
  if (!LOCAL_CATALOG_PATH) return []
  try {
    const catalog = JSON.parse(await readFile(LOCAL_CATALOG_PATH, 'utf8'))
    return [...new Set(Object.values(catalog.items || {})
      .filter(isExternalBuffItem)
      .flatMap((item) => [
        ...(item.special_effects || []).map((effect) => Number(effect.spell_id)),
        ...(item.possible_effects || [])
          .filter((effect) => Number(effect.effectId ?? effect.effect_id) === 1175)
          .map((effect) => Number(effect.diceNum ?? effect.dice_num)),
      ])
      .filter(Number.isFinite))]
  } catch (error) {
    console.warn(`External item effects skipped: ${error instanceof Error ? error.message : String(error)}`)
    return []
  }
}

const triggeredSpellsById = new Map()
const triggeredLevelsById = new Map()
const externalEffectSpellIds = await externalEffectSpellIdsFromCatalog()
let pendingTriggeredSpellIds = [...new Set([
  ...triggeredSpellIdsFromLevels(levels),
  ...externalEffectSpellIds,
])]
while (pendingTriggeredSpellIds.length) {
  const fetchedSpells = await fetchByIds('spells', pendingTriggeredSpellIds)
  fetchedSpells.forEach((spell) => triggeredSpellsById.set(spell.id, spell))
  const fetchedLevelIds = [...new Set(fetchedSpells.flatMap((spell) => spell.spellLevels || []))]
  const fetchedLevels = await fetchByIds('spell-levels', fetchedLevelIds)
  fetchedLevels.forEach((level) => triggeredLevelsById.set(level.id, level))
  const knownSpellIds = new Set([...spellIds, ...triggeredSpellsById.keys()])
  pendingTriggeredSpellIds = triggeredSpellIdsFromLevels(fetchedLevels)
    .filter((id) => !knownSpellIds.has(id))
}
const triggeredSpells = [...triggeredSpellsById.values()]
const triggeredLevels = [...triggeredLevelsById.values()]
const levelsById = new Map([...levels, ...triggeredLevels].map((level) => [level.id, level]))
const spellsById = new Map(spells.map((spell) => [spell.id, spell]))

function normalizeSpell(spell) {
  return {
    id: spell.id,
    order: spell.order,
    name: french(spell.name),
    description: french(spell.description),
    iconId: spell.iconId,
    levels: (spell.spellLevels || [])
      .map((levelId) => levelsById.get(levelId))
      .filter(Boolean)
      .map(normalizeLevel),
  }
}

const output = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  source: 'DofusDB',
  triggeredSpells: triggeredSpells.map(normalizeSpell),
  classes: breeds.map((breed) => {
    const variants = (variantsByBreed.get(breed.id) || [])
      .map((variant) => ({
        id: variant.id,
        spells: (variant.spellIds || [])
          .map((spellId) => spellsById.get(spellId))
          .filter(Boolean)
          .map(normalizeSpell),
      }))
      .filter((variant) => variant.spells.length === 2)
      .sort((left, right) => left.spells[0].order - right.spells[0].order)
    const classSpells = variants.length
      ? variants.flatMap((variant) => variant.spells)
      : (breed.breedSpellsId || []).map((spellId) => spellsById.get(spellId)).filter(Boolean).map(normalizeSpell)
    return {
      id: breed.id,
      name: french(breed.shortName),
      spells: classSpells,
      variants,
    }
  }),
}

await downloadSpellIcons([...spells, ...triggeredSpells])
await mkdir(dirname(OUTPUT_PATH), { recursive: true })
await writeFile(OUTPUT_PATH, `${JSON.stringify(output)}\n`, 'utf8')
await mkdir(dirname(MODULE_OUTPUT_PATH), { recursive: true })
await writeFile(
  MODULE_OUTPUT_PATH,
  `// Generated by scripts/sync-spell-catalog.mjs. Do not edit manually.\nimport type { SpellCatalog } from '../../domain/spells'\n\nconst spellCatalog: SpellCatalog = ${JSON.stringify(output)}\n\nexport default spellCatalog\n`,
  'utf8',
)
console.log(`Saved ${output.classes.length} classes, ${spells.length} class spells, ${triggeredSpells.length} triggered/item spells and ${levels.length} class levels to ${OUTPUT_PATH} and ${MODULE_OUTPUT_PATH}`)
