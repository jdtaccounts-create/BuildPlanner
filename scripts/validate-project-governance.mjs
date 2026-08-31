import { existsSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'

const expectedRoot = 'D:\\GitHub\\BuildPlanner'
const packageName = '@dofus-companion/ui'
const root = resolve(import.meta.dirname, '..')
const requiredDocuments = [
  'AGENTS.md',
  'PROJECT_STATE.md',
  'BUILDPLANNER_PRODUCT_ROADMAP.md',
  'FRONTEND_IMPLEMENTATION_STATUS.md',
  'docs/AGENT_OPERATING_MODEL.md',
]
const activeDocuments = [
  ...requiredDocuments,
  'DEVELOPMENT_HANDOFF.md',
  'research/liquid-glass/CONTAINERS.md',
]
const failures = []
const warnings = []

function command(commandName, args, cwd) {
  try {
    return execFileSync(commandName, args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim()
  } catch {
    return null
  }
}

function sameWindowsPath(left, right) {
  return resolve(left).replaceAll('\\', '/').toLowerCase() === resolve(right).replaceAll('\\', '/').toLowerCase()
}

function isLocalReference(value) {
  return /^(?:workspace:|file:|link:|packages[\\/])/i.test(value ?? '')
}

function fail(message) {
  failures.push(message)
}

function documentText(path) {
  return readFileSync(resolve(root, path), 'utf8')
}

function internalMarkdownTargets(path, source) {
  const targets = []
  for (const match of source.matchAll(/\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].trim().replace(/^<|>$/g, '').split('#')[0]
    if (!target || /^(?:https?:|mailto:|#)/i.test(target)) continue
    targets.push(resolve(dirname(resolve(root, path)), target))
  }
  return targets
}

const gitRoot = command('git', ['rev-parse', '--show-toplevel'], root)
if (!gitRoot || !sameWindowsPath(gitRoot, expectedRoot)) fail(`git root must be ${expectedRoot}; got ${gitRoot ?? '(unavailable)'}`)

for (const document of requiredDocuments) {
  if (!existsSync(resolve(root, document))) fail(`missing required document: ${document}`)
}

for (const document of activeDocuments) {
  const path = resolve(root, document)
  if (!existsSync(path)) continue
  const source = documentText(document)
  for (const target of internalMarkdownTargets(document, source)) {
    if (!existsSync(target)) fail(`${document} references a missing internal path: ${target}`)
  }
  if (/DofusCompanionAppKit|\bAppKit\b/i.test(source)) fail(`${document} still names AppKit as an active foundation`)
  if (/D:\\GitHub\\DOFUS_APP_DESIGN_SYSTEM\.md/i.test(source)) fail(`${document} points at the obsolete absolute design-system path`)
}

const manifestPath = resolve(root, 'package.json')
const lockPath = resolve(root, 'package-lock.json')
if (!existsSync(manifestPath)) fail('missing package.json')
if (!existsSync(lockPath)) fail('missing package-lock.json')
const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : null
const lock = existsSync(lockPath) ? JSON.parse(readFileSync(lockPath, 'utf8')) : null
const dependency = manifest?.dependencies?.[packageName]
const lockEntry = lock?.packages?.[`node_modules/${packageName}`]
if (!dependency) fail(`missing ${packageName} dependency`)
else if (isLocalReference(dependency)) fail(`${packageName} dependency is local: ${dependency}`)
if (!lockEntry) fail(`missing lock entry for ${packageName}`)
else if (lockEntry.link === true || isLocalReference(lockEntry.resolved)) fail(`${packageName} lock resolution is local: ${lockEntry.resolved ?? 'link: true'}`)
if (existsSync(resolve(root, 'packages/dofus-companion-ui'))) fail('legacy embedded packages/dofus-companion-ui directory exists')

const packageSha = dependency?.match(/#([a-f\d]{40})\b/i)?.[1]?.toLowerCase()
const lockSha = lockEntry?.resolved?.match(/#([a-f\d]{40})\b/i)?.[1]?.toLowerCase()
if (!packageSha || !lockSha) fail('UI Git SHA is missing from package.json or package-lock.json')
else if (packageSha !== lockSha) fail(`UI Git SHA mismatch: package=${packageSha}, lock=${lockSha}`)

const roadmap = existsSync(resolve(root, 'BUILDPLANNER_PRODUCT_ROADMAP.md')) ? documentText('BUILDPLANNER_PRODUCT_ROADMAP.md') : ''
if (!roadmap.includes('FRONTEND_IMPLEMENTATION_STATUS.md')) fail('roadmap does not point to the BuildPlanner frontend status')
if (/L.avancement détaillé est exclusivement dans\s*\[IMPLEMENTATION_STATUS\.md\]/i.test(roadmap)) fail('roadmap still assigns BuildPlanner frontend progress to the UI package status')

const frontendStatus = existsSync(resolve(root, 'FRONTEND_IMPLEMENTATION_STATUS.md')) ? documentText('FRONTEND_IMPLEMENTATION_STATUS.md') : ''
if (!/BUILDPLANNER_COVERED_CONTRACTS/.test(frontendStatus)) fail('frontend status does not identify the BuildPlanner COVERED registry')
if (!/package commun seulement|package commun/i.test(frontendStatus)) fail('frontend status does not distinguish the common package status')

const viteConfigPath = resolve(root, 'vite.config.ts')
if (existsSync(viteConfigPath) && /VITE_BONUS_PANO_SURFACE_COMPARISON/.test(readFileSync(viteConfigPath, 'utf8'))) {
  warnings.push('temporary Bonus Pano local-UI comparison bridge is present; it is a human decision and must remain disabled by default')
}

console.log('BuildPlanner governance check (deterministic only)')
console.log(`ROOT: ${root}`)
console.log(`UI_DEPENDENCY: ${dependency ?? '(missing)'}`)
console.log(`UI_SHA: ${packageSha ?? '(missing)'}`)
for (const warning of warnings) console.warn(`WARNING: ${warning}`)
if (failures.length) {
  console.error('Governance failures:')
  for (const failure of failures) console.error(`- ${failure}`)
  process.exitCode = 1
} else {
  console.log('PASS: required sources, paths, UI boundary metadata, and ownership references are coherent.')
}
console.log('Not evaluated: visual conformity, COVERED semantics, product/DA decisions, and human validation.')
