import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import test from 'node:test'
import { chromium } from 'playwright-core'
import {
  FRAGMENT_SHADER_SOURCE,
  LIQUID_SHADER_REFERENCE_HASHES,
  MAX_DEVICE_PIXEL_RATIO,
  MAX_LIGHT_EMITTERS,
  MAX_LIQUID_LENSES,
  OVERLAY_FRAGMENT_SHADER_SOURCE,
  VERTEX_SHADER_SOURCE,
  liquidDevicePixelRatio,
  packLiquidEmitters,
  packLiquidSurfaces,
} from '../packages/dofus-companion-ui/src/liquid'
import { orderBuildPlannerLiquidPanels } from '../src/adapters/liquid/BuildPlannerLiquidAdapter'

const digest = (source: string) => createHash('sha256').update(source).digest('hex')

test('Liquid shader sources remain byte-for-byte equivalent to the extracted reference', () => {
  assert.equal(digest(VERTEX_SHADER_SOURCE), LIQUID_SHADER_REFERENCE_HASHES.vertex)
  assert.equal(digest(FRAGMENT_SHADER_SOURCE), LIQUID_SHADER_REFERENCE_HASHES.fragment)
  assert.equal(digest(OVERLAY_FRAGMENT_SHADER_SOURCE), LIQUID_SHADER_REFERENCE_HASHES.overlay)
})

test('Liquid geometry keeps viewport coordinates, fractional values, DPR cap and 6/22 packing', () => {
  assert.equal(MAX_LIQUID_LENSES, 6)
  assert.equal(MAX_LIGHT_EMITTERS, 22)
  assert.equal(MAX_DEVICE_PIXEL_RATIO, 2)
  assert.equal(liquidDevicePixelRatio(3), 2)
  assert.equal(liquidDevicePixelRatio(1.5), 1.5)

  const surfaces = Array.from({ length: 7 }, (_, index) => ({
    id: `surface-${index}`,
    rect: { x: 10.5 + index, y: 20.25, width: 100, height: 40 },
    radius: 18,
    exteriorRimOnly: index === 0,
  }))
  const packedSurfaces = packLiquidSurfaces(surfaces, 2, 900)
  assert.equal(packedSurfaces.visible.length, 6)
  assert.deepEqual(packedSurfaces.bounds.slice(0, 4), [21, 1679.5, 200, 80])
  assert.equal(packedSurfaces.radii[0], 36)
  assert.equal(packedSurfaces.exteriorRims[0], 1)

  const emitters = Array.from({ length: 23 }, (_, index) => ({
    id: `emitter-${index}`,
    rect: { x: index, y: 10, width: 20, height: 30 },
    cornerRadius: 10,
    radius: 184,
    strength: .56,
    color: [1, .5, 0] as [number, number, number],
  }))
  const packedEmitters = packLiquidEmitters(emitters, 2, 900)
  assert.equal(packedEmitters.visible.length, 22)
  assert.equal(packedEmitters.params.length, 88)
  assert.equal(packedEmitters.bounds[1], 1720)
})

test('BuildPlanner compatibility adapter preserves historical ordering before the 6-surface cap', () => {
  const panels = [
    { id: 'left', primary: false },
    { id: 'primary', primary: true },
    { id: 'center', primary: false },
    { id: 'right', primary: false },
    { id: 'portrait', primary: false },
    { id: 'overlay-like', primary: false },
    { id: 'ignored', primary: false },
  ]
  assert.deepEqual(orderBuildPlannerLiquidPanels(panels).map((panel) => panel.id), [
    'left', 'center', 'right', 'portrait', 'overlay-like', 'ignored',
  ])
})

test('Liquid shaders compile in the project browser runtime', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage()
    const result = await page.evaluate(`(() => {
      const vertex = ${JSON.stringify(VERTEX_SHADER_SOURCE)};
      const fragment = ${JSON.stringify(FRAGMENT_SHADER_SOURCE)};
      const overlay = ${JSON.stringify(OVERLAY_FRAGMENT_SHADER_SOURCE)};
      const gl = document.createElement('canvas').getContext('webgl2')
      if (!gl) return { available: false, errors: ['WebGL2 indisponible'] }
      const compile = (type, source) => {
        const shader = gl.createShader(type)
        if (!shader) return 'Impossible de créer le shader'
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        return gl.getShaderParameter(shader, gl.COMPILE_STATUS) ? '' : gl.getShaderInfoLog(shader) || 'Erreur inconnue'
      }
      return {
        available: true,
        errors: [compile(gl.VERTEX_SHADER, vertex), compile(gl.FRAGMENT_SHADER, fragment), compile(gl.FRAGMENT_SHADER, overlay)].filter(Boolean),
      }
    })()`)
    assert.equal(result.available, true)
    assert.deepEqual(result.errors, [])
  } finally {
    await browser.close()
  }
})
