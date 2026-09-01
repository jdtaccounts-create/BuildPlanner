/** Temporary DEV bridge guard. It never changes user build, catalogue, or material data. */
export const bonusSurfaceComparisonEnabled = import.meta.env.DEV
  && import.meta.env.VITE_BONUS_PANO_SURFACE_COMPARISON === '1'
