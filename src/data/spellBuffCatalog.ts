import type { SpellBuffDefinition } from '../domain/spells'

// Curated registry: DofusDB provides raw effects but no dependable `isBuff` flag.
// Keep conditional effects here as well: the calculator can decide later whether a
// condition is currently satisfied instead of silently losing that possible buff.
export const SPELL_BUFF_CATALOG: SpellBuffDefinition[] = [
  // Féca
  { classId: 1, spellId: 12981, recipient: 'allies-in-zone', category: 'defense', label: 'Dommages reçus', valueText: '-12', duration: 2 },
  { classId: 1, spellId: 13009, recipient: 'ally', category: 'defense', label: 'Dommages reçus', valueText: '-16', duration: 3 },
  { classId: 1, spellId: 12979, recipient: 'self-or-ally', category: 'mobility', label: 'PM', valueEffectId: 128, condition: 'Attaqué à distance ou désenvoûté' },
  { classId: 1, spellId: 12995, recipient: 'self-or-ally', category: 'damage', label: 'Puissance', valueEffectId: 138, condition: 'Attaqué en mêlée ou désenvoûté' },
  { classId: 1, spellId: 12982, recipient: 'ally', category: 'defense', label: 'Dommages reçus', valueText: '-30%', duration: 2 },
  { classId: 1, spellId: 13027, recipient: 'ally', category: 'defense', label: 'Dommages reçus', valueEffectId: 1163, valueTransform: 'multiplier-to-percent', duration: 1 },
  { classId: 1, spellId: 13013, recipient: 'allies-in-zone', category: 'damage', label: 'Dommages finaux', valueText: '+10%' },
  { classId: 1, spellId: 13023, recipient: 'allies-in-zone', category: 'mobility', label: 'Fuite', valueText: '+50' },
  { classId: 1, spellId: 13021, recipient: 'allies-in-zone', category: 'defense', label: 'Dommages reçus', valueText: '-15%' },
  { classId: 1, spellId: 13025, recipient: 'allies-in-zone', category: 'range', label: 'PO', valueText: '+5' },
  { classId: 1, spellId: 12988, recipient: 'ally', category: 'mobility', label: 'Tacle', valueEffectId: 753, condition: 'Par ennemi au contact' },
  { classId: 1, spellId: 12988, recipient: 'allies-in-zone', category: 'defense', label: 'Résistances mêlée', valueText: '+30%' },
  { classId: 1, spellId: 13019, recipient: 'allies-in-zone', category: 'defense', label: 'Résistances distance', valueText: '+30%' },
  { classId: 1, spellId: 12997, recipient: 'self', category: 'characteristic', label: 'Force', valueEffectId: 118, condition: 'Armure Terre active' },
  { classId: 1, spellId: 12997, recipient: 'self', category: 'characteristic', label: 'Intelligence', valueEffectId: 126, condition: 'Armure Feu active' },
  { classId: 1, spellId: 12997, recipient: 'self', category: 'characteristic', label: 'Chance', valueEffectId: 123, condition: 'Armure Eau active' },
  { classId: 1, spellId: 12997, recipient: 'self', category: 'characteristic', label: 'Agilité', valueEffectId: 119, condition: 'Armure Air active' },
  // Osamodas
  { classId: 2, spellId: 31134, recipient: 'enemy', category: 'utility', label: 'Soins reçus', valueText: '-25%', duration: 1 },
  { classId: 2, spellId: 31112, recipient: 'enemy', category: 'defense', label: 'Dommages reçus', valueEffectId: 1163, valueTransform: 'multiplier-to-percent', duration: 2 },
  // Sram
  { classId: 4, spellId: 12902, recipient: 'self', category: 'characteristic', label: 'Puissance', valueEffectId: 138, condition: 'Vol à la cible' },
  { classId: 4, spellId: 12902, recipient: 'enemy', category: 'characteristic', label: 'Puissance', valueEffectId: 186, valueSign: -1 },
  { classId: 4, spellId: 12938, recipient: 'self', category: 'characteristic', label: 'Force', valueEffectId: 271, condition: 'Vol à la cible' },
  { classId: 4, spellId: 12938, recipient: 'enemy', category: 'characteristic', label: 'Force', valueEffectId: 271, valueSign: -1 },
  { classId: 4, spellId: 12911, recipient: 'self', category: 'characteristic', label: 'Agilité', valueEffectId: 268, condition: 'Vol à la cible' },
  { classId: 4, spellId: 12911, recipient: 'enemy', category: 'characteristic', label: 'Agilité', valueEffectId: 268, valueSign: -1 },
  { classId: 4, spellId: 12934, recipient: 'self', category: 'characteristic', label: 'Chance', valueEffectId: 266, condition: 'Vol à la cible' },
  { classId: 4, spellId: 12934, recipient: 'enemy', category: 'characteristic', label: 'Chance', valueEffectId: 266, valueSign: -1 },
  { classId: 4, spellId: 12905, recipient: 'self', category: 'characteristic', label: 'Intelligence', valueEffectId: 269, condition: 'Vol à la cible' },
  { classId: 4, spellId: 12905, recipient: 'enemy', category: 'characteristic', label: 'Intelligence', valueEffectId: 269, valueSign: -1 },
  { classId: 4, spellId: 14741, recipient: 'self-or-ally', category: 'mobility', label: 'Fuite', valueEffectId: 752, condition: 'Cible alliée ou lanceur' },
  { classId: 4, spellId: 14741, recipient: 'self-or-ally', category: 'damage', label: 'Dommages', valueEffectId: 112, condition: 'Cible alliée ou lanceur' },
  { classId: 4, spellId: 12919, recipient: 'self', category: 'mobility', label: 'PM', valueEffectId: 128 },
  { classId: 4, spellId: 12913, recipient: 'ally', category: 'mobility', label: 'PM', valueEffectId: 128, condition: 'Cible alliée' },
  { classId: 4, spellId: 12915, recipient: 'self', category: 'mobility', label: 'PM', valueEffectId: 128, condition: 'Mort du Double' },
  { classId: 4, spellId: 14312, recipient: 'ally', category: 'defense', label: 'Dommages reçus', valueText: '-10%', duration: 1 },
  { classId: 4, spellId: 14312, recipient: 'ally', category: 'mobility', label: 'PM', valueEffectId: 128, condition: 'Attaqué par un ennemi, cumulable 3 fois' },
  { classId: 4, spellId: 12935, recipient: 'enemy', category: 'defense', label: 'Dommages reçus', valueEffectId: 1163, valueTransform: 'multiplier-to-percent', duration: 1 },
  { classId: 4, spellId: 14313, recipient: 'enemy', category: 'defense', label: 'Dommages reçus', valueEffectId: 1163, valueTransform: 'multiplier-to-percent', duration: 2, condition: 'Selon les pièges déclenchés' },
  // Sadida
  { classId: 10, spellId: 13527, recipient: 'self', category: 'utility', label: 'PM', valueEffectId: 77, condition: 'Vol à la cible' },
  { classId: 10, spellId: 14393, recipient: 'enemy', category: 'utility', label: 'Renvoi', displayText: 'Dommages : 30 % des dommages finaux subis', duration: 1 },
  // Sacrieur
  { classId: 11, spellId: 12743, recipient: 'self', category: 'damage', label: 'Dommages aux sorts', valueText: '+10%' },
  { classId: 11, spellId: 12761, recipient: 'self', category: 'utility', label: 'Renvoi', displayText: 'Dommages : 100 % des dommages finaux subis', displayAsMalus: true },
  // Iop
  { classId: 8, spellId: 13112, recipient: 'enemy', category: 'defense', label: 'Dommages reçus', valueEffectId: 1163, valueTransform: 'multiplier-to-percent' },
  { classId: 8, spellId: 13112, recipient: 'enemy', category: 'utility', label: 'Renvoi', displayText: 'Dommages : 30 % des dommages finaux subis' },
  // Eliotrope
  { classId: 16, spellId: 14614, recipient: 'ally', category: 'utility', label: 'Renvoi', displayText: 'Dommages : 30 % des dommages finaux subis', displayAsMalus: true },
]

export function spellBuffsForSpell(spellId: number): SpellBuffDefinition[] {
  return SPELL_BUFF_CATALOG.filter((buff) => buff.spellId === spellId)
}
