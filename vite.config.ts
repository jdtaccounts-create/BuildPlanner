import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

function dofusCompanionDevData(): Plugin {
  const root = join(process.env.LOCALAPPDATA || '', 'DofusCompanionData')
  return {
    name: 'dofus-companion-dev-data',
    configureServer(server) {
      server.middlewares.use(async (request, response, next) => {
        const url = request.url || ''
        if (!url.startsWith('/__dofus-companion/')) return next()
        try {
          let file = ''
          if (url === '/__dofus-companion/catalog.json') file = join(root, 'catalog', 'catalog.json')
          else if (url === '/__dofus-companion/characteristics.json') file = join(root, 'catalog', 'characteristics.json')
          else if (url === '/__dofus-companion/effects.json') file = join(root, 'catalog', 'effects.json')
          else if (url.startsWith('/__dofus-companion/images/items/')) {
            file = join(root, 'images', 'items', decodeURIComponent(url.split('/').pop() || ''))
          } else if (url.startsWith('/__dofus-companion/stat-icons/')) {
            file = join(root, 'icons', 'characteristics', decodeURIComponent(url.split('/').pop() || ''))
          } else if (url.startsWith('/__dofus-companion/effect-icons/')) {
            file = join(root, 'icons', 'effects', decodeURIComponent(url.split('/').pop() || ''))
          }
          if (!file || !existsSync(file)) {
            response.statusCode = 404
            response.end('Not found')
            return
          }
          response.setHeader('Cache-Control', 'no-store')
          response.setHeader('Content-Type', file.endsWith('.json') ? 'application/json; charset=utf-8' : 'image/png')
          response.end(await readFile(file))
        } catch (error) {
          response.statusCode = 500
          response.end(String(error))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  clearScreen: false,
  plugins: [vue(), dofusCompanionDevData()],
  server: {
    host: process.env.TAURI_DEV_HOST || '127.0.0.1',
    port: 5175,
    strictPort: true,
    watch: {
      ignored: [
        '**/src-tauri/**',
        '**/public/cache/images/**',
        '**/public/data/generated/**',
      ],
    },
  },
  envPrefix: ['VITE_', 'TAURI_ENV_*'],
  build: {
    // d3-ts-renderer's optional media export module uses native BigInt syntax.
    target: process.env.TAURI_ENV_PLATFORM === 'windows' ? 'chrome105' : 'es2020',
    minify: !process.env.TAURI_ENV_DEBUG ? 'esbuild' : false,
    sourcemap: Boolean(process.env.TAURI_ENV_DEBUG),
  },
})
