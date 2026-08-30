import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { test } from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')

test('Conditions and global forgemagie use the stable common scroll in their canonical gaps', () => {
  const app = read('src/App.vue')
  assert.match(app, /<DcScrollArea class="condition-issues-list" axis="vertical" :gap="14" label="Liste des problèmes de conditions">/)
  assert.match(app, /<DcScrollArea ref="globalForgemagieScrollArea" class="global-forgemagie-scroll" axis="vertical" :gap="8" label="Bonus de forgemagie globale">/)
  assert.equal((app.match(/<DcScrollArea/g) ?? []).length, 2)
})
