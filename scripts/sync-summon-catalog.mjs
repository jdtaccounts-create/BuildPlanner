import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

const API_ROOT = 'https://api.dofusdb.fr'
const SPELL_CATALOG_PATH = resolve('public/data/generated/spell_catalog.json')
const OUTPUT_PATH = resolve('src/data/generated/summonCatalog.ts')
const ICON_DIRECTORY = resolve('public/spell-icons')
const BATCH_SIZE = 60
const SUMMON_EFFECT_IDS = new Set([181, 405, 1008, 1011, 2796])

// Ces sorts ne sont pas inscrits dans la fiche du monstre : DofusDB les
// référence depuis Sonar/Embuscade, Sauvetage/Secourisme et
// Plongée/Submersion (effet 2794). On les rattache à leur tourelle pour les
// exposer dans le même panneau, avec le rang exact fourni par cette référence.
const STEAMER_SPECIAL_TURRET_SPELLS = new Map([
  [5836, { spellId: 13893, grade: 7 }], // Harponneuse — Armada
  [5833, { spellId: 13888, grade: 5 }], // Foreuse — Excavation
  [5835, { spellId: 13848, grade: 7 }], // Gardienne — Intervention
  [5831, { spellId: 13891, grade: 1 }], // Bathyscaphe — Décompression
  [5832, { spellId: 29127, grade: 3 }], // Chalutier — Mortier
  [5837, { spellId: 13853, grade: 1 }], // Tactirelle — Écoutille
])

const DIRECT_DAMAGE_EFFECT_IDS = new Set([82, 89, 91, 92, 93, 94, 100, 279, 1092, 1109, 1118, 1223, 2020, 2822, 2828, 2832, 2973, 2998, 2999, 3000, 3002])
const MOVEMENT_EFFECTS = {
  4: ['Téléporte', 'open_with'], 5: ['Repousse', 'keyboard_double_arrow_right'], 6: ['Attire', 'keyboard_double_arrow_left'],
  8: ['Échange de positions', 'swap_horiz'], 51: ['Lance', 'open_with'], 779: ['Téléporte à la position précédente', 'history'],
  825: ['Téléporte', 'open_with'], 826: ['Téléporte', 'open_with'], 1021: ['Repousse', 'keyboard_double_arrow_right'],
  1022: ['Attire', 'keyboard_double_arrow_left'], 1023: ['Échange de positions', 'swap_horiz'], 1043: ["Attire jusqu'à la case visée", 'keyboard_double_arrow_left'],
  1099: ['Téléporte à la position de début de tour', 'history'], 1100: ['Téléporte à la position précédente', 'history'],
  1101: ['Téléporte ou échange de positions', 'swap_horiz'], 1103: ['Repousse', 'keyboard_double_arrow_right'], 1104: ['Téléporte symétriquement par rapport à la cible', 'open_with'],
  1105: ['Téléporte symétriquement par rapport au lanceur', 'open_with'], 1106: ['Téléporte symétriquement', 'open_with'], 1155: ['Téléporte', 'open_with'],
  4001: ['Repousse', 'keyboard_double_arrow_right'], 4002: ['Repousse', 'keyboard_double_arrow_right'], 4003: ['Repousse', 'keyboard_double_arrow_right'],
}
const ICON_BY_LABEL = {
  air: 'air.png', eau: 'eau.png', feu: 'feu.png', terre: 'terre.png', neutre: 'neutre.png',
  'meilleur élément': 'multiElement.png', 'pire élément': 'multiElement.png', soin: 'soin.png', poussée: 'dmgPoussee.png',
  pa: 'pa.png', pm: 'pm.png', portée: 'po.png', tacle: 'tacle.png', fuite: 'fuite.png', puissance: 'puissance.png',
  résistance: 'resMultiElement.png', 'dommages reçus': 'dmgRecus.png',
}

function french(value) {
  return typeof value === 'string' ? value : value?.fr || ''
}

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
    batch.forEach((id) => query.append('id[$in]', String(id)))
    const response = await fetchJson(`/${resource}?${query}`)
    rows.push(...response.data)
    process.stdout.write(`\r${resource}: ${Math.min(index + batch.length, ids.length)}/${ids.length}`)
  }
  process.stdout.write('\n')
  const received = new Set(rows.map((row) => row.id))
  const missing = ids.filter((id) => !received.has(id))
  if (!missing.length) return rows
  const recovered = await Promise.all(missing.map(async (id) => {
    const response = await fetchJson(`/${resource}?id=${id}&$limit=1`)
    return response.data[0] || null
  }))
  console.log(`${resource}: recovered ${recovered.filter(Boolean).length}/${missing.length} individual records`)
  return [...rows, ...recovered.filter(Boolean)]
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

function normalizeSpell(spell, levelsById) {
  return {
    id: spell.id,
    order: spell.order || 0,
    name: french(spell.name),
    description: french(spell.description),
    iconId: spell.iconId,
    levels: (spell.spellLevels || []).map((id) => levelsById.get(id)).filter(Boolean).map(normalizeLevel),
  }
}

function statSources(grade) {
  const bonus = grade.bonusCharacteristics || {}
  const resistance = (property, label, iconFile) => ({ label, value: Number(grade[property] || 0), iconFile })
  const rawResistance = (property, label, iconFile) => ({ label, value: Number(bonus[property] || 0), iconFile })
  return {
    health: Number(grade.lifePoints || 0) + Number(bonus.lifePoints || 0),
    actionPoints: Number(grade.actionPoints || 0),
    movementPoints: Number(grade.movementPoints || 0),
    range: Number(grade.bonusRange || 0),
    utility: [
      { label: 'Fuite', value: Number(bonus.tackleEvade || 0), iconFile: 'fuite.png' },
      { label: 'Tacle', value: Number(bonus.tackleBlock || 0), iconFile: 'tacle.png' },
    ],
    flatResistances: [
      rawResistance('neutralResistance', 'Résistance Neutre', 'resNeutre.png'), rawResistance('earthResistance', 'Résistance Terre', 'resTerre.png'),
      rawResistance('fireResistance', 'Résistance Feu', 'resFeu.png'), rawResistance('waterResistance', 'Résistance Eau', 'resEau.png'),
      rawResistance('airResistance', 'Résistance Air', 'resAir.png'),
    ],
    percentResistances: [
      resistance('neutralResistance', 'Résistance Neutre', 'resNeutre.png'), resistance('earthResistance', 'Résistance Terre', 'resTerre.png'),
      resistance('fireResistance', 'Résistance Feu', 'resFeu.png'), resistance('waterResistance', 'Résistance Eau', 'resEau.png'), resistance('airResistance', 'Résistance Air', 'resAir.png'),
    ],
  }
}

async function downloadSpellIcons(spells) {
  const iconIds = [...new Set(spells.map((spell) => Number(spell.iconId)).filter(Number.isFinite))]
  await mkdir(ICON_DIRECTORY, { recursive: true })
  for (let index = 0; index < iconIds.length; index += 12) {
    const batch = iconIds.slice(index, index + 12)
    await Promise.all(batch.map(async (id) => {
      const response = await fetch(`${API_ROOT}/img/spells/sort_${id}.png`)
      if (response.ok) await writeFile(resolve(ICON_DIRECTORY, `${id}.png`), new Uint8Array(await response.arrayBuffer()))
    }))
    process.stdout.write(`\rspell-icons: ${Math.min(index + batch.length, iconIds.length)}/${iconIds.length}`)
  }
  process.stdout.write('\n')
}

const catalog = JSON.parse(await readFile(SPELL_CATALOG_PATH, 'utf8'))
const rootMonsterIds = [...new Set(catalog.classes.flatMap((characterClass) => characterClass.spells)
  .flatMap((spell) => spell.levels)
  .flatMap((level) => level.effects.filter((effect) => SUMMON_EFFECT_IDS.has(effect.effectId)).map((effect) => effect.diceNum)))]
// An invocation can itself summon another entity (for example La Surpuissante
// -> La Fourbe). Keep following those links so every visible “Invoque” button
// opens a real local profile instead of a dead end.
const monstersById = new Map()
const spellsById = new Map()
const levelsById = new Map()
let pendingMonsterIds = rootMonsterIds
while (pendingMonsterIds.length) {
  const fetchedMonsters = await fetchByIds('monsters', pendingMonsterIds)
  fetchedMonsters.forEach((monster) => monstersById.set(monster.id, monster))

  const missingSpellIds = [...new Set(fetchedMonsters.flatMap((monster) => monster.spells || []))]
    .filter((id) => !spellsById.has(id))
  const fetchedSpells = missingSpellIds.length ? await fetchByIds('spells', missingSpellIds) : []
  fetchedSpells.forEach((spell) => spellsById.set(spell.id, spell))

  const missingLevelIds = [...new Set(fetchedSpells.flatMap((spell) => spell.spellLevels || []))]
    .filter((id) => !levelsById.has(id))
  const fetchedLevels = missingLevelIds.length ? await fetchByIds('spell-levels', missingLevelIds) : []
  fetchedLevels.forEach((level) => levelsById.set(level.id, level))

  pendingMonsterIds = [...new Set(fetchedLevels.flatMap((level) => level.effects || [])
    .filter((effect) => SUMMON_EFFECT_IDS.has(effect.effectId))
    .map((effect) => effect.diceNum))]
    .filter((id) => !monstersById.has(id))
}
const monsters = [...monstersById.values()]
const specialTurretSpellIds = [...new Set([...STEAMER_SPECIAL_TURRET_SPELLS.values()].map(({ spellId }) => spellId))]
const extraTurretSpells = await fetchByIds('spells', specialTurretSpellIds.filter((id) => !spellsById.has(id)))
extraTurretSpells.forEach((spell) => spellsById.set(spell.id, spell))
const extraTurretLevelIds = [...new Set(extraTurretSpells.flatMap((spell) => spell.spellLevels || []))]
const extraTurretLevels = await fetchByIds('spell-levels', extraTurretLevelIds.filter((id) => !levelsById.has(id)))
extraTurretLevels.forEach((level) => levelsById.set(level.id, level))
const spells = [...spellsById.values()]
const monsterIds = [...monstersById.keys()]
const monsterSpellIds = [...spellsById.keys()]
const profiles = Object.fromEntries(monsters.map((monster) => [monster.id, {
  monsterId: monster.id,
  name: french(monster.name),
  characteristicRatios: (monster.characRatios || [])
    .map(([characteristicId, ratio]) => ({ characteristicId: Number(characteristicId), ratio: Number(ratio) }))
    .filter(({ characteristicId, ratio }) => Number.isFinite(characteristicId) && Number.isFinite(ratio)),
  grades: (monster.grades || []).map((grade) => ({ grade: grade.grade, stats: statSources(grade) })),
  spells: [
    ...(monster.spells || []).map((id) => spells.find((spell) => spell.id === id)).filter(Boolean).map((spell) => normalizeSpell(spell, levelsById)),
    ...(() => {
      const special = STEAMER_SPECIAL_TURRET_SPELLS.get(monster.id)
      const spell = special && spellsById.get(special.spellId)
      return spell ? [{ ...normalizeSpell(spell, levelsById), summonGrade: special.grade, usesSourceSpellGrade: true }] : []
    })(),
  ],
}]))

await downloadSpellIcons(spells)
await mkdir(dirname(OUTPUT_PATH), { recursive: true })
await writeFile(
  OUTPUT_PATH,
  `// Generated by scripts/sync-summon-catalog.mjs from DofusDB. Do not edit manually.\nimport type { SummonProfile } from '../summonCatalog'\n\nconst summonProfiles: Record<number, SummonProfile> = ${JSON.stringify(profiles)}\n\nexport default summonProfiles\n`,
  'utf8',
)
console.log(`Saved ${monsters.length}/${monsterIds.length} invocation profiles and ${spells.length}/${monsterSpellIds.length} monster spells to ${OUTPUT_PATH}`)
