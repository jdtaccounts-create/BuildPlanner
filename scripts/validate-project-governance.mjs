import { existsSync, readFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { dirname, resolve } from 'node:path'
import { getBuildPlannerRootMode, getExpectedBuildPlannerRootDescription } from './buildplanner-root.mjs'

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
const rootMode = gitRoot ? getBuildPlannerRootMode(gitRoot) : null
if (!rootMode) fail(`git root must be ${getExpectedBuildPlannerRootDescription()}; got ${gitRoot ?? '(unavailable)'}`)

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

// Presence guard only: this does not audit a patch or grant Git authorization.
const agents = existsSync(resolve(root, 'AGENTS.md')) ? documentText('AGENTS.md') : ''
const gateSections = agents.split(/^## PRE-COMMIT COMPLIANCE GATE — OBLIGATOIRE\r?$/m)
const preCommitGate = gateSections.length === 2 ? gateSections[1].split(/\r?\n## /)[0] : ''
const requiredGateClauses = [
  '### Périmètre exact',
  'Comparer à HEAD',
  'dette historique hors delta',
  'hors delta bloque uniquement si',
  '### Conditions de READY',
  '### Verdict et blocage',
  '- `PRE_COMMIT_COMPLIANCE = READY`',
  '- `PRE_COMMIT_COMPLIANCE = BLOCKED`',
  '- `PRE_COMMIT_COMPLIANCE = READY_WITH_EXCLUSIONS`',
  'BLOCKED : aucun git add, staging, commit ou push.',
  'Ne pas corriger silencieusement',
  "READY_WITH_EXCLUSIONS : identifier les fichiers/hunks à exclure.",
  '### Autorisation Git et publication',
  'Le gate vérifie le delta et la qualité ; il ne crée pas à lui seul un nouveau',
  'Ne pas redemander',
  'Le mandat actif BuildPlanner comprend la reprise autonome du renderer',
  'publication de releases stables prêtes à essayer',
  'pas une fusion vers `master`',
  'Après READY et autorisation applicable',
]
if (!preCommitGate) fail('AGENTS.md must contain exactly one mandatory PRE-COMMIT COMPLIANCE GATE section')
else for (const clause of requiredGateClauses) {
  if (!preCommitGate.includes(clause)) fail(`AGENTS.md pre-commit gate is missing an essential clause: ${clause}`)
}

// Stable policy-presence guard; it does not inspect Codex UI settings or pick a model.
const modelPolicySections = agents.split(/^## CODEX MODEL \/ QUOTA POLICY\r?$/m)
const modelPolicy = modelPolicySections.length === 2 ? modelPolicySections[1].split(/\r?\n## /)[0] : ''
const requiredModelPolicyMarkers = [
  'MODEL_POLICY_DEFAULT = GPT-6 Luna / Medium',
  'MODEL_POLICY_LUNA =',
  'MODEL_POLICY_SOL =',
  'MODEL_POLICY_ASTRA =',
  'MODEL_POLICY_GPT56 =',
  'MODEL_POLICY_FAST =',
  'MODEL_POLICY_EFFORT =',
  'MODEL_POLICY_SUBAGENTS =',
  'MODEL_POLICY_CONTEXT =',
]
const requiredModelPolicySemantics = [
  [/MODEL_POLICY_DEFAULT\s*=\s*GPT-6 Luna\s*\/\s*Medium/i, 'Luna/Medium is the project default'],
  [/MODEL_POLICY_ASTRA\s*=.*jamais par défaut.*autorisation humaine explicite et fraîche/is, 'Astra is exceptional and requires fresh human authorization'],
  [/MODEL_POLICY_FAST\s*=.*sauf demande humaine explicite/is, 'Fast requires an explicit human request'],
  [/MODEL_POLICY_EFFORT\s*=.*Medium par défaut.*High.*xhigh\/max/is, 'effort levels preserve Medium default and restrict higher effort'],
  [/MODEL_POLICY_SUBAGENTS\s*=.*aucun par défaut.*sous-problème indépendant.*valeur nette/is, 'subagents are not default and require independent net value'],
]
if (!modelPolicy) fail('AGENTS.md must contain exactly one CODEX MODEL / QUOTA POLICY section')
else for (const marker of requiredModelPolicyMarkers) {
  if (!modelPolicy.includes(marker)) fail(`AGENTS.md model/quota policy is missing an essential marker: ${marker}`)
}
if (modelPolicy) for (const [pattern, description] of requiredModelPolicySemantics) {
  if (!pattern.test(modelPolicy)) fail(`AGENTS.md model/quota policy does not preserve the essential rule: ${description}`)
}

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
console.log(`ROOT_MODE: ${rootMode ?? '(unverified)'}`)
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
console.log('Not evaluated: visual conformity, COVERED semantics, product/DA decisions, human validation, and PRE_COMMIT_COMPLIANCE verdict. A passing check does not authorize staging/commit/push.')
