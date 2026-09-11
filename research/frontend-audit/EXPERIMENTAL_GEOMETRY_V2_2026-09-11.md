# Experimental Geometry V2 — 11 septembre 2026

**EXPERIMENTAL / NON COVERED / RÉVOCABLE / HUMAN VALIDATION REQUIRED.**
V2 remplace V1 au runtime DEV ; les rapports V0/V1 restent historiques et
byte-identical. Search reste NON COVERED. Les certifications sous-jacentes
ne certifient pas cette expérience. Aucune promotion du package commun.

## Autorité et périmètre

- HEAD/origin master : `f528abd657a684c758480eb14650e0d2ef1b5b94`.
- UI package/lock/installation : `a15419b88cbf13ad20799514756ecdcae171be31` ;
  dépôt UI inchangé, propre.
- Roadmap protégée : SHA-256
  `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
  DOCUMENTATION_DRIFT_PENDING reste OUI ; Sync hors scope.
- Une seule classe DEV `.bp-experimental-geometry-v2` ; aucune couche V1
  empilée. Les anciennes recettes produit sous-jacentes restent intactes.
- Référence QA unique : viewport CSS **1920×1040**, DPR 1, Edge headless isolé,
  Roboto chargé. Pas d'audit responsive, petite fenêtre, 2560 ou 3840.
- Seul le cadre EXTERNE du personnage est mesuré ; aucun travail sur son contenu.

## Axiomes et fermeture du shell

u et petit gap = 8 ; marge extérieure = 2,5u = 20 ; EXO = 16u = 128 ;
slot = 11u = 88 ; mini-slot = 5,5u = 44 ; carte Search = 24u = 192 ;
quick filter = 7,5u = 60 ; actions concernées/hauteur quick = 4u = 32.
Ces dimensions sont des boîtes extérieures complètes, bordures incluses.

Somme des panneaux = 1920 − 2×20 − 2×8 = **1864**.
Latéral = 3×128 + 4×8 = **416**. Centre = 1864 − 2×416 = **1032**.

| Segment | Attendu | Mesuré |
| --- | ---: | ---: |
| Marge gauche | 20 | 20 |
| Latéral gauche | 416 | 416 |
| Gap | 8 | 8 |
| Centre | 1032 | 1032 |
| Gap | 8 | 8 |
| Latéral droit | 416 | 416 |
| Marge droite | 20 | 20 |

Somme 1920, résiduel **0**. Panneaux x=20 / 444 / 1484, hauteur 1000.
Frost latéraux mesurés 400, EXO 128 de large ; leurs hauteurs et leur contenu
ne sont pas refondus. Pas de crop de libellé latéral relevé sur ce témoin.

## Centre : 19 unités réellement attribuées

Le DOM conserve ses huit pistes : **216 | 6×88 | 216** et sept gaps de 8.
Chaque carte Bonus216 contient quatre mini-slots44, trois gaps8 et deux
insets physiques8 : bord1 + padding7. Les deux cartes comptent donc dix unités.
Aux sept gaps de grille s'ajoutent les **deux** insets panneau→Bonus8 :

**19 = 7 + 2×(3 + 2) + 2**.

**6×88 + 8×44 + 19×8 = 1032**. Intérieur entre les deux insets : 1016.
Le panneau central a une vraie bordure1 de chaque côté : layout1030,
padding-inline7+7, pistes1016. L'inset partagé créditant cette bordure est
conservé ; `justify-content:start` empêche un résiduel de centrage supplémentaire.
Ajouter padding8 à ce layout aurait compté le bord deux fois : ce n'est pas fait.

Mesures réelles : panneau x444..1476 ; Bonus gauche x452..668 ; Bonus droite
x1252..1468. Inset extérieur **8/8**, pas 16/16. Cartes216, mini-slots44×44,
slots88×88 ; ordre métier inchangé.

Cadre personnage résultant : **x772, y171, 376×472** ; largeur = quatre pistes88
et trois gaps8, hauteur = cinq pistes88 et quatre gaps8. Aucun width/height
indépendant ajouté. Slots voisins x676..764 / x1156..1244 ; écart **8** de
chaque côté. Rangée inférieure y651, cadre finit y643 : écart **8**.

Header Genre130×32 / Nom200×32 / Niveau114×32 : largeurs conservées.
Actions concernées32×32, Search extérieure32. Les internes Quasar40 connus
ne sont pas modifiés, ni utilisés comme bloqueur V2.

## Search : 1880 sans résiduel

Panel x20, largeur **1880**. Inset gauche8 → quick x28, module264 = 4×60+3×8 ;
gap8 → grille x300, largeur1592 = 8×192+7×8 ; dernier bord x1892, inset droit8.
**13 gaps/insets = 2 extérieurs + 3 quick + 1 séparation + 7 cartes**.
**4×60 + 8×192 + 13×8 = 1880**, résiduel **0**. Huit cartes identiques,
arêtes horizontales entières. Pas de space-between ni ajustement fractionnaire.
Viewport Search y74 ; panneau détaillé ouvert, y298,5 hérité non refondu.
La largeur existante1022 de la barre avec filtres détaillés reste conservée.

## Quick filters : capacité réelle et interactions

51 boutons, ordre source V1 inchangé, colonnes **11 / 11 / 15 / 14**.
Une coque publique compact-labeled-number par bouton natif ; 60×32 extérieure.
Pistes **24 icône / 36 valeur**, reparties dans la boîte extérieure, bord compris.
L'image garde son contrat20, sans ajustement de bounding box ni exception d'asset.
Valeur Roboto **12/700/1**, tabular-nums ; aucune réduction typographique.

| Valeur | Chaîne réelle fr-FR | Largeur DOM px | Dans piste36 et clip intérieur |
| ---: | --- | ---: | --- |
| 0 | `0` | 6,890625 | PASS |
| 9 | `9` | 6,890625 | PASS |
| 99 | `99` | 13,78125 | PASS |
| 999 | `999` | 20,65625 | PASS |
| 9999 | `9 999` | 29,03125 | PASS |
| -1 | `-1` | 11,625 | PASS |
| -999 | `-999` | 25,390625 | PASS |
| -9999 | `-9 999` | **33,765625** | PASS |

Signe réel **U+002D**, séparateur **U+202F** ; aucune substitution de formatter.
Le maximum laisse 2,234375 dans la piste ; texte centré, son bord droit reste
à **0,125 px** du clip intérieur de la coque. Capacité vérifiée, marge optique
faible explicitement rapportée ; aucun padding/scale correctif ajouté.

QA interactions natives : clic neutre→exclusion→numérique à la molette,
clic numérique→neutre, Entrée/Espace, focus clavier, minimum0 distinct de none,
valeur négative rouge dans contour vert. Séquence accélérée traversant zéro :
**1 → 0 → -1 → -2 → -4**. Tests de la machine inchangée couvrent aussi le
départ depuis neutre, les deux directions et le franchissement accéléré.
Fond identique selon état ; border numérique `--success`, exclusion `--dc-danger` ;
valeur négative `--dc-data-state-negative`, focus public conservé.
Dark/light vérifiés, nom accessible état/minimum et `aria-pressed`, bouton natif,
aucune saisie manuelle. Le helper métier n'a pas changé d'un octet.

Panneau détaillé historique ouvrable : **52 inputs**, Arme de chasse détaillé
uniquement ; coexistence avec les 51 quicks. Minimum Vitalité saisi dans le
détaillé se reflète dans le quick, reset quick vide le détaillé. Aucune refonte.
Pagination Search **72→144** vérifiée. Icônes quick **51/51 chargées**.
Renvoi Stalak chargé, asset32×32, boîte18×18 inchangée ; pas d'audit perceptuel.

## QA, preuves et limites

- Tauri existant laissé ouvert, PID38228 ; Vite5175 répond200, HMR/reload V2
  observés. Aucun second lancement, aucune prise de contrôle du bureau.
- Garde-fou DEV Sync/updater conservé. QA navigateur avec profil éphémère
  séparé : équipement de témoins en mémoire, aucune importation/sauvegarde
  de bibliothèque utilisateur, aucune synchronisation.
- Mesures/snapshots : `bp-geometry-v2-runtime.json`.
- Script de QA : `bp-geometry-v2-runtime.cjs`.
- Captures inspectées : `bp-v2-equipped.png`, `bp-v2-search.png`,
  `bp-v2-capacity--9999.png`, `bp-v2-light-negative.png`.
- Aucun pageerror ni overlay d'erreur Vite. 81 réponses404 de chemins historiques
  stat-icons/effect-icons et métadonnée sort optionnelle : toutes déjà présentes
  dans la preuve V1 (93 réponses). **Aucune nouvelle URL en échec** ; aucun
  correctif assets hors scope. Les icônes réellement utilisées quick/Renvoi chargent.
- QA géométrique isolée, **pas** certification optique WebView2 automatique.
  Le rendu Tauri demeure soumis à validation humaine.

## Breakage map V2

**Aucune nouvelle cassure pertinente observée à1920×1040** sur le périmètre testé.
Le problème central V1-01 et la capacité numérique V1-04 sont résolus par les
équations autorisées. La marge intérieure0,125px du témoin maximal n'est pas
présentée comme une marge de confort ; son appréciation reste humaine.
Les dettes V1-02/03/05/06/07/08/09 explicitement hors scope ne sont ni
réauditées ni reclassées comme bloqueurs. Aucun nouveau correctif opportuniste.

## Validation technique

- Ciblés Geometry/quick/state/Search : **24/24**.
- Suite complète : **233/233**, contre232 avant (+1 test géométrie/capacité).
- Build/typecheck : PASS ; avertissements préexistants chunks/imports mixtes.
- ui:validate et strict : PASS, **0 strict / 692 legacy / 14 dynamic**, inchangés.
- ui:boundaries, governance:check, git diff --check : PASS.
- Aucune baseline, empreinte COVERED ou allowlist modifiée.

## Scope réel et délégation

Neuf fichiers V2 : App.vue (nom du flag/classe DEV uniquement), main.ts
(import), experimentalGeometryV2.css (remplaceV1), CharacteristicFieldButton.vue
(deux pistes), experimental-geometry-v2.test.ts (remplaceV1),
characteristic-field-button.test.ts (assertion de pistes), PROJECT_STATE.md,
FRONTEND_IMPLEMENTATION_STATUS.md, ce rapport.
Les états, mapping51, detailed, style.css, audit Search et tests Search
préexistants restent byte-identical à l'entrée de cette passe.

Un **Terra/high READ-ONLY**, non récursif : contre-vérification des équations,
topologie17+2 et ordre51. Résultat utile ; le main a confronté sa suggestion
padding8 aux mesures prouvant la bordure1 du parent, puis conservé padding7
et vérifié le résultat8/8 au runtime. Aucune décision DA déléguée.

## Reprise

**NEXT : validation humaine Geometry V2 dans Tauri à1920.** Aucun staging,
commit ou push ; roadmap byte-identical, UI inchangée. V0/V1 conservées comme
preuves historiques. Ne pas lancer une nouvelle migration ou une promotion.
