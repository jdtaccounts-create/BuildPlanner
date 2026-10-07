import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { deriveBuildGeometry } from '../src/compositions/buildGeometry'
import { sharedItemMediaPrimaryReference } from './helpers/buildGeometryFixture'
import { BUILDPLANNER_COVERED_CONTRACTS } from '../src/adapters/ui/coveredContracts'
import { iconPalette } from '../src/adapters/liquid/BuildPlannerLiquidAdapter'
import {
  LIQUID_MATERIAL,
  MAX_DEVICE_PIXEL_RATIO,
  MAX_LIGHT_EMITTERS,
  MAX_LIQUID_LENSES,
} from '@dofus-companion/ui/liquid'

const projectRoot = resolve(import.meta.dirname, '..')
const read = (path: string) => readFileSync(resolve(projectRoot, path), 'utf8')

function region(source: string, start: string, end: string) {
  const startIndex = source.indexOf(start)
  assert.notEqual(startIndex, -1, `missing region start: ${start}`)
  const endIndex = source.indexOf(end, startIndex + start.length)
  assert.notEqual(endIndex, -1, `missing region end: ${end}`)
  return source.slice(startIndex, endIndex)
}

function paletteFixtureImage(color: readonly [number, number, number]): HTMLImageElement {
  const pixels = new Uint8ClampedArray(40 * 40 * 4)
  for (let index = 0; index < pixels.length; index += 4) {
    pixels[index] = color[0]
    pixels[index + 1] = color[1]
    pixels[index + 2] = color[2]
    pixels[index + 3] = 255
  }
  return { pixels } as unknown as HTMLImageElement
}

test('icon-dominant relic slots use their current icon wrapper and preserve distinct host accents', () => {
  const app = read('src/App.vue')
  const adapter = read('src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
  const dofusSlots = region(app, '<div class="dofus-slot-row"', '</div>\n          </div>')
  const previousDocument = Object.getOwnPropertyDescriptor(globalThis, 'document')
  let paintedImage: HTMLImageElement | null = null

  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    value: {
      createElement: () => ({
        width: 0,
        height: 0,
        getContext: () => ({
          drawImage: (image: HTMLImageElement) => { paintedImage = image },
          getImageData: () => ({
            data: (paintedImage as unknown as { pixels: Uint8ClampedArray }).pixels,
          }),
        }),
      }),
    } as unknown as Document,
  })

  try {
    const turquoise = iconPalette(paletteFixtureImage([0, 198, 255]))?.[0]
    const ochre = iconPalette(paletteFixtureImage([255, 174, 0]))?.[0]

    assert.deepEqual(turquoise, [0, 198, 255])
    assert.deepEqual(ochre, [255, 174, 0])
    assert.notDeepEqual(turquoise, ochre, 'two distinct icon palettes must retain distinct host accents')
  } finally {
    if (previousDocument) Object.defineProperty(globalThis, 'document', previousDocument)
    else Reflect.deleteProperty(globalThis, 'document')
  }

  assert.match(dofusSlots, /class="icon-slot-item"/)
  assert.match(adapter, /querySelectorAll<HTMLElement>\('\[data-accent-profile="icon-dominant"\]'\)/)
  assert.match(adapter, /querySelector<HTMLImageElement>\('\.icon-slot-item img'\)/)
  assert.doesNotMatch(adapter, /querySelector<HTMLImageElement>\('\.build-item-card img'\)/)
  assert.match(adapter, /element\.style\.setProperty\('--bp-accent-color', `rgb\(\$\{colors\[0\]\[0\]\} \$\{colors\[0\]\[1\]\} \$\{colors\[0\]\[2\]\}\)`\)/)
})

function cssRule(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = source.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`))
  assert.ok(match, `missing CSS rule: ${selector}`)
  return match[1]
}

function lastCssRule(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const matches = [...source.matchAll(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`, 'g'))]
  assert.ok(matches.length > 0, `missing CSS rule: ${selector}`)
  return matches.at(-1)![1]
}

function stringArray(source: string, name: string) {
  const match = source.match(new RegExp(`const ${name} = \\[([^\\]]+)\\]`))
  assert.ok(match, `missing string array: ${name}`)
  return [...match[1].matchAll(/'([^']+)'/g)].map((entry) => entry[1])
}

test('the three quick Exos consume DcColoredFrost without adopting the slot pressed interaction', () => {
  const app = read('src/App.vue')
  const style = read('src/style.css')
  const exoData = region(app, 'const quickExoticBonuses = computed(() => [', 'const activeItemExoticForgemagieRows')
  const exoMarkup = region(app, '<section class="quick-exotic-panel"', '<DcFrostPanel class="characteristic-allocation"')
  const geometry = read('src/compositions/buildGeometry.css')
  const exoPanel = cssRule(style, '.quick-exotic-panel') + cssRule(geometry, '.app-shell .quick-exotic-panel')
  const exoToggle = cssRule(style, '.quick-exotic-toggle') + cssRule(geometry, '.app-shell .quick-exotic-toggle')

  assert.deepEqual([...exoData.matchAll(/key: '(actionPoints|movementPoints|range)'/g)].map((entry) => entry[1]), [
    'actionPoints',
    'movementPoints',
    'range',
  ])
  assert.equal(exoMarkup.match(/<DcColoredFrost\b/g)?.length, 1, 'the single v-for host renders the three Exos')
  assert.match(exoMarkup, /<DcColoredFrost[\s\S]*?v-for="bonus in quickExoticBonuses"/)
  assert.match(exoMarkup, /radius="compact"/)
  assert.match(exoMarkup, /:profile="quickExoticAccentProfile\(bonus\.key\)"/)
  assert.match(exoMarkup, /:accent-level="bonus\.active \? 'asserted' : undefined"/)
  assert.doesNotMatch(exoMarkup, /:emitter=/, 'asserted derives emission inside the common primitive')
  assert.match(exoMarkup, /:aria-pressed="bonus\.active"/)
  assert.match(exoMarkup, /@click="toggleQuickExoticBonus\(bonus\.key\)"/)
  assert.doesNotMatch(exoMarkup, /\s(?:pressable|pressed|:pressed)(?=[\s=>])/, 'an Exo toggle does not borrow the slot press interaction')
  assert.doesNotMatch(exoMarkup, /frost-subpanel|frost-control/, 'the migrated Exos do not reactivate a legacy material')
  assert.match(exoPanel, /grid-template-columns:\s*var\(--bp-geo-exo-tracks\);/)
  assert.match(exoPanel, /gap:\s*var\(--dc-space-content\);/)
  assert.match(exoPanel, /width:\s*100%;/)
  assert.match(exoPanel, /justify-self:\s*start;/)
  assert.doesNotMatch(exoPanel, /\b(?:88|280)px\b/, 'an observed button width never owns the useful panel width')
  assert.match(exoToggle, /width:\s*100%;/)
  assert.match(exoToggle, /height:\s*var\(--bp-geo-s34\);/)
  assert.match(exoToggle, /min-height:\s*var\(--bp-geo-s34\);/)

  for (const width of [1920, 2560, 3840]) {
    const g = deriveBuildGeometry(width, sharedItemMediaPrimaryReference)
    assert.equal(g.exo, Math.round(128 * width / 1920))
    assert.equal(3 * g.exo + g.exoGaps[0]! + g.exoGaps[1]!, Math.round(400 * width / 1920))
    assert.ok(Math.abs(g.exoGaps[0]! - g.exoGaps[1]!) <= 1)
  }
  assert.ok(BUILDPLANNER_COVERED_CONTRACTS.some((entry) => entry.consumerId === 'quick-exotic-toggles-colored-frost' && entry.contractId === 'frost-colored'))
})

test('all sixteen equipment slots use three DcColoredFrost loops and preserve their domain workflows', () => {
  const app = read('src/App.vue')
  const layout = region(app, 'ref="characterLayout"', '<DcWorkspaceOverlay v-if="showSlotPicker"')
  const legendaryProfile = region(app, 'function legendaryAccentProfile()', '// Slots ordinaires')
  const components = [...layout.matchAll(/<DcColoredFrost\b[\s\S]*?<\/DcColoredFrost>/g)]
    .map((entry) => entry[0])
    .filter((component) => /slotAccentProfile\(slotItems\[slot\.key\]/.test(component))
  const left = stringArray(app, 'LEFT_CHARACTER_SLOT_KEYS')
  const right = stringArray(app, 'RIGHT_CHARACTER_SLOT_KEYS')
  const bottom = stringArray(app, 'DOFUS_SLOT_KEYS')

  assert.deepEqual(left, ['amulet', 'shield', 'ring1', 'belt', 'boots'])
  assert.deepEqual(right, ['hat', 'weapon', 'ring2', 'cloak', 'pet'])
  assert.deepEqual(bottom, ['dofus1', 'dofus2', 'dofus3', 'dofus4', 'dofus5', 'dofus6'])
  assert.equal(left.length + right.length + bottom.length, 16)
  assert.equal(components.length, 3, 'left, right and Dofus loops each own one common primitive')
  assert.equal(components.filter((component) => /\spressable(?:\s|>)/.test(component)).length, 3)
  assert.equal(components.filter((component) => /radius="compact"/.test(component)).length, 3)
  assert.equal(components.filter((component) => /as="button"/.test(component) && /type="button"/.test(component)).length, 3)
  assert.equal(components.filter((component) => /:accent-level="slotAccentLevel\(slotItems\[slot\.key\]/.test(component)).length, 3)
  assert.equal(components.filter((component) => /:emitter=/.test(component)).length, 0, 'asserted derives emission inside the common primitive')
  assert.equal(components.filter((component) => /@click\.stop="openSlotPicker\(slot\.key, \$event\)"/.test(component)).length, 3)
  assert.equal(components.filter((component) => /:data-search-slot-key="slot\.key"/.test(component)).length, 3)
  assert.equal(components.filter((component) => /@mouseenter="showSlotHoverPreview\(slot\.key, \$event\)"/.test(component)).length, 3)
  assert.equal(components.filter((component) => /@mouseleave="hideSlotHoverPreview"/.test(component)).length, 3)
  assert.equal(components.filter((component) => /@dblclick\.stop="openDofusDb\(slotItems\[slot\.key\]!\.id\)"/.test(component)).length, 3)
  assert.ok(components.every((component) => !/slotForgemagieTone\(slot\.key\)/.test(component)))
  assert.equal(components.filter((component) => /:semantic-state="slotHasConditionIssues\(slot\.key\) \? 'danger' : undefined"/.test(component)).length, 3)
  assert.ok(components.every((component) => !/\s:pressed=|\spressed(?:\s|>)/.test(component)))
  assert.ok(components.every((component) => !/frost-subpanel|frost-control/.test(component)))
  assert.ok(components.every((component) => !/rimTopology|perimeter|mask|<svg/.test(component)), 'a slot provides a profile only; DcColoredFrost remains the sole material owner')
  assert.ok(components.every((component) => !/<button\b/.test(component)), 'the common button never nests a second button')
  assert.equal(layout.match(/class="icon-slot-item"/g)?.length, 3, 'the slot image wrapper no longer borrows the legacy build-item-card recipe')
  assert.doesNotMatch(layout, /class="item-card build-item-card icon-slot-item"/)

  assert.equal(layout.match(/v-for="slot in leftCharacterSlots"/g)?.length, 1)
  assert.equal(layout.match(/v-for="slot in rightCharacterSlots"/g)?.length, 1)
  assert.equal(layout.match(/v-for="slot in dofusCharacterSlots"/g)?.length, 1)
  assert.equal(layout.match(/:profile="slotAccentProfile\(slotItems\[slot\.key\]\)"/g)?.length, 2)
  assert.equal(layout.match(/:profile="slotAccentProfile\(slotItems\[slot\.key\], true\)"/g)?.length, 1)
  assert.equal(layout.match(/:accent-level="slotAccentLevel\(slotItems\[slot\.key\]\)"/g)?.length, 2)
  assert.equal(layout.match(/:accent-level="slotAccentLevel\(slotItems\[slot\.key\], true\)"/g)?.length, 1)
  assert.equal(layout.match(/:data-set-id="itemSetIdForItem\(slotItems\[slot\.key\]\)"/g)?.length, 2)
  assert.match(layout, /'iconic-relic': Boolean\(slotItems\[slot\.key\]\)/)
  assert.match(legendaryProfile, /source: 'preset-gradient'/)
  assert.match(legendaryProfile, /var\(--dc-legendary-cyan\)[\s\S]*?var\(--dc-legendary-neutral\)[\s\S]*?var\(--dc-legendary-pink\)/)
  assert.doesNotMatch(legendaryProfile, /rgb\(|#(?:2bd6ff|f8fcff|ff58c1)/i)
  assert.doesNotMatch(legendaryProfile, /emitter|rim|border|mask|svg/i)
  assert.ok(BUILDPLANNER_COVERED_CONTRACTS.some((entry) => entry.consumerId === 'character-equipment-item-slots-colored-frost' && entry.contractId === 'frost-colored'))
})

test('BuildPlanner maps singleton and active sets to generic tinted and asserted levels', () => {
  const app = read('src/App.vue')
  const adapter = read('src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
  const singletonProbes = region(app, 'const singletonSetPaletteCards = computed', 'const setBonusCards = computed')
  const slotLevel = region(app, 'function slotAccentLevel', 'function effectValue')
  const stage = region(app, '<div class="character-stage">', 'ref="characterLayout"')

  assert.match(singletonProbes, /equippedSetIds\.value/)
  assert.match(singletonProbes, /filter\(\(setId\) => !activeSetIds\.value\.includes\(setId\)\)/)
  assert.match(singletonProbes, /itemSets\[String\(setId\)\]\?\.item_ids/)
  assert.match(stage, /v-for="probe in singletonSetPaletteCards"/)
  assert.match(stage, /data-set-palette/)
  assert.match(stage, /:data-set-id="probe\.setId"/)
  assert.match(stage, /<img v-for="item in probe\.items"[\s\S]*?:src="imageUrl\(item\)"/)
  assert.match(adapter, /querySelectorAll<HTMLElement>\('\[data-set-palette\]\[data-set-id\]'\)/)
  assert.match(adapter, /querySelectorAll<HTMLImageElement>\('\.set-bonus-items img, \.item-set-piece-card img'\)/)
  assert.match(adapter, /querySelectorAll<HTMLElement>\(`\[data-set-id="\$\{setId\}"\]`\)/)
  assert.match(adapter, /element\.style\.setProperty\('--bp-accent-color', cssColor\)/)

  assert.match(slotLevel, /if \(isLegendaryItem\(item\) \|\| iconDominant\) return 'asserted'/)
  assert.match(slotLevel, /const setId = itemSetIdForItem\(item\)/)
  assert.match(slotLevel, /if \(!setId\) return undefined/)
  assert.match(slotLevel, /return activeSetIdForItem\(item\) \? 'asserted' : 'tinted'/)
})

test('BuildPlanner keeps domain accent resolution in the host adapter', () => {
  const app = read('src/App.vue')
  const adapter = read('src/adapters/liquid/BuildPlannerLiquidAdapter.ts')

  assert.match(app, /function quickExoticAccentProfile\(key: ExoticBonus\): AccentProfile/)
  assert.match(app, /function slotAccentProfile\(item: CatalogItem \| null \| undefined, iconDominant = false\): AccentProfile \| undefined/)
  assert.match(app, /if \(isLegendaryItem\(item\)\) return LEGENDARY_ACCENT_PROFILE/)
  assert.match(app, /source: 'icon-dominant'/)
  assert.match(app, /source: 'set-dominant'/)

  const genericEmitter = adapter.indexOf("'--dc-liquid-emitter-color'")
  const frostCompatibility = adapter.indexOf("getPropertyValue('--frost-color')")
  const setCompatibility = adapter.indexOf("getPropertyValue('--set-accent')", frostCompatibility)
  assert.ok(genericEmitter >= 0 && genericEmitter < frostCompatibility && frostCompatibility < setCompatibility)
  assert.match(adapter, /document\.querySelectorAll<HTMLElement>\('\[data-liquid-emitter\]'\)/)
  assert.match(adapter, /radius: EMITTER_DIFFUSE_RADIUS,[\s\S]*?strength: EMITTER_DIFFUSE_STRENGTH,/)
  assert.doesNotMatch(adapter, /emitterStrengthFromStyles|dc-liquid-emitter-strength-scale|strength\s*\/\s*2/)

  assert.doesNotMatch(app, /exo-color|dofus-color|legendary-material|set-color/i)
})

test('slot material ignores legacy forgemagie markers and derives invalid conditions from one equipped source', () => {
  const app = read('src/App.vue')
  const style = read('src/style.css')
  const adapter = read('src/adapters/liquid/BuildPlannerLiquidAdapter.ts')

  assert.doesNotMatch(app, /slotForgemagieTone/)
  assert.match(app, /const conditionIssues = computed<EquippedConditionIssue\[]>\(\(\) => BUILD_SLOTS\.flatMap/)
  assert.match(app, /const hasConditionIssues = computed\(\(\) => conditionIssues\.value\.length > 0\)/)
  assert.match(app, /const conditionIssuesBySlot = computed\(\(\) => new Map\(conditionIssues\.value\.map/)
  assert.match(app, /function slotHasConditionIssues\(slotKey: BuildSlot\['key'\]\): boolean/)
  assert.match(app, /v-if="hasConditionIssues"/)
  assert.match(app, /function slotUsesIconDominantProfile\(slot: BuildSlot\): boolean/)
  assert.match(app, /v-for="\(entry, entryIndex\) in conditionIssuesForDialog"[\s\S]*?class="slot-card compact-slot-card condition-issues-card__slot"[\s\S]*?:profile="slotAccentProfile\(entry\.item, slotUsesIconDominantProfile\(entry\.slot\)\)"[\s\S]*?:accent-level="slotAccentLevel\(entry\.item, slotUsesIconDominantProfile\(entry\.slot\)\)"[\s\S]*?:data-set-id="itemSetIdForItem\(entry\.item\)"[\s\S]*?:class="\{ filled: true \}"/)
  assert.doesNotMatch(app, /conditionCardLab|CONDITION_CARD_LAB|condition-card-lab|dc-lab-condition/i)
  assert.doesNotMatch(app, /condition-issues-card__slot"[\s\S]*?semantic-state="danger"/)
  assert.equal((app.match(/:semantic-state="slotHasConditionIssues\(slot\.key\) \? 'danger' : undefined"/g) || []).length, 3)
  assert.doesNotMatch(app, /equippedConditionIssues|isItemConditionInvalid|condition-invalid/)
  assert.doesNotMatch(style, /\.slot-card[^\{]*\.fm-(?:exotic|overmage)\s*\{/)
  assert.doesNotMatch(style, /condition-invalid/)
  assert.doesNotMatch(style, /saturate\(1\.42\)|brightness\(1\.14\)|contrast\(1\.06\)/)
  assert.doesNotMatch(style, /\.quick-exotic-toggle[^\{]*(?::hover|:active)\s*\{/)
  assert.doesNotMatch(style, /\.slot-card[^\{]*:hover\s*\{[^}]*transform|\.slot-card[^\{]*:hover\s*\{[^}]*filter/s)

  assert.match(adapter, /element\.style\.setProperty\('--bp-accent-color', cssColor\)/)
  assert.match(adapter, /if \(element\.classList\.contains\('dc-frost-colored'\)\) element\.style\.removeProperty\('--set-accent'\)/)
  assert.match(adapter, /element\.style\.removeProperty\('--relic-color-a'\)/)
  assert.match(adapter, /element\.style\.removeProperty\('--relic-color-b'\)/)
  assert.match(adapter, /element\.style\.removeProperty\('--relic-color-c'\)/)
})

test('canonical geometry projects fixed equipment bricks and assigns remainders only to explicit spaces', () => {
  const style = read('src/style.css')
  const geometry = read('src/compositions/buildGeometry.css')
  const combined = (selector: string) => cssRule(style, selector) + cssRule(geometry, '.app-shell ' + selector)
  const stage = combined('.character-stage')
  const layout = combined('.character-layout')
  const bonusHost = cssRule(style, '.set-bonus-host')
  const portrait = lastCssRule(style, '.character-portrait')
  assert.match(stage, /--build-slot-size:\s*var\(--bp-geo-slot\);/)
  assert.match(stage, /--build-slot-gap:\s*var\(--bp-geo-gap\);/)
  assert.match(stage, /--bp-set-bonus-card-width:\s*var\(--bp-geo-bonus\);/)
  assert.equal(geometry.match(/--build-slot-size\s*:/g)?.length, 1)
  assert.equal(geometry.match(/--build-slot-gap\s*:/g)?.length, 1)
  assert.match(layout, /grid-template-columns:\s*var\(--bp-geo-center-tracks\);/)
  assert.match(layout, /grid-template-rows:\s*repeat\(6, var\(--build-slot-size\)\);/)
  assert.match(layout, /row-gap:\s*var\(--build-slot-gap\);/)
  assert.match(layout, /column-gap:\s*0;/)
  assert.match(layout, /height:\s*100%;/)
  assert.match(layout, /align-content:\s*start;/)
  assert.match(bonusHost, /position:\s*absolute;/)
  assert.match(bonusHost, /width:\s*stretch;/)
  assert.match(bonusHost, /bottom:\s*var\(--dc-space-panel\);/)
  assert.match(bonusHost, /overflow:\s*visible;/)
  assert.doesNotMatch(bonusHost, /(?:overflow|overflow-y)\s*:\s*(?:auto|scroll|hidden)/)
  for (const [selector, column] of [
    ['.set-bonus-host.left', '1 / 2'], ['.set-bonus-host.right', '15 / 16'],
    ['.character-slots.left', '3'], ['.character-slots.right', '13'],
    ['.character-center', '5 / 12'], ['.dofus-slot-row', '3 / 14'],
  ]) assert.ok(cssRule(geometry, '.app-shell ' + selector).includes('grid-column: ' + column + ';'))
  assert.match(combined('.dofus-slot-row'), /grid-template-columns:\s*var\(--bp-geo-slot-tracks\);/)
  assert.match(cssRule(style, '.character-slots'), /grid-template-rows:\s*repeat\(5, var\(--build-slot-size\)\);/)
  assert.match(cssRule(style, '.compact-slot-card'), /padding:\s*0;/)
  assert.match(portrait, /width:\s*100%;[\s\S]*?height:\s*100%;/)
  assert.doesNotMatch(portrait, /calc\(|268px/)
  const g = deriveBuildGeometry(1920, sharedItemMediaPrimaryReference)
  assert.deepEqual([g.slot, g.mini, g.bonus, g.portraitWidth, g.portraitHeight], [96, 40, 200, 408, 512])
  for (const width of [1920, 2560, 3840]) {
    const value = deriveBuildGeometry(width, sharedItemMediaPrimaryReference)
    assert.equal(value.slot, Math.round(96 * width / 1920))
    assert.equal(value.center, 2 * value.bonus + 6 * value.slot + value.centerSpaces.reduce((a,b) => a+b, 0))
    assert.ok([value.portraitWidth, value.portraitHeight, ...value.centerSpaces].every(Number.isInteger))
  }

  const app = read('src/App.vue')
  assert.match(app, /const characterLayoutSnapX = ref\(0\)/)
  assert.match(app, /const visibleCore = element\.querySelector<HTMLElement>\('\.character-center'\)/)
  assert.match(app, /const baseCoreLeft = visibleCore\.getBoundingClientRect\(\)\.left - characterLayoutSnapX\.value/)
  assert.match(app, /const nextSnap = Math\.round\(baseCoreLeft\) - baseCoreLeft/)
  assert.match(app, /element\.style\.setProperty\('--build-layout-snap-x', `\$\{normalizedSnap\}px`\)/)
  assert.match(app, /window\.dispatchEvent\(new CustomEvent\('buildplanner:liquid-layout-change'\)\)/)
  assert.match(app, /function handleCharacterRendererResize\(\): void \{\s*\n\s*snapCharacterLayoutToPixel\(\)/)
  assert.match(app, /await nextTick\(\)\s*\n\s*snapCharacterLayoutToPixel\(\)/)
  assert.match(app, /ref="characterLayout"[\s\S]*?'--build-layout-snap-x': `\$\{characterLayoutSnapX\}px`/)

  const adapter = read('src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
  assert.match(adapter, /window\.addEventListener\('buildplanner:liquid-layout-change', handleLiquidLayoutChange\)/)
  assert.match(adapter, /window\.removeEventListener\('buildplanner:liquid-layout-change', handleLiquidLayoutChange\)/)

  const emptySlot = cssRule(style, '.icon-empty-slot') + cssRule(geometry, '.app-shell .icon-empty-slot')
  const emptyIcon = cssRule(style, '.empty-slot-icon') + cssRule(geometry, '.app-shell .empty-slot-icon')
  assert.match(emptySlot, /width:\s*min\(var\(--bp-geo-s74\), 100%\);/)
  assert.match(emptySlot, /height:\s*min\(var\(--bp-geo-s74\), 100%\);/)
  assert.match(emptySlot, /align-items:\s*center;/)
  assert.match(emptySlot, /justify-content:\s*center;/)
  assert.match(emptyIcon, /width:\s*min\(var\(--bp-geo-s66\), 100%\);/)
  assert.match(emptyIcon, /height:\s*min\(var\(--bp-geo-s66\), 100%\);/)
  assert.match(emptyIcon, /object-fit:\s*contain;/)
})

test('image-only equipment shells use explicit centered tracks instead of sizing padding', () => {
  const style = read('src/style.css')
  const compactSlot = cssRule(style, '.compact-slot-card') + cssRule(read('src/compositions/buildGeometry.css'), '.app-shell .compact-slot-card')
  const slotImage = cssRule(style, '.slot-card.filled .icon-slot-item img,\n.slot-card.filled .icon-slot-item .image-fallback')
  const iconWrapper = cssRule(style, '.icon-slot-item')
  const conditionSlot = cssRule(style, '.condition-issues-card__slot')
  const savedImage = cssRule(style, '.saved-build-slot img')

  assert.match(compactSlot, /--build-slot-image-track:\s*var\(--bp-geo-s62\);/)
  assert.match(compactSlot, /padding:\s*0;/)
  assert.match(iconWrapper, /padding:\s*0;/)
  assert.match(slotImage, /width:\s*var\(--build-slot-image-track\);[\s\S]*?height:\s*var\(--build-slot-image-track\);/)
  assert.match(conditionSlot, /--build-slot-image-track:\s*90px;/)
  assert.match(savedImage, /width:\s*32px;[\s\S]*?height:\s*32px;[\s\S]*?padding:\s*0;/)
  assert.doesNotMatch(compactSlot, /padding:\s*6px;/)
  assert.doesNotMatch(iconWrapper, /padding:\s*6px;/)
  assert.doesNotMatch(savedImage, /padding:\s*3px;/)
})

test('the accent migration does not change the frozen Liquid renderer limits', () => {
  const adapter = read('src/adapters/liquid/BuildPlannerLiquidAdapter.ts')
  assert.equal(MAX_LIQUID_LENSES, 6)
  assert.equal(MAX_LIGHT_EMITTERS, 22)
  assert.equal(MAX_DEVICE_PIXEL_RATIO, 2)
  assert.equal(LIQUID_MATERIAL.emitter.diffuseRadius, 184)
  assert.equal(LIQUID_MATERIAL.emitter.strength, .56)
  assert.match(adapter, /const EMITTER_DIFFUSE_RADIUS = LIQUID_MATERIAL\.emitter\.diffuseRadius/)
  assert.match(adapter, /const EMITTER_DIFFUSE_STRENGTH = LIQUID_MATERIAL\.emitter\.strength/)
  assert.match(adapter, /const MAX_LIQUID_LENSES = 6/)
})
