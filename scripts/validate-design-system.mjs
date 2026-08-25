import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { extname, join, relative, resolve } from 'node:path'

const args = process.argv.slice(2)
const strict = args.includes('--strict')
const json = args.includes('--json')
const coveredBaselineReportRequested = args.includes('--covered-baseline-report')
const rootArgument = args.indexOf('--root')
const root = resolve(rootArgument >= 0 ? args[rootArgument + 1] : process.cwd())
const configPath = join(root, 'design-system.allowlist.json')
if (!existsSync(configPath)) throw new Error(`Configuration introuvable : ${configPath}`)

const config = JSON.parse(readFileSync(configPath, 'utf8'))
const sourceRoots = config.sourceRoots ?? ['src', 'packages/dofus-companion-ui/src']
const strictPaths = config.strictPaths ?? []
const migratedFiles = config.migratedFiles ?? []
const materialAuthorityPaths = config.materialAuthorityPaths ?? []
const primitivePaths = config.primitivePaths ?? []
const coveredSlotGeometryClasses = new Set(config.coveredSlotGeometryClasses ?? ['slot-card'])
const coveredOverrideBaselinePath = config.coveredOverrideBaseline
  ? join(root, config.coveredOverrideBaseline)
  : null
const coveredOverrideBaseline = new Set(
  coveredOverrideBaselinePath && existsSync(coveredOverrideBaselinePath)
    ? JSON.parse(readFileSync(coveredOverrideBaselinePath, 'utf8')).fingerprints ?? []
    : [],
)
const allowedRadii = new Set(['0', '10px', '14px', '18px', '50%'])
const findings = []

const CONTRACT_COMPONENTS = {
  'frost-panel': ['DcFrostPanel'],
  'frost-action': ['DcQuasarActionAdapter'],
  'frost-field': ['DcField', 'DcQuasarFieldAdapter'],
  'frost-compact-control': ['DcCompactControl'],
  'frost-compact-rack': ['DcCompactRack'],
  'frost-tooltip': ['DcTooltip'],
  'frost-colored': ['DcColoredFrost'],
  'context-menu': ['DcContextMenu'],
  'menu-action': ['DcMenuAction'],
}

const CONTRACT_ROOT_CLASSES = {
  'frost-panel': ['dc-frost-panel'],
  'frost-action': ['dc-frost-action'],
  'frost-field': ['dc-frost-field', 'dc-frost-field--search', 'dc-frost-field--number-dense'],
  'frost-compact-control': ['dc-frost-compact-button'],
  'frost-compact-rack': ['dc-frost-compact-rack'],
  'frost-tooltip': ['dc-frost-tooltip'],
  'frost-colored': ['dc-frost-colored'],
  'context-menu': ['dc-context-menu'],
  'menu-action': ['dc-menu-action'],
}

const OWNED_MATERIAL_PROPERTIES = new Set([
  'background', 'background-color', 'background-image', 'background-blend-mode',
  'border', 'border-color', 'border-top', 'border-right', 'border-bottom', 'border-left',
  'border-inline', 'border-block', 'border-inline-start', 'border-inline-end',
  'border-block-start', 'border-block-end', 'border-radius', 'box-shadow', 'outline',
  'backdrop-filter', 'filter',
])

function normalize(path) { return path.replaceAll('\\', '/') }

function startsWithin(path, prefixes) {
  const normalizedPath = normalize(path)
  return prefixes.some((prefix) => normalizedPath === normalize(prefix) || normalizedPath.startsWith(`${normalize(prefix)}/`))
}

function filesIn(directory) {
  const full = join(root, directory)
  if (!existsSync(full)) return []
  return readdirSync(full, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name)
    return entry.isDirectory() ? filesIn(path) : [path]
  })
}

function lineAt(source, offset) {
  let line = 1
  for (let index = 0; index < offset; index += 1) if (source[index] === '\n') line += 1
  return line
}

function add(scope, path, line, rule, value, details = {}) {
  findings.push({ scope, path: normalize(path), line, rule, value, ...details })
}

function fingerprintCoveredOverride(path, line, selector, property, value) {
  return createHash('sha256').update([normalize(path), line, selector.trim(), property, value.trim()].join('\u0000')).digest('hex')
}

function isTokenized(value) { return /var\(--dc-[\w-]+\)/.test(value.trim()) }

function isPhysicalMaterialValue(value) {
  return /#(?:[\da-f]{3,8})\b|\brgba?\(|\bhsla?\(|\bcolor-mix\(|\b(?:linear|radial|conic)-gradient\(|\bblur\(|\b(?:\d+(?:\.\d+)?px)\b/i.test(value)
}

function isKnownPrimitiveSelector(selector) {
  return /\.dc-(?:frost-panel|frost-overlay|frost-action|frost-field|frost-compact-control|frost-compact-rack|frost-tooltip|frost-colored|liquid-panel|liquid-overlay)\b/.test(selector)
}

function isMaterialBorderProperty(property) {
  return /^border(?:-color|-(?:top|right|bottom|left|inline|block)(?:-(?:start|end))?(?:-(?:color|style|width))?|-(?:inline|block)-(?:start|end)(?:-(?:color|style|width))?)?$/.test(property)
}

function isOwnedMaterialProperty(property) {
  return OWNED_MATERIAL_PROPERTIES.has(property) || isMaterialBorderProperty(property)
    || /^--dc-(?:frost|radius|focus|danger|disabled|liquid|material-border)/.test(property)
}

function isCoveredOwnedProperty(contractId, property, selector) {
  if (isOwnedMaterialProperty(property)) return true
  // Les actions possèdent aussi leurs signaux de foreground et disabled. Les
  // autres propriétés de layout/typo restent volontairement hors de portée.
  if (['frost-action', 'menu-action'].includes(contractId) && ['color', 'opacity'].includes(property)) return true
  if (['frost-compact-control'].includes(contractId) && property === 'opacity') return true
  // La géométrie est normalement métier. L'exception est explicitement limitée
  // aux Item Slots desktop COVERED : leur largeur/hauteur fixe 88 px est déjà
  // un invariant BuildPlanner certifié, pas une capacité de Frost coloré.
  if (contractId === 'frost-colored' && ['width', 'height', 'min-width', 'min-height', 'max-width', 'max-height'].includes(property)) {
    return [...coveredSlotGeometryClasses].some((className) => selector.split(',').some((part) => new RegExp(`^\\s*\\.${className}(?:[.:#\\[][^\\s>+~]*)*\\s*$`).test(part)))
  }
  return false
}

function isMaterialAttribute(attribute) { return /^data-(?:liquid|frost)-[\w-]+$/.test(attribute) }

function stripComments(source) {
  let result = ''
  let quote = ''
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    const next = source[index + 1]
    if (quote) {
      result += char
      if (char === '\\') result += source[++index] ?? ''
      else if (char === quote) quote = ''
      continue
    }
    if (char === '"' || char === "'") { quote = char; result += char; continue }
    if (char === '/' && next === '*') {
      result += '  '
      index += 2
      while (index < source.length && !(source[index] === '*' && source[index + 1] === '/')) {
        result += source[index] === '\n' ? '\n' : ' '
        index += 1
      }
      result += '  '
      index += 1
      continue
    }
    result += char
  }
  return result
}

function readStyleBlocks(path, content) {
  if (extname(path) === '.css') return [{ source: content, offset: 0 }]
  if (extname(path) !== '.vue') return []
  const blocks = []
  for (const match of content.matchAll(/<style\b[^>]*>/gi)) {
    const start = (match.index ?? 0) + match[0].length
    const end = content.indexOf('</style>', start)
    if (end >= 0) blocks.push({ source: content.slice(start, end), offset: start })
  }
  return blocks
}

function splitDeclarations(body, bodyOffset) {
  const declarations = []
  let start = 0
  let depth = 0
  let quote = ''
  const push = (end) => {
    const raw = body.slice(start, end)
    const propertyMatch = raw.match(/^\s*([\w-]+)\s*:/)
    if (!propertyMatch) return
    const property = propertyMatch[1]
    const colon = raw.indexOf(':', propertyMatch.index)
    const value = raw.slice(colon + 1).trim()
    if (!value) return
    const propertyOffset = bodyOffset + start + (propertyMatch.index ?? 0) + propertyMatch[0].indexOf(property)
    declarations.push({ property, value, offset: propertyOffset, important: /!important\s*$/i.test(value) })
  }
  for (let index = 0; index <= body.length; index += 1) {
    const char = body[index]
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = ''
      continue
    }
    if (char === '"' || char === "'") { quote = char; continue }
    if (char === '(' || char === '[') { depth += 1; continue }
    if (char === ')' || char === ']') { depth = Math.max(0, depth - 1); continue }
    if ((char === ';' || index === body.length) && depth === 0) { push(index); start = index + 1 }
  }
  return declarations
}

function parseCssRules(source, baseOffset = 0) {
  const css = stripComments(source)
  const rules = []
  let boundary = 0
  let quote = ''
  let parenDepth = 0
  for (let index = 0; index < css.length; index += 1) {
    const char = css[index]
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = ''
      continue
    }
    if (char === '"' || char === "'") { quote = char; continue }
    if (char === '(' || char === '[') { parenDepth += 1; continue }
    if (char === ')' || char === ']') { parenDepth = Math.max(0, parenDepth - 1); continue }
    if (char !== '{' || parenDepth) continue
    const selector = css.slice(boundary, index).trim()
    let depth = 1
    let end = index + 1
    let blockQuote = ''
    let blockParenDepth = 0
    for (; end < css.length && depth; end += 1) {
      const blockChar = css[end]
      if (blockQuote) {
        if (blockChar === '\\') end += 1
        else if (blockChar === blockQuote) blockQuote = ''
        continue
      }
      if (blockChar === '"' || blockChar === "'") { blockQuote = blockChar; continue }
      if (blockChar === '(' || blockChar === '[') { blockParenDepth += 1; continue }
      if (blockChar === ')' || blockChar === ']') { blockParenDepth = Math.max(0, blockParenDepth - 1); continue }
      if (blockParenDepth) continue
      if (blockChar === '{') depth += 1
      if (blockChar === '}') depth -= 1
    }
    const body = css.slice(index + 1, Math.max(index + 1, end - 1))
    if (selector.startsWith('@')) rules.push(...parseCssRules(body, baseOffset + index + 1))
    else if (selector) rules.push({ selector, declarations: splitDeclarations(body, baseOffset + index + 1) })
    boundary = end
    index = end - 1
  }
  return rules
}

function parseCoveredContracts() {
  const path = 'src/adapters/ui/coveredContracts.ts'
  const fullPath = join(root, path)
  if (!existsSync(fullPath)) return []
  const source = readFileSync(fullPath, 'utf8')
  const entries = []
  const expression = /consumerId:\s*'([^']+)'[\s\S]*?contractId:\s*'([^']+)'[\s\S]*?sourceFile:\s*'([^']+)'[\s\S]*?marker:\s*'((?:\\'|[^'])*)'/g
  for (const match of source.matchAll(expression)) entries.push({ consumerId: match[1], contractId: match[2], sourceFile: normalize(match[3]), marker: match[4].replaceAll("\\'", "'") })
  return entries
}

function collectCoveredSelectors(entries) {
  const byFile = new Map()
  for (const entry of entries) {
    const tags = CONTRACT_COMPONENTS[entry.contractId] ?? []
    if (!tags.length || !existsSync(join(root, entry.sourceFile))) continue
    const source = readFileSync(join(root, entry.sourceFile), 'utf8')
    const classes = new Set(CONTRACT_ROOT_CLASSES[entry.contractId] ?? [])
    // Le registre COVERED est une liste d'occurrences, pas une permission de
    // rendre strict tous les cousins de même primitive. On ne déduit donc les
    // classes métier que du tag ancré par son marker explicite.
    const markerOffset = source.indexOf(entry.marker)
    const tagStart = markerOffset >= 0 ? source.lastIndexOf('<', markerOffset) : -1
    const tagEnd = tagStart >= 0 ? source.indexOf('>', tagStart) : -1
    const tag = tagStart >= 0 && tagEnd >= 0 ? source.slice(tagStart, tagEnd + 1) : ''
    const tagName = tag.match(/^<([\w-]+)/)?.[1]
    if (tagName && tags.includes(tagName)) {
      for (const classMatch of tag.matchAll(/\bclass\s*=\s*"([^"]+)"/g)) {
        for (const className of classMatch[1].split(/\s+/).filter(Boolean)) classes.add(className)
      }
    }
    if (!byFile.has(entry.sourceFile)) byFile.set(entry.sourceFile, new Map())
    const index = byFile.get(entry.sourceFile)
    for (const className of classes) {
      if (!index.has(className)) index.set(className, new Map())
      const contracts = index.get(className)
      if (!contracts.has(entry.contractId)) contracts.set(entry.contractId, new Set())
      contracts.get(entry.contractId).add(entry.consumerId)
    }
  }
  return byFile
}

const coveredContracts = parseCoveredContracts()
const coveredSelectorsByFile = collectCoveredSelectors(coveredContracts)

function coveredOccurrencesForSelector(path, selector) {
  // La certification du package est déjà strictement contrôlée par son propre
  // périmètre. Cette couche supplémentaire ne vise que les recettes locales
  // BuildPlanner posées au-dessus d'un consommateur COVERED.
  if (startsWithin(path, ['packages/dofus-companion-ui'])) return new Map()
  // Le CSS BuildPlanner est encore principalement centralisé dans style.css
  // alors que les marqueurs COVERED résident dans App.vue. La protection doit
  // suivre l'occurrence, pas imposer prématurément une co-localisation CSS.
  const classes = coveredSelectorsByFile.get(normalize(path)) ?? coveredSelectorsByFile.get('src/App.vue')
  if (!classes) return new Map()
  const occurrencesByContract = new Map()
  for (const match of selector.matchAll(/\.([\w-]+)/g)) {
    for (const [contractId, consumerIds] of classes.get(match[1]) ?? []) {
      if (!occurrencesByContract.has(contractId)) occurrencesByContract.set(contractId, new Set())
      for (const consumerId of consumerIds) occurrencesByContract.get(contractId).add(consumerId)
    }
  }
  return occurrencesByContract
}

function coveredContractsForSelector(path, selector) {
  return [...coveredOccurrencesForSelector(path, selector).keys()]
}

function scopeForPath(path) {
  return startsWithin(path, strictPaths) || migratedFiles.map(normalize).includes(normalize(path)) ? 'strict' : 'legacy'
}

function auditDeclaration({ path, content, selector, declaration, materialAuthority }) {
  const { property, value, offset, important } = declaration
  const line = lineAt(content, offset)
  const scope = scopeForPath(path)
  const tokenized = isTokenized(value)
  const primitiveOverride = !materialAuthority && isKnownPrimitiveSelector(selector)
  const coveredOccurrences = coveredOccurrencesForSelector(path, selector)
  const covered = [...coveredOccurrences.keys()]
  const coveredOwners = covered.filter((contractId) => isCoveredOwnedProperty(contractId, property, selector))
  if (coveredOwners.length) {
    const fingerprint = fingerprintCoveredOverride(path, line, selector, property, value)
    const coveredConsumerIds = [...new Set(coveredOwners.flatMap((contractId) => [...(coveredOccurrences.get(contractId) ?? [])]))].sort()
    add(coveredOverrideBaseline.has(fingerprint) ? 'legacy' : 'strict', path, line, 'covered-contract-local-override', `${selector} → ${property}`, {
      detector: 'covered-contract-protection-2026-08-24', contracts: coveredOwners, coveredConsumerIds, selector, cssValue: value, property, important, fingerprint,
      ...(coveredOverrideBaseline.has(fingerprint) ? { baseline: 'known-covered-legacy-override' } : {}),
    })
  }
  if (property === 'border-radius' && !tokenized && !allowedRadii.has(value)) add(scope, path, line, 'non-canonical-radius', value)
  if (/^background(?:-|$)/.test(property) && !materialAuthority && isPhysicalMaterialValue(value) && !tokenized) add(scope, path, line, 'local-material-background', value)
  if (isMaterialBorderProperty(property) && !materialAuthority && isPhysicalMaterialValue(value) && !tokenized) {
    add(scope, path, line, 'local-material-border', value, property === 'border' || property === 'border-color' ? {} : { detector: 'side-border-hardening-2026-08-24' })
  }
  if (property === 'box-shadow' && !materialAuthority && !tokenized && value !== 'none') add(scope, path, line, 'local-material-shadow', value)
  if (property === 'outline' && !materialAuthority && !tokenized && value !== 'none' && !/^0(?:px)?$/i.test(value)) add(scope, path, line, 'local-material-outline', value)
  if ((property === 'backdrop-filter' || (property === 'filter' && /blur\(/.test(value))) && !materialAuthority && value !== 'none') add(scope, path, line, 'local-material-blur', value)
  if (primitiveOverride && (/^(background(?:-|$)|box-shadow|backdrop-filter|filter|outline)$/.test(property) || isMaterialBorderProperty(property))) add(scope, path, line, 'primitive-material-override', `${selector} → ${property}`)
  if (property.startsWith('--') && !property.startsWith('--dc-') && !materialAuthority && isPhysicalMaterialValue(value)) add(scope, path, line, 'physical-constant-outside-token', `${property}: ${value}`)
}

function findMatchingBrace(source, openingOffset) {
  let depth = 0
  let quote = ''
  for (let index = openingOffset; index < source.length; index += 1) {
    const char = source[index]
    if (quote) {
      if (char === '\\') index += 1
      else if (char === quote) quote = ''
      continue
    }
    if (char === '"' || char === "'" || char === '`') { quote = char; continue }
    if (char === '{') depth += 1
    if (char === '}') { depth -= 1; if (!depth) return index }
  }
  return -1
}

function normalizeVueObjectSeparators(source) {
  let result = ''
  let depth = 0
  let quote = ''
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index]
    if (quote) {
      result += char
      if (char === '\\') result += source[++index] ?? ''
      else if (char === quote) quote = ''
      continue
    }
    if (char === '"' || char === "'" || char === '`') { quote = char; result += char; continue }
    if (char === '(' || char === '[' || char === '{') { depth += 1; result += char; continue }
    if (char === ')' || char === ']' || char === '}') { depth = Math.max(0, depth - 1); result += char; continue }
    result += char === ',' && depth === 0 ? ';' : char
  }
  return result
}

function parseStaticVueStyles(path, content, materialAuthority) {
  if (extname(path) !== '.vue') return
  for (const match of content.matchAll(/:style\s*=\s*/g)) {
    const attributeStart = (match.index ?? 0) + match[0].length
    const quote = content[attributeStart]
    const expressionStart = quote === '"' || quote === "'" ? attributeStart + 1 : attributeStart
    if (content[expressionStart] !== '{') {
      add('legacy', path, lineAt(content, expressionStart), 'DYNAMIC_STYLE_UNRESOLVED', content.slice(expressionStart, expressionStart + 80).split(/\r?\n/)[0].trim(), { detector: 'vue-style-static-analysis-2026-08-24' })
      continue
    }
    const expressionEnd = findMatchingBrace(content, expressionStart)
    if (expressionEnd < 0) {
      add('legacy', path, lineAt(content, expressionStart), 'DYNAMIC_STYLE_UNRESOLVED', 'objet :style non fermé', { detector: 'vue-style-static-analysis-2026-08-24' })
      continue
    }
    const expression = content.slice(expressionStart + 1, expressionEnd)
    const before = content.lastIndexOf('<', expressionStart)
    const after = content.indexOf('>', expressionEnd)
    const tag = before >= 0 && after >= 0 ? content.slice(before, after + 1) : ''
    const tagName = tag.match(/^<([\w-]+)/)?.[1]
    const covered = Object.entries(CONTRACT_COMPONENTS).filter(([, tags]) => tags.includes(tagName)).map(([contractId]) => contractId)
    let unresolved = false
    for (const declaration of splitDeclarations(normalizeVueObjectSeparators(expression), expressionStart + 1)) {
      const property = declaration.property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)
      const value = declaration.value
      const staticLiteral = /^(?:'[^']*'|"[^"]*"|`[^$`]*`|\d+(?:\.\d+)?(?:px|%)?)$/.test(value)
      if (!staticLiteral) { unresolved = true; continue }
      auditDeclaration({ path, content, selector: tagName ? `<${tagName}>` : ':style', declaration: { ...declaration, property, value: value.replace(/^['"`]|['"`]$/g, '') }, materialAuthority })
      if (covered.length && isOwnedMaterialProperty(property)) add('strict', path, lineAt(content, declaration.offset), 'covered-contract-local-override', `<${tagName}> → ${property}`, { detector: 'covered-contract-protection-2026-08-24', contracts: covered, property, inline: true })
    }
    if (unresolved) add('legacy', path, lineAt(content, expressionStart), 'DYNAMIC_STYLE_UNRESOLVED', expression.trim().slice(0, 160), { detector: 'vue-style-static-analysis-2026-08-24' })
  }
}

for (const path of sourceRoots.flatMap(filesIn).filter((file) => ['.css', '.vue', '.ts'].includes(extname(file)))) {
  const content = readFileSync(join(root, path), 'utf8')
  const materialAuthority = startsWithin(path, materialAuthorityPaths)
  const primitiveSource = startsWithin(path, primitivePaths)
  for (const block of readStyleBlocks(path, content)) for (const rule of parseCssRules(block.source, block.offset)) for (const declaration of rule.declarations) auditDeclaration({ path, content, selector: rule.selector, declaration, materialAuthority })
  parseStaticVueStyles(path, content, materialAuthority)
  for (const match of content.matchAll(/\bdata-(?:liquid|frost)-[\w-]+/g)) {
    if (primitiveSource) continue
    const line = lineAt(content, match.index ?? 0)
    const tagStart = content.lastIndexOf('<', match.index ?? 0)
    const tagEnd = content.indexOf('>', match.index ?? 0)
    const tag = tagStart >= 0 && tagEnd >= 0 ? content.slice(tagStart, tagEnd + 1) : ''
    const tagName = tag.match(/^<([\w-]+)/)?.[1]
    const covered = Object.entries(CONTRACT_COMPONENTS).filter(([, tags]) => tags.includes(tagName)).map(([contractId]) => contractId)
    if (covered.length && isMaterialAttribute(match[0])) add('strict', path, line, 'covered-contract-forbidden-material-marker', match[0], { detector: 'covered-contract-protection-2026-08-24', contracts: covered })
    else if (!primitiveSource) add(scopeForPath(path), path, line, 'direct-material-attribute', match[0])
  }
}

const registryPath = join(root, 'packages/dofus-companion-ui/src/catalog/registry.ts')
if (existsSync(registryPath)) {
  const registry = readFileSync(registryPath, 'utf8')
  const ids = new Set()
  for (const id of registry.matchAll(/id:\s*'([^']+)'/g)) {
    if (ids.has(id[1])) add('strict', normalize(relative(root, registryPath)), 0, 'duplicate-catalog-id', id[1])
    ids.add(id[1])
  }
  const itemCardEntry = registry.match(/\{\s*id:\s*'item-card',[\s\S]*?\n\s*\},/)
  if (!itemCardEntry || !/status:\s*'experimental'/.test(itemCardEntry[0])) add('strict', normalize(relative(root, registryPath)), 0, 'item-card-must-remain-experimental', 'item-card')
}

const observedCoveredOverridesByFingerprint = new Map(
  findings
    .filter((finding) => finding.rule === 'covered-contract-local-override' && finding.fingerprint)
    .map((finding) => [finding.fingerprint, finding]),
)
const staleCoveredBaselineFingerprints = [...coveredOverrideBaseline]
  .filter((fingerprint) => !observedCoveredOverridesByFingerprint.has(fingerprint))
  .sort()
for (const fingerprint of staleCoveredBaselineFingerprints) {
  add('strict', normalize(relative(root, coveredOverrideBaselinePath ?? configPath)), 0, 'STALE_COVERED_BASELINE_FINGERPRINT', fingerprint, {
    detector: 'covered-contract-baseline-audit-2026-08-24',
    fingerprint,
    baseline: 'orphaned-covered-legacy-override',
  })
}
const coveredBaselineEntries = [...coveredOverrideBaseline]
  .sort()
  .map((fingerprint) => {
    const finding = observedCoveredOverridesByFingerprint.get(fingerprint)
    if (!finding) return { fingerprint, status: 'stale' }
    return {
      fingerprint,
      status: 'active',
      file: finding.path,
      line: finding.line,
      selector: finding.selector,
      property: finding.property,
      value: finding.cssValue,
      contracts: finding.contracts,
      coveredOccurrences: finding.coveredConsumerIds,
    }
  })
const coveredBaselineReport = {
  source: normalize(relative(root, coveredOverrideBaselinePath ?? configPath)),
  entries: coveredBaselineEntries,
  staleFingerprints: staleCoveredBaselineFingerprints,
}
const errors = findings.filter((finding) => finding.scope === 'strict')
const legacy = findings.filter((finding) => finding.scope === 'legacy')
const dynamicUnresolved = findings.filter((finding) => finding.rule === 'DYNAMIC_STYLE_UNRESOLVED')
const coveredOverrideViolations = findings.filter((finding) => finding.rule.startsWith('covered-contract-'))
if (json) {
  console.log(JSON.stringify({ errors, legacy, strictErrors: errors, legacyWarnings: legacy, parserCoverageWarnings: dynamicUnresolved, dynamicUnresolved, coveredOverrideViolations, coveredBaselineReport, staleCoveredBaselineFingerprints }))
} else {
  console.log(`Design system: ${errors.length} erreur(s) stricte(s), ${legacy.length} dette(s) legacy signalée(s), ${dynamicUnresolved.length} style(s) dynamique(s) non résolu(s).`)
  const ordered = [...errors, ...legacy]
  if (!coveredBaselineReportRequested) {
    for (const finding of ordered.slice(0, 80)) console.log(`[${finding.scope}] ${finding.path}:${finding.line} ${finding.rule} — ${finding.value}`)
    if (ordered.length > 80) console.log(`… ${ordered.length - 80} signalement(s) supplémentaire(s) masqué(s).`)
  }
  if (coveredBaselineReportRequested) {
    console.log(`\nBaseline COVERED : ${coveredBaselineEntries.length} empreinte(s), ${staleCoveredBaselineFingerprints.length} stale.`)
    for (const entry of coveredBaselineEntries) {
      if (entry.status === 'stale') {
        console.log(`[stale] ${entry.fingerprint}`)
        continue
      }
      const selector = entry.selector.replace(/\s+/g, ' ').trim()
      const value = entry.value.replace(/\s+/g, ' ').trim()
      console.log(`[active] ${entry.fingerprint} | ${entry.file}:${entry.line} | ${selector} | ${entry.property}: ${value} | ${entry.contracts.join(', ')} | ${entry.coveredOccurrences.join(', ')}`)
    }
  }
}
if (strict && errors.length) process.exitCode = 1
