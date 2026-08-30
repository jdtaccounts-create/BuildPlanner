import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { UI_CATALOG_CONTRACTS } from '../packages/dofus-companion-ui/src/catalog/contracts'
import { RUNTIME_CERTIFICATION_MATRIX } from '../packages/dofus-companion-ui/src/catalog/runtimeCertification'
import { UI_CATALOG } from '../packages/dofus-companion-ui/src/catalog/registry'
import { BUILDPLANNER_COVERED_CONTRACTS } from '../src/adapters/ui/coveredContracts'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')
const commonCss = [
  read('packages/dofus-companion-ui/src/tokens/theme.css'),
  read('packages/dofus-companion-ui/src/materials/frost.css'),
  read('packages/dofus-companion-ui/src/compositions/denseData.css'),
  read('packages/dofus-companion-ui/src/compositions/denseStatReadout.css'),
].join('\n')

const stableIds = UI_CATALOG.filter((entry) => entry.status === 'stable').map((entry) => entry.id).sort()
const deprecatedRoleAliases = [
  '--dc-text',
  '--dc-text-muted',
  '--dc-frost-base',
  '--dc-frost-stacked-base',
  '--dc-frost-selected-base',
  '--dc-frost-rim',
  '--dc-focus',
] as const

test('every stable registry entry owns exactly one runtime certification derived from its contract', () => {
  assert.deepEqual(RUNTIME_CERTIFICATION_MATRIX.map((entry) => entry.componentId).sort(), stableIds)
  for (const entry of RUNTIME_CERTIFICATION_MATRIX) {
    assert.ok(['CERTIFIED', 'FIXED_AND_CERTIFIED', 'BLOCKED_NOT_CERTIFIED'].includes(entry.status))
    assert.ok(entry.selector && entry.implementation)
    assert.ok(entry.foundations.length > 0, `${entry.componentId} has no derived foundation links`)
    for (const link of entry.foundations) {
      assert.match(link.selector, /^\./)
      assert.ok(link.implementation)
      assert.ok(link.foundationId)
    }
  }
  assert.equal(RUNTIME_CERTIFICATION_MATRIX.find((entry) => entry.componentId === 'frost-tooltip')?.status, 'FIXED_AND_CERTIFIED')
  assert.equal(RUNTIME_CERTIFICATION_MATRIX.some((entry) => entry.status === 'BLOCKED_NOT_CERTIFIED'), false)
})

test('the common package stays independent and the catalogue host is only an integration', () => {
  const boundaryGuard = read('scripts/validate-ui-package-boundaries.mjs')
  const validatorConfig = read('design-system.allowlist.json')
  const main = read('src/main.ts')
  const packageIndex = read('packages/dofus-companion-ui/src/index.ts')
  const catalogHarness = read('packages/dofus-companion-ui/src/catalog/UiCatalogHarness.vue')

  assert.match(boundaryGuard, /Dépendance inverse interdite/)
  assert.match(boundaryGuard, /packages\/dofus-companion-ui\/src/)
  assert.match(main, /UiCatalogHarness/)
  assert.doesNotMatch(main, /\bUiCatalog\b(?!Harness)/)
  assert.match(packageIndex, /UiCatalogHarness/)
  assert.match(catalogHarness, /<UiCatalog\s*\/>/)
  assert.doesNotMatch(validatorConfig, /materialAttributeReferencePaths/)
  assert.doesNotMatch(validatorConfig, /runtimeCertification\.ts/)
})

test('stable common recipes and registry entries do not consume deprecated role aliases', () => {
  const recipes = [
    read('packages/dofus-companion-ui/src/materials/frost.css'),
    read('packages/dofus-companion-ui/src/compositions/denseData.css'),
    read('packages/dofus-companion-ui/src/compositions/denseStatReadout.css'),
  ]

  for (const alias of deprecatedRoleAliases) {
    assert.ok(recipes.every((recipe) => !recipe.includes(`var(${alias})`)), `${alias} remains consumed by a stable common recipe`)
  }

  for (const entry of UI_CATALOG.filter((candidate) => candidate.status === 'stable')) {
    for (const tokenRef of entry.tokenRefs) {
      assert.ok(!deprecatedRoleAliases.includes(tokenRef as typeof deprecatedRoleAliases[number]), `${entry.id} still declares ${tokenRef}`)
    }
  }
})

test('the simple teleported tooltip consumes DcTooltip while rich tooltip composition remains legacy', () => {
  const app = read('src/App.vue')
  const material = read('packages/dofus-companion-ui/src/materials/frost.css')
  const legacyStyles = read('src/style.css')

  assert.match(app, /DcTooltip/)
  assert.match(app, /:is="appTooltip\.text\.includes\('\\n'\) \? 'div' : DcTooltip"/)
  assert.match(app, /'frost-tooltip': appTooltip\.text\.includes\('\\n'\)/)
  assert.match(material, /\.dc-frost-tooltip:not\(\.frost-tooltip\) \{[\s\S]*?border: var\(--dc-material-border-width\) solid var\(--dc-gray-040-235\);[\s\S]*?background: var\(--dc-gray-024-243\);/)
  assert.match(legacyStyles, /\.frost-tooltip\.is-rich/)
})

test('each BuildPlanner occurrence already marked COVERED points to the common contract without reverse ownership', () => {
  const certifiedIds = new Set(RUNTIME_CERTIFICATION_MATRIX.map((entry) => entry.componentId))
  for (const occurrence of BUILDPLANNER_COVERED_CONTRACTS) {
    assert.ok(certifiedIds.has(occurrence.contractId), `${occurrence.consumerId}: contract is not package-certified`)
    assert.ok(read(occurrence.sourceFile).includes(occurrence.marker), `${occurrence.consumerId}: no common primitive marker in ${occurrence.sourceFile}`)
  }
})

test('neutral DcAction foreground is isolated from a colored parent while destructive actions consume Danger', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage()
    await page.setContent(`
      <style>${commonCss}</style>
      <section id="colored-parent" style="color: rgb(211 17 91)">
        <button id="action-standard" class="dc-frost-action"><span class="material-icons">more_horiz</span></button>
        <button id="action-dense" class="dc-frost-action dc-frost-action--dense"><span class="material-icons">more_horiz</span></button>
        <button id="action-destructive" class="dc-frost-action dc-frost-action--destructive"><span class="material-icons">delete</span></button>
        <button id="action-destructive-dense" class="dc-frost-action dc-frost-action--dense dc-frost-action--destructive"><span class="material-icons">delete</span></button>
      </section>
    `)

    for (const theme of ['dark', 'light'] as const) {
      const colors = await page.evaluate(`(async () => {
        const root = document.documentElement
        root.dataset.theme = ${JSON.stringify(theme === 'light' ? 'light' : '')}
        root.style.setProperty('--dc-gray-245-005', 'rgb(12 34 56)')
        root.style.setProperty('--dc-danger', 'rgb(78 90 12)')
        await new Promise((resolve) => setTimeout(resolve, 550))
        const read = (id) => {
          const action = document.getElementById(id)
          const glyph = action?.querySelector('.material-icons')
          return { action: getComputedStyle(action).color, glyph: getComputedStyle(glyph).color }
        }
        return {
          parent: getComputedStyle(document.getElementById('colored-parent')).color,
          standard: read('action-standard'),
          dense: read('action-dense'),
          destructive: read('action-destructive'),
          destructiveDense: read('action-destructive-dense'),
        }
      })()`)

      assert.equal(colors.parent, 'rgb(211, 17, 91)', `${theme}: sentinel parent color is active`)
      assert.deepEqual(colors.standard, { action: 'rgb(12, 34, 56)', glyph: 'rgb(12, 34, 56)' }, `${theme}: neutral standard action owns its foreground`)
      assert.deepEqual(colors.dense, { action: 'rgb(12, 34, 56)', glyph: 'rgb(12, 34, 56)' }, `${theme}: neutral dense action owns its foreground`)
      assert.deepEqual(colors.destructive, { action: 'rgb(78, 90, 12)', glyph: 'rgb(78, 90, 12)' }, `${theme}: destructive standard action consumes Danger`)
      assert.deepEqual(colors.destructiveDense, { action: 'rgb(78, 90, 12)', glyph: 'rgb(78, 90, 12)' }, `${theme}: destructive dense action consumes Danger`)
    }
  } finally {
    await browser.close()
  }
})

test('Danger pressed keeps its single Danger rim above every colored Frost profile', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage()
    await page.setContent(`
      <style>${commonCss}</style>
      <button id="neutral" class="dc-frost-panel dc-frost-colored dc-frost-colored--danger dc-frost-colored--pressed dc-frost-colored--radius-action">Neutral</button>
      <button id="tinted" class="dc-frost-panel dc-frost-colored dc-frost-colored--accented dc-frost-colored--tinted dc-frost-colored--danger dc-frost-colored--pressed dc-frost-colored--radius-action">Tinted</button>
      <button id="asserted" class="dc-frost-panel dc-frost-colored dc-frost-colored--accented dc-frost-colored--asserted dc-frost-colored--danger dc-frost-colored--pressed dc-frost-colored--radius-action">Asserted</button>
      <button id="icon-dominant" class="dc-frost-panel dc-frost-colored dc-frost-colored--accented dc-frost-colored--asserted dc-frost-colored--icon-dominant dc-frost-colored--danger dc-frost-colored--pressed dc-frost-colored--radius-action">Icon</button>
      <button id="preset-gradient" class="dc-frost-panel dc-frost-colored dc-frost-colored--accented dc-frost-colored--asserted dc-frost-colored--preset-gradient dc-frost-colored--danger dc-frost-colored--pressed dc-frost-colored--radius-action">Preset</button>
    `)

    for (const theme of ['dark', 'light'] as const) {
      const styles = await page.evaluate(`(async () => {
        const root = document.documentElement
        root.dataset.theme = ${JSON.stringify(theme === 'light' ? 'light' : '')}
        await new Promise((resolve) => setTimeout(resolve, 550))
        return ['neutral', 'tinted', 'asserted', 'icon-dominant', 'preset-gradient'].map((id) => {
          const style = getComputedStyle(document.getElementById(id))
          return { id, border: style.borderTopColor, background: style.backgroundImage, shadow: style.boxShadow }
        })
      })()`)

      const reference = styles[0]
      for (const style of styles) {
        assert.equal(style.border, reference.border, `${theme}/${style.id}: Danger pressed retains the shared rim`)
        assert.equal(style.background, reference.background, `${theme}/${style.id}: Danger pressed retains the shared radial topology`)
        assert.equal((style.background.match(/radial-gradient/g) ?? []).length, 1, `${theme}/${style.id}: one Danger radial only`)
      }
    }
  } finally {
    await browser.close()
  }
})

test('stable DcColoredFrost resolves its Frost and Danger foundations in both themes', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage()
    await page.setContent(`
      <style>${commonCss}</style>
      <button id="tinted" class="dc-frost-panel dc-frost-colored dc-frost-colored--accented dc-frost-colored--tinted">Tinted</button>
      <button id="asserted" class="dc-frost-panel dc-frost-colored dc-frost-colored--accented dc-frost-colored--asserted">Asserted</button>
      <button id="preset" class="dc-frost-panel dc-frost-colored dc-frost-colored--accented dc-frost-colored--asserted dc-frost-colored--preset-gradient">Preset</button>
      <button id="danger" class="dc-frost-panel dc-frost-colored dc-frost-colored--accented dc-frost-colored--asserted dc-frost-colored--preset-gradient dc-frost-colored--danger">Danger</button>
    `)

    for (const theme of ['dark', 'light'] as const) {
      await page.evaluate(() => document.activeElement instanceof HTMLElement && document.activeElement.blur())
      const result = await page.evaluate(`(async () => {
        const root = document.documentElement
        root.dataset.theme = ${JSON.stringify(theme === 'light' ? 'light' : '')}
        root.style.setProperty('--dc-frost-colored-base', 'rgb(1 222 137)')
        root.style.setProperty('--dc-accent-color-1', 'rgb(45 80 160)')
        root.style.setProperty('--dc-accent-color-2', 'rgb(90 120 190)')
        root.style.setProperty('--dc-accent-color-3', 'rgb(140 160 210)')
        root.style.setProperty('--dc-danger', 'rgb(200 111 3)')
        await new Promise((resolve) => setTimeout(resolve, 550))
        const read = (id) => {
          const element = document.getElementById(id)
          const style = getComputedStyle(element)
          return { border: style.borderTopColor, background: style.backgroundImage, backgroundColor: style.backgroundColor }
        }
        const beforeFocus = read('danger')
        root.style.setProperty('--dc-danger', 'rgb(17 31 201)')
        await new Promise((resolve) => setTimeout(resolve, 550))
        return {
          tinted: read('tinted'),
          asserted: read('asserted'),
          preset: read('preset'),
          danger: beforeFocus,
          mutatedDanger: read('danger'),
        }
      })()`)

      assert.equal(result.tinted.backgroundColor, 'rgb(1, 222, 137)', `${theme}: tinted consumes the shared opaque pigment`)
      assert.equal(result.asserted.backgroundColor, 'rgb(1, 222, 137)', `${theme}: asserted consumes the shared opaque pigment`)
      assert.match(result.preset.background, /radial-gradient/g, `${theme}: preset keeps its resolved topology outside Danger`)
      assert.equal((result.preset.background.match(/radial-gradient/g) ?? []).length, 3, `${theme}: preset owns exactly three radials outside Danger`)
      assert.notEqual(result.mutatedDanger.background, result.danger.background, `${theme}: Danger consumes its semantic pigment`)
      assert.notEqual(result.mutatedDanger.border, result.danger.border, `${theme}: Danger rim consumes its semantic pigment`)
      assert.equal((result.danger.background.match(/radial-gradient/g) ?? []).length, 1, `${theme}: Danger masks the preset topology`)
    }
  } finally {
    await browser.close()
  }
})

test('mutation sentinels prove common Frost foundations reach the rendered contract DOM in dark and light', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage()
    await page.setContent(`
      <style>${commonCss}</style>
      <button id="action" class="dc-frost-action">A</button>
      <button id="action-dense" class="dc-frost-action dc-frost-action--dense">A</button>
      <button id="action-active" class="dc-frost-action q-btn--active">A</button>
      <button id="action-disabled" class="dc-frost-action q-btn--disabled" disabled>A</button>
      <button id="danger" class="dc-frost-action dc-frost-action--destructive">D</button>
      <button id="action-colored" class="dc-frost-panel dc-frost-colored dc-frost-colored--danger dc-frost-colored--pressable dc-frost-colored--radius-compact dc-frost-colored-action dc-frost-action--text dc-frost-action--dense"><span class="material-icons">error_outline</span><span>Conditions (1)</span></button>
      <section id="panel" class="dc-frost-panel">P</section>
      <section id="overlay" class="dc-frost-panel dc-frost-overlay">O</section>
      <input id="search" class="dc-frost-field--search" value="S">
      <input id="text" class="dc-frost-field--text" value="Nom">
      <input id="number" class="dc-frost-field--number-dense" value="995">
      <div id="segmented" class="dc-segmented-choice" style="--dc-frost-colored-accent: rgb(26 184 255)">
        <button id="segmented-inactive" class="dc-segmented-choice__option">A</button>
        <button id="segmented-selected" class="dc-segmented-choice__option dc-segmented-choice__option--selected" style="--dc-frost-colored-accent: rgb(26 184 255)">B</button>
      </div>
      <label id="labelled-number" class="dc-compact-labeled-number"><span id="labelled-number-label" class="dc-compact-labeled-number__label">Niveau</span><input id="labelled-number-input" value="200"></label>
      <button id="compact" class="dc-frost-compact-button">Terre</button>
      <button id="compact-stacked" class="dc-frost-compact-button dc-frost-depth-stacked">C</button>
      <button id="compact-selected" class="dc-frost-compact-button" aria-pressed="true">C</button>
      <button id="compact-disabled" class="dc-frost-compact-button" disabled>C</button>
      <button id="menu-action" class="dc-menu-action"><span class="material-icons">restart_alt</span><span class="dc-menu-action__label">Action</span></button>
      <button id="menu-action-active" class="dc-menu-action"><span class="material-icons">restart_alt</span><span class="dc-menu-action__label">Action</span></button>
      <button id="menu-action-danger" class="dc-menu-action dc-menu-action--destructive"><span class="material-icons">delete</span><span class="dc-menu-action__label">Supprimer</span></button>
      <button id="menu-action-disabled" class="dc-menu-action" disabled>Indisponible</button>
      <div id="rack" class="dc-frost-panel dc-frost-compact-rack">R</div>
      <div id="tooltip" class="dc-frost-tooltip dc-frost-panel">T</div>
      <span id="dense-heading" class="dc-dense-data-heading">Heading</span>
      <span id="dense-label" class="dc-dense-data-label">Label</span>
      <strong id="dense-value" class="dc-dense-data-value">995</strong>
      <span id="dense-footer" class="dc-dense-data-footer-label">Footer</span>
      <strong id="dense-budget" class="dc-dense-data-budget">0 / 995</strong>
    `)

    for (const theme of ['dark', 'light'] as const) {
      const result = await page.evaluate(`(async () => {
        const theme = ${JSON.stringify(theme)}
        const root = document.documentElement
        for (const token of ['--dc-gray-024-243', '--dc-gray-040-235', '--dc-gray-030-240', '--dc-gray-050-230', '--dc-gray-245-005', '--dc-gray-165-045', '--dc-gray-255-000', '--dc-danger', '--dc-disabled-opacity', '--dc-radius-action', '--dc-radius-compact', '--dc-type-label', '--dc-type-content']) root.style.removeProperty(token)
        root.dataset.theme = theme === 'light' ? 'light' : ''
        root.dataset.dcInputModality = 'keyboard'
        document.activeElement?.blur()
        const readStyle = (id) => {
          const style = getComputedStyle(document.getElementById(id))
          return {
            background: style.backgroundColor,
            border: style.borderTopColor,
            radius: style.borderTopLeftRadius,
            opacity: style.opacity,
            color: style.color,
            fontSize: style.fontSize,
            fontWeight: style.fontWeight,
            fontFamily: style.fontFamily,
            lineHeight: style.lineHeight,
            height: style.height,
            numeric: style.fontVariantNumeric,
            transitionProperty: style.transitionProperty,
            transitionDuration: style.transitionDuration,
            transitionTimingFunction: style.transitionTimingFunction,
          }
        }
        const settle = () => new Promise((resolve) => setTimeout(resolve, 550))
        await settle()
        const before = {
          panel: readStyle('panel'), overlay: readStyle('overlay'), action: readStyle('action'), actionActive: readStyle('action-active'), danger: readStyle('danger'), actionColored: readStyle('action-colored'), search: readStyle('search'), text: readStyle('text'), number: readStyle('number'), segmented: readStyle('segmented'), segmentedSelected: readStyle('segmented-selected'), labelledNumber: readStyle('labelled-number'), labelledNumberLabel: readStyle('labelled-number-label'), labelledNumberInput: readStyle('labelled-number-input'), compact: readStyle('compact'), stacked: readStyle('compact-stacked'), compactSelected: readStyle('compact-selected'), rack: readStyle('rack'), tooltip: readStyle('tooltip'), menuAction: readStyle('menu-action'), denseHeading: readStyle('dense-heading'), denseLabel: readStyle('dense-label'), denseValue: readStyle('dense-value'), denseFooter: readStyle('dense-footer'), denseBudget: readStyle('dense-budget'),
        }
        root.style.setProperty('--dc-gray-024-243', 'rgb(1 222 137)')
        await settle()
        const frostBase = ['panel', 'action', 'search', 'text', 'number', 'segmented', 'labelled-number', 'compact', 'rack', 'tooltip', 'menu-action'].map(readStyle)
        root.style.setProperty('--dc-gray-040-235', 'rgb(222 1 137)')
        await settle()
        const rim = ['panel', 'overlay', 'action', 'search', 'text', 'number', 'labelled-number', 'compact', 'rack', 'tooltip', 'menu-action'].map(readStyle)
        root.style.setProperty('--dc-frost-colored-base', 'rgb(15 101 211)')
        await settle()
        const segmentedColor = readStyle('segmented-selected')
        root.style.setProperty('--dc-gray-030-240', 'rgb(14 88 201)')
        await settle()
        const stacked = [readStyle('overlay'), readStyle('compact-stacked')]
        root.style.setProperty('--dc-gray-050-230', 'rgb(96 31 200)')
        await settle()
        const selected = [readStyle('action-active'), readStyle('compact-selected')]
        root.style.setProperty('--dc-danger', 'rgb(200 111 3)')
        await settle()
        const danger = [readStyle('danger'), readStyle('menu-action-danger'), readStyle('action-colored')]
        root.style.setProperty('--dc-disabled-opacity', '.37')
        await settle()
        const disabled = [readStyle('action-disabled'), readStyle('compact-disabled'), readStyle('menu-action-disabled')]
        root.style.setProperty('--dc-radius-action', '17px')
        root.style.setProperty('--dc-radius-compact', '9px')
        await settle()
        const radii = [readStyle('panel'), readStyle('action'), readStyle('search'), readStyle('rack'), readStyle('tooltip'), readStyle('number'), readStyle('text'), readStyle('segmented'), readStyle('labelled-number'), readStyle('compact')]
        root.style.setProperty('--dc-control-compact-height', '31px')
        await settle()
        const compactHeights = [readStyle('action-dense'), readStyle('action-colored'), readStyle('text'), readStyle('number'), readStyle('segmented'), readStyle('labelled-number'), readStyle('compact')]
        root.style.setProperty('--dc-type-label', '800 19px/1 Arial')
        root.style.setProperty('--dc-type-content', '700 18px/1 Arial')
        await settle()
        const typography = [readStyle('action'), readStyle('action-colored'), readStyle('search'), readStyle('text'), readStyle('number'), readStyle('tooltip'), readStyle('labelled-number-label'), readStyle('labelled-number-input'), readStyle('dense-heading'), readStyle('dense-label'), readStyle('dense-value'), readStyle('dense-footer'), readStyle('dense-budget'), readStyle('compact')]
        root.style.setProperty('--dc-gray-245-005', 'rgb(10 88 188)')
        root.style.setProperty('--dc-gray-165-045', 'rgb(188 88 10)')
        await settle()
        const denseData = { heading: readStyle('dense-heading'), label: readStyle('dense-label'), value: readStyle('dense-value'), footer: readStyle('dense-footer'), budget: readStyle('dense-budget') }
        document.getElementById('action')?.focus()
        const actionFocusVisible = document.getElementById('action')?.matches(':focus-visible')
        const actionFocusBorder = readStyle('action').border
        document.getElementById('number')?.focus()
        const fieldFocusVisible = document.getElementById('number')?.matches(':focus-visible')
        const fieldFocusBorder = readStyle('number').border
        root.style.setProperty('--dc-gray-255-000', 'rgb(4 55 211)')
        await settle()
        const numberFocusBorder = readStyle('number').border
        document.getElementById('action')?.focus()
        await settle()
        const focus = { action: readStyle('action').border, number: numberFocusBorder, actionFocusVisible, fieldFocusVisible, actionFocusBorder, fieldFocusBorder }
        root.style.setProperty('--dc-menu-action-transition-duration', '347ms')
        root.style.setProperty('--dc-menu-action-transition-easing', 'linear')
        await settle()
        const menuTransition = readStyle('menu-action')
        return { before, frostBase, rim, segmentedColor, stacked, selected, danger, disabled, radii, compactHeights, typography, denseData, focus, menuTransition }
      })()`)

      const frostBaseBefore = [result.before.panel, result.before.action, result.before.search, result.before.text, result.before.number, result.before.segmented, result.before.labelledNumber, result.before.compact, result.before.rack, result.before.tooltip, result.before.menuAction]
      const rimBefore = [result.before.panel, result.before.overlay, result.before.action, result.before.search, result.before.text, result.before.number, result.before.labelledNumber, result.before.compact, result.before.rack, result.before.tooltip, result.before.menuAction]
      assert.ok(result.frostBase.every((style, index) => style.background !== frostBaseBefore[index].background), `${theme}: Frost base reaches every declared direct consumer: ${JSON.stringify({ before: frostBaseBefore, after: result.frostBase })}`)
      assert.ok(result.rim.every((style, index) => style.border !== rimBefore[index].border), `${theme}: Frost rim reaches every declared direct consumer`)
      assert.equal(result.segmentedColor.background, 'rgb(15, 101, 211)', `${theme}: segmented selected option consumes the shared colored Frost pigment`)
      assert.equal(result.stacked[1].background, 'rgb(14, 88, 201)', `${theme}: stacked compact consumer mutates`)
      assert.notEqual(result.stacked[0].background, result.before.overlay.background, `${theme}: Frost Overlay stacked pigment mutates`)
      assert.ok(result.selected[0].background !== result.before.actionActive.background && result.selected[1].background !== result.before.compactSelected.background)
      assert.ok(result.danger.every((style) => style.color !== result.before.danger.color))
      assert.deepEqual(result.disabled.map((style) => style.opacity), ['0.37', '0.37', '0.37'])
      assert.deepEqual(result.radii.slice(0, 5).map((style) => style.radius), ['17px', '17px', '17px', '17px', '17px'])
      assert.deepEqual(result.radii.slice(5).map((style) => style.radius), ['9px', '9px', '9px', '9px', '9px'])
      assert.deepEqual(result.compactHeights.map((style) => style.height), ['31px', '31px', '31px', '31px', '31px', '31px', '31px'], `${theme}: the compact control-height foundation reaches every covered compact primitive`)
      assert.equal(result.typography[0].fontSize, '19px')
      assert.ok(result.typography.slice(1, 8).every((style) => style.fontSize === '18px'))
      assert.equal(result.typography[8].fontSize, '19px')
      assert.ok(result.typography.slice(9).every((style) => style.fontSize === '18px'))
      assert.equal(result.typography.at(-1).fontWeight, '700')
      assert.match(result.typography.at(-1).fontFamily, /Arial/)
      assert.equal(result.typography.at(-1).lineHeight, '18px')
      assert.ok(result.typography.every((style) => style.numeric.includes('tabular-nums')))
      assert.equal(result.denseData.heading.color, 'rgb(10, 88, 188)')
      assert.equal(result.denseData.label.color, 'rgb(188, 88, 10)')
      assert.equal(result.denseData.footer.color, 'rgb(188, 88, 10)')
      assert.equal(result.denseData.value.color, 'rgb(10, 88, 188)')
      assert.equal(result.denseData.budget.color, 'rgb(10, 88, 188)')
      assert.equal(result.focus.actionFocusVisible, true)
      assert.equal(result.focus.fieldFocusVisible, true)
      assert.equal(result.focus.action, 'rgb(4, 55, 211)')
      assert.equal(result.focus.number, 'rgb(4, 55, 211)')
      assert.equal(result.menuTransition.transitionDuration, '0.347s')
      assert.equal(result.menuTransition.transitionTimingFunction, 'linear')
      assert.equal(result.menuTransition.transitionProperty, 'background-color, border-color, color, opacity')
    }
  } finally {
    await browser.close()
  }
})

test('the runtime matrix remains tied to the catalog contract source rather than a copied foundation list', () => {
  const linesByFoundation = new Map<string, number>()
  for (const lines of Object.values(UI_CATALOG_CONTRACTS)) {
    for (const line of lines) if (line.foundationId) linesByFoundation.set(line.foundationId, (linesByFoundation.get(line.foundationId) || 0) + 1)
  }
  for (const entry of RUNTIME_CERTIFICATION_MATRIX) {
    for (const link of entry.foundations) assert.ok(linesByFoundation.has(link.foundationId), `${entry.componentId}/${link.foundationId} is not declared by a catalog contract`)
  }
})
