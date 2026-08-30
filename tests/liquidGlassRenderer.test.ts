import assert from 'node:assert/strict'
import test from 'node:test'
import { chromium } from 'playwright-core'
import {
  FRAGMENT_SHADER_SOURCE,
  OVERLAY_FRAGMENT_SHADER_SOURCE,
  VERTEX_SHADER_SOURCE,
} from '@dofus-companion/ui/liquid'
import { orderBuildPlannerLiquidPanels } from '../src/adapters/liquid/BuildPlannerLiquidAdapter'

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

test('Liquid Overlay LOW and HIGH framebuffers are strictly transparent outside their lenses', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage()
    const result = await page.evaluate(`(() => {
      const vertex = ${JSON.stringify(VERTEX_SHADER_SOURCE)};
      const overlay = ${JSON.stringify(OVERLAY_FRAGMENT_SHADER_SOURCE)};
      const renderPass = ({ cursorActive = false, emitterActive = false } = {}) => {
        const canvas = document.createElement('canvas')
        canvas.width = 160
        canvas.height = 100
        const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true })
        if (!gl) throw new Error('WebGL2 indisponible')
        const compile = (type, source) => {
          const shader = gl.createShader(type)
          if (!shader) throw new Error('Impossible de créer le shader')
          gl.shaderSource(shader, source)
          gl.compileShader(shader)
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'Shader invalide')
          return shader
        }
        const program = gl.createProgram()
        if (!program) throw new Error('Impossible de créer le programme')
        gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex))
        gl.attachShader(program, compile(gl.FRAGMENT_SHADER, overlay))
        gl.linkProgram(program)
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Programme invalide')
        const buffer = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        const position = gl.getAttribLocation(program, 'a_position')
        gl.enableVertexAttribArray(position)
        gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
        const uniform = (name) => {
          const location = gl.getUniformLocation(program, name)
          if (!location) throw new Error('Uniforme introuvable : ' + name)
          return location
        }
        gl.useProgram(program)
        gl.uniform2f(uniform('u_resolution'), canvas.width, canvas.height)
        gl.uniform2f(uniform('u_cursor'), 80, 25)
        gl.uniform1f(uniform('u_cursorActive'), cursorActive ? 1 : 0)
        gl.uniform1f(uniform('u_lightTheme'), 0)
        gl.uniform1f(uniform('u_time'), 0)
        const lenses = new Float32Array(24)
        lenses.set([40, 25, 80, 50])
        gl.uniform4fv(uniform('u_lenses[0]'), lenses)
        const radii = new Float32Array(6)
        radii[0] = 14
        gl.uniform1fv(uniform('u_lensRadii[0]'), radii)
        gl.uniform1i(uniform('u_lensCount'), 1)
        gl.uniform1fv(uniform('u_lensExteriorRims[0]'), new Float32Array(6))
        const emitters = new Float32Array(88)
        const emitterBounds = new Float32Array(88)
        const emitterColors = new Float32Array(88)
        if (emitterActive) {
          emitters.set([14, 0, 184, .56])
          emitterBounds.set([74, 19, 12, 12])
          emitterColors.set([1, .3, .1, 1])
        }
        gl.uniform4fv(uniform('u_emitters[0]'), emitters)
        gl.uniform4fv(uniform('u_emitterBounds[0]'), emitterBounds)
        gl.uniform4fv(uniform('u_emitterColors[0]'), emitterColors)
        gl.uniform1i(uniform('u_emitterCount'), emitterActive ? 1 : 0)
        gl.viewport(0, 0, canvas.width, canvas.height)
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        const sample = (x, y) => {
          const pixel = new Uint8Array(4)
          gl.readPixels(x, y, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel)
          return Array.from(pixel)
        }
        return {
          inside: sample(80, 50),
          outside: [sample(5, 5), sample(155, 5), sample(5, 95)],
        }
      }
      return {
        low: renderPass(),
        high: renderPass(),
        cursor: renderPass({ cursorActive: true }),
        emitter: renderPass({ emitterActive: true }),
      }
    })()`)
    for (const pass of [result.low, result.high]) {
      assert.ok(pass.inside.some((channel) => channel > 0), 'une lentille conserve un rendu non nul')
      assert.deepEqual(pass.outside, [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])
    }
  } finally {
    await browser.close()
  }
})

test('Liquid Overlay blocks a structural emitter only through an opaque intermediate rounded surface', async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  })
  try {
    const page = await browser.newPage()
    const result = await page.evaluate(`(() => {
      const vertex = ${JSON.stringify(VERTEX_SHADER_SOURCE)};
      const overlay = ${JSON.stringify(OVERLAY_FRAGMENT_SHADER_SOURCE)};
      const render = (occluder, receiverDepth = 2) => {
        const canvas = document.createElement('canvas'); canvas.width = 160; canvas.height = 100;
        const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true });
        if (!gl) throw new Error('WebGL2 indisponible');
        const compile = (type, source) => { const shader = gl.createShader(type); if (!shader) throw new Error('Shader indisponible'); gl.shaderSource(shader, source); gl.compileShader(shader); if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader) || 'Shader invalide'); return shader; };
        const program = gl.createProgram(); if (!program) throw new Error('Programme indisponible');
        gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex)); gl.attachShader(program, compile(gl.FRAGMENT_SHADER, overlay)); gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) || 'Programme invalide');
        const buffer = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        const position = gl.getAttribLocation(program, 'a_position'); gl.enableVertexAttribArray(position); gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
        const uniform = (name) => { const location = gl.getUniformLocation(program, name); if (!location) throw new Error('Uniforme introuvable : ' + name); return location; };
        gl.useProgram(program); gl.uniform2f(uniform('u_resolution'), 160, 100); gl.uniform2f(uniform('u_cursor'), 0, 0); gl.uniform1f(uniform('u_cursorActive'), 0); gl.uniform1f(uniform('u_lightTheme'), 0); gl.uniform1f(uniform('u_time'), 0);
        const lenses = new Float32Array(24); lenses.set([20, 20, 120, 60]); gl.uniform4fv(uniform('u_lenses[0]'), lenses);
        const radii = new Float32Array(6); radii[0] = 12; gl.uniform1fv(uniform('u_lensRadii[0]'), radii); gl.uniform1i(uniform('u_lensCount'), 1); gl.uniform1fv(uniform('u_lensExteriorRims[0]'), new Float32Array(6));
        const emitters = new Float32Array(88); emitters.set([3, 0, 120, 1]); gl.uniform4fv(uniform('u_emitters[0]'), emitters);
        const emitterBounds = new Float32Array(88); emitterBounds.set([35, 44, 12, 12]); gl.uniform4fv(uniform('u_emitterBounds[0]'), emitterBounds);
        const emitterColors = new Float32Array(88); emitterColors.set([1, 0, 0, 1]); gl.uniform4fv(uniform('u_emitterColors[0]'), emitterColors); gl.uniform1i(uniform('u_emitterCount'), 1);
        const occluders = new Float32Array(88); const occluderBounds = new Float32Array(88); if (occluder) { occluders.set([8, 1, 0, 0]); occluderBounds.set(occluder); }
        gl.uniform4fv(uniform('u_occluders[0]'), occluders); gl.uniform4fv(uniform('u_occluderBounds[0]'), occluderBounds); gl.uniform1i(uniform('u_occluderCount'), occluder ? 1 : 0); gl.uniform1f(uniform('u_receiverDepth'), receiverDepth);
        gl.viewport(0, 0, 160, 100); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
        const pixel = new Uint8Array(4); gl.readPixels(115, 50, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel); return Array.from(pixel);
      };
      const visible = render(null);
      const blocked = render([70, 20, 20, 60]);
      const outside = render([70, 0, 20, 16]);
      const historicalWithoutOccluder = render(null);
      // LOW/HIGH utilisent le même shader et les mêmes tableaux ; leur plan
      // logique, injecté par le renderer, décide seulement quels masques sont
      // physiquement entre la source et le receveur.
      const lowUnblocked = render([70, 20, 20, 60], 1);
      const highUnblocked = render([70, 20, 20, 60], 2);
      return { visible, blocked, outside, historicalWithoutOccluder, lowUnblocked, highUnblocked };
    })()`)
    assert.ok(result.visible[0] > result.blocked[0] + 10, 'une surface opaque intermédiaire retire la contribution de l’émetteur')
    assert.deepEqual(result.outside, result.visible, 'un masque hors du trajet ne modifie pas le rendu')
    assert.deepEqual(result.historicalWithoutOccluder, result.visible, 'sans masque, le comportement historique est conservé')
    assert.ok(result.lowUnblocked[0] > result.highUnblocked[0] + 10, 'un masque du même plan ne bloque pas LOW, mais bloque HIGH au-dessus')
  } finally {
    await browser.close()
  }
})
