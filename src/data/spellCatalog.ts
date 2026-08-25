import type { SpellCatalog } from '../domain/spells'

export function loadSpellCatalog(): Promise<SpellCatalog> {
  // The catalogue is several megabytes. Keep it out of the build planner's
  // initial bundle and only parse it when the spell workspace is opened.
  return import('./generated/spellCatalog').then(({ default: catalog }) => catalog)
}
