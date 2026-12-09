import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'
import { getBuildPlannerRootMode, getExpectedBuildPlannerRootDescription } from './buildplanner-root.mjs'

const packageName = '@dofus-companion/ui'
const requiredDocuments = [
  'AGENTS.md',
  'PROJECT_STATE.md',
  'BUILDPLANNER_PRODUCT_ROADMAP.md',
  'FRONTEND_IMPLEMENTATION_STATUS.md',
  'docs/AGENT_OPERATING_MODEL.md',
]

function command(commandName, args, cwd) {
  try {
    return execFileSync(commandName, args, {
      cwd,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trimEnd()
  } catch {
    return null
  }
}

function isLocalReference(value) {
  return /^(?:workspace:|file:|link:|packages[\\/])/i.test(value ?? '')
}

function gitStatus(root) {
  const output = command('git', ['status', '--porcelain=v1', '--untracked-files=normal'], root)
  const lines = output ? output.split(/\r?\n/).filter(Boolean) : []
  const entries = lines.map((line) => ({ line, xy: line.slice(0, 2) }))
  return {
    staged: entries.filter(({ xy }) => xy !== '??' && 'MADRCUT'.includes(xy[0])).map(({ line }) => line),
    dirty: entries.filter(({ xy }) => xy !== '??' && 'MADRCUT'.includes(xy[1])).map(({ line }) => line),
    untracked: entries.filter(({ xy }) => xy === '??').map(({ line }) => line),
  }
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

function shaFrom(value) {
  return value?.match(/#([a-f\d]{40})\b/i)?.[1].toLowerCase() ?? null
}

const cwd = process.cwd()
const gitRoot = command('git', ['rev-parse', '--show-toplevel'], cwd)
const root = gitRoot ? resolve(gitRoot) : cwd
const rootMode = gitRoot ? getBuildPlannerRootMode(root) : null
const manifestPath = resolve(root, 'package.json')
const lockPath = resolve(root, 'package-lock.json')
const manifest = existsSync(manifestPath) ? readJson(manifestPath) : null
const lock = existsSync(lockPath) ? readJson(lockPath) : null
const dependency = manifest?.dependencies?.[packageName] ?? null
const lockEntry = lock?.packages?.[`node_modules/${packageName}`] ?? null
const upstream = gitRoot ? command('git', ['rev-parse', '--abbrev-ref', '--symbolic-full-name', '@{upstream}'], root) : null
const aheadBehind = upstream ? command('git', ['rev-list', '--left-right', '--count', '@{upstream}...HEAD'], root) : null
const status = gitRoot ? gitStatus(root) : { staged: [], dirty: [], untracked: [] }
const agentsPath = resolve(root, 'AGENTS.md')
const agents = existsSync(agentsPath) ? readFileSync(agentsPath, 'utf8') : ''
const modelPolicySections = agents.split(/^## CODEX MODEL \/ QUOTA POLICY\r?$/m)
const modelPolicy = modelPolicySections.length === 2 ? modelPolicySections[1].split(/\r?\n## /)[0] : ''
const requiredModelPolicyMarkers = [
  'MODEL_POLICY_DEFAULT = GPT-6 Luna / Medium',
  'MODEL_POLICY_SOL =',
  'MODEL_POLICY_ASTRA =',
  'MODEL_POLICY_GPT56 =',
  'MODEL_POLICY_FAST =',
  'MODEL_POLICY_EFFORT =',
  'MODEL_POLICY_SUBAGENTS =',
  'MODEL_POLICY_CONTEXT =',
]

let installedPackage = null
try {
  const require = createRequire(import.meta.url)
  installedPackage = require.resolve(`${packageName}/package.json`, { paths: [root] })
} catch {
  installedPackage = null
}

const checks = [
  ['git root is canonical or a verified Cloud BuildPlanner checkout', Boolean(rootMode)],
  ['AGENTS.md exists', existsSync(resolve(root, 'AGENTS.md'))],
  ['mandatory pre-commit compliance gate is documented', /^## PRE-COMMIT COMPLIANCE GATE — OBLIGATOIRE\r?$/m.test(agents)],
  ['model and quota policy is documented', Boolean(modelPolicy) && requiredModelPolicyMarkers.every((marker) => modelPolicy.includes(marker))],
  ['PROJECT_STATE.md exists', existsSync(resolve(root, 'PROJECT_STATE.md'))],
  ['master product roadmap exists', existsSync(resolve(root, 'BUILDPLANNER_PRODUCT_ROADMAP.md'))],
  ['BuildPlanner frontend status exists', existsSync(resolve(root, 'FRONTEND_IMPLEMENTATION_STATUS.md'))],
  ['agent operating model exists', existsSync(resolve(root, 'docs/AGENT_OPERATING_MODEL.md'))],
  ['UI dependency is external', Boolean(dependency) && !isLocalReference(dependency)],
  ['UI lock resolution is external', Boolean(lockEntry) && lockEntry.link !== true && !isLocalReference(lockEntry.resolved)],
  ['legacy embedded UI workspace is absent', !existsSync(resolve(root, 'packages/dofus-companion-ui'))],
]

console.log('BuildPlanner agent startup check (read-only)')
console.log(`EXPECTED_ROOT: ${getExpectedBuildPlannerRootDescription()}`)
console.log(`ACTUAL_GIT_ROOT: ${gitRoot ?? '(not a Git repository)'}`)
console.log(`ROOT_MODE: ${rootMode ?? '(unverified)'}`)
console.log(`CWD: ${cwd}`)
console.log(`BRANCH: ${gitRoot ? command('git', ['branch', '--show-current'], root) ?? '(detached)' : '(unavailable)'}`)
console.log(`HEAD: ${gitRoot ? command('git', ['rev-parse', 'HEAD'], root) ?? '(unavailable)' : '(unavailable)'}`)
console.log(`UPSTREAM: ${upstream ?? '(unavailable)'}`)
console.log(`AHEAD_BEHIND: ${aheadBehind ?? '(unavailable without a local upstream ref)'}`)
console.log(`STAGED: ${status.staged.length}`)
console.log(`TRACKED_DIRTY: ${status.dirty.length}`)
console.log(`UNTRACKED: ${status.untracked.length}`)
for (const line of status.untracked.slice(0, 20)) console.log(`  ${line}`)
if (status.untracked.length > 20) console.log(`  … ${status.untracked.length - 20} additional untracked path(s)`)
console.log(`UI_PACKAGE_RESOLVED: ${installedPackage ?? '(not resolvable)'}`)
console.log(`UI_DEPENDENCY: ${dependency ?? '(missing)'}`)
console.log(`UI_GIT_SHA_PACKAGE: ${shaFrom(dependency) ?? '(not found)'}`)
console.log(`UI_GIT_SHA_LOCK: ${shaFrom(lockEntry?.resolved) ?? '(not found)'}`)
console.log('REQUIRED_DOCUMENTS:')
for (const document of requiredDocuments) console.log(`  ${existsSync(resolve(root, document)) ? 'OK' : 'MISSING'} ${document}`)
console.log('READING_ORDER: AGENTS.md -> agent:startup -> PROJECT_STATE.md -> roadmap -> specialized source')
console.log('GOVERNANCE_GUARDS: agent:startup and governance:check are expected npm scripts')
console.log('PRE_COMMIT_GATE: mandatory; read AGENTS.md > PRE-COMMIT COMPLIANCE GATE — OBLIGATOIRE')
console.log('GIT_AUTHORIZATION: fresh human authorization AFTER the gate verdict; startup does not certify READY or authorize staging/commit/push')
console.log('MODEL_POLICY: GPT-6 Luna / Medium default; Sol only for justified complexity; Astra requires fresh human approval; Fast only by explicit human request')
console.log('MODEL_SELECTION: human-controlled in Codex UI; startup does not inspect or change the active model/effort')
console.log('CHECKS:')
for (const [label, passed] of checks) console.log(`  ${passed ? 'PASS' : 'FAIL'} ${label}`)

if (checks.some(([, passed]) => !passed)) process.exitCode = 1
