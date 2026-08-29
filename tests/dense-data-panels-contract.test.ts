import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const projectRoot = resolve(import.meta.dirname, '..')
const styles = readFileSync(resolve(projectRoot, 'src/style.css'), 'utf8')

function cssRule(selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = styles.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\}`, 'm'))
  assert.ok(match, `missing ${selector}`)
  return match[1]
}

test('stat-board siblings use the structural spacing token exactly once', () => {
  const statsList = cssRule('.stats-list')
  const characteristicPanel = cssRule('.characteristic-panel-content')
  assert.match(statsList, /gap:\s*var\(--dc-space-panel\);/)
  assert.match(characteristicPanel, /gap:\s*var\(--dc-space-panel\);/)
  assert.doesNotMatch(styles, /\.stat-board-group\s*\+\s*\.stat-board-group\s*\{[\s\S]*?margin-top\s*:/)
  assert.match(styles, /\.stat-group\s*\+\s*\.stat-group:not\(\.stat-board-group\)\s*\{[\s\S]*?margin-top:\s*8px;/)
})

test('the four dense-stat panels retain content-driven row geometry', () => {
  const overview = cssRule('.overview-stats-card')
  const boards = cssRule('.stat-board-group')
  const overviewColumns = cssRule('.overview-stats-column')
  const boardColumns = cssRule('.stat-board-column')

  assert.match(overview, /grid-template-columns:\s*repeat\(2, minmax\(0, 1fr\)\);/)
  assert.match(overview, /gap:\s*4px 16px;/)
  assert.match(boards, /padding:\s*8px;/)
  assert.match(overviewColumns, /gap:\s*4px;/)
  assert.match(boardColumns, /gap:\s*4px;/)
  assert.doesNotMatch(overview, /(?:min-)?height\s*:/)
  assert.doesNotMatch(boards, /(?:min-)?height\s*:/)
})
