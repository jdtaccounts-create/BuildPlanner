# Audit Liquid / capacité / responsive — 24 août 2026

> **Statut :** SNAPSHOT D'AUDIT NON CANONIQUE. Aucune constante, shader,
> packing, ordre ou stratégie responsive n'a été modifié.

## Architecture actuelle

| Couche | Responsabilité | Limite / ordre |
| --- | --- | --- |
| `LiquidGlassLayer.vue` | trois nœuds : canvas structurel, canvas overlay, orbe DOM invisible | structurel z0, app z1, overlay z84 |
| `LiquidGlassRenderer.ts` | moteur commun, reçoit `LiquidScene`, ne lit pas le DOM | WebGL2 requis ; DPR ≤ 2 |
| `BuildPlannerLiquidAdapter.ts` | scan legacy, mesure, palettes, ordre historique | seul code connaissant le DOM BuildPlanner |
| surfaces structurelles | `[data-liquid-panel]` | 6 lentilles max |
| overlays | `[data-liquid-overlay-panel]` | 6 lentilles max, canvas distinct |
| récepteurs Frost | marqueur Frost hors action/control | pas de plafond ; rAF jusqu'à 280 px |
| émetteurs | `[data-liquid-emitter]`, couleur/réct valide | 22 max, ordre DOM |

## Lentilles

### Structurelles : 5 / 6 au pire actuel

1. stats gauche ; 2. panneau central ; 3. cadre personnage ; 4. action
Prévisualisation ; 5. stats droite.

L'adaptateur place toujours `data-liquid-primary` en dernier avant le
`slice(0, 6)`. La Prévisualisation est donc la dernière lentille même si le DOM
la place avant les stats droites. Aucun conflit de capacité connu, une seule
place de réserve.

### Overlays : 6 / 6 au pire workflow connu

- trois menus contextuels ; Bibliothèque ; Panoplie ; conflit **ou**
  remplacement.
- Conflit et remplacement sont mutuellement exclus, mais Panoplie reste ouverte
  derrière eux.
- Aucun mécanisme de priorité overlay : ordre DOM puis `slice(0, 6)`.
- Un septième overlay ferait perdre le dernier du DOM (aujourd'hui remplacement
  s'il cohabitait avec conflit). Il n'existe pas de signal de saturation.

## Émetteurs

| Source | Maximum potentiel | Notes |
| --- | ---: | --- |
| Exos rapides actifs | 3 | `asserted` |
| Homme/Femme | 1 | expérimental legacy |
| Item Slots asserted | 16 | Danger suspend l'émission |
| Cartes de panoplie actives | jusqu'à 5 projet documenté | émetteurs locaux legacy |
| Prévisualisation | 0 dans buffer | calculée directement par shader |

- Repos contrôlé : **11** émetteurs ; avec un Exo actif : **12**.
- Pire cas projet documenté : **25** ; plafond : **22** ; donc **3** sources
  tardives peuvent être tronquées.
- Ordre de perte : Exos → Genre → cartes gauche → Slots gauche → Slots droite
  → cartes droite → Dofus/trophées. Les Dofus tardifs sont les plus exposés.
- Une borne structurelle à 28 serait théorique, mais non validée par le
  catalogue métier : **25** reste la seule borne projet utilisable.

## Invalidation, curseur et performances

- `ResizeObserver`, mutations enfant/classe, scroll capturé, resize et chargement
  de palette invalident l'adaptateur.
- Les mutations d'attributs seules ne sont pas observées : dépendance legacy
  implicite à une mutation de classe ou invalidation explicite.
- L'orbe DOM est invisible et ne sert plus de source de rect au moteur ; ses
  coordonnées restent mises à jour pour préserver la façade historique.
- Les shaders bouclent au plus 6 lentilles/22 émetteurs et les sources shader
  sont protégées par empreintes SHA-256. Les empreintes placées à côté des
  sources n'empêchent pas une modification coordonnée source + hash.
- `MAX_LIQUID_LENSES = 6` existe dans moteur et adaptateur ; tests d'égalité,
  mais pas d'import unique.

## Responsive / fenêtre minimale — mesure seulement

### Référence desktop

À `1920×1080 CSS px / DPR 1` : padding shell 14 px, grille
`400 + 14 + 1064 + 14 + 400`. La matrice équipements occupe 1008 px
(`6×88 + 7×8 + 2×198 + 28`) dans un centre 1064 : marge 28 px de chaque côté.
Verticalement, le centre demande au minimum 828 px pour une zone utile de
1052 : marge théorique 224 px. La référence desktop est cohérente.

| Seuil | Tension statique |
| --- | --- |
| < ~1764 px | centre < 908 px requis par matrice complète avec côtés max |
| 1450 px | classes sur deux lignes, matrice non résolue |
| 1280 px | côtés min 320/330, centre ~574 pour une matrice min 760 |
| < ~856 px de hauteur | scène fixe/action/marges ne tiennent plus |

Au-dessus de 1180 px le `body` masque le scroll ; la première dégradation est
donc clipping, non adaptation. Sous 1180 px le body peut scroller mais la
composition ne possède pas encore de stratégie petite fenêtre. Cette dette est
explicitement `DEFERRED`.

### Propriétaires de scroll existants

Caractéristiques gauche ; stats droite/FM globale ; recherche/slot picker ;
filtres ; Bibliothèque ; Conditions ; panoplie ; conflit/remplacement ; tooltip
riche. Les piles de bonus panoplie sont `overflow: visible`.
