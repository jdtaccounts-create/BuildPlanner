/** Search-only links, verified before implementation against 19 sets / 95 items /
 * 616 resolved spell references. No equipment restriction or display label.
 * CatalogItem/ItemSet have no class field; keep the large spell catalogue lazy.
 * Names match the existing class catalogue. See EQUIPMENT_SEARCH_ALIASES_2026-09-13.md.
 */
export const CLASS_EQUIPMENT_SEARCH_ALIASES: Readonly<Record<number, Readonly<{ classId: number; name: string }>>> = {
  81: { classId: 8, name: 'Iop' },
  82: { classId: 9, name: 'Crâ' },
  83: { classId: 7, name: 'Eniripsa' },
  84: { classId: 2, name: 'Osamodas' },
  85: { classId: 3, name: 'Enutrof' },
  86: { classId: 5, name: 'Xélor' },
  87: { classId: 11, name: 'Sacrieur' },
  88: { classId: 6, name: 'Ecaflip' },
  89: { classId: 4, name: 'Sram' },
  90: { classId: 10, name: 'Sadida' },
  91: { classId: 1, name: 'Féca' },
  92: { classId: 12, name: 'Pandawa' },
  217: { classId: 13, name: 'Roublard' },
  218: { classId: 14, name: 'Zobal' },
  250: { classId: 15, name: 'Steamer' },
  370: { classId: 16, name: 'Eliotrope' },
  392: { classId: 17, name: 'Huppermage' },
  430: { classId: 18, name: 'Ouginak' },
  515: { classId: 20, name: 'Forgelance' },
}
