import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const projectRoot = resolve(import.meta.dirname, '..')
const packageRoot = resolve(projectRoot, 'packages/dofus-companion-ui/src')
const sourceExtensions = new Set(['.ts', '.vue', '.css'])

function sourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = resolve(directory, entry.name)
    if (entry.isDirectory()) return sourceFiles(path)
    return sourceExtensions.has(entry.name.slice(entry.name.lastIndexOf('.'))) ? [path] : []
  })
}

const violations = []
for (const path of sourceFiles(packageRoot)) {
  const source = readFileSync(path, 'utf8')
  const forbidden = [
    /(?:from\s*|import\s*\()['"][^'"]*(?:^|[/\\])src(?:[/\\]|$)/i,
    /(?:from\s*|import\s*\()['"](?:@\/|@buildplanner\/|buildplanner\/)/i,
    /@import\s+(?:url\()?['"][^'"]*(?:^|[/\\])src(?:[/\\]|$)/i,
    /url\(['"]?(?:file:|[a-z]:[/\\]|\/src[/\\])/i,
    /(?:BuildPlannerLiquidAdapter|\.\.\/\.\.\/\.\.\/src\/)/,
    /\bBuildPlanner\b/,
  ]
  for (const pattern of forbidden) {
    if (pattern.test(source)) violations.push(`${path.slice(projectRoot.length + 1)} — ${pattern}`)
  }
}

if (violations.length) {
  console.error('Dépendance inverse interdite depuis @dofus-companion/ui :')
  for (const violation of violations) console.error(`- ${violation}`)
  process.exitCode = 1
} else {
  console.log('@dofus-companion/ui: aucune dépendance BuildPlanner inverse.')
}
