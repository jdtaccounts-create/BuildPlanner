import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import { chromium } from 'playwright-core'
import { RUNTIME_CERTIFICATION_MATRIX } from '@dofus-companion/ui/catalog'
import { BUILDPLANNER_COVERED_CONTRACTS } from '../src/adapters/ui/coveredContracts'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')
const commonCss = readFileSync(fileURLToPath(import.meta.resolve('@dofus-companion/ui/styles.css')), 'utf8')

const searchCoverageRows = [
  ['Search Item Card — Search globale et par slot', 'COMPOSITION COVERED'],
  ['Search global / choix / filtres, hors Search Item Card certifiée', 'COMPOSITION COVERED'],
] as const

function assertSearchCoverageScope(document: string) {
  // Check current status cells, not historical sentences. Card and bounded
  // Search composition keep separate ownership; neither certifies future scopes.
  const rows = document.split('\n').filter(line => line.startsWith('|')).map(line => line.split('|').map(cell => cell.trim()))
  for (const [scope, expected] of searchCoverageRows) {
    const matches = rows.filter(cells => cells[1] === scope)
    assert.equal(matches.length, 1, `${scope}: one unambiguous status row required`)
    assert.equal(matches[0][2], expected, scope)
  }
}

test('the common package stays independent and the catalogue host is only an integration', () => {
  const main = read('src/main.ts')

  assert.match(main, /UiCatalogHarness/)
  assert.doesNotMatch(main, /\bUiCatalog\b(?!Harness)/)
  assert.match(main, /from '@dofus-companion\/ui'/)
  assert.doesNotMatch(main, /packages\/dofus-companion-ui\/src/)
})

test('the simple teleported tooltip consumes DcTooltip while rich tooltip composition remains legacy', () => {
  const app = read('src/App.vue')
  const legacyStyles = read('src/style.css')

  assert.match(app, /DcTooltip/)
  assert.match(app, /:is="appTooltip\.text\.includes\('\\n'\) \? 'div' : DcTooltip"/)
  assert.match(app, /'frost-tooltip': appTooltip\.text\.includes\('\\n'\)/)
  assert.match(legacyStyles, /\.frost-tooltip\.is-rich/)
})

test('each BuildPlanner occurrence already marked COVERED points to the common contract without reverse ownership', () => {
  const certifiedIds = new Set(RUNTIME_CERTIFICATION_MATRIX.map((entry) => entry.componentId))
  for (const occurrence of BUILDPLANNER_COVERED_CONTRACTS) {
    assert.ok(certifiedIds.has(occurrence.contractId), `${occurrence.consumerId}: contract is not package-certified`)
    assert.ok(read(occurrence.sourceFile).includes(occurrence.marker), `${occurrence.consumerId}: no common primitive marker in ${occurrence.sourceFile}`)
  }
})

test('only the autonomous Replace destination chooser owns bounded COMPOSITION COVERED status', () => {
  const replace = BUILDPLANNER_COVERED_CONTRACTS.filter(({ consumerId }) => consumerId.startsWith('replace-destination-chooser-'))
  assert.deepEqual(replace.map(({ consumerId, contractId }) => [consumerId, contractId]), [
    ['replace-destination-chooser-shell', 'liquid-overlay'],
    ['replace-destination-chooser-close-action', 'frost-action'],
  ])
  const stableIds = new Set(RUNTIME_CERTIFICATION_MATRIX.map(({ componentId }) => componentId))
  for (const { contractId } of replace) assert.ok(stableIds.has(contractId), `${contractId} is a stable runtime contract`)
  assert.doesNotMatch(replace.map(({ contractId }) => contractId).join(' '), /item-card/)

  const app = read('src/App.vue')
  for (const occurrence of replace) assert.equal(app.split(occurrence.marker).length - 1, 1, occurrence.consumerId)
  const status = read('FRONTEND_IMPLEMENTATION_STATUS.md')
  assert.match(status, /^\| Replace — chooser autonome de destination depuis Search globale \(2 anneaux \/ 6 Dofus-Trophées\) \| COMPOSITION COVERED \|/m)
  assert.match(status, /REPLACE_CHOOSER_COMPOSITION = COMPOSITION COVERED/)
  assert.match(status, /REPLACE_COMPOSITION = NOT COVERED/)
  assert.match(status, /^\| Replace global et fiche équipée legacy ; fiches\/cartes dérivées, menus, Conflicts et tooltips riches \| EXPERIMENTAL \/ DEFERRED \|/m)
})

test('Conditions keeps its existing COVERED identities after stable edge-fade recertification', () => {
  const conditions = BUILDPLANNER_COVERED_CONTRACTS.filter((entry) => entry.consumerId.startsWith('character-condition-issues-'))
  assert.deepEqual(conditions.map(({ consumerId, contractId }) => [consumerId, contractId]), [
    ['character-condition-issues-trigger', 'frost-action'],
    ['character-condition-issues-scroll', 'scroll-area'],
    ['character-condition-issues-overlay-shell', 'overlay-dialog'],
  ])
  assert.equal(conditions[1].marker, '<DcScrollArea class="condition-issues-list" visual-cue="edge-fade" label="Liste des problèmes de conditions">')
  const status = read('FRONTEND_IMPLEMENTATION_STATUS.md')
  assert.match(status, /\| Conditions \| COMPOSITION COVERED — RECERTIFIÉE edge-fade \|/)
  assert.ok(status.includes('EDGE_FADE_CONSUMERS_CERTIFICATION_2026-09-05.md'))
})

test('Bonus Pano complete A/B audit keeps its own COVERED ownership after Search promotion', () => {
  const bonus = BUILDPLANNER_COVERED_CONTRACTS.filter(({ consumerId }) => consumerId.startsWith('bonus-pano-'))
  assert.doesNotMatch(bonus.map(({ marker }) => marker).join('\n'), /search-results-scroll-viewport|equipment-choice-card/)
  assert.deepEqual(bonus.map(({ consumerId, contractId }) => [consumerId, contractId]), [
    ['bonus-pano-cards', 'frost-colored'],
    ['bonus-pano-item-shells', 'frost-colored'],
    ['bonus-pano-stat-lines', 'dense-stat-line'],
    ['bonus-pano-scroll-left', 'scroll-area'],
    ['bonus-pano-scroll-right', 'scroll-area'],
  ])
  const app = read('src/App.vue')
  for (const occurrence of bonus) {
    const count = app.split(occurrence.marker).length - 1
    assert.equal(count, occurrence.contractId === 'scroll-area' ? 1 : 2, `${occurrence.consumerId}: both stacks must participate`)
  }
  const status = read('FRONTEND_IMPLEMENTATION_STATUS.md')
  assertSearchCoverageScope(status)
  assert.match(status, /\| Bonus Pano \| COMPOSITION COVERED \|/)
  const audit = read('research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md').split('## Journal historique')[0]
  assert.match(audit, /C2 fermé — fallback typographique neutre/)
  assert.match(audit, /C1 fermé — A CANONIQUE/)
  assert.match(audit, /--dc-state-transition-duration/)
  assert.match(audit, /--dc-state-transition-easing/)
  assert.match(audit, /Secours d'icône de stat/)
  assert.match(audit, /D4 fallback texte d'item[^\n]*B — non bloquant/)
  assert.match(audit, /C3 fermé — initiale discrète canonique/)
  assert.match(audit, /C : aucun élément restant/)
  assert.match(audit, /Attribution corrigée — enregistrement COMPOSITION COVERED/)
  assert.match(audit, /covered-contract-local-override/)
  assert.match(audit, /D : aucun élément restant/)
})

test('Search status guard protects bounded promotion, card coverage and unambiguous scope rows', () => {
  const status = read('FRONTEND_IMPLEMENTATION_STATUS.md')
  assert.doesNotThrow(() => assertSearchCoverageScope(status))
  for (const [scope, expected] of searchCoverageRows) {
    const row = `| ${scope} | ${expected} |`
    const wrong = expected === 'NON COVERED' ? 'COMPOSITION COVERED' : 'NON COVERED'
    assert.throws(() => assertSearchCoverageScope(status.replace(row, `| ${scope} | ${wrong} |`)), assert.AssertionError)
    assert.throws(() => assertSearchCoverageScope(status.split('\n').filter(line => !line.startsWith(row)).join('\n')), assert.AssertionError)
    assert.throws(() => assertSearchCoverageScope(`${status}\n| ${scope} | ${wrong} | conflicting declaration |`), assert.AssertionError)
  }
})

test('bounded Search owns both workspaces and scrolls without duplicating cards or future scopes', () => {
  const search = BUILDPLANNER_COVERED_CONTRACTS.filter(({ consumerId }) => consumerId.startsWith('search-'))
  assert.deepEqual(search.map(({ consumerId, contractId }) => [consumerId, contractId]), [
    ['search-slot-workspace', 'workspace-overlay'],
    ['search-global-workspace', 'workspace-overlay'],
    ['search-slot-results-scroll', 'scroll-area'],
    ['search-global-results-scroll', 'scroll-area'],
  ])
  const app = read('src/App.vue')
  for (const occurrence of search) assert.equal(app.split(occurrence.marker).length - 1, 1, occurrence.consumerId)
  const workspaces = app.match(/<DcWorkspaceOverlay[^>]*class="search-choice-workspace"[\s\S]*?<\/DcWorkspaceOverlay>/g) ?? []
  assert.equal(workspaces.length, 2)
  for (const workspace of workspaces) {
    for (const participant of ['<SearchTypeFilters ', 'class="search-choice-input-host"', 'class="search-choice-close"', '<SearchQuickFilters ', '<SearchRichItemCard ', 'class="search-choice-empty"']) {
      assert.equal(workspace.split(participant).length - 1, 1, participant)
    }
  }
  assert.doesNotMatch(search.map(({ marker }) => marker).join('\n'), /equipment-choice-card|SearchRichItemCard|replace|conflict|is-rich|library/i)
  assert.equal(BUILDPLANNER_COVERED_CONTRACTS.filter(({ consumerId }) => consumerId === 'global-simple-tooltip-portal').length, 1)
  const status = read('FRONTEND_IMPLEMENTATION_STATUS.md')
  assertSearchCoverageScope(status)
  assert.match(status, /SEARCH_CERTIFICATION_EXCLUSIONS = Replace ; Conflicts ; rich\/complementary surfaces ; Library ; responsive outside 1920\/2560\/3840 ; unrelated consumers/)
  assert.match(status, /^\| Replace global et fiche équipée legacy ; fiches\/cartes dérivées, menus, Conflicts et tooltips riches \| EXPERIMENTAL \/ DEFERRED \|/m)
  assert.match(status, /\| Library — composition produit \| NON COVERED \|/)
  assert.equal(status.split('\n').filter((line) => line.startsWith('| Search Item Card — Search globale et par slot |')).length, 1)
})

test('Bonus Pano item initial uses canonical text in both themes with structural centering and unchanged padding', async () => {
  const { geometryFixtureCss } = await import('./helpers/buildGeometryFixture')
  const app = read('src/App.vue')
  const fallback = app.match(/<b v-else>\{\{ entry\.item\.name\.slice\(0, 1\) \}\}<\/b>/)?.[0]
  assert.ok(fallback)
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    await page.setContent(`<style>${commonCss}\n${read('src/style.css')}\n${geometryFixtureCss(1920)}</style>
      <div class="app-shell"><div class="character-stage"><div class="set-bonus-items"><span class="set-bonus-item dc-frost-panel dc-frost-colored dc-frost-colored--radius-compact">
        ${fallback.replace('{{ entry.item.name.slice(0, 1) }}', 'B')}
      </span></div></div></div>`)
    for (const theme of ['dark', 'light']) {
      const result = await page.evaluate((theme) => {
        document.documentElement.dataset.theme = theme
        const initial = document.querySelector<HTMLElement>('.set-bonus-item > b')!
        const shell = initial.parentElement!
        const style = getComputedStyle(initial), shellStyle = getComputedStyle(shell)
        const r = initial.getBoundingClientRect(), s = shell.getBoundingClientRect()
        return { font: [style.fontSize, style.fontWeight, style.lineHeight], color: style.color,
          shell: [s.width, s.height], padding: shellStyle.padding,
          center: [r.x + r.width / 2 - s.x - s.width / 2, r.y + r.height / 2 - s.y - s.height / 2],
          track: [shell.clientWidth - parseFloat(shellStyle.paddingLeft) - parseFloat(shellStyle.paddingRight),
            shell.clientHeight - parseFloat(shellStyle.paddingTop) - parseFloat(shellStyle.paddingBottom)] }
      }, theme)
      assert.deepEqual(result.font, ['12px', '500', '18px'])
      assert.equal(result.color, theme === 'dark' ? 'rgb(165, 165, 165)' : 'rgb(45, 45, 45)')
      assert.deepEqual(result.shell, [40, 40])
      assert.deepEqual(result.track, [32, 32])
      assert.equal(result.padding, '3px')
      assert.ok(result.center.every((offset) => Math.abs(offset) <= 1 / 64), 'Grid centers the glyph to layout-unit precision without an optical offset')
    }
    const sentinel = await page.evaluate(() => {
      document.documentElement.style.setProperty('--dc-gray-165-045', 'rgb(12 34 56)')
      document.documentElement.style.setProperty('--dc-type-body', '500 13px/1 monospace')
      const style = getComputedStyle(document.querySelector('.set-bonus-item > b')!)
      return [style.color, style.fontSize, style.fontWeight, style.lineHeight]
    })
    assert.deepEqual(sentinel, ['rgb(12, 34, 56)', '13px', '500', '13px'])
  } finally { await browser.close() }
})

test('Bonus Pano decorative bullet consumes the canonical typography and pigment without changing its dense track', async () => {
  const app = read('src/App.vue')
  const fallback = app.match(/<span v-else class="set-bonus-stat-fallback" aria-hidden="true">•<\/span>/)?.[0]
  assert.ok(fallback)
  const browser = await chromium.launch({ executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', headless: true })
  try {
    const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 })
    await page.setContent(`<style>${commonCss}\n${read('src/style.css')}</style>
      <div class="set-bonus-effects"><span class="dc-dense-stat-line" data-dense-stat-line-icon-track="dense" data-dense-stat-line-value-capacity="capacity-4">
        <span class="dc-dense-stat-line__icon">${fallback}</span>
        <strong class="dc-dense-data-value dc-dense-stat-line__value">50</strong>
        <b class="dc-dense-data-label dc-dense-stat-line__label">Vitalité</b>
      </span></div>`)
    for (const theme of ['dark', 'light']) {
      const result = await page.evaluate((theme) => {
        document.documentElement.dataset.theme = theme
        const bullet = document.querySelector<HTMLElement>('.set-bonus-stat-fallback')!
        const track = bullet.parentElement!
        const style = getComputedStyle(bullet)
        const rect = bullet.getBoundingClientRect(), trackRect = track.getBoundingClientRect()
        return { color: style.color, fontSize: style.fontSize, fontWeight: style.fontWeight, lineHeight: style.lineHeight,
          background: style.backgroundColor, radius: style.borderRadius, shadow: style.boxShadow,
          track: [trackRect.width, trackRect.height], centerX: rect.x + rect.width / 2 - trackRect.x - trackRect.width / 2,
          centerY: rect.y + rect.height / 2 - trackRect.y - trackRect.height / 2, hidden: bullet.getAttribute('aria-hidden') }
      }, theme)
      assert.equal(result.color, theme === 'dark' ? 'rgb(165, 165, 165)' : 'rgb(45, 45, 45)')
      assert.deepEqual([result.fontSize, result.fontWeight, result.lineHeight], ['14px', '700', '18px'])
      assert.deepEqual(result.track, [18, 18])
      assert.equal(result.centerX, 0)
      assert.equal(result.centerY, 0)
      assert.equal(result.hidden, 'true')
      assert.deepEqual([result.background, result.radius, result.shadow], ['rgba(0, 0, 0, 0)', '0px', 'none'])
      const accessible = await page.locator('.set-bonus-effects').ariaSnapshot()
      assert.match(accessible, /Vitalité/)
      assert.doesNotMatch(accessible, /•/)
    }
    const sentinel = await page.evaluate(() => {
      document.documentElement.style.setProperty('--dc-gray-165-045', 'rgb(12 34 56)')
      document.documentElement.style.setProperty('--dc-type-data', '700 13px/1 monospace')
      const style = getComputedStyle(document.querySelector('.set-bonus-stat-fallback')!)
      return [style.color, style.fontSize]
    })
    assert.deepEqual(sentinel, ['rgb(12, 34, 56)', '13px'])
  } finally { await browser.close() }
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
        await Promise.all(document.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => undefined)))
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

test('Danger pressed keeps its single Danger rim and homogeneous field above every colored Frost profile', async () => {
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
        assert.equal((style.background.match(/radial-gradient/g) ?? []).length, 0, `${theme}/${style.id}: Danger masks every profile radial`)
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
        const settle = async () => {
          await new Promise(resolve => requestAnimationFrame(resolve))
          await Promise.all(document.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => undefined)))
          await new Promise(resolve => requestAnimationFrame(resolve))
        }
        root.dataset.theme = ${JSON.stringify(theme === 'light' ? 'light' : '')}
        root.style.setProperty('--dc-frost-colored-base', 'rgb(1 222 137)')
        root.style.setProperty('--dc-accent-color-1', 'rgb(45 80 160)')
        root.style.setProperty('--dc-accent-color-2', 'rgb(90 120 190)')
        root.style.setProperty('--dc-accent-color-3', 'rgb(140 160 210)')
        root.style.setProperty('--dc-danger', 'rgb(200 111 3)')
        await settle()
        const read = (id) => {
          const element = document.getElementById(id)
          const style = getComputedStyle(element)
          return { border: style.borderTopColor, background: style.backgroundImage, backgroundColor: style.backgroundColor }
        }
        const beforeFocus = read('danger')
        root.style.setProperty('--dc-danger', 'rgb(17 31 201)')
        await settle()
        const beforeBaseMutation = {
          tinted: read('tinted'),
          asserted: read('asserted'),
          preset: read('preset'),
          danger: beforeFocus,
          mutatedDanger: read('danger'),
        }
        root.style.setProperty('--dc-frost-colored-base', 'rgb(34 45 56)')
        await settle()
        return { ...beforeBaseMutation, mutatedBase: { tinted: read('tinted'), asserted: read('asserted') } }
      })()`)

      assert.equal(result.tinted.backgroundColor, result.asserted.backgroundColor, `${theme}: tinted and asserted consume one opaque pigment source`)
      assert.notEqual(result.mutatedBase.tinted.backgroundColor, result.tinted.backgroundColor, `${theme}: tinted consumes the shared opaque pigment`)
      assert.notEqual(result.mutatedBase.asserted.backgroundColor, result.asserted.backgroundColor, `${theme}: asserted consumes the shared opaque pigment`)
      assert.match(result.preset.background, /radial-gradient/g, `${theme}: preset keeps its resolved topology outside Danger`)
      assert.equal((result.preset.background.match(/radial-gradient/g) ?? []).length, 4, `${theme}: preset owns its field and rim topology outside Danger`)
      assert.notEqual(result.mutatedDanger.backgroundColor, result.danger.backgroundColor, `${theme}: Danger consumes its semantic pigment`)
      assert.notEqual(result.mutatedDanger.border, result.danger.border, `${theme}: Danger rim consumes its semantic pigment`)
      assert.equal((result.danger.background.match(/radial-gradient/g) ?? []).length, 0, `${theme}: Danger masks the preset topology`)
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
        for (const token of ['--dc-gray-024-243', '--dc-gray-040-235', '--dc-gray-030-240', '--dc-gray-050-230', '--dc-gray-245-005', '--dc-gray-165-045', '--dc-gray-255-000', '--dc-danger', '--dc-deemphasized-opacity', '--dc-radius-action', '--dc-radius-compact', '--dc-type-heading', '--dc-type-data', '--dc-type-body', '--dc-type-compact']) root.style.removeProperty(token)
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
        // Wait for the actual shared transitions rather than a fixed wall-clock
        // delay, which can finish before a busy browser starts painting them.
        const settle = () => Promise.all(document.getAnimations({ subtree: true }).map(animation => animation.finished.catch(() => undefined)))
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
        root.style.setProperty('--dc-deemphasized-opacity', '.37')
        await settle()
        const disabled = [readStyle('action-disabled'), readStyle('compact-disabled'), readStyle('menu-action-disabled')]
        root.style.setProperty('--dc-radius-action', '17px')
        root.style.setProperty('--dc-radius-envelope', '17px')
        root.style.setProperty('--dc-radius-internal', '9px')
        await settle()
        const radii = [readStyle('panel'), readStyle('action'), readStyle('search'), readStyle('rack'), readStyle('tooltip'), readStyle('number'), readStyle('text'), readStyle('segmented'), readStyle('labelled-number'), readStyle('compact')]
        root.style.setProperty('--dc-control-compact-height', '31px')
        await settle()
        const compactHeights = [readStyle('action-dense'), readStyle('action-colored'), readStyle('text'), readStyle('number'), readStyle('segmented'), readStyle('labelled-number'), readStyle('compact')]
        root.style.setProperty('--dc-type-heading', '900 19px/27px Arial')
        root.style.setProperty('--dc-type-data', '700 18px/24px Arial')
        root.style.setProperty('--dc-type-body', '500 17px/25px Arial')
        root.style.setProperty('--dc-type-compact', '500 16px/21px Arial')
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
      assert.ok(result.typography.slice(0, 5).every((style) => style.fontSize === '16px'))
      assert.equal(result.typography[5].fontSize, '17px')
      assert.ok(result.typography.slice(6, 8).every((style) => style.fontSize === '16px'))
      assert.equal(result.typography[8].fontSize, '19px')
      assert.ok(result.typography.slice(9, 11).every((style) => style.fontSize === '18px'))
      assert.equal(result.typography[11].fontSize, '17px')
      assert.equal(result.typography[12].fontSize, '18px')
      assert.equal(result.typography.at(-1).fontWeight, '500')
      assert.match(result.typography.at(-1).fontFamily, /Arial/)
      assert.equal(result.typography.at(-1).lineHeight, '21px')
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
