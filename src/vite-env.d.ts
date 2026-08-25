/// <reference types="vite/client" />

declare module 'spellzone/src/index.mjs' {
  const SpellZone: {
    fromRawZone(rawZone: string): { getCells(targetCell: number, sourceCell: number): number[] }
  }
  export default SpellZone
}

declare module 'spellzone/src/MapTools.mjs' {
  const MapTools: {
    isValidCoord(x: number, y: number): boolean
    getCellIdByCoord(x: number, y: number): number
    getDistance(left: number, right: number): number
  }
  export default MapTools
}
