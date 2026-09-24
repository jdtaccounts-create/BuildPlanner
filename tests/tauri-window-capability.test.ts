import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')

test('main-window capability authorizes the frameless window controls', () => {
  const capability = JSON.parse(
    readFileSync(resolve(projectRoot, 'src-tauri/capabilities/default.json'), 'utf8'),
  ) as { windows?: string[]; permissions?: string[] }

  assert.ok(capability.windows?.includes('main'), 'capability applies to the main window')
  for (const permission of [
    'core:window:allow-minimize',
    'core:window:allow-toggle-maximize',
    'core:window:allow-close',
  ]) {
    assert.ok(capability.permissions?.includes(permission), `missing checked-in permission: ${permission}`)
  }
})
