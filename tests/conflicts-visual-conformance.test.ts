import assert from 'node:assert/strict'
import test from 'node:test'
import { resolve } from 'node:path'
import { tmpdir } from 'node:os'
import { readFileSync } from 'node:fs'
import { chromium, type Page } from 'playwright-core'
import { createServer } from 'vite'
import { BUILD_SLOTS, createEmptyBuildState, createEquipmentSearchIndex } from '../src/domain/build'
import { prepareFastItemSetAddition } from '../src/domain/itemSetAddition'
import type { BuildState, CatalogData, CatalogItem } from '../src/domain/types'

const root = resolve(import.meta.dirname, '..')

async function persisted(page: Page): Promise<BuildState> {
  return page.evaluate(() => JSON.parse(localStorage.getItem('buildplanner-state') || 'null'))
}

async function search(page: Page, text: string): Promise<void> {
  await page.locator('.build-search-row input[placeholder="Rechercher un équipement..."]').fill(text)
  await page.locator('.search-choice-workspace').waitFor({ state: 'visible' })
}

test('Conflicts passive nested Frost groups preserve intrinsic cards and shared contracts at five viewports', { timeout: 180_000 }, async () => {
  const css = readFileSync(resolve(root, 'src/style.css'), 'utf8')
  const groupRules = [...css.matchAll(/(?:^|\n)[^\n]*\.item-set-conflict-row\s*\{([^}]*)\}/g)]
    .map(match => match[1]).join('\n')
  assert.match(groupRules, /padding:\s*var\(--dc-space-panel\)/)
  assert.doesNotMatch(groupRules, /(?:^|[;\n])\s*(?:background(?:-[\w-]+)?|border(?:-[\w-]+)?|outline(?:-[\w-]+)?|box-shadow|backdrop-filter)\s*:/,
    'group CSS owns layout only; the shared passive Frost owns its complete material')
  const server = await createServer({ configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer!.address()
    assert.ok(address && typeof address !== 'string')
    const url = `http://127.0.0.1:${address.port}/`
    const catalog = await (await fetch(`${url}__dofus-companion/catalog.json`)).json() as CatalogData
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    const bouftouIds = new Set(catalog.itemSets['1']!.item_ids)
    const excluded = new Set(bouftouIds)
    const findWitness = (slotKey: string, predicate: (item: CatalogItem) => boolean) => {
      const slot = BUILD_SLOTS.find(entry => entry.key === slotKey)!
      return index.rows.find(row => slot.accepts(row.item) && !excluded.has(row.item.id) && predicate(row.item))?.item
    }
    const comteHat = findWitness('hat', item => item.name.toLocaleLowerCase('fr-FR').includes('comte harebourg'))
    assert.ok(comteHat, 'the real Coiffe du Comte Harebourg witness remains in the current catalog')
    assert.ok(Number(comteHat.item_set_id) > 0 && comteHat.item_set_id !== 1,
      'the named witness exercises an unrelated, real set profile rather than Bouftou identity')
    const setRing = findWitness('ring1', item => Number(item.item_set_id) > 0 && item.item_set_id !== 1)
    assert.ok(setRing, 'a real ring from another set exercises independent set identity')
    const incomingItems = index.rows.filter(row => bouftouIds.has(row.item.id)).map(row => row.item)
    const conflictSlots = BUILD_SLOTS.filter(slot => incomingItems.some(item => slot.accepts(item)))
    const legendarySlot = conflictSlots.find(slot => slot.key !== 'hat' && slot.key !== 'ring1' && slot.key !== 'ring2'
      && index.rows.some(row => slot.accepts(row.item) && !excluded.has(row.item.id) && Boolean(row.item.is_legendary)))
    const legendaryItem = legendarySlot && findWitness(legendarySlot.key, item => Boolean(item.is_legendary))
    assert.ok(legendaryItem && legendarySlot, 'a real legendary item in a Bouftou-conflicting slot exercises its canonical profile')
    const neutralSetItem = incomingItems.find(item => !item.is_legendary && !item.special_effects?.length
      && !item.possible_effects?.some(effect => Number((effect as { effectId?: number }).effectId) === 1175)
      && BUILD_SLOTS.some(slot => !['ring1', 'ring2'].includes(slot.key) && slot.key !== 'hat' && slot.accepts(item)))
    assert.ok(neutralSetItem, 'a real non-legendary set member can exercise the shared neutral branch through a test-only missing-profile fixture')
    const neutralFixture = structuredClone(catalog)
    delete neutralFixture.items[String(neutralSetItem.id)]!.item_set_id
    const state = createEmptyBuildState()
    const designated = new Map<string, CatalogItem>([
      ['hat', comteHat], ['ring1', setRing], [legendarySlot.key, legendaryItem],
    ])
    const used = new Set<number>()
    for (const slot of BUILD_SLOTS) {
      const designatedItem = designated.get(slot.key)
      const item = designatedItem && !used.has(designatedItem.id) ? designatedItem : index.rows.filter(row => slot.accepts(row.item) && !excluded.has(row.item.id) && !used.has(row.item.id))
        .sort((a, b) => b.item.name.length - a.item.name.length)[0]!.item
      state.slots[slot.key] = item.id
      excluded.add(item.id)
      used.add(item.id)
    }
    browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-skia-graphite'] })
    for (const theme of ['dark', 'light']) {
      const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
      await context.addInitScript(({ state, theme }) => {
        localStorage.setItem('buildplanner-state', JSON.stringify(state))
        localStorage.setItem('buildplanner-theme', theme)
      }, { state, theme })
      const page = await context.newPage()
      // Exercise the real fallback branch without changing the production catalog.
      await page.route(`${url}__dofus-companion/catalog.json`, route => route.fulfill({
        status: 200, contentType: 'application/json', body: JSON.stringify(neutralFixture),
      }))
      await page.route(`**/__dofus-companion/images/items/${catalog.itemSets['1']!.item_ids[0]}.png`, route => route.fulfill({ status: 404, body: '' }))
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      try {
        await page.goto(url)
        assert.ok(await page.title())
        await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
        assert.equal(await page.locator('vite-error-overlay').count(), 0)
        await search(page, 'Panoplie du Bouftou')
        await page.locator('.search-rich-card__set').first().click()
        const set = page.getByRole('dialog', { name: 'Panoplie Panoplie du Bouftou' })
        await set.getByRole('button', { name: 'Ajouter la sélection' }).click()
        const dialog = page.getByRole('dialog', { name: 'Choisir quel item garder' })
        await dialog.waitFor({ state: 'visible' })
        assert.equal(await page.locator('.app-global-tooltip').count(), 0, 'initial programmatic focus never opens a persistent tooltip')
        assert.equal(await dialog.getByRole('group').count(), 8)
        assert.equal(await dialog.locator('[data-item-set-option-id]').count(), 14)
        assert.equal(await dialog.locator('[data-item-set-ring-id]').count(), 3)
        const instructions = dialog.locator('#conflicts-ring-instructions')
        assert.equal(await instructions.textContent(), 'Sélectionnez deux anneaux à conserver.')
        assert.equal(await dialog.locator('.conflicts-ring-section').getAttribute('aria-describedby'), 'conflicts-ring-instructions')
        assert.equal(await instructions.evaluate(el => {
          const css = getComputedStyle(el), rect = el.getBoundingClientRect()
          return css.position === 'absolute' && rect.width === 1 && rect.height === 1 && css.clipPath === 'inset(50%)' &&
            !el.hasAttribute('aria-hidden') && css.display !== 'none'
        }), true, 'ring instructions remain accessible without a visible subtitle or a layout track')
        const ringIdentity = await dialog.locator('[data-item-set-ring-id]').evaluateAll(els => els.map(el => el.getAttribute('data-item-set-ring-id')))
        const firstPair = dialog.locator('.item-set-conflict-list > article').first()
        const optionIdentity = await firstPair.locator('[data-item-set-option-id]').evaluateAll(els => els.map(el => ({
          id: el.getAttribute('data-item-set-option-id'), name: el.getAttribute('aria-label'),
        })))
        assert.equal(await firstPair.locator('[data-item-set-conflict-choice="replace"]').getAttribute('aria-pressed'), 'true')
        if (theme === 'dark') {
          const identity = await dialog.evaluate((_, neutralItemId) => {
            const currentCard = document.querySelector<HTMLElement>('[data-search-slot-key="hat"]')
            const currentButton = document.querySelector<HTMLElement>('.item-set-conflict-list [data-item-set-conflict-choice="keep"][data-item-set-conflict-slot-key="hat"]')
            const incomingButton = document.querySelector<HTMLElement>('.item-set-conflict-list [data-item-set-conflict-choice="replace"][data-item-set-conflict-slot-key="hat"]')
            const currentEntry = currentButton?.querySelector<HTMLElement>('[data-conflict-item-id]')
            const neutralButton = [...document.querySelectorAll<HTMLElement>('.item-set-conflict-list [data-item-set-option-id]')]
              .find(option => option.querySelector(`[data-conflict-item-id="${neutralItemId}"]`))
            const group = currentButton?.closest<HTMLElement>('.item-set-conflict-row')
            const ringButtons = [...document.querySelectorAll<HTMLElement>('[data-item-set-ring-id]')]
            const ringGroup = document.querySelector<HTMLElement>('.conflicts-ring-section')
            if (!currentCard || !currentButton || !incomingButton || !currentEntry || !neutralButton || !group || !ringGroup) {
              throw new Error(`Missing rendered identity node: ${JSON.stringify({ currentCard: Boolean(currentCard), currentButton: Boolean(currentButton), incomingButton: Boolean(incomingButton), currentEntry: Boolean(currentEntry), neutralButton: Boolean(neutralButton), group: Boolean(group), ringGroup: Boolean(ringGroup), neutralItemId })}`)
            }
            return {
              currentId: currentEntry.dataset.conflictItemId,
              currentSlot: currentEntry.dataset.conflictItemSlotKey,
              neutral: {
                profile: neutralButton.getAttribute('data-accent-profile'),
                selected: neutralButton.getAttribute('aria-pressed'),
                selectedClass: neutralButton.classList.contains('dc-frost-colored--selected'),
                background: getComputedStyle(neutralButton).backgroundColor,
              },
              build: {
                profile: currentCard.getAttribute('data-accent-profile'),
                accent: getComputedStyle(currentCard).getPropertyValue('--dc-accent-color-1').trim(),
                background: getComputedStyle(currentCard).backgroundColor,
                backgroundImage: getComputedStyle(currentCard).backgroundImage,
              },
              current: {
                profile: currentButton.getAttribute('data-accent-profile'),
                level: currentButton.getAttribute('data-accent-level'),
                accent: getComputedStyle(currentButton).getPropertyValue('--dc-accent-color-1').trim(),
                background: getComputedStyle(currentButton).backgroundColor,
                backgroundImage: getComputedStyle(currentButton).backgroundImage,
                selected: currentButton.getAttribute('aria-pressed'),
                imageFilter: currentButton.querySelector('img') ? getComputedStyle(currentButton.querySelector('img')!).filter : null,
              },
              incoming: {
                profile: incomingButton.getAttribute('data-accent-profile'),
                level: incomingButton.getAttribute('data-accent-level'),
                accent: getComputedStyle(incomingButton).getPropertyValue('--dc-accent-color-1').trim(),
                background: getComputedStyle(incomingButton).backgroundColor,
                backgroundImage: getComputedStyle(incomingButton).backgroundImage,
                selected: incomingButton.getAttribute('aria-pressed'),
                imageFilter: incomingButton.querySelector('img') ? getComputedStyle(incomingButton.querySelector('img')!).filter : null,
              },
              groupProfile: group.getAttribute('data-accent-profile'),
              groupBackground: getComputedStyle(group).backgroundColor,
              ringCandidates: ringButtons.map(button => ({
                id: button.dataset.itemSetRingId, sourceSlot: button.dataset.itemSetRingSourceSlot,
                profileSlot: button.dataset.itemSetRingSlotKey,
                profile: button.getAttribute('data-accent-profile'),
                selected: button.getAttribute('aria-pressed'),
                accent: getComputedStyle(button).getPropertyValue('--dc-accent-color-1').trim(),
              })),
              ringGroupProfile: ringGroup.getAttribute('data-accent-profile'),
            }
          }, neutralSetItem.id)
          assert.equal(Number(identity.currentId), state.slots.hat)
          assert.equal(identity.currentSlot, 'hat')
          assert.equal(identity.current.profile, identity.build.profile, 'the equipped option reuses the same individual profile as its Build slot')
          assert.equal(identity.current.accent, identity.build.accent, 'the equipped option keeps the resolved item pigment')
          assert.ok(identity.current.background && identity.build.background, 'Build and conflict surfaces both resolve their actual material fills')
          assert.equal(identity.incoming.profile, 'set-dominant', 'the incoming Bouftou item uses its own set profile')
          assert.notEqual(identity.incoming.accent, identity.current.accent, 'incoming and equipped items retain distinct color identities in one decision')
          assert.equal(identity.current.selected, 'false')
          assert.equal(identity.current.level, 'tinted')
          assert.equal(identity.incoming.selected, 'true')
          assert.equal(identity.incoming.level, 'asserted')
          assert.equal(identity.neutral.profile, null, 'an item without an accent remains on the shared neutral surface')
          assert.equal(identity.neutral.selected, 'true')
          assert.equal(identity.neutral.selectedClass, true)
          assert.notEqual(identity.neutral.background, 'transparent')
          assert.notEqual(identity.current.background, 'transparent')
          assert.notEqual(identity.incoming.background, 'transparent')
          if (identity.current.imageFilter !== null) assert.match(identity.current.imageFilter, /grayscale/)
          if (identity.incoming.imageFilter !== null) assert.equal(identity.incoming.imageFilter, 'none')
          const imageStates = await dialog.locator('.conflicts-choice').evaluateAll(elements => elements.flatMap(element => {
            const image = element.querySelector('img')
            return image ? [{ selected: element.getAttribute('aria-pressed'), filter: getComputedStyle(image).filter }] : []
          }))
          assert.ok(imageStates.some(state => state.selected === 'false' && /grayscale/.test(state.filter)))
          assert.ok(imageStates.some(state => state.selected === 'true' && state.filter === 'none'))
          assert.equal(identity.groupProfile, null, 'the outer passive Frost group remains neutral')
          assert.equal(identity.groupBackground, 'rgb(24, 24, 24)')
          assert.equal(identity.ringGroupProfile, null)
          assert.deepEqual(identity.ringCandidates.map(candidate => candidate.sourceSlot || 'incoming'),
            ['incoming', 'ring1', 'ring2'], 'incoming rings render left of equipped candidates in deterministic category order')
          const ringById = new Map(identity.ringCandidates.map(candidate => [Number(candidate.id), candidate]))
          assert.equal(ringById.get(setRing.id)?.sourceSlot, 'ring1')
          assert.equal(ringById.get(setRing.id)?.profile, 'set-dominant')
          assert.ok(identity.ringCandidates.some(candidate => candidate.sourceSlot === undefined && ['ring1', 'ring2'].includes(candidate.profileSlot) && candidate.profile === 'set-dominant'),
            `the incoming ring resolves identity from its deterministic C1 destination: ${JSON.stringify(identity.ringCandidates)}`)
          const hatKeep = dialog.locator('[data-item-set-conflict-choice="keep"][data-item-set-conflict-slot-key="hat"]')
          const hatReplace = dialog.locator('[data-item-set-conflict-choice="replace"][data-item-set-conflict-slot-key="hat"]')
          const readCardIdentity = async (card: typeof hatKeep) => card.evaluate(el => ({
            profile: el.getAttribute('data-accent-profile'),
            accent: getComputedStyle(el).getPropertyValue('--dc-accent-color-1').trim(),
          }))
          const currentIdentityBefore = await readCardIdentity(hatKeep)
          const incomingIdentityBefore = await readCardIdentity(hatReplace)
          await hatKeep.click()
          assert.equal(await hatKeep.getAttribute('aria-pressed'), 'true')
          assert.deepEqual(await readCardIdentity(hatKeep), currentIdentityBefore,
            'selecting the current item changes its state without changing its profile or rendered fill')
          assert.deepEqual(await readCardIdentity(hatReplace), incomingIdentityBefore,
            'deselecting the incoming item preserves its own profile and rendered fill')
          await hatReplace.click()
          assert.equal(await hatReplace.getAttribute('aria-pressed'), 'true')
          assert.deepEqual(await readCardIdentity(hatReplace), incomingIdentityBefore,
            'selecting the incoming item changes only selection state')
          assert.deepEqual(await readCardIdentity(hatKeep), currentIdentityBefore,
            'deselecting the current item preserves its own profile and rendered fill')
          const neutralGroupIndex = await dialog.locator('.item-set-conflict-list > .item-set-conflict-row')
            .evaluateAll((groups, itemId) => groups.findIndex(group => group.querySelector(`[data-conflict-item-id="${itemId}"]`)), neutralSetItem.id)
          assert.ok(neutralGroupIndex >= 0, 'test-only neutral item is rendered inside one conflict decision')
          const neutralGroup = dialog.locator('.item-set-conflict-list > .item-set-conflict-row').nth(neutralGroupIndex)
          const neutralButton = neutralGroup.locator('[data-item-set-conflict-choice="replace"]')
          assert.equal(await neutralButton.locator(`[data-conflict-item-id="${neutralSetItem.id}"]`).count(), 1)
          await neutralGroup.locator('[data-item-set-conflict-choice="keep"]').click()
          assert.equal(await neutralButton.getAttribute('aria-pressed'), 'false')
          assert.equal(await neutralButton.getAttribute('data-accent-profile'), null)
          await neutralGroup.locator('[data-item-set-conflict-choice="replace"]').click()
          assert.equal(await neutralButton.getAttribute('aria-pressed'), 'true')
          assert.equal(await neutralButton.getAttribute('data-accent-profile'), null)
        }
        await firstPair.locator('[data-item-set-conflict-choice="keep"]').click()
        assert.deepEqual(await firstPair.locator('[data-item-set-option-id]').evaluateAll(els => els.map(el => ({
          id: el.getAttribute('data-item-set-option-id'), name: el.getAttribute('aria-label'),
        }))), optionIdentity, 'changing selection does not swap identities or DOM positions')
        await firstPair.locator('[data-item-set-conflict-choice="replace"]').click()
        assert.deepEqual(await dialog.locator('[data-item-set-ring-id]').evaluateAll(els => els.map(el => el.getAttribute('data-item-set-ring-id'))), ringIdentity)
        if (theme === 'dark') {
          const ringButtons = dialog.locator('[data-item-set-ring-id]')
          const firstRingId = await ringButtons.first().getAttribute('data-item-set-ring-id')
          const nextRingId = await ringButtons.nth(1).getAttribute('data-item-set-ring-id')
          await ringButtons.first().focus()
          await page.keyboard.press('Tab')
          assert.equal(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.itemSetRingId), nextRingId,
            'Tab follows incoming-first DOM order')
          assert.equal(await ringButtons.first().getAttribute('data-item-set-ring-id'), firstRingId)
          await ringButtons.first().click()
          assert.deepEqual(await ringButtons.evaluateAll(els => els.map(el => el.getAttribute('data-item-set-ring-id'))), ringIdentity,
            'changing the collective selection never changes visual or keyboard order')
        }
        for (const [width, height] of [[1920,1080],[2560,1440],[3840,2160],[1366,768],[1280,720]]) {
          await page.setViewportSize({ width, height })
          await page.waitForFunction(() => {
            const overlay = document.querySelector('.item-set-conflict-dialog')
            const card = overlay?.querySelector('.conflicts-choice')
            return overlay?.classList.contains('conflicts-measured') && card &&
              Math.abs(card.getBoundingClientRect().width - parseFloat(getComputedStyle(card).getPropertyValue('--conflicts-card-width'))) < .1
          })
          // Wait through the resize measurement's next frame, not an arbitrary delay.
          await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
          const dialogIdentity = await page.locator('.conflicts-panel').evaluate(el => ({
            role: el.getAttribute('role'), name: el.getAttribute('aria-label'),
            hidden: Boolean(el.closest('[inert], [aria-hidden="true"]')),
          }))
          assert.deepEqual(dialogIdentity, { role: 'dialog', name: 'Choisir quel item garder', hidden: false }, 'tooltip lifecycle and resize preserve the accessible dialog')
          const evidence = await dialog.evaluate((element, slotLabels) => {
            const panel = element as HTMLElement, style = getComputedStyle(panel)
            const grid = panel.querySelector<HTMLElement>('.conflicts-content')!
            const groups = [...grid.querySelectorAll<HTMLElement>('.item-set-conflict-list > .item-set-conflict-row')]
            const cards = [...grid.querySelectorAll<HTMLElement>('.conflicts-choice')]
            const view = panel.querySelector<HTMLElement>('.dc-scroll-area__viewport')!
            const title = panel.querySelector<HTMLElement>('.conflicts-title')!
            const close = panel.querySelector<HTMLElement>('.conflicts-close')!
            const rect = panel.getBoundingClientRect(), t = title.getBoundingClientRect()
            const naturalWidths = cards.map(card => {
              const clone = card.cloneNode(true) as HTMLElement
              clone.inert = true
              clone.setAttribute('aria-hidden', 'true')
              clone.removeAttribute('aria-describedby')
              clone.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
              clone.style.cssText = 'position:fixed;visibility:hidden;width:max-content;grid-template-columns:var(--bp-geo-s48) max-content'
              grid.append(clone)
              const width = clone.getBoundingClientRect().width
              clone.remove()
              return width
            })
            const headingStyle = getComputedStyle(cards[0]!.querySelector('.dc-type-heading')!)
            const bodyStyle = getComputedStyle(cards[0]!.querySelector('.dc-type-body')!)
            return {
              measuredIntrinsic: Math.ceil(Math.max(...naturalWidths)),
              ringHeading: (() => {
                const group = panel.querySelector('.conflicts-ring-section')!, title = group.querySelector('.conflicts-group-title')!
                const css = getComputedStyle(title), groupCss = getComputedStyle(group), a = title.getBoundingClientRect(), b = group.getBoundingClientRect()
                const row = grid.getBoundingClientRect(), options = group.querySelector('.conflicts-ring-options')!.getBoundingClientRect()
                return { text: title.textContent, size: css.fontSize, weight: css.fontWeight, line: css.lineHeight,
                  center: (a.left + a.right - b.left - b.right) / 2,
                  sectionCenter: (b.left + b.right - row.left - row.right) / 2,
                  sectionWidth: b.width, optionsWidth: options.width,
                  sectionHorizontalChrome: Number.parseFloat(groupCss.paddingLeft) + Number.parseFloat(groupCss.paddingRight) +
                    Number.parseFloat(groupCss.borderLeftWidth) + Number.parseFloat(groupCss.borderRightWidth),
                  gap: options.top - a.bottom }
              })(),
              headingSize: headingStyle.fontSize, headingWeight: headingStyle.fontWeight, headingLine: headingStyle.lineHeight,
              bodySize: bodyStyle.fontSize, bodyWeight: bodyStyle.fontWeight, bodyLine: bodyStyle.lineHeight,
              bodyColor: bodyStyle.color,
              fallback: (() => {
                const el = panel.querySelector<HTMLElement>('.conflicts-choice-media-fallback')!
                const css = getComputedStyle(el)
                return { width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height,
                  radius: css.borderRadius, font: css.fontSize, color: css.color, primitive: el.classList.contains('dc-frost-panel') }
              })(),
              columns: Number(style.getPropertyValue('--conflicts-columns')), rows: new Set(groups.map(group => group.offsetTop)).size,
              cardWidths: cards.map(card => card.getBoundingClientRect().width),
              intrinsic: Number.parseFloat(style.getPropertyValue('--conflicts-card-width')),
              cardHeight: cards[0]!.getBoundingClientRect().height,
              pairGap: getComputedStyle(groups[0]!.querySelector('.item-set-conflict-options')!).columnGap,
              groupGap: getComputedStyle(grid).columnGap, rowGap: getComputedStyle(grid).rowGap,
              gridWidth: grid.getBoundingClientRect().width,
              solitaryGroupCenterDelta: groups.length % 2 === 1
                ? (() => {
                    const solo = groups[groups.length - 1]!.getBoundingClientRect()
                    const list = panel.querySelector<HTMLElement>('.item-set-conflict-list')!.getBoundingClientRect()
                    return Math.abs((solo.left + solo.right - list.left - list.right) / 2)
                  })()
                : null,
              groups: groups.map(group => {
                const css = getComputedStyle(group), rect = group.getBoundingClientRect()
                const title = group.querySelector<HTMLElement>('.conflicts-group-title')!
                const titleCss = getComputedStyle(title), titleRect = title.getBoundingClientRect()
                const pair = group.querySelector<HTMLElement>('.item-set-conflict-options')!
                const buttons = [...pair.querySelectorAll<HTMLButtonElement>('button')]
                const slot = buttons[0]!.dataset.itemSetConflictSlotKey!
                const expectedTitle = slotLabels[slot]
                return {
                  primitive: group.classList.contains('dc-frost-panel'), tag: group.tagName,
                  role: group.getAttribute('role'), name: group.getAttribute('aria-label'),
                  focusable: group.tabIndex >= 0, pointerHandler: group.onclick !== null,
                  registeredSurface: group.hasAttribute('data-frost-surface'),
                  stacked: group.classList.contains('stacked') || group.classList.contains('frost-stacked'),
                  radiusRole: group.style.getPropertyValue('--dc-surface-radius').trim(),
                  radius: css.borderRadius, background: css.backgroundColor, border: css.borderTopWidth,
                  borderColor: css.borderTopColor, borderStyle: css.borderTopStyle,
                  padding: css.padding, width: rect.width, height: rect.height,
                  title: title.textContent, expectedTitle, titleFont: titleCss.fontSize,
                  titleWeight: titleCss.fontWeight, titleLine: titleCss.lineHeight, titleColor: titleCss.color,
                  titleGap: pair.getBoundingClientRect().top - titleRect.bottom,
                  titleCenterDelta: (titleRect.left + titleRect.right - rect.left - rect.right) / 2,
                  pairPadding: getComputedStyle(pair).padding,
                  buttonCount: buttons.length,
                  order: buttons.map(button => button.dataset.itemSetConflictChoice),
                  buttonsAccessible: buttons.every(button => button.getAttribute('aria-label') &&
                    button.getAttribute('aria-pressed') !== null &&
                    document.getElementById(button.getAttribute('aria-describedby')!)?.textContent &&
                    button.dataset.itemSetDecisionId === group.dataset.itemSetDecisionId),
                }
              }),
              dialogWidth: rect.width, dialogHeight: rect.height, dialogX: rect.x, dialogY: rect.y,
              overflowX: view.scrollWidth > view.clientWidth + 1, overflowY: view.scrollHeight > view.clientHeight + 1,
              radius: style.borderRadius, background: style.backgroundColor, shadow: style.boxShadow,
              insetTop: t.top - rect.top,
              titleHeight: t.height, titleFont: getComputedStyle(title.querySelector('h2')!).font,
              headerGap: grid.getBoundingClientRect().top - panel.querySelector('.conflicts-header')!.getBoundingClientRect().bottom,
              closeWidth: close.getBoundingClientRect().width, iconSize: getComputedStyle(close.querySelector('.q-icon')!).fontSize,
              closeRadius: getComputedStyle(close).borderRadius, titleRadius: getComputedStyle(title).borderRadius,
              cardRadius: getComputedStyle(cards[0]!).borderRadius,
              image: cards[0]!.querySelector('img')?.getBoundingClientRect().width,
              bodyFont: getComputedStyle(cards[0]!.querySelector('.item-set-piece-meta')!).font,
              fadeMode: panel.querySelector('.conflicts-scroll')?.getAttribute('data-visual-cue'),
              scrollbars: getComputedStyle(view).scrollbarWidth,
              pairSameRow: groups.every(group => {
                const pair = [...group.querySelectorAll('.conflicts-choice')].map(card => card.getBoundingClientRect())
                return pair.length === 2 && pair[0]!.y === pair[1]!.y && pair[0]!.right < pair[1]!.left
              }),
            }
          }, Object.fromEntries(BUILD_SLOTS.map(slot => [slot.key,
            slot.key.match(/^ring(\d+)$/) ? `Anneau ${slot.key.slice(4)}` : slot.label])))
          assert.ok(evidence.columns >= 1 && evidence.columns <= 2)
          assert.equal(evidence.rows, Math.ceil(7 / evidence.columns))
          assert.ok(evidence.solitaryGroupCenterDelta !== null && evidence.solitaryGroupCenterDelta <= .5,
            'the final Bouftou decision on an odd row is centered without changing its width')
          assert.equal(new Set(evidence.cardWidths).size, 1)
          assert.equal(evidence.cardWidths[0], evidence.intrinsic)
          assert.equal(evidence.intrinsic, evidence.measuredIntrinsic)
          assert.equal(evidence.pairSameRow, true)
          assert.equal(evidence.overflowX, false)
          assert.ok(evidence.dialogWidth <= width)
          assert.ok(evidence.dialogHeight <= height)
          assert.equal(evidence.radius, '18px')
          assert.equal(evidence.cardRadius, '10px')
          assert.equal(evidence.background, 'rgba(0, 0, 0, 0)')
          assert.equal(evidence.shadow, 'none')
          const scale = Math.max(1, width / 1920)
          const spacing = Math.round(8 * scale)
          assert.equal(evidence.ringHeading.text, 'Anneaux')
          assert.equal(evidence.ringHeading.size, `${Math.round(14 * scale)}px`)
          assert.equal(evidence.ringHeading.weight, '900')
          assert.equal(evidence.ringHeading.line, `${Math.round(20 * scale)}px`)
          assert.ok(Math.abs(evidence.ringHeading.center) <= .5)
          assert.ok(Math.abs(evidence.ringHeading.sectionCenter) <= .5, 'the intrinsic Ring section is centered on its dedicated row')
          assert.equal(evidence.ringHeading.sectionWidth,
            evidence.ringHeading.optionsWidth + evidence.ringHeading.sectionHorizontalChrome,
            'ring section remains intrinsic around its options')
          assert.equal(evidence.ringHeading.gap, spacing)
          assert.equal(evidence.columns, width >= 1920 ? 2 : 1)
          assert.equal(evidence.pairGap, `${spacing}px`)
          assert.equal(evidence.groupGap, `${spacing}px`)
          assert.equal(evidence.rowGap, `${spacing}px`)
          for (const group of evidence.groups) {
            assert.equal(group.primitive, true)
            assert.equal(group.tag, 'ARTICLE')
            assert.equal(group.role, 'group')
            assert.equal(group.focusable, false)
            assert.equal(group.pointerHandler, false)
            assert.equal(group.registeredSurface, false)
            assert.equal(group.stacked, false)
            assert.equal(group.radius, '10px')
            assert.equal(group.radiusRole, 'var(--dc-radius-internal)')
            assert.equal(group.background, theme === 'dark' ? 'rgb(24, 24, 24)' : 'rgb(243, 243, 243)')
            assert.equal(group.border, '1px')
            assert.equal(group.borderStyle, 'solid')
            assert.equal(group.borderColor, theme === 'dark' ? 'rgb(40, 40, 40)' : 'rgb(235, 235, 235)')
            assert.equal(group.padding, `${spacing}px`)
            assert.equal(group.title, group.expectedTitle)
            assert.ok(group.name?.endsWith(`— ${group.title}`))
            assert.equal(group.titleFont, `${Math.round(14 * scale)}px`)
            assert.equal(group.titleWeight, '900')
            assert.equal(group.titleLine, `${Math.round(20 * scale)}px`)
            assert.equal(group.titleColor, theme === 'dark' ? 'rgb(245, 245, 245)' : 'rgb(5, 5, 5)')
            assert.equal(group.titleGap, spacing)
            assert.ok(Math.abs(group.titleCenterDelta) <= .5, 'slot title is centered without changing its Heading contract')
            assert.equal(group.pairPadding, '0px')
            assert.equal(group.width, 2 * evidence.intrinsic + spacing + 2 * (spacing + 1))
            assert.equal(group.height, evidence.cardHeight + Math.round(20 * scale) + spacing + 2 * (spacing + 1))
            assert.equal(group.buttonCount, 2)
            assert.deepEqual(group.order, ['replace', 'keep'], 'incoming left and current right in actual DOM and geometry')
            assert.equal(group.buttonsAccessible, true)
          }
          assert.equal(evidence.overflowY, width < 1920)
          assert.equal(evidence.headingSize, `${Math.round(14 * scale)}px`)
          assert.equal(evidence.headingWeight, '900')
          assert.equal(evidence.headingLine, `${Math.round(20 * scale)}px`)
          assert.equal(evidence.bodySize, `${Math.round(12 * scale)}px`)
          assert.equal(evidence.bodyWeight, '500')
          assert.equal(evidence.bodyLine, `${Math.round(18 * scale)}px`)
          assert.equal(evidence.bodyColor, theme === 'dark' ? 'rgb(165, 165, 165)' : 'rgb(45, 45, 45)')
          assert.equal(evidence.fallback.primitive, true)
          assert.equal(evidence.fallback.width, Math.round(48 * scale))
          assert.equal(evidence.fallback.height, Math.round(48 * scale))
          assert.equal(evidence.fallback.radius, '10px')
          assert.equal(evidence.fallback.font, `${Math.round(14 * scale)}px`)
          assert.equal(evidence.fallback.color, theme === 'dark' ? 'rgb(245, 245, 245)' : 'rgb(5, 5, 5)')
          assert.equal(evidence.titleHeight, Math.round(32 * scale))
          assert.equal(evidence.closeWidth, Math.round(32 * scale))
          assert.equal(evidence.closeRadius, '10px')
          assert.equal(evidence.titleRadius, '10px')
          assert.equal(evidence.iconSize, `${Math.round(20 * scale)}px`)
          assert.equal(evidence.image, Math.round(48 * scale))
          assert.equal(evidence.insetTop, Math.round(8 * scale) + 1)
          assert.equal(Number.isInteger(evidence.dialogX), true)
          assert.equal(Number.isInteger(evidence.dialogY), true)
          assert.equal(evidence.headerGap, Math.round(8 * scale))
          assert.equal(evidence.scrollbars, 'none')
          if (width === 1920) {
            await dialog.locator('.conflicts-close').hover()
            const tip = page.locator('.app-global-tooltip')
            await tip.waitFor({ state: 'visible' })
            await page.waitForFunction(() => {
              const el = document.querySelector<HTMLElement>('.app-global-tooltip')
              return el && el.style.width && el.style.visibility !== 'hidden'
            })
            assert.equal(await tip.textContent(), "Annuler l'ajout de la panoplie")
            assert.equal(await tip.evaluate(el => getComputedStyle(el).borderRadius), '10px')
            assert.equal(await tip.evaluate(el => {
              const r = el.getBoundingClientRect()
              return [r.x, r.y, r.width, r.height].every(Number.isInteger) && r.left >= 0 && r.right <= innerWidth
            }), true)
            await page.mouse.move(width / 2, 1)
            await tip.waitFor({ state: 'hidden' })
          }
          console.log('CONFLICTS_GEOMETRY', JSON.stringify({ theme, width, height,
            cardWidth: evidence.intrinsic, cardHeight: evidence.cardHeight,
            group: evidence.groups[0], columns: evidence.columns, rows: evidence.rows,
            pairGap: evidence.pairGap, groupGap: evidence.groupGap, rowGap: evidence.rowGap,
            overflowX: evidence.overflowX, overflowY: evidence.overflowY,
            dialogWidth: evidence.dialogWidth, dialogHeight: evidence.dialogHeight }))
          const choice = dialog.locator('.conflicts-choice').first()
          await choice.focus()
          await page.keyboard.press('Tab')
          const focused = dialog.locator('.conflicts-choice').nth(1)
          const before = await focused.boundingBox()
          await page.waitForFunction(({ theme }) => {
            const el = document.activeElement
            return el?.matches('.conflicts-choice:focus-visible') && getComputedStyle(el).borderColor === (theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)')
          }, { theme })
          const focus = await focused.evaluate(el => ({ color: getComputedStyle(el).borderColor, matches: el.matches(':focus-visible') }))
          assert.equal(focus.matches, true)
          assert.equal(focus.color, theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)')
          assert.deepEqual(await focused.boundingBox(), before)
          if (width === 1920) {
            await page.keyboard.press('Enter')
            assert.equal(await focused.getAttribute('aria-pressed'), 'true')
            await focused.focus()
            await page.waitForFunction(({ theme }) => {
              const el = document.activeElement
              return el?.getAttribute('aria-pressed') === 'true' && el.matches(':focus-visible') &&
                getComputedStyle(el).borderColor === (theme === 'dark' ? 'rgb(255, 255, 255)' : 'rgb(0, 0, 0)')
            }, { theme })
            assert.deepEqual(await focused.boundingBox(), before, 'selected Focus keeps the compact border box')
          }
          if (width === 1920) {
            await page.screenshot({ path: resolve(tmpdir(), `BuildPlanner-conflicts-nested-${theme}.png`) })
            // An unusually long slot label can widen its group, never the cards.
            // This transient DOM fixture does not change the production labels.
            const groupTitle = dialog.locator('.item-set-conflict-list .conflicts-group-title').first()
            const originalTitle = await groupTitle.textContent()
            await groupTitle.evaluate(el => {
              el.textContent = 'Emplacement de destination réservé '.repeat(4)
              window.dispatchEvent(new Event('resize'))
            })
            await page.waitForFunction(() => {
              const group = document.querySelector<HTMLElement>('.item-set-conflict-list > .item-set-conflict-row')!
              const title = group.querySelector<HTMLElement>('.conflicts-group-title')!
              const css = getComputedStyle(group)
              return document.querySelector('.conflicts-measured') &&
                group.getBoundingClientRect().width === Math.ceil(title.getBoundingClientRect().width +
                  parseFloat(css.paddingLeft) + parseFloat(css.paddingRight) + 2)
            })
            assert.equal(await choice.evaluate(el => el.getBoundingClientRect().width), evidence.intrinsic)
            await groupTitle.evaluate((el, text) => { el.textContent = text; window.dispatchEvent(new Event('resize')) }, originalTitle)
            await page.waitForFunction(expected => {
              const group = document.querySelector('.item-set-conflict-list > .item-set-conflict-row')!
              return document.querySelector('.conflicts-measured') && group.getBoundingClientRect().width === expected
            }, evidence.groups[0]!.width)
          }
        }
        // Force finite viewport overflow without changing the data or recipe.
        await page.setViewportSize({ width: 1280, height: 500 })
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
        const viewport = dialog.locator('.dc-scroll-area__viewport')
        assert.equal(await viewport.evaluate(el => el.scrollHeight > el.clientHeight), true)
        await viewport.evaluate(el => { el.scrollTop = 0 })
        await page.waitForFunction(() => {
          const el = document.querySelector('.conflicts-scroll .dc-scroll-area__viewport')!
          return getComputedStyle(el).maskImage !== 'none'
        })
        await dialog.locator('.conflicts-choice').last().focus()
        assert.ok(await viewport.evaluate(el => el.scrollTop > 0), 'shared descendant-focus reveal reaches the last pair')
        await page.keyboard.press('Escape')
        await dialog.waitFor({ state: 'hidden' })
        assert.deepEqual((await persisted(page)).slots, state.slots)
        assert.deepEqual(errors, [])
      } finally { await context.close() }
    }
  } finally { await browser?.close(); await server.close() }
})

test('Four real ring candidates align as two derived pairs and keep solitary ordinary groups centered', { timeout: 180_000 }, async () => {
  const server = await createServer({ configFile: resolve(root, 'vite.config.ts'), logLevel: 'silent', server: { host: '127.0.0.1', port: 0, strictPort: false } })
  let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined
  try {
    await server.listen()
    const address = server.httpServer!.address()
    assert.ok(address && typeof address !== 'string')
    const url = `http://127.0.0.1:${address.port}/`
    const catalog = await (await fetch(`${url}__dofus-companion/catalog.json`)).json() as CatalogData
    const index = createEquipmentSearchIndex(catalog.items, catalog.itemSets)
    browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--disable-skia-graphite'] })

    const witnesses = [
      { id: '97', ordinary: 1 },
      { id: '514', ordinary: 2 },
      { id: '499', ordinary: 4 },
    ]
    for (const theme of ['dark', 'light']) {
      for (const witness of witnesses) {
        const set = catalog.itemSets[witness.id]!
        const incoming = set.item_ids.map(id => catalog.items[String(id)]).filter((item): item is CatalogItem => Boolean(item))
        const excluded = new Set(incoming.map(item => item.id))
        const state = createEmptyBuildState()
        for (const slot of BUILD_SLOTS) {
          const current = index.rows.find(row => slot.accepts(row.item) && !excluded.has(row.item.id))?.item
          assert.ok(current, `${set.name} has a distinct real equipped witness for ${slot.key}`)
          state.slots[slot.key] = current.id
          excluded.add(current.id)
        }
        const plan = prepareFastItemSetAddition(incoming, state.slots, catalog.items)
        assert.equal(plan.decisions.length, witness.ordinary, `${set.name} retains the audited ordinary conflict witness`)
        assert.equal(plan.rings?.candidates.length, 4, `${set.name} renders two incoming and two equipped candidates`)

        const context = await browser.newContext({ viewport: { width: 1920, height: 1080 } })
        await context.addInitScript(({ state, theme }) => {
          localStorage.setItem('buildplanner-state', JSON.stringify(state))
          localStorage.setItem('buildplanner-theme', theme)
        }, { state, theme })
        const page = await context.newPage()
        const errors: string[] = []
        page.on('pageerror', error => errors.push(error.message))
        try {
          await page.goto(url)
          await page.locator('.app-loading-overlay').waitFor({ state: 'hidden' })
          await search(page, set.name)
          await page.locator('.search-rich-card__set').filter({ hasText: set.name }).first().click()
          const setDialog = page.getByRole('dialog', { name: `Panoplie ${set.name}` })
          await setDialog.getByRole('button', { name: 'Ajouter la sélection' }).click()
          const dialog = page.getByRole('dialog', { name: 'Choisir quel item garder' })
          await dialog.waitFor({ state: 'visible' })
          assert.equal(await dialog.locator('.item-set-conflict-list > .item-set-conflict-row').count(), witness.ordinary,
            `${set.name}: actual ordinary decision count`)
          const ringButtons = dialog.locator('[data-item-set-ring-id]')
          const expectedIds = [...plan.rings!.incoming.map(entry => String(entry.item.id)),
            ...plan.rings!.candidates.filter(candidate => candidate.sourceSlot).map(candidate => String(candidate.item.id))]
          assert.deepEqual(await ringButtons.evaluateAll(elements => elements.map(element => element.getAttribute('data-item-set-ring-id'))), expectedIds,
            `${set.name}: incoming first, existing C1 order preserved within category`)

          for (const [width, height] of [[1920,1080],[2560,1440],[3840,2160],[1366,768],[1280,720]]) {
            await page.setViewportSize({ width, height })
            await page.waitForFunction(() => {
              const panel = document.querySelector('.item-set-conflict-dialog')
              const card = panel?.querySelector('.conflicts-choice')
              return panel?.classList.contains('conflicts-measured') && card &&
                Math.abs(card.getBoundingClientRect().width - parseFloat(getComputedStyle(card).getPropertyValue('--conflicts-card-width'))) < .1
            })
            await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
            const layout = await dialog.evaluate(element => {
              const panel = element as HTMLElement
              const overlay = panel.closest<HTMLElement>('.item-set-conflict-dialog')!
              const style = getComputedStyle(panel), overlayStyle = getComputedStyle(overlay)
              const list = panel.querySelector<HTMLElement>('.item-set-conflict-list')!
              const groups = [...list.querySelectorAll<HTMLElement>(':scope > .item-set-conflict-row')]
              const rowGap = parseFloat(getComputedStyle(list).columnGap)
              const groupWidth = groups[0]!.getBoundingClientRect().width
              const targetTwoGroupWidth = 2 * groupWidth + rowGap
              const panelChrome = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
                + parseFloat(style.borderLeftWidth) + parseFloat(style.borderRightWidth)
              const available = overlay.getBoundingClientRect().width
                - parseFloat(overlayStyle.paddingLeft) - parseFloat(overlayStyle.paddingRight) - panelChrome
              const ring = panel.querySelector<HTMLElement>('.conflicts-ring-section')!
              const options = ring.querySelector<HTMLElement>('.conflicts-ring-options')!
              const ringStyle = getComputedStyle(ring), optionStyle = getComputedStyle(options)
              const ringCards = [...options.querySelectorAll<HTMLElement>('.conflicts-choice')]
              const rects = ringCards.map(card => card.getBoundingClientRect())
              const ringChrome = parseFloat(ringStyle.paddingLeft) + parseFloat(ringStyle.paddingRight)
                + parseFloat(ringStyle.borderLeftWidth) + parseFloat(ringStyle.borderRightWidth)
              const pairGap = parseFloat(optionStyle.columnGap) || parseFloat(getComputedStyle(ringCards[0]!).getPropertyValue('--dc-space-content'))
              const expectedCenterGap = targetTwoGroupWidth - ringChrome - 4 * rects[0]!.width - 2 * pairGap
              const ringCenterGap = rects[2]!.left - rects[1]!.right
              const viewport = panel.querySelector<HTMLElement>('.dc-scroll-area__viewport')!
              const listRect = list.getBoundingClientRect(), solo = groups.length === 1 ? groups[0]!.getBoundingClientRect() : null
              return {
                theme: document.documentElement.dataset.theme,
                ringColumns: Number(style.getPropertyValue('--conflicts-ring-columns')),
                fourSingleRow: options.classList.contains('conflicts-ring-options--four'),
                ringWidth: ring.getBoundingClientRect().width, optionsWidth: options.getBoundingClientRect().width,
                targetTwoGroupWidth, available, groupWidth, listWidth: listRect.width, listGap: rowGap,
                sectionChrome: ringChrome, pairGap, expectedCenterGap, ringCenterGap,
                ringRows: new Set(rects.map(rect => Math.round(rect.top * 100) / 100)).size,
                ringCardWidths: rects.map(rect => rect.width), ordinaryCardWidths: [...list.querySelectorAll<HTMLElement>('.conflicts-choice')].map(card => card.getBoundingClientRect().width),
                mediaWidth: ringCards[0]!.querySelector<HTMLElement>('.conflicts-choice-icon')?.getBoundingClientRect().width,
                sectionCentered: Math.abs((ring.getBoundingClientRect().left + ring.getBoundingClientRect().right
                  - panel.querySelector('.conflicts-content')!.getBoundingClientRect().left
                  - panel.querySelector('.conflicts-content')!.getBoundingClientRect().right) / 2) <= .5,
                soloCenterDelta: solo ? Math.abs((solo.left + solo.right - listRect.left - listRect.right) / 2) : null,
                overflowX: viewport.scrollWidth > viewport.clientWidth + 1,
                overflowY: viewport.scrollHeight > viewport.clientHeight + 1,
                panelWidth: panel.getBoundingClientRect().width, panelHeight: panel.getBoundingClientRect().height,
                dialogRadius: style.borderRadius,
                cardRadius: getComputedStyle(ringCards[0]!).borderRadius,
              }
            })
            const scale = Math.max(1, width / 1920)
            assert.equal(layout.ringCardWidths.length, 4)
            assert.equal(new Set([...layout.ringCardWidths, ...layout.ordinaryCardWidths]).size, 1,
              `${set.name}: all ordinary and ring cards keep the common intrinsic width`)
            assert.equal(layout.sectionCentered, true, `${set.name}: ring heading and section remain centered`)
            assert.equal(layout.dialogRadius, '18px')
            assert.equal(layout.cardRadius, '10px')
            assert.ok(layout.panelWidth <= width && layout.panelHeight <= height, `${set.name}: dialogue stays within viewport`)
            assert.equal(layout.overflowX, false, `${set.name}: no horizontal scroll or clipping`)
            if (layout.available + .5 >= layout.targetTwoGroupWidth && layout.expectedCenterGap >= 0) {
              assert.equal(layout.fourSingleRow, true, `${set.name} at ${width}: four cards fit as two centered pairs`)
              assert.equal(layout.ringRows, 1)
              assert.ok(Math.abs(layout.ringWidth - layout.targetTwoGroupWidth) <= .5,
                `${set.name} at ${width}: outer ring section aligns to the two-group row`)
              assert.ok(Math.abs(layout.ringCenterGap - layout.expectedCenterGap) <= .5,
                `${set.name} at ${width}: center gap is derived from measured structural widths`)
            } else {
              assert.equal(layout.fourSingleRow, false, `${set.name} at ${width}: responsive four-ring layout wraps`)
              assert.equal(layout.ringColumns, 2)
              assert.equal(layout.ringRows, 2, `${set.name} at ${width}: four candidates prefer a 2+2 composition`)
            }
            if (set.id === 97 && width >= 1920) {
              assert.equal(layout.soloCenterDelta, 0, `${set.name}: its single ordinary group is centered in the available grid width`)
              assert.ok(Math.abs(layout.listWidth - layout.targetTwoGroupWidth) <= .5,
                `${set.name}: the lone group uses the available aligned grid width without stretching`)
            }
            if (width === 1280 && height === 720) assert.ok(layout.panelHeight <= height,
              `${set.name}: short viewports keep the dialogue inside the window`)
            if (width === 1920) {
              await ringButtons.first().click()
              assert.deepEqual(await ringButtons.evaluateAll(elements => elements.map(element => element.getAttribute('data-item-set-ring-id'))), expectedIds,
                `${set.name}: toggling selection does not reorder candidates`)
              await ringButtons.first().click()
              await ringButtons.first().focus()
              await page.keyboard.press('Tab')
              assert.equal(await page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.itemSetRingId), expectedIds[1],
                `${set.name}: Tab sequence follows incoming-first DOM order`)
            }
            console.log('CONFLICTS_RING_LAYOUT', JSON.stringify({ set: set.name, theme, width, height,
              columns: layout.ringColumns, singleRow: layout.fourSingleRow, widthDelta: layout.ringWidth - layout.targetTwoGroupWidth,
              centerGap: layout.ringCenterGap, expectedCenterGap: layout.expectedCenterGap,
              soloCenterDelta: layout.soloCenterDelta, overflowX: layout.overflowX, overflowY: layout.overflowY }))
            assert.equal(layout.mediaWidth, Math.round(48 * scale), `${set.name}: long-name cards retain the shared projected media track`)
          }
          assert.deepEqual(errors, [])
        } finally { await context.close() }
      }
    }
  } finally { await browser?.close(); await server.close() }
})
