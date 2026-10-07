import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { DC_GEOMETRY_METRIC_PROPERTIES } from '@dofus-companion/ui'
import { deriveBuildGeometry } from '../../src/compositions/buildGeometry'
import { projectUiGeometry, type UiGeometryReference } from '../../src/compositions/useBuildGeometry'

const require = createRequire(import.meta.url)
const uiCss = readFileSync(require.resolve('@dofus-companion/ui/styles.css'), 'utf8')
const reference = Object.fromEntries(DC_GEOMETRY_METRIC_PROPERTIES.map(property => {
  const match = uiCss.match(new RegExp(`${property}:\\s*([0-9.]+)px`))
  if (!match) throw new Error(`Missing built UI reference: ${property}`)
  return [property, Number(match[1])]
})) as UiGeometryReference
export const sharedItemMediaPrimaryReference = reference['--dc-item-media-primary-size-48']

export const geometryCss = readFileSync(new URL('../../src/compositions/buildGeometry.css', import.meta.url), 'utf8')
export function geometryFixtureStyles(width: number) {
  const geometry = deriveBuildGeometry(width, sharedItemMediaPrimaryReference)
  return { geometry, variables: geometry.variables, ui: projectUiGeometry(reference, geometry.scale) }
}
export function geometryFixtureCss(width: number) {
  const { variables, ui } = geometryFixtureStyles(width)
  const declarations = (values: Record<string, string>) => Object.entries(values).map(([key,value]) => `${key}:${value}`).join(';')
  return `${geometryCss}\n:root {${declarations(variables)}}\n.dc-geometry-context {${declarations(ui)}}`
}
