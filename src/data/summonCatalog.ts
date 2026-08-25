import generatedSummonProfiles from './generated/summonCatalog'
import type { Spell } from '../domain/spells'

export type SummonSpell = Spell & {
  /**
   * Some summoned entities receive a spell from their summoner rather than
   * their monster sheet. DofusDB identifies the exact grade to display.
   */
  summonGrade?: number
  /** The effect variant is selected from the rank of the spell that summoned the entity. */
  usesSourceSpellGrade?: boolean
}

export type SummonStatSource = {
  health: number
  actionPoints: number
  movementPoints: number
  range?: number
  utility: Array<{ label: string; value: number; iconFile: string }>
  flatResistances: Array<{ label: string; value: number; iconFile: string }>
  percentResistances: Array<{ label: string; value: number; iconFile: string }>
}

export type SummonProfile = {
  monsterId: number
  name: string
  /**
   * Coefficients de progression du monstre exposés par les données Dofus.
   * Ils ne représentent pas directement un pourcentage des caractéristiques
   * du lanceur.
   */
  characteristicRatios: Array<{ characteristicId: number; ratio: number }>
  grades: Array<{ grade: number; stats: SummonStatSource }>
  spells: SummonSpell[]
}

// Snapshot DofusDB généré par scripts/sync-summon-catalog.mjs. Aucune requête
// réseau n'est faite au rendu : le panneau d'invocation reste entièrement local.
export const SUMMON_PROFILES: Record<number, SummonProfile> = generatedSummonProfiles

export function summonProfileForMonster(monsterId: number): SummonProfile | undefined {
  return SUMMON_PROFILES[monsterId]
}
