import { existsSync, lstatSync, readFileSync, readdirSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { extname, relative, resolve } from 'node:path'

const args = process.argv.slice(2)
const requireExternal = args.includes('--require-external')
const json = args.includes('--json')
const projectRoot = resolve(import.meta.dirname, '..')
const packageName = '@dofus-companion/ui'
const embeddedPackagePath = 'packages/dofus-companion-ui'
const sourceExtensions = new Set(['.css', '.js', '.json', '.mjs', '.ts', '.tsx', '.vue'])
const violations = []
const migrationPending = []

function normalize(path) {
  return path.replaceAll('\\', '/')
}

function lineAt(source, offset) {
  return source.slice(0, offset).split(/\r?\n/).length
}

function sourceFiles(directory) {
  if (!existsSync(directory)) return []
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return sourceExtensions.has(extname(entry.name)) ? [path] : []
  })
}

function importSpecifiers(source) {
  const matches = []
  const patterns = [
    /\b(?:import|export)\s+(?:[^'";]*?\s+from\s+)?['"]([^'"]+)['"]/g,
    /\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)/g,
    /@import\s+(?:url\()?\s*['"]([^'"]+)['"]/g,
  ]
  for (const pattern of patterns) {
    for (const match of source.matchAll(pattern)) matches.push({ value: match[1], offset: match.index ?? 0 })
  }
  return matches
}

function add(target, path, line, rule, value) {
  const finding = { path: normalize(relative(projectRoot, path)), line, rule, value }
  if (!target.some((entry) => entry.path === finding.path && entry.line === finding.line && entry.rule === finding.rule && entry.value === finding.value)) target.push(finding)
}

function exportedSubpathKeys(exportsField) {
  if (!exportsField || typeof exportsField !== 'object' || Array.isArray(exportsField)) return new Set(['.'])
  const keys = Object.keys(exportsField)
  return new Set(keys.some((key) => key.startsWith('.')) ? keys : ['.'])
}

function matchesExport(subpath, exportKeys) {
  if (exportKeys.has(subpath)) return true
  for (const key of exportKeys) {
    if (!key.includes('*')) continue
    const [prefix, suffix] = key.split('*')
    if (subpath.startsWith(prefix) && subpath.endsWith(suffix)) return true
  }
  return false
}

let installedManifest = null
try {
  const manifestPath = createRequire(import.meta.url).resolve(`${packageName}/package.json`, { paths: [projectRoot] })
  installedManifest = JSON.parse(readFileSync(manifestPath, 'utf8'))
} catch (error) {
  add(violations, resolve(projectRoot, 'package.json'), 0, 'ui-package-not-resolvable', String(error))
}

const publicExportKeys = exportedSubpathKeys(installedManifest?.exports)

function auditSource(path, target) {
  const source = readFileSync(path, 'utf8')
  for (const reference of importSpecifiers(source)) {
    const specifier = reference.value
    if (specifier === packageName || specifier.startsWith(`${packageName}/`)) {
      const subpath = specifier === packageName ? '.' : `.${specifier.slice(packageName.length)}`
      if (!matchesExport(subpath, publicExportKeys)) add(target, path, lineAt(source, reference.offset), 'ui-private-subpath-import', specifier)
      if (path.startsWith(resolve(projectRoot, 'src')) && subpath === './package.json') add(target, path, lineAt(source, reference.offset), 'ui-tooling-export-in-runtime-source', specifier)
    }
    if (/DofusCompanionUI/i.test(specifier)) add(target, path, lineAt(source, reference.offset), 'ui-local-repository-import', specifier)
    if (/packages[\\/]dofus-companion-ui(?:[\\/]|$)/i.test(specifier)) add(target, path, lineAt(source, reference.offset), 'ui-embedded-workspace-import', specifier)
  }

  for (const match of source.matchAll(/packages[\\/]dofus-companion-ui(?:[\\/]|\b)/gi)) {
    add(target, path, lineAt(source, match.index ?? 0), 'ui-embedded-workspace-reference', match[0])
  }
  for (const match of source.matchAll(/@dofus-companion\/ui\/(?:src|dist)(?:\/|\b)/g)) {
    add(target, path, lineAt(source, match.index ?? 0), 'ui-private-package-reference', match[0])
  }
}

for (const path of sourceFiles(resolve(projectRoot, 'src'))) auditSource(path, violations)
for (const path of sourceFiles(resolve(projectRoot, 'tests'))) auditSource(path, requireExternal ? violations : migrationPending)

const projectManifestPath = resolve(projectRoot, 'package.json')
const projectManifest = JSON.parse(readFileSync(projectManifestPath, 'utf8'))
const dependencySpecifier = projectManifest.dependencies?.[packageName]
if (!dependencySpecifier) add(violations, projectManifestPath, 0, 'ui-package-dependency-missing', packageName)
else if (/^(?:workspace:|file:|link:)/i.test(dependencySpecifier)) add(violations, projectManifestPath, 0, 'ui-package-local-dependency', dependencySpecifier)

const lockPath = resolve(projectRoot, 'package-lock.json')
if (!existsSync(lockPath)) add(violations, lockPath, 0, 'package-lock-missing', 'package-lock.json')
else {
  const lock = JSON.parse(readFileSync(lockPath, 'utf8'))
  const entry = lock.packages?.[`node_modules/${packageName}`]
  if (!entry) add(violations, lockPath, 0, 'ui-package-lock-entry-missing', packageName)
  else {
    if (entry.link === true) add(violations, lockPath, 0, 'ui-package-lock-link', 'link: true')
    if (/^(?:file:|link:|workspace:|packages[\\/])/i.test(entry.resolved ?? '')) add(violations, lockPath, 0, 'ui-package-lock-local-resolution', entry.resolved)
  }
}

const installedPackageRoot = resolve(projectRoot, 'node_modules', '@dofus-companion', 'ui')
if (existsSync(installedPackageRoot)) {
  const installedStats = lstatSync(installedPackageRoot)
  if (installedStats.isSymbolicLink() || normalize(realpathSync(installedPackageRoot)) !== normalize(installedPackageRoot)) {
    add(violations, installedPackageRoot, 0, 'ui-package-install-link', normalize(realpathSync(installedPackageRoot)))
  }
}

const embeddedPackageRoot = resolve(projectRoot, embeddedPackagePath)
if (existsSync(embeddedPackageRoot)) {
  add(requireExternal ? violations : migrationPending, embeddedPackageRoot, 0, 'ui-embedded-package-still-present', embeddedPackagePath)
}

if (json) {
  console.log(JSON.stringify({ violations, migrationPending, publicExports: [...publicExportKeys].sort(), requireExternal }))
} else {
  if (violations.length) {
    console.error('Frontière consommateur @dofus-companion/ui violée :')
    for (const finding of violations) console.error(`- ${finding.path}:${finding.line} [${finding.rule}] ${finding.value}`)
  } else {
    console.log(`BuildPlanner: imports UI limités aux exports publics (${[...publicExportKeys].sort().join(', ')}).`)
  }
  if (migrationPending.length) {
    console.warn(`Migration externe en attente : ${migrationPending.length} référence(s) ou artefact(s) local(aux).`)
    for (const finding of migrationPending.slice(0, 20)) console.warn(`- ${finding.path}:${finding.line} [${finding.rule}] ${finding.value}`)
    if (migrationPending.length > 20) console.warn(`… ${migrationPending.length - 20} signalement(s) supplémentaire(s).`)
    console.warn('Après retrait du workspace et migration des tests, certifier avec `npm run ui:boundaries`.')
  }
}

if (violations.length) process.exitCode = 1
