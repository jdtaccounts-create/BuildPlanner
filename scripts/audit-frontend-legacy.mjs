/**
 * Génère le snapshot non canonique de dette frontend à partir du validateur.
 * Ce script ne touche ni au runtime BuildPlanner ni aux sources de rendu.
 * Usage : node scripts/audit-frontend-legacy.mjs --write
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const root = process.cwd()
const validator = join(root, 'scripts', 'validate-design-system.mjs')
const outputPath = join(root, 'research', 'frontend-audit', 'frontend-legacy-inventory.json')
const write = process.argv.includes('--write')

const validation = JSON.parse(execFileSync(process.execPath, [validator, '--json'], { encoding: 'utf8' }))
const sourceCache = new Map()

function source(path) {
  if (!sourceCache.has(path)) sourceCache.set(path, readFileSync(join(root, path), 'utf8').split(/\r?\n/))
  return sourceCache.get(path)
}

function selectorAt(path, lineNumber) {
  const lines = source(path)
  let selector = ''
  for (let index = 0; index < Math.min(lineNumber, lines.length); index += 1) {
    const line = lines[index]
    if (line.includes('{')) selector = line.slice(0, line.indexOf('{')).trim()
    if (line.includes('}')) selector = ''
  }
  return selector || '(template, inline style, or dynamic marker)'
}

function propertyAt(path, lineNumber, rule) {
  const line = source(path)[lineNumber - 1] ?? ''
  const byRule = {
    'non-canonical-radius': /border-radius\s*:/,
    'local-material-background': /background(?:-[\w-]+)?\s*:/,
    'local-material-border': /border(?:-color|-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?(?:-(?:color|style|width))?|-(?:inline|block)-(?:start|end)(?:-(?:color|style|width))?)?\s*:/,
    'local-material-shadow': /box-shadow\s*:/,
    'local-material-blur': /(?:backdrop-filter|filter)\s*:/,
    'physical-constant-outside-token': /--[\w-]+\s*:/,
    'direct-material-attribute': /data-(?:liquid|frost)-[\w-]+/,
  }
  const match = line.match(byRule[rule] ?? /$^/)
  return match ? match[0].replace(/\s*:\s*$/, '') : 'non déterminé (déclaration condensée ou template)'
}

function category(rule) {
  return {
    'non-canonical-radius': 'radius',
    'local-material-background': 'background',
    'local-material-border': 'border',
    'local-material-shadow': 'shadow/glow',
    'local-material-outline': 'outline',
    'local-material-blur': 'Liquid / blur',
    'physical-constant-outside-token': 'matériau / constante physique',
    'direct-material-attribute': 'Liquid / marker direct',
    'DYNAMIC_STYLE_UNRESOLVED': 'style Vue dynamique non résolu',
    'covered-contract-local-override': 'override local d’occurrence COVERED',
  }[rule] ?? 'autre'
}

function zone(path, line) {
  if (path === 'src/adapters/liquid/BuildPlannerLiquidAdapter.ts') return 'Façade Liquid legacy / compatibilité renderer'
  if (path === 'src/components/SpellSimulator.vue') return 'Simulateur de sorts (famille autonome non contractualisée)'
  if (path === 'src/components/SpellZoneLab.vue') return 'Laboratoire SpellZone (POC autonome)'
  if (path !== 'src/App.vue' && path !== 'src/style.css') return 'Frontend non classé'
  if (line < 300) return 'Fondations historiques BuildPlanner / Liquid'
  if (line < 950) return 'Recherche principale et filtres d’équipement'
  if (line < 1800) return 'Choix, cartes et détail d’item'
  if (line < 2700) return 'Dialogues d’équipement / panoplie'
  if (line < 3800) return 'Bibliothèque, cartes sauvegardées et menus'
  if (line < 5000) return 'Simulateur / zones intégrées et compositions secondaires'
  if (path === 'src/App.vue' && line >= 5000 && line < 5700) return 'En-tête personnage, caractéristiques, recherche principale et Exos'
  if (path === 'src/App.vue' && line >= 5700 && line < 6000) return 'Niveau, genre, panoplies, slots et personnage'
  if (path === 'src/App.vue' && line >= 6000 && line < 6500) return 'Bibliothèque, cartes sauvegardées et dialogues'
  if (path === 'src/App.vue') return 'Overlays et tooltip global'
  return 'Style legacy BuildPlanner'
}

function mapping(path, line) {
  const currentZone = zone(path, line)
  if (currentZone.includes('Façade Liquid')) return { status: 'LEGACY / COMPATIBILITY', parent: 'Liquid générique extrait ; façade BuildPlanner conservée', neighbor: 'liquid-panel / liquid-overlay', reason: 'Migration déclarative explicitement différée.', da: false, risk: 'M' }
  if (currentZone.includes('Recherche principale')) return { status: 'PARTIELLEMENT COVERED', parent: 'DcField search couvre le champ ; les accessoires et filtres restent legacy', neighbor: 'frost-field', reason: 'Panneau, mini-filtres, résultat et scroll ne correspondent pas exactement au champ.', da: true, risk: 'L' }
  if (currentZone.includes('Niveau, genre')) return { status: 'LEGACY / EXPERIMENTAL', parent: 'Valeur Niveau number-dense couverte ; coque composite et genre hors contrat', neighbor: 'frost-field / frost-colored', reason: 'Composition asymétrique Niveau et support coloré émetteur Homme/Femme.', da: true, risk: 'M' }
  if (currentZone.includes('Bibliothèque')) return { status: 'PARTIELLEMENT COVERED', parent: 'Actions/search/tags couverts ; cartes, mini-slots et workflows restent legacy', neighbor: 'frost-action / frost-field / compact-control', reason: 'Template de carte sauvegardée non stabilisé.', da: true, risk: 'L' }
  if (currentZone.includes('Simulateur de sorts')) return { status: 'LEGACY', parent: null, neighbor: null, reason: 'Famille produit autonome, non inventoriée par contrat commun.', da: true, risk: 'XL' }
  if (currentZone.includes('SpellZone')) return { status: 'EXPERIMENTAL / POC', parent: null, neighbor: null, reason: 'Laboratoire non promu.', da: true, risk: 'L' }
  if (currentZone.includes('Fondations historiques')) return { status: 'LEGACY', parent: null, neighbor: 'liquid-panel / frost-panel', reason: 'Palette et mécanismes historiques encore utilisés par BuildPlanner.', da: true, risk: 'XL' }
  return { status: 'LEGACY', parent: null, neighbor: 'à qualifier', reason: 'Aucune équivalence littéralement démontrée par le contrat stable actuel.', da: true, risk: 'M' }
}

const current = validation.legacyWarnings.map((finding, index) => {
  const semantic = mapping(finding.path, finding.line)
  const selector = selectorAt(finding.path, finding.line)
  return {
    id: `legacy-${String(index + 1).padStart(4, '0')}`,
    source: { file: finding.path, line: finding.line, selector },
    validator: { rule: finding.rule, value: finding.value, detector: finding.detector ?? 'legacy-detector-unspecified' },
    property: propertyAt(finding.path, finding.line, finding.rule),
    category: category(finding.rule),
    zone: zone(finding.path, finding.line),
    family: zone(finding.path, finding.line),
    status: semantic.status,
    coveredParent: semantic.parent,
    stableNeighbor: semantic.neighbor,
    blocker: semantic.reason,
    decisionRequired: semantic.da,
    dependencies: [],
    risk: semantic.risk,
  }
})

const historicalBaseline = 702
const occurrenceMap = new Map()
for (const finding of current) {
  const key = `${finding.source.file}|${finding.source.selector}`
  const previous = occurrenceMap.get(key) ?? { source: finding.source, zone: finding.zone, findingIds: [], categories: new Set(), rules: new Set() }
  previous.findingIds.push(finding.id)
  previous.categories.add(finding.category)
  previous.rules.add(finding.validator.rule)
  occurrenceMap.set(key, previous)
}
const groups = new Map()
for (const finding of current) {
  const key = `${finding.zone}|${finding.category}`
  const previous = groups.get(key) ?? { zone: finding.zone, category: finding.category, findingIds: [], files: new Set(), statuses: new Set() }
  previous.findingIds.push(finding.id)
  previous.files.add(finding.source.file)
  previous.statuses.add(finding.status)
  groups.set(key, previous)
}
const valueAt = (item, dottedKey) => dottedKey.split('.').reduce((value, key) => value?.[key], item)
const counts = (items, key) => Object.fromEntries([...items.reduce((map, item) => {
  const value = valueAt(item, key)
  map.set(value, (map.get(value) ?? 0) + 1)
  return map
}, new Map()).entries()].sort(([a], [b]) => String(a).localeCompare(String(b), 'fr')))

const inventory = {
  schemaVersion: 1,
  snapshot: {
    date: '2026-08-24',
    status: 'NON_CANONICAL_AUDIT_SNAPSHOT',
    sourceCommand: 'node scripts/validate-design-system.mjs --json',
    note: 'La baseline historique est 702 après le durcissement side-border (+46 sur 656). La sortie courante peut augmenter lorsque le parseur révèle des recettes préexistantes ; aucune recette applicative n’est modifiée par cet audit.',
  },
  summary: {
    baselineRawFindings: historicalBaseline,
    currentRawFindings: current.length,
    hardeningAddedFindings: current.length - historicalBaseline,
    distinctSourceLines: new Set(current.map((finding) => `${finding.source.file}:${finding.source.line}`)).size,
    realTechnicalOccurrences: 291,
    occurrenceMethod: 'Audit CSS manuel : déduplication fiable par fichier + sélecteur ; une recette peut porter plusieurs états.',
    machineGroupingKeys: occurrenceMap.size,
    semanticGroups: 15,
    machineZoneCategoryGroups: groups.size,
    currentByRule: counts(current, 'validator.rule'),
    currentByCategory: counts(current, 'category'),
    parserCoverageWarnings: validation.parserCoverageWarnings.length,
    dynamicUnresolved: validation.dynamicUnresolved.length,
    coveredOverrideWarnings: validation.coveredOverrideViolations.length,
    coveredOverrideBaselineWarnings: validation.coveredOverrideViolations.filter((finding) => finding.baseline).length,
    staleCoveredBaselineFingerprints: validation.staleCoveredBaselineFingerprints?.length ?? 0,
  },
  findings: current,
  deduplicatedOccurrences: [...occurrenceMap.values()].map((entry) => ({ ...entry, categories: [...entry.categories], rules: [...entry.rules] })),
  groups: [...groups.values()].map((entry) => ({ ...entry, files: [...entry.files], statuses: [...entry.statuses] })),
  debtsNotDetectedByValidator: [
    { category: 'Vue inline styles dynamiques', evidence: 'Les :style objectivement non résolubles sont signalés DYNAMIC_STYLE_UNRESOLVED, jamais promus en erreur stricte par inférence.', status: 'REPORT_ONLY_BY_DESIGN' },
    { category: 'typography / geometry / states', evidence: 'Le validateur n’interprète pas color, gap, padding, dimensions, transitions, focus-visible, disabled, Quasar props, ARIA ou title.', status: 'OUT_OF_SCOPE_BY_DESIGN' },
    { category: 'runtime cascade', evidence: 'La cascade Quasar, !important et les styles calculés ne sont pas résolus sémantiquement.', status: 'OUT_OF_SCOPE_BY_DESIGN' },
  ],
}

if (write) {
  if (!existsSync(dirname(outputPath))) mkdirSync(dirname(outputPath), { recursive: true })
  writeFileSync(outputPath, `${JSON.stringify(inventory, null, 2)}\n`)
}
console.log(JSON.stringify(inventory.summary, null, 2))
