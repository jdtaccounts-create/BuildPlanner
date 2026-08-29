import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')
const app = read('src/App.vue')
const styles = read('src/style.css')
const tauriConfig = JSON.parse(read('src-tauri/tauri.conf.json'))

test('the frameless Tauri shell gives click-outside dismissal priority over opportunistic interior drag', () => {
  assert.match(app, /import \{ getCurrentWindow, type Window as TauriWindow \} from '@tauri-apps\/api\/window'/)
  assert.match(app, /class="app-shell" @mousedown="handleTauriWindowPointerDown"/)
  assert.match(app, /TAURI_WINDOW_INTERACTIVE_SELECTOR/)
  for (const selector of ['button', 'input', '.slot-card', '.dc-scroll-area', '[role="tooltip"]', '[role="menu"]', '[aria-haspopup]']) {
    assert.match(app, new RegExp(selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  }
  assert.match(app, /event\.target\.closest\(TAURI_WINDOW_INTERACTIVE_SELECTOR\)/)
  assert.match(app, /const hasDismissibleSurfaceOpen = computed\(\(\) => Boolean\(/)
  for (const state of [
    'activeSlotKey.value',
    'searchOpen.value',
    'itemSearchFiltersOpen.value',
    'clearBuildMenuOpen.value',
    'allocationQuickActionsOpen.value',
    'savedBuildMenuOpen.value',
    'exoticCharacteristicPickerOpen.value',
    'buildLibraryOpen.value',
    'conditionIssueDialogOpen.value',
    'buildNameDialogOpen.value',
    'unsavedBuildDialogOpen.value',
    'deleteBuildDialogOpen.value',
    'importBuildDialogOpen.value',
    'activeItemSet.value',
    'pendingItemSetAddition.value',
    'pendingEquipmentReplacement.value',
  ]) {
    assert.match(app, new RegExp(state.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))
  }
  assert.match(app, /function isTauriStructuralShellDragTarget\(target: Element, shell: EventTarget \| null\)/)
  assert.match(app, /target === shell \|\| target\.matches\('\.build-workspace'\)/)
  assert.match(app, /tauriAppWindow\.startDragging\(\)/)
  const dragHandlerStart = app.indexOf('function handleTauriWindowPointerDown')
  const dragHandlerEnd = app.indexOf('async function enableTauriWindowShell', dragHandlerStart)
  assert.ok(dragHandlerStart >= 0 && dragHandlerEnd > dragHandlerStart)
  const dragHandler = app.slice(dragHandlerStart, dragHandlerEnd)
  assert.match(dragHandler, /if \(event\.target\.closest\(TAURI_WINDOW_INTERACTIVE_SELECTOR\)\) return/)
  assert.match(dragHandler, /if \(isTauriStructuralShellDragTarget\(event\.target, event\.currentTarget\)\) \{[\s\S]*?tauriAppWindow\.startDragging\(\)[\s\S]*?return/)
  assert.match(dragHandler, /if \(hasDismissibleSurfaceOpen\.value\) return/)
  assert.ok(
    dragHandler.indexOf('isTauriStructuralShellDragTarget') < dragHandler.indexOf('hasDismissibleSurfaceOpen.value'),
    'The dedicated structural shell region must remain draggable before dismissal priority is considered.',
  )
  assert.doesNotMatch(dragHandler, /preventDefault\(\)|stopPropagation\(\)|startDesktopWindowDrag|finishDesktopWindowDrag/)
  assert.doesNotMatch(app, /data-tauri-drag-region|MutationObserver/)
  assert.match(read('src-tauri/capabilities/default.json'), /"core:window:allow-start-dragging"/)
})

test('the outer Tauri silhouette follows the native maximized state without changing Liquid radii', () => {
  const window = tauriConfig.app.windows[0]
  assert.equal(window.decorations, false)
  assert.equal(window.transparent, true)
  assert.equal(window.shadow, false)
  assert.equal(window.resizable, true)
  assert.match(app, /tauriAppWindow!\.isMaximized\(\)/)
  assert.match(app, /tauriAppWindow\.onResized\(/)
  assert.match(styles, /border-radius: var\(--dc-radius-liquid\);/)
  assert.match(styles, /data-tauri-window-maximized='true'[\s\S]*?border-radius: 0;[\s\S]*?clip-path: none;/)
  assert.doesNotMatch(app, /setZoom|LogicalSize|desktopCanonical|desktop-canonical|canonical-scale/)
})

test('the desktop scene prevents accidental text selection while editors remain selectable', () => {
  assert.match(styles, /body\s*\{[\s\S]*?-webkit-user-select:\s*none;[\s\S]*?user-select:\s*none;/)
  assert.match(styles, /input,\s*\ntextarea,\s*\n\[contenteditable\]:not\(\[contenteditable='false'\]\)\s*\{[\s\S]*?-webkit-user-select:\s*text;[\s\S]*?user-select:\s*text;/)
})
