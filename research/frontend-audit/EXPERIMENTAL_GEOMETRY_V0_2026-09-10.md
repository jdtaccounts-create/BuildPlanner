# EXPERIMENTAL GEOMETRY V0

LOCAL BUILDPLANNER / NON COVERED / RÉVOCABLE / HUMAN VALIDATION REQUIRED.

## Autorité et retrait

Mandat géométrique puis autorisation humaine explicite du 10 septembre 2026.
HEAD BuildPlanner `f528abd657a684c758480eb14650e0d2ef1b5b94`, UI inchangée
`a15419b88cbf13ad20799514756ecdcae171be31`. Aucun checkpoint dans cette passe.
Roadmap protégée : SHA256
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING reste OUI.

`experimentalGeometryV0 = import.meta.env.DEV` active la classe racine.
`src/dev/experimentalGeometryV0.css` contient toutes les surcharges. Pas de
nouveau token DS, état, matériau, rayon, pigment, focus, typographie ou API UI.
Les contrôles internes latéraux restent inchangés. Les trois champs du header
et les actions icon du header/Search sont les exceptions dimensionnelles autorisées.
La grille de classes 28px n'est pas redimensionnée.

Retrait : désactiver la constante DEV restaure les règles sous-jacentes.
Le test de réversibilité vérifie 416/1024/416 → 400/1064/400 sans autre édition.
Cela ne valide pas le précédent prototype filtres : il demeure rejeté,
conservé seulement comme travail non commité antérieur. V0 le masque et affiche
des témoins texte passifs, ni boutons ni nouvelle DA définitive des filtres.
Le menu historique familles/niveau n'est pas refondu.

## Algèbre et boîtes

Unité8 ; gap1u ; marge3u ; action/mini4u ; slot8u.
Bonus = 4mini+5gap ; module = 2Bonus+2slots+6gap ; centre=2modules.
Côté = (viewport−2marges−centre−2gaps)/2.
Search = (utile−9gaps)/10 ; filtres=2cartes+gap ; témoin=(filtres−6gaps)/5.

Toutes ces dimensions sont des boîtes extérieures border-box. Les équations
entre voisins ne déduisent ni n'ajoutent de bord. Pour obtenir un inset extérieur
8 sur une coque déjà bordée1, seul son padding vaut gap−bord=7 : c'est le partage
de l'inset intérieur, pas une largeur métier diminuée. Recette/rim inchangés.
Search reçoit zéro réserve horizontale supplémentaire : grille et overlay ont
la même largeur extérieure. Son header/inset vertical historiques restent visibles.

Le cadre512 possède sa propre row. Les quatre anciennes colonnes centrales
se partagent (module−3gaps)/4 ; les domaines de slots restent inchangés.
Les deux colonnes de cinq slots conservent leurs piles64/gap8 ; elles occupent
352px contre512 pour le cadre. Les six Dofus sont centrés dans la row suivante.
Le LPT et les deux scrolls Bonus existants restent propriétaires de leur contenu.

## Mesures réelles — Edge headless / DPR1 / 1920×1080

| Zone | Attendu | Mesuré |
|---|---:|---:|
| Workspace utile | 1872 | x24 →1896,1872 |
| Gauche / centre / droite |416/1024/416|416/1024/416 ; x24/448/1480|
| Gaps panneaux |8|8|
| Intérieur latéral |400|400, x32 à432 à gauche|
| Trois EXO |128|128 chacun ; x32/168/304 ; gap8|
| Cadre personnage |512×512|512×512 ; x704,y183|
| Slots item |64×64|16/16 à64×64|
| Bonus |168|168 ; x456 et1296|
| Mini-slots |32×32|7/7 du témoin à32×32|
| Search normale |10×180|10×180, gap8 ; x24→1896, résidu0|
| Search filtres |368+8+1496|368+8+1496 ; cartes180,8colonnes|
| Pistes témoins filtres |64|64,5colonnes,gap8,insets8|

EXO : l'essai direct de calc en pourcentage produisait127.984375 par piste
(arrondi navigateur). `repeat(3,1fr)` distribue le même reste (400−16)/3 et
mesure128 exactement, sans epsilon ni valeur128 codée.

## Header et contenus conservés

Trois champs : Genre130, Nom200 pour le témoin vide, Niveau114, hauteurs28→32.
Largeurs intactes, Nom reste intrinsèque avec minimum200 et maximum existant.
Groupe final460 =130+8+200+8+114 ; disponible intérieur994, reste534, centré.
Ces largeurs répondent à deux options égales, un nom éditable, et une piste
numérique48 avec libellé Niveau. Fragments DOM mesurés en12/700 : Homme42.515625,
Femme40.21875, Niveau37.265625. Placeholder Nom :71.654297 en Canvas avec
la typo réelle de l'input. Besoin minimal du témoin, hors confort : Genre
2×42.515625+2=87.03125 ; Nom71.654297+16+2=89.654297 ; Niveau
37.265625+16+48+2=103.265625. Marges dans les largeurs conservées :
42.96875 /110.345703 /10.734375. Les pistes égales/paddings sont inclus.
Les paddings/pistes propres aux primitives sont conservés ; aucune affirmation
de capacité exhaustive des noms libres. Le rack de classes574 reste inchangé.
Les actions Bibliothèque/Export/Save/Delete mesurent32×32, gaps8.
EXO reste haut34 (non carré, aucun besoin de modifier sa hauteur).

Témoins équipés : Coiffe/Collier Rouge de Daïgoro, Bague/Anneau Instable,
deux cartes Bonus complètes, puis exos PA/PM pour rendre FM non vide.
Stats, Allocation, Dommages/Résistances, Tags, FM vides/non vides observés ;
aucune correction interne. FM : pistes réelles382, lignes18, gap4 inchangés.
Bibliothèque ouverte en complément ; ses règles de dialogue sont intactes.

## Cassures et limites — ne pas réparer dans V0

| ID | Zone / condition | Disponible / requis | Constat / cause |
|---|---|---|---|
| V0-01 | Mini-image, dès1920 | intérieur30 / image32 | Le wrapper32 hérité déborde de2 du contenu,1 au-delà de la coque à droite/bas. Image/typo non réduites opportunistement. |
| V0-02 | Colonnes slots / cadre | hauteur352 / cadre512 | Vide160 sous les cinq slots ; conséquence des modules indépendants, pas une erreur de mesure. |
| V0-03 | Filtres témoins64 | labels complets variables | Plusieurs noms wrappent (Arme de chasse, Puissance Pièges…). Capacité seulement, pas validation d'un futur contrôle icône+valeur+label. |
| V0-04 | Sous1920, pixels entiers | côtés demi-pixel si largeur impaire ; cartes en dixièmes | L'algèbre sans quantification ne garantit pas les arêtes entières hors références. Aucun nouveau snapping responsive. |
| V0-05 | Allocation à1726 | libellé61 / scrollWidth63 | Première troncature détectée par balayage1px entre1732 et1700, tolérance1px : Intelligence. À1727 aucun finding selon ce critère. |
| V0-06 | Relevés à1720 |75 /77|% Do Distance tronqué. À1600 puis1440/1280, troncatures multiples ; aucune retouche des pistes36, icônes18/24 ou saisies. |
| V0-07 |2560 /3840| côtés736 /1376|Colonnes latérales très larges ; centre fixe1024. Pas de scaling décidé. |
| V0-08 | Filtres2560 /3840|pistes89.59375 /140.796875|Arrondis fractionnaires attendus des cinquièmes ; aucun correctif adaptatif. |

Le portrait signale scrollWidth574 pour un client510 dans le témoin : son
contenu interne/renderer conserve ses règles. Pas de correction renderer ni
d'affirmation d'absence d'overflow à partir de sa seule coque512.
Le header Search1022 et ses insets historiques ne sont pas une nouvelle grille
canonique ; leur comportement aux petites tailles reste dans la cartographie,
pas une nouvelle stratégie min-window.

## Renvoi — diagnostic sans modification

`icons/characteristics/tx_return.png` : naturel32×32, image CSS18×18 dans le
relevé Search. Alpha>0 : bbox x4,y7,21×19 ; donc11.8125×10.6875px visibles à18.
Alpha>16 :20×17 ; alpha>128 :15×13, donc8.4375×7.3125px fortement opaques.
Les marges transparentes expliquent la petitesse malgré la piste dense18.
Ni asset ni mapping modifié ; correctif Renvoi préexistant conservé.

## QA / tests et portée

Browser plugin absent ; Playwright/Edge isolé utilisé sans contrôle du bureau,
sans stockage du profil utilisateur, Sync ou téléchargement du corpus.
Vite5175 et Tauri existants laissés actifs. Pas de certification optique
automatisée WebView2 : la validation humaine reste requise.
Mesures avant/après : `bp-geo-before.json`, `bp-geo-final.json` et
`bp-geo-detail.json`. Captures `bp-geo-witness.png`, `bp-geo-final-closed.png`,
`bp-geo-final-search.png`, `bp-geo-final-filters.png`, `bp-geo-library.png`.
Tailles observées :1920,2560,3840,1800,1600,1440,1280 ; hauteur1080 conservée
pour isoler l'effet de largeur, aucune certification4K globale revendiquée.

Tests géométriques antérieurs : contrats toujours valides SANS scope V0.
Ils ne certifient pas son runtime ; aucun n'a été affaibli. Nouveau test V0 :
scope DEV, absence de matière/état/token DS, équations CSS réelles et retrait.
Tests ciblés53/53 ; suite complète230/230 après modifications finales ;
build/typecheck PASS (warnings préexistants de chunks/imports Tauri).
Validate/strict :0 erreur, legacy692 (avant691), dynamic14.
Unique delta : `physical-constant-outside-token` sur `--bp-geo-u:8px` dans la
feuille expérimentale. Valeur locale explicitement demandée, pas nouvelle
fondation stable ; aucune baseline/fingerprint/allowlist modifiée.
Boundaries, governance et diff verts.

Sous-agents : cartographie Terra/high READ-ONLY de la passe de précontrôle
réutilisée et vérifiée par le main. Pas de nouvel agent : intégration/QA
séquentielles, aucun besoin de dupliquer cet inventaire.
