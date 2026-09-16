// Search-only fixture from catalog.json SHA-256
// 2bc456e55b8fa70541f1c1e3a5a478bf59c6bfd39b2d9563a985b3a224f72569.
// Set names and membership are independent of the product's class alias table.
export const equipmentSearchSets = [
  { id: 1, name: 'Panoplie du Bouftou', item_ids: [2411, 2414, 2416, 2419, 2422, 2425, 2428, 18666] },
  { id: 66, name: 'Panoplie du Chêne Mou', item_ids: [8469, 8470, 8471, 8472, 8473, 8474, 16169] },
  { id: 499, name: "Reliques de l'Aurore Pourpre", item_ids: [26018, 26019, 26020, 26021, 26022, 26023] },
  { id: 81, name: 'Panoplie Téméraire', item_ids: [8619, 8639, 8651, 8663, 8717] },
  { id: 82, name: 'Panoplie du Prince des voleurs', item_ids: [8636, 8648, 8660, 8714, 8728] },
  { id: 83, name: 'Panoplie Altruiste', item_ids: [8631, 8643, 8655, 8667, 8720] },
  { id: 84, name: "Panoplie de l'Innombrable", item_ids: [8634, 8646, 8658, 8670, 8716] },
  { id: 85, name: 'Panoplie Vénérable', item_ids: [8638, 8650, 8662, 8719, 8726] },
  { id: 86, name: 'Panoplie Intemporelle', item_ids: [8630, 8642, 8654, 8666, 8723] },
  { id: 87, name: 'Panoplie Exsangue', item_ids: [8633, 8645, 8657, 8669, 8725] },
  { id: 88, name: 'Panoplie de Gouttière', item_ids: [8628, 8640, 8652, 8664, 8715] },
  { id: 89, name: 'Panoplie Criminelle', item_ids: [8629, 8641, 8653, 8665, 8722] },
  { id: 90, name: 'Panoplie Sauvage', item_ids: [8632, 8644, 8656, 8668, 8724] },
  { id: 91, name: 'Panoplie Indestructible', item_ids: [8637, 8649, 8661, 8718, 8727] },
  { id: 92, name: 'Panoplie Ethylique', item_ids: [8635, 8647, 8659, 8713, 8721] },
  { id: 217, name: 'Panoplie Explosive', item_ids: [12385, 12387, 12389, 12391, 12393] },
  { id: 218, name: 'Panoplie Lunatique', item_ids: [12386, 12388, 12390, 12392, 12394] },
  { id: 250, name: 'Panoplie Submersible', item_ids: [13261, 13262, 13263, 13264, 13265] },
  { id: 370, name: 'Panoplie Transcendante', item_ids: [16140, 16141, 16142, 16143, 16144] },
  { id: 392, name: 'Panoplie Quadramentale', item_ids: [17448, 17449, 17450, 17451, 17452] },
  { id: 430, name: 'Panoplie Enragée', item_ids: [18615, 18616, 18617, 18621, 18622] },
  { id: 515, name: "Panoplie de l'Héritage", item_ids: [27551, 27552, 27553, 27554, 27555] },
]

// [id, name, level, setId, slot positions]; remaining fields are irrelevant
// to text matching. Full snapshot equivalence is checked by the audit diagnostic.
export const ordinarySearchItems: Array<[number, string, number, number, number[]]> = [
  [2411, 'Coiffe du Bouftou', 20, 1, [6]],
  [2414, 'Cape Bouffante', 20, 1, [7]],
  [2416, 'Marteau du Bouftou', 20, 1, [1]],
  [2419, 'Anneau de Bouze le Clerc', 20, 1, [2, 4]],
  [2422, 'Boufbottes', 20, 1, [5]],
  [2425, 'Amulette du Bouftou', 20, 1, [0]],
  [2428, 'Ceinture du Bouftou', 20, 1, [3]],
  [18666, 'Bouclier du Bouftou', 20, 1, [15]],
  [8469, 'Talisman du Chêne Mou', 138, 66, [0]],
  [8470, 'Anneau du Chêne Mou', 139, 66, [2, 4]],
  [8471, 'Tongues du dimanche du Chêne Mou', 136, 66, [5]],
  [8472, 'Cape Usée du Chêne Mou', 142, 66, [7]],
  [8473, 'String Automnal du Chêne Mou', 141, 66, [3]],
  [8474, 'Coiffe du Chêne Mou', 145, 66, [6]],
  [16169, 'Vieille Branche du Chêne Mou', 140, 66, [1]],
  [26018, 'Dernière Aube', 200, 499, [2, 4]],
  [26019, 'Chant du Nécromant', 200, 499, [0]],
  [26020, 'Portes de Bonta', 200, 499, [6]],
  [26021, 'Mort du Centoror', 200, 499, [2, 4]],
  [26022, 'Ciel de Foudre Noire', 200, 499, [5]],
  [26023, 'Bois de la Liche', 200, 499, [3]],
]
