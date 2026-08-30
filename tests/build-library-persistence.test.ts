import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { createEmptyBuildState } from '../src/domain/build'
import { createBuildLibraryWorkspace, createSavedBuild, normalizeBuildLibraryWorkspace } from '../src/domain/library'
import { BUILD_LIBRARY_STORAGE_KEY, loadBuildLibraryWorkspace, saveBuildLibraryWorkspace } from '../src/data/storage'

const projectRoot = resolve(import.meta.dirname, '..')
const app = readFileSync(resolve(projectRoot, 'src/App.vue'), 'utf8')

class MemoryStorage {
  private readonly values = new Map<string, string>()

  getItem(key: string): string | null {
    return this.values.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    this.values.set(key, value)
  }
}

test('saved builds, active build and tags round-trip through the durable workspace key', async () => {
  const storage = new MemoryStorage()
  const state = { ...createEmptyBuildState(), classKey: 'sram' }
  const saved = createSavedBuild('saved-1', 'Sram Terre', state, '2026-08-29T12:00:00.000Z', ['earth', 'pvm'])
  const workspace = {
    ...createBuildLibraryWorkspace(state),
    activeBuildId: saved.id,
    builds: [saved],
  }

  await saveBuildLibraryWorkspace(workspace, storage)
  const reloaded = normalizeBuildLibraryWorkspace(await loadBuildLibraryWorkspace(storage), createEmptyBuildState())

  assert.equal(reloaded.activeBuildId, 'saved-1')
  assert.equal(reloaded.builds.length, 1)
  assert.equal(reloaded.builds[0]?.name, 'Sram Terre')
  assert.deepEqual(reloaded.builds[0]?.tags, ['earth', 'pvm'])
  assert.equal(reloaded.builds[0]?.state.classKey, 'sram')
  assert.ok(storage.getItem(BUILD_LIBRARY_STORAGE_KEY))
})

test('corrupt and future workspaces are rejected without overwriting their source', async () => {
  for (const serialized of ['{invalid-json', JSON.stringify({ version: 2, builds: [] })]) {
    const storage = new MemoryStorage()
    storage.setItem(BUILD_LIBRARY_STORAGE_KEY, serialized)

    await assert.rejects(loadBuildLibraryWorkspace(storage))
    assert.equal(storage.getItem(BUILD_LIBRARY_STORAGE_KEY), serialized)
  }
})

test('startup hydration blocks empty writes until the durable workspace has been read', () => {
  const saveStart = app.indexOf('function saveWorkspace(): void')
  const mountStart = app.indexOf('onMounted(async () => {')
  const loadWorkspace = app.indexOf('const loadedWorkspace = await loadBuildLibraryWorkspace()', mountStart)
  const hydrate = app.indexOf('buildWorkspaceHydrated = true', loadWorkspace)
  const beforeUnload = app.indexOf("window.addEventListener('beforeunload', persistBuildState)", hydrate)
  const longStartupAwait = app.indexOf('await waitForStartupSharedSync()', mountStart)

  assert.ok(saveStart >= 0)
  assert.match(app.slice(saveStart, app.indexOf('function resetTransientBuildUi', saveStart)), /if \(!buildWorkspaceHydrated\) return/)
  assert.ok(loadWorkspace > mountStart)
  assert.ok(hydrate > loadWorkspace)
  assert.ok(beforeUnload > hydrate)
  assert.ok(longStartupAwait > hydrate)
  assert.doesNotMatch(app, /loadBuildLibraryWorkspace\(\)\.catch\(\(\) => null\)/)
})

test('draft persistence does not update a saved snapshot without the explicit save action', () => {
  const original = createEmptyBuildState()
  const saved = createSavedBuild('saved-1', 'Snapshot', original, '2026-08-29T12:00:00.000Z')
  const changedDraft = { ...original, characterLevel: 199 }
  const workspace = { ...createBuildLibraryWorkspace(changedDraft), activeBuildId: saved.id, builds: [saved] }

  assert.equal(workspace.draft.characterLevel, 199)
  assert.equal(workspace.builds[0]?.state.characterLevel, original.characterLevel)
})
