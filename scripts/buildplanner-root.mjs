import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { isAbsolute, relative, resolve, sep } from 'node:path'

const expectedWindowsRoot = 'D:\\GitHub\\BuildPlanner'
const expectedCloudWorkspace = '/workspace'
const expectedRepository = 'https://github.com/jdtaccounts-create/buildplanner'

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
  return resolve(left).replaceAll('\\', '/').toLowerCase()
    === resolve(right).replaceAll('\\', '/').toLowerCase()
}

function normalizeRepositoryUrl(value) {
  return value
    ?.trim()
    .replace(/^git@github\.com:/i, 'https://github.com/')
    .replace(/^ssh:\/\/git@github\.com\//i, 'https://github.com/')
    .replace(/\/+$/, '')
    .replace(/\.git$/i, '')
    .toLowerCase() ?? null
}

function isVerifiedCloudCheckout(root) {
  if (process.platform !== 'linux' || !process.env.CODEX_ENVIRONMENT_ID) return false

  const cloudRelativePath = relative(expectedCloudWorkspace, resolve(root))
  if (
    !cloudRelativePath
    || cloudRelativePath === '..'
    || cloudRelativePath.startsWith(`..${sep}`)
    || isAbsolute(cloudRelativePath)
  ) return false

  const manifestPath = resolve(root, 'package.json')
  if (!existsSync(manifestPath)) return false

  try {
    if (JSON.parse(readFileSync(manifestPath, 'utf8')).name !== 'buildplanner') return false
  } catch {
    return false
  }

  const repositoryUrl = command('git', ['remote', 'get-url', 'origin'], root)
  return normalizeRepositoryUrl(repositoryUrl) === expectedRepository
}

export function getBuildPlannerRootMode(root) {
  if (!root) return null
  if (process.platform === 'win32' && sameWindowsPath(root, expectedWindowsRoot)) return 'canonical Windows checkout'
  if (isVerifiedCloudCheckout(root)) return 'verified Codex Cloud checkout'
  return null
}

export function getExpectedBuildPlannerRootDescription() {
  return `${expectedWindowsRoot} on Windows, or a verified Codex Cloud checkout under ${expectedCloudWorkspace}`
}
