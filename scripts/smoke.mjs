import { chromium } from 'playwright-core'

const url = process.env.BUILDPLANNER_URL || 'http://127.0.0.1:5175'
const browser = await chromium.launch({
  executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  headless: true,
})

const errors = []
const remoteImageRequests = []

function sampleCatalog() {
  return {
    items: {
      44: {
        id: 44,
        name: 'Épée de Boisaille',
        name_norm: 'epee de boisaille',
        compact: 'epeedeboisaille',
        level: 1,
        raw_type: 'Arme',
        type_id: 6,
        type_name: 'Épée',
        item_type_category_id: 0,
        item_type_in_encyclopedia: true,
        item_set_id: null,
        slot_positions: [1],
        effects: [{ from: 5, to: 10, characteristic: 10, category: 0, elementId: 1, effectId: 118 }],
        possible_effects: [],
        criterions: '',
        quests_that_use: [],
        quests_that_reward: [],
        image_url: '',
        image_path: '',
      },
      70: {
        id: 70,
        name: 'Amulette du Hibou',
        name_norm: 'amulette du hibou',
        compact: 'amuletteduhibou',
        level: 2,
        raw_type: 'Amulette',
        type_id: 1,
        type_name: 'Amulette',
        item_type_category_id: 0,
        item_type_in_encyclopedia: true,
        item_set_id: null,
        slot_positions: [0],
        effects: [{ from: 3, to: 5, characteristic: 15, category: 0, elementId: 2, effectId: 126 }],
        possible_effects: [],
        criterions: '',
        quests_that_use: [],
        quests_that_reward: [],
        image_url: '',
        image_path: '',
      },
    },
    recipes: {},
    itemSets: {},
    metadata: {
      shared_sync_state: 'complete',
      remote: {
        items: { total: 2, latestUpdatedAt: '2026-01-01T00:00:00.000Z' },
        recipes: { total: 0, latestUpdatedAt: '2026-01-01T00:00:00.000Z' },
        itemSets: { total: 0, latestUpdatedAt: '2026-01-01T00:00:00.000Z' },
        characteristics: { total: 2, latestUpdatedAt: '2026-01-01T00:00:00.000Z' },
      },
    },
  }
}

const sampleCharacteristics = [
  { id: 10, keyword: 'strength', name: 'Force', asset: 'tx_strength', icon_file: null, icon_path: null, visible: true, order: 5, category_id: 2, upgradable: true },
  { id: 15, keyword: 'intelligence', name: 'Intelligence', asset: 'tx_intelligence', icon_file: null, icon_path: null, visible: true, order: 7, category_id: 2, upgradable: true },
]

async function writeStore(page, key, value) {
  await page.evaluate(({ key, value }) => new Promise((resolve, reject) => {
    const open = indexedDB.open('buildplanner', 2)
    open.onupgradeneeded = () => {
      if (!open.result.objectStoreNames.contains('json')) open.result.createObjectStore('json')
      if (!open.result.objectStoreNames.contains('images')) open.result.createObjectStore('images')
    }
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction('json', 'readwrite')
      tx.objectStore('json').put(value, key)
      tx.oncomplete = () => { db.close(); resolve(null) }
      tx.onerror = () => reject(tx.error)
    }
  }), { key, value })
}

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } })
  await context.addInitScript(() => {
    sessionStorage.setItem('buildplanner-smoke-mode', '1')
  })
  const page = await context.newPage()
  page.on('console', (message) => {
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource:')) errors.push(message.text())
  })
  page.on('request', (request) => {
    const requestUrl = request.url()
    if (requestUrl.startsWith('https://api.dofusdb.fr/img/')) remoteImageRequests.push(requestUrl)
  })
  page.on('pageerror', (error) => errors.push(error.message))

  await page.goto(url, { waitUntil: 'networkidle' })
  await page.evaluate(() => new Promise((resolve) => {
    const request = indexedDB.deleteDatabase('buildplanner')
    request.onsuccess = resolve
    request.onerror = resolve
    request.onblocked = resolve
  }))
  await page.evaluate(() => localStorage.removeItem('buildplanner-state'))
  await writeStore(page, 'catalog', sampleCatalog())
  await writeStore(page, 'characteristics', sampleCharacteristics)
  await page.reload({ waitUntil: 'networkidle' })

  await page.getByPlaceholder('Rechercher un équipement...').fill('boisaille')
  await page.waitForFunction(() => document.querySelectorAll('.search-result').length > 0)
  await page.locator('.search-result').first().click()
  await page.waitForFunction(() => document.querySelectorAll('.slot-card.filled').length === 1)
  await page.waitForFunction(() => document.querySelectorAll('.stat-row').length === 1)

  const statText = await page.locator('.stat-row').first().innerText()
  if (!statText.includes('Force') || !statText.includes('+10')) {
    throw new Error(`Stat agrégée inattendue: ${statText}`)
  }
  if (remoteImageRequests.length) throw new Error(`Images distantes demandées hors sync: ${remoteImageRequests.slice(0, 3).join(', ')}`)
  if (errors.length) throw new Error(errors.join('\n'))
  console.log('Smoke OK: recherche, équipement de slot et stat max agrégée')
} finally {
  await browser.close()
}
