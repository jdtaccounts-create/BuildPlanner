<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import SpellZone from 'spellzone/src/index.mjs'
import MapTools from 'spellzone/src/MapTools.mjs'
import { buildStats, characterBaseHitPoints, characteristicThresholdBonus, createEmptyBuildState, equippedItems, type BuildStat } from '../domain/build'
import type { BuildState, CatalogData, CatalogItem, Characteristic, EffectDefinition, ItemSpecialEffect } from '../domain/types'
import { projectItemDescription } from '../domain/itemDescription'
import { characteristicLabel } from '../domain/characteristicLabels'
import { STAT_ICON_FILES, localStatIconUrl, standardStatIconUrl } from '../compositions/statIcons'
import { summonCharacteristicRow, summonResource } from '../domain/summonCharacteristicPresentation'
import type { Spell, SpellBuffDefinition, SpellCatalog, SpellLevel } from '../domain/spells'
import { loadCatalogData } from '../data/repository'
import { loadSpellCatalog } from '../data/spellCatalog'
import { SPELL_BUFF_CATALOG } from '../data/spellBuffCatalog'
import { summonProfileForMonster, type SummonProfile } from '../data/summonCatalog'
import {
  loadBuildPlannerSetting,
  loadCachedImagesForIds,
  loadEffectIcons,
  loadSharedJson,
  saveBuildPlannerSetting,
} from '../data/storage'
import { calculateSpellDamageRange, type SpellDamageElement } from '../domain/spellDamage'

const emit = defineEmits<{ close: [] }>()
const props = defineProps<{ build: BuildState }>()

type Coordinate = { x: number; y: number }
type SpellFilterKey = 'earth' | 'fire' | 'water' | 'air' | 'healing' | 'summon' | 'bonus' | 'placement' | 'withdrawal' | 'push'
type SpellFilterOption = { key: SpellFilterKey; label: string; icon?: string; iconFile?: string; iconSource?: 'damage' | 'buff' }
type SpellEffect = SpellLevel['effects'][number]
type DamageLine = { label?: string; value: string; iconFile: string; tone?: 'withdrawal'; prefix?: string; contextIconFile?: string; contextIconPrefix?: string; valueIconFile?: string; valueSuffix?: string }
type DamageLineGroup = { title?: string; lines: DamageLine[] }
type BuffLine = SpellBuffDefinition & { iconFile?: string; fallbackIcon: string; valueEffectIndex?: number; chargeLabel?: string; condition?: string; duration?: number; valueIconFile?: string; valueSuffix?: string }
type BuffLibraryEntry = {
  id: string
  classId: number
  className: string
  spell: Spell
  level: SpellLevel
  buff: BuffLine
  value: string
  condition?: string
}
type BuffLibraryGroup = {
  classId: number
  className: string
  classSymbol: string
  iconUrl?: string
  entries: BuffLibraryEntry[]
}
type AppliedBuildModifier = {
  statKey: string
  value: number
  count: number
  label: string
  spellName: string
  className: string
}
type BuffClassification = Pick<SpellBuffDefinition, 'recipient' | 'label' | 'valueText' | 'displayAsMalus'>
type ModifierDisplayLine = { kind: 'bonus' | 'malus'; buff?: BuffLine; malus?: DamageLine; label?: string }
type ModifierDisplayGroup = { title?: string; lines: ModifierDisplayLine[] }
type MovementLine = { label: string; value?: string; icon?: string; iconFile?: string }
type SummonLine = {
  name: string
  inheritsCasterStats: boolean
  sourceSpell: Spell
  profile?: SummonProfile
  // `grade` is always the rank of the spell that invokes the entity.  The
  // summoned monster has its own grade, supplied by the summon effect.
  grade?: number
  monsterGrade?: number
}
type SummonStat = { key?: string; label: string; value: number; iconFile?: string; suffix?: string }
type CounterScenario = {
  min?: number
  max?: number
  labels?: string[]
  bonuses?: number[]
  source?: 'triggered' | 'used-movement-points' | 'remaining-movement-points'
}
type DamageEffectContext = { label?: string; prefix?: string; iconFile?: string; iconPrefix?: string; spacedPercent?: boolean; omitCritical?: boolean; valueIconFile?: string; valueSuffix?: string }

const CHARACTER_CLASSES = [
  { key: 'feca', label: 'Féca', id: 1, symbol: 'symbol_1.png' },
  { key: 'osamodas', label: 'Osamodas', id: 2, symbol: 'symbol_2.png' },
  { key: 'enutrof', label: 'Enutrof', id: 3, symbol: 'symbol_3.png' },
  { key: 'sram', label: 'Sram', id: 4, symbol: 'symbol_4.png' },
  { key: 'xelor', label: 'Xélor', id: 5, symbol: 'symbol_5.png' },
  { key: 'ecaflip', label: 'Écaflip', id: 6, symbol: 'symbol_6.png' },
  { key: 'eniripsa', label: 'Eniripsa', id: 7, symbol: 'symbol_7.png' },
  { key: 'iop', label: 'Iop', id: 8, symbol: 'symbol_8.png' },
  { key: 'cra', label: 'Crâ', id: 9, symbol: 'symbol_9.png' },
  { key: 'sadida', label: 'Sadida', id: 10, symbol: 'symbol_10.png' },
  { key: 'sacrieur', label: 'Sacrieur', id: 11, symbol: 'symbol_11.png' },
  { key: 'pandawa', label: 'Pandawa', id: 12, symbol: 'symbol_12.png' },
  { key: 'roublard', label: 'Roublard', id: 13, symbol: 'symbol_13.png' },
  { key: 'zobal', label: 'Zobal', id: 14, symbol: 'symbol_14.png' },
  { key: 'steamer', label: 'Steamer', id: 15, symbol: 'symbol_15.png' },
  { key: 'eliotrope', label: 'Eliotrope', id: 16, symbol: 'symbol_16.png' },
  { key: 'huppermage', label: 'Huppermage', id: 17, symbol: 'symbol_17.png' },
  { key: 'ouginak', label: 'Ouginak', id: 18, symbol: 'symbol_18.png' },
  { key: 'forgelance', label: 'Forgelance', id: 20, symbol: 'symbol_20.png' },
]

const SPELL_FILTER_OPTIONS: SpellFilterOption[] = [
  { key: 'earth', label: 'Terre', iconFile: 'terre.png', iconSource: 'damage' },
  { key: 'fire', label: 'Feu', iconFile: 'feu.png', iconSource: 'damage' },
  { key: 'water', label: 'Eau', iconFile: 'eau.png', iconSource: 'damage' },
  { key: 'air', label: 'Air', iconFile: 'air.png', iconSource: 'damage' },
  { key: 'healing', label: 'Soin', iconFile: 'soin.png', iconSource: 'damage' },
  { key: 'summon', label: 'Invocation', iconFile: 'invocation.png', iconSource: 'buff' },
  { key: 'bonus', label: 'Bonus', iconFile: 'puissance.png', iconSource: 'buff' },
  { key: 'placement', label: 'Placement', icon: 'open_with' },
  { key: 'withdrawal', label: 'Retrait', icon: 'remove_circle_outline' },
  { key: 'push', label: 'Dopou', iconFile: 'dmgPoussee.png', iconSource: 'damage' },
]

const source: Coordinate = { x: 10, y: 0 }
const target = ref<Coordinate>({ x: 10, y: -4 })
// Do not briefly highlight Iop while the saved build is still loading.
// The actual class is assigned as soon as the planner state is available.
const selectedClassKey = ref('')
const activeView = ref<'catalog' | 'preview'>('catalog')
const spellDamageDisplay = ref<'base' | 'calculated'>('calculated')
const spellSelectionMode = ref<'none' | 'filters' | 'all' | 'manual'>('all')
const spellFilterPanelOpen = ref(false)
const selectedSpellFilters = ref<SpellFilterKey[]>([])
const spellFilterPanel = ref<HTMLElement | null>(null)
const spellFilterToggle = ref<HTMLElement | null>(null)
const selectedSpellId = ref<number | null>(null)
const selectedGrade = ref<number | null>(null)
const selectedSpellIds = ref<number[]>([])
const cardGradeBySpell = ref<Record<number, number>>({})
const descriptionTooltip = ref<{ text: string; x: number; y: number } | null>(null)
const selectedSummon = ref<SummonLine | null>(null)
const loading = ref(true)
const buildRows = ref<BuildStat[]>([])
const activeBuild = ref<BuildState>(createEmptyBuildState())
const catalogData = shallowRef<CatalogData | null>(null)
// The spell catalogue contains thousands of nested records. It is immutable
// after its lazy import, so a shallow reference avoids turning every spell and
// effect into a Vue proxy.
const spellCatalog = shallowRef<SpellCatalog | null>(null)
const spellError = ref('')
const effectDefinitions = ref<EffectDefinition[]>([])
const damageIconUrls = ref<Map<string, string>>(new Map())
const buffIconUrls = ref<Map<string, string>>(new Map())
const equipmentIconUrls = ref<Map<number, string>>(new Map())
const buffSearch = ref('')
const appliedBuffCounts = ref<Record<string, number>>({})
const spellGallery = ref<HTMLElement | null>(null)
const spellVariantPairs = ref<HTMLElement | null>(null)
const spellGalleryHasScroll = ref(false)
const spellBuffList = ref<HTMLElement | null>(null)
const spellBuffListHasScroll = ref(false)
const spellDetails = ref<HTMLElement | null>(null)
const spellDetailsHasScroll = ref(false)
const maximumRange = 6
const LIFE_STEAL_EFFECT_IDS = new Set([82, 91, 92, 93, 94, 95, 2828])
// Some combat effects do not use the standard "dommages <élément>" wording
// (damage based on HP, healing based on damage done, best/worst element…).
// Keep their IDs here so they are never mistaken for a stat modifier and lose
// their combat line.
const DIRECT_DAMAGE_EFFECT_IDS = new Set([
  ...LIFE_STEAL_EFFECT_IDS,
  89, 100, 279, 1092, 1109, 1118, 2020, 2822, 2832, 2973, 3002,
])
const HIDDEN_DAMAGE_SPELL_IDS = new Set([12945, 13018, 14313, 14000])
// These spells only modify a summoned entity, never the player character.
// Their stat effects must not be rendered as player buffs nor added to the
// applied-buffs library.
const NON_CHARACTER_MODIFIER_SPELL_IDS = new Set([23401, 13572])
const TRIGGERED_SPELL_EFFECT_IDS = new Set([400, 401, 402, 1091, 1165])
const NON_DAMAGE_CARD_EFFECT_IDS = new Set([786, 1039, 1171, 1223, 2973])
// DofusDB does not set a reusable stack ceiling for most self-only spells. In
// that case their real ceiling for a single turn is their cast limit instead.
// Mot Alchimique is intentionally excluded: its four stat lines are one
// indivisible transformation, never several independently stackable casts.
const SELF_BUFF_STACK_CAP_OVERRIDES: Record<string, number> = {
  'Mot Alchimique': 1,
}
// Same reading order as global forgemagie and set bonuses. Unknown combat-only
// labels deliberately remain at the end, ordered alphabetically.
const BUFF_DISPLAY_ORDER: Record<string, number> = {
  PA: 10,
  PM: 11,
  PO: 12,
  Invocation: 13,
  Vitalité: 20,
  'PV max': 20,
  Sagesse: 21,
  Force: 30,
  Intelligence: 31,
  Chance: 32,
  Agilité: 33,
  Puissance: 34,
  Initiative: 40,
  Prospection: 41,
  Critique: 42,
  Critiques: 42,
  Soins: 43,
  'Soins reçus': 44,
  'Dommages Neutre': 50,
  'Dommages Terre': 51,
  'Dommages Feu': 52,
  'Dommages Eau': 53,
  'Dommages Air': 54,
  Dommages: 55,
  'Dommages Critiques': 56,
  'Dommages Poussée': 57,
  'Dommages aux armes': 58,
  'Dommages aux sorts': 59,
  'Dommages mêlée': 60,
  'Dommages distance': 61,
  'Dommages finaux': 62,
  'Dommages reçus': 65,
  Résistances: 70,
  'Résistances Neutre': 70,
  'Résistances Terre': 71,
  'Résistances Feu': 72,
  'Résistances Eau': 73,
  'Résistances Air': 74,
  'Résistances Poussée': 81,
  'Résistances mêlée': 82,
  'Résistances aux armes': 83,
  'Résistances distance': 84,
  'Résistances aux sorts': 85,
  Fuite: 90,
  Tacle: 91,
  'Retrait PA': 92,
  'Esquive PA': 93,
  'Retrait PM': 94,
  'Esquive PM': 95,
}
const SPELL_BUFFS_BY_SPELL_ID = new Map<number, SpellBuffDefinition[]>()
SPELL_BUFF_CATALOG.forEach((buff) => {
  const entries = SPELL_BUFFS_BY_SPELL_ID.get(buff.spellId) || []
  entries.push(buff)
  SPELL_BUFFS_BY_SPELL_ID.set(buff.spellId, entries)
})
const MOVEMENT_EFFECTS: Record<number, { label: string; icon?: string; iconFile?: string; usesDice?: boolean }> = {
  4: { label: 'Téléporte', iconFile: 'teleporter.png' },
  5: { label: 'Repousse', iconFile: 'dmgPoussee.png', usesDice: true },
  6: { label: 'Attire', iconFile: 'attirer.png', usesDice: true },
  8: { label: 'Échange de positions', iconFile: 'echanger.png' },
  779: { label: 'Téléporte à la position précédente', iconFile: 'teleporter.png' },
  825: { label: 'Téléporte', iconFile: 'teleporter.png' },
  826: { label: 'Téléporte', iconFile: 'teleporter.png' },
  1021: { label: 'Repousse', iconFile: 'dmgPoussee.png', usesDice: true },
  1022: { label: 'Attire', iconFile: 'attirer.png', usesDice: true },
  1023: { label: 'Échange de positions', iconFile: 'echanger.png' },
  1043: { label: "Attire jusqu'à la case visée", iconFile: 'attirer.png' },
  1099: { label: 'Téléporte à la position de début de tour', iconFile: 'teleporter.png' },
  1100: { label: 'Téléporte à la position précédente', iconFile: 'teleporter.png' },
  1101: { label: 'Téléporte ou échange de positions', iconFile: 'teleporter.png' },
  1103: { label: 'Repousse', iconFile: 'dmgPoussee.png', usesDice: true },
  1155: { label: 'Téléporte', iconFile: 'teleporter.png' },
  4001: { label: 'Repousse', iconFile: 'dmgPoussee.png', usesDice: true },
  4002: { label: 'Repousse', iconFile: 'dmgPoussee.png', usesDice: true },
  4003: { label: 'Repousse', iconFile: 'dmgPoussee.png', usesDice: true },
  1041: { label: 'Recul', iconFile: 'attirer.png', usesDice: true },
  1042: { label: 'Avance', iconFile: 'dmgPoussee.png', usesDice: true },
  1104: { label: 'Téléporte symétriquement par rapport à la cible', iconFile: 'teleporter.png' },
  1105: { label: 'Téléporte symétriquement par rapport au lanceur', iconFile: 'teleporter.png' },
  1106: { label: 'Téléporte symétriquement', iconFile: 'teleporter.png' },
  // Pandawa's throw is a direct displacement too. Until a dedicated visual is
  // introduced, reuse the neutral displacement icon validated for teleport.
  51: { label: 'Lance', icon: 'open_with' },
}
const SRAM_SUMMONS: Record<number, string> = { 12915: 'Double', 12936: 'Comploteur' }
const SUMMON_EFFECT_IDS = new Set([181, 405, 1008, 1011, 2796])
const WITHDRAWAL_EFFECTS: Record<number, { label: string; iconFile: string }> = {
  77: { label: 'PM', iconFile: 'pm.png' },
  101: { label: 'PA', iconFile: 'pa.png' },
  1079: { label: 'PA', iconFile: 'pa.png' },
  168: { label: 'PA', iconFile: 'pa.png' },
  127: { label: 'PM', iconFile: 'pm.png' },
  1080: { label: 'PM', iconFile: 'pm.png' },
  169: { label: 'PM', iconFile: 'pm.png' },
  116: { label: 'PO', iconFile: 'po.png' },
  145: { label: 'Dommages', iconFile: 'dommages.png' },
  152: { label: 'Chance', iconFile: 'eau.png' },
  154: { label: 'Agilité', iconFile: 'air.png' },
  155: { label: 'Intelligence', iconFile: 'feu.png' },
  157: { label: 'Force', iconFile: 'terre.png' },
  171: { label: 'Critiques', iconFile: 'critique.png' },
  417: { label: 'Résistances Poussée', iconFile: 'resPoussee.png' },
  754: { label: 'Fuite', iconFile: 'fuite.png' },
  755: { label: 'Tacle', iconFile: 'tacle.png' },
  1075: { label: "tours d'envoûtements", iconFile: 'tour.png' },
  1172: { label: 'Dommages finaux', iconFile: 'dmgEnvoyes.png' },
}
const EROSION_EFFECTS: Record<number, 1 | -1> = { 776: 1, 3804: -1 }
const DAMAGE_ICON_FILES = ['air.png', 'attirer.png', 'critique.png', 'dmgCritique.png', 'dmgEnvoyes.png', 'dmgPoussee.png', 'dmgRecus.png', 'dommages.png', 'eau.png', 'echanger.png', 'erosion.png', 'esquivePA.png', 'esquivePM.png', 'feu.png', 'fuite.png', 'invocation.png', 'multiElement.png', 'neutre.png', 'pa.png', 'pm.png', 'po.png', 'pv.png', 'renvoi.png', 'resCrit.png', 'resMultiElement.png', 'resPoussee.png', 'soin.png', 'soinRecu.png', 'tacle.png', 'teleporter.png', 'terre.png', 'tour.png']
const BUFF_ICON_FILES = [
  'air.png', 'critique.png', 'dmgArme.png', 'dmgCritique.png', 'dmgDistance.png', 'dmgEnvoyes.png', 'dmgMelee.png', 'dmgPoussee.png', 'dmgRecus.png', 'dmgSort.png', 'dommages.png',
  'eau.png', 'esquivePA.png', 'esquivePM.png', 'feu.png', 'fuite.png', 'invocation.png', 'pa.png', 'pm.png', 'po.png', 'puissance.png', 'pv.png',
  'resAir.png', 'resCrit.png', 'resDistance.png', 'resEau.png', 'resFeu.png', 'resMelee.png', 'resMultiElement.png', 'resNeutre.png', 'resPoussee.png', 'resTerre.png',
  'retraitPA.png', 'retraitPM.png', 'renvoi.png', 'soin.png', 'soinRecu.png', 'tacle.png', 'terre.png', 'bouclier.png',
]
const BUFF_ICON_BY_LABEL: Record<string, string> = {
  Agilité: STAT_ICON_FILES.agility, Chance: STAT_ICON_FILES.chance, Critique: STAT_ICON_FILES.criticalHit, Dommages: STAT_ICON_FILES.allDamageBonus, 'Dommages finaux': 'dmgEnvoyes.png',
  'Dommages armes': STAT_ICON_FILES.dealtDamageMultiplierWeapon, 'Dommages Critiques': STAT_ICON_FILES.criticalDamageBonus, 'Dommages distance': STAT_ICON_FILES.dealtDamageMultiplierDistance, 'Dommages mêlée': STAT_ICON_FILES.dealtDamageMultiplierMelee, 'Dommages Poussée': STAT_ICON_FILES.pushDamageBonus,
  'Dommages reçus': 'dmgRecus.png', 'Dommages aux sorts': STAT_ICON_FILES.dealtDamageMultiplierSpells, Renvoi: 'renvoi.png',
  Force: STAT_ICON_FILES.strength, Fuite: STAT_ICON_FILES.tackleEvade, Intelligence: STAT_ICON_FILES.intelligence, Invocation: STAT_ICON_FILES.maxSummonedCreaturesBoost, PA: STAT_ICON_FILES.actionPoints, PM: STAT_ICON_FILES.movementPoints, PO: STAT_ICON_FILES.range, Portée: STAT_ICON_FILES.range,
  Puissance: STAT_ICON_FILES.damagePercent, Tacle: STAT_ICON_FILES.tackleBlock, Vitalité: STAT_ICON_FILES.vitality, 'Esquive PA': STAT_ICON_FILES.DodgeApLostProbability, 'Esquive PM': STAT_ICON_FILES.DodgeMpLostProbability, 'Retrait PA': STAT_ICON_FILES.apReduction, 'Retrait PM': STAT_ICON_FILES.mpReduction,
  Soins: STAT_ICON_FILES.healBonus, Soin: STAT_ICON_FILES.healBonus, 'Soins reçus': 'soinRecu.png', 'Soins finaux': 'soin.png', "Soin sur l'attaquant": 'soin.png', Bouclier: 'bouclier.png', 'PV max': STAT_ICON_FILES.vitality,
  Résistances: 'resMultiElement.png', 'Résistances Air': STAT_ICON_FILES.airElementResistPercent, 'Résistances Critiques': STAT_ICON_FILES.criticalDamageReduction, 'Résistances distance': STAT_ICON_FILES.receivedDamageMultiplierDistance,
  'Résistances Eau': STAT_ICON_FILES.waterElementResistPercent, 'Résistances Feu': STAT_ICON_FILES.fireElementResistPercent, 'Résistances mêlée': STAT_ICON_FILES.receivedDamageMultiplierMelee, 'Résistances Neutre': STAT_ICON_FILES.neutralElementResistPercent,
  'Résistances Poussée': STAT_ICON_FILES.pushDamageReduction, 'Résistances Terre': STAT_ICON_FILES.earthElementResistPercent,
}
// Only map modifiers that have a direct counterpart in the build's stat model.
// Combat-state effects (healing on attacker, shields, reflected damage, received
// damage…) deliberately stay out of this map until their own simulator exists.
const BUILD_STAT_KEY_BY_BUFF_LABEL: Record<string, string> = {
  Force: 'strength', Intelligence: 'intelligence', Chance: 'chance', Agilité: 'agility', Vitalité: 'vitality',
  Puissance: 'damagePercent', Dommages: 'allDamageBonus', 'Dommages Critiques': 'criticalDamageBonus',
  'Dommages Poussée': 'pushDamageBonus', 'Dommages aux sorts': 'dealtDamageMultiplierSpells',
  'Dommages distance': 'dealtDamageMultiplierDistance', 'Dommages mêlée': 'dealtDamageMultiplierMelee',
  PA: 'actionPoints', PM: 'movementPoints', PO: 'range', Portée: 'range', Fuite: 'tackleEvade', Tacle: 'tackleBlock',
  'Esquive PA': 'DodgeApLostProbability', 'Esquive PM': 'DodgeMpLostProbability',
  'Retrait PA': 'apReduction', 'Retrait PM': 'mpReduction', Soins: 'healBonus',
  'Dommages finaux': 'finalDamagePercent',
}
const NON_BUILD_BUFF_LABELS = new Set(['Renvoi', 'Soin sur l\'attaquant', 'Bouclier'])
const DAMAGE_COUNTER_SCENARIOS: Record<number, CounterScenario> = {
  // The documented PA-removal stack cap is unrelated to the damage charge.
  // DofusDB only exposes the first charged damage state, pending an in-game
  // confirmation of the actual cap.
  32435: { max: 1, labels: ['Non chargé', 'Chargé'] },
  32436: { max: 4 },
  32442: { max: 6 },
  32450: { max: 4 },
  // Massacrante uses a U1 half-circle: target cell plus its two side cells.
  32457: { min: 1, max: 3, labels: ['', '1 entité dans la zone', '2 entités dans la zone', '3 entités dans la zone'] },
  // DofusDB exposes the two delayed bonuses separately. They are successive
  // power levels, not a single linear +N bonus repeated three times.
  32456: { max: 2, bonuses: [0, 24, 32] },
  // Expiation receives the same +36 damage bonus twice: its third state is
  // therefore the base damage plus 72, not a duplicate of the second state.
  32438: { max: 2, bonuses: [0, 36, 72] },
  32454: { max: 4 },
  25861: { max: 3 },
  25882: { max: 1, labels: ['Non chargé', 'Chargé'] },
  25866: { max: 5 },
  23263: { max: 4 },
  23750: { max: 4 },
  14342: { max: 6 },
  13138: { max: 1, labels: ['Non chargé', 'Chargé'] },
  13124: { max: 1, labels: ['Non chargé', 'Chargé'] },
  13156: { max: 2 },
  13146: { max: 4 },
  13768: { max: 4 },
  13762: { max: 4 },
  // Ouginak: these two spells add a fixed damage bonus for each entity in
  // the four orthogonal cells. The API exposes the per-entity increment.
  13789: { max: 4, labels: ['0 allié au contact de la Proie', '1 allié au contact de la Proie', '2 alliés au contact de la Proie', '3 alliés au contact de la Proie', '4 alliés au contact de la Proie'] },
  13793: { max: 4, labels: ['0 ennemi au contact', '1 ennemi au contact', '2 ennemis au contact', '3 ennemis au contact', '4 ennemis au contact'] },
  12815: { max: 4 },
  13469: { max: 5 },
  13569: { max: 5 },
  12932: { max: 5 },
  12936: { max: 5 },
  12933: { max: 5 },
  // Piège Funeste compte les ennemis autour de sa case centrale : un cercle de taille 2
  // contient 12 cases disponibles autour du piège.
  12948: { max: 12, source: 'triggered' },
  13358: { source: 'used-movement-points' },
  13254: { max: 3 },
  13300: { max: 6 },
  13256: { max: 1, labels: ['Sans Téléfrag', 'Cible Téléfrag'] },
  13253: { max: 3, labels: ['0 cible Téléfrag', '1 cible Téléfrag', '2 cibles Téléfrag', '3 cibles Téléfrag'] },
  12878: { max: 4 },
  13111: { max: 1, labels: ['Non chargé', 'Chargé'] },
  13144: { min: 1, max: 5, labels: ['', '1 ennemi dans la zone', '2 ennemis dans la zone', '3 ennemis dans la zone', '4 ennemis dans la zone', '5 ennemis dans la zone'] },
  13570: { max: 6, labels: ['0 arbre feuillu', '1 arbre feuillu', '2 arbres feuillus', '3 arbres feuillus', '4 arbres feuillus', '5 arbres feuillus', '6 arbres feuillus'] },
  13858: { max: 3, labels: ['0 tourelle évoluée', '1 tourelle évoluée', '2 tourelles évoluées', '3 tourelles évoluées'] },
}
const DAMAGE_CONTEXT_LABELS: Record<number, string> = {
  32438: 'Bonus des prochains lancers',
  32446: 'Lancers sur le même ennemi',
  32457: 'Entités dans la zone',
  32429: 'Cible avec bouclier',
  32456: 'Bonus des prochains lancers',
  32472: 'Vie érodée de la cible',
  13358: 'PM utilisés ce tour',
  13111: 'Charge à la récupération',
  13144: 'Ennemis dans la zone',
  13789: 'Alliés au contact de la Proie',
  13793: 'Ennemis au contact du lanceur',
  12781: 'État du Pandawa et lancer précédent',
  13570: 'Arbres feuillus du lanceur',
  13858: 'Tourelles évoluées dans la zone',
  13253: 'Entités Téléfrag dans la zone',
}
const DAMAGE_EFFECT_CONTEXTS: Record<number, Record<number, DamageEffectContext>> = {
  13145: { 1013: { label: 'restants', iconFile: 'pm.png' } },
  32460: { 1016: { label: 'restants', iconFile: 'pm.png' } },
  12759: { 1109: { valueIconFile: 'pv.png', valueSuffix: 'max', spacedPercent: true } },
  12738: { 89: { valueIconFile: 'pv.png', valueSuffix: 'restants du lanceur', spacedPercent: true } },
  12760: { 89: { valueIconFile: 'pv.png', valueSuffix: 'restants du lanceur', spacedPercent: true } },
  12741: { 1118: { valueIconFile: 'erosion.png', valueSuffix: 'du lanceur', spacedPercent: true, omitCritical: true } },
  32472: { 1092: { valueIconFile: 'erosion.png', valueSuffix: 'de la cible', spacedPercent: true } },
  14011: { 1109: { valueIconFile: 'pv.png', valueSuffix: 'max', spacedPercent: true } },
  13404: {
    89: { valueIconFile: 'pv.png', valueSuffix: 'restants du lanceur', spacedPercent: true },
    279: { valueIconFile: 'pv.png', valueSuffix: 'manquants du lanceur', spacedPercent: true },
  },
  13832: { 1109: { valueIconFile: 'pv.png', valueSuffix: 'max', spacedPercent: true } },
  13868: { 1109: { valueIconFile: 'pv.png', valueSuffix: 'max', spacedPercent: true } },
  13871: { 1109: { valueIconFile: 'pv.png', valueSuffix: 'max', spacedPercent: true } },
  13862: { 1109: { valueIconFile: 'pv.png', valueSuffix: 'max', spacedPercent: true } },
  13849: { 1109: { valueIconFile: 'pv.png', valueSuffix: 'max', spacedPercent: true } },
}
// These effects retain the same meaning regardless of the spell carrying
// them. Keep the rendering rule global so a newly added class cannot regress
// to an unexplained bare percentage.
const GENERIC_DAMAGE_EFFECT_CONTEXTS: Record<number, DamageEffectContext> = {
  1109: { valueIconFile: 'pv.png', valueSuffix: 'max', spacedPercent: true },
  // DofusDB exposes these direct targeted heals separately from the matching
  // damage/steal effect used by several summon attacks.
  2998: {},
  2999: {},
  3000: {},
  3002: {},
}
const DAMAGE_STATE_VARIANTS: Record<number, Array<{ label?: string; effectIndex: number }>> = {
  12796: [{ label: 'Sobre', effectIndex: 0 }, { label: 'Saoul', effectIndex: 1 }],
  12797: [{ label: 'Sobre', effectIndex: 0 }, { label: 'Saoul', effectIndex: 1 }],
  12917: [{ label: 'Cible ≥ 50 % PV', effectIndex: 0 }, { label: 'Cible < 50 % PV', effectIndex: 1 }],
  12921: [{ label: 'Cible ≥ 50 % PV', effectIndex: 0 }, { label: 'Cible < 50 % PV', effectIndex: 1 }],
  12941: [
    { label: 'Centre', effectIndex: 0 },
    { label: '1 case du centre', effectIndex: 1 },
    { label: '2 cases du centre', effectIndex: 2 },
    { label: 'Extrémité', effectIndex: 3 },
  ],
  32429: [{ effectIndex: 0 }, { label: 'Cible avec bouclier', effectIndex: 1 }],
  // Abolition's lighter line is unconditional; only its stronger line is
  // granted against a target carrying a shield.
  32453: [{ effectIndex: 0 }, { label: 'Cible avec bouclier', effectIndex: 1 }],
  12803: [{ effectIndex: 0 }, { label: "Sortie de l'état Saoul ce tour", effectIndex: 1 }],
  13433: [{ effectIndex: 0 }, { label: 'Allié', effectIndex: 1 }],
  14411: [{ effectIndex: 0 }, { label: 'Allié', effectIndex: 1 }],
  // Dévorante has three life-steal steps on the initial target, then three
  // delayed damage steps when the next cast switches target.
  32446: [
    { label: '0 lancer consécutif', effectIndex: 0 },
    { label: '1 lancer consécutif', effectIndex: 1 },
    { label: '2 lancers consécutifs', effectIndex: 2 },
    { label: 'Autre cible après 1 lancer', effectIndex: 3 },
    { label: 'Autre cible après 2 lancers', effectIndex: 4 },
    { label: 'Autre cible après 3 lancers', effectIndex: 5 },
  ],
  // The base line applies to every target; only the additional line needs an
  // explicit label.  These are the unambiguous DofusDB spell pairs whose
  // descriptions specify stronger damage on summons.
  13333: [{ effectIndex: 0 }, { label: 'Invocation', effectIndex: 1 }],
  13335: [{ effectIndex: 0 }, { label: 'Invocation', effectIndex: 1 }],
  13360: [{ effectIndex: 0 }, { label: 'Invocation', effectIndex: 1 }],
  14278: [{ effectIndex: 0 }, { label: 'Invocation', effectIndex: 1 }],
  13123: [{ effectIndex: 0 }, { label: 'Invocation', effectIndex: 1 }],
  // Extinction has a second identical Fire line for its end-of-turn poison.
  // DofusDB exposes no reliable duration on that internal state, so its line
  // intentionally stays neutral until it can be checked in game.
  14594: [{ effectIndex: 0 }, { effectIndex: 1 }],
}
// Certains poisons sont portés par un état déclenché : leur durée n'est pas
// renseignée sur la ligne de dégâts décompilée. On conserve ces rares compléments
// ici, tandis que toutes les autres durées viennent directement des effets.
const DAMAGE_LINE_OVERRIDES: Record<number, Array<{ label?: string; duration?: number }>> = {
  12907: [{ duration: 2 }],
  12918: [{}, { duration: 1 }],
  12933: [{ duration: 2 }],
  12940: [{ duration: 3 }],
  12943: [{ duration: 1 }],
  13244: [{}, { duration: 2 }],
  32448: [{}, { duration: 2 }],
  32708: [{ duration: 2 }],
  13352: [{}, { duration: 3 }],
  13353: [{}, { duration: 3 }],
  13363: [{}, { duration: 3 }],
  13368: [{}, { duration: 3 }],
  13517: [{ duration: 1 }],
  13529: [{ duration: 2 }],
  13533: [{ duration: 3 }],
  13562: [{ duration: 2 }],
  13576: [{}, { duration: 2 }],
  31112: [{ duration: 2 }],
}
// Some temporary effects are only documented in the client tooltip; their
// decompiled DofusDB effect has a zero duration. Keep those confirmations
// separate from the raw spell snapshot.
const EFFECT_DURATION_OVERRIDES: Record<number, Record<number, number>> = {
  12939: { 786: 1 },
  12870: { 1159: 2 },
  32438: { 1159: 2 },
  32472: { 1163: 2 },
  32708: { 1159: 1 },
  13355: { 786: 1 },
  31133: { 786: 1 },
}
let spellGalleryOverflowFrame: number | undefined
let spellGalleryResizeObserver: ResizeObserver | undefined
let spellVariantResizeObserver: ResizeObserver | undefined
let spellFilterCloseTimer: number | undefined

function spellListPanelWidthForViewport(): number {
  if (typeof window === 'undefined') return 374
  // Same geometry as the final two-column/eleven-row variant grid:
  // 70px header, 14px rhythm, its 30px toolbar, and ten 7px row gaps.
  const rowHeight = Math.max(0, (window.innerHeight - 254) / 11)
  return Math.round(4 * rowHeight + 36)
}

const spellListPanelWidth = ref(spellListPanelWidthForViewport())
const sourceCell = computed(() => MapTools.getCellIdByCoord(source.x, source.y))
const targetCell = computed(() => MapTools.getCellIdByCoord(target.value.x, target.value.y))
const selectedClass = computed(() => CHARACTER_CLASSES.find((entry) => entry.key === selectedClassKey.value) || CHARACTER_CLASSES[7])
const spellClassById = computed(() => {
  const classes = spellCatalog.value?.classes || []
  return new Map(classes.map((entry) => [entry.id, entry]))
})
const triggeredSpellById = computed(() => {
  const spells = spellCatalog.value?.triggeredSpells || []
  return new Map(spells.map((spell) => [spell.id, spell]))
})
const classIdBySpellId = computed(() => {
  const entries: Array<[number, number]> = []
  spellCatalog.value?.classes.forEach((classData) => {
    classData.spells.forEach((spell) => entries.push([spell.id, classData.id]))
  })
  return new Map(entries)
})

function classSpells(classId: number): Spell[] {
  return spellClassById.value.get(classId)?.spells || []
}

function spellClassId(spell: Spell): number {
  return classIdBySpellId.value.get(spell.id) || selectedClass.value.id
}

const selectedClassSpells = computed(() => {
  const classData = spellClassById.value.get(selectedClass.value.id)
  const spells = classData?.spells || []
  const byId = new Map(spells.map((spell) => [spell.id, spell]))
  // The left panel is two columns of 11 paired rows, each pair containing two
  // spell icons. Read its *physical* icon columns top-to-bottom: 1, then 2,
  // then 3, then 4 — never pair by pair across a row.
  const pairColumns = (classData?.variants || []).reduce<Spell[][][]>((columns, variant, index) => {
    const columnIndex = Math.floor(index / 11)
    ;(columns[columnIndex] ||= []).push(variant.spells)
    return columns
  }, [])
  const pairedOrder: Spell[] = pairColumns.flatMap((column) => {
    const widestPair = Math.max(0, ...column.map((pair) => pair.length))
    return Array.from({ length: widestPair }, (_, side) => column
      .map((pair) => pair[side])
      .filter((spell): spell is Spell => Boolean(spell)))
      .flat()
  })
  const pairedIds = new Set(pairedOrder.map((spell) => spell.id))
  return [
    ...pairedOrder.map((spell) => byId.get(spell.id)).filter((spell): spell is Spell => Boolean(spell)),
    ...spells.filter((spell) => !pairedIds.has(spell.id)).sort((left, right) => left.order - right.order),
  ]
})
function spellIdsForClass(classKey: string): number[] {
  const classId = CHARACTER_CLASSES.find((entry) => entry.key === classKey)?.id
  return classId ? classSpells(classId).map((spell) => spell.id) : []
}
const spellPairs = computed(() => spellClassById.value
  .get(selectedClass.value.id)?.variants
  .map((variant) => variant.spells) || [])
const chosenSpells = computed(() => selectedClassSpells.value.filter((spell) => selectedSpellIds.value.includes(spell.id)))
const selectedSpell = computed<Spell | null>(() => selectedClassSpells.value.find((spell) => spell.id === selectedSpellId.value) || null)
const selectedSpellLevel = computed<SpellLevel | null>(() => {
  const spell = selectedSpell.value
  if (!spell) return null
  return spell.levels.find((level) => level.grade === selectedGrade.value) || lastLevel(spell) || null
})

function buffLibraryValue(buff: BuffLine, level: SpellLevel): string {
  const value = buffValue(buff, level)
  // For an Ecaflip-style random value, the library deliberately displays the
  // highest critical outcome: it is the useful ceiling for a selectable buff.
  const criticalMaximum = value.match(/^([+-])\s*\d+(?:\s*à\s*\d+)?\s*\((\d+)\)(\s*%)?\s+(.+)$/)
  if (!criticalMaximum) return value
  const [, sign, maximum, percent = '', label] = criticalMaximum
  return `${sign} ${maximum}${percent ? ' %' : ''} ${label}`
}

function triggeredEquipmentSpellIds(item: CatalogItem): number[] {
  return (Array.isArray(item.possible_effects) ? item.possible_effects : [])
    .flatMap((rawEffect) => {
      const effect = rawEffect as Record<string, unknown>
      const isTriggeredSpell = Number(effect.effectId ?? effect.effect_id) === 1175
      const spellId = Number(effect.diceNum ?? effect.dice_num)
      return isTriggeredSpell && Number.isFinite(spellId) ? [spellId] : []
    })
}

function hasEquipmentSpecialEffect(item: CatalogItem): boolean {
  // `is_legendary` is absent from the current DofusDB item payload, including
  // for legendary hats and weapons. The reliable common signal is an
  // equipable item which launches a passive spell (effect 1175).
  return Boolean(item.slot_positions?.length && (item.special_effects?.length || triggeredEquipmentSpellIds(item).length))
}

function equipmentSpecialEffects(item: CatalogItem): ItemSpecialEffect[] {
  if (item.special_effects?.length) return item.special_effects
  // DofusDB no longer exposes `specialEffects` on the item endpoint. The
  // association is still present in possibleEffects: effect 1175 launches the
  // item's passive spell, whose id is stored in diceNum.
  return triggeredEquipmentSpellIds(item)
    .flatMap((spellId) => {
      const spell = triggeredSpellById.value.get(spellId)
      return spell ? [{ spell_id: spellId, name: spell.name, description: spell.description }] : []
    })
}

function referencedEquipmentIds(item: CatalogItem): number[] {
  return equipmentSpecialEffects(item).flatMap((effect) => {
    const description = effect.description || ''
    return [...description.matchAll(/\{\{item,(\d+)/g)].map((match) => Number(match[1]))
  }).filter(Number.isFinite)
}

const equippedEquipmentBuffItems = computed<CatalogItem[]>(() => {
  const catalog = catalogData.value
  if (!catalog) return []
  return equippedItems(catalog, activeBuild.value)
    .filter((item) => hasEquipmentSpecialEffect(item) && equipmentSpecialEffects(item).length > 0)
})

const alliedEquipmentBuffItems = computed<CatalogItem[]>(() => {
  const catalog = catalogData.value
  if (!catalog) return []
  const equippedIds = new Set(equippedEquipmentBuffItems.value.map((item) => item.id))
  if (!equippedIds.size) return []
  return Object.values(catalog.items).filter((item) => (
    hasEquipmentSpecialEffect(item)
    && equipmentSpecialEffects(item).length > 0
    && !equippedIds.has(item.id)
    && referencedEquipmentIds(item).some((itemId) => equippedIds.has(itemId))
  ))
})

const availableEquipmentBuffItems = computed<CatalogItem[]>(() => [
  ...equippedEquipmentBuffItems.value,
  ...alliedEquipmentBuffItems.value,
])

const equipmentBuffEntries = computed<BuffLibraryEntry[]>(() => availableEquipmentBuffItems.value.flatMap((item) => (
  equipmentSpecialEffects(item).flatMap((specialEffect) => {
    const triggeredSpell = triggeredSpellById.value.get(specialEffect.spell_id)
    if (!triggeredSpell) return []
    // The item's own text gives the clearest recipient context. Reuse the
    // existing spell decoder and keep only effects usable by this build.
    const sourceSpell: Spell = {
      ...triggeredSpell,
      name: specialEffect.name || triggeredSpell.name,
      description: specialEffect.description || triggeredSpell.description,
    }
    // Special-item levels are trigger branches, not spell ranks. Reading just
    // the last one misses effects such as the Tacheté's Dorigami bonus.
    return sourceSpell.levels.flatMap((level) => cardBuffLines(sourceSpell, level)
      .filter((buff) => (
          !NON_BUILD_BUFF_LABELS.has(buff.label)
          // Equipment descriptions mention enemies inside their trigger
          // conditions (Abyssal, Ocre, Vulbis). The generic decoder therefore
          // classifies these wearer buffs as `self-or-ally`; that must not
          // exclude them from an equipped item's available effects.
          && !['enemy', 'summon', 'attackers-of-target'].includes(buff.recipient)
        ))
      .map((buff, index) => ({
          id: `equipment:${item.id}:${specialEffect.spell_id}:${level.grade}:${buff.label}:${buff.valueEffectIndex ?? index}:${buff.condition || ''}`,
          classId: 100000 + item.id,
          className: item.name,
          spell: sourceSpell,
          level,
          // Equipped effects and explicitly linked ally effects both apply to
          // this build once they reach this list.
          buff: { ...buff, recipient: 'self' },
          value: buffLibraryValue(buff, level),
          condition: buff.condition,
        }))
    )
  })
)))

const buffLibraryEntries = computed<BuffLibraryEntry[]>(() => {
  const classes = spellCatalog.value?.classes || []
  const classEntries = classes.flatMap((classData) => {
    const className = CHARACTER_CLASSES.find((entry) => entry.id === classData.id)?.label || classData.name
    return classData.spells.flatMap((spell) => {
      const level = lastLevel(spell)
      if (!level) return []
      return cardBuffLines(spell, level)
        .filter((buff) => buff.recipient !== 'summon' && !NON_BUILD_BUFF_LABELS.has(buff.label))
        .map((buff, index) => ({
        id: `${classData.id}:${spell.id}:${level.grade}:${buff.label}:${buff.valueEffectIndex ?? index}:${buff.condition || ''}`,
        classId: classData.id,
        className,
        spell,
        level,
        buff,
        value: buffLibraryValue(buff, level),
        condition: buff.condition,
      }))
    })
  })
  return [...classEntries, ...equipmentBuffEntries.value]
})

function equipmentBuffPriority(item: CatalogItem | undefined): number {
  // Every passive Dofus/Prysmaradite shares the same broad raw type. The
  // specific type is the only reliable way to distinguish Prysmaradites.
  const specificType = `${item?.type_name || ''}`.toLocaleLowerCase('fr')
  if (specificType.includes('prysmaradite')) return 1
  const broadType = `${item?.raw_type || ''}`.toLocaleLowerCase('fr')
  if (specificType.includes('dofus') || broadType.includes('dofus')) return 2
  return 3
}

function buffGroupPriority(classId: number): number {
  if (classId === selectedClass.value.id) return 0
  if (classId < 100000) return 4
  const item = availableEquipmentBuffItems.value.find((candidate) => candidate.id === classId - 100000)
  return equipmentBuffPriority(item)
}

const filteredBuffEntries = computed(() => {
  const terms = buffSearch.value
    .trim()
    .toLocaleLowerCase('fr')
    .split(/\s+/)
    .filter(Boolean)
  return buffLibraryEntries.value
    .filter((entry) => {
      if (!terms.length) return true
      const searchable = [entry.buff.label, entry.value, entry.spell.name, entry.className, entry.condition || '']
        .join(' ')
        .toLocaleLowerCase('fr')
      return terms.some((term) => searchable.includes(term))
    })
    .sort((left, right) => {
      const leftPriority = buffGroupPriority(left.classId)
      const rightPriority = buffGroupPriority(right.classId)
      const leftOrder = BUFF_DISPLAY_ORDER[left.buff.label] ?? Number.MAX_SAFE_INTEGER
      const rightOrder = BUFF_DISPLAY_ORDER[right.buff.label] ?? Number.MAX_SAFE_INTEGER
      return leftPriority - rightPriority
        || left.className.localeCompare(right.className, 'fr')
        || leftOrder - rightOrder
        || left.buff.label.localeCompare(right.buff.label, 'fr')
        || left.spell.name.localeCompare(right.spell.name, 'fr')
        || (left.condition || '').localeCompare(right.condition || '', 'fr')
    })
})
const filteredBuffGroups = computed<BuffLibraryGroup[]>(() => {
  const groups = new Map<number, BuffLibraryGroup>()
  filteredBuffEntries.value.forEach((entry) => {
    let group = groups.get(entry.classId)
    if (!group) {
      const characterClass = CHARACTER_CLASSES.find((candidate) => candidate.id === entry.classId)
      const equipmentItem = entry.classId >= 100000
        ? availableEquipmentBuffItems.value.find((item) => item.id === entry.classId - 100000)
        : undefined
      group = {
        classId: entry.classId,
        className: equipmentItem?.name || entry.className,
        classSymbol: characterClass?.symbol || '',
        iconUrl: equipmentItem ? equipmentIconUrls.value.get(equipmentItem.id) : undefined,
        entries: [],
      }
      groups.set(entry.classId, group)
    }
    group.entries.push(entry)
  })
  return [...groups.values()].sort((left, right) => (
    buffGroupPriority(left.classId) - buffGroupPriority(right.classId)
    || left.className.localeCompare(right.className, 'fr')
  ))
})
const appliedBuffEntries = computed(() => buffLibraryEntries.value.filter((entry) => (appliedBuffCounts.value[entry.id] || 0) > 0))
function numericBuffValue(entry: BuffLibraryEntry): number | null {
  const match = entry.value.match(/^([+-])\s*(\d+)(?:\s*%)?(?:\s|$)/)
  if (!match) return null
  return (match[1] === '-' ? -1 : 1) * Number(match[2])
}

function buildStatKeysForBuff(entry: { buff: Pick<BuffLine, 'label'>; value: string }): string[] {
  const label = entry.buff.label
  const isPercent = /%/.test(entry.value)
  const elementalResistanceKeys = isPercent
    ? ['neutralElementResistPercent', 'earthElementResistPercent', 'fireElementResistPercent', 'waterElementResistPercent', 'airElementResistPercent']
    : ['neutralElementReduction', 'earthElementReduction', 'fireElementReduction', 'waterElementReduction', 'airElementReduction']
  const resistanceKeyByLabel: Record<string, string> = {
    'Résistances Neutre': elementalResistanceKeys[0],
    'Résistances Terre': elementalResistanceKeys[1],
    'Résistances Feu': elementalResistanceKeys[2],
    'Résistances Eau': elementalResistanceKeys[3],
    'Résistances Air': elementalResistanceKeys[4],
    'Résistances Critiques': 'criticalDamageReduction',
    'Résistances Poussée': 'pushDamageReduction',
    'Résistances mêlée': 'receivedDamageMultiplierMelee',
    'Résistances distance': 'receivedDamageMultiplierDistance',
    'Résistances aux armes': 'receivedDamageMultiplierWeapon',
    'Résistances aux sorts': 'receivedDamageMultiplierSpells',
  }
  if (label === 'Résistances') return elementalResistanceKeys
  return resistanceKeyByLabel[label]
    ? [resistanceKeyByLabel[label]]
    : BUILD_STAT_KEY_BY_BUFF_LABEL[label] ? [BUILD_STAT_KEY_BY_BUFF_LABEL[label]] : []
}

/** Reuse the existing semantic projection, notably fixed vs percent resistance.
 * A multi-stat/combat effect keeps its own icon; it is not the first stat. */
function canonicalBuffIconFile(buff: Pick<BuffLine, 'label'>, value: string): string | undefined {
  const keys = buildStatKeysForBuff({ buff, value })
  return keys.length === 1 && standardStatIconUrl(keys[0])
    ? STAT_ICON_FILES[keys[0]] : BUFF_ICON_BY_LABEL[buff.label]
}

const appliedBuffStatTotals = computed(() => {
  const totals = new Map<string, number>()
  appliedBuffEntries.value.forEach((entry) => {
    const statKeys = buildStatKeysForBuff(entry)
    const value = statKeys.length ? numericBuffValue(entry) : null
    const count = buffApplicationCount(entry)
    if (!statKeys.length || value === null || !count) return
    statKeys.forEach((statKey) => totals.set(statKey, (totals.get(statKey) || 0) + value * count))
  })
  return totals
})
const appliedBuffStatSignature = computed(() => [...appliedBuffStatTotals.value.entries()]
  .sort(([left], [right]) => left.localeCompare(right))
  .map(([key, value]) => `${key}:${value}`)
  .join('|'))
const appliedBuildModifiers = computed<AppliedBuildModifier[]>(() => appliedBuffEntries.value.flatMap((entry) => {
  const statKeys = buildStatKeysForBuff(entry)
  const value = statKeys.length ? numericBuffValue(entry) : null
  const count = buffApplicationCount(entry)
  return value !== null && count
    ? statKeys.map((statKey) => ({ statKey, value, count, label: entry.buff.label, spellName: entry.spell.name, className: entry.className }))
    : []
}))
const affectedCells = computed(() => new Set<number>(SpellZone.fromRawZone('C2').getCells(targetCell.value, sourceCell.value)))
const spellDamageStats = computed(() => {
  const raw = new Map(buildRows.value.map((stat) => [stat.keyword, stat.value]))
  const statValue = (key: string) => Math.trunc(Number(raw.get(key)) || 0) + (appliedBuffStatTotals.value.get(key) || 0)
  const characterValue = (key: 'strength' | 'intelligence' | 'chance' | 'agility') =>
    Math.max(0, Math.trunc(Number(activeBuild.value.characteristicAllocation?.[key]) || 0))
      + Math.max(0, Math.min(100, Math.trunc(Number(activeBuild.value.characteristicScroll?.[key]) || 0)))
      + statValue(key)
  const distance = MapTools.getDistance(sourceCell.value, targetCell.value)
  return {
    characteristics: {
      neutral: characterValue('strength'),
      earth: characterValue('strength'),
      fire: characterValue('intelligence'),
      water: characterValue('chance'),
      air: characterValue('agility'),
    } satisfies Record<SpellDamageElement, number>,
    power: statValue('damagePercent'),
    elementalDamage: {
      neutral: statValue('neutralDamageBonus'),
      earth: statValue('earthDamageBonus'),
      fire: statValue('fireDamageBonus'),
      water: statValue('waterDamageBonus'),
      air: statValue('airDamageBonus'),
    } satisfies Record<SpellDamageElement, number>,
    allDamage: statValue('allDamageBonus'),
    criticalDamage: statValue('criticalDamageBonus'),
    spellDamagePercent: statValue('dealtDamageMultiplierSpells'),
    rangeDamagePercent: statValue(distance <= 1 ? 'dealtDamageMultiplierMelee' : 'dealtDamageMultiplierDistance'),
    finalDamagePercent: statValue('finalDamagePercent'),
  }
})
const summonStats = computed(() => {
  const raw = new Map(buildRows.value.map((stat) => [stat.keyword, stat.value]))
  const statValue = (key: string) => Math.trunc(Number(raw.get(key)) || 0) + (appliedBuffStatTotals.value.get(key) || 0)
  const level = Math.max(1, Math.min(200, Number(activeBuild.value.characterLevel || 200)))
  const inheritedCharacteristic = (key: 'vitality' | 'strength' | 'intelligence' | 'chance' | 'agility') =>
    Math.max(0, Math.trunc(Number(activeBuild.value.characteristicAllocation?.[key]) || 0))
      + Math.max(0, Math.min(100, Math.trunc(Number(activeBuild.value.characteristicScroll?.[key]) || 0)))
      + statValue(key)
  const health: SummonStat = {
    label: characteristicLabel('hitPoints'),
    value: characterBaseHitPoints(level) + inheritedCharacteristic('vitality') + statValue('hitPoints'),
  }
  const resources: SummonStat[] = [
    summonResource('actionPoints', 6 + (level >= 100 ? 1 : 0) + statValue('actionPoints')),
    summonResource('movementPoints', 3 + statValue('movementPoints')),
    summonResource('range', statValue('range')),
  ]
  const utility: SummonStat[] = [
    { key: 'tackleEvade', label: characteristicLabel('tackleEvade'), value: characteristicThresholdBonus(inheritedCharacteristic('agility')) + statValue('tackleEvade'), iconFile: 'fuite.png' },
    { key: 'tackleBlock', label: characteristicLabel('tackleBlock'), value: characteristicThresholdBonus(inheritedCharacteristic('agility')) + statValue('tackleBlock'), iconFile: 'tacle.png' },
  ]
  const resistanceTypes = [
    ['neutralElementReduction', 'neutralElementResistPercent', 'resNeutre.png'],
    ['earthElementReduction', 'earthElementResistPercent', 'resTerre.png'],
    ['fireElementReduction', 'fireElementResistPercent', 'resFeu.png'],
    ['waterElementReduction', 'waterElementResistPercent', 'resEau.png'],
    ['airElementReduction', 'airElementResistPercent', 'resAir.png'],
  ] as const
  const flatResistances: SummonStat[] = resistanceTypes.map(([flatKey, , iconFile]) => ({ key: flatKey, label: characteristicLabel(flatKey), value: statValue(flatKey), iconFile }))
  const percentResistances: SummonStat[] = resistanceTypes.map(([, percentKey, iconFile]) => ({ key: percentKey, label: characteristicLabel(percentKey), value: statValue(percentKey), iconFile, suffix: '%' }))
  return { health, resources, utility, flatResistances, percentResistances }
})
const displayedSummonStats = computed(() => {
  const profile = selectedSummon.value?.profile
  if (!profile) return summonStats.value
  const grade = profile.grades.find((entry) => entry.grade === selectedSummon.value?.monsterGrade) || profile.grades[profile.grades.length - 1]
  if (!grade) return summonStats.value
  const source = grade.stats
  const characterLevel = Math.max(1, Math.min(200, Number(activeBuild.value.characterLevel || 200)))
  // The monster grade's life value is a percentage of the character's base
  // hit points (50 + 5 per level), not an absolute amount nor an inheritance
  // of the equipped build's vitality.
  const health = Math.floor((characterBaseHitPoints(characterLevel) * source.health) / 100)
  return {
    health: { label: characteristicLabel('hitPoints'), value: health } as SummonStat,
    resources: [
      summonResource('actionPoints', source.actionPoints),
      summonResource('movementPoints', source.movementPoints),
      ...(source.range === undefined ? [] : [summonResource('range', source.range)]),
    ] as SummonStat[],
    utility: source.utility.map(stat => summonCharacteristicRow(stat, 'utility')),
    flatResistances: source.flatResistances.map((stat): SummonStat => summonCharacteristicRow(stat, 'flat')),
    percentResistances: source.percentResistances.map(stat => ({ ...summonCharacteristicRow(stat, 'percent'), suffix: '%' })),
  }
})
const gridCells = computed(() => {
  const cells: Array<{ id: number; coordinate: Coordinate; distance: number; valid: boolean }> = []
  for (let row = -7; row <= 7; row += 1) {
    for (let column = -7; column <= 7; column += 1) {
      const coordinate = { x: source.x + column, y: source.y + row }
      const valid = MapTools.isValidCoord(coordinate.x, coordinate.y)
      const id = valid ? MapTools.getCellIdByCoord(coordinate.x, coordinate.y) : -1
      cells.push({ id, coordinate, distance: valid ? MapTools.getDistance(sourceCell.value, id) : -1, valid })
    }
  }
  return cells
})

function classIconPath(symbol: string): string {
  return `/choice-icons/classes/${symbol}`
}

function spellIconPath(spell: Spell): string {
  return `/spell-icons/${spell.iconId}.png`
}

function isSource(cell: { coordinate: Coordinate }): boolean {
  return cell.coordinate.x === source.x && cell.coordinate.y === source.y
}

function isTarget(cell: { coordinate: Coordinate }): boolean {
  return cell.coordinate.x === target.value.x && cell.coordinate.y === target.value.y
}

function selectTarget(cell: { coordinate: Coordinate; distance: number; valid: boolean }): void {
  if (!cell.valid || cell.distance < 1 || cell.distance > maximumRange) return
  target.value = { ...cell.coordinate }
}

function formatValue(value: number): string {
  return new Intl.NumberFormat('fr-FR').format(value)
}

function spellRange(level: SpellLevel): string {
  return level.minRange === level.range ? String(level.range) : `${level.minRange}–${level.range}`
}

function lastLevel(spell: Spell): SpellLevel | undefined {
  return spell.levels[spell.levels.length - 1]
}

function cardLevel(spell: Spell): SpellLevel | undefined {
  const grade = cardGradeBySpell.value[spell.id]
  return spell.levels.find((level) => level.grade === grade) || lastLevel(spell)
}

const selectedSummonSourceLevel = computed(() => {
  const summon = selectedSummon.value
  if (!summon) return undefined
  return summon.sourceSpell.levels.find((level) => level.grade === summon.grade) || cardLevel(summon.sourceSpell)
})

const summonDialogContentWidth = computed(() => {
  const spellCount = selectedSummon.value?.profile?.spells.length || 0
  const columns = Math.min(Math.max(spellCount, 1), 4)
  const spellsWidth = (columns * 246) + (Math.max(columns - 1, 0) * 8)
  // Reserve the embedded scrollbar gutter so a complete row never wraps
  // merely because the details panel becomes scrollable vertically.
  return Math.max(360, spellsWidth + 16)
})

function selectCardLevel(spell: Spell, level: SpellLevel): void {
  cardGradeBySpell.value = { ...cardGradeBySpell.value, [spell.id]: level.grade }
  scheduleSpellGalleryOverflowUpdate()
}

function showDescriptionTooltip(description: string, event: Event): void {
  const rect = (event.currentTarget as HTMLElement).getBoundingClientRect()
  const gap = 8
  descriptionTooltip.value = {
    text: cleanSpellDescription(description),
    x: rect.left + rect.width / 2,
    y: rect.bottom + gap,
  }
  void nextTick(() => {
    const tooltip = document.querySelector<HTMLElement>('.spell-description-tooltip')
    if (!tooltip || !descriptionTooltip.value) return
    const bounds = tooltip.getBoundingClientRect()
    const opensAbove = rect.bottom + gap + bounds.height > window.innerHeight - gap
    descriptionTooltip.value = {
      ...descriptionTooltip.value,
      x: Math.max(gap, Math.min(rect.left + rect.width / 2 - bounds.width / 2, window.innerWidth - bounds.width - gap)),
      y: Math.max(gap, Math.min(opensAbove ? rect.top - gap - bounds.height : rect.bottom + gap, window.innerHeight - bounds.height - gap)),
    }
  })
}

function cleanSpellDescription(description: string): string {
  return projectItemDescription(description, catalogData.value?.items || {}).text
    // DofusDB embeds spell references in its rich-text syntax. The tooltip is
    // plain text, so retain only the human-facing label.
    .replace(/{{spell,\d+,\d+::?<color=[^>]+>(.*?)<\/color>}}/gi, '$1')
    .replace(/{{spell,\d+,\d+::?(.*?)}}/gi, '$1')
    .replace(/<\/?color(?:=[^>]+)?>/gi, '')
}

function hideDescriptionTooltip(): void {
  descriptionTooltip.value = null
}

function levelInfoLines(level: SpellLevel): Array<{ label: string; value: string }> {
  const lines = [
    { label: 'Coût', value: `${level.apCost} PA` },
    { label: 'Portée', value: `${spellRange(level)}${level.rangeCanBeBoosted ? ' (modifiable)' : ''}` },
  ]
  if (level.maxCastPerTurn > 0) lines.push({ label: 'Lancers par tour', value: String(level.maxCastPerTurn) })
  if (level.maxCastPerTarget > 0) lines.push({ label: 'Lancers par cible', value: String(level.maxCastPerTarget) })
  if (level.maxGlobalCastPerTurn > 0) lines.push({ label: 'Lancers globaux / tour', value: String(level.maxGlobalCastPerTurn) })
  if (level.maxGlobalCastPerTarget > 0) lines.push({ label: 'Lancers globaux / cible', value: String(level.maxGlobalCastPerTarget) })
  if (level.criticalHitProbability > 0) lines.push({ label: 'Critique', value: `${level.criticalHitProbability}%` })
  if (level.maxStack > 1) lines.push({ label: 'Cumul max', value: String(level.maxStack) })
  if (level.minCastInterval > 0) lines.push({ label: 'Relance', value: String(level.minCastInterval) })
  if (level.initialCooldown > 0) lines.push({ label: 'Relance initiale', value: String(level.initialCooldown) })
  if (level.globalCooldown > 0) lines.push({ label: 'Relance globale', value: String(level.globalCooldown) })
  if (level.castInLine) lines.push({ label: 'Lancer', value: 'en ligne' })
  if (level.castInDiagonal) lines.push({ label: 'Lancer', value: 'en diagonale' })
  if (!level.castTestLos) lines.push({ label: 'Ligne de vue', value: 'non requise' })
  if (level.needFreeCell) lines.push({ label: 'Case', value: 'libre' })
  if (level.needTakenCell) lines.push({ label: 'Case', value: 'occupée' })
  return lines
}

function effectValue(effect: SpellLevel['effects'][number]): string {
  if (effect.diceNum || effect.diceSide) return `${effect.diceNum}–${effect.diceSide}`
  return effect.value ? String(effect.value) : '—'
}

function effectLabel(effect: SpellLevel['effects'][number]): string {
  const definition = effectDefinitions.value.find((entry) => entry.id === effect.effectId)
  const min = effect.diceNum || effect.value
  const max = effect.diceSide || effect.value || min
  const value = min === max ? String(min) : `${min} à ${max}`
  const description = definition?.description || `Effet ${effect.effectId}`
  return description
    .replace(/#1\{\{~1~2 à \}\}#2/g, value)
    .replace(/#1/g, String(min))
    .replace(/#2/g, String(max))
    .replace(/<sprite[^>]*>/g, '')
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function effectDefinition(effect: SpellEffect): EffectDefinition | undefined {
  return effectDefinitions.value.find((entry) => entry.id === effect.effectId)
}

function isDirectCombatEffect(effect: SpellEffect): boolean {
  // DofusDB separates direct combat effects (family 2) from stat changes
  // (family 0).  A label containing “dommages” is therefore not enough: a
  // +20 Dommages buff must never be rendered as a 20-damage hit.
  const category = effectDefinition(effect)?.category
  return DIRECT_DAMAGE_EFFECT_IDS.has(effect.effectId)
    || category === 2
    || (category === undefined && /\bdommages?\s+(?:terre|feu|eau|air|neutre)|\bsoins?\s+(?:terre|feu|eau|air|neutre)/i.test(effectLabel(effect)))
}

function durationLabel(duration: number | undefined): string | undefined {
  if (!duration || duration < 1) return undefined
  return `${duration} tour${duration > 1 ? 's' : ''}`
}

function effectDurationLabel(effect: SpellEffect, override?: number): string | undefined {
  return durationLabel(override ?? effect.duration)
}

function lineLabel(...labels: Array<string | undefined>): string | undefined {
  const values = labels.filter((label): label is string => Boolean(label))
  return values.length ? values.join(' · ') : undefined
}

function detailLabelText(label: string | undefined): string | undefined {
  if (!label) return undefined
  const match = label.match(/^(.*?)(?:\s*·\s*)?\d+\s+tours?$/i)
  return match?.[1].trim() || undefined
}

function detailLabelTurns(label: string | undefined): number | undefined {
  const match = label?.match(/(?:^|\s*·\s*)(\d+)\s+tours?$/i)
  return match ? Number(match[1]) : undefined
}

function isCardConditionTitle(label: string): boolean {
  return /^(?:\d+ charges?|non chargé|chargé|sobre(?:\s*·\s*\d+e lancer)?|saoul(?:\s*·\s*\d+e lancer)?|rage \d+|forme bestiale|état \d+|cible [<>≥≤].*pv|cible avec bouclier|sans téléfrag|cible téléfrag|\d+ cibles? téléfrag|\d+ (?:entités?|ennemis?|alliés?|arbres?|tourelles?).*(?:dans la zone|au contact)|\d+ cases? du centre|centre|extrémité|sortie de l['’]état saoul ce tour|allié|invocation|\d+ lancers? consécutifs?|autre cible après \d+ lancers?)$/i.test(label)
}

function statePresentation(label: string | undefined): { title?: string; detail?: string } {
  if (!label) return {}
  const parts = label.split(/\s*·\s*/).map((part) => part.trim()).filter(Boolean)
  const duration = parts.find((part) => /^\d+ tours?$/i.test(part))
  // The catalogue card is the quick calculator view. Only conditions that
  // genuinely select another numerical outcome get their own intertitle.
  // Everything else (Vol, Soin, implementation wording...) belongs to the
  // future detailed spell sheet rather than being repeated in parentheses.
  const conditionParts = parts
    .filter((part) => !/^\d+ tours?$/i.test(part) && !/^(?:vol|soin|vol\s*\/\s*soin)$/i.test(part))
  const combinedCondition = conditionParts.join(' · ')
  const stateCondition = conditionParts.find(isCardConditionTitle)
  const condition = isCardConditionTitle(combinedCondition)
    ? combinedCondition
    : stateCondition && /^(?:sobre|saoul)$/i.test(stateCondition) && conditionParts.some((part) => /^\d+e lancer$/i.test(part))
      ? `${stateCondition} · ${conditionParts.find((part) => /^\d+e lancer$/i.test(part))}`
      : stateCondition
  return {
    title: condition ? `${condition} :` : undefined,
    detail: duration,
  }
}

function groupDamageLinesByState(lines: DamageLine[]): DamageLineGroup[] {
  const groups: DamageLineGroup[] = []
  lines.forEach((line) => {
    const presentation = statePresentation(line.label)
    const previous = groups[groups.length - 1]
    const displayLine = { ...line, label: presentation.detail }
    if (previous && previous.title === presentation.title) previous.lines.push(displayLine)
    else groups.push({ title: presentation.title, lines: [displayLine] })
  })
  return groups
}

function groupModifierLinesByState(lines: ModifierDisplayLine[]): ModifierDisplayGroup[] {
  const groups: ModifierDisplayGroup[] = []
  lines.forEach((line) => {
    const presentation = statePresentation(line.label)
    const displayLine = { ...line, label: presentation.detail }
    const matchingGroup = presentation.title ? groups.find((group) => group.title === presentation.title) : undefined
    if (matchingGroup) matchingGroup.lines.push(displayLine)
    else groups.push({ title: presentation.title, lines: [displayLine] })
  })
  return groups
}

function cardDamageEffects(level: SpellLevel | undefined, visitedTriggeredSpells = new Set<number>()): SpellEffect[] {
  if (!level) return []
  const directEffects = level.effects.filter((effect) => {
    const label = effectLabel(effect)
    const isNonDamageEffect = /\bdommages?\s+(subis|reçus)\b|\bdégâts?\s+(subis|reçus)\b|\bsoins?\s+(reçus?|subis)\b|\bsans dommages?\b/i.test(label)
    return !WITHDRAWAL_EFFECTS[effect.effectId]
      && !NON_DAMAGE_CARD_EFFECT_IDS.has(effect.effectId)
      && !isNonDamageEffect
      && isDirectCombatEffect(effect)
      && (LIFE_STEAL_EFFECT_IDS.has(effect.effectId) || /\bdommages?\b|\bsoins?\b/i.test(label))
  })
  const triggeredEffects = level.effects
    .filter((effect) => TRIGGERED_SPELL_EFFECT_IDS.has(effect.effectId))
    .flatMap((effect) => {
      if (visitedTriggeredSpells.has(effect.diceNum)) return []
      const triggeredSpell = triggeredSpellById.value.get(effect.diceNum)
      const triggeredLevel = triggeredSpell?.levels.find((entry) => entry.grade === effect.diceSide)
      return cardDamageEffects(triggeredLevel, new Set([...visitedTriggeredSpells, effect.diceNum]))
    })
  return [...directEffects, ...triggeredEffects]
}

function movementEffects(level: SpellLevel | undefined, visitedTriggeredSpells = new Set<number>()): SpellEffect[] {
  if (!level) return []
  const directEffects = level.effects.filter((effect) => Boolean(MOVEMENT_EFFECTS[effect.effectId]))
  const triggeredEffects = level.effects
    .filter((effect) => TRIGGERED_SPELL_EFFECT_IDS.has(effect.effectId))
    .flatMap((effect) => {
      if (visitedTriggeredSpells.has(effect.diceNum)) return []
      const triggeredSpell = triggeredSpellById.value.get(effect.diceNum)
      const triggeredLevel = triggeredSpell?.levels.find((entry) => entry.grade === effect.diceSide)
      return movementEffects(triggeredLevel, new Set([...visitedTriggeredSpells, effect.diceNum]))
    })
  return [...directEffects, ...triggeredEffects]
}

function cardMovementLines(level: SpellLevel | undefined): MovementLine[] {
  const seen = new Set<string>()
  return movementEffects(level).flatMap((effect) => {
    const movement = MOVEMENT_EFFECTS[effect.effectId]
    const amount = effect.diceNum || effect.value
    const value = movement.usesDice && amount ? `${amount} case${amount > 1 ? 's' : ''}` : undefined
    const key = `${movement.label}:${value || ''}`
    if (seen.has(key)) return []
    seen.add(key)
    return [{ label: movement.label, value, icon: movement.icon, iconFile: movement.iconFile }]
  })
}

function summonEffectForLevel(level: SpellLevel | undefined): SpellEffect | undefined {
  return level?.effects.find((effect) => SUMMON_EFFECT_IDS.has(effect.effectId))
}

function cardSummons(spell: Spell, level: SpellLevel | undefined): SummonLine[] {
  if (!level) return []
  const summonEffect = summonEffectForLevel(level)
  const monsterId = summonEffect?.diceNum
  const profile = monsterId ? summonProfileForMonster(monsterId) : undefined
  if (profile) return [{ name: profile.name, inheritsCasterStats: false, sourceSpell: spell, profile, grade: level.grade, monsterGrade: summonEffect?.diceSide }]
  if (spellClassId(spell) !== 4 || !SRAM_SUMMONS[spell.id]) return []
  return level.effects.some((effect) => effect.effectId === 180)
    ? [{ name: SRAM_SUMMONS[spell.id], inheritsCasterStats: true, sourceSpell: spell }]
    : []
}

function uniqueDamageEffects(level: SpellLevel | undefined): SpellEffect[] {
  const seen = new Set<string>()
  return cardDamageEffects(level).filter((effect) => {
    const key = `${effect.effectId}:${effect.diceNum}:${effect.diceSide}:${effect.value}`
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function damageRange(effect: SpellEffect, bonus = 0): string {
  const min = (effect.diceNum || effect.value) + bonus
  const max = (effect.diceSide || effect.value || min) + bonus
  const definition = effectDefinition(effect)
  const suffix = definition?.is_in_percent || definition?.description.includes('%') ? '%' : ''
  return min === max ? `${min}${suffix}` : `${min} à ${max}${suffix}`
}

function damageKind(effect: SpellEffect): string {
  return effectLabel(effect)
    .replace(/^-?\d+(?: à -?\d+)?\s*/, '')
    .trim()
}

function damageIconFile(effect: SpellEffect): string {
  const label = damageKind(effect).toLocaleLowerCase('fr-FR')
  if (label.includes('soin')) return 'soin.png'
  if (label.includes('poussée')) return 'dmgPoussee.png'
  if (label.includes('meilleur élément') || label.includes('pire élément')) return 'multiElement.png'
  if (label.includes('terre')) return 'terre.png'
  if (label.includes('feu')) return 'feu.png'
  if (label.includes('eau')) return 'eau.png'
  if (label.includes('air')) return 'air.png'
  if (label.includes('neutre')) return 'neutre.png'
  return 'dommages.png'
}

function damageElement(effect: SpellEffect): SpellDamageElement | null {
  const label = damageKind(effect).toLocaleLowerCase('fr-FR')
  if (label.includes('meilleur élément')) {
    return (Object.entries(spellDamageStats.value.characteristics) as Array<[SpellDamageElement, number]>)
      .sort(([, left], [, right]) => right - left)[0]?.[0] || null
  }
  if (label.includes('pire élément')) {
    return (Object.entries(spellDamageStats.value.characteristics) as Array<[SpellDamageElement, number]>)
      .sort(([, left], [, right]) => left - right)[0]?.[0] || null
  }
  if (label.includes('terre')) return 'earth'
  if (label.includes('feu')) return 'fire'
  if (label.includes('eau')) return 'water'
  if (label.includes('air')) return 'air'
  if (label.includes('neutre')) return 'neutral'
  return null
}

function calculatedDamageRange(effect: SpellEffect, bonus: number, isCritical: boolean): string | null {
  if (spellDamageDisplay.value !== 'calculated') return null
  const definition = effectDefinition(effect)
  if (definition?.is_in_percent || definition?.description.includes('%')) return null
  const kind = damageKind(effect).toLocaleLowerCase('fr-FR')
  if (kind.includes('soin') || kind.includes('poussée')) return null
  const element = damageElement(effect)
  if (!element) return null
  const minimum = (effect.diceNum || effect.value) + bonus
  const maximum = (effect.diceSide || effect.value || minimum) + bonus
  if (minimum < 0 || maximum < 0) return null
  const stats = spellDamageStats.value
  const calculated = calculateSpellDamageRange(minimum, maximum, {
    elementCharacteristic: stats.characteristics[element],
    power: stats.power,
    elementalDamage: stats.elementalDamage[element],
    allDamage: stats.allDamage,
    criticalDamage: stats.criticalDamage,
    isCritical,
    spellDamagePercent: stats.spellDamagePercent,
    rangeDamagePercent: stats.rangeDamagePercent,
    finalDamagePercent: stats.finalDamagePercent,
  })
  return calculated.minimum === calculated.maximum
    ? String(calculated.minimum)
    : `${calculated.minimum} à ${calculated.maximum}`
}

function damageIconUrl(iconFile: string): string {
  return damageIconUrls.value.get(iconFile) || ''
}

function effectIconAlignmentClass(iconFile?: string): string {
  if (iconFile === 'eau.png' || iconFile === 'feu.png') return 'spell-damage-icon--low-artwork'
  if (iconFile === 'air.png' || iconFile === 'terre.png' || iconFile === 'multiElement.png') return 'spell-damage-icon--slightly-low-artwork'
  return ''
}

function damageLineValue(effect: SpellEffect, criticalEffect: SpellEffect | undefined, bonus = 0, omitPercentSuffix = false): string {
  const format = (entry: SpellEffect, isCritical: boolean) => {
    const value = calculatedDamageRange(entry, bonus, isCritical) || damageRange(entry, bonus)
    return omitPercentSuffix ? value.replace(/%$/, '') : value
  }
  const normal = format(effect, false)
  const critical = criticalEffect ? format(criticalEffect, true) : ''
  return `${normal}${critical ? ` (${critical})` : ''}`
}

function spacedPercent(value: string): string {
  return value.replace(/(\d)%/g, '$1 %')
}

function damageNatureLabel(effect: SpellEffect): string | undefined {
  const kind = damageKind(effect).toLocaleLowerCase('fr-FR')
  if (kind.startsWith('vol ')) return 'Vol'
  return undefined
}

function counterLabel(scenario: CounterScenario, count: number): string {
  if (scenario.labels) return scenario.labels[count]
  if (scenario.source === 'used-movement-points') return `${count} PM utilisé${count > 1 ? 's' : ''} ce tour`
  if (scenario.source === 'remaining-movement-points') return `% PM restants`
  return `${count} charge${count > 1 ? 's' : ''}`
}

function buildMovementPoints(): number {
  // BuildStat only carries equipment/exotic PM; the character's three base PM
  // are displayed separately by the build overview and count for Tourbière.
  const bonus = Math.trunc(Number(buildRows.value.find((row) => row.keyword === 'movementPoints')?.value) || 0)
  return Math.max(0, 3 + bonus)
}

function triggeredCounterData(level: SpellLevel | undefined): { max: number; bonus: number } {
  const trigger = level?.effects.find((effect) => effect.effectId === 400)
  const triggeredSpell = trigger && triggeredSpellById.value.get(trigger.diceNum)
  const triggeredLevel = triggeredSpell?.levels.find((entry) => entry.grade === trigger?.diceSide)
  return {
    max: triggeredLevel?.effects.find((effect) => effect.effectId === 1160)?.diceSide || 0,
    bonus: triggeredLevel?.effects.find((effect) => effect.effectId === 293)?.value || 0,
  }
}

function effectsMatching(level: SpellLevel | undefined, matches: (effect: SpellEffect) => boolean, visitedTriggeredSpells = new Set<number>()): SpellEffect[] {
  if (!level) return []
  const directEffects = level.effects.filter(matches)
  const triggeredEffects = level.effects
    .filter((effect) => TRIGGERED_SPELL_EFFECT_IDS.has(effect.effectId))
    .flatMap((effect) => {
      if (visitedTriggeredSpells.has(effect.diceNum)) return []
      const triggeredSpell = triggeredSpellById.value.get(effect.diceNum)
      const triggeredLevel = triggeredSpell?.levels.find((entry) => entry.grade === effect.diceSide)
      return effectsMatching(triggeredLevel, matches, new Set([...visitedTriggeredSpells, effect.diceNum]))
    })
  return [...directEffects, ...triggeredEffects]
}

function isGlyphLevel(level: SpellLevel | undefined): boolean {
  return Boolean(level?.effects.some((effect) => effect.effectId === 401 || effect.effectId === 1091))
}

function withdrawalLines(level: SpellLevel | undefined, glyphDuration: boolean): DamageLine[] {
  const seen = new Set<string>()
  return effectsMatching(level, (effect) => Boolean(WITHDRAWAL_EFFECTS[effect.effectId])).flatMap((effect) => {
    const presentation = WITHDRAWAL_EFFECTS[effect.effectId]
    const key = `${effect.effectId}:${effect.diceNum}:${effect.diceSide}:${effect.value}`
    if (!presentation || seen.has(key)) return []
    seen.add(key)
    return [{
      label: glyphDuration ? undefined : effectDurationLabel(effect),
      value: `- ${damageRange(effect).replace('%', ' %')} ${presentation.label}`,
      iconFile: presentation.iconFile,
      tone: 'withdrawal',
    }]
  })
}

function erosionLines(spell: Spell, level: SpellLevel | undefined): DamageLine[] {
  const seen = new Set<string>()
  return effectsMatching(level, (effect) => Boolean(EROSION_EFFECTS[effect.effectId])).flatMap((effect, index) => {
    const sign = EROSION_EFFECTS[effect.effectId]
    const key = `${effect.effectId}:${effect.diceNum}:${effect.diceSide}:${effect.value}`
    if (!sign || seen.has(key)) return []
    seen.add(key)
    const amount = damageRange(effect).replace('%', ' %')
    return [{
      label: lineLabel(
        spell.id === 14313 ? `${index + 1} charge${index ? 's' : ''}` : undefined,
        effectDurationLabel(effect),
      ),
      value: `${sign > 0 ? '+' : '-'} ${amount} Érosion`,
      iconFile: 'erosion.png',
    }]
  })
}

function healingFromDamageLines(level: SpellLevel | undefined): DamageLine[] {
  const seen = new Set<string>()
  const proportionalHealing = effectsMatching(level, (effect) => effect.effectId === 2973).flatMap((effect) => {
    const amount = effect.diceNum || effect.value
    const key = `${amount}:${effect.diceSide}`
    if (!amount || seen.has(key)) return []
    seen.add(key)
    return [{
      prefix: 'Soin',
      value: `${spacedPercent(damageRange(effect))} des dommages occasionnés`,
      iconFile: 'soin.png',
    }]
  })
  return proportionalHealing
}

function withHealingFromDamage(_spell: Spell, level: SpellLevel | undefined, lines: DamageLine[]): DamageLine[] {
  return [...lines, ...healingFromDamageLines(level)]
}

function cardDamageLines(spell: Spell, level: SpellLevel | undefined): DamageLine[] {
  if (!level) return []
  if (HIDDEN_DAMAGE_SPELL_IDS.has(spell.id)) return []
  const keepIdenticalDamageLines = new Set([
    12918,
    12941,
    12874, // Neuf Vies — three delayed heals are distinct occurrences.
    13244, // Aiguille — dégâts directs et poison sont deux lignes distinctes.
    32444, // Flèche Détonante — impact direct et proc de fin de tour.
    13333,
    13708, // Onde Céleste
    13709, // Lances Telluriques
    13711, // Cataracte
    13712, // Tison
    14594, // Extinction
  ]).has(spell.id)
  const rawEffects = keepIdenticalDamageLines ? cardDamageEffects(level) : uniqueDamageEffects(level)
  const effects = rawEffects
  const criticalEffects = keepIdenticalDamageLines
    ? cardDamageEffects({ ...level, effects: level.criticalEffects })
    : uniqueDamageEffects({ ...level, effects: level.criticalEffects })
  const stateVariants = DAMAGE_STATE_VARIANTS[spell.id]
  if (stateVariants) {
    return withHealingFromDamage(spell, level, stateVariants.flatMap<DamageLine>((variant) => {
      const effect = effects[variant.effectIndex]
      if (!effect) return []
      return [{
        label: lineLabel(variant.label, damageNatureLabel(effect), effectDurationLabel(effect)),
        value: damageLineValue(effect, criticalEffects[variant.effectIndex]),
        iconFile: damageIconFile(effect),
      }]
    }))
  }

  // Paume Explosive keeps the same base hit while sober; the distinct damage
  // line is the second cast while drunk, which receives its +12 modifier.
  if (spell.id === 12781 && effects[0]) {
    const base = effects[0]
    const criticalBase = criticalEffects[0]
    return withHealingFromDamage(spell, level, [
      { label: 'Sobre', value: damageLineValue(base, criticalBase), iconFile: damageIconFile(base) },
      { label: 'Saoul · 2e lancer', value: damageLineValue(base, criticalBase, 12), iconFile: damageIconFile(base) },
    ])
  }

  const scenario = DAMAGE_COUNTER_SCENARIOS[spell.id]
  const triggeredData = scenario?.source === 'triggered' ? triggeredCounterData(level) : undefined
  const max = scenario?.source === 'used-movement-points'
    ? buildMovementPoints()
    : scenario?.max || triggeredData?.max || 0
  const bonus = triggeredData?.bonus || level.effects.find((effect) => effect.effectId === 293)?.value || 0
  if (scenario && effects.length) {
    const min = scenario.min || 0
    const chargedLines: DamageLine[] = Array.from({ length: max - min + 1 }, (_, index) => {
      const count = min + index
      return effects.map((effect, effectIndex) => ({
      label: lineLabel(
        counterLabel(scenario, count),
        damageNatureLabel(effect),
        effectDurationLabel(effect, DAMAGE_LINE_OVERRIDES[spell.id]?.[effectIndex]?.duration),
      ),
      value: damageLineValue(effect, criticalEffects[effectIndex], scenario.bonuses?.[count] ?? bonus * count),
      iconFile: damageIconFile(effect),
      }))
    }).flat()
    return withHealingFromDamage(spell, level, chargedLines)
  }

  const context = DAMAGE_CONTEXT_LABELS[spell.id]
  const orderedEffects = effects.map((effect, index) => ({ effect, criticalEffect: criticalEffects[index], index }))
    .sort((left, right) => {
      const order = (effect: SpellEffect) => {
        const kind = damageKind(effect).toLocaleLowerCase('fr-FR')
        if (kind.startsWith('vol ')) return 0
        if (kind.startsWith('soin')) return 2
        return 1
      }
      return order(left.effect) - order(right.effect) || left.index - right.index
    })
  // A damage drain and an allied-heal branch are both useful combat outcomes.
  // Keep their individual lines; their respective icons already identify the
  // target mode without adding a verbose parenthetical label.
  const lines = orderedEffects.map<DamageLine>(({ effect, criticalEffect, index }) => {
    const effectContext = DAMAGE_EFFECT_CONTEXTS[spell.id]?.[effect.effectId] || GENERIC_DAMAGE_EFFECT_CONTEXTS[effect.effectId]
    const value = damageLineValue(effect, effectContext?.omitCritical ? undefined : criticalEffect, 0, effectContext?.iconFile === 'pm.png')
    return {
    prefix: effectContext?.prefix,
    label: lineLabel(
      effectContext?.label || context,
      DAMAGE_LINE_OVERRIDES[spell.id]?.[index]?.label,
      damageNatureLabel(effect),
      effectDurationLabel(effect, DAMAGE_LINE_OVERRIDES[spell.id]?.[index]?.duration),
    ),
    value: effectContext?.spacedPercent ? spacedPercent(value) : value,
    iconFile: damageIconFile(effect),
    contextIconFile: effectContext?.iconFile,
    contextIconPrefix: effectContext?.iconFile ? effectContext.iconPrefix ?? '%' : undefined,
    valueIconFile: effectContext?.valueIconFile,
    valueSuffix: effectContext?.valueSuffix,
  }})
  return withHealingFromDamage(spell, level, lines)
}

function cardDamageLineGroups(spell: Spell, level: SpellLevel | undefined): DamageLineGroup[] {
  if (spell.id === 23834 && level) {
    // Éclipse disarms the caster then resolves one of these spells on the next
    // turn. The DofusDB sub-spell chain exposes the two real best-element hits.
    const value = level.grade === 1 ? '54 à 61' : '67 à 76'
    return [{
      lines: [{
        label: 'Disque de Sigel',
        value,
        iconFile: 'multiElement.png',
      }],
    }]
  }
  if (spell.id !== 13758 || !level) return groupDamageLinesByState(cardDamageLines(spell, level))

  // Cerbère carries four mutually exclusive damage branches in DofusDB.
  // They are real, separate hits, so retaining every line matters for the
  // future calculator just as much as it matters for the card's readability.
  const groups = [
    { title: 'RAGE 0', effectIndexes: [2] },
    { title: 'RAGE 1', effectIndexes: [4] },
    { title: 'RAGE 2', effectIndexes: [6, 7] },
    { title: 'FORME BESTIALE', effectIndexes: [9, 10, 11] },
  ]
  return groups.map(({ title, effectIndexes }) => ({
    title,
    lines: effectIndexes.flatMap((effectIndex) => {
      const effect = level.effects[effectIndex]
      if (!effect) return []
      return [{
        value: damageLineValue(effect, level.criticalEffects[effectIndex]),
        iconFile: damageIconFile(effect),
      }]
    }),
  }))
}

function spellModifierLines(spell: Spell, level: SpellLevel | undefined, accepts: (buff: SpellBuffDefinition) => boolean): BuffLine[] {
  return (SPELL_BUFFS_BY_SPELL_ID.get(spell.id) || [])
    .filter(accepts)
    .flatMap((buff) => {
      const effects = buff.valueEffectId ? level?.effects.filter((effect) => effect.effectId === buff.valueEffectId) || [] : []
      const variants = spell.id === 14313 && effects.length > 1
        ? effects.map((effect, index) => ({
          valueEffectIndex: index,
          chargeLabel: `${index + 1} charge${index ? 's' : ''}`,
          duration: effect.duration || buff.duration,
        }))
        : [{ duration: effects[0]?.duration || buff.duration }]
      return variants.map((variant) => ({
        ...buff,
        ...variant,
        iconFile: canonicalBuffIconFile(buff, buffValue({ ...buff, fallbackIcon: '' }, level)),
        fallbackIcon: buff.category === 'defense' ? 'shield' : buff.category === 'state' ? 'auto_awesome' : 'bolt',
      }))
    })
}

function isBeneficialReceivedDamageReduction(buff: BuffClassification): boolean {
  return buff.recipient !== 'enemy'
    && buff.label === 'Dommages reçus'
    && Boolean(buff.valueText?.startsWith('-'))
}

function isCardBonus(buff: BuffClassification): boolean {
  if (buff.displayAsMalus) return false
  return buff.recipient !== 'enemy'
    && (!buff.valueText?.startsWith('-') || isBeneficialReceivedDamageReduction(buff))
}

function automaticBuffRecipient(spell: Spell): SpellBuffDefinition['recipient'] {
  // Raw DofusDB effects do not carry their beneficiary. For a direct stat
  // effect, only promote it to a self buff when the tooltip clearly names the
  // caster/wearer and no ally, target or enemy can receive it.
  const description = spell.description.replace(/\{\{[^}]*\}\}/g, ' ')
  const mentionsCaster = /\b(?:le|au|du) lanceur\b|\b(?:le|au|du) porteur\b|\b(?:vous|votre|vos)\b|\bses\s+(?:PA|PM|PO|points de vie|dommages|soins|résistances|caractéristiques)\b/i.test(description)
  const mentionsAnotherRecipient = /\b(?:allié(?:e)?s?|cible(?:s)?|ennemi(?:e)?s?)\b/i.test(description)
  return mentionsCaster && !mentionsAnotherRecipient ? 'self' : 'self-or-ally'
}

function automaticModifierLine(spell: Spell, effect: SpellEffect): BuffLine | undefined {
  if (NON_CHARACTER_MODIFIER_SPELL_IDS.has(spell.id)) return undefined

  const classId = spellClassId(spell)
  const effectDuration = effect.duration || EFFECT_DURATION_OVERRIDES[spell.id]?.[effect.effectId]
  const recipient = automaticBuffRecipient(spell)
  // Pile ou Face owns an internal effect with the generic "Critique" id, but
  // its documented outcome is strictly PA/PM. Do not expose that implementation
  // detail as a player buff.
  if (spell.id === 12841 && effect.effectId === 115) return undefined
  // Healing that scales with dealt damage is a combat result, not a temporary
  // stat modifier. It is rendered in DÉGÂTS / SOINS by healingFromDamageLines.
  if (effect.effectId === 2973) return undefined
  // Effect 786 is the state placed on the target by Guet-apens, Proie, Feu de
  // mine and similar spells: every attacker of that target is healed from a
  // percentage of the damage it deals. It has a non-standard DofusDB category,
  // so it must be promoted before the generic effect-category guard below.
  if (effect.effectId === 786) {
    const value = effect.value || effect.diceNum
    return value ? {
      classId,
      spellId: spell.id,
      recipient: 'attackers-of-target',
      category: 'utility',
      label: "Soin sur l'attaquant",
      displayText: `Soin sur l'attaquant : ${value} % des dommages`,
      duration: effectDuration,
      iconFile: 'soin.png',
      fallbackIcon: 'healing',
    } : undefined
  }
  // Range theft uses the ordinary loss effect (116) plus a gain effect (320).
  // Effect 117 is a plain range bonus except on La Fourbe, where its triggered
  // spell represents the other half of the theft. Show both sides explicitly.
  if (effect.effectId === 320 || effect.effectId === 117) {
    const value = effect.diceNum || effect.value
    const negative = spell.id === 29620 && effect.effectId === 117
    return value ? {
        classId,
      spellId: spell.id,
      recipient: negative ? 'enemy' : recipient,
      category: 'utility',
      label: 'PO',
      valueText: `${negative ? '-' : '+'}${value}`,
      duration: effectDuration,
      iconFile: 'po.png',
      fallbackIcon: negative ? 'remove_circle_outline' : 'bolt',
    } : undefined
  }
  if (effect.effectId === 1048) {
    const value = effect.diceNum || effect.value
    return value ? {
        classId,
      spellId: spell.id,
      recipient: 'self',
      category: 'utility',
      label: 'PV max',
      valueText: `-${value}%`,
      valueIconFile: 'pv.png',
      valueSuffix: 'max',
      iconFile: 'pv.png',
      fallbackIcon: 'favorite',
    } : undefined
  }
  // Shield families need to be handled before the generic category guard.
  // Effect 1020 is not a flat amount: DofusDB explicitly defines it as a
  // percentage of the caster's level (the same effect used by Toison d'Or).
  if (effect.effectId === 1020 || /^Bouclier\s*:/i.test(effectLabel(effect))) {
    const value = effect.diceNum || effect.value
    if (!value) return undefined
    const usesPercentOfHealth = effect.effectId === 1039
    const usesPercentOfLevel = effect.effectId === 1020
    return {
        classId,
      spellId: spell.id,
      recipient,
      category: 'defense',
      label: 'Bouclier',
      displayText: usesPercentOfLevel ? `${value} % du niveau` : undefined,
      valueText: usesPercentOfHealth ? `${value} %` : usesPercentOfLevel ? undefined : String(value),
      valueIconFile: usesPercentOfHealth ? 'pv.png' : undefined,
      valueSuffix: usesPercentOfHealth ? 'max' : undefined,
      duration: effectDuration,
      iconFile: 'bouclier.png',
      fallbackIcon: 'shield',
    }
  }
  // Pushing damage is a regular temporary stat. It is nevertheless assigned
  // a non-zero effect category by DofusDB, so it needs this explicit bridge.
  if (effect.effectId === 414) {
    const value = effect.diceNum || effect.value
    return value ? {
        classId,
      spellId: spell.id,
      recipient,
      category: 'utility',
      label: 'Dommages Poussée',
      valueText: `+${value}`,
      duration: effectDuration,
      iconFile: 'dmgPoussee.png',
      fallbackIcon: 'bolt',
    } : undefined
  }
  // This is a defensive benefit despite the leading minus sign in the raw
  // DofusDB effect: the caster/ally receives less damage. Keep it green and
  // use the established received-damage icon.
  if (effect.effectId === 265) {
    const value = effect.diceNum || effect.value
    return value ? {
        classId,
      spellId: spell.id,
      recipient,
      category: 'defense',
      label: 'Dommages reçus',
      displayText: `- ${value} Dommages reçus`,
      valueText: `+${value}`,
      duration: effectDuration,
      iconFile: 'dmgRecus.png',
      fallbackIcon: 'shield',
    } : undefined
  }
  const definition = effectDefinition(effect)
  // Only plain stat effects are safely readable without a per-spell rule.
  // Mechanisms, states, summons and shields stay out until their own model is
  // available rather than leaking a bare implementation value onto a card.
  if (definition?.category !== undefined && definition.category !== 0) return undefined
  if (WITHDRAWAL_EFFECTS[effect.effectId] || EROSION_EFFECTS[effect.effectId] || MOVEMENT_EFFECTS[effect.effectId]) return undefined

  const rawLabel = effectLabel(effect)
  const attackerHeal = rawLabel.match(/^Soin sur l'attaquant\s*:\s*(\d+)\s*%\s+des dommages$/i)
  if (attackerHeal) {
    return {
        classId,
      spellId: spell.id,
      recipient: 'attackers-of-target',
      category: 'utility',
      label: "Soin sur l'attaquant",
      displayText: `Soin sur l'attaquant : ${attackerHeal[1]} % des dommages`,
      duration: effectDuration,
      iconFile: 'soin.png',
      fallbackIcon: 'healing',
    }
  }
  const multiplier = rawLabel.match(/^(Dommages\s+(?:subis|reçus)|Soins\s+reçus)\s+x(\d+)%$/i)
  if (multiplier) {
    const label = multiplier[1].replace(/^Dommages subis$/i, 'Dommages reçus')
    const delta = Number(multiplier[2]) - 100
    if (!delta) return undefined
    const increasesDamageTaken = /^Dommages reçus$/i.test(label) && delta > 0
    const reducesHealingReceived = /^Soins reçus$/i.test(label) && delta < 0
    const negative = increasesDamageTaken || reducesHealingReceived
    return {
        classId,
      spellId: spell.id,
      recipient: negative ? 'enemy' : recipient,
      category: 'utility',
      label,
      valueText: `${delta >= 0 ? '+' : '-'}${Math.abs(delta)}%`,
      duration: effectDuration,
      iconFile: BUFF_ICON_BY_LABEL[label],
      fallbackIcon: negative ? 'remove_circle_outline' : 'bolt',
    }
  }
  const label = rawLabel
    .replace(/^-?\d+(?:\s+à\s+-?\d+)?\s*%?\s*/i, '')
    .replace(/^Dommage(?=\s|$)/i, 'Dommages')
    .replace(/^Résistance(?=\s|$)/i, 'Résistances')
    .replace(/^Soin(?=\s|$)/i, 'Soins')
    .trim()
  if (!/^(?:PA|PM|PO|Portée|Puissance|Critique|Force|Intelligence|Chance|Agilité|Dommages?(?:\s+(?:finaux?|mêlée|distance|armes?|sorts?|Critiques))?|Fuite|Tacle|Vitalité|Invocation|Esquive (?:PA|PM)|Retrait (?:PA|PM)|Résistances?(?:\s+(?:Poussée|mêlée|distance|Air|Eau|Feu|Terre|Neutre|Critiques))?|Soins(?: finaux| reçus)?)$/i.test(label)) return undefined

  const value = effect.diceNum || effect.value
  if (!value) return undefined
  const negative = /^-/.test(rawLabel)
  const percentage = Boolean(definition?.is_in_percent || definition?.description.includes('%'))
  return {
    classId,
    spellId: spell.id,
    recipient: negative ? 'enemy' : recipient,
    category: 'utility',
    label,
    valueText: spell.id === 29680 && effect.effectId === 115
      ? `+${effect.diceNum} à ${effect.diceSide}%`
      : `${negative ? '-' : '+'}${value}${percentage ? '%' : ''}`,
      duration: effectDuration,
    iconFile: canonicalBuffIconFile({ label }, rawLabel),
    fallbackIcon: negative ? 'remove_circle_outline' : 'bolt',
  }
}

function automaticModifierLines(spell: Spell, level: SpellLevel | undefined, negative: boolean): BuffLine[] {
  if (!level) return []
  const manualDefinitions = SPELL_BUFFS_BY_SPELL_ID.get(spell.id) || []
  const explicitlyRegistered = new Set(manualDefinitions
    .filter((buff) => buff.valueEffectId)
    .map((buff) => buff.valueEffectId))
  // A curated glyph/state entry can be backed by a triggered effect. Keep the
  // curated line — it carries the correct target semantics and deliberately no
  // meaningless zone duration — instead of rendering a second automatic one.
  // A conditional, hand-curated line can complement the direct effect of the
  // same stat (Éclipse: its own shield plus Croissant de Mani's shield).
  // Only an unconditional manual line replaces an automatic one by label.
  const manuallyCoveredLabels = new Set(manualDefinitions
    .filter((buff) => !buff.condition)
    .map((buff) => buff.label))
  const seen = new Set<string>()
  return effectsMatching(level, () => true).flatMap((effect) => {
    // Piqûre Motivante grants +1 PA/+1 PM to a regular target and the second
    // (+2/+2) pair only to Osamodas summons. The latter cannot apply to the
    // character build and must not appear as an available buff.
    if (spell.id === 31120 && (effect.effectId === 111 || effect.effectId === 128) && effect.diceNum > 1) return []
    // Fouet grants its PM only when its target is an allied summon.
    if (spell.id === 31114 && effect.effectId === 128) return []
    if (explicitlyRegistered.has(effect.effectId)) return []
    const line = automaticModifierLine(spell, effect)
    if (!line) return []
    const isMalus = !isCardBonus(line)
    if (manuallyCoveredLabels.has(line.label) || isMalus !== negative) return []
    const directIndex = level.effects.indexOf(effect)
    const criticalEffect = directIndex >= 0 ? level.criticalEffects[directIndex] : undefined
    if (spell.id === 12866 && effect.effectId === 419 && effect.diceSide) {
      // Belote carries a true negative range, not a critical-only second value.
      line.displayText = `- ${effect.diceNum} à - ${effect.diceSide} ${line.label}`
    }
    // Belote's first critical-stat value is part of its ordinary random range,
    // not a critical cast outcome. Do not append the redundant `(10)`.
    if (spell.id !== 12866 && effect.diceSide && criticalEffect?.effectId === effect.effectId && criticalEffect.diceNum) {
      const definition = effectDefinition(effect)
      const percentage = Boolean(definition?.is_in_percent || definition?.description.includes('%'))
      const sign = line.valueText?.startsWith('-') ? '-' : '+'
      line.valueText = `${sign}${effect.diceNum} à ${effect.diceSide} (${criticalEffect.diceNum})${percentage ? ' %' : ''}`
    }
    const rogneGroup = spell.id === 13803
      ? directIndex < 3
        ? 'Allié ciblé'
        : 'Lanceur · par charge'
      : undefined
    line.condition = rogneGroup
    const key = `${line.valueText || line.displayText || ''}:${line.label}:${line.condition || ''}:${line.duration || 0}`
    if (seen.has(key)) return []
    seen.add(key)
    return [line]
  })
}

function cardBuffLines(spell: Spell, level: SpellLevel | undefined): BuffLine[] {
  if (spell.id === 23834) {
    return [
      {
        classId: 20,
        spellId: spell.id,
        recipient: 'allies-in-zone',
        category: 'defense',
        label: 'Bouclier',
        displayText: '+ 200 % du niveau',
        duration: 2,
        iconFile: 'bouclier.png',
        fallbackIcon: 'shield',
      },
      {
        classId: 20,
        spellId: spell.id,
        recipient: 'allies-in-zone',
        category: 'defense',
        label: 'Bouclier',
        displayText: '+ 400 % du niveau',
        condition: 'Croissant de Mani',
        iconFile: 'bouclier.png',
        fallbackIcon: 'shield',
      },
    ]
  }
  const automaticLines = automaticModifierLines(spell, level, false)
  if (spell.id === 12845) {
    const value = (line: BuffLine) => Number((line.displayText || line.valueText || '').match(/\d+/)?.[0] || 0)
    automaticLines.sort((left, right) => value(left) - value(right))
  }
  return [
    ...spellModifierLines(spell, level, isCardBonus),
    ...automaticLines,
  ]
}

function cardMalusLines(spell: Spell, level: SpellLevel | undefined): DamageLine[] {
  const targetModifiers = spellModifierLines(spell, level, (buff) => !isCardBonus(buff))
    .map<DamageLine>((buff) => ({
      label: buffDetailLabel(buff),
      value: buffValue(buff, level),
      iconFile: buff.iconFile || 'dommages.png',
      tone: 'withdrawal',
      valueIconFile: buff.valueIconFile,
      valueSuffix: buff.valueSuffix,
    }))
  return [
    ...erosionLines(spell, level).map((line) => ({ ...line, tone: 'withdrawal' as const })),
    ...withdrawalLines(level, isGlyphLevel(level)),
    ...targetModifiers,
    ...automaticModifierLines(spell, level, true).map<DamageLine>((buff) => ({
      label: buffDetailLabel(buff),
      value: buffValue(buff, level),
      iconFile: buff.iconFile || 'dommages.png',
      tone: 'withdrawal',
      valueIconFile: buff.valueIconFile,
      valueSuffix: buff.valueSuffix,
    })),
  ]
}

function cardModifierLineGroups(spell: Spell, level: SpellLevel | undefined): ModifierDisplayGroup[] {
  const lines: ModifierDisplayLine[] = [
    ...cardBuffLines(spell, level).map((buff) => ({ kind: 'bonus' as const, buff, label: buffDetailLabel(buff) })),
    ...cardMalusLines(spell, level).map((malus) => ({ kind: 'malus' as const, malus, label: malus.label })),
  ]
  return groupModifierLinesByState(lines)
}

// Template calls used to rebuild the same presentation several times per card
// (for its v-if, then again for its v-for). Keep one presentation object per
// selected spell and grade; calculated damage naturally invalidates it through
// the stats consumed by cardDamageLineGroups.
const chosenSpellCards = computed(() => chosenSpells.value.map((spell) => {
  const level = cardLevel(spell)
  const damageLineGroups = cardDamageLineGroups(spell, level).filter((group) => group.lines.length)
  return {
    spell,
    level,
    infoLines: level ? levelInfoLines(level) : [],
    damageLineGroups,
    movements: cardMovementLines(level),
    summons: cardSummons(spell, level),
    modifierGroups: cardModifierLineGroups(spell, level),
  }
}))

function buffIconUrl(iconFile: string | undefined): string {
  return localStatIconUrl(iconFile || '') || (iconFile ? buffIconUrls.value.get(iconFile) || '' : '')
}

function summonStatIconUrl(iconFile: string | undefined, keyword = ''): string {
  return standardStatIconUrl(keyword) || buffIconUrl(iconFile) || (iconFile ? damageIconUrl(iconFile) : '')
}

function buffValue(buff: BuffLine, level: SpellLevel | undefined): string {
  if (buff.displayText) return buff.displayText
  if (buff.valueIconFile && buff.valueText) return buff.valueText.replace(/^([+-])/, '$1 ').replace(/(\d)%/g, '$1 %')
  if (buff.valueText) return `${buff.valueText.replace(/^([+-])/, '$1 ').replace(/(\d)%/g, '$1 %')} ${buff.label}`
  const effect = buff.valueEffectId && level?.effects.filter((entry) => entry.effectId === buff.valueEffectId)[buff.valueEffectIndex || 0]
  const value = effect ? effect.diceNum || effect.value : 0
  if (buff.valueTransform === 'multiplier-to-percent') {
    const delta = value - 100
    return value ? `${delta >= 0 ? '+' : '-'} ${Math.abs(delta)} % ${buff.label}` : buff.label
  }
  if (!value) return buff.label
  return buff.valueSign === -1 ? `- ${value} ${buff.label}` : `+ ${value} ${buff.label}`
}

function buffDetailLabel(buff: BuffLine): string | undefined {
  return lineLabel(buff.condition, buff.chargeLabel, durationLabel(buff.duration))
}

function limitValue(value: number): string {
  return value > 0 ? String(value) : '—'
}

function updateSpellGalleryOverflow(): void {
  const gallery = spellGallery.value
  spellGalleryHasScroll.value = Boolean(gallery && gallery.scrollHeight > gallery.clientHeight + 1)
  const buffList = spellBuffList.value
  spellBuffListHasScroll.value = Boolean(buffList && buffList.scrollHeight > buffList.clientHeight + 1)
  const details = spellDetails.value
  spellDetailsHasScroll.value = Boolean(details && details.scrollHeight > details.clientHeight + 1)
}

function scheduleSpellGalleryOverflowUpdate(): void {
  void nextTick(() => {
    if (spellGalleryOverflowFrame) window.cancelAnimationFrame(spellGalleryOverflowFrame)
    spellGalleryOverflowFrame = window.requestAnimationFrame(updateSpellGalleryOverflow)
  })
}

function selectSummon(summon: SummonLine): void {
  const sourceLevel = summon.sourceSpell.levels.find((level) => level.grade === summon.grade) || cardLevel(summon.sourceSpell)
  selectedSummon.value = {
    ...summon,
    grade: sourceLevel?.grade ?? summon.grade,
  }
  scheduleSpellGalleryOverflowUpdate()
}

function closeSummon(): void {
  selectedSummon.value = null
  hideDescriptionTooltip()
}

function selectSummonGrade(grade: number): void {
  const summon = selectedSummon.value
  if (!summon) return
  const sourceLevel = summon.sourceSpell.levels.find((level) => level.grade === grade)
  selectedSummon.value = {
    ...summon,
    grade,
    monsterGrade: summonEffectForLevel(sourceLevel)?.diceSide || summon.monsterGrade,
  }
  scheduleSpellGalleryOverflowUpdate()
}

function summonSpellGrade(spell: SummonProfile['spells'][number]): SpellLevel | undefined {
  // Steamer special casts are stored in DofusDB as a final aggregate rank
  // (Armada 7, Excavation 5, …), but their real line is picked from the rank
  // of the spell that created the turret. Never render the aggregate grade:
  // it contains every rank's effect at once.
  const grade = spell.usesSourceSpellGrade
    ? selectedSummon.value?.grade
    : spell.summonGrade || selectedSummon.value?.monsterGrade
  return spell.levels.find((level) => level.grade === grade) || lastLevel(spell)
}

function toggleSpell(spell: Spell): void {
  const present = selectedSpellIds.value.includes(spell.id)
  selectedSpellIds.value = present ? selectedSpellIds.value.filter((id) => id !== spell.id) : [...selectedSpellIds.value, spell.id]
  spellSelectionMode.value = 'manual'
  spellFilterPanelOpen.value = false
  if (present && selectedSpellId.value === spell.id) {
    selectedSpellId.value = null
    selectedGrade.value = null
  }
  scheduleSpellGalleryOverflowUpdate()
}

function selectAllClassSpells(): void {
  selectedSpellIds.value = selectedClassSpells.value.map((spell) => spell.id)
  spellSelectionMode.value = 'all'
  spellFilterPanelOpen.value = false
  scheduleSpellGalleryOverflowUpdate()
}

function deselectAllClassSpells(): void {
  selectedSpellIds.value = []
  spellSelectionMode.value = 'none'
  spellFilterPanelOpen.value = false
  if (selectedSpellId.value) {
    selectedSpellId.value = null
    selectedGrade.value = null
    selectedSummon.value = null
  }
  scheduleSpellGalleryOverflowUpdate()
}

function spellMatchesFilter(spell: Spell, filter: SpellFilterKey): boolean {
  const level = cardLevel(spell)
  const damageEffects = uniqueDamageEffects(level)
  const damageIcons = damageEffects.map(damageIconFile)
  if (filter === 'earth') return damageIcons.some((icon) => icon === 'terre.png' || icon === 'multiElement.png')
  if (filter === 'fire') return damageIcons.some((icon) => icon === 'feu.png' || icon === 'multiElement.png')
  if (filter === 'water') return damageIcons.some((icon) => icon === 'eau.png' || icon === 'multiElement.png')
  if (filter === 'air') return damageIcons.some((icon) => icon === 'air.png' || icon === 'multiElement.png')
  if (filter === 'healing') return damageIcons.includes('soin.png')
    || effectsMatching(level, (effect) => effect.effectId === 2973).length > 0
    || cardModifierLineGroups(spell, level).some((group) => group.lines.some((line) => line.buff?.label === "Soin sur l'attaquant"))
  if (filter === 'summon') return cardSummons(spell, level).length > 0
  if (filter === 'bonus') return cardModifierLineGroups(spell, level).some((group) => group.lines.some((line) => line.kind === 'bonus'))
  if (filter === 'placement') return movementEffects(level).length > 0
  if (filter === 'withdrawal') return withdrawalLines(level, isGlyphLevel(level)).some((line) => /\b(?:PA|PM|PO)\b/.test(line.value))
  if (spell.id === 14312) return false // Dérobade explicitly cannot inflict pushback damage.
  return damageIcons.includes('dmgPoussee.png')
    || movementEffects(level).some((movement) => /repousse/i.test(effectLabel(movement)))
    || cardModifierLineGroups(spell, level).some((group) => group.lines.some((line) => /Poussée/i.test(line.buff?.label || '')))
}

function spellFilterIconUrl(filter: SpellFilterOption): string {
  if (!filter.iconFile) return ''
  return filter.iconSource === 'buff' ? buffIconUrl(filter.iconFile) : damageIconUrl(filter.iconFile)
}

function cancelSpellFilterClose(): void {
  if (spellFilterCloseTimer) window.clearTimeout(spellFilterCloseTimer)
  spellFilterCloseTimer = undefined
}

function scheduleSpellFilterClose(): void {
  cancelSpellFilterClose()
  spellFilterCloseTimer = window.setTimeout(() => {
    spellFilterPanelOpen.value = false
    spellFilterCloseTimer = undefined
  }, 5000)
}

function closeSpellFiltersOutside(event: PointerEvent): void {
  if (!spellFilterPanelOpen.value) return
  const target = event.target
  if (!(target instanceof Node)) return
  if (spellFilterPanel.value?.contains(target) || spellFilterToggle.value?.contains(target)) return
  cancelSpellFilterClose()
  spellFilterPanelOpen.value = false
}

function applySpellFilters(): void {
  const filters = selectedSpellFilters.value
  selectedSpellIds.value = selectedClassSpells.value
    .filter((spell) => !filters.length || filters.some((filter) => spellMatchesFilter(spell, filter)))
    .map((spell) => spell.id)
  scheduleSpellGalleryOverflowUpdate()
}

function toggleSpellFilter(filter: SpellFilterKey): void {
  selectedSpellFilters.value = selectedSpellFilters.value.includes(filter)
    ? selectedSpellFilters.value.filter((entry) => entry !== filter)
    : [...selectedSpellFilters.value, filter]
  if (spellSelectionMode.value === 'filters') applySpellFilters()
}

function activateSpellFilters(): void {
  spellSelectionMode.value = 'filters'
  spellFilterPanelOpen.value = true
  scheduleSpellFilterClose()
  applySpellFilters()
}

function isBuffApplied(entry: BuffLibraryEntry): boolean {
  return (appliedBuffCounts.value[entry.id] || 0) > 0
}

function buffApplicationCount(entry: BuffLibraryEntry): number {
  return appliedBuffCounts.value[entry.id] || 0
}

function buffApplicationMaximum(entry: BuffLibraryEntry): number {
  if (entry.level.maxStack > 0) return entry.level.maxStack
  const override = SELF_BUFF_STACK_CAP_OVERRIDES[entry.spell.name]
  if (override) return override
  // The beneficiary is known to be the caster alone. Its omitted maxStack is
  // therefore bounded by the spell's own cast limit this turn.
  const canOnlyTargetCaster = entry.buff.recipient === 'self'
  if (canOnlyTargetCaster) {
    return entry.level.maxCastPerTurn || entry.level.maxGlobalCastPerTurn || 1
  }
  // No cap can be inferred safely for a targetable or area buff.
  return 1
}

function persistAppliedBuffs(): void {
  // Vue exposes a reactive proxy. Keep the shared snapshot cloneable by
  // serialising a plain object.
  void saveBuildPlannerSetting('spell-applied-buffs', { ...appliedBuffCounts.value }).catch((error) => {
    console.error('Impossible de sauvegarder les buffs appliqués.', error)
  })
}

function publishAppliedBuildModifiers(modifiers: AppliedBuildModifier[]): void {
  const snapshot = modifiers.map((modifier) => ({ ...modifier }))
  void saveBuildPlannerSetting('spell-applied-build-modifiers', snapshot).catch((error) => {
    console.error('Impossible de sauvegarder les modificateurs de build.', error)
  })
  window.dispatchEvent(new CustomEvent<AppliedBuildModifier[]>('buildplanner:applied-buffs-change', { detail: snapshot }))
}

watch(appliedBuildModifiers, publishAppliedBuildModifiers)
watch(filteredBuffGroups, scheduleSpellGalleryOverflowUpdate, { flush: 'post' })

function setBuffApplicationCount(entry: BuffLibraryEntry, value: number | string): void {
  const next = Math.max(0, Math.min(buffApplicationMaximum(entry), Math.trunc(Number(value) || 0)))
  if (next === buffApplicationCount(entry)) return
  const counts = { ...appliedBuffCounts.value }
  if (next) counts[entry.id] = next
  else delete counts[entry.id]
  appliedBuffCounts.value = counts
  persistAppliedBuffs()
}

function adjustBuffApplication(entry: BuffLibraryEntry, amount: number): void {
  setBuffApplicationCount(entry, buffApplicationCount(entry) + amount)
}

function clearAppliedBuffs(): void {
  if (!appliedBuffEntries.value.length) return
  appliedBuffCounts.value = {}
  persistAppliedBuffs()
}

function selectClass(key: string): void {
  selectedClassKey.value = key
  spellSelectionMode.value = 'all'
  spellFilterPanelOpen.value = false
  selectedSpellId.value = null
  selectedGrade.value = null
  selectedSummon.value = null
  selectedSpellIds.value = spellIdsForClass(key)
  // A class swap creates a new catalogue. Never leave the user midway down
  // the previous class' scroll position.
  void nextTick(() => {
    if (spellGallery.value) spellGallery.value.scrollTop = 0
  })
  scheduleSpellGalleryOverflowUpdate()
}

function backToBuild(): void {
  emit('close')
}

function syncSpellListPanelWidth(): void {
  const grid = spellVariantPairs.value
  if (!grid) {
    spellListPanelWidth.value = spellListPanelWidthForViewport()
    return
  }
  const rowHeight = (grid.clientHeight - 10 * 7) / 11
  if (rowHeight <= 0) return
  // Two square half-cards per pair, two pairs per row, the fixed 7px gap,
  // plus the panel's 14px margins and borders.
  const nextWidth = Math.round(4 * rowHeight + 36)
  if (spellListPanelWidth.value !== nextWidth) spellListPanelWidth.value = nextWidth
}

function observeSpellListPanelWidth(): void {
  spellVariantResizeObserver?.disconnect()
  if (!spellVariantPairs.value) return
  spellVariantResizeObserver = new ResizeObserver(syncSpellListPanelWidth)
  spellVariantResizeObserver.observe(spellVariantPairs.value)
  syncSpellListPanelWidth()
}

watch(activeView, () => {
  void nextTick(observeSpellListPanelWidth)
})

onMounted(async () => {
  window.addEventListener('resize', syncSpellListPanelWidth)
  try {
    const [catalog, characteristics, spells, effects, icons, buffIcons, storedAppliedBuffIds] = await Promise.all([
      loadCatalogData(),
      loadSharedJson<Characteristic[]>('characteristics'),
      loadSpellCatalog(),
      loadSharedJson<EffectDefinition[]>('effects'),
      loadEffectIcons(DAMAGE_ICON_FILES),
      loadEffectIcons(BUFF_ICON_FILES),
      // A missing optional snapshot must never disconnect the spell catalogue.
      loadBuildPlannerSetting<string[] | Record<string, number>>('spell-applied-buffs').catch(() => null),
    ])
    const build: BuildState = props.build || createEmptyBuildState()
    activeBuild.value = build
    catalogData.value = catalog as CatalogData
    selectedClassKey.value = CHARACTER_CLASSES.some((entry) => entry.key === build.classKey) ? build.classKey! : 'iop'
    buildRows.value = buildStats(catalog as CatalogData, build, characteristics || [])
    spellCatalog.value = spells
    effectDefinitions.value = effects || []
    damageIconUrls.value = new Map(icons.map(({ file, blob }) => [file, URL.createObjectURL(blob)]))
    buffIconUrls.value = new Map(buffIcons.map(({ file, blob }) => [file, URL.createObjectURL(blob)]))
    const equipmentImageRows = await loadCachedImagesForIds(Object.values(catalog.items)
      .filter(hasEquipmentSpecialEffect)
      .map((item) => item.id)).catch(() => [])
    equipmentIconUrls.value = new Map(equipmentImageRows.map(({ itemId, blob }) => [itemId, URL.createObjectURL(blob)]))
    appliedBuffCounts.value = Array.isArray(storedAppliedBuffIds)
      ? Object.fromEntries(storedAppliedBuffIds.map((id) => [id, 1]))
      : storedAppliedBuffIds && typeof storedAppliedBuffIds === 'object'
        ? Object.fromEntries(Object.entries(storedAppliedBuffIds).map(([id, count]) => [id, Math.max(0, Math.trunc(Number(count) || 0))]))
        : {}
    selectedSpellId.value = null
    selectedGrade.value = null
    selectedSummon.value = null
    selectedSpellIds.value = spellIdsForClass(selectedClassKey.value)
    spellSelectionMode.value = 'all'
    await nextTick()
    spellGalleryResizeObserver = new ResizeObserver(scheduleSpellGalleryOverflowUpdate)
    if (spellGallery.value) spellGalleryResizeObserver.observe(spellGallery.value)
    if (spellBuffList.value) spellGalleryResizeObserver.observe(spellBuffList.value)
    observeSpellListPanelWidth()
    window.addEventListener('pointerdown', closeSpellFiltersOutside)
    scheduleSpellGalleryOverflowUpdate()
  } catch (error) {
    spellError.value = error instanceof Error ? error.message : 'Impossible de charger les sorts locaux.'
  } finally {
    loading.value = false
  }
})

onBeforeUnmount(() => {
  damageIconUrls.value.forEach((url) => URL.revokeObjectURL(url))
  buffIconUrls.value.forEach((url) => URL.revokeObjectURL(url))
  equipmentIconUrls.value.forEach((url) => URL.revokeObjectURL(url))
  if (spellGalleryOverflowFrame) window.cancelAnimationFrame(spellGalleryOverflowFrame)
  cancelSpellFilterClose()
  window.removeEventListener('resize', syncSpellListPanelWidth)
  window.removeEventListener('pointerdown', closeSpellFiltersOutside)
  spellGalleryResizeObserver?.disconnect()
  spellVariantResizeObserver?.disconnect()
})
</script>

<template>
  <main class="spell-simulator">
    <header class="spell-simulator-header glass-surface">
      <div class="spell-simulator-actions">
        <button class="spell-simulator-back" type="button" @click="backToBuild">
          <q-icon name="arrow_back" />
          <span>Retour au build</span>
        </button>
      </div>
      <h1>Simulation des sorts</h1>
      <nav class="spell-class-strip" aria-label="Choisir une classe">
        <button
          v-for="characterClass in CHARACTER_CLASSES"
          :key="characterClass.key"
          type="button"
          :class="{ active: selectedClassKey === characterClass.key }"
          :aria-pressed="selectedClassKey === characterClass.key"
          :title="characterClass.label"
          @click="selectClass(characterClass.key)"
        >
          <img :src="classIconPath(characterClass.symbol)" :alt="characterClass.label">
        </button>
      </nav>
      <div class="spell-view-tabs" role="tablist" aria-label="Vue de simulation">
        <button
          type="button"
          role="tab"
          :aria-selected="activeView === 'catalog'"
          :class="{ active: activeView === 'catalog' }"
          @click="activeView = 'catalog'"
        >
          <q-icon name="view_list" />
          Catalogue
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeView === 'preview'"
          :class="{ active: activeView === 'preview' }"
          @click="activeView = 'preview'"
        >
          <q-icon name="grid_on" />
          Prévisualisation
        </button>
      </div>
    </header>

    <section v-if="activeView === 'catalog'" class="spell-catalog-workspace" :style="{ '--spell-list-panel-width': `${spellListPanelWidth}px` }">
      <aside class="spell-list-panel glass-surface">
        <div class="spell-list-toolbar">
          <div class="spell-damage-display-toggle" role="group" aria-label="Valeurs affichées sur les sorts">
            <button
              type="button"
              :class="{ active: spellDamageDisplay === 'base' }"
              :aria-pressed="spellDamageDisplay === 'base'"
              @click="spellDamageDisplay = 'base'"
            >Base</button>
            <button
              type="button"
              :class="{ active: spellDamageDisplay === 'calculated' }"
              :aria-pressed="spellDamageDisplay === 'calculated'"
              @click="spellDamageDisplay = 'calculated'"
            >Calculés</button>
          </div>
          <div ref="spellFilterToggle" class="spell-filter-mode-toggle" role="group" aria-label="Sélection des sorts">
            <button type="button" title="Tout décocher" :class="{ active: spellSelectionMode === 'none' }" :aria-pressed="spellSelectionMode === 'none'" @click="deselectAllClassSpells">
              <q-icon name="check_box_outline_blank" />
            </button>
            <button type="button" title="Ouvrir et appliquer les filtres" :class="{ active: spellSelectionMode === 'filters' }" :aria-pressed="spellSelectionMode === 'filters'" @click="activateSpellFilters">
              <q-icon name="filter_alt" />
            </button>
            <button type="button" title="Tout cocher" :class="{ active: spellSelectionMode === 'all' }" :aria-pressed="spellSelectionMode === 'all'" @click="selectAllClassSpells">
              <q-icon name="check_box" />
            </button>
          </div>
        </div>
        <section v-if="spellFilterPanelOpen" ref="spellFilterPanel" class="spell-filter-panel glass-surface" aria-label="Filtres de sorts" @mouseenter="cancelSpellFilterClose" @mouseleave="scheduleSpellFilterClose">
          <div class="spell-filter-options">
            <button
              v-for="filter in SPELL_FILTER_OPTIONS"
              :key="filter.key"
              type="button"
              :class="{ active: selectedSpellFilters.includes(filter.key) }"
              :aria-pressed="selectedSpellFilters.includes(filter.key)"
              @click="toggleSpellFilter(filter.key)"
            >
              <img v-if="spellFilterIconUrl(filter)" :src="spellFilterIconUrl(filter)" alt="">
              <q-icon v-else :name="filter.icon" :class="`spell-filter-icon-${filter.key}`" />
              <span>{{ filter.label }}</span>
            </button>
          </div>
        </section>
        <div v-if="spellError" class="spell-list-empty">
          <q-icon name="error_outline" />
          <strong>Catalogue indisponible</strong>
          <p>{{ spellError }}</p>
        </div>
        <div v-else-if="!loading && !selectedClassSpells.length" class="spell-list-empty">
          <img :src="classIconPath(selectedClass.symbol)" alt="">
          <strong>{{ selectedClass.label }}</strong>
          <p>Aucun sort disponible.</p>
        </div>
        <div v-else ref="spellVariantPairs" class="spell-variant-pairs" aria-label="Sorts et variantes">
          <div v-for="(pair, pairIndex) in spellPairs" :key="pairIndex" class="spell-variant-pair">
            <button
              v-for="spell in pair"
              :key="spell.id"
              type="button"
              :class="{ active: selectedSpellIds.includes(spell.id) }"
              :title="`${spell.name} · variante ${pairIndex + 1}`"
              @click="toggleSpell(spell)"
            ><img :src="spellIconPath(spell)" :alt="spell.name"></button>
          </div>
        </div>
      </aside>

      <section class="spell-catalog-panel glass-surface" aria-label="Catalogue de sorts">
        <div v-if="loading" class="spell-catalog-empty">
          <q-icon name="auto_awesome" />
          <h3>Chargement du catalogue local</h3>
        </div>
        <div v-else-if="spellError" class="spell-catalog-empty">
          <q-icon name="error_outline" />
          <h3>Catalogue indisponible</h3>
          <p>{{ spellError }}</p>
        </div>
        <div v-else-if="!chosenSpells.length" class="spell-catalog-empty">
          <q-icon name="touch_app" />
          <h3>Choisis tes sorts</h3>
          <p>Clique sur les icônes de gauche pour les ajouter à la galerie.</p>
        </div>
        <div v-else ref="spellGallery" class="spell-gallery" :class="{ 'has-scroll': spellGalleryHasScroll }">
          <article
            v-for="{ spell, level, infoLines, damageLineGroups, movements, summons, modifierGroups } in chosenSpellCards"
            :key="spell.id"
            v-memo="[spell.id, level?.grade, spellDamageDisplay, spellDamageDisplay === 'calculated' ? appliedBuffStatSignature : 'base']"
            class="spell-gallery-card"
          >
            <header>
              <img :src="spellIconPath(spell)" :alt="spell.name">
              <div>
                <div class="spell-card-name">
                  <strong>{{ spell.name }}</strong>
                  <span
                    class="spell-description-help"
                    tabindex="0"
                    @click.stop
                    @mouseenter="showDescriptionTooltip(spell.description, $event)"
                    @mouseleave="hideDescriptionTooltip"
                    @focus="showDescriptionTooltip(spell.description, $event)"
                    @blur="hideDescriptionTooltip"
                  >
                    <q-icon name="info_outline" />
                  </span>
                </div>
                <div class="spell-card-meta">
                  <span>Niveau {{ level?.minPlayerLevel ?? '—' }}</span>
                  <div class="spell-card-levels" aria-label="Niveaux du sort">
                    <button
                      v-for="grade in spell.levels"
                      :key="grade.id"
                      type="button"
                      :class="{ active: level?.grade === grade.grade }"
                      :title="`Niveau personnage ${grade.minPlayerLevel}`"
                      @click.stop="selectCardLevel(spell, grade)"
                    >{{ grade.grade }}</button>
                  </div>
                </div>
              </div>
            </header>
            <div class="spell-card-info">
              <div v-for="line in infoLines" :key="`${line.label}-${line.value}`">
                <span>{{ line.label }} :</span>
                <strong>{{ line.value }}</strong>
              </div>
            </div>
            <div v-if="damageLineGroups.length" class="spell-gallery-effects spell-gallery-damage-lines">
              <small>DÉGÂTS / SOINS</small>
              <template v-for="(group, groupIndex) in damageLineGroups" :key="group.title || groupIndex">
                <small v-if="group.title" class="spell-damage-state-title">{{ group.title }}</small>
                <div v-for="(line, index) in group.lines" :key="`${group.title || 'default'}-${line.label}-${line.value}-${index}`" :class="{ 'spell-damage-row--withdrawal': line.tone === 'withdrawal' }">
                <img v-if="damageIconUrl(line.iconFile)" class="spell-damage-icon" :class="effectIconAlignmentClass(line.iconFile)" :src="damageIconUrl(line.iconFile)" alt="">
                <q-icon v-else name="bolt" />
                <span class="spell-damage-line">
                  <strong>{{ line.prefix ? `${line.prefix} : ` : '' }}{{ line.value }}</strong>
                  <img v-if="line.valueIconFile && damageIconUrl(line.valueIconFile)" class="spell-inline-value-icon" :src="damageIconUrl(line.valueIconFile)" alt="">
                  <strong v-if="line.valueSuffix" class="spell-inline-value-suffix">{{ line.valueSuffix }}</strong>
                  <em v-if="line.label" class="spell-damage-line-label"><span class="spell-detail-parenthesis">(</span><span v-if="detailLabelText(line.label)" class="spell-detail-text">{{ detailLabelText(line.label) }}</span><span v-if="detailLabelTurns(line.label)" class="spell-turn-detail"><img :src="damageIconUrl('tour.png')" alt="">{{ detailLabelTurns(line.label) }}</span><span v-else-if="line.contextIconFile" class="spell-context-detail">{{ line.contextIconPrefix }}<img class="spell-damage-context-icon" :src="damageIconUrl(line.contextIconFile)" alt=""> {{ line.label }}</span><span v-else class="spell-detail-text">{{ line.label }}</span><span class="spell-detail-parenthesis">)</span></em>
                </span>
                </div>
              </template>
            </div>
            <div v-if="movements.length" class="spell-gallery-effects spell-gallery-movement-lines">
              <small>DÉPLACEMENTS</small>
              <div v-for="(movement, index) in movements" :key="`${movement.label}-${movement.value || ''}-${index}`">
                <img v-if="movement.iconFile && damageIconUrl(movement.iconFile)" class="spell-movement-icon" :src="damageIconUrl(movement.iconFile)" alt="">
                <q-icon v-else :name="movement.icon" />
                <span class="spell-movement-line"><strong>{{ movement.label }}</strong><em v-if="movement.value">{{ movement.value }}</em></span>
              </div>
            </div>
            <div v-if="summons.length" class="spell-gallery-effects spell-gallery-summon-lines">
              <small>INVOCATION</small>
              <button
                v-for="(summon, index) in summons"
                :key="`${summon.name}-${index}`"
                type="button"
                class="spell-summon-button"
                @click.stop="selectSummon(summon)"
              ><img v-if="damageIconUrl('invocation.png')" :src="damageIconUrl('invocation.png')" alt=""><span>Invoque : <strong>{{ summon.name }}</strong></span></button>
            </div>
            <div v-if="modifierGroups.length" class="spell-gallery-effects spell-gallery-damage-lines spell-gallery-modifier-lines">
              <small>BONUS / MALUS</small>
              <template v-for="(group, groupIndex) in modifierGroups" :key="group.title || groupIndex">
                <small v-if="group.title" class="spell-damage-state-title">{{ group.title }}</small>
                <template v-for="(entry, index) in group.lines" :key="`${group.title || 'default'}-${entry.kind}-${entry.label}-${index}`">
              <div v-if="entry.kind === 'bonus' && entry.buff" class="spell-gallery-buff-row">
                <img v-if="buffIconUrl(entry.buff.iconFile)" class="spell-damage-icon" :class="effectIconAlignmentClass(entry.buff.iconFile)" :src="buffIconUrl(entry.buff.iconFile)" alt="">
                <q-icon v-else :name="entry.buff.fallbackIcon" />
                <span class="spell-buff-line">
                  <strong>{{ buffValue(entry.buff, level) }}</strong>
                  <img v-if="entry.buff.valueIconFile && buffIconUrl(entry.buff.valueIconFile)" class="spell-inline-value-icon" :src="buffIconUrl(entry.buff.valueIconFile)" alt="">
                  <strong v-if="entry.buff.valueSuffix" class="spell-inline-value-suffix">{{ entry.buff.valueSuffix }}</strong>
                  <em v-if="entry.label" class="spell-detail-label"><span class="spell-detail-parenthesis">(</span><span v-if="detailLabelText(entry.label)" class="spell-detail-text">{{ detailLabelText(entry.label) }}</span><span v-if="detailLabelTurns(entry.label)" class="spell-turn-detail"><img :src="damageIconUrl('tour.png')" alt="">{{ detailLabelTurns(entry.label) }}</span><span v-else-if="!detailLabelText(entry.label)" class="spell-detail-text">{{ entry.label }}</span><span class="spell-detail-parenthesis">)</span></em>
                </span>
              </div>
              <div v-else-if="entry.kind === 'malus' && entry.malus" class="spell-damage-row--withdrawal">
                <img v-if="damageIconUrl(entry.malus.iconFile)" class="spell-damage-icon" :class="effectIconAlignmentClass(entry.malus.iconFile)" :src="damageIconUrl(entry.malus.iconFile)" alt="">
                <q-icon v-else name="bolt" />
                <span class="spell-damage-line">
                  <strong>{{ entry.malus.prefix ? `${entry.malus.prefix} : ` : '' }}{{ entry.malus.value }}</strong>
                  <img v-if="entry.malus.valueIconFile && damageIconUrl(entry.malus.valueIconFile)" class="spell-inline-value-icon" :src="damageIconUrl(entry.malus.valueIconFile)" alt="">
                  <strong v-if="entry.malus.valueSuffix" class="spell-inline-value-suffix">{{ entry.malus.valueSuffix }}</strong>
                  <em v-if="entry.label" class="spell-damage-line-label"><span class="spell-detail-parenthesis">(</span><span v-if="detailLabelText(entry.label)" class="spell-detail-text">{{ detailLabelText(entry.label) }}</span><span v-if="detailLabelTurns(entry.label)" class="spell-turn-detail"><img :src="damageIconUrl('tour.png')" alt="">{{ detailLabelTurns(entry.label) }}</span><span v-else-if="entry.malus.contextIconFile" class="spell-context-detail">{{ entry.malus.contextIconPrefix }}<img class="spell-damage-context-icon" :src="damageIconUrl(entry.malus.contextIconFile)" alt=""> {{ entry.label }}</span><span v-else class="spell-detail-text">{{ entry.label }}</span><span class="spell-detail-parenthesis">)</span></em>
                </span>
              </div>
                </template>
              </template>
            </div>
          </article>
        </div>
      </section>

      <aside class="spell-buff-panel glass-surface" aria-label="Buffs appliqués">
        <div class="spell-buff-search-row" :class="{ 'has-clear': appliedBuffEntries.length }">
          <label class="spell-buff-search">
            <q-icon name="search" />
            <input v-model="buffSearch" type="search" placeholder="Buff, sort ou classe…" aria-label="Rechercher un buff, un sort ou une classe">
          </label>
          <button v-if="appliedBuffEntries.length" type="button" class="spell-buff-clear" title="Retirer tous les buffs" aria-label="Retirer tous les buffs" @click="clearAppliedBuffs">
            <q-icon name="delete_sweep" />
          </button>
        </div>
        <div ref="spellBuffList" class="spell-buff-list" :class="{ 'has-scroll': spellBuffListHasScroll }" role="list">
          <section v-for="group in filteredBuffGroups" :key="group.classId" class="spell-buff-class-group" :aria-label="group.className">
            <header class="spell-buff-class-heading">
              <img v-if="group.iconUrl || group.classSymbol" :src="group.iconUrl || classIconPath(group.classSymbol)" :alt="group.className" :title="group.className">
              <q-icon v-else-if="group.classId >= 100000" name="auto_awesome" :title="group.className" />
            </header>
            <article
              v-for="entry in group.entries"
              :key="entry.id"
              role="listitem"
              :data-default-stack-cap="entry.level.maxStack <= 0 ? '' : undefined"
              v-memo="[entry.id, buffApplicationCount(entry), buffApplicationMaximum(entry)]"
              :class="{ active: isBuffApplied(entry), 'at-max': buffApplicationCount(entry) === buffApplicationMaximum(entry) }"
            >
              <div class="spell-buff-entry-main" :title="entry.condition">
                <img v-if="buffIconUrl(entry.buff.iconFile)" :src="buffIconUrl(entry.buff.iconFile)" :class="effectIconAlignmentClass(entry.buff.iconFile)" alt="">
                <q-icon v-else :name="entry.buff.fallbackIcon" />
                <span class="spell-buff-entry-copy">
                  <strong>{{ entry.value }}</strong>
                  <small>{{ entry.spell.name }}</small>
                </span>
              </div>
              <div class="spell-buff-stack-controls" :aria-label="`Cumul ${buffApplicationCount(entry)} sur ${buffApplicationMaximum(entry)}`">
                <input
                  type="number"
                  inputmode="numeric"
                  :min="0"
                  :max="buffApplicationMaximum(entry)"
                  :value="buffApplicationCount(entry)"
                  :aria-label="`Cumul de ${entry.value}`"
                  @input="setBuffApplicationCount(entry, ($event.target as HTMLInputElement).value)"
                  @wheel.prevent="adjustBuffApplication(entry, $event.deltaY < 0 ? 1 : -1)"
                >
                <span>/ {{ buffApplicationMaximum(entry) }}</span>
              </div>
            </article>
          </section>
          <p v-if="!filteredBuffGroups.length" class="spell-buff-empty">Aucun buff ne correspond à cette recherche.</p>
        </div>
      </aside>

      <Teleport to="body">
      <div v-if="selectedSummon" class="spell-summon-dialog" role="presentation" @click.self="closeSummon">
      <aside class="spell-inspector spell-summon-dialog-card glass-surface" role="dialog" aria-modal="true" :aria-label="`Invocation ${selectedSummon.name}`" :style="{ '--summon-dialog-content-width': `${summonDialogContentWidth}px` }" @click.stop>
        <section class="spell-inspector-title">
          <img v-if="selectedSummon" :src="spellIconPath(selectedSummon.sourceSpell)" :alt="selectedSummon.sourceSpell.name">
          <img v-else-if="selectedSpell" :src="spellIconPath(selectedSpell)" :alt="selectedSpell.name">
          <img v-else :src="classIconPath(selectedClass.symbol)" alt="">
          <div>
            <h2>{{ selectedSummon?.name || selectedSpell?.name || 'Détails du sort' }}</h2>
            <span v-if="selectedSummonSourceLevel || selectedSpellLevel" class="spell-inspector-level">
              Niveau {{ selectedSummonSourceLevel?.minPlayerLevel ?? selectedSpellLevel?.minPlayerLevel }}
            </span>
          </div>
          <div v-if="selectedSummon && selectedSummon.sourceSpell.levels.length > 1" class="spell-summon-grade-buttons" aria-label="Niveau du sort d'invocation">
            <button
              v-for="grade in selectedSummon.sourceSpell.levels"
              :key="grade.id"
              type="button"
              :class="{ active: selectedSummon.grade === grade.grade }"
              @click="selectSummonGrade(grade.grade)"
            >{{ grade.grade }}</button>
          </div>
        </section>
        <section v-if="selectedSummon" ref="spellDetails" class="spell-details spell-summon-details" :class="{ 'has-scroll': spellDetailsHasScroll }">
          <h3>Caractéristiques</h3>
          <div class="spell-summon-stat-panel">
            <div class="spell-summon-overview">
              <div class="spell-summon-health" :aria-label="`${formatValue(displayedSummonStats.health.value)} points de vie`">
                <div class="spell-summon-heart">
                  <img src="/summon-ui/icon_pv.png" alt="">
                  <img class="spell-summon-heart-glint" src="/summon-ui/icon_pv2.png" alt="">
                  <strong>{{ formatValue(displayedSummonStats.health.value) }}</strong>
                </div>
              </div>
              <div class="spell-summon-resources">
                <div v-for="resource in displayedSummonStats.resources" :key="resource.key" class="spell-summon-resource" :aria-label="`${formatValue(resource.value)} ${resource.label}`">
                  <img :src="`/summon-ui/${resource.iconFile}`" alt="">
                  <strong>{{ formatValue(resource.value) }}</strong>
                </div>
              </div>
            </div>
            <div class="spell-summon-utility-stats">
              <div v-for="stat in displayedSummonStats.utility" :key="stat.key" :aria-label="`${formatValue(stat.value)} ${stat.label}`">
                <img v-if="summonStatIconUrl(stat.iconFile, stat.key)" :src="summonStatIconUrl(stat.iconFile, stat.key)" alt="">
                <q-icon v-else name="auto_awesome" />
                <strong>{{ formatValue(stat.value) }}</strong>
              </div>
            </div>
            <div class="spell-summon-resistance-grid">
              <div v-for="stat in [...displayedSummonStats.flatResistances, ...displayedSummonStats.percentResistances]" :key="stat.key" :aria-label="`${formatValue(stat.value)}${stat.suffix || ''} ${stat.label}`">
                <img v-if="summonStatIconUrl(stat.iconFile, stat.key)" :src="summonStatIconUrl(stat.iconFile, stat.key)" alt="">
                <q-icon v-else name="auto_awesome" />
                <strong>{{ formatValue(stat.value) }}{{ stat.suffix || '' }}</strong>
              </div>
            </div>
          </div>
          <section v-if="selectedSummon.profile && selectedSummon.profile.spells.length" class="spell-summon-spell-section">
            <h3>Sorts</h3>
            <div class="spell-summon-spells">
            <article v-for="summonSpell in selectedSummon.profile.spells" :key="summonSpell.id" class="spell-summon-spell">
              <header class="spell-summon-spell-heading">
                <img :src="`/spell-icons/${summonSpell.iconId}.png`" :alt="summonSpell.name">
                <div class="spell-summon-spell-content">
                  <h4>
                    {{ summonSpell.name }}
                    <span
                      class="spell-description-help"
                      tabindex="0"
                      aria-label="Afficher la description du sort"
                      @click.stop
                      @mouseenter="showDescriptionTooltip(summonSpell.description, $event)"
                      @mouseleave="hideDescriptionTooltip"
                      @focus="showDescriptionTooltip(summonSpell.description, $event)"
                      @blur="hideDescriptionTooltip"
                    >
                      <q-icon name="info_outline" />
                    </span>
                  </h4>
                  <span class="spell-summon-spell-level">Niveau {{ summonSpellGrade(summonSpell)?.minPlayerLevel }}</span>
                </div>
              </header>
              <div class="spell-summon-spell-info">
                <div><span>Coût :</span><strong>{{ summonSpellGrade(summonSpell)?.apCost }} PA</strong></div>
                <div><span>Portée :</span><strong>{{ summonSpellGrade(summonSpell)?.minRange }}–{{ summonSpellGrade(summonSpell)?.range }}</strong></div>
                <div v-if="summonSpellGrade(summonSpell)?.maxCastPerTarget"><span>Lancers par cible :</span><strong>{{ summonSpellGrade(summonSpell)?.maxCastPerTarget }}</strong></div>
                <div v-if="summonSpellGrade(summonSpell)?.criticalHitProbability"><span>Critique :</span><strong>{{ summonSpellGrade(summonSpell)?.criticalHitProbability }} %</strong></div>
              </div>
              <div class="spell-summon-spell-effects">
                <section v-if="cardDamageLineGroups(summonSpell, summonSpellGrade(summonSpell)).some((group) => group.lines.length)" class="spell-summon-spell-section">
                  <small>DÉGÂTS / SOINS</small>
                  <template v-for="(group, groupIndex) in cardDamageLineGroups(summonSpell, summonSpellGrade(summonSpell))" :key="group.title || groupIndex">
                  <small v-if="group.title" class="spell-summon-damage-state-title">{{ group.title }}</small>
                  <div v-for="(line, index) in group.lines" :key="`damage-${group.title || 'default'}-${index}`" class="spell-summon-spell-line">
                    <img v-if="summonStatIconUrl(line.iconFile)" :class="effectIconAlignmentClass(line.iconFile)" :src="summonStatIconUrl(line.iconFile)" alt="">
                    <span>{{ line.prefix ? `${line.prefix} : ` : '' }}{{ line.value }}</span><img v-if="line.valueIconFile && summonStatIconUrl(line.valueIconFile)" class="spell-inline-value-icon" :src="summonStatIconUrl(line.valueIconFile)" alt=""><span v-if="line.valueSuffix" class="spell-inline-value-suffix">{{ line.valueSuffix }}</span><em v-if="line.label" class="spell-detail-label"><span class="spell-detail-parenthesis">(</span><span v-if="detailLabelText(line.label)" class="spell-detail-text">{{ detailLabelText(line.label) }}</span><span v-if="detailLabelTurns(line.label)" class="spell-turn-detail"><img :src="damageIconUrl('tour.png')" alt="">{{ detailLabelTurns(line.label) }}</span><span v-else class="spell-detail-text">{{ line.label }}</span><span class="spell-detail-parenthesis">)</span></em>
                  </div>
                  </template>
                </section>
                <section v-if="cardMovementLines(summonSpellGrade(summonSpell)).length" class="spell-summon-spell-section">
                  <small>DÉPLACEMENTS</small>
                  <div v-for="(line, index) in cardMovementLines(summonSpellGrade(summonSpell))" :key="`move-${index}`" class="spell-summon-spell-line">
                    <img v-if="line.iconFile && damageIconUrl(line.iconFile)" :src="damageIconUrl(line.iconFile)" alt="">
                    <q-icon v-else :name="line.icon" />
                    <span>{{ line.label }}{{ line.value ? ` ${line.value}` : '' }}</span>
                  </div>
                </section>
                <section v-if="cardSummons(summonSpell, summonSpellGrade(summonSpell)).length" class="spell-summon-spell-section">
                  <small>INVOCATION</small>
                  <button
                    v-for="(nestedSummon, index) in cardSummons(summonSpell, summonSpellGrade(summonSpell))"
                    :key="`summon-${nestedSummon.name}-${index}`"
                    type="button"
                    class="spell-summon-button"
                    @click="selectSummon(nestedSummon)"
                  ><img v-if="damageIconUrl('invocation.png')" :src="damageIconUrl('invocation.png')" alt=""><span>Invoque : <strong>{{ nestedSummon.name }}</strong></span></button>
                </section>
                <section v-if="cardBuffLines(summonSpell, summonSpellGrade(summonSpell)).length || cardMalusLines(summonSpell, summonSpellGrade(summonSpell)).length" class="spell-summon-spell-section">
                  <small>BONUS / MALUS</small>
                  <div v-for="(line, index) in cardMalusLines(summonSpell, summonSpellGrade(summonSpell))" :key="`malus-${index}`" class="spell-summon-spell-line spell-summon-spell-line--malus">
                    <img v-if="summonStatIconUrl(line.iconFile)" :class="effectIconAlignmentClass(line.iconFile)" :src="summonStatIconUrl(line.iconFile)" alt="">
                    <span>{{ line.value }}</span><img v-if="line.valueIconFile && summonStatIconUrl(line.valueIconFile)" class="spell-inline-value-icon" :src="summonStatIconUrl(line.valueIconFile)" alt=""><span v-if="line.valueSuffix" class="spell-inline-value-suffix">{{ line.valueSuffix }}</span><em v-if="line.label" class="spell-detail-label"><span class="spell-detail-parenthesis">(</span><span v-if="detailLabelText(line.label)" class="spell-detail-text">{{ detailLabelText(line.label) }}</span><span v-if="detailLabelTurns(line.label)" class="spell-turn-detail"><img :src="damageIconUrl('tour.png')" alt="">{{ detailLabelTurns(line.label) }}</span><span v-else class="spell-detail-text">{{ line.label }}</span><span class="spell-detail-parenthesis">)</span></em>
                  </div>
                  <div v-for="(buff, index) in cardBuffLines(summonSpell, summonSpellGrade(summonSpell))" :key="`buff-${index}`" class="spell-summon-spell-line spell-summon-spell-line--bonus">
                    <img v-if="summonStatIconUrl(buff.iconFile)" :class="effectIconAlignmentClass(buff.iconFile)" :src="summonStatIconUrl(buff.iconFile)" alt="">
                    <q-icon v-else :name="buff.fallbackIcon" />
                    <span>{{ buffValue(buff, summonSpellGrade(summonSpell)) }}</span><img v-if="buff.valueIconFile && summonStatIconUrl(buff.valueIconFile)" class="spell-inline-value-icon" :src="summonStatIconUrl(buff.valueIconFile)" alt=""><span v-if="buff.valueSuffix" class="spell-inline-value-suffix">{{ buff.valueSuffix }}</span><em v-if="buffDetailLabel(buff)" class="spell-detail-label"><span class="spell-detail-parenthesis">(</span><span v-if="detailLabelText(buffDetailLabel(buff))" class="spell-detail-text">{{ detailLabelText(buffDetailLabel(buff)) }}</span><span v-if="detailLabelTurns(buffDetailLabel(buff))" class="spell-turn-detail"><img :src="damageIconUrl('tour.png')" alt="">{{ detailLabelTurns(buffDetailLabel(buff)) }}</span><span class="spell-detail-parenthesis">)</span></em>
                  </div>
                </section>
              </div>
            </article>
            </div>
          </section>
        </section>
        <section v-else-if="selectedSpell && selectedSpellLevel" ref="spellDetails" class="spell-details" :class="{ 'has-scroll': spellDetailsHasScroll }">
          <p>{{ cleanSpellDescription(selectedSpell.description) }}</p>
          <label class="spell-level-select">
            <span>Niveau du sort</span>
            <select v-model.number="selectedGrade">
              <option v-for="level in selectedSpell.levels" :key="level.id" :value="level.grade">Niv. {{ level.grade }} · personnage {{ level.minPlayerLevel }}</option>
            </select>
          </label>
          <dl>
            <div><dt>PA</dt><dd>{{ selectedSpellLevel.apCost }}</dd></div>
            <div><dt>Portée</dt><dd>{{ spellRange(selectedSpellLevel) }}{{ selectedSpellLevel.rangeCanBeBoosted ? ' +' : '' }}</dd></div>
            <div><dt>Critique</dt><dd>{{ selectedSpellLevel.criticalHitProbability || '—' }}{{ selectedSpellLevel.criticalHitProbability ? '%' : '' }}</dd></div>
            <div><dt>Ligne de vue</dt><dd>{{ selectedSpellLevel.castTestLos ? 'Oui' : 'Non' }}</dd></div>
            <div><dt>Portée modifiable</dt><dd>{{ selectedSpellLevel.rangeCanBeBoosted ? 'Oui' : 'Non' }}</dd></div>
            <div><dt>Lancer en ligne</dt><dd>{{ selectedSpellLevel.castInLine ? 'Oui' : 'Non' }}</dd></div>
            <div><dt>Lancer en diagonale</dt><dd>{{ selectedSpellLevel.castInDiagonal ? 'Oui' : 'Non' }}</dd></div>
            <div><dt>Relance initiale</dt><dd>{{ limitValue(selectedSpellLevel.initialCooldown) }}</dd></div>
            <div><dt>Relance</dt><dd>{{ limitValue(selectedSpellLevel.minCastInterval) }}</dd></div>
            <div><dt>Lancers / tour</dt><dd>{{ limitValue(selectedSpellLevel.maxCastPerTurn) }}</dd></div>
            <div><dt>Lancers / cible</dt><dd>{{ limitValue(selectedSpellLevel.maxCastPerTarget) }}</dd></div>
            <div><dt>Bonus critique</dt><dd>{{ limitValue(selectedSpellLevel.criticalHitBonus || 0) }}</dd></div>
          </dl>
          <div class="spell-damage-preview">
            <span>Aperçu des dégâts</span>
            <strong>— – — <em>(— – —)</em></strong>
            <small>Le calcul élémentaire arrive avec la prévisualisation.</small>
          </div>
          <div class="spell-effects">
            <h3>Effets</h3>
            <p v-if="!selectedSpellLevel.effects.length">Aucun effet direct.</p>
            <div v-for="(effect, index) in selectedSpellLevel.effects" :key="`${effect.effectId}-${index}`">
              <span>{{ effectLabel(effect) }}</span>
              <strong>{{ effectValue(effect) }}</strong>
            </div>
          </div>
        </section>
        <section v-else class="spell-inspector-pending">
          <q-icon name="format_list_bulleted" />
          <p>Sélectionne un sort du catalogue pour afficher ses valeurs par niveau.</p>
        </section>
      </aside>
      </div>
      </Teleport>
    </section>

    <section v-else class="spell-simulator-workspace">
      <aside class="spell-list-panel glass-surface">
        <label class="spell-search">
          <q-icon name="search" />
          <input type="search" placeholder="Rechercher un sort" disabled>
        </label>
        <div class="spell-list-empty">
          <img :src="classIconPath(selectedClass.symbol)" alt="">
          <strong>{{ selectedClass.label }}</strong>
          <p>Les sorts de cette classe apparaîtront ici dès que le catalogue local sera synchronisé.</p>
        </div>
        <footer>Les données de sorts restent locales à l’application.</footer>
      </aside>

      <section class="spell-board glass-surface" aria-label="Laboratoire de portée et de zone">
        <header class="spell-board-heading">
          <div>
            <h2>Laboratoire de zone</h2>
            <p>Portée de test : 1 à {{ maximumRange }} · Zone cercle 2</p>
          </div>
          <span>En préparation</span>
        </header>
        <div class="spell-grid">
          <button
            v-for="cell in gridCells"
            :key="`${cell.coordinate.x}:${cell.coordinate.y}`"
            class="spell-cell"
            :class="{
              invalid: !cell.valid,
              reachable: cell.distance >= 1 && cell.distance <= maximumRange,
              caster: isSource(cell),
              target: isTarget(cell),
              affected: affectedCells.has(cell.id),
            }"
            :disabled="!cell.valid || cell.distance < 1 || cell.distance > maximumRange"
            :title="cell.valid ? `Cellule ${cell.coordinate.x}, ${cell.coordinate.y}` : ''"
            @click="selectTarget(cell)"
          >
            <span v-if="isSource(cell)">L</span>
            <span v-else-if="isTarget(cell)">C</span>
          </button>
        </div>
        <div class="spell-board-legend">
          <span><i class="caster"></i>Lanceur</span>
          <span><i class="reachable"></i>Portée</span>
          <span><i class="target"></i>Cible</span>
          <span><i class="affected"></i>Zone d’effet</span>
        </div>
      </section>

      <aside class="spell-inspector glass-surface">
        <section class="spell-inspector-title">
          <img :src="classIconPath(selectedClass.symbol)" alt="">
          <div>
            <h2>Informations du sort</h2>
          </div>
        </section>
        <section class="spell-inspector-pending">
          <q-icon name="auto_awesome" />
          <p>Sélectionne un sort lorsque le catalogue sera disponible.</p>
        </section>
      </aside>
    </section>

    <Teleport to="body">
      <div
        v-if="descriptionTooltip"
        class="spell-description-tooltip frost-tooltip is-rich"
        :style="{ left: `${descriptionTooltip.x}px`, top: `${descriptionTooltip.y}px` }"
      >{{ descriptionTooltip.text }}</div>
    </Teleport>
  </main>
</template>

<style scoped>
.spell-simulator {
  height: 100vh;
  min-width: 320px;
  display: grid;
  grid-template-rows: auto minmax(0, 1fr);
  gap: 12px;
  padding: 18px;
}

.spell-simulator-header,
.spell-list-panel,
.spell-board,
.spell-inspector {
  min-width: 0;
  border-radius: var(--radius-lg);
}

.spell-simulator-header {
  min-height: 92px;
  display: grid;
  grid-template-columns: 168px max-content minmax(0, 1fr);
  grid-template-rows: auto auto;
  align-items: center;
  gap: 18px;
  padding: 9px var(--scroll-edge);
}

.spell-simulator h1,
.spell-simulator h2,
.spell-simulator h3,
.spell-simulator p { margin: 0; }
.spell-simulator h1 { font-size: 21px; font-weight: 900; white-space: nowrap; }
.spell-simulator h2 { font-size: 16px; font-weight: 900; }
.spell-simulator-header > .spell-simulator-actions { grid-column: 1; grid-row: 1 / span 2; }
.spell-simulator-header > h1 { align-self: end; }

.spell-simulator-back {
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 0 10px;
  border: 1px solid var(--stroke);
  border-radius: var(--radius-sm);
  color: var(--text);
  background: var(--button);
  font: inherit;
  font-size: 12px;
  font-weight: 850;
  cursor: pointer;
}
.spell-simulator-back:hover { border-color: var(--stroke-strong); background: var(--item-hover); }
.spell-simulator-back .q-icon { font-size: 18px; }
.spell-simulator-actions { display: grid; align-content: center; justify-items: start; gap: 5px; }
.spell-toggle-all { display: inline-flex; align-items: center; gap: 5px; color: var(--muted); font-size: 11px; font-weight: 750; cursor: pointer; user-select: none; }
.spell-toggle-all input { width: 14px; height: 14px; margin: 0; accent-color: var(--accent); cursor: pointer; }
.spell-damage-display-toggle { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 4px; width: 128px; padding: 3px; border: 1px solid var(--stroke); border-radius: 16px; background: var(--panel-soft); overflow: hidden; }
.spell-damage-display-toggle button { min-width: 0; min-height: 26px; padding: 0 4px; border: 0; border-radius: 12px; color: var(--muted); background: transparent; font: 800 12px var(--font); white-space: nowrap; cursor: pointer; }
.spell-damage-display-toggle button.active { color: white; background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 90%, white 8%), var(--accent)); }

.spell-class-strip {
  grid-column: 3;
  grid-row: 1 / span 2;
  min-width: 0;
  display: grid;
  grid-template-columns: repeat(19, minmax(0, 1fr));
  gap: 3px;
}
.spell-class-strip button {
  width: 100%;
  min-width: 0;
  height: 54px;
  display: grid;
  place-items: center;
  flex: 0 0 auto;
  padding: 3px;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  color: var(--muted);
  background: transparent;
  font: inherit;
  font-size: 9px;
  font-weight: 800;
  cursor: pointer;
}
.spell-class-strip button:hover { color: var(--text); background: var(--panel-soft); }
.spell-class-strip button.active { border-color: color-mix(in srgb, var(--count) 72%, var(--stroke)); color: var(--text); background: color-mix(in srgb, var(--count) 12%, var(--item)); box-shadow: none; }
.spell-class-strip img { width: 29px; height: 29px; object-fit: contain; }

.spell-view-tabs { display: inline-flex; align-self: start; gap: 5px; }
.spell-view-tabs button { height: 29px; display: inline-flex; align-items: center; gap: 5px; padding: 0 8px; border: 1px solid var(--stroke); border-radius: 7px; color: var(--muted); background: var(--button); font: inherit; font-size: 11px; font-weight: 850; cursor: pointer; }
.spell-view-tabs button:hover { color: var(--text); background: var(--item-hover); }.spell-view-tabs button.active { border-color: color-mix(in srgb, var(--accent) 68%, var(--stroke)); color: var(--text); background: color-mix(in srgb, var(--accent) 16%, var(--item)); }.spell-view-tabs .q-icon { font-size: 15px; }

.spell-simulator-workspace { min-height: 0; display: grid; grid-template-columns: minmax(210px, 270px) minmax(0, 1fr) minmax(230px, 292px); gap: var(--scroll-edge); }
.spell-catalog-workspace { min-height: 0; display: grid; grid-template-columns: minmax(210px, 270px) minmax(0, 1fr) minmax(230px, 292px); gap: 12px; }
.spell-list-panel, .spell-board, .spell-inspector { min-height: 0; overflow: hidden; }
.spell-catalog-panel { min-height: 0; display: grid; grid-template-rows: auto auto minmax(0, 1fr); overflow: hidden; padding: var(--scroll-edge); border-radius: var(--radius-lg); }
.spell-catalog-heading { display: flex; align-items: start; justify-content: space-between; gap: 14px; padding-bottom: 14px; }.spell-catalog-heading > div > span { color: var(--accent); font-size: 11px; font-weight: 850; }.spell-catalog-heading h2 { margin-top: 2px; }.spell-catalog-heading p { margin-top: 5px; color: var(--muted); font-size: 12px; font-weight: 700; line-height: 1.4; }.spell-count-badge { flex: 0 0 auto; padding: 5px 8px; border: 1px solid var(--stroke); border-radius: 7px; color: var(--muted); background: var(--panel-soft); font-size: 11px; font-weight: 850; }
.spell-catalog-columns { display: grid; grid-template-columns: minmax(120px, 1.5fr) 46px 72px 70px minmax(80px, 1fr); gap: 8px; padding: 9px 10px; border-top: 1px solid var(--stroke); border-bottom: 1px solid var(--stroke); color: var(--muted); font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: .04em; }.spell-catalog-columns span:not(:first-child) { text-align: center; }
.spell-catalog-empty { align-self: center; display: grid; justify-items: center; gap: 9px; max-width: 370px; margin: 0 auto; color: var(--muted); text-align: center; }.spell-catalog-empty .q-icon { color: var(--count); font-size: 34px; }.spell-catalog-empty h3 { color: var(--text); font-size: 14px; }.spell-catalog-empty p { font-size: 12px; font-weight: 700; line-height: 1.5; }
.spell-catalog-rows { min-height: 0; overflow-y: auto; }.spell-catalog-rows button { width: 100%; display: grid; grid-template-columns: minmax(120px, 1.5fr) 46px 72px 70px minmax(80px, 1fr); align-items: center; gap: 8px; padding: 10px; border: 0; border-bottom: 1px solid color-mix(in srgb, var(--stroke) 68%, transparent); color: var(--muted); background: transparent; text-align: left; font: inherit; font-size: 12px; font-weight: 750; cursor: pointer; }.spell-catalog-rows button:hover { color: var(--text); background: var(--item-hover); }.spell-catalog-rows button.active { color: var(--text); background: color-mix(in srgb, var(--accent) 12%, var(--item)); box-shadow: inset 3px 0 var(--accent); }.spell-catalog-rows strong { font-weight: 900; }.spell-catalog-rows span { text-align: center; }

.spell-list-panel { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; padding: var(--scroll-edge); }
.spell-search { height: 42px; display: grid; grid-template-columns: 20px minmax(0, 1fr); align-items: center; gap: 8px; padding: 0 11px; border: 1px solid var(--stroke); border-radius: var(--radius-sm); color: var(--muted); background: var(--search); }
.spell-search .q-icon { font-size: 19px; }
.spell-search input { min-width: 0; border: 0; outline: 0; color: var(--muted); background: transparent; font: inherit; font-size: 13px; font-weight: 700; }
.spell-list-empty { align-self: center; display: grid; justify-items: center; gap: 8px; padding: 22px; color: var(--muted); text-align: center; }
.spell-list-empty .q-icon { color: var(--danger); font-size: 28px; }
.spell-list-empty img { width: 56px; height: 56px; object-fit: contain; filter: saturate(.92); }
.spell-list-empty strong { color: var(--text); font-size: 15px; }
.spell-list-empty p, .spell-list-panel footer { font-size: 12px; font-weight: 650; line-height: 1.45; }
.spell-list-rows { min-height: 0; display: grid; align-content: start; gap: 5px; overflow-y: auto; padding: 10px 2px; }.spell-list-rows button { width: 100%; display: grid; gap: 2px; padding: 8px 9px; border: 1px solid transparent; border-radius: 7px; color: var(--muted); background: transparent; text-align: left; font: inherit; cursor: pointer; }.spell-list-rows button:hover { color: var(--text); background: var(--item-hover); }.spell-list-rows button.active { border-color: color-mix(in srgb, var(--accent) 60%, var(--stroke)); color: var(--text); background: color-mix(in srgb, var(--accent) 12%, var(--item)); }.spell-list-rows strong { font-size: 12px; font-weight: 850; }.spell-list-rows span { font-size: 10px; font-weight: 700; }
.spell-list-panel footer { padding-top: 12px; border-top: 1px solid var(--stroke); color: var(--muted); }

.spell-board { display: grid; grid-template-rows: auto minmax(0, 1fr) auto; padding: var(--scroll-edge); }
.spell-board-heading { display: flex; align-items: start; justify-content: space-between; gap: 12px; padding-bottom: 12px; }
.spell-board-heading p { margin-top: 4px; color: var(--muted); font-size: 12px; font-weight: 700; }
.spell-board-heading > span { padding: 4px 7px; border: 1px solid var(--stroke); border-radius: 7px; color: var(--muted); background: var(--panel-soft); font-size: 10px; font-weight: 850; }
.spell-grid { width: min(100%, calc(100vh - 226px)); align-self: center; justify-self: center; aspect-ratio: 1; display: grid; grid-template-columns: repeat(15, minmax(0, 1fr)); gap: 3px; padding: 8px; border: 1px solid color-mix(in srgb, var(--stroke) 78%, transparent); border-radius: var(--radius-md); background: color-mix(in srgb, var(--panel-soft) 72%, transparent); }
.spell-cell { min-width: 0; min-height: 0; display: grid; place-items: center; border: 1px solid color-mix(in srgb, var(--stroke) 80%, transparent); border-radius: 3px; color: var(--text); background: color-mix(in srgb, var(--panel-strong) 80%, transparent); font: 900 10px/1 var(--font); transition: transform .12s ease, border-color .12s ease; }
.spell-cell.invalid { visibility: hidden; }
.spell-cell.reachable { cursor: pointer; background: color-mix(in srgb, var(--accent) 18%, var(--item)); }
.spell-cell.reachable:hover { border-color: var(--accent); transform: scale(1.06); }
.spell-cell.affected { border-color: #f6a24b; background: color-mix(in srgb, #f6a24b 54%, var(--item)); }
.spell-cell.target { border-color: #f4df75; background: color-mix(in srgb, #f4df75 64%, var(--item)); }
.spell-cell.caster { border-color: var(--success); background: color-mix(in srgb, var(--success) 54%, var(--item)); }
.spell-board-legend { display: flex; flex-wrap: wrap; justify-content: center; gap: 7px 13px; padding-top: 12px; color: var(--muted); font-size: 11px; font-weight: 750; }
.spell-board-legend span { display: inline-flex; align-items: center; gap: 5px; }
.spell-board-legend i { width: 11px; height: 11px; border: 1px solid var(--stroke); border-radius: 3px; }
.spell-board-legend .caster { background: var(--success); }.spell-board-legend .reachable { background: var(--accent); }.spell-board-legend .target { background: #f4df75; }.spell-board-legend .affected { background: #f6a24b; }

.spell-inspector { display: grid; grid-template-rows: auto minmax(0, 1fr); padding: var(--scroll-edge); }
.spell-inspector-title { position: relative; display: grid; grid-template-columns: 44px minmax(0, 1fr); align-items: center; gap: var(--scroll-edge); padding: 0 82px var(--scroll-edge) 0; border-bottom: 1px solid var(--stroke); }
.spell-inspector-title img { width: 44px; height: 44px; object-fit: contain; }.spell-inspector-title span { color: var(--accent); font-size: 11px; font-weight: 850; }.spell-inspector-title h2 { margin-top: 0; line-height: 1.2; }
.spell-summon-grade-buttons { position: absolute; top: 0; right: 0; display: flex; gap: 5px; }.spell-summon-grade-buttons button { width: 24px; height: 24px; padding: 0; border: 1px solid var(--stroke-strong); border-radius: 6px; color: var(--muted); background: var(--panel-soft); font: 800 11px var(--font); cursor: pointer; }.spell-summon-grade-buttons button.active { border-color: var(--accent); color: #fff; background: color-mix(in srgb, var(--accent) 21%, var(--panel-soft)); }
.spell-inspector-pending { align-self: center; display: grid; justify-items: center; gap: 10px; padding: 20px; color: var(--muted); text-align: center; }.spell-inspector-pending .q-icon { color: var(--count); font-size: 31px; }.spell-inspector-pending p { font-size: 13px; font-weight: 700; line-height: 1.45; }
.spell-details { min-height: 0; overflow-y: auto; padding: var(--scroll-edge) 0; }.spell-details > p { color: var(--muted); font-size: 12px; font-weight: 650; line-height: 1.45; }.spell-level-select { display: grid; gap: 5px; margin-top: var(--scroll-edge); color: var(--muted); font-size: 11px; font-weight: 850; }.spell-level-select select { width: 100%; height: 32px; padding: 0 7px; border: 1px solid var(--stroke); border-radius: 7px; color: var(--text); background: var(--search); font: inherit; font-size: 11px; font-weight: 750; }.spell-details dl { display: grid; grid-template-columns: 1fr 1fr; gap: 5px; margin: var(--scroll-edge) 0; }.spell-details dl div { display: flex; align-items: center; justify-content: space-between; gap: 5px; padding: 6px 7px; border: 1px solid var(--stroke); border-radius: 6px; background: var(--panel-soft); }.spell-details dt { color: var(--muted); font-size: 10px; font-weight: 750; }.spell-details dd { margin: 0; color: var(--text); font-size: 11px; font-weight: 900; }.spell-effects { padding-top: var(--scroll-edge); border-top: 1px solid var(--stroke); }.spell-effects h3 { font-size: 12px; }.spell-effects > p { margin-top: 7px; color: var(--muted); font-size: 11px; font-weight: 700; }.spell-effects > div { display: flex; justify-content: space-between; gap: 8px; padding: 7px 0; border-bottom: 1px solid color-mix(in srgb, var(--stroke) 58%, transparent); color: var(--muted); font-size: 11px; font-weight: 700; }.spell-effects strong { color: var(--text); }
.spell-build-stats { padding-top: 12px; border-top: 1px solid var(--stroke); }.spell-build-stats header { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }.spell-build-stats h3 { font-size: 12px; font-weight: 900; }.spell-build-stats header span, .spell-build-stats > p { color: var(--muted); font-size: 11px; font-weight: 700; }.spell-build-stats > p { margin-top: 8px; }.spell-build-stat-list { display: grid; gap: 5px; margin-top: 9px; }.spell-build-stat-list div { display: flex; justify-content: space-between; gap: 8px; color: var(--muted); font-size: 12px; font-weight: 700; }.spell-build-stat-list strong { color: var(--text); font-variant-numeric: tabular-nums; }

/* Gallery revision: compact paired variants, four selected spells per desktop row. */
.spell-simulator { padding: var(--scroll-edge); gap: var(--scroll-edge); }.spell-simulator-header { min-height: 70px; grid-template-columns: 168px minmax(0, 1fr); grid-template-rows: auto auto; gap: 6px 12px; }.spell-simulator-header > h1 { display: none; }.spell-simulator-header > .spell-simulator-actions { grid-column: 1; grid-row: 1 / span 2; }.spell-class-strip { grid-column: 2; grid-row: 1; }.spell-view-tabs { grid-column: 1 / -1; grid-row: 2; justify-self: center; }.spell-catalog-workspace { grid-template-columns: 374px minmax(0, 1fr); gap: var(--scroll-edge); }.spell-list-panel { grid-template-rows: minmax(0, 1fr); padding: var(--scroll-edge); }.spell-variant-pairs { min-height: 0; display: grid; grid-auto-flow: column; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(11, minmax(0, 1fr)); gap: 7px; overflow: hidden; padding-right: 0; }.spell-variant-pairs::-webkit-scrollbar, .spell-gallery::-webkit-scrollbar, .spell-details::-webkit-scrollbar { width: var(--scrollbar-size); }.spell-variant-pairs::-webkit-scrollbar-track, .spell-gallery::-webkit-scrollbar-track, .spell-details::-webkit-scrollbar-track { background: transparent; }.spell-variant-pairs::-webkit-scrollbar-thumb, .spell-gallery::-webkit-scrollbar-thumb, .spell-details::-webkit-scrollbar-thumb { min-height: 48px; border: solid transparent; border-width: 0 var(--scrollbar-thumb-inset); border-radius: 999px; background: color-mix(in srgb, var(--text) 34%, transparent); background-clip: content-box; }.spell-variant-pair { display: grid; grid-template-columns: 1fr 1fr; min-height: 0; overflow: hidden; border: 1px solid var(--stroke); border-radius: 7px; background: var(--panel-soft); }.spell-variant-pair button { min-width: 0; display: grid; place-items: center; padding: 4px; border: 0; border-right: 1px solid var(--stroke); background: transparent; cursor: pointer; }.spell-variant-pair button:last-child { border-right: 0; }.spell-variant-pair button:hover { background: var(--item-hover); }.spell-variant-pair button.active { background: color-mix(in srgb, var(--accent) 22%, var(--item)); }.spell-variant-pair button.focus { box-shadow: inset 0 0 0 1px var(--accent); }.spell-variant-pair img { width: auto; height: min(86%, 84px); max-width: 90%; object-fit: contain; }.spell-catalog-panel { grid-template-rows: auto minmax(0, 1fr); padding: var(--scroll-edge); }.spell-catalog-heading { padding-bottom: 9px; }.spell-catalog-heading p, .spell-catalog-columns { display: none; }.spell-gallery { min-height: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); align-content: start; gap: 8px; overflow-y: auto; padding-right: var(--scroll-content-pad); scrollbar-color: color-mix(in srgb, var(--text) 34%, transparent) transparent; scrollbar-width: thin; }.spell-gallery-card { min-width: 0; min-height: 202px; display: grid; align-content: start; gap: 7px; padding: 9px; border: 1px solid var(--stroke); border-radius: 7px; color: var(--muted); background: color-mix(in srgb, var(--panel-strong) 90%, transparent); text-align: left; font: inherit; cursor: default; }.spell-gallery-card:hover { color: var(--text); background: var(--item-hover); }.spell-gallery-card.active { border-color: var(--accent); box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 65%, transparent); }.spell-gallery-card header { display: grid; grid-template-columns: 43px minmax(0, 1fr); align-items: center; gap: 8px; }.spell-gallery-card header img { width: 43px; height: 43px; object-fit: contain; }.spell-gallery-card header strong { display: block; overflow: hidden; color: var(--text); font-size: 13px; font-weight: 900; text-overflow: ellipsis; white-space: nowrap; }.spell-gallery-card header span, .spell-gallery-card > p { font-size: 10px; font-weight: 700; line-height: 1.32; }.spell-gallery-card > p { display: -webkit-box; overflow: hidden; margin: 0; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }.spell-gallery-effects { display: grid; gap: 3px; padding-top: 6px; border-top: 1px solid color-mix(in srgb, var(--stroke) 60%, transparent); }.spell-gallery-effects span { overflow: hidden; color: var(--text); font-size: 10px; font-weight: 750; text-overflow: ellipsis; white-space: nowrap; }.spell-damage-preview { display: grid; justify-items: center; gap: 3px; margin: 10px 0; padding: 9px 4px; border-top: 1px solid var(--stroke); border-bottom: 1px solid var(--stroke); }.spell-damage-preview span, .spell-damage-preview small { color: var(--muted); font-size: 10px; font-weight: 800; }.spell-damage-preview strong { color: var(--text); font-size: 18px; }.spell-damage-preview em { color: var(--muted); font-style: normal; }

.spell-variant-pairs { height: calc(100% - 44px); align-self: end; }
.spell-variant-pair { overflow: hidden; container-type: size; }
.spell-variant-pair img { width: min(80cqh, 80cqw); height: auto; max-width: none; }
.spell-variant-pair button.active { position: static; z-index: auto; background: color-mix(in srgb, var(--text) 13%, var(--panel-soft)); outline: 0; box-shadow: none; }
.spell-list-panel { position: relative; grid-template-rows: 30px minmax(0, 1fr); gap: 14px; }
.spell-variant-pairs { height: 100%; }
.spell-list-toolbar { display: flex; align-items: stretch; justify-content: space-between; gap: 6px; min-width: 0; }
.spell-list-toolbar .spell-damage-display-toggle { flex: 1; width: auto; min-width: 0; grid-template-columns: .8fr 1.2fr; padding: 2px; border-radius: 15px; }
.spell-list-toolbar .spell-damage-display-toggle button { min-height: 24px; padding: 0 2px; border-radius: 11px; font-size: 10px; }
.spell-filter-mode-toggle { flex: 1; width: auto; min-width: 0; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2px; padding: 2px; border: 1px solid var(--stroke); border-radius: 15px; background: var(--panel-soft); }
.spell-filter-mode-toggle button { min-width: 0; min-height: 24px; display: grid; place-items: center; padding: 0; border: 0; border-radius: 11px; color: var(--muted); background: transparent; cursor: pointer; }
.spell-filter-mode-toggle button:hover { color: var(--text); background: var(--item-hover); }
.spell-filter-mode-toggle button.active { color: white; background: linear-gradient(180deg, color-mix(in srgb, var(--accent) 90%, white 8%), var(--accent)); }
.spell-filter-mode-toggle .q-icon { font-size: 16px; }
.spell-filter-panel { position: absolute; z-index: 20; top: 52px; left: 0; width: 100%; box-sizing: border-box; padding: 10px; border-radius: var(--radius-lg); box-shadow: var(--shadow); }
.spell-filter-options { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
.spell-filter-options button { position: relative; min-width: 0; min-height: 28px; display: grid; align-items: center; padding: 0 7px; border: 1px solid var(--stroke); border-radius: 6px; color: var(--muted); background: var(--panel-soft); font: 750 10px var(--font); cursor: pointer; }
.spell-filter-options button:hover { color: var(--text); background: var(--item-hover); }
.spell-filter-options button.active { border-color: color-mix(in srgb, var(--accent) 70%, var(--stroke)); color: var(--text); background: color-mix(in srgb, var(--accent) 22%, var(--item)); }
.spell-filter-options button > span { width: 100%; text-align: center; }
.spell-filter-options img, .spell-filter-options .q-icon { position: absolute; left: 7px; width: 15px; height: 15px; object-fit: contain; font-size: 15px; }
.spell-filter-icon-placement { color: #66c8ef; }
.spell-filter-icon-withdrawal { color: #ff6874; }

/* Spell cards deliberately stop before effects: this is the Dofus-style information block. */
.spell-catalog-panel { grid-template-rows: minmax(0, 1fr); }
.spell-gallery-card { min-height: 0; gap: 8px; padding: 10px; cursor: pointer; }
.spell-gallery-card header { position: relative; grid-template-columns: 48px minmax(0, 1fr); grid-template-rows: none; padding-right: 0; }
.spell-gallery-card header img { width: 48px; height: 48px; }
.spell-gallery-card header > div:not(.spell-card-levels) { grid-column: auto; grid-row: auto; min-width: 0; }
.spell-gallery-card header strong { font-size: 14px; }
.spell-card-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; margin-top: 2px; }
.spell-card-name { display: flex; align-items: center; gap: 5px; min-width: 0; }
.spell-gallery-card header span { display: block; font-size: 11px; }
.spell-description-help { position: relative; z-index: 2; display: inline-grid; flex: 0 0 auto; place-items: center; color: var(--muted); font-size: 15px; cursor: help; }
.spell-description-help:hover { color: var(--text); }
.spell-card-levels { display: flex; flex-wrap: wrap; gap: 4px; }
.spell-card-levels button { width: 23px; height: 23px; padding: 0; border: 1px solid var(--stroke); border-radius: 5px; color: var(--muted); background: var(--panel-soft); font: 850 10px/1 var(--font); cursor: pointer; }
.spell-card-levels button:hover { color: var(--text); background: var(--item-hover); }
.spell-card-levels button.active { border-color: color-mix(in srgb, var(--accent) 72%, var(--stroke)); color: var(--text); background: color-mix(in srgb, var(--accent) 18%, var(--item)); }
.spell-card-info { display: grid; gap: 3px; }
.spell-card-info > div { display: flex; align-items: baseline; gap: 4px; min-width: 0; }
.spell-card-info span { color: var(--muted); font-size: 11px; font-weight: 750; line-height: 1.28; }
.spell-card-info strong { color: var(--text); font-size: 11px; font-weight: 900; line-height: 1.28; }
.spell-gallery-effects { display: grid; gap: 4px; padding-top: 8px; border-top: 1px solid color-mix(in srgb, var(--stroke) 72%, transparent); }
.spell-gallery-effects > div { display: grid; grid-template-columns: 14px minmax(0, 1fr); align-items: start; gap: 4px; padding: 0; border: 0; }
.spell-gallery-effects .q-icon { color: #f2c94c; font-size: 14px; }
.spell-gallery-effects .spell-damage-icon { width: 14px; height: 14px; object-fit: contain; }
.spell-gallery-effects .spell-damage-icon--low-artwork,
.spell-summon-spell-line img.spell-damage-icon--low-artwork { transform: translateY(-2px); }
.spell-gallery-effects .spell-damage-icon--slightly-low-artwork,
.spell-summon-spell-line img.spell-damage-icon--slightly-low-artwork { transform: translateY(-1px); }
.spell-gallery-effects span { min-width: 0; overflow: visible; color: var(--text); font-size: 11px; font-weight: 800; line-height: 1.3; overflow-wrap: anywhere; text-overflow: clip; white-space: normal; }
.spell-gallery-damage-lines .spell-damage-line { display: inline; }
.spell-gallery-damage-lines .spell-damage-state-title { margin-top: 3px; color: var(--muted); font-size: 9px; font-weight: 900; letter-spacing: .08em; }
.spell-summon-damage-state-title { display: block; margin-top: 3px; color: var(--muted); font-size: 9px; font-weight: 900; letter-spacing: .08em; }
.spell-gallery-damage-lines > small + .spell-damage-state-title { margin-top: 0; }
.spell-gallery-damage-lines .spell-damage-line-label,
.spell-gallery-modifier-lines .spell-detail-label,
.spell-gallery-modifier-lines .spell-buff-line em,
.spell-summon-spell-line .spell-detail-label { display: inline; color: var(--muted); font-size: 10px; font-style: italic; font-weight: 700; line-height: 1.3; white-space: nowrap; }
.spell-gallery-damage-lines .spell-damage-line-label { margin-left: 4px; }
.spell-gallery-damage-lines .spell-damage-line-label > span,
.spell-gallery-modifier-lines .spell-detail-label > span,
.spell-gallery-modifier-lines .spell-buff-line em > span,
.spell-summon-spell-line .spell-detail-label > span { color: inherit; font-size: inherit; font-style: inherit; font-weight: inherit; line-height: inherit; }
.spell-detail-parenthesis { flex: 0 0 auto; margin: 0; }
.spell-detail-text { min-width: 0; }
.spell-detail-text + .spell-turn-detail { margin-left: 3px; }
.spell-damage-context-icon { width: 10px !important; height: 10px !important; object-fit: contain; vertical-align: -1px; }
.spell-turn-detail { display: inline; margin-left: 0; line-height: inherit; white-space: nowrap; }
.spell-context-detail { display: inline-flex; align-items: center; gap: 2px; }
.spell-turn-detail img { display: inline-block; width: 10px; height: 10px; margin-right: 2px; object-fit: contain; vertical-align: -1px; }
.spell-inline-value-icon { display: inline-block; width: 11px; height: 11px; margin: 0 3px; object-fit: contain; vertical-align: -2px; }
.spell-inline-value-suffix { margin-left: 1px; }
.spell-gallery-damage-lines strong { color: var(--text); font-size: 11px; font-weight: 850; line-height: 1.3; }
.spell-gallery-damage-lines .spell-damage-row--withdrawal strong { color: var(--danger, #ff4d5f); }
.spell-gallery-modifier-lines { gap: 4px; }
.spell-gallery-modifier-lines > small { color: var(--muted); font-size: 10px; font-weight: 900; letter-spacing: .08em; }
.spell-gallery-modifier-lines .spell-gallery-buff-row .q-icon { color: #77d18c; }
.spell-gallery-modifier-lines .spell-buff-line { display: block; }
.spell-gallery-modifier-lines .spell-buff-line strong { color: #86db97; }
.spell-gallery-modifier-lines .spell-buff-line em { margin-left: 4px; color: var(--muted); font-size: 10px; font-style: italic; font-weight: 700; }
.spell-gallery-movement-lines, .spell-gallery-summon-lines { gap: 4px; }
.spell-gallery-movement-lines > small, .spell-gallery-summon-lines > small { color: var(--muted); font-size: 10px; font-weight: 900; letter-spacing: .08em; }
.spell-gallery-movement-lines .q-icon { color: var(--text); }
.spell-gallery-movement-lines .spell-movement-icon { width: 14px; height: 14px; object-fit: contain; }
.spell-movement-line strong { color: var(--text); }
.spell-movement-line em { margin-left: 4px; color: var(--muted); font-size: 10px; font-style: italic; font-weight: 700; }
.spell-gallery-summon-lines > .spell-summon-button { display: grid; grid-template-columns: 14px minmax(0, 1fr); align-items: start; gap: 4px; width: 100%; padding: 0; border: 0; color: var(--text); background: transparent; text-align: left; font: inherit; cursor: pointer; }
.spell-gallery-summon-lines .spell-summon-button > img { width: 14px; height: 14px; object-fit: contain; }
.spell-summon-button span { color: #e0a655; }.spell-summon-button strong { color: inherit; text-decoration: underline; text-underline-offset: 2px; }
.spell-summon-button:hover span { color: #f1bf76; }
.spell-summon-details > p { margin: 0; }
.spell-summon-details h3 { margin: 0 0 var(--scroll-edge); color: var(--muted); font-size: 11px; font-weight: 900; letter-spacing: .06em; line-height: 1.2; text-align: center; text-transform: uppercase; }
.spell-summon-overview { position: relative; min-height: 150px; margin-top: 0; border: 1px solid var(--stroke); border-radius: var(--radius-sm); background: var(--panel-soft); }
.spell-summon-health { position: absolute; top: 4px; left: 50%; transform: translateX(-50%); min-width: 0; }
.spell-summon-heart { position: relative; width: 106px; aspect-ratio: 1; isolation: isolate; }
.spell-summon-heart img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; pointer-events: none; }
.spell-summon-heart-glint { z-index: 1; }
.spell-summon-heart strong { position: absolute; z-index: 2; inset: 0; display: grid; place-items: center; color: #fff; font-size: 17px; font-weight: 900; line-height: 1; letter-spacing: -.03em; text-shadow: 0 2px 3px rgba(0, 0, 0, .75); }
.spell-summon-resources { position: absolute; inset: 0; }
.spell-summon-resource { position: absolute; display: grid; place-items: center; width: 50px; aspect-ratio: 1; }
.spell-summon-resource:nth-child(1) { bottom: 14px; left: 15px; }
.spell-summon-resource:nth-child(2) { right: 15px; bottom: 14px; }
.spell-summon-resource:nth-child(3) { bottom: 0; left: 50%; transform: translateX(-50%); }
.spell-summon-resource img { width: 100%; height: 100%; object-fit: contain; }
.spell-summon-resource strong { position: absolute; inset: 0; display: grid; place-items: center; color: #fff; font-size: 13px; font-weight: 900; line-height: 1; text-shadow: 0 2px 3px rgba(0, 0, 0, .8); }
.spell-summon-utility-stats { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 6px; margin-top: 8px; }
.spell-summon-utility-stats div, .spell-summon-resistance-grid div { display: flex; align-items: center; justify-content: center; gap: 4px; min-width: 0; }
.spell-summon-utility-stats img, .spell-summon-utility-stats .q-icon, .spell-summon-resistance-grid img, .spell-summon-resistance-grid .q-icon { width: 16px; height: 16px; color: #d9ba74; font-size: 16px; object-fit: contain; }
.spell-summon-utility-stats strong, .spell-summon-resistance-grid strong { color: var(--text); font-size: 11px; font-weight: 900; }
.spell-summon-resistance-grid { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); row-gap: 6px; margin-top: 8px; }
.spell-summon-resistance-grid div { display: grid; grid-template-columns: 16px 30px; justify-content: center; gap: 4px; }
.spell-summon-resistance-grid strong { min-width: 30px; text-align: left; }
.spell-summon-spells { display: grid; gap: 8px; margin-top: var(--scroll-edge); padding-top: var(--scroll-edge); border-top: 1px solid var(--stroke); }.spell-summon-spells h3 { margin: 0 0 6px; }.spell-summon-spell { display: grid; grid-template-columns: 36px minmax(0, 1fr); gap: 8px; padding: 8px; border: 1px solid var(--stroke); border-radius: var(--radius-sm); background: var(--panel-soft); }.spell-summon-spell > img { width: 36px; height: 36px; object-fit: contain; }.spell-summon-spell-content { min-width: 0; }.spell-summon-spell h4 { display: flex; align-items: center; gap: 4px; margin: 0; color: var(--text); font-size: 12px; line-height: 1.2; }.spell-summon-spell h4 .spell-description-help { font-size: 13px; }.spell-summon-spell p { margin: 3px 0 6px; color: var(--muted); font-size: 10px; font-weight: 750; line-height: 1.25; }.spell-summon-spell-line { display: flex; align-items: center; gap: 4px; min-width: 0; color: var(--text); font-size: 10px; font-weight: 850; line-height: 1.35; }.spell-summon-spell-line img, .spell-summon-spell-line .q-icon { width: 14px; height: 14px; flex: 0 0 auto; object-fit: contain; }.spell-summon-spell-line .q-icon { color: #7ab9ff; font-size: 14px; }.spell-summon-spell-line em { color: var(--muted); font-size: 9px; font-style: italic; font-weight: 700; }
.spell-inspector-title .spell-inspector-level { display: block; margin-top: 3px; color: var(--muted); font-size: 11px; font-weight: 750; }
.spell-summon-spell { grid-template-columns: minmax(0, 1fr); gap: 6px; }
.spell-summon-spell-heading { display: grid; grid-template-columns: 36px minmax(0, 1fr); align-items: center; gap: 8px; }
.spell-summon-spell-heading > img { width: 36px; height: 36px; object-fit: contain; }
.spell-summon-spell-content { min-width: 0; }
.spell-summon-spell-info, .spell-summon-spell-effects { margin-top: 0; }
.spell-summon-spells { display: grid; gap: 8px; margin-top: var(--scroll-edge); padding-top: var(--scroll-edge); border-top: 1px solid var(--stroke); }.spell-summon-spells h3 { margin: 0 0 6px; }.spell-summon-spell { display: grid; grid-template-columns: 36px minmax(0, 1fr); align-items: start; gap: 8px; padding: 8px; border: 1px solid var(--stroke); border-radius: var(--radius-sm); background: var(--panel-soft); }.spell-summon-spell > img { width: 36px; height: 36px; object-fit: contain; }.spell-summon-spell-content { display: grid; align-content: start; min-width: 0; }.spell-summon-spell h4 { display: flex; align-items: center; gap: 4px; margin: 0; color: var(--text); font-size: 12px; line-height: 1.2; }.spell-summon-spell h4 .spell-description-help { font-size: 13px; }.spell-summon-spell-level { margin-top: 2px; color: var(--muted); font-size: 10px; font-weight: 750; line-height: 1.25; }.spell-summon-spell-info { display: grid; gap: 2px; margin-top: 6px; }.spell-summon-spell-info > div { display: flex; align-items: baseline; gap: 4px; }.spell-summon-spell-info span { color: var(--muted); font-size: 10px; font-weight: 750; line-height: 1.25; }.spell-summon-spell-info strong { color: var(--text); font-size: 10px; font-weight: 850; line-height: 1.25; }.spell-summon-spell-effects { display: grid; gap: 3px; margin-top: 6px; padding-top: 6px; border-top: 1px solid color-mix(in srgb, var(--stroke) 72%, transparent); }.spell-summon-spell-line { display: flex; align-items: center; gap: 4px; min-width: 0; color: var(--text); font-size: 10px; font-weight: 850; line-height: 1.35; }.spell-summon-spell-line img, .spell-summon-spell-line .q-icon { width: 14px; height: 14px; flex: 0 0 auto; object-fit: contain; }.spell-summon-spell-line .q-icon { color: #7ab9ff; font-size: 14px; }.spell-summon-spell-line em { color: var(--muted); font-size: 9px; font-style: italic; font-weight: 700; }

.spell-summon-spell { grid-template-columns: minmax(0, 1fr); gap: 6px; }
.spell-summon-spell-heading { display: grid; grid-template-columns: 36px minmax(0, 1fr); align-items: center; gap: 8px; }
.spell-summon-spell-heading > img { width: 36px; height: 36px; object-fit: contain; }
.spell-summon-spell-content { min-width: 0; }
.spell-summon-spell-info, .spell-summon-spell-effects { margin-top: 0; }
.spell-summon-spell-line .spell-turn-detail img { width: 9px; height: 9px; margin-right: 2px; vertical-align: -1px; }

.spell-gallery { grid-auto-rows: max-content; margin: var(--scroll-list-edge) 0 var(--scroll-bottom-offset); padding: var(--scrollbar-visual-offset) var(--scroll-edge); overflow-x: hidden; }
.spell-gallery.has-scroll { margin-right: var(--scroll-right-offset); padding-right: var(--scroll-content-pad); }
.spell-gallery-card { min-height: 202px; height: auto; }
.spell-catalog-panel { padding: 0; }
.spell-description-help { position: static; z-index: auto; }
.spell-description-tooltip { z-index: 11000; white-space: pre-line; }

@media (max-width: 980px) {
  .spell-simulator { padding: 12px; }.spell-simulator-header { grid-template-columns: auto minmax(0, 1fr); }.spell-simulator-header h1 { display: none; }.spell-simulator-header > .spell-simulator-back { grid-row: 1; }.spell-class-strip { grid-column: 2; grid-row: 1; display: flex; justify-content: start; gap: 5px; overflow-x: auto; scrollbar-width: thin; }.spell-class-strip button { width: 50px; min-width: 50px; }.spell-view-tabs { grid-column: 1 / -1; grid-row: 2; }.spell-simulator-workspace, .spell-catalog-workspace { grid-template-columns: 210px minmax(0, 1fr); }.spell-inspector { display: none; }.spell-grid { width: min(100%, calc(100vh - 210px)); }
}
@media (max-width: 700px) {
  .spell-simulator-workspace, .spell-catalog-workspace { grid-template-columns: minmax(0, 1fr); }.spell-list-panel { display: none; }.spell-simulator-header { grid-template-columns: minmax(0, 1fr); gap: 8px; }.spell-simulator-back { justify-self: start; }.spell-class-strip { grid-column: 1; grid-row: 2; max-width: 100%; }.spell-view-tabs { grid-row: 3; }.spell-grid { width: min(100%, calc(100vh - 260px)); }.spell-board-legend { font-size: 10px; }.spell-catalog-columns, .spell-catalog-rows button { grid-template-columns: minmax(90px, 1fr) 38px 58px 50px minmax(70px, .8fr); gap: 4px; padding-inline: 5px; }
}
.spell-summon-spell-line--bonus,
.spell-summon-spell-line--bonus span,
.spell-summon-spell-line--bonus .q-icon { color: var(--success); }
.spell-summon-spell-line--malus,
.spell-summon-spell-line--malus span,
.spell-summon-spell-line--malus .q-icon { color: var(--danger, #ff4d5f); }

/* Same structure as selection-list: the panel itself owns no padding; the
   scroll area owns the 14px edges and only swaps the right edge for the rail
   when it genuinely overflows. */
.spell-inspector { padding: 0; }
.spell-inspector-title { padding: var(--scroll-edge) calc(82px + var(--scroll-edge)) var(--scroll-edge) var(--scroll-edge); }
.spell-summon-grade-buttons { top: var(--scroll-edge); right: var(--scroll-edge); }
.spell-details {
  margin: var(--scroll-list-edge) var(--scroll-edge) var(--scroll-bottom-offset);
  padding: var(--scrollbar-visual-offset) 0;
  overflow-x: hidden;
  scrollbar-color: color-mix(in srgb, var(--text) 34%, transparent) transparent;
  scrollbar-width: thin;
}
.spell-details.has-scroll { margin-right: var(--scroll-right-offset); padding-right: var(--scroll-content-pad); }
.spell-summon-spell-section { display: grid; gap: 3px; }
.spell-summon-spell-section + .spell-summon-spell-section { margin-top: 6px; padding-top: 6px; border-top: 1px solid color-mix(in srgb, var(--stroke) 72%, transparent); }
.spell-summon-spell-section > small, .spell-gallery-damage-lines > small { color: var(--muted); font-size: 10px; font-weight: 900; letter-spacing: .08em; }
.spell-summon-spell-section > .spell-summon-button { display: grid; grid-template-columns: 14px minmax(0, 1fr); align-items: start; gap: 4px; width: 100%; padding: 0; border: 0; color: var(--text); background: transparent; text-align: left; font: 850 10px/1.35 var(--font); cursor: pointer; }
.spell-summon-spell-section > .spell-summon-button > img { width: 14px; height: 14px; object-fit: contain; }
.spell-summon-spell-line .spell-inline-value-icon { width: 9px; height: 9px; margin: 0 2px; vertical-align: -1px; }

/* Invocation details are deliberately a focused modal, not a permanent third
   column: the catalogue keeps its room while the entity remains inspectable. */
.spell-summon-dialog { position: fixed; z-index: 10020; inset: 0; display: grid; place-items: center; padding: 24px; background: rgba(0, 0, 0, .30); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); }
.spell-summon-dialog-card.spell-inspector { --summon-stats-width: 300px; --summon-spell-card-width: 246px; width: min(calc(var(--summon-dialog-content-width) + 28px), calc(100vw - 48px)); max-height: calc(100vh - 48px); min-height: 0; display: grid; grid-template-rows: auto minmax(0, 1fr); overflow: hidden; border-radius: var(--radius-lg); box-shadow: var(--shadow); }
.spell-summon-dialog-card h2 { margin: 0; color: var(--text); font: 900 16px/1.2 var(--font); }
.spell-summon-stat-panel { width: min(var(--summon-stats-width), 100%); margin-inline: auto; }
.spell-summon-stat-panel .spell-summon-overview { min-height: 132px; }
.spell-summon-stat-panel .spell-summon-heart { width: 92px; }
.spell-summon-stat-panel .spell-summon-resource:nth-child(1) { bottom: 8px; left: calc(50% - 112px); }
.spell-summon-stat-panel .spell-summon-resource:nth-child(2) { bottom: 8px; right: calc(50% - 112px); }
.spell-summon-stat-panel .spell-summon-resource:nth-child(3) { bottom: -1px; }
.spell-summon-utility-stats { width: 260px; margin-inline: auto; }
.spell-summon-resistance-grid { width: 300px; margin-inline: auto; }
.spell-summon-details > .spell-summon-spell-section { display: grid; margin-top: var(--scroll-edge); padding-top: var(--scroll-edge); border-top: 1px solid var(--stroke); }
.spell-summon-details > .spell-summon-spell-section > h3 { margin: 0 0 6px; }
.spell-summon-spells { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); grid-template-rows: auto; grid-auto-rows: 1fr; align-items: stretch; margin-top: 0; padding-top: 0; border-top: 0; }
.spell-summon-spell { align-self: stretch; align-content: start; height: auto; min-height: 0; }

@media (max-width: 700px) {
  .spell-summon-dialog { padding: 12px; }
  .spell-summon-dialog-card.spell-inspector { width: min(100%, calc(100vw - 24px)); max-height: calc(100vh - 24px); }
  .spell-summon-spells { grid-template-columns: minmax(0, 1fr); grid-auto-rows: auto; }
}
/* Applied-buff library: the three panels share the canonical 14px rhythm. */
.spell-catalog-workspace { grid-template-columns: var(--spell-list-panel-width, 374px) minmax(0, 1fr) minmax(250px, 286px); gap: var(--scroll-edge); }
.spell-variant-pairs::-webkit-scrollbar, .spell-gallery::-webkit-scrollbar, .spell-details::-webkit-scrollbar, .spell-buff-list::-webkit-scrollbar { width: var(--scrollbar-size); }
.spell-variant-pairs::-webkit-scrollbar-track, .spell-gallery::-webkit-scrollbar-track, .spell-details::-webkit-scrollbar-track, .spell-buff-list::-webkit-scrollbar-track { background: transparent; }
.spell-variant-pairs::-webkit-scrollbar-thumb, .spell-gallery::-webkit-scrollbar-thumb, .spell-details::-webkit-scrollbar-thumb, .spell-buff-list::-webkit-scrollbar-thumb { min-height: 48px; border: solid transparent; border-width: 0 var(--scrollbar-thumb-inset); border-radius: 999px; background: color-mix(in srgb, var(--text) 34%, transparent); background-clip: content-box; }
.spell-buff-panel { min-height: 0; display: grid; grid-template-rows: auto minmax(0, 1fr); overflow: hidden; padding: 0; border-radius: var(--radius-lg); }
.spell-buff-search-row { display: grid; grid-template-columns: minmax(0, 1fr); align-items: center; margin: var(--scroll-edge) var(--scroll-edge) 0; }.spell-buff-search-row.has-clear { grid-template-columns: minmax(0, 1fr) auto; gap: 6px; }
.spell-buff-search { height: 34px; display: grid; grid-template-columns: 16px minmax(0, 1fr); align-items: center; gap: 6px; min-width: 0; padding: 0 9px; border: 1px solid var(--stroke); border-radius: 7px; color: var(--muted); background: var(--search); }
.spell-buff-search .q-icon { font-size: 16px; }.spell-buff-search input { min-width: 0; border: 0; outline: 0; color: var(--text); background: transparent; font: 750 11px var(--font); }.spell-buff-search input::placeholder { color: var(--muted); }
.spell-buff-clear { width: 34px; height: 34px; display: grid; place-items: center; padding: 0; border: 1px solid var(--stroke); border-radius: 7px; color: var(--muted); background: var(--panel-soft); cursor: pointer; }.spell-buff-clear:hover { color: var(--danger); border-color: color-mix(in srgb, var(--danger) 58%, var(--stroke)); background: color-mix(in srgb, var(--danger) 12%, var(--panel-soft)); }.spell-buff-clear .q-icon { font-size: 17px; }
.spell-buff-list { min-height: 0; display: grid; grid-auto-rows: max-content; align-content: start; gap: 8px; margin: var(--scroll-list-edge) 0 var(--scroll-bottom-offset); padding: var(--scrollbar-visual-offset) var(--scroll-edge); overflow-x: hidden; overflow-y: auto; scrollbar-color: color-mix(in srgb, var(--text) 34%, transparent) transparent; scrollbar-width: thin; }.spell-buff-list.has-scroll { margin-right: var(--scroll-right-offset); padding-right: var(--scroll-content-pad); }
.spell-buff-class-group { min-width: 0; display: grid; gap: 5px; padding: 7px; border: 1px solid var(--stroke); border-radius: 7px; background: color-mix(in srgb, var(--panel-strong) 90%, transparent); }
.spell-buff-class-heading { display: flex; align-items: center; justify-content: center; height: 22px; padding-bottom: 5px; border-bottom: 1px solid var(--stroke); }.spell-buff-class-heading img { width: 22px; height: 22px; object-fit: contain; }.spell-buff-class-heading .q-icon { color: var(--muted); font-size: 19px; }
.spell-buff-entry-copy { min-width: 0; display: grid; gap: 1px; }.spell-buff-entry-copy strong { overflow: hidden; color: var(--text); font-size: 11px; font-weight: 900; text-overflow: ellipsis; white-space: nowrap; }.spell-buff-entry-copy small { overflow: hidden; color: var(--muted); font-size: 9px; font-style: normal; font-weight: 700; line-height: 1.25; text-overflow: ellipsis; white-space: nowrap; }.spell-buff-empty { margin: auto 0; color: var(--muted); font-size: 11px; font-weight: 700; line-height: 1.4; text-align: center; }
.spell-buff-class-group > article { min-width: 0; min-height: 43px; display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: stretch; border: 1px solid transparent; border-radius: 7px; color: var(--muted); background: transparent; }
.spell-buff-class-group > article:hover { color: var(--text); background: var(--item-hover); }.spell-buff-class-group > article.active { border-color: color-mix(in srgb, var(--success) 54%, var(--stroke)); background: color-mix(in srgb, var(--success) 8%, var(--item)); }.spell-buff-class-group > article.at-max { border-color: color-mix(in srgb, var(--success) 78%, var(--stroke)); background: color-mix(in srgb, var(--success) 19%, var(--item)); }
.spell-buff-entry-main { min-width: 0; display: grid; grid-template-columns: 16px minmax(0, 1fr); align-items: center; gap: 7px; padding: 7px 4px 7px 8px; color: inherit; }.spell-buff-entry-main > img, .spell-buff-entry-main > .q-icon { width: 16px; height: 16px; color: var(--success); font-size: 16px; object-fit: contain; }.spell-buff-class-group > article.active .spell-buff-entry-copy strong { color: var(--success); }
.spell-buff-stack-controls { display: grid; grid-template-columns: 36px auto; align-items: center; gap: 4px; padding-right: 7px; }.spell-buff-stack-controls input { width: 36px; height: 24px; padding: 0 3px; border: 1px solid var(--stroke); border-radius: 6px; outline: 0; color: var(--text); background: color-mix(in srgb, var(--panel-soft) 92%, transparent); font: 850 10px var(--font); text-align: center; appearance: textfield; }.spell-buff-stack-controls input::-webkit-outer-spin-button, .spell-buff-stack-controls input::-webkit-inner-spin-button { margin: 0; appearance: none; }.spell-buff-stack-controls input:focus { border-color: color-mix(in srgb, var(--text) 46%, var(--stroke)); }.spell-buff-stack-controls span { color: var(--muted); font-size: 10px; font-weight: 850; white-space: nowrap; }.spell-buff-class-group > article.active .spell-buff-stack-controls span { color: var(--text); }
@media (max-width: 1180px) { .spell-catalog-workspace { grid-template-columns: 280px minmax(0, 1fr); }.spell-buff-panel { display: none; } }
/* One physical selection edge: the colored border already carries this state. */
.spell-gallery-card.active { box-shadow: none; }
.spell-variant-pair button.focus { box-shadow: none; outline: 1px solid var(--accent); outline-offset: -1px; }

</style>
