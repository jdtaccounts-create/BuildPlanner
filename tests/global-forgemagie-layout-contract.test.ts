import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const projectRoot = resolve(import.meta.dirname, '..')
const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')
const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

function cssRule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = styles.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\}`, 'm'))
  assert.ok(match, `missing ${selector}`)
  return match[1]
}

test('global forgemagie keeps only its content viewport after title removal', () => {
  const section = app.match(/<DcFrostPanel class="stat-group global-forgemagie-panel">([\s\S]*?)<\/DcFrostPanel>/)?.[1] ?? ''
  const panel = cssRule('.global-forgemagie-panel')

  assert.doesNotMatch(section, /<h3>\s*Forgemagie globale\s*<\/h3>/)
  assert.match(panel, /grid-template-rows:\s*minmax\(0, 1fr\);/)
  assert.match(panel, /gap:\s*0;/)
  assert.doesNotMatch(styles, /\.global-forgemagie-panel\s*>\s*h3\s*\{/)
})
