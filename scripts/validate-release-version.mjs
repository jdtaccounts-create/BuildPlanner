import fs from 'node:fs'

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'))
const packageJson = readJson('package.json')
const packageLock = readJson('package-lock.json')
const tauriConfig = readJson('src-tauri/tauri.conf.json')

const cargoTomlLines = fs.readFileSync('src-tauri/Cargo.toml', 'utf8').split(/\r?\n/)
const packageSectionStart = cargoTomlLines.findIndex((line) => line.trim() === '[package]')
const packageSectionEnd = cargoTomlLines.findIndex(
  (line, index) => index > packageSectionStart && /^\s*\[/.test(line),
)
const packageSection = cargoTomlLines.slice(
  packageSectionStart + 1,
  packageSectionEnd === -1 ? undefined : packageSectionEnd,
)
const cargoVersionLine = packageSection.find((line) => /^\s*version\s*=/.test(line))
const cargoVersion = cargoVersionLine?.match(/^\s*version\s*=\s*"([^"]+)"/)?.[1]

const cargoLockLines = fs.readFileSync('src-tauri/Cargo.lock', 'utf8').split(/\r?\n/)
const cargoPackageLine = cargoLockLines.findIndex((line) => line.trim() === 'name = "buildplanner"')
const cargoLockVersion = cargoLockLines[cargoPackageLine + 1]
  ?.match(/^\s*version\s*=\s*"([^"]+)"\s*$/)?.[1]

const versions = {
  'package.json': packageJson.version,
  'package-lock.json': packageLock.version,
  'package-lock.json packages[""]': packageLock.packages?.['']?.version,
  'src-tauri/Cargo.toml': cargoVersion,
  'src-tauri/Cargo.lock': cargoLockVersion,
  'src-tauri/tauri.conf.json': tauriConfig.version,
}
const missing = Object.entries(versions).filter(([, version]) => !version)
if (missing.length > 0) {
  throw new Error(`Could not read version from: ${missing.map(([file]) => file).join(', ')}`)
}

const distinctVersions = new Set(Object.values(versions))
if (distinctVersions.size !== 1) {
  throw new Error(`Application version mismatch: ${JSON.stringify(versions)}`)
}

const version = packageJson.version
const releaseTag = process.env.RELEASE_TAG
if (releaseTag && releaseTag !== `v${version}`) {
  throw new Error(`Release tag ${releaseTag} must match application version v${version}.`)
}

console.log(`BuildPlanner version metadata valid: ${version}${releaseTag ? ` (${releaseTag})` : ''}`)
