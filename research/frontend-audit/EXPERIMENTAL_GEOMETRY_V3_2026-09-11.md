# EXPERIMENTAL GEOMETRY V3 — Full HD 1920

Statut : **EXPERIMENTAL / NON COVERED / HUMAN VALIDATION REQUIRED / RÉVOCABLE**.
V3 remplace uniquement V2 au runtime DEV. Search reste NON COVERED.
Les certifications du mode sous-jacent ne certifient pas cette expérimentation.

## Autorité, sources et périmètre

- Mandat humain V3 : marge12, slot96, mini40, quick64, piste icône28 ;
  tout le reste de V2 conservé. Référence unique1920×1040, DPR1.
- Startup : PASS. AGENTS, PROJECT_STATE, operating model V2, roadmap, état
  frontend, audit Search spécialisé, rapports Geometry V0/V1/V2 relus.
  Contrats UI/DS pertinents : Design System, catalogue, registry, playbook,
  IMPLEMENTATION_STATUS, compact-labeled-number/Frost et dense-data.
- HEAD/origin/master : `f528abd657a684c758480eb14650e0d2ef1b5b94`.
- UI package/lock/installation : `a15419b88cbf13ad20799514756ecdcae171be31`,
  aucun repin, aucun changement du repo UI.
- Roadmap hors ownership, DOCUMENTATION_DRIFT_PENDING OUI.
  SHA avant/après :
  `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
- 0 sous-agent : delta local de constantes et de preuves, pas de branche
  indépendante utile. Fast non utilisé. Main intégrateur.

## Implémentation bornée

Une seule classe DEV : `.bp-experimental-geometry-v3`, import CSS V3 à la
place de V2. Les paramètres restent applicatifs, aucune fondation DS modifiée.

| Axiome | V2 | V3 | Dérivation locale |
| --- | ---: | ---: | --- |
| u / petit gap | 8 / 8 | 8 / 8 | u |
| marge extérieure | 20 | 12 | 1,5u |
| slot principal | 88 | 96 | 12u |
| mini-slot panoplie | 44 | 40 | 5u |
| EXO | 128 | 128 | 16u |
| carte Search | 192 | 192 | 24u |
| quick filter | 60 | 64 | 8u |
| action / hauteur quick | 32 | 32 | 4u |
| piste icône / valeur | 24 / 36 | 28 / 36 | 3,5u / 4,5u |

Dimensions métier = boîtes extérieures, border inclus. L'inset bordé déjà
présent reste gap8 moins border1 = padding7 ; aucun résiduel masqué.
Les contrôles gardent une seule coque Frost et zéro gap entre les deux pistes.
Le composant ne change que son commentaire de largeur, pas son état ni ses styles.

## Mesures réelles — shell équipé

Navigateur Edge isolé/headless, vrai Vite5175, app chargée sans erreur JavaScript.
Équipement du témoin en mémoire de page neuve via les handlers existants,
sans sauvegarde/import. Daïgoro + Instable,16 slots équipés, EXO PA/PM actifs.

| Zone | x | y | Largeur | Hauteur |
| --- | ---: | ---: | ---: | ---: |
| panneau gauche | 12 | 12 | 416 | 1016 |
| panneau central | 436 | 12 | 1048 | 1016 |
| panneau droit | 1492 | 12 | 416 | 1016 |
| Bonus gauche | 444 | 163 | 200 | 551 pour Daïgoro |
| colonne slots gauche | 652 | 163 | 96 | 512 |
| cadre personnage extérieur | 756 | 163 | 408 | 512 |
| colonne slots droite | 1172 | 163 | 96 | 512 |
| Bonus droit | 1276 | 163 | 200 | 485 pour Instable |
| ligne basse de six slots | 652 | 683 | 616 | 96 |

- Shell :12+416+8+1048+8+416+12 =1920 ; résiduel0.
- Largeur structurée hors gaps inter-panneaux :1920−24−16 =1880.
- Frost latéraux400 et EXO128 inchangés ; aucun contenu interne refondu.
- Centre :6×96+8×40+19×8 =1048 ; mesuré1048 ; résiduel0.
- 19 =2 insets extérieurs +7 gaps de grille +2×(3 gaps mini +2 insets carte).
- Grille interne :200 /96 /96 /96 /96 /96 /96 /200, sept gaps8 =1032.
  Border parent1 + padding7 =8 réels bord→Bonus, des deux côtés.
- Tous les16 slots réels96×96, minis40×40 ; topologie/ordre conservés.
- Cadre résultant408×512, sans taille ajoutée ;8px vers slots gauche/droite/bas.
  Aucun audit ni modification du renderer, du cadrage ou du contenu intérieur.
- Genre130×32, nom200×32, niveau114×32 ; largeurs inchangées.
  Search extérieur32 et actions concernées32 ; Quasar intérieur non rouvert.

## Search et filtres

| Zone | x | y | Largeur | Hauteur |
| --- | ---: | ---: | ---: | ---: |
| Search global | 12 | 12 | 1896 | 1016 |
| quick module | 20 | 66 | 280 | 954 disponibles |
| viewport résultats | 308 | 66 | 1592 | 954 |
| dernière carte, bord droit | 1900 | — | 192 | intrinsèque |
| détaillé historique ouvert | 314 | 66 | 1022 | 216,5 |
| viewport avec détaillé | 308 | 290,5 | 1592 | 729,5 |

Search :8×192+4×64+13×8 =1896 ; mesuré1896, x12, résiduel0.
Module quick4×64+3×8 =280 ; grille résultats8×192+7×8 =1592.
Deux insets8 +3 gaps quick +1 gap inter-module +7 gaps cartes =13 gaps.
Toutes les arêtes horizontales mesurées sont entières.
Aucun space-between, largeur flexible ou padding compensatoire ajouté.
Le demi-pixel historique du détaillé est conservé, non traité.

51 filtres, ordre11/11/15/14, aucune duplication, tous les assets chargés.
52 filtres détaillés dont Arme de chasse ; ce dernier n'est pas ajouté aux rapides.
Ancien panneau ouvrable/fermable ; état partagé testé dans les deux sens :
saisie détaillée Vitalité12 → quick numérique12, reset quick → champ vide.
Pagination résultats72→144 fonctionnelle.

## Capacité et états — quick64×32

Pistes28×32 et36×32, sans gap, icônes20 actuelles centrées, pas d'optimisation
par asset. Valeurs Roboto réellement chargée12/700/1, chiffres tabulaires,
formatter réel fr-FR. Le signe est ASCII U+002D et le séparateur U+202F.

| Valeur rendue | Largeur texte px | Place restante dans36 |
| --- | ---: | ---: |
| 0 | 6,890625 | 29,109375 |
| 9 | 6,890625 | 29,109375 |
| 99 | 13,78125 | 22,21875 |
| 999 | 20,65625 | 15,34375 |
| 9 999 | 29,03125 | 6,96875 |
| -1 | 11,625 | 24,375 |
| -999 | 25,390625 | 10,609375 |
| -9 999 | 33,765625 | 2,234375 |

Chaque DOM Range reste dans la piste ET dans le clip intérieur de la coque.
Pour le maximum, texte à49,109375…82,875 ; piste48…84, clip droit83 :
marge droite réelle0,125px, inchangée depuis V2. Cela prouve la capacité,
pas un confort optique suffisant : validation humaine nécessaire.

Machine d'état et helpers byte-identical :
neutre/none, exclusion/none, numérique positif/zéro/négatif, none distinct de0.
Clic exclusion/reset, Entrée/Espace, molette depuis exclusion, accélération,
arrêt zéro testés. Séquence réelle depuis2 :1→0→-1→-2→-4.
Numérique contour success `rgb(52,199,89)`, malus sur valeur seulement,
exclusion contour danger, fond inchangé ; focus commun conservé.
Renvoi Stalak : asset existant chargé,32×32 naturel/18×18 CSS, dette
perceptuelle inchangée, aucune nouvelle exception iconographique.

## Témoins et limites

Preuve machine : `bp-geometry-v3-runtime.json`.
Script QA isolé : `bp-geometry-v3-runtime.cjs`.
Captures produites dans le dossier de QA externe :

- A `bp-v3-equipped.png` : shell complet équipé.
- B `bp-v3-center.png` : centre/slots96/minis40.
- C `bp-v3-search.png` : Search complet.
- D `bp-v3-quick-filters.png` : module rapide64.
- E `bp-v3-positive.png` : valeur positive.
- F `bp-v3-negative.png` : malus rouge/contour vert.
- G `bp-v3-excluded.png` : exclusion.
- H `bp-v3-long.png` : -9 999.
- I `bp-v3-detailed.png` : coexistence avec l'ancien détaillé.

Captures inspectées : shell, centre via shell, Search, valeur longue, détaillé.
QA via skills frontend-testing-debugging et Playwright, projet Playwright-core
disponible utilisé ; aucune prise de contrôle native. Pas de session browser
plugin disponible : tests headless isolés, pas un oracle optique WebView2.
Tauri préexistant (PID38228) et Vite5175 gardés ouverts ; aucun second lancement.
HMR conserve le garde-fou DEV Sync/updater. Validation optique Tauri par l'humain.
0 pageerror /0 overlay erreur Vite. Les81 réponses404 des probes d'assets sont
déjà présentes dans la preuve V2 ; aucune nouvelle URL en échec, aucun quick
asset absent. Aucun audit assets, responsive ou renderer lancé.

## BREAKAGE_MAP — nouvelles cassures V3 uniquement

Aucune nouvelle cassure observée sur les témoins et équations à1920×1040.
Pas de ligne ID à créer artificiellement :0 nouvelle entrée.
Les dettes exclues du mandat et la marge droite étroite déjà prouvée V2 ne
sont pas reclassées comme nouveaux blocages ; aucune correction DA ajoutée.

## Validations / préservation

- Ciblés Geometry V3 + filtres/machine + Search :24/24.
- Suite complète `npm test` :233/233.
- `npm run build` : typecheck + build OK ; avertissements existants
  imports statiques/dynamiques et chunks volumineux, pas corrigés hors scope.
- `ui:validate` / `ui:validate:strict` :0 strict,692 legacy,14 dynamic.
  Delta V2 :0/0/0. Aucune baseline/fingerprint/allowlist touchée.
- `ui:boundaries`, `governance:check`, `git diff --check` : OK.
- Docs V0/V1/V2, roadmap, audit Search, style.css, Search/test, package/lock,
  mapping/ordre, machine d'état et tests métier préexistants conservés.
- Changements V3 : App/main (sélection DEV), CSS V2→V3, test Geometry V2→V3,
  commentaire CharacteristicFieldButton60→64, PROJECT_STATE,
  FRONTEND_IMPLEMENTATION_STATUS et ce rapport.
- Index vide, aucun staging/commit/push. UI propre et inchangée.

NEXT : validation perceptuelle humaine de V3 dans Tauri, **aucune promotion**.
