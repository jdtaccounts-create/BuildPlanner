// Offer-only human decisions. Never use this policy for catalogue hydration or slots.
// Exact IDs from the 2026-09-14 mount audit, catalogue SHA 61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21.
// See research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md.
export const CERTIFICATE_OFFER_EXCLUDED_IDS: readonly number[] = Object.freeze([
  7806, 7807, 7808, 7809, 7810, 7811, 7812, 7813, 7814, 7815, 7816, 7817,
  7818, 7819, 7820, 7821, 7822, 7823, 7824, 7825, 7826, 7827, 7828, 7829,
  7830, 7831, 7832, 7833, 7834, 7835, 7836, 7837, 7838, 7839, 7840, 7841,
  7842, 7843, 7844, 7845, 7846, 7847, 7848, 7849, 7850, 7851, 7852, 7853,
  7854, 7855, 7856, 7857, 7858, 7859, 7860, 7861, 7862, 7863, 7864, 7866,
  7867, 7868, 7869, 7870, 7871, 7872, 7873, 7874, 7875, 7876, 9582, 13010,
  17874, 17875, 17876, 17877, 17878, 17879, 17880, 17881, 17882, 17883, 17884, 17885,
  17886, 17887, 17888, 17889, 17890, 17891, 17892, 17893, 17894, 17895, 17896, 17897,
  17898, 17899, 17900, 17901, 17902, 17903, 17904, 17905, 17906, 17907, 17908, 17909,
  17910, 17911, 17912, 17913, 17914, 17915, 17916, 17917, 17918, 17919, 17920, 17921,
  17922, 17923, 17924, 17925, 17926, 17927, 17928, 17929, 17930, 17931, 17932, 17933,
  17934, 17935, 17936, 17937, 17938, 17939, 17956, 17957, 17958, 17959, 17960, 19780,
  19781, 19783, 19784, 19785, 19786, 19787, 19788, 19789, 19790, 19791, 19792, 19793,
  19794, 19795, 19796, 19797, 19798, 19799, 19800, 19801, 19802, 19803, 19804, 19805,
  19806, 19807, 19808, 19809, 19810, 19811, 19812, 19813, 19814, 19815, 19816, 19817,
  19818, 19819, 19820, 19821, 19822, 19823, 19824, 19825, 19826, 19827, 19828, 19829,
  19830, 19831, 19832, 19833, 19834, 19835, 19836, 19837, 19838, 19839, 19840, 19841,
  19842, 19843, 19844, 19845, 19846, 19847, 19848, 19849, 19850, 19851, 19852, 19853,
  19854, 19855, 19856, 19857, 19858, 19859, 19860, 19861, 19862, 19863, 19864, 19865,
  19866, 19867, 19868, 19869, 19870, 19871, 19872, 19873, 19874, 19875, 19876, 19877,
  19878, 19879, 19880, 19881, 19882, 19883, 19884, 19885, 19886, 19887, 19888, 19889,
  19890, 19891, 19892, 19893, 19894, 19895, 19896, 19897, 19898, 19899, 19900, 19901,
  19902, 19903, 19904,
])

export const MJ_PET_OFFER_EXCLUDED_IDS: readonly number[] = Object.freeze([6894, 6895])

// Previous decisions are preserved: eleven title/RP items and five duplicate versions.
export const PREVIOUS_EQUIPMENT_OFFER_EXCLUDED_IDS: readonly number[] = Object.freeze([
  10158, 10159, 10160, 10161, 10162, 10163, 10164, 10165, 10166, 10167, 13424, 20210,
  20213, 20833, 21186, 29134,
])

// Human decision, 2026-09-15: five audited non-build items and five Peluche-boules.
// This is an exact ID decision, never a rule by type, quest, name or lack of stats.
// Audit provenance and the 31 retained IDs: tests/fixtures/hidden-type-offer-audit.json.
export const HIDDEN_TYPE_OFFER_EXCLUDED_IDS: readonly number[] = Object.freeze([
  489, 1505, 6661, 16343, 21506, 21507, 21508, 21509, 21510, 25952,
])

// Human decision 2026-09-15, strictly scoped to the audited 16 BI/Sc/PX items.
// These seven have neither real statistics nor weapon damage. Technical effects
// 812/981/2818 do not count. Never turn this list into a global no-stats rule.
// Source records and proof: tests/fixtures/technical-marker-offer-audit.json.
export const TECHNICAL_MARKER_OFFER_EXCLUDED_IDS: readonly number[] = Object.freeze([
  9396, 15157, 15660, 18145, 18146, 19639, 19641,
])

// Human decision 2026-09-15: exactly these 18 audited items have no intrinsic
// statistics, weapon damage or other demonstrated build benefit. Their social,
// quest/access and technical uses do not justify inclusion in the build offer.
// Never infer exclusions for other items from absent stats or technical effects.
// Source records and proof: tests/fixtures/empty-effects-offer-audit.json.
export const EMPTY_EFFECTS_OFFER_EXCLUDED_IDS: readonly number[] = Object.freeze([
  1501, 6800, 6863, 6886, 7097, 17627, 17628, 17629, 17684,
  17961, 19165, 21009, 21010, 21711, 21712, 23094, 23248, 26366,
])

// Human decision 2026-09-15: four audited 1175 items, the appearance ring,
// seven degraded/exchange copies and Annobuse 9031. No effect/name/type heuristic.
// Keep Flute de Sarr Ys 8627 and the three extreme weapons; 7913 was decided later.
// Source records, counterparts and exact IDs: tests/fixtures/last-non-condition-offer-audit.json.
export const LAST_NON_CONDITION_OFFER_EXCLUDED_IDS: readonly number[] = Object.freeze([
  9031, 9919, 11603, 11610, 11617, 11733, 11748,
  11819, 13063, 18853, 29133, 29135, 30356,
])

// Final human catalogue decision, 2026-09-16: Le Diviseur (MJ), alias Animagi.
// Exact ID only: no stats/damage/other demonstrated build benefit, MJ destination
// strongly corroborated. Source records and historical ID hydration stay intact.
export const FINAL_CATALOG_OFFER_EXCLUDED_IDS: readonly number[] = Object.freeze([7913])

const excludedIds: ReadonlySet<number> = new Set([
  ...PREVIOUS_EQUIPMENT_OFFER_EXCLUDED_IDS,
  ...CERTIFICATE_OFFER_EXCLUDED_IDS,
  ...MJ_PET_OFFER_EXCLUDED_IDS,
  ...HIDDEN_TYPE_OFFER_EXCLUDED_IDS,
  ...TECHNICAL_MARKER_OFFER_EXCLUDED_IDS,
  ...EMPTY_EFFECTS_OFFER_EXCLUDED_IDS,
  ...LAST_NON_CONDITION_OFFER_EXCLUDED_IDS,
  ...FINAL_CATALOG_OFFER_EXCLUDED_IDS,
])

export function isEquipmentOfferExcluded(id: number): boolean {
  return excludedIds.has(id)
}
