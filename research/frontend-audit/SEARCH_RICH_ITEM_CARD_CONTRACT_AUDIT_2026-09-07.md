# Recherche / Item Card riche — gate de contrats et prototype réel

> **Reprise actuelle — 14 septembre 2026 : Search Item Card = COMPOSITION COVERED.**
> Décision humaine acquise, A11/B10/C0/D0, PASS_WITH_LOCAL_JUSTIFICATIONS.
> UI installée `b297138a073cc1f00c1fdf026fdffdcfc375d1fa` ; tooltips simples
> participants canoniques et entiers. Les B restent locaux justifiés.
> **Search global reste NON COVERED.** Voir la [clôture bornée finale](#search-item-card--composition-covered-14-septembre-2026).

> **Actualisation documentaire du16 septembre2026 :** audit d'offre clos,
> 4093/4093 =3759 KEEP +334 exclus source-only,0 unresolved.
> [Bilan technique et décisions catalogue](ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#catalog_technical_closure_2026_09_16).
> Effet724 : décision d'offre/omission compacte appliquée le14 septembre,
> donnée source conservée ; ce lot n'est plus à arbitrer. Outil/Pioche et
> Conditions suivent les décisions ultérieures, sans nouvelle recette de carte.
> Les mesures, comptes et réserves visuelles des sections datées restent
> historiques ; seuls les retours humains explicitement enregistrés les lèvent.
> Cette clôture tests/docs ne change aucun rendu et ne certifie pas Search global.

> **État historique — 10 septembre 2026 : section AC (checkpoint alors validé).**
> Grammaire locale C9 pilotée par l'icône validée humainement, sans nouveau wrap.
> UI consommée `a15419b88cbf13ad20799514756ecdcae171be31`, inchangée.
> Search NON COVERED ; filtres NON COVERED, prochain chantier séparé.
> C5 focus géométrique alors différé. Cet état ne remplace pas la clôture bornée du14 septembre.

> État historique du 9 septembre 2026 : UI alors consommée
> `78e7c4af0a29b037d78296237cccc31d57e45afa`. C7 est en comparaison humaine :
> host pleine largeur, anatomie B, grille8/9/10, section **Q**. Cette nouvelle
> géométrie n'hérite pas de la validation humaine de l'ancien host central.
> C5 conserve inline-action, mais sa géométrie de focus reste ouverte ; le
> correctif UI rejeté n'est pas réintroduit. C6 est fermé sur le corpus courant
> (section P). C1/C2 et C8 sont conservés ; source globale des labels C8 OUVERTE.
> Le manque pressed neutre antérieur est fermé. Aucune nouvelle promotion.
> Recherche reste NON COVERED, `item-card / rich-choice` reste candidat
> EXPERIMENTAL. Aucun statut COVERED existant n'est modifié.

La section finale **Search Item Card — COMPOSITION COVERED, 14 septembre 2026**
porte le statut actuel. Les sections précédentes et leurs références de lignes
conservent les preuves historiques, notamment les défauts avant migration ;
leurs gates, statuts et prochaines actions ne remplacent pas cette clôture bornée.

## Périmètre et sources initiales (historique ; état courant dans la clôture finale)

- BuildPlanner : `a0a9a851c0f3bd22322f97743b454d75bfa45003`, master,
  origin/master identique au début de la passe.
- UI consommée (package, lock, installation) :
  `623e6d09c71f19ef6c7ef5657d14b30b1626c049` ; dépôt UI propre, lu seulement.
- Gouvernance chargée : `AGENTS.md`, `PROJECT_STATE.md`, roadmap,
  `docs/AGENT_OPERATING_MODEL.md`, `FRONTEND_IMPLEMENTATION_STATUS.md`.
- UI : Design System, registry, catalogue, playbook, état d'implémentation,
  compatibilité Liquid Graphite/Ganesh ; primitives, templates, contrats,
  fondations pertinentes, matériaux Liquid/Frost et tests associés.
- Preuves spécialisées :
  [certification edge-fade](EDGE_FADE_CONSUMERS_CERTIFICATION_2026-09-05.md),
  [matrice historique de couverture](FRONTEND_CONTRACT_COVERAGE_MATRIX.md),
  registre consommateur et tests actuels. La matrice historique ne remplace
  pas les statuts courants.
- Luna/high : inventaire indépendant READ-ONLY des overlays et slots ; utile
  pour distinguer les templates canoniques des coques legacy. Sources critiques
  relues par le main, conclusion et propositions intégrées par le main.

Les références de lignes ci-dessous désignent les deux commits ci-dessus.
Les chemins préfixés `UI/` sont relatifs à `D:\GitHub\DofusCompanionUI`.

## A. Liquid : couvert pour Recherche

| Occurrences réelles | Coque / contrat | Différence structurelle |
| --- | --- | --- |
| Actions Allocation, suppression du build, options de build sauvegardé | `DcContextMenu` → `DcLiquidOverlay`, avec `DcMenuAction` | Menu contextuel intrinsèque, placement et voile contextuel ; pas un workspace riche |
| Conditions COVERED | `DcOverlayDialog` → `DcLiquidOverlay` | Template header/contenu ; composition et scroll Conditions déjà certifiés |
| Bibliothèque, dialogues panoplie/conflit/remplacement | Marqueurs Liquid Overlay historiques reconnus par l'adaptateur | Même moteur matériel, mais coques et descendants locaux, pas certification globale |
| Nom, modifications non sauvegardées, suppression, import | Coques `.frost-overlay` legacy | Ce ne sont pas des Liquid Overlay canoniques |
| Recherche globale/par slot actuelle | `.frost-subpanel` legacy + `DcScrollArea` stable | Seul le scroll est canonique aujourd'hui |

Preuves BuildPlanner : `src/App.vue:6451`, `6470`, `6496`, `6512`, `6665`,
`6726`, `6775`, `6849`, `7011` ; recherches `5618` et `5900`.
Registre : `src/adapters/ui/coveredContracts.ts:73`, `79`, `181`.

Le contrat matériel des Liquid Overlay migrés est bien commun, mais tous les
menus/dialogues BuildPlanner ne sont pas migrés, et les templates ne sont pas
interchangeables. `DcWorkspaceOverlay` est le template stable sémantiquement
adapté à Recherche : il délègue à `DcLiquidOverlay`, sans grille de dialogue
imposée. **Aucune extension Liquid nécessaire.**

Sources : `UI/src/templates/DcWorkspaceOverlay.vue:1`,
`UI/src/primitives/DcLiquidOverlay.vue:6`, `UI/src/catalog/registry.ts:23,135,149,156`,
`UI/src/materials/liquid.css:5`,
`src/adapters/liquid/BuildPlannerLiquidAdapter.ts:254`.
Fondations : `--dc-radius-liquid` (18), `--dc-liquid-edge-reserve` (1),
inset structurel `--dc-space-panel` (14), contenu dérivé 1 + 14 = 15.
États `open` / `cursor-lit`, pas un nouveau fond, contour ou canvas Recherche.
Position, dimensions et grille Recherche seraient B, propriété de l'application.

## B. Frost des slots : taille générique, pressed neutre manquant

Les seize slots sont répartis dans trois boucles `DcColoredFrost as="button"`,
`radius="compact"`, `pressable` : `src/App.vue:6150`, `6230`, `6306` ;
registre `src/adapters/ui/coveredContracts.ts:145`.

Résolution hôte : `src/App.vue:1845` et `1861`.

| Cas | Profil / niveau |
| --- | --- |
| Sans panoplie, hors profil icon-dominant et hors légendaire | `profile` et `accentLevel` indéfinis : neutre |
| Panoplie | `set-dominant`, `tinted` ou `asserted` selon l'association active |
| Six slots Dofus | `icon-dominant` / `asserted` |
| Légendaire | `preset-gradient` / `asserted`, palette canonique cyan/neutre/rose |
| Conditions invalides d'un slot équipé | `semanticState="danger"` ; masque le profil et suspend l'émission |

Le mapping Danger des slots n'autorise pas à mettre la future carte Recherche
entière en Danger pour un niveau trop haut ou des conditions échouées.

- **A — matériau/états existants :** Frost neutre, accent `tinted/asserted`,
  topologie légendaire, émission Liquid, border et radius communs, hover
  visuellement stable, focus-visible sur la racine ; transition
  `--dc-state-transition-duration/easing` (160 ms / ease).
- **B — géométrie locale :** matrice de slots 88 px, pistes d'images 62 px et
  disposition des colonnes ; elles ne doivent pas être recopiées sur les cartes.
  Voir `src/style.css:4002`, `4163` et le test de migration des slots.
- **C — pas de recette locale pressed des slots identifiée.** Aucun sélecteur
  `:active`, `--pressed` ou `--pressable` dans `src/style.css` actuel. Les cartes
  Recherche, elles, conservent leurs recettes legacy, hors certification.
- **D — manque pour le besoin demandé :** feedback pressed d'une grande
  surface neutre, sans lui fabriquer un profil coloré ou un état Danger.

**La grande taille n'est pas le bloqueur.** `DcColoredFrost` ne fixe ni hauteur
ni largeur ; sa géométrie de consommateur est explicitement hors matériau
(`UI/src/catalog/registry.ts:125`). Les cartes Bonus Pano utilisent déjà cette
primitive sur de grandes surfaces. Il ne faut pas généraliser la géométrie
des slots ni détourner les tailles de `DcAction`.

### Preuve exacte du manque

`UI/src/primitives/DcColoredFrost.vue:25-29` calcule :

```ts
const supportsIntensifiedPress = computed(() => isAccented.value || isDanger.value)
```

Les classes `--pressed` et `--pressable` sont conditionnées à ce résultat
(lignes 57-58). Les règles matérielles pressed ciblent les variantes accentuées
ou Danger (`UI/src/materials/frost.css:682`, `729`, `764`, `777`).
Le focus, lui, est porté par la racine `:focus-visible` (ligne 783).

Vérification en mémoire avec Vue SSR sur l'export **installé**
`@dofus-companion/ui`, et non un composant recopié :
`h(DcColoredFrost, { as: 'button', pressable: true, pressed: true, ...cas })`.

| Cas | Classe pressable émise | Classe pressed émise |
| --- | --- | --- |
| Neutre sans profil ni Danger | NON | NON |
| Profil set-dominant / tinted | OUI | OUI |
| Profil set-dominant / asserted | OUI | OUI |
| Danger | OUI | OUI |

Cette preuve démontre le câblage et, avec la CSS, l'absence du feedback matériel.
Elle ne prétend pas constituer une validation optique Tauri. L'activation native
du bouton reste fonctionnelle : absence de feedback visuel ne signifie pas
absence de clic. Les slots neutres existants ont déjà cette limitation ; leur
certification et leur rendu ne sont pas modifiés par cet audit.

`DcAction` neutre possède le pressed via `--dc-frost-action-pressed-bg`
(`UI/src/materials/frost.css:68`), mais hauteur 34 px / dense 28 px et variante
texte nowrap (lignes 51,114,124). Son registre interdit la hauteur hors contrat
(`UI/src/catalog/registry.ts:49`). `DcMenuAction` est une ligne compacte, pas une
carte descriptive ; `item-card` reste une réservation EXPERIMENTAL sans API
(`registry.ts:128`). Aucun ne constitue une grande action riche neutre stable.

Le catalogue décrit les états globalement sans exposer cette condition ; ses
phrases « radial mono 118/124 px » dans `UI/src/catalog/contracts.ts:368-379`
sont aussi historiques par rapport au fond mono homogène actuel
(`UI/src/materials/frost.css:648`). Le code livré prévaut pour cet audit ; ces
divergences documentaires UI sont signalées, non corrigées et ne constituent
pas à elles seules le bloqueur.

## C. Gate et extension minimale proposée — non autorisée, non implémentée

| Condition | Résultat |
| --- | --- |
| Liquid stable adapté à Recherche | OUI : `DcWorkspaceOverlay` |
| Frost stable à hauteur intrinsèque avec tous les états demandés | PARTIEL : taille et accents couverts, feedback pressed neutre absent |
| Aucun élargissement du contrat commun nécessaire | NON, si l'on conserve le feedback pressed demandé aussi sur les items neutres |

**GATE BLOQUÉE avant toute modification visuelle.**

Proposition minimale : étendre le comportement existant de `DcColoredFrost`
`pressable` / `pressed` au cas neutre sans profil, sans nouvelle primitive,
prop métier, état selected/disabled ou token de géométrie. Le pigment pressed
neutre déjà possédé par `DcAction` est le candidat à examiner dans le package ;
son application à cette autre surface n'est pas autorisée par simple analogie.
La recette finale devra être validée dans UI, avec cas dark/light, neutre,
tinted, asserted, Danger et preset-gradient, focus et non-régression des
consommateurs existants. Ne rien appliquer automatiquement aux slots pendant
la reprise Recherche ; l'effet d'une extension sur leurs `pressable` existants
devra être explicitement mesuré et arbitré dans cette passe UI.

**Décision requise : autoriser une passe UI ciblée pour compléter le pressed
neutre de `DcColoredFrost`, avant de reprendre le prototype Recherche.**
Le cycle UI validé → checkpoint UI autorisé → SHA consommateur précède toute
consommation de cette extension. Aucune permission de commit n'est implicite.

## D. Décisions Recherche conservées et limites de la preuve

- Liquid commun → contrôles → `DcScrollArea` edge-fade → cinq colonnes.
  Pagination 72, seuil 180, `viewportElement` public ; aucun rail/blur/fragment.
- CSS Grid : hauteur naturelle maximale par rangée, cinq cartes stretch ;
  pas de masonry, hauteur globale, ellipsis métier ni contenu caché.
- Deux contrôles indépendants : équiper/remplacer et ouvrir la panoplie ;
  ne pas conserver le `role="button"` imbriqué du legacy (`App.vue:5630`, `5912`).
  Le contrat Frost focus est actuellement sur sa racine, pas un proxy enfant :
  le futur DOM devra le respecter. Ce point n'est pas présenté comme une
  impossibilité de composition ni comme une seconde extension DS déjà prouvée.
- Identité exhaustive, image actuelle, fallback initial canonique ; légendaire
  via le profil canonique existant, aucune nouvelle DA.
- Positif ordinaire neutre, négatif Negative ; seul le niveau trop haut en
  Danger, toujours équipable ; conditions satisfaites neutres/secondaires et
  échouées Danger, connecteurs et projections conservés.
- Recherche : véritable plage théorique ou valeur unique, sans doubler la
  valeur max ; signe/%/unité conservés. Ligne riche locale, ne pas forcer la
  géométrie à capacité bornée et libellé monoligne de `dense-stat-line`
  sur les plages et descriptions multiligne.
- Armes : identité → informations → dégâts/effets d'arme → ordinaires/spéciaux
  → conditions ; aucune perte d'information. Icône absente + libellé → `•`
  décoratif, pas de point matériel bleu.
- Future fiche équipée : anatomie pouvant séparer valeur portée principale et
  plage théorique secondaire, sans la modifier aujourd'hui.

Les largeurs, cinq colonnes, clips, interactions, témoins métier et contrastes
de la nouvelle carte n'ont **pas** été recertifiés : aucun prototype n'a été
implémenté. Les anciennes mesures ne prouvent pas un rendu inexistant. Aucun
changement de contenu, donnée, Sync, AppData, renderer ou application voisine.

## E. Validation et reprise

- `agent:startup` : PASS ; origine Git et résolution UI confirmées.
- BuildPlanner ciblés : **24/24** (`search-edge-blur-scroll`,
  `accented-equipment-migration-contract`, `liquid-overlay-geometry-contract`,
  `ui-runtime-certification`). Tests existants, aucun test modifié.
- UI ciblés en lecture seule : **17/17** (`action-contract`, `ui-catalog-contract`).
- Sonde SSR de l'export installé : matrice neutre/tinted/asserted/Danger
  ci-dessus, sans fichier, AppData, réseau ou montage dans la fenêtre utilisateur.
- Build/typecheck et suite complète non relancés : gate arrêtée avant tout
  code/prototype ; seuls cet audit et les deux documents de reprise/preuve
  sont modifiés.
- `governance:check`, `ui:boundaries`, `git diff --check` : PASS.
- Validateur `--strict --json` : **0 erreur stricte / 702 legacy / 17 dynamic
  unresolved / 0 override COVERED / 0 fingerprint stale**. Legacy inchangé :
  aucune recette supprimée ni migrée ; aucun changement de baseline,
  fingerprint ou allowlist. Le compteur n'est pas un objectif de cet audit.

`DOCUMENTATION_DRIFT_PENDING` reste ouvert. Roadmap Sync exclue des écritures :
SHA-256 de référence
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
Aucun staging, commit ou push dans cette passe ; UI et package/lock inchangés.

## F. Prototype Recherche actuel — après repin UI

### Sources et ownership

- BuildPlanner reste au HEAD `a0a9a851c0f3bd22322f97743b454d75bfa45003` ;
  implémentation locale non commitée. Aucun staging ni push.
- UI avant : `623e6d09c71f19ef6c7ef5657d14b30b1626c049` ; après :
  `d7c6452f65128a56a5514d8edd3e703c4ab0d939`. `package.json`, lock principal
  et lock installé concordent ; `npm install` avec Node 24.19.0 réussi.
  Le CSS livré comporte le pressed neutre `--dc-gray-050-230` ; aucun import
  de source UI privée ni changement du dépôt UI. Les six alertes npm
  préexistantes (2 modérées, 4 hautes) ne sont pas corrigées dans cette passe.
- Inventaire indépendant Luna/high READ-ONLY : formatters, armes, conditions
  et témoins. Fonctions critiques et données témoins relues par le main.
- Catalogue actif lu uniquement : `%LOCALAPPDATA%\DofusCompanionData\catalog\catalog.json`,
  schéma 2, 21 748 items / 929 panoplies ; 4 093 items dans le sous-ensemble
  éligible Recherche. Aucun changement de données, Sync, import ou réparation.
- Roadmap Sync préservée : SHA-256 de référence de la section E.
  `DOCUMENTATION_DRIFT_PENDING = OUI` reste ouvert.

### Architecture et décisions appliquées

`src/App.vue` conserve les flows métier globale/slot, `equipItem`,
`openItemSet`, la projection de conditions et les formatters existants.
Les deux branches montent maintenant le même `SearchRichItemCard` local dans
`DcWorkspaceOverlay` → inset structurel → `DcScrollArea` edge-fade → grille.
Pagination publique `viewportElement`, incrément 72 et seuil 180 conservés.
Aucun rail, blur, fragment, `has-scroll` ou masque local.

- `src/components/SearchRichItemCard.vue` : article de présentation, vrai
  bouton `DcColoredFrost` couvrant toute la surface, contenu et lien panoplie
  indépendants du bouton (aucun contrôle interactif imbriqué). Nom/description
  accessibles par `aria-labelledby` / `aria-describedby`. Le lien possède
  son focus et ouvre la panoplie sans équiper ; activation native du bouton.
- Neutre `pressable` par défaut ; profils existants `set-dominant` et
  `preset-gradient` avec leurs niveaux `tinted/asserted`, sans recipe locale.
  Pas de selected, disabled, Danger de coque ou pressed CSS applicatif.
- Image 48×48 B, initiale de secours en typo/pigment communs ; titre complet,
  niveau, type et panoplie réellement présente. Seul le niveau trop haut est
  en Danger, avec avertissement accessible non visuel ; équipement autorisé.
- `src/compositions/searchRichChoice.ts` : projection rich-choice locale,
  pas une primitive commune. Plage théorique seulement pour deux bornes
  finies réellement distinctes ; convention actuelle `to=0` = valeur unique.
  Borne absente : pas de zéro inventé. Signes, unités et `%` restent propriété
  du formatter existant fourni par l'appelant. Aucun maximum doublé.
- Ligne riche inline multiligne, pas `dense-stat-line`. Valeur et libellé
  restent séparés dans la projection pour une éventuelle future fiche équipée,
  non implémentée ici. Positifs neutres, négatifs `--dc-data-state-negative`.
  Asset d'icône existant ou bullet `•` décoratif neutre, aucun stat-dot matériel.
- Ordre : identité → paramètres d'arme → dégâts/effets d'arme → ordinaires
  → spéciaux → conditions. Les fonctions existantes conservent PA, portée,
  critique/bonus, ligne/diagonale/vue, limite par tour et deux mains lorsqu'ils
  sont présents. Aucun nouveau décodage de `raw_zone` (non rendu auparavant).
- Conditions : rows/projections existantes, seuil/valeur, ET/OU ; satisfaites
  secondaires, échouées Danger. Expression brute visible si groupes ou partie
  inconnue, sans nouvel évaluateur. Filtrage historique des critères
  d'acquisition conservé, pas de modification Sync/normalisation.

`src/style.css` possède seulement géométrie de consommateur, grilles, texte,
pigments et hit-testing. La spécificité du bouton couvrant
`.search-rich-card > button.search-rich-card__equip` garantit `position:absolute`
face au `position:relative` du matériau livré après le CSS applicatif ; aucun
offset optique. Contrôle structurel protégé par le test Recherche.

### Mesures techniques runtime

Navigateur isolé, application réelle Vite sur 5175, 1920×1080 DPR1, polices
chargées. Ces mesures ne certifient pas le backend optique de Tauri.

| Mesure | Résultat |
| --- | --- |
| Host workspace | x443 / y83 / 1034×968 px |
| Inset effectif | réserve Liquid 1 + inset canonique 14 = 15 px |
| Largeur grille / viewport utile | 1004 px ; hauteur viewport 938 px |
| Colonnes / gap | 5 ; `--dc-space-content` = 8 px |
| Largeur cartes | 194,390625–194,40625 px (arrondi des 5 pistes dérivées) |
| Requête `bottes`, rangée 1 | 5 cartes à 472 px |
| Requête `bottes`, rangée 2 | 5 cartes à 512 px |
| Égalisation / overflow | aucune rangée inégale ; aucun overflow horizontal détecté |
| Identité / contenu | image 48×48 ; titre 14/800, contenu 12/700, line-height 18 px |
| Titre long | 84 px de hauteur naturelle ; aucun clamp/ellipsis |

L'adaptateur Liquid identifie le host comme overlay de composition canonique
(rayon 18, plan base). Chaque nouvelle rangée calcule son maximum naturel ;
pas de minimum historique 190 imposé, de hauteur fixe ou de scroll par carte.
Les recherches témoin ci-dessous ne présentent ni collision horizontale ni
texte métier masqué par les règles de la carte.

### Témoins reproductibles et interactions

| Requête exacte / item | ID | Preuve |
| --- | --- | --- |
| Carapace d'entraînement du Maître Torte Hou | 23805 | Nom très long, −100 Force, neutre pressable |
| Chant du Nécromant | 26019 | Panoplie Aurore Pourpre, 21 effets, plages/valeurs négatives |
| Le Rok Gnorok | 33581 | Arme riche, 6 effets d'arme + 10 stats, paramètres complets |
| Crocobur | 20353 | Légendaire `preset-gradient/asserted`, arme et description spéciale |
| La Baguette des Limbes | 180 | −40 → −11 Force ; conditions satisfaites et échouées selon la projection |
| Dagues du Dragoeuf | 8414 | Groupes ET/OU et expression brute |
| Le Ramboton | 8575 | Expression inconnue `PN~xxramboplxx&BI=1` conservée |
| Dofus Pourpre | 694 | Description spéciale multiligne, pas de nouveau style légendaire |
| Bottes de Bowisse | 127 | Action panoplie indépendante |
| Coiffe Ranshi | 14063 | Niveau 200 face à un personnage 199, filtre maximal 200 : Danger limité au niveau, clic équipe |

- Souris : clic global et recherche Amulette → équiper ; lien panoplie →
  dialogue sans équipement. Aucun contrôle imbriqué dans les témoins.
- Clavier : Tab/focus-visible réel, Enter sur lien panoplie et Espace sur
  action d'équipement. Pressed natif neutre vérifié après fin des animations :
  fond dark `rgb(50,50,50)`, source commune, sans CSS pressed local.
  Maintien souris et Espace mesurés à 50 ; relâchement équipe, nouvelle carte
  au repos à `rgb(24,24,24)` sans état pressed persistant.
- Recherche `bottes` : pagination 72 → 144 → 230 ; masque bas32 en haut,
  haut32+bas32 au milieu, haut32 seul au bas réel (distance restante 0).
  Liste courte Carapace : `scrollHeight = clientHeight = 938`, masque `none`.
- Dark/light : tailles/typos mesurées ; pas une validation DA automatique.
- Tauri dev lancé directement avec `VITE_BONUS_PANO_SURFACE_COMPARISON=1` :
  garde-fou Sync/updater actif. Vite 5175/HMR et fenêtre BuildPlanner laissés
  ouverts. Les manipulations automatisées utilisent un navigateur jetable,
  pas la bibliothèque réelle Tauri ; aucun témoin artificiel persisté.
- Aucun nouveau `pageerror` dans les sondes. Des 404 d'assets locaux et de
  `spell-applied-build-modifiers.json` restent visibles ; pas de réparation
  catalogue/asset effectuée. Rendu optique final à juger humainement dans Tauri,
  sans contournement Graphite/Ganesh ni prise de contrôle de la fenêtre.

### Dette et conformité provisoire

- **A — CANONIQUE :** workspace Liquid, Frost pressable/profils, edge-fade32,
  typo/pigments, spacing, timing et focus du package public.
- **B — LOCAL JUSTIFIÉ :** placement/dimensions du host, cinq pistes dérivées,
  stretch naturel par rangée, image48, structure rich-choice multiligne,
  projection métier et contrôle principal couvrant/action secondaire séparée.
- **C — LEGACY / NON CONFORME :** aucune nouvelle recette matérielle locale
  identifiée dans le prototype. Les styles partagés des fiches équipées,
  remplacements et dialogues panoplie restent legacy hors de cette migration.
  Ce constat provisoire n'est pas un audit final C=0 de toute Recherche.
- **D — DÉCISION HUMAINE REQUISE :** jugement du rendu réel du candidat riche
  (densité, lisibilité du titre/sections, contraste et action panoplie) ; pas
  de remise en cause automatique des cinq colonnes déjà décidées.

Legacy **702 → 695** (−7) : cinq findings de `.search-results`
(border/radius legacy/fond/shadow/blur), deux de la coque `too-high`
(border/fond). Suppression des règles exclusivement Recherche devenues mortes ;
les recettes `.equipment-choice-card` / `.frost-item-card`, légendaire et
effets/conditions partagés restent consommées ailleurs et sont préservées.
Aucune baseline, fingerprint, allowlist ou entrée COVERED créée/modifiée.

### Validation de l'intégration

Un premier run a identifié le verrou SHA UI du test Bonus Pano :
seules les deux assertions de dépendance sont repinnées, géométrie/métier
Bonus Pano inchangés. L'assertion de statut Recherche dans
`ui-runtime-certification` suit le nouveau libellé NON COVERED.
Un test runtime existant de couleur `DcAction` a lu une transition intermédiaire
lors d'un run complet ; relancé isolément il passe, sans modifier son code.

Résultats finaux :

- Ciblés Recherche/carte/min-max/scroll : **7/7** ; groupe élargi Liquid,
  matériaux/slots et certification runtime : **28/28**, inclus dans la suite
  complète finale **181/181** (`npm test`, aucun skip).
- `npm run build` : **PASS** (`vue-tsc -b` + Vite), warnings de chunks/imports
  dynamiques existants, pas d'erreur bloquante.
- `npm run ui:validate` et `npm run ui:validate:strict` : **PASS**, 0 erreur
  stricte / 695 legacy / 17 dynamic unresolved ; overrides COVERED,
  fingerprints et stale : 0 / 0 / 0.
- `npm run ui:boundaries`, `npm run governance:check`, `git diff --check` :
  **PASS**. Aucune baseline, fingerprint ou allowlist modifiée.
- HEAD/master/origin inchangés et 0/0 ; staging vide. Roadmap SHA-256 identique
  à la référence ; dépôt UI inchangé. Tauri répond, Vite 5175 HTTP 200.

**Prochaine action uniquement humaine :** juger le candidat réel dans Tauri,
puis reprendre l'audit de conformité final. Aucun statut Recherche COVERED
ni item-card STABLE n'est attribué par cette intégration.

## G. Repin voile 10 px — arrêt au gate avant les corrections Recherche

### Repin et périmètre réellement exécuté

- HEAD/master/origin de départ : `a0a9a851c0f3bd22322f97743b454d75bfa45003`, 0/0.
  Working tree initial : 10 fichiers suivis modifiés et 4 non suivis, staging vide.
- UI : `d7c6452f65128a56a5514d8edd3e703c4ab0d939` →
  `46d5265c25ec866f05cfe55acb62eaa6af5c5f82`. `npm install` sous Node 24.19.0
  remplace un package ; package, lock et lock installé concordent, version 0.1.1.
  L'export public Liquid charge `LiquidGlassRenderer.js` puis `OverlayDepthVeils.js`.
- Seuls les fichiers package/lock et les deux assertions de SHA courant dans
  `tests/set-bonus-layout.test.ts` changent côté code/tests. Cette section,
  `PROJECT_STATE.md` et `FRONTEND_IMPLEMENTATION_STATUS.md` consignent l'arrêt.
  Aucune correction de carte, CSS, formatter, interaction ou footer effectuée.
- Un sous-agent Terra high READ-ONLY a inventorié les overlays et leur stacking ;
  diagnostic recoupé par le main dans le code et la sonde navigateur. Aucune
  délégation récursive, aucune écriture par ce sous-agent.

### Gate WebView2 non obtenue ; défaut reproduit dans le navigateur

Tauri existant conservé (PID observé 36232), WebView2 152.0.4191.66. La capture
native était noire **avant** chargement du nouveau package : elle ne prouve pas
une régression du repin. L'activation échoue, y compris après nouvel inventaire :
`failed to activate captured window`. Aucune entrée native poursuivie après cet
échec. Aucun port de debug WebView2 exposé ; aucune validation optique Tauri
revendiquée et aucun contournement de configuration ajouté.

Le premier Vite utilisait encore le prébundle précédent. Seul ce Vite a été
redémarré ; le nouveau serveur 5175/HMR charge réellement `OverlayDepthVeils`.
`VITE_BONUS_PANO_SURFACE_COMPARISON=1` reste actif, Sync/updater suspendus pour
le comparatif. Tauri n'a pas été fermé ou dupliqué.

Mesure **navigateur isolé, pas WebView2**, Chrome 152, 1920×1080 DPR1, requête
`Chant du Nécromant`, après rechargement effectif du nouveau package :

| Élément | Valeur mesurée / constat |
| --- | --- |
| Voile canonique réel | Un seul ; `backdrop-filter: blur(10px)`, fond transparent, filtre propre `none`, rayon18 |
| Voile / host Recherche | x443 / y83 / 1034×968 px |
| Voile et canvas Liquid base | z-index 84 |
| Racine Recherche | z-index30 local ; backdrop/filter `none` |
| Ancêtre `.build-workspace` | position relative, z-index1 : contexte de stacking sous le voile global |
| Résultat capturé | Texte et images des cartes Recherche floutés ; défaut d'ordre scène/voile/contenu |
| Viewport Recherche | x458 / y98 / 1004×938 px, bas1036 |
| Bouton Prévisualisation | x820 / y1017 / 280×34 px, bas1051 |
| Chevauchement vertical viewport/bouton | 19 px ; aucune correction géométrique appliquée |
| Grille inchangée | 5 colonnes, gap8, première carte ≈194,39 px de large / 666 px de haut pour ce témoin |

La capture du diagnostic a été inspectée. Le défaut
est expliqué par `src/style.css` (canvases 158–185, workspace 2870, Search 3222),
`src/components/LiquidGlassLayer.vue` et l'adaptateur Liquid. Un z-index local
Recherche ne permet pas de sortir du contexte de stacking de son ancêtre.
**STOP : ni fallback CSS, ni correction de cartes avant résolution du gate.**

Des 404 d'icônes locales et de `spell-applied-build-modifiers.json` préexistaient ;
aucune réparation et aucune Sync lancée. Aucun nouvel écran d'erreur Vite ni
exception JavaScript observé dans cette sonde ; cela ne certifie pas les autres
témoins ni la performance WebView2.

### Autres overlays : inventaire statique, aucun retrait effectué

| Consumer | Présence / risque avec le nouveau voile |
| --- | --- |
| `DcWorkspaceOverlay` | Deux occurrences Recherche globale/slot, même contexte workspace problématique |
| `DcOverlayDialog` | Conditions ; backdrop legacy plein écran blur10 en plus du voile par panneau |
| `DcContextMenu` | Allocation, clear build, saved build : trois voiles locaux géométriques blur10, doublon du nouveau voile canonique ; foreground1002, voile local1000, canonique1001 |
| `DcLiquidOverlay` direct | Aucune occurrence directe BuildPlanner |
| Overlays legacy enregistrés par l'adaptateur | Bibliothèque, panoplie, conflit, remplacement ; ne pas les migrer opportunistement |

Sources : `src/App.vue` (Workspace 5648/5841, context menus 6303/6322/6348,
Conditions 6519) et `src/style.css` (voiles contexte 4557, backdrop bibliothèque
4777). Les backdrops plein écran floutent aussi **hors** du panneau : les retirer
entièrement changerait la DA et n'est pas équivalent à retirer un doublon local.
Les dialogues imbriqués demandent également un smoke spécifique. Aucun retrait
n'a été fait après l'arrêt au gate. Conditions et les trois menus COVERED restent
à vérifier dans WebView2 ; aucun statut existant n'est modifié par supposition.

### Décisions acquises mais corrections non implémentées

Le nouveau mandat valide : Frost ordinaire neutre même pour une panoplie,
légendaire conservé, valeur unique métier hors plages d'arme, alignement des
effets et texte complet, action panoplie au pigment principal sans plaque,
informations structurées `label : valeur` hors descriptions booléennes,
suppression du chevauchement footer par layout. **Aucune de ces corrections
n'est implémentée dans cette passe interrompue au gate.** Le prototype F reste
en place, y compris ses plages ordinaires. Cinq colonnes, stretch naturel par
rangée, Danger distinct du malus, wrap et actions indépendantes restent acquis.

Piste produit future, **non implémentée** : une seule carte active sous curseur
ou focus ; après un délai restant à décider, montrer à la demande min/max,
conditions, effets spéciaux, panoplie et comparaison gains/pertes. Aucun calcul
pour toutes les cartes, aucun timer, tooltip ou panneau ajouté maintenant.

### Conformité provisoire et validations de cette passe

- **A — CANONIQUE :** primitives/fondations publiques consommées (Liquid,
  Frost, edge-fade, typo/pigments/spacing/états). Leur origine canonique ne
  certifie pas le bon empilement de la composition hôte.
- **B — LOCAL JUSTIFIÉ :** cinq pistes dérivées, stretch naturel, contenu riche
  multiligne et actions équipement/panoplie indépendantes.
- **C — LEGACY / NON CONFORME :** stacking Search/voile, doubles voiles locaux,
  chevauchement footer ; les anciennes recettes partagées hors scope restent.
- **D — DÉCISION HUMAINE REQUISE :** jugement perceptuel après réparation et,
  si nécessaire, sort des backdrops plein écran dont le rôle dépasse le panneau.
  Les nouvelles décisions de cartes ci-dessus ne sont pas à redemander.

Tests élargis Search/scroll/Liquid/menus/matériaux/Conditions/Bonus/certification :
**80/80** ; suite complète **181/181**, aucun skip. `npm run build` (vue-tsc +
Vite) : PASS. `ui:validate` / `ui:validate:strict` : PASS, **695 → 695 legacy**,
0 erreur stricte, 17 dynamic unresolved ; `ui:boundaries` : PASS. Ces tests
ne détectent pas le défaut optique de stacking constaté et ne ferment pas le gate.

Après mise à jour documentaire : `governance:check`, `git diff --check` et les
**11/11** tests de certification runtime repassent. Vérification finale :
Vite 5175 HTTP200, garde DEV actif, processus Tauri conservé, dépôt UI propre,
HEAD/origin inchangés à 0/0 et staging vide. Les 14 chemins dirty préexistants
restent les mêmes ; les hashes des cartes, App.vue, style.css, helper et tests
Recherche restent identiques à ceux du début de cette passe.

Recherche reste **NON COVERED**, rich-choice **EXPERIMENTAL / CANDIDAT**.
Roadmap SHA-256 à préserver :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
**DOCUMENTATION_DRIFT_PENDING = OUI**. Aucun staging, commit, push, changement
UI, baseline, fingerprint ou allowlist. Point de reprise : résoudre puis
prouver l'ordre scène → voile10 → canvas net → contenu net dans WebView2,
avant les corrections Recherche et leur validation perceptuelle.

## H — Migration des plans Liquid et du footer Search

### Sources, délégation et limites du mandat

Même HEAD `a0a9a851c0f3bd22322f97743b454d75bfa45003`, master/origin 0/0 ;
même UI installée `46d5265c25ec866f05cfe55acb62eaa6af5c5f82`. Startup PASS.
Gouvernance et sources courantes relues, notamment UI
`LIQUID_OVERLAY_DEPTH_VEIL.md`, templates Workspace/Dialog/ContextMenu,
`DcLiquidOverlay`, `LiquidGlassRenderer`, `OverlayDepthVeils`, CSS/plans et tests.

Une branche **Terra high READ-ONLY**, `overlay_layer_review`, a cartographié
les contextes, les voiles et les overlays imbriqués. Son apport utile est la
distinction backdrop modal/voile par panneau et le défaut des anciens overrides
91/92 sur tout le canvas base. Main intégrateur : sources critiques relues,
correction et mesures effectuées par le main. Aucun Fast ni sous-agent récursif.

Les 14 chemins dirty de départ sont préservés ; cette passe ajoute seulement
le test `liquid-host-layering.test.ts` et modifie un test Liquid déjà suivi en
plus des chemins déjà dirty. Cartes riches/helper/formatters, dépendances,
renderer/adaptateur, UI commune et roadmap inchangés dans cette passe.

### Cause et modèle de plans retenu

Avant : `.build-workspace { position:relative; z-index:1 }` enfermait Search
localz30 sous le voile/canvas globalz84. Les états `.build-panel.clear-menu-open`
et `.build-panel.search-filters-open` ajoutaient un second contexte localz30.
Aucun transform/filter/opacity/isolation/contain n'est nécessaire sur ces hosts.
Le transform identitaire de `.character-layout` reste local à la scène et
n'est plus un ancêtre possible des hosts Recherche.

Après : suppression des **trois déclarations z-index de contexts parents**,
pas de relèvement de toute la scène. Les deux Search sont enfants directs de
`.build-panel`. `.app-shell` et `#app` restent des ancêtres communs aux canvas
et aux contenus ; leur contexte partagé ne piège pas Search.

Plans applicatifs existants, nommés dans `.app-shell` :

- `--bp-liquid-base-plane:84` ; contenu `calc(base + 1)` =85.
- `--bp-liquid-contextual-plane:1001` ; contenu `calc(contextual + 1)` =1002.
- Le renderer commun insère son **unique voile canonique avant le canvas
  correspondant**, au même niveau de stacking : fond → voile10 → canvas/rim
  → contenu/actions. Aucun filtre sur le canvas ni sur les cartes.
- Ces valeurs sont les plans hôtes préexistants, pas de nouvelles fondations
  UI ni une escalade z9999. Aucun nouveau Teleport/API publique.
- Les choix de conflit et remplacement ont `data-dc-overlay-plane="contextual"`,
  déjà interprété par `BuildPlannerLiquidAdapter`. Le parent Panoplie reste
  base84/85 ; l'enfant est contextual1001/1002. Retrait des overrides `:has`
  qui abaissaient le parent80/81 et remontaient **tout** le canvas base91,
  le dialogue92 et l'orbe94. L'ordre ne dépend plus de ces permutations DOM.
- Le backdrop modal d'un choix enfant précède son plan contextual (1000).
  Le plan base du parent n'est jamais déplacé pour ouvrir un enfant.

### Trois voiles locaux et backdrops distincts

| Occurrence | Ancien doublon | Décision |
| --- | --- | --- |
| Actions rapides Allocation | div `.contextual-menu-depth-veil`, rect dérivé du menu | B migration nécessaire → voile canonique seul |
| Suppression du build | même div, rect dérivé du menu | B migration nécessaire → voile canonique seul |
| Options d'un build sauvegardé | même div, rect dérivé du menu | B migration nécessaire → voile canonique seul |

Règle retirée : fixed/z1000, fond transparent, rayon Liquid,
`backdrop-filter:blur(10px)` et préfixe WebKit, `pointer-events:none`.
Elle n'avait **aucun rôle d'interception, fermeture ou modalité**. Les trois
layers plein écran `.clear-build-menu-layer`, leurs refs/ancres et leurs
`@click.self` sont conservés ; actions/click/focus intacts. Nouveau propriétaire
optique : `OverlayDepthVeils` via `DcContextMenu` (classification consumer A).

**Conditions : typologie §8 C — AUTRE BACKDROP SÉMANTIQUE**, pas une nouvelle
dette C de cette migration. `.build-library-backdrop` plein écran transparent,
blur10/z83/pointer-events none, sépare la scène **hors du panneau également**.
Le wrapper `.build-library-dialog.build-library-overlay` porte l'interception
plein écran, le clic extérieur de fermeture et le plan95 ; le dialogue porte
`role=dialog`, `aria-modal=true`, son contenu et sa fermeture/focus.
Le div optique n'est pas lui-même le hit target. Pas de dim coloré ajouté.
Le retirer supprimerait un traitement de modalité non équivalent au voile
géométrique du panneau. **DOM et règles propres Conditions non modifiés**,
statut COMPOSITION COVERED conservé, smokes/tests ciblés repassés.

Bibliothèque/Panoplie et leurs choix enfants gardent de même les backdrops
modaux plein écran. Compter honnêtement : Conditions seule a **deux éléments
backdrop-blur**, un modal + un voile de panneau ; menu seul **un** ; bibliothèque
+ menu **trois** (modal + deux panneaux) ; Panoplie + choix enfant **quatre**
(deux modaux + deux panneaux). Il n'existe plus deux voiles de **même fonction
par panneau**. Aucune prétention que tout backdrop legacy de l'app est migré.
L'ancien filtre de détails d'équipement et les dialogues Frost ne sont pas
assimilés à des consumers Liquid ; aucun nettoyage opportuniste.

### Search/footer : relation structurelle et mesures

`build-panel` possède quatre rows : recherche intrinsèque / contrôles
intrinsèques / `minmax(0,1fr)` / footer intrinsèque. Le bouton est un enfant
direct, row4. Search absolu est ancré **aux grid lines 2/4**, excluant la row
footer ; inset bas existant conservé. Le stage s'étend sur rows3/-1 avec
`grid-template-rows:subgrid` : sa hauteur et les hosts Bonus pleine hauteur
sont préservés. Aucun calcul19px, clip, marge négative, nouveau fond ou z-index
de dissimulation. Le footer peut grandir sans chevauchement (test76px).

La variable de hauteur des filtres et l'inset horizontal remontent à leur
parent commun. `searchWorkspace` rejoint `searchRow` dans le garde de focus
différé ; les deux nouveaux siblings conservent `@click.stop`. Pas de clone,
changement d'actions ni interception nouvelle. Pagination utilise toujours
la ref publique `searchScrollArea.viewportElement`, sans sélecteur privé ajouté
au code produit.

Mesures du vrai front dans **Chrome isolé, 1920×1080 DPR1**, pas WebView2 :

| Élément | Avant x/y/w/h | Après x/y/w/h |
| --- | --- | --- |
| Host Search = voile géométrique | 443/83/1034/968 | 443/83/1034/920 |
| Inset/contenu scroll Search | 458/98/1004/938 | 458/98/1004/890 |
| Canvas base/contextual | 0/0/1920/1080 | identique |
| Bouton Prévisualisation | 820/1017/280/34 | identique |
| Stage = character-layout | 429/173/1062/892 | identique |
| Personnage | 772/173/376/472 | identique |
| Host Bonus gauche | 466/173/202/892 | identique |
| Host Bonus droit | 1252/173/202/892 | identique |

Overlap viewport/footer **19 → 0px**. Host Search bas1003, viewport bas988,
footer haut1017 : marges respectives14/29px, issues du layout/insets existants.
Carte Chant du Nécromant ≈194,390625×666 inchangée. Avec filtres : panneau
443/83/1034/216,5, Search443/308/1034/695, viewport458/323/1004/665 ; même bas988.
La différence8,5px sous les filtres vient de leur mesure offsetHeight217
existante + gap8, pas d'une compensation ajoutée.

### Smokes et preuve des consumers

| Consumer réellement ouvert dans le navigateur isolé | Rect panneau x/y/w/h | Plans / contrôle |
| --- | --- | --- |
| Recherche globale et slot Arme | 443/83/1034/920 | voile84 → canvas84 → contenu85 ; cartes filter/backdrop none |
| Menu Allocation | 262/512/229/106 | voile/canvas1001 → layer1002 ; une seule profondeur, focus et fermeture extérieure |
| Menu suppression build | 1378/125/165/190 | même plan contextual ; ouverture/fermeture extérieure sans action destructive |
| Bibliothèque vide puis remplie QA | 217/180/1486/720 | base84/85 ; ouverture et fermeture |
| Menu build QA dans bibliothèque | 412/402/136/190 | contextual1001/1002 au-dessus de base84/85, malgré son ordre DOM antérieur |
| Conditions (personnage199, deux conditions niveau200) | 546/428/828/224 | base84, contenu wrapper95 ; focus fermeture et clic extérieur |
| Panoplie Aurore Pourpre | 180/165/1560/750 | base84/85 ; lien Search ouvre et ferme Search |
| Conflit Portes de Bonta / Coiffe Ranshi | 679/202/562/676 | parent base + enfant contextual ; annulation fonctionne |
| Panoplie Nidas | 542/333/836/414 | base84/85 conservé derrière le choix |
| Remplacement entre deux anneaux | 679/328/562/424 | contextual1001/1002 ; parent et enfant chacun au-dessus de son propre voile |

Les dimensions/recettes propres des autres consumers ne sont pas modifiées ;
pas de delta pixel avant/après revendiqué sur des témoins différents. Les
captures relues montrent le contenu net et la scène floutée ; elles complètent
les chaînes de stacking/computed styles et l'ordre réel voile/canvas.
Le flou du **parent derrière un enfant modal** est attendu : ce n'est pas le
flou du contenu de l'enfant par son propre voile.

Recherche `Chant du Nécromant` : témoin court sans masque. Recherche `coiffe` :
liste longue72 cartes →88 via scroll, focus réel sur l'action carte sans fermeture ; edge-fade32, aucun blur
de scroll/fragment/rail. Filtres et recherche par slot opérationnels. Aucun
changement des recettes de carte, min/max, accents panoplie ou typographie.

Les builds/équipements de QA appartiennent exclusivement au navigateur headless
isolé, jamais à la bibliothèque Tauri. Aucune Sync/réparation/updater déclenché.

### WebView2 et limite optique

Tauri PID36232 et ses processus WebView2 restent actifs ; Vite5175 HTTP200/HMR,
garde DEV `VITE_BONUS_PANO_SURFACE_COMPARISON=1` conservé. Aucun second Tauri.
Accessibilité native lisible avec le build utilisateur (contenu réel monté),
capture noire ; deux tentatives d'activation dont une après nouvel inventaire
retournent exactement **`failed to activate captured window`**. STOP des
entrées natives, aucun contournement ou port de debug forcé. Aucun résultat
optique WebView2 affirmé, ni carte Recherche laissée ouverte native revendiquée.
L'application reste disponible ; l'humain doit ouvrir Recherche pour confirmer
scène floutée, rim/contenu nets et footer dégagé. Les erreurs404 d'icônes
locales et de snapshot buffs sont préexistantes ; pas de nouvelle exception
Vue/Vite observée, aucune réparation d'assets lancée.

### Classification BuildPlanner et validation finale

- **A CANONIQUE :** contrat Liquid stable10px, voile package unique par panneau,
  templates publics et plans renderer consommés conformément ; edge-fade32.
- **B LOCAL JUSTIFIÉ :** grille/footer/subgrid, suppression des contexts parasites,
  correspondance des contenus aux plans base/contextual existants, sélection
  du plan enfant, refs/focus ; conservation des backdrops de modalité distincts.
- **C LEGACY / NON CONFORME :** aucun hack de stacking ou voile doublon restant
  identifié dans le périmètre corrigé. Les recettes legacy hors de ce périmètre
  restent signalées ; Search rich-choice n'est pas pour autant COVERED.
- **D DÉCISION HUMAINE :** confirmation optique Liquid/stacking Tauri uniquement.
  Aucun nouveau choix DA ni changement de primitive requis.

Tests ciblés Search/Liquid/Bonus/matériaux50/50 + nouveaux tests3/3 ; suite
complète **184/184**, aucun skip. Nouveau test : parentage réel du template Vue,
absence de contextes piégeants, plans enfants, backdrop Conditions conservé,
géométrie runtime avec les vrais styles à1920×1080/1600×900 et footer34/76px.
Build/typecheck PASS. `ui:validate`/strict PASS : **695 →691 legacy**, strict0,
dynamic **17 →14**, violations COVERED0, fingerprints/stale0. Delta exactement
**une règle `local-material-blur`** retirée et **trois `DYNAMIC_STYLE_UNRESOLVED`**
des divs de voile supprimés. Aucune baseline/fingerprint/allowlist modifiée.
Boundaries/governance/diff PASS.

Fichiers changés par cette migration : `src/App.vue`, `src/style.css`,
`tests/liquid-overlay-composition-contract.test.ts`, `tests/liquid-host-layering.test.ts`
(nouveau), `tests/search-edge-blur-scroll.test.ts`, `tests/set-bonus-layout.test.ts`,
ce rapport, `PROJECT_STATE.md`, `FRONTEND_IMPLEMENTATION_STATUS.md`.
Les autres modifications de Recherche/repin préexistantes sont conservées.
Roadmap byte-identical SHA256 :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
UI propre/inchangée ; aucun staging, commit ou push. Drift documentaire **OUI**.

**NEXT :** confirmation optique dans Tauri, puis uniquement les corrections
visuelles rich-choice déjà décidées en G. Ne pas les anticiper dans cette passe.

## I — Shell bas et viewport séparés — 7 septembre 2026

Cette section remplace le NEXT de H. **Validation humaine acquise : le fond
Liquid10px Recherche est correct dans Tauri.** Aucun changement de package UI,
de voile10px ou de carte riche dans cette passe. HEAD
`a0a9a851c0f3bd22322f97743b454d75bfa45003`, UI46d5265.

### Architecture et propriété de l'inset

Le panneau conserve quatre rows : recherche, contrôles, scène flexible, footer
intrinsèque. Search est maintenant un grid item relatif qui couvre rows2/-1,
avec `grid-template-rows:subgrid`. Sa marge extérieure basse consomme
`--dc-space-panel`14, fondation de séparation structurelle déjà employée par
le panneau. Son contenu scrollable occupe seulement les deux premières rows
de cette sous-grille ; la dernière reste réservée au footer sibling.

Les deux premières rows sont explicitement attribuées à `.build-search-row`
et `.character-controls`, pour que l'auto-placement ne les pousse pas après le
shell. La row contrôles utilise `minmax(0,auto)`, non un minimum auto : le
décalage mesuré des filtres ne doit pas augmenter sa contribution intrinsèque
par le mécanisme subgrid. Aucun containment, transform de compensation, clip,
inset dans le masque, hauteur JS de footer ou constante de rattrapage19px.

Le bouton est un sibling placé **après** Search dans le DOM. Lorsque Search est
ouvert, il consomme le même plan `--bp-liquid-base-content`, sans nombre de
z-index ajouté, et sa row réserve aussi `--dc-liquid-content-inset`15 (bord1 +
structure14). Cela laisse son contenu cliquable au-dessus du shell, et14px
entre viewport et bouton. Search fermé : le bouton reprend sa marge et son
rectangle antérieurs, sans changement métier. Les filtres conservent leur
mesure existante `offsetHeight`217 + gap8, appliquée à la marge haute du shell.

**Limite optique à ne pas masquer :** le q-btn conserve son ancien marquage
`data-liquid-panel/data-liquid-primary` et sa recette de surface structurelle.
Son texte/interaction sont au plan contenu, mais sa lentille reste dessinée
dans le canvas structurel sous le voile Search désormais prolongé. La capture
navigateur montre ce matériau atténué sous le bouton. Aucune nouvelle surface
Overlay ou migration de renderer n'est inventée pour contourner cette conséquence.
Le rim du bouton n'est donc **pas déclaré recertifié** ; valider ce point avec
le placement du shell, ou mandater séparément son intégration matérielle.
Le voile de fond Liquid validé lui-même n'est pas remis en question.

### Mesures du vrai frontend — Chrome isolé1920×1080 DPR1

| Élément | Avant x/y/w/h | Après x/y/w/h |
| --- | --- | --- |
| Panneau central | 428/14/1064/1052 | identique |
| Shell = voile Search | 443/83/1034/920 | **443/83/1034/968** |
| Wrapper contenu (padding14) | 444/84/1032/918 | identique |
| Root/viewport Search | 458/98/1004/890 | **identique** |
| Footer = bouton | 820/1017/280/34 | **820/1002/280/34**, Search ouvert seulement |
| Canvas | 0/0/1920/1080 | identique |
| Stage / portrait | 429/173/1062/892 ; 772/173/376/472 | identiques |
| Bonus gauche / droite | x466/1252,y173,w202,h892 | mêmes x/y/w, **h878** |

Shell bas1003→1051. Intérieur panneau1065 : écart62→**14px** ; bord extérieur
1066 : écart63→**15px**. Viewport bas988, bouton haut1002 : écart29→**14px**,
overlap toujours **0**. Bouton bas1036→shell bas1051 : inset utile Liquid15px.
Sans Search, footer haut1017/bas1051 inchangé.

Filtres ouverts : filtre443/83/1034/216,5, shell443/308/1034/743,
viewport458/323/1004/665 ; bas988/1051 identiques. Le personnage ne descend
pas : la contribution du décalage Search à la row auto est neutralisée par
son minimum0. Le voile suit le rectangle shell après l'invalidation renderer.

Recherche courte « Chant »5cartes : masque none. « coiffe »72cartes puis
pagination88, masque32 bas puis haut+bas ; aucun blur propre au scroll/contenu,
aucun rail/fragment ajouté. Hit-test du centre du footer : bouton, pas shell.
Le test stylesheet couvre1920×1080,1600×900, footer intrinsèque34 et76,
filtres217, invariance du stage et relation viewport/footer. Le navigateur
isolé reste une preuve technique, pas une validation optique WebView2.

### Bonus/focus et portée de recertification

Les détails appartiennent au [rapport Bonus Pano](BONUS_PANO_AUDIT_2026-08-30.md),
section de reprise7septembre. Hosts bas1051, inset structurel14 extérieur au
scroll, dernières cartes accessibles et scrolls indépendants.40/32/202, grille4,
LPT, états et textes préservés. Le rectangle1px est produit par le **root UI
stable `edge-fade:focus-within`**, pas par la géométrie/stacking BuildPlanner.
Reproduction souris et clavier ; présence historique avant COVERED prouvée par
blame UI95a88685 et migration BP85ac9f0. **Aucun correctif local du focus**, aucune
suppression d'indicateur clavier. Passe UI séparée nécessaire.

### Validation, runtime et reprise

- Ciblés Liquid/geometry/scroll/Bonus/runtime53/53 ; suite finale **185/185**,
  sans skip, incluant le test de reproduction du blocage UI focus.
- Build/typecheck PASS (avertissements existants de chunks/imports Tauri).
- ui:validate et strict PASS : **691→691**, strict0, dynamic14 ; boundaries PASS.
  governance:check et git diff --check PASS.
  Aucune recette supprimée dans cette passe, aucun ajustement de baseline,
  fingerprint ou allowlist.
- Tauri36232 et WebView2 actifs ; Vite5175 HTTP200, HMR conservé. Computer Use
  list_windows/list_apps ne retournent aucune fenêtre BuildPlanner ciblable
  cette passe ; ni relancement, ni capture forcée. La session native n'a reçu
  aucun équipement QA.
- Les128 erreurs console accumulées sont des assets locaux manquants, déjà
  présents/rencontrés par les témoins ; aucun écran d'erreur Vite. Aucune Sync
  ni réparation d'assets. Aucune nouvelle exception Vue observée.

Fichiers de cette passe : App.vue (déplacement du sibling footer uniquement),
style.css (géométrie), trois tests geometry/Bonus/slots, les deux audits,
PROJECT_STATE et FRONTEND_IMPLEMENTATION_STATUS. Le reste du prototype/repin
est préservé ; SearchRichItemCard et son helper sont byte-identiques.
Roadmap SHA256 attendu/conservé :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING=OUI. Aucun staging/commit/push, aucun fichier UI modifié.

**NEXT :** validation humaine des insets Search/Bonus et de la conséquence
matérielle sur le footer ; résolution du focus dans une passe UI séparée.
Ensuite seulement corrections rich-choice déjà décidées. Elles ne sont pas
commencées ici. COVERED Bonus conservé, recertification finale non proclamée.

## J — Footer hors du mode Search — 7 septembre 2026

### Autorité et correction ciblée

La décision humaine suivante **rejette le compromis de la section I** : le
footer visible et sa row réservée pendant Search ne sont plus souhaités.
Le bas du shell Liquid et l'inset inférieur Bonus sont validés humainement.
Cette section remplace les réserves précédentes sur ces insets et le footer.

Le bouton Preview utilise désormais `v-if="!searchOpen"`. Cet état est le
complément exact des deux branches `showGlobalSearchResults` et `showSlotPicker`.
Pendant Search, aucun bouton dans le DOM, aucune exposition accessible, aucun
clic ou focus possible sur ce contrôle et aucune hauteur réservée. Fermeture :
le même bouton et son handler `openSpellSimulator` sont rétablis.

Le host conserve `grid-row:2 / -1` et sa marge basse `var(--dc-space-panel)`.
Sa sous-grille réservant le footer est remplacée par `minmax(0,1fr)` ; l'inset
intérieur occupe cette seule row, sans span de deux rows. L'ancienne règle
conditionnelle de z-index/margin-bottom du footer Search est supprimée.
Aucune opacity, translation, compensation de19/48px ou masque supplémentaire.
La row4 du panneau tombe naturellement à0px quand son bouton est absent.
Le stage, le portrait, les hosts Bonus et la géométrie normale restent identiques.

### Mesures du vrai frontend, navigateur isolé 1920×1080 DPR1

| Zone | Avant (section I) | Après |
| --- | --- | --- |
| Panneau central | x428/y14/w1064/h1052 ; intérieur bas1065 | identique |
| Shell Search | x443/y83/w1034/h968 ; bas1051 | identique |
| Viewport Search | x458/y98/w1004/h890 ; bas988 | x458/y98/w1004/h938 ; bas1036 |
| Footer pendant Search | x820/y1002/w280/h34 | absent, row0px |
| Footer hors Search | x820/y1017/w280/h34 | identique, bas1051 |
| Search avec filtres | shell308→1051 ; viewport323→988 | shell308→1051 ; viewport323→1036 |

Gain utile48px, **mesuré et non codé**. Shell/intérieur panneau14px. Viewport/
shell extérieur15px = réserve de bord Liquid1 + inset structurel14. Distance
viewport/intérieur panneau29px. Edge-fade linéaire32 inchangé, sans rail/blur/
fragment. Aucun overlap footer dans ce mode puisque le contrôle n'existe pas.

### Interactions et smoke

- Deux cycles globale « coiffe » : footer absent pendant Search ; fermeture
  extérieure restaure son rectangle strictement identique. Tab ne peut atteindre
  un bouton absent ; le handler blur existant peut fermer globale lorsque le
  focus sort de sa zone (observé au septième Tab), ce qui rétablit normalement
  le footer. Aucun changement de ce comportement historique.
- Slot Amulette : recherche vide puis « amulette »,72 cartes ; mêmes rectangles,
  footer absent, Tab sans accès au bouton, fermeture extérieure fonctionnelle.
- Footer restauré : focus effectif, Entrée et clic ouvrent chacun le véritable
  simulateur ; « Retour au build » fonctionne. Aucun équipement/import effectué.
- Pagination globale72→88. Au milieu, fade haut+bas32 ; tout en bas,
  scrollTop6441 =7379−938, dernière carte bas1036 = viewport bas1036,
  fade haut seulement. Cas slot sans résultat : masque none, contenu lisible.
- Bonus : hosts gauche466/173/202/878 et droite1252/173/202/878, bas1051.
  Top0/0, bas42/86, retour gauche0 conserve droite86. Mini40/image32/carte202,
  portrait et stage inchangés. **Aucun DOM/style Bonus modifié cette passe.**
  Inset validé humainement consigné ; COVERED conservé. Rectangle focus toujours
  OPEN côté UI, aucune suppression locale ni modification de DcScrollArea.

### Validations et limites

- Tests ciblés45/45 (`liquid-host-layering`, `search-rich-choice`,
  `search-edge-blur-scroll`, `scroll-area-contract`, `set-bonus-layout`).
  Suite complète185/185, aucun skip. La fixture à CSS réel vérifie1920×1080,
  1600×900, footer intrinsèque34/76px, row0, hauteur libérée et retour exact.
- Build/typecheck PASS ; avertissements de chunks/imports Tauri préexistants.
  ui:validate/strict PASS : strict0, legacy691→691, dynamic14. Boundaries,
  governance et diff PASS ; aucune baseline/fingerprint/allowlist modifiée.
- Aucun nouvel écran Vite ni exception `pageerror` pendant le parcours final.
  Les erreurs réseau sont des404 locaux : deux lectures de
  `spell-applied-buffs.json` lors de l'ouverture du simulateur et un asset
  `tx_trapPercent.png` sur le nouveau témoin slot. Aucun changement ni réparation
  de ces données ; aucune Sync. Les erreurs accumulées ne sont pas un bilan zéro.
- Tauri PID36232 et WebView2 actifs, Vite5175 HTTP200. Aucun relancement, aucune
  manipulation du profil utilisateur. La limite de ciblage natif signalée dans
  la passe précédente n'est pas contournée ni retestée ici ; pas de nouvelle
  certification optique WebView2. Capture navigateur inspectée.

Modifications de cette passe : `src/App.vue`, `src/style.css`,
`tests/liquid-host-layering.test.ts`, les audits Search/Bonus,
`PROJECT_STATE.md`, `FRONTEND_IMPLEMENTATION_STATUS.md`. Les modifications
antérieures de repin, cartes, autres tests et layering sont préservées.
Les skills frontend-testing-debugging et Playwright ont guidé les contrôles
isolés de géométrie/interactions ; aucun sous-agent (correction séquentielle).
Roadmap byte-identical SHA256 :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING=OUI ; aucun staging/commit/push, aucun fichier UI modifié.

**NEXT :** passe DofusCompanionUI focus DcScrollArea, puis corrections visuelles
rich-choice déjà décidées. Ne pas les commencer dans cette correction Search.

## K — Repin focus et corrections rich-choice — 7 septembre 2026

### Source, gate et périmètre

HEAD BuildPlanner `a0a9a851c0f3bd22322f97743b454d75bfa45003` inchangé.
UI `46d5265c25ec866f05cfe55acb62eaa6af5c5f82` →
**`11f730d56fcc864c8c827f1058fb87ecfedfd560`** : `package.json`, lock et
`node_modules/.package-lock.json` concordants. Le CSS distribué contient le
sélecteur `:root[data-dc-input-modality=keyboard] .dc-scroll-area:has(>.dc-scroll-area__viewport:focus-visible)`.
L'ancienne règle `edge-fade:focus-within` n'est plus dans le package installé.

Premier smoke arrêté au rectangle Bonus : la page gardait le CSS ancien alors
que les bytes installés et la réponse CSS directe du serveur étaient nouveaux.
Preuve `focus-package-probe.js`. Redémarrage du seul Vite5175 avec
`VITE_BONUS_PANO_SURFACE_COMPARISON=1`, Tauri conservé ; nouveau CSS chargé
confirmé avant de rejouer la gate. Aucun override de focus applicatif.

Un sous-agent **Terra/high READ-ONLY**, `focus_consumers_review`, a inventorié
les consumers, le formatter historique et les points rich-choice. Main :
vérification des preuves et intégration. Sa suggestion de retirer les lignes
booléennes d'arme n'est **pas retenue** : elles restent affichées conformément
au mandat. Pas de délégation récursive, Fast, write ou Git du sous-agent.

### Focus réel : gate verte avant les corrections de cartes

Chrome isolé, vrai frontend `http://127.0.0.1:5175/`,1920×1080 DPR1,
Roboto chargé. Aucune écriture dans le profil Tauri réel. Témoins et états
temporaires utilisés exclusivement dans le profil navigateur QA en mémoire.

| Consumer | Pointer | Clavier descendant | Clavier viewport / scroll |
| --- | --- | --- | --- |
| Recherche globale | Bouton carte actif, root sans outline | Carte focus-visible, root sans outline | Ring1px/-1 ; Arrow313, Page938, End/Home opérationnels |
| Recherche slot | Région « Résultats de recherche compatibles », mêmes résultats | Focus propre du contrôle, aucun ring parent | Même contrat et hauteur utile938 ; pagination72→144 conservée |
| Bonus gauche/droite | Article actif, focus-visible=false, aucun grand rectangle | Carte focus-visible, root sans outline | Ring canonique uniquement sur viewport ; maxima42/86, Arrow/Page/End/Home vérifiés |
| Conditions | Clic carte passive : viewport actif, modalité pointer, aucun ring | **Sans objet dans les cartes actuelles** : aucun bouton/lien/tabindex descendant | Viewport tab-focusable, ring clavier ; hauteur320 et scroll134 à1920×400 |

Bonus reveal : dernière carte visible au bas1051, scroll42/86, bande basse
désactivée à la fin, seule bande haute active. Inset14 et cartes40/32/202
inchangés. **Recertification ciblée focus/inset obtenue ; COVERED conservé**,
sans assimiler la preuve navigateur à une nouvelle capture native WebView2.

Conditions : dix équipements réels, personnage QA niveau1 pour le témoin de
niveau insuffisant. Panneau167/274/1586/532, viewport168/337/1584/454 et dix
cartes : géométrie précédente retrouvée. À1920×400, viewport168/64/1584/320,
max134, ArrowDown107, PageDown/End134, retours0. Backdrop modal plein écran
`blur(10px)` distinct conservé ; DOM/CSS Conditions inchangés. Le reveal
descendant n'a aucun contrôle réel à cibler ici : ne pas inventer de bouton
pour annoncer un smoke métier. Le mécanisme partagé reste testé côté UI.

### Corrections rich-choice autorisées

- Coques Recherche ordinaires **et de panoplie** : `profile`/`accentLevel`
  absents, `DcColoredFrost` neutre pressable. Profil des slots équipés intact.
  Crocobur conserve `LEGENDARY_ACCENT_PROFILE`, preset-gradient/asserted.
- Effets ordinaires : `effectDisplayAmount(effect)` historique, dont
  `effectValue` prend `from` si `to=0`, sinon `Math.max(from,to)`. Aucun nouveau
  choix de jet. Exemple Limbes : **-11 Force**, pas l'ancien « -40 → -11 ».
  Le helper provisoire `searchEffectRange` et ses assertions min/max sont retirés.
- Une grille locale multiligne partage les pistes `icône / max-content /
  minmax(0,1fr)` entre les stats d'une carte via subgrid. Valeur alignée à droite,
  piste dérivée des chaînes réelles, gap `--dc-dense-inline-gap`, libellé complet
  en wrap. Les descriptions sans quantité occupent les pistes2→fin, sans valeur
  fantôme. Aucun token universel de largeur ni dense-stat-line forcé.
- Panoplie : vrai lien indépendant, pigment `--dc-gray-245-005` au lieu du
  secondaire165, sans plaque ni couleur de set. Idle/hover RGB245 en thème
  sombre, fond transparent ; focus-visible propre sans ring parent ; clic et
  Entrée ouvrent la panoplie sans équiper. Espace existant conservé.
- Informations armes : séparateur de présentation `label : valeur` pour
  toute ligne étiquetée. `searchWeaponInformation` retire seulement un éventuel
  deux-points terminal du label hérité, sans modifier le formatter des fiches
  équipées. Coût/Portée/Critique/Utilisations harmonisés. Les mentions ligne,
  diagonale, sans ligne de vue, deux mains restent complètes **sans préfixe**.
- `weaponEffectDisplayAmount` et `weaponRangeLabel` inchangés. Rok : quatre
  dégâts **4 à 6**, puis -1 PA/-1 PM ; Limbes16 à20 ; Crocobur41 à60 et6 à9.
  Danger niveau/condition (`--dc-danger`, RGB200/0/0 sombre) reste distinct du
  malus `--dc-data-state-negative` (`oklch(0.7 0.17 25)`).

### Témoins, géométrie et limites

Les six témoins sont réellement rendus : Chant26019 (21 stats), Rok33581
(10 stats +6 effets d'arme), Bowisse127 (4 stats), Crocobur20353 (11 stats et
effets spéciaux complets), Limbes180 (6 stats), Ranshi14063 (10 stats,
personnage199, filtre max200 pour rendre visible le Danger niveau200).
Toutes les valeurs partagent leur axe droit par carte ; icône/valeur/libellé
commencent sur la même ligne. Aucun overflow horizontal, ellipsis ou contrôle
imbriqué. Captures des quatre témoins inspectées lors de cette QA.

Pressed neutre après fin de transition : RGB24 → RGB50, bouton actif et root
sans outline. Clic équipe ; Espace équipe ; action set indépendante vérifiée.
Le script attend la fin de la transition existante, sans modifier son timing.
Search garde cinq pistes ≈194,4, gap8, stretch naturel ; shell443/83/1034/968,
viewport458/98/1004/938, fade32, Preview absent pendant Search puis revenu à
820/1017/280/34. Aucun changement de host, footer, Conditions ou Bonus.

Tauri PID36232, fenêtre « BuildPlanner » répondante, WebView2
152.0.4191.66, Vite/HMR5175 laissés actifs. Pas de pilotage/capture native dans
cette session ; aucune nouvelle certification optique WebView2 revendiquée.
Le plugin Browser est absent : skills frontend-testing-debugging et Playwright
utilisés pour la gate/QA isolée. Backend Skia de ce navigateur non certifié :
captures utiles aux faits de contenu/géométrie, pas oracle final du rim Liquid.
Zéro `pageerror` ou overlay Vite nouveau pendant les smokes. Les404 d'icônes
locales déjà observés restent hors chantier, aucune Sync/réparation lancée.


### A/B/C/D provisoire et validation

- **A — CANONIQUE :** Frost pressable neutre/légendaire, Liquid/voile10,
  edge-fade32 et focus du viewport, fondations typo/pigments/spacing consommées.
- **B — LOCAL JUSTIFIÉ :** host/grille5/image48, contenu/sections métier,
  choix du formatter historique, sous-grille multiligne à capacité dérivée,
  placement du bouton couvrant et lien métier indépendant.
- **C — LEGACY / NON CONFORME :** aucune nouvelle recette matérielle locale
  identifiée dans ce delta. Les fiches équipées, remplacements et dialogue
  panoplie partagés restent hors migration. Ce constat n'est pas la certification
  exhaustive C=0 de Recherche ; aucune promotion ni exception au validateur.
- **D — DÉCISION HUMAINE REQUISE :** jugement perceptuel du rendu corrigé dans
  Tauri (lisibilité, densité, visibilité de Panoplie). Les décisions de
  neutralisation, jet unique et deux-points sont déjà acquises, non rouvertes.

47/47 ciblés (Search/scroll/Bonus/layering), **187/187 suite complète**.
Build/typecheck PASS ; ui:validate/strict PASS, **691→691 legacy**, dynamic14,
strict0. Boundaries/governance/diff check PASS. Pas de CSS partagé supprimé
opportunistement ; seule la projection de plage Recherche devenue morte est
retirée. Aucun baseline/fingerprint/allowlist/registre COVERED modifié.

**Futur hover enrichi : une seule carte active à la fois.** Min/max, conditions,
effets spéciaux, panoplie et gains/pertes restent pistes futures. Aucun timer,
tooltip ou calcul nouveau implémenté.

Modifiés par cette passe : package.json/package-lock.json, App.vue/style.css,
SearchRichItemCard.vue, searchRichChoice.ts, tests search-rich-choice,
liquid-host-layering et set-bonus-layout, PROJECT_STATE, FRONTEND_IMPLEMENTATION_STATUS,
audits Search/Bonus. Tous ces fichiers appartenaient déjà au travail non commité.
Les autres fichiers préexistants restent intacts. Roadmap SHA256 inchangé :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING=OUI. Aucun staging/commit/push ni modification UI.

**NEXT : validation perceptuelle Tauri ; Recherche NON COVERED, rich-choice
EXPERIMENTAL / CANDIDAT.** Ne pas implémenter le futur hover ni promouvoir.

## L — Audit sémantique et fermeture déterministe — 7 septembre 2026

### Autorité, méthode et délégation

HEAD/origin restent `a0a9a851c0f3bd22322f97743b454d75bfa45003` ; UI
package/lock/installée `11f730d56fcc864c8c827f1058fb87ecfedfd560`.
Le working tree non commité est l'autorité. Aucun contrat UI, registre COVERED,
baseline, fingerprint ou allowlist modifié. Les décisions DA déjà acquises ne
sont pas rouvertes. Recherche reste **EXPERIMENTAL / CANDIDAT — NON COVERED**.

**Omission du précédent audit :** il vérifiait la provenance des propriétés,
mais ne comparait pas suffisamment le rôle de chaque fragment au motif déjà
normalisé. `--dc-gray-245-005` existe, mais cela ne rend pas son emploi sur un
libellé de stat simple conforme. Le même défaut méthodologique affectait C1 :
valeur numérique égale ne signifie pas ownership sémantique égal.

Garde-fou local désormais obligatoire : **vérifier la conformité sémantique
d'un motif déjà normalisé, pas seulement la provenance individuelle des tokens**.
Tracer rôle → source → DOM → computed pour icône, valeur, libellé, ordre,
pigment, typo, tabular nums, signe/unité, vocabulaire, fallback/accessibilité.
Comparer aussi une ligne négative et une ligne riche non assimilable.

Délégation V2 : Terra/high `stat_semantics`, contre-audit borné des références
COVERED et formatters ; Luna/high `sprite_inventory`, inventaire de corpus et
consumers de markup. Tous deux READ-ONLY, sans sous-délégation. Le main a relu
les preuves critiques. Le raw name catalogue « Poussée » ne doit notamment pas
être confondu avec le rendu du board : `statBoardRow('pushDamageBonus',
'Do Poussée')` fournit explicitement le libellé court. La réserve de Terra sur
une unification universelle est conservée pour S2 et les autres surfaces :
la correction autorisée vise uniquement S1 Recherche, pas Bonus ni les unités.

### Références COVERED et types de lignes

- `App.vue` : les quatre relevés utilisent les classes `dc-dense-data-value`
  et `dc-dense-data-label` dans `dense-stat-line` ; Bonus fait de même ; FM
  fournit les labels compacts via `forgemagieCharacteristicLabel`.
- UI `src/compositions/denseData.css` : valeur primaire 245/005, libellé
  secondaire 165/045, Contenu UI 12/700 et nombres tabulaires.
- UI `denseStatReadout.css` et Bonus : Negative porte sur la **valeur**.
  Les tons métier Exo/Overmage/Undermage de FM ne sont pas transférés à Search.
- UI `denseStatLineContract.ts`, catalogue/contracts et tests dense-data :
  capacités bornées de nombres purs, sans unité/% ; ce layout n'est donc pas
  imposé à la carte riche multiligne.

Corpus réel `allEquipmentSearchResults` : **4 093 items**, pas seulement les
769 armes obtenues par un filtre incomplet sur `raw_type`. Le comptage est par
ligne atteignable, non par effectId distinct, avec le formatter runtime réel.

| Type | Critère de projection | Lignes | Traitement |
| --- | --- | ---: | --- |
| S1 | Caractéristique résolue + valeur entière fr-FR sans unité | 19 991 | Rôles simples + vocabulaire couvert ; piste locale max-content et wrap conservés |
| S2 | Unité, plage, format riche ou caractéristique non résolue | 3 798 | Formatter, libellé et rendu riches inchangés ; notamment `%` reste dans la valeur |
| D | Valeur absente, description (`Arme de chasse`) | 42 | Description complète, aucun nombre artificiel |
| X | `specialEffects` multilignes | Hors compte des lignes ordinaires | Paragraphes complets inchangés ; markup C6 identifié séparément |

`searchStatSemantics` classifie explicitement S1/S2/D. X conserve son tableau
et son DOM distinct. S1 : icône18 (ou bullet18 décoratif aria-hidden), valeur
principale alignée à droite, libellé secondaire ; Roboto chargé 12/700/18 et
tabular nums. Negative S1 ne colore plus le libellé. Aucun changement de signe,
d'ordre, d'icône ou de formatter ; aucune nouvelle chaîne métier introduite.

### Source des labels et delta autorisé

La source Recherche antérieure est `effectDisplayName(effect)` : elle résout
la caractéristique via `effect.characteristic`, puis son `keyword`. Les IDs
ci-dessous sont des witnesses du catalogue, pas une nouvelle table ID→label.
La source compacte existante est `forgemagieCharacteristicLabel`, partagée ici
par appel, sans copie de table ni changement des consommateurs historiques.
Les boards Dommages/Résistances utilisent les mêmes abréviations explicites.
Bonus conserve son vocabulaire long contextuel ; il n'existe pas de dictionnaire
UI universel des noms métier.

| EffectId / notion | Recherche avant | S1 après / source couverte |
| --- | --- | --- |
| 125/153, Vitalité | Vitalité | Vitalité, inchangé |
| 414/415, poussée | Dommages Poussée | Do Poussée |
| 416/417, résistance poussée | Résistance Poussée | Ré Poussée |
| 418/419, critique | Dommages Critiques | Do Critique |
| 420/421, résistance critique | Résistances Critiques | Ré Critique |
| 422–431, dommages élémentaires | Dommages Terre/Feu/Eau/Air/Neutre | Do Terre/Feu/Eau/Air/Neutre |
| 240–244, résistances fixes | Résistance Terre/Eau/Air/Feu/Neutre | Ré Terre/Eau/Air/Feu/Neutre |
| 220, renvoi | Renvoi | Renvoi, inchangé |
| 214/219, résistance neutre % | `n% Résistance Neutre` | S2, inchangé ; pas `% Ré Neutre` imposé |

**14 notions / 4 441 lignes S1 renommées** par la source existante.
Comparaison des 4 093 projections avant/après : zéro valeur formatée modifiée,
zéro ligne S2/D modifiée, zéro changement d'informations, plages d'arme,
paragraphes X ou conditions. Les UUID `blob:` des icônes sont recréés par HMR :
leur présence résolue est comparée indépendamment de leur identifiant éphémère.
Les fonctions de résolution et mappings d'icônes sont inchangés ; les witnesses
ont zéro image cassée dans le DOM. Les404 antérieurs de ressources facultatives
restent hors périmètre (aucune Sync).

### C1–C7 : état réel après corrections

| Écart | État | Preuve / action |
| --- | --- | --- |
| C1 — ownership du gap4 | RESTE C ; décision de contrat requise | `--dc-dense-stat-row-gap` sépare titre/méta ; niveau/type/mention masquée ; h4/première ligne ; lignes d'informations/dégâts/stats/paragraphes spéciaux/conditions et leurs joiners. Seuls des fragments de répétition stat sont analogues au rôle dense ; pas l'ensemble. Aucun micro-gap vertical générique4 stable trouvé. Inchangé, aucun token inventé. |
| C2 — titre14/800/21 wrap | RESTE C ; manque DS à décider | Recherche exhaustive tokens/foundations, registry/catalogue/contracts, primitives et docs : Label UI14/800/1 mono-ligne ; Content UI12/700/1.5 multiligne. Aucun titre de contenu multiligne14/800/21 stable. Le titre validé reste intact. |
| C3 — tracking Quasar h4 | FERMÉ | Quasar `.00735em` donnait0,0882px. `denseData.css` définit le heading sans tracking (`normal`). Neutralisation de cet héritage seulement, en conservant le rôle Content UI12/700/18 du sous-titre riche ; computed `normal`, aucun pixel compensatoire. |
| C4 — p vide Quasar | FERMÉ | Insets déjà possédés par le host et gap par la grille. `margin:0` retire uniquement la marge basse16 accidentelle : texte18 et origine inchangés, hauteur occupée34→18. Global et slot, masque absent. |
| C5 — focus du lien panoplie | RESTE C ; manque DS à décider | Pigment Focus disponible, mais aucun contrat d'action/lien inline transparent. DcAction texte est une coque Frost, DcMenuAction une ligne de menu : changer vers eux changerait l'idle/la géométrie. Aucun outline local ajouté ; UA auto1px conservé, clavier fonctionnel. |
| C6 — markup technique | RESTE C / DEFERRED | Deux items actifs, détail ci-dessous. Aucun renderer partagé fiable. Aucun stripping, remplacement arbitraire ou changement de données. |
| C7 — arêtes fractionnaires | FERMÉ / B géométrie locale | Cinq pistes `round(down, (100% - 4×gap)/5, 1px)`, gap8 stable. Résidu à inline-end, hors matière. Pas de largeur194 universelle, pas de changement du host/stretch. |

Demandes exactes restant à décider : (1) ownership du micro-rythme vertical
entre les contenus riches C1, sans détourner un token stat ; (2) rôle DS de
titre de contenu multiligne14/800/21 ; (3) contrat DS de focus d'action texte
inline conservant l'idle transparent ; (4) représentation fiable du markup
métier C6. Ce sont des besoins de contrat, pas des correctifs UI autorisés ici.

### C6 — incidence et absence de conversion sûre

Lecture du catalogue actif schema2, 21 748 items : **un item contenant
`<sprite>`**, Dofusteuse958, quatre tags eau/terre/air/feu dans
`special_effects[].description`, `spell_id=7331` ; **un autre item**,
Dofus Tacheté7112, deux références `{{item,23408::Dorigami}}` et
`{{item,23237::Domakuro}}`, `spell_id=18888`. Ces lignes n'ont pas d'effectId.
Deux champs affichables, six tokens techniques au total.
Lignes source catalogue : 2915122 et2587408.

18 autres items ressources portent `{{itemHover,…}}` dans `important_notice`,
sans consumer d'affichage BuildPlanner actuel ; hors incidence active Search.
Les vues actives passent par `itemSpecialEffects` : carte équipée, hover,
trois templates de remplacement/conflit et carte Recherche. Toutes utilisent
l'interpolation texte Vue, pas `v-html` ; exposition textuelle, pas exécution HTML.

Le formatter privé de `SpellSimulator.vue` supprime sprites et accolades pour
les descriptions de sorts. Le transposer ici supprimerait notamment les noms
Dorigami/Domakuro avec la référence entière : ce n'est pas une conversion
sémantique partagée sûre. `specialEffectDescription` traite les placeholders
d'effets, pas les linked-spell descriptions. UI n'a pas de renderer de markup
métier. **Aucune migration catalogue/import/pool ni modification Sync.**

### QA runtime et géométrie

Flow : Recherche globale/slot → item réel → rôles/texte/carte → état vide,
action set clavier, équipement souris/Espace et grille multi-largeurs.
Plugin Browser absent : skills frontend-testing-debugging/Playwright,
navigateur isolé `bp-search-rich`, URL127.0.0.1:5175, DPR1 ; jamais le storage
de Tauri. Browser Chrome152, tests de contrat via Edge headless installé.

| Fenêtre | Largeur utile | Pistes avant | Pistes après | Résidu hors cartes |
| --- | ---: | --- | --- | ---: |
| 1920×1080 | 1004 | ≈194,4 | 5×194 | 2 |
| 1921×1080 | 1005 | ≈194,6 | 5×194 | 3 |
| 1760×1080 | 844 | ≈162,4 | 5×162 | 2 |
| 1600×1080 | 684 | ≈130,4 | 5×130 | 2 |

X/Y/largeur/hauteur des deux premières rangées entiers aux quatre largeurs,
gap8 exact, zéro overflow horizontal des cartes/grille ; rangées toujours
stretch. La réduction des libellés modifie naturellement certains wraps et
hauteurs : première rangée « coiffe » à1920,538→520 ; à1760,610→551 ;
à1600,814→737. Aucun changement de fonte, padding ou rythme destiné à produire
ces différences. Shell443/83/1034/968 et viewport458/98/1004/938 inchangés.

Witnesses : Stalak18715 (`250 Vitalité`, `15 Renvoi`, `-20 Tacle`, S2 `7%`
inchangé), Alliance du Dark Vlad30943 (`25 Do Poussée`), Chant26019
(négatifs simples/%), Crocobur20353, Pourpre694, Triste Lame58, Dofusteuse958,
Tacheté7112 ; smokes complémentaires Rok33581, Bowisse127, Limbes180,
Ranshi14063. Corps S1 : Roboto12/700/18 réellement chargé, tabular, valeur
245/005 et label165/045 dans les deux thèmes ; négatif OKLCH70%/.17/25 sur
valeur seule. Titre14/800/21 inchangé. Icône/valeur/libellé même ligne et axes
communs ; Renvoi fallback bullet18 aria-hidden ; aucune valeur coupée.

Set clic/Entrée n'équipe pas ; bouton clic/Espace équipe dans le navigateur
éphémère puis build témoin rétabli. Pressed24→50 inchangé. Root scroll sans
ring induit ; reveal/pagination existants restent protégés. Aucun footer
pendant Search, fermeture restitue820/1017/280/34. Fade32 inchangé.
Zéro pageerror/overlay Vite nouveau. Tauri36232 répondant et Vite5175 HTTP200
laissés ouverts ; aucune nouvelle capture ni certification optique WebView2.


### Validation, conformité et reprise

- Ciblés Search : **9/9**, dont tests runtime des rôles dans les deux thèmes,
  tracking/empty et pistes entières à684/844/1004/1005/1124 utiles.
- Suite complète **190/190**, incluant dense-data, FM, Bonus, Conditions,
  scroll, layering et ui-runtime-certification ; build/typecheck PASS.
- `ui:validate`/strict : strict0, **691→691 legacy**, dynamic14 ;
  boundaries/governance/diff check PASS. Warnings build préexistants : taille
  des chunks et imports Tauri statiques/dynamiques mixtes, pas d'erreur.
- **A** : contrats matériels/scroll/focus de primitives inchangés, fondations
  de rôles S1 correctement consommées. **B** : projection riche, réemploi du
  vocabulaire métier couvert, grille5 quantifiée et reset d'héritages.
  **C** : C1/C2/C5/C6 uniquement dans cette liste ; écarts S1 de pigment du
  libellé, portée Negative et vocabulaire fermés distinctement.
  **D** : décisions/extensions listées plus haut ; aucun choix nouveau exécuté.

Modifiés dans cette passe uniquement : App.vue, style.css, SearchRichItemCard.vue,
searchRichChoice.ts, tests/search-rich-choice.test.ts, cet audit, PROJECT_STATE
et FRONTEND_IMPLEMENTATION_STATUS. Ils étaient tous déjà modifiés/non suivis
avant la passe ; aucun fichier produit supplémentaire créé. Dépendance UI,
Bonus, Conditions et les autres modifications préexistantes conservés.
Roadmap byte-identique :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING=OUI ; aucun staging/commit/push.

**NEXT : résoudre seulement C1/C2/C5/C6 avec leurs owners/contrats ; pas de
promotion Recherche, pas de nouveau hover, pas de refonte des autres consumers.**

## M — C1/C2/C8 : espacement, titre et contrat complet S1 — 8 septembre 2026

### Mandat et règle de construction

Passe limitée aux trois relations C1 demandées, au line-height C2 et aux
fragments S1 C8. Autorisation humaine complémentaire explicite : les
pourcentages simples de caractéristiques passent de S2 à S1 ; les autres
S2/D/X restent inchangés. Aucun autre C n'est traité, aucune promotion.

**Lorsqu’un motif COVERED est réutilisé, la construction doit comparer
le contrat complet avant implémentation : DOM + rôle + typo + line-height +
pigment + états + spacing + unités.**

Sources relues : gouvernance BuildPlanner, état courant et présent audit ;
package UI installé au SHA ci-dessus, Design System, registre, catalogue,
playbook, denseData/denseStatLine/denseStatReadout et leurs contrats ; DOM
consommateurs couverts des relevés, FM et Bonus Pano. Aucun changement UI.

### C1/C2 — changements et mesures

Les trois relations non-stat consomment `--dc-space-content` (8 px), sans
nouveau token. Un wrapper de contenu sépare le gap heading/contenu du rythme
interne des lignes. Le wrapper des stats conserve la subgrid de la carte :
18 px / max-content / résiduel, mêmes gaps inline et wrap des libellés.
Les autres rangements internes riches restent à leur rythme antérieur et
ne sont pas déclarés résolus par cette passe.

Le titre conserve `--dc-type-label` (14/800/1) ; l'override 1.5 est supprimé.
Wrap naturel et texte complet conservés. Le 1.5 du contenu UI multiligne
ne constitue pas une obligation applicable à ce titre.

Mesures DOM navigateur isolé, 1920×1080 DPR1, Roboto réellement chargé,
Alliance du Dark Vlad (30943), avant/après sur le même contenu :

| Relation | Avant | Après | Source après |
| --- | ---: | ---: | --- |
| Nom → niveau (entre boîtes) | 4 px | 8 px | `--dc-space-content` |
| Niveau → type (entre boîtes) | 4 px | 8 px | `--dc-space-content` |
| Heading Effets → première ligne | 4 px | 8 px | `--dc-space-content` |
| Stat → stat (entre lignes de 18 px) | 4 px | 4 px | `--dc-dense-stat-row-gap` |
| Titre, hauteur par ligne | 21 px | 14 px | `--dc-type-label` |
| Titre Alliance, deux lignes | 42 px | 28 px | wrap naturel |

Coordonnées y : titre113–155 →113–141 ; niveau159–177 →149–167 ;
type181–199 →175–193 ; heading Effets233–251 →227–245 ; première
stat255–273 →253–271. Ces mesures sont des boîtes de layout, pas des limites
optiques de glyphes. Titre monoligne14 et deux lignes28 protégés en test.

### C8 — fragments et écarts corrigés

Référence : grammaire icon-first de `dense-stat-line` et rôles
`dc-dense-data-value` / `dc-dense-data-label` des occurrences COVERED.
Le motif S1 hérité affichait encore une hauteur de ligne18 au lieu de12 ;
des resets `strong { font: inherit }` empêchaient une reprise complète.
Les classes canoniques portent désormais directement les deux fragments,
et le reset exclut la valeur dense. Le test a aussi révélé une collision
d'ordre CSS : `main.ts` charge le package après l'application. L'état Negative
cible explicitement la valeur pour primer sur le rôle primaire par défaut ;
le test reproduit maintenant cet ordre réel et échouait avant cette correction.
Les lignes gardent leur hauteur minimale
structurelle18 due à l'icône, centrage vertical commun et rythme vertical4.

| Fragment | DOM / typographie | Pigment | Placement |
| --- | --- | --- | --- |
| Icône décorative | `img alt=""`, piste18 | asset inchangé | premier enfant, centrage structurel |
| Nombre et signe éventuel | `strong.dc-dense-data-value`, Roboto12/700/12, tabular | primaire ; Negative directement sur ce strong | piste locale max-content, alignement droit |
| `%` et libellé | `span.dc-dense-data-label`, Roboto12/700/12 | secondaire, y compris après une valeur négative | troisième fragment ; `% ` préfixe du libellé, wrap conservé |
| Séparations | grille/subgrid de la carte | sans objet | `--dc-dense-inline-gap`4 entre fragments ; `--dc-dense-stat-row-gap`4 entre lignes |

Le signe ASCII `-` réel est conservé dans le nombre, sans espace ni nœud
conditionnel supplémentaire. Le `%` n'est plus une partie opaque de la valeur
S1 : le nombre reste seul dans la piste ; l'unité préfixe le libellé comme
dans les lignes Bonus Pano couvertes. Le vocabulaire compact vient toujours
du mapping existant FM/relevés, sans nouveau dictionnaire Search.

Témoins runtime après projection : `300 | Vitalité`, `3 | % Critique`,
`6 | % Ré Terre`, `6 | % Ré Feu`, `25 | Do Poussée` ; les cartes Dark Vlad
voisines fournissent aussi les témoins négatifs. Les tests protègent en plus
le pourcentage négatif. Toute valeur inconnue, plage, autre unité ou
pourcentage non entier reste S2 ; descriptions D/X et données sources ne
sont pas modifiées. La piste max-content locale (20,65625 px sur Alliance)
et le wrap demeurent des adaptations applicatives, pas une capacité dense
universelle ni une promotion automatique de cette grille.

### QA, statut et reprise

- Ciblés Search/scroll : **13/13** ; suite complète **191/191**.
- Build/typecheck PASS ; ui:validate/strict : **0 erreur**, legacy **691→691**,
  dynamic14 ; boundaries/governance/diff check PASS.
- Tests : boîtes/gaps/titres, rôles comparés à une ligne couverte avec le CSS
  réel du package dans les deux thèmes, Negative sur valeur seule, pourcentages
  simples et préservation des autres S2/D/X, ordre DOM, subgrid et interactions.
- Navigateur isolé : témoin Alliance affiché, aucune erreur Vite bloquante.
  Capture inspectée. Les 404 d'icônes
  alternatives préexistants ne sont pas réparés dans cette passe.
- Tauri et Vite/HMR laissés actifs avec garde-fou DEV Sync/updater. Le contrôle
  de fenêtres ne fournit pas de cible BuildPlanner, malgré le processus
  répondant : aucune nouvelle preuve optique native ni positionnement du
  témoin dans Tauri affirmés. Validation humaine à effectuer sur « Dark Vlad ».
- Aucun sous-agent créé : correction locale dépendante, sans branche
  indépendante utile. Le main a relu les preuves et intégré les changements.

Recherche reste **EXPERIMENTAL / CANDIDAT — NON COVERED**. C1 (trois relations)
et C2 sont implémentés pour validation perceptuelle ; C8 corrige le contrat
de fragments simples, sans élargir les contrats UI ni traiter C5/C6.
Bonus Pano, Conditions, matériaux et géométrie extérieure inchangés.

Fichiers de cette passe : `SearchRichItemCard.vue`, `searchRichChoice.ts`,
`style.css`, `tests/search-rich-choice.test.ts`, cet audit, `PROJECT_STATE.md`,
`FRONTEND_IMPLEMENTATION_STATUS.md`. Tous appartenaient déjà au chantier sale.
Roadmap Sync préservée byte-identique ; DOCUMENTATION_DRIFT_PENDING=OUI.
Aucun staging, commit ou push. **NEXT : validation perceptuelle C1/C2/C8
dans Tauri ; aucun autre C commencé.**

## N — Repin UI et application C1/C2 — 8 septembre 2026

Mandat borné : package UI `11f730d56fcc864c8c827f1058fb87ecfedfd560` →
`652010dbb46bc5ae4060e37419919c48fddf2e1c`, déclaration, lock et installation
concordants. Aucun changement DofusCompanionUI, aucun staging/commit/push.

### Contrats consommés

| Relation Search | Avant | Après | Source |
| --- | ---: | ---: | --- |
| Nom → niveau | 8px | 4px | `--dc-dense-row-gap` |
| Niveau → type | 8px | 4px | `--dc-dense-row-gap` |
| Heading → contenu | 8px | 8px | `--dc-space-content` |
| Stat → stat | 4px | 4px | `--dc-dense-row-gap`, alias déprécié retiré de Search |
| Titre mono-ligne | 14px | 21px | `type-label-ui-multiline` |
| Titre deux lignes | 28px | 42px | même composition, wrap naturel |

Le contrat UI §7 prescrit explicitement `font: var(--dc-type-label)` puis
`line-height: 1.5` : c'est une composition opt-in documentée, sans classe
publique supplémentaire ni nouveau token typographique. Search ne duplique
ni 14px ni 800. Pigment, texte complet, absence d'ellipsis/clamp conservés.
Les groupes identité et section sont séparés uniquement pour leurs gaps.
Le rythme des autres lignes riches reste numériquement inchangé.

### C8 et QA

C8 n'est PAS globalement fermé : le chantier de source de vérité des libellés
reste OUVERT. Aucun changement du DOM `SearchRichItemCard.vue`, de la projection
`searchRichChoice.ts` ou d'`App.vue`. Nombre/signe, `%` dans le label secondaire,
Negative sur valeur seule, typo12/700/1, piste/alignement et inline4 conservés.

Mesures avant/après en navigateur isolé à1920×1080 DPR1 : Alliance du Dark
Vlad30943 et Bouclier du Stalak18715 passent28→42px (deux lignes) ; Gelano
passe14→21px (mono). Gaps mesurés4/4/8/4, sauf Gelano sans deuxième stat.
Comparaison des fragments DOM (hors URL blob éphémère), dimensions et pigments
des lignes : identiques avant/après. Témoins300 Vitalité,3 % Critique,
6 % Ré Terre/Feu,25 Do Poussée et Stalak négatif conservés.

Vite conservait initialement le CSS de l'ancien package en cache malgré le
repin sur disque ; redémarrage du serveur seul, sans fermer Tauri33192.
Vite5175 sert ensuite le nouveau token ; garde-fou DEV Sync/updater actif.
Le navigateur isolé reste sur Dark Vlad ; aucune nouvelle certification
optique WebView2 affirmée. Tauri reste ouvert pour validation humaine C1/C2.

- Ciblés Search/scroll/Bonus-SHA : **46/46**.
- Suite complète : **192/192** ; build/typecheck PASS.
- ui:validate/strict : **0 erreur**, legacy **691→691**, dynamic14.
- Boundaries, governance et diff check : PASS. Capture navigateur inspectée ; aucun pageerror ni overlay Vite nouveau.
  Les 404 d'icônes alternatives préexistants restent hors périmètre.
- Aucun changement de baseline, fingerprint ou allowlist.
- Zéro sous-agent : tâche localisée/séquentielle, pas de branche indépendante utile.

Recherche reste **EXPERIMENTAL / CANDIDAT — NON COVERED**. C5/C6 et tous les
autres chantiers restent hors passe. Roadmap préservée ;
**DOCUMENTATION_DRIFT_PENDING=OUI**. NEXT : validation humaine C1/C2 uniquement.

## O — C5 inline-action et repin scroll tab opt-out — 8 septembre 2026

UI0424865 → `78e7c4af0a29b037d78296237cccc31d57e45afa` : déclaration, lock,
installation et lock interne node_modules concordants. Checkpoint UI unique
`feat(ui): add inline actions and scroll tab opt-out`, poussé master ; aucun
commit/staging/push BuildPlanner. DOCUMENTATION_DRIFT_PENDING reste OUI,
roadmap protégée byte-identique.

### C5 canonique, sans changement des autres C

Le faux `<a href="#" @keydown.space.prevent>` devient un
`<button type="button" class="search-rich-card__set dc-inline-action">`.
`@click.stop` conserve `openSet` ; aucune propagation vers le bouton équipement
frère. Entrée/Espace natifs, aucun gestionnaire clavier local. Les déclarations
locales color/font/line-height sont retirées : la composition stable possède
Contenu UI12/700, line-height1.5, pigment principal245/5, soulignement explicite,
hover/active sans plaque et Focus commun1px. Seuls placement et largeur restent
locaux. Aucun matériau, spacing ou rôle typographique nouveau dans l'hôte.

Mesure avant/après, même Alliance du Dark Vlad,1920×1080 DPR1 :
`x473/y207/w118.828125/h18`, Roboto12/700/18px, rgb245, underline : identiques.
Hover : même rectangle, transparent, padding/bord0. Tab depuis équipement
atteint l'action Panoplie ; Focus-visible solid1px rgb255. Clic, Entrée,
Espace ouvrent la panoplie943 ; snapshot du build identique après chaque
activation. Aucune action équipement déclenchée. `%`/valeur/labels/S1, C1/C2,
C3/C4/C6/C7/C8, données et géométrie Search inchangés. C8 n'est pas globalement
fermé : la source de vérité des libellés reste OUVERTE.

### Validation et reprise

- Ciblés Search/scroll/Bonus-SHA/registry59/59 ; suite194/194.
- Build/typecheck, validate, strict0, boundaries, governance et diff PASS.
  Legacy691→691, dynamic14 ; aucune baseline/fingerprint/allowlist modifiée.
- QA isolée, capture inspectée. Pas de nouvelle exception
  JavaScript ; erreurs404 du pont d'assets préexistantes, hors périmètre.
- Seuls les deux scrolls Bonus utilisent `viewportTabbable=false` ; Search
  garde son viewport tabbable0 et son edge-fade32, focus/pagination inchangés.
  Recertification cartes Bonus décrite dans son audit, COVERED conservé.
- Vite5175 a été redémarré seul : l'ancien module UI optimisé restait en cache.
  Tauri33192 et WebView2 laissés ouverts, garde-fou DEV Sync/updater conservé.
  Preuve optique réalisée en Chrome isolé, pas une nouvelle certification
  WebView2. Aucun accès aux données utilisateur pour la QA navigateur.
- Sous-agents : aucun, travail séquentiel UI checkpoint → repin → consumers ;
  aucun gain indépendant identifié.

**C5 fermé techniquement ; Search reste NON COVERED.** NEXT : validation
humaine Panoplie inline-action et navigation/focus Bonus dans Tauri, sans
réouvrir les autres C ni effacer leurs validations perceptuelles en attente.

## P — C6 : projection métier bornée des descriptions (9 septembre 2026)

**C6 FERMÉ sur le corpus actuel. Search reste NON COVERED.** Les autres C ne
changent pas. En particulier, l'action inline C5 est acquise mais la décision
humaine ultérieure à O laisse sa géométrie de focus ouverte ; aucun correctif
de focus rejeté n'est réintroduit ici. C8 et les labels globaux restent hors scope.

### Inventaire reproductible et provenance

Catalogue actif lu sans écriture :
`%LOCALAPPDATA%/DofusCompanionData/catalog/catalog.json`,
schema2, **21 748 items**, SHA256
`2BC456E55B8FA70541F1C1E3A5A478BF59C6BFD39B2D9563A985B3A224F72569`.
Parcours des champs d'items, puis contrôle `special_effects[].spell_id`,
description exacte et `possible_effects[effectId=1175].diceNum` :

| Item | Sort lié | Occurrences | Autres items partageant ce sort/texte |
| --- | --- | --- | --- |
| Dofusteuse958 | 7331, Bénédiction des Dofus | quatre sprites dans un champ | aucun |
| Dofus Tacheté7112 | 18888, Harmonie de Pandala | deux références item dans un champ | aucun |

Ces descriptions n'ont pas de `specialEffectId` ni d'`effectId` propre : leur
identité est `spell_id`. L'effet1175 déclenche le sort, il ne désigne pas son
texte. Les 18 `itemHover` de ressources dans `important_notice` n'ont toujours
aucun consumer BuildPlanner et ne sont pas transformés par C6.

Sources exactes (les sauts de ligne sont conservés dans la projection) :

```text
Bénédiction des Dofus :
• Augmente une caractéristique élémentaire du porteur par tour de jeu :
 • <sprite name="eau"> 400 Chance > <sprite name="terre"> 400 Force > <sprite name="air"> 400 Agilité > <sprite name="feu"> 400 Intelligence

Harmonie de Pandala :
• Lorsque le porteur occasionne des dommages durant son tour de jeu, lui et ses alliés porteurs du {{item,23408::Dorigami}} gagnent 20 de Dommages pendant 1 tour (cumulable 1 fois).
• S'il n'en occasionne pas, lui et ses alliés porteurs du {{item,23237::Domakuro}} gagnent 100% de son niveau en bouclier pendant 1 tour.
```

Preuves locales relues : dictionnaires `STAT_ICON_FILES` dans App.vue,
filtres élémentaires et `BUFF_ICON_BY_LABEL` dans SpellSimulator.vue :
eau/Eau/Chance, terre/Terre/Force, air/Air/Agilité, feu/Feu/Intelligence.
Le catalogue de sorts embarqué répète ce texte ;7331 déclenche les grades
2/3/4/5 aux délais0/1/2/3, avec respectivement les effets123/118/119/126 et
valeur400. Il s'agit d'éléments, pas d'états inconnus à deviner.

### Projection et consommateurs

`src/domain/itemDescription.ts` possède une fonction pure
`projectItemDescription(description, items) → { text, issues }`.
Une seule passe bornée remplace :

- `{{item,id}}` et `{{item,id::ancien libellé}}` par le nom du catalogue dont
  l'ID concorde. Noms non hardcodés ; l'ancien libellé n'est pas autoritaire.
- Les seuls sprites démontrés eau/terre/air/feu par Eau/Terre/Air/Feu.

Un item absent/incohérent affiche `Objet introuvable (ID …)` et produit une
issue. Un sprite inconnu ou avec attributs non démontrés reste byte-identique
dans le texte et produit une issue. Aucun stripping, HTML, nom d'item reparsé,
écriture catalogue ni traitement des stats. Le résultat complet Dofusteuse :

```text
Bénédiction des Dofus :
• Augmente une caractéristique élémentaire du porteur par tour de jeu :
 • Eau 400 Chance > Terre 400 Force > Air 400 Agilité > Feu 400 Intelligence
```

Tacheté conserve exactement ses deux phrases et leurs nombres, avec
`23408 → Dorigami`, `23237 → Domakuro` issus du catalogue.

`App.itemSpecialEffects` projette après construction de la liste : Search
(globale/slot), panneau équipé, hover, conservation/remplacement de panoplie et
choix de remplacement d'équipement. Le formatter de stats est inchangé.
`SpellSimulator.cleanSpellDescription` réutilise la projection pour le texte
affiché (infobulle/détail), puis garde son traitement historique des références
de sorts/couleurs. Les analyses métier et `referencedEquipmentIds` conservent
les descriptions source : aucune perte de dépendance Dorigami/Domakuro.

### Validation

- Tests C6 : descriptions complètes, corpus de sorts témoin, plusieurs IDs,
  nom actualisé, ID inconnu/incohérent, quatre sprites et inconnus,
  absence de parsing HTML/récursif, câblage des six vues et du simulateur.
- QA `http://127.0.0.1:5175/`, Chrome isolé `bp-c6`,1920×1080,
  `window.__TAURI_INTERNALS__` absent. Recherche → Dofusteuse/Tacheté → cartes
  réelles ; équipement puis hover des deux dans ce profil jetable : texte
  complet et zéro token cible brut. Aucun autre item partageant l'effet à tester.
- Pas d'overlay d'erreur Vite ;404 du pont stat-icons préexistants, hors C6.
  Le runtime Tauri antérieur n'était plus ouvert : aucune preuve WebView2
  revendiquée. Vite5175 laissé actif avec garde-fou DEV Sync/updater.
- Ciblés C6/Search20/20 (C6 seul9/9) ; suite complète203/203.
  Build/typecheck PASS après compatibilité avec la cible JS existante.
  Strict0, legacy691 et dynamic14 inchangés ; frontières publiques,
  governance et diff PASS. Hash catalogue final = initial, roadmap également.
- Sous-agent Luna/high READ-ONLY : inventaire indépendant des sprites/sorts,
  utile pour confirmer les mappings et l'absence d'autre item ; preuves relues
  par le main. Aucun autre sous-agent, aucune écriture déléguée.
- Roadmap byte-identical ; DOCUMENTATION_DRIFT_PENDING conservé.

## Q — C7 : prototype pleine largeur et anatomie B — 9 septembre 2026

### Autorité et périmètre

- Prototype local NON COVERED, sans staging/commit/push. Fondations panel14 et
  content8 inchangées ; candidat15/7 abandonné, jamais appliqué aux sources.
- UI consommée78e7c4af0a29b037d78296237cccc31d57e45afa inchangée.
- Aucun changement Bonus Pano, Conditions, C5, C6, C8, matériau ou renderer.
  C5/focus et C8/labels globaux demeurent ouverts indépendamment de C7.
- Pas de sous-agent pour cette passe : host/header/anatomie et QA constituent
  une seule branche couplée ; aucun bénéfice de délégation indépendant identifié.

### Structure réelle

- Les deux modes Recherche, global/slot, deviennent des enfants du workspace.
  Le host occupe grid-column1/-1 et grid-row1 ; les trois panneaux sous-jacents
  sont placés explicitement sur cette même row uniquement lorsque Search est
  ouverte, avec inert. Aucun nouveau plan Liquid ou z-index ajouté.
- La même barre est déplacée par Teleport dans le header : instance et handlers
  conservés, focus rétabli après déplacement. Header en400/minmax(0,1fr)/400,
  gaps panel14 ; les zones latérales sont vides, sans nouveau contrôle.
- Les filtres existants ouverts participent au flux du header et réduisent le
  viewport, sans recouvrir les cartes. La fermeture remet la barre à sa place.
- Anatomie B : image48 et pile niveau/type à droite, puis titre pleine largeur
  en14/800/1.5 et bouton inline-action Panoplie. Sections et S1 inchangés.

### Mesures navigateur réel isolé, viewport1920×1080, DPR1

| Élément | Avant x/y/w/h | Après x/y/w/h |
| --- | --- | --- |
| Host Search | 443/83/1034/968 | 14/14/1892/1052 |
| Barre visible | 443/29/1034/40 | 443/29/1034/40, désormais interne |
| Viewport cartes | 458/98/1004/938 | 29/83/1862/968 |

- Inset extérieur14 ; réserve Liquid1 + inset14 ; viewport termine à1051.
  Header54px, fond extérieur du host à1066. Pas de footer dans Search ouverte.
- Fermeture réelle : gauche14/14/400/1052 ; centre428/14/1064/1052 ;
  droite1506/14/400/1052 ; stage429/173/1062/892 ; footer820/1017/280/34.
  Rectangles identiques à la baseline fermée. Fixture ouverture/fermeture
  également verte à1600×900, sans prétendre certifier une densité responsive.

| Colonnes | Carte | Gaps | Largeur utilisée | Reliquat | Hauteur moyenne des72 cartes étirées par row | Titres wrappés/72 |
| --- | --- | --- | --- | --- | --- | --- |
| 8 | 225 | 8 | 1856 | 6 | 564,1111 | 0 |
| 9 | 199 | 8 | 1855 | 7 | 569,25 | 4 |
| 10 | 179 | 8 | 1862 | 0 | 578,6944 | 15 |

- Les moyennes ci-dessus peuvent être fractionnaires, pas les pistes des cartes.
  Titres maximum1/2/2 lignes ; hauteurs moyennes intrinsèques du contenu
  respectivement451/453,9167/462,125. Aucun overflow horizontal observé.
- Arêtes de toutes les colonnes de chaque row : gauche=29+k×(carte+8),
  droite=gauche+carte, k=0..N-1. Toutes entières. Dernières arêtes droites
  1885/1884/1891, viewport droit1891. Aucun reliquat absorbé par les rims/gaps.
- La fonction locale `deriveSearchGridPrototype` rapporte explicitement largeur
  utilisée et reliquat ; `data-grid-remainder` l'expose sur la grille. L'arrondi
  inférieur ne constitue PAS une résolution pour les variantes8/9 ni pour toutes
  les largeurs de fenêtre. Seul10 est exact au viewport1920 mesuré.
- Hauteurs des témoins isolés8/9/10 : Chant du Nécromant617/617/635 ;
  Bouclier du Stalak353/353/353 ; Crocobur839/893/929 ; Baguette des Limbes
  575/593/632 (titre passe à2 lignes en10) ; Dofus Pourpre261/279/279 ;
  Heaume des Gardiens du Sanctuaire436/436/436 (titre2 lignes partout).
  Image48 maintenue, titre21px/ligne, largeur de titre195/169/149.
- Lisibilité :8 offre le moins de wrap et la moindre hauteur des armes riches,
  mais son reliquat reste ouvert.10 est le témoin arithmétique sans reliquat,
  affiché par défaut pour cette passe seulement. Aucune décision finale.

### QA et limites

- Ouverture par focus réel de l'input, focus retrouvé dans le header, trois
  panneaux inert ; tentative de focus sur un bouton masqué refusée.
- Scroll : top masque bas32, middle deux bandes32, bottom masque haut32
  (Crocobur, filtres ouverts) ; query courte sans overflow masque none ;
  pagination réelle72→144. Pas d'overlay d'erreur Vite ni de titre débordant.
- Filtres ouverts : header bas293,5 et viewport y307,5/h743,5 ; intervalle14,
  aucun recouvrement. La demi-hauteur provient du panneau de filtres existant
  (216,5px), pas d'une piste horizontale de carte fractionnaire ; pas de retouche
  typographique des filtres hors scope.
- Tauri lancé avec Vite5175 existant protégé contre Sync/updater. Fenêtre et
  WebView2 actifs, vraie capture inspectée : host pleine largeur, barre interne,
  10 colonnes et nouvelle anatomie visibles. Scroll bas/haut effectué dans Tauri,
  fade haut/bas observé ; application laissée ouverte en haut de Recherche.
  La capture Tauri large n'est pas substituée à la métrologie1920 du navigateur.
- Ciblés Search/scroll/host18/18 ; suite203/203 ; build/typecheck PASS ;
  strict0, legacy691/dynamic14 inchangés ; boundaries/governance/diff PASS.
- Aucun item équipé pendant les manipulations Tauri. Catalogue et roadmap
  hash-identical ; aucune écriture DS ; données métier et bibliothèque préservées.
- NEXT : validation humaine anatomie/densité C7, sans promotion automatique.

## R — C7 dix colonnes, remplacement visuel complet et fermeture canonique — 9 septembre 2026

> HISTORIQUE : le masquage des panneaux et la réserve de clôture C7 ci-dessous
> sont rejetés/supplantés par la décision et les preuves de la section S.

Cette section supplante le choix encore ouvert de la section Q. Décisions humaines
acquises : emprise sur toute la zone de travail, barre dans le header interne,
anatomie image48 + métadonnées puis titre/Panoplie pleine largeur, dix colonnes,
gap8 et fondations14/8. Candidat15/7 abandonné. Search reste **NON COVERED**.

### Contrat horizontal et portée

`repeat(10, minmax(0, 1fr))` remplace le mécanisme de mesure/quantification JS.
Suppression de `searchGridPrototype.ts`, son import, ResizeObserver et attributs
de reliquat ; aucune distribution compensatoire ±1px. Hors largeurs de référence,
le comportement reste best-effort, sans prétention de certification responsive.

Mesures de la vraie application Vite, Edge headless isolé, DPR1, filtres fermés :

| Fenêtre | Host x/y/w/h | Viewport x/y/w/h | Carte | Gap | Première/dernière arête | Reliquat |
| --- | --- | --- | --- | --- | --- | --- |
| 1920×1080 | 14/14/1892/1052 | 29/83/1862/968 | 179 | 8 | 29 / 1891 | 0 |
| 2560×1440 | 14/14/2532/1412 | 29/83/2502/1328 | 243 | 8 | 29 / 2531 | 0 |
| 3840×2160 | 14/14/3812/2132 | 29/83/3782/2048 | 371 | 8 | 29 / 3811 | 0 |

Pour chaque référence : dix colonnes, toutes les cartes de même largeur,
coordonnées/dimensions des72 cartes mesurées entières, overflow horizontal0.
Formule : `(W - 4×14 - 2 - 9×8) / 10`. Hauteur intrinsèque par rangée conservée.
Le header garde les deux réserves latérales400 et la barre centrale ; aucune
machinerie de densité nouvelle. La barre mesure1034/1674/2954px à y29, h40.

**Limite existante explicitement NON fermée :** filtres ouverts, leur panneau
mesure216,5px aux trois références. Le header devient278,5px, bas293,5 ; viewport
y307,5 et hauteurs743,5/1103,5/1823,5. Les largeurs/arêtes horizontales restent
exactes, mais la précondition « aucune coordonnée matérielle fractionnaire »
n'est pas satisfaite dans cet état. Déjà observé en Q : pas une régression de
la grille, pas un motif pour cacher la fraction. Aucun correctif de filtres,
typo ou arrondi ajouté. **C7 horizontal vérifié ; C7 global pas entièrement fermé.**

### Surfaces arrière / renderer

- Avant : inert empêchait les interactions, pas le dessin des lumières dans le
  canvas global. L'adaptateur collecte les marqueurs d'émission sans condition
  inert/visibility ; voir `BuildPlannerLiquidAdapter.measureScene`.
- Maintenant : les trois enfants directs `.build-left-panel`, `.build-panel`,
  `.build-right-panel` du workspace search-active passent en `display:none`.
  Ils restent montés, avec inert. Rectangles nuls : les filtres existants du
  renderer excluent leurs émetteurs/occluders. Les entrées structurelles peuvent
  rester listées mais de surface nulle : aucune surface remplacée ne peint.
- `measureSetBonusCards` ignore la scène masquée ; ses hauteurs nulles ne peuvent
  pas écraser les mesures LPT. À fermeture, ResizeObserver mesure le layout réel.
  Aucun algorithme de packing, matériau, filtre grayscale ou scroll Bonus modifié.
- Preuve runtime indépendante : build témoin Daïgoro/Malveilleurs/Baleine/Aurore
  Pourpre. Scène normale20 émetteurs. Search ouverte avec ancien affichage rétabli
  seulement dans le DOM QA :22 dont20 provenant des panneaux remplacés. Nouveau
  rendu :2 propres à Search, **0 provenant des panneaux remplacés**, 0 surface
  structurelle d'aire positive. Aucune modification de l'adaptateur/package.
- Exactement un voile visible `.dc-liquid-overlay-depth-veil`, blur10px.
  Pas de scrim, voile additionnel ou recette locale. Capture headless inspectée :
  contenu net et aucune lueur provenant des Bonus masqués. La scène réellement
  restante demeure sous le voile/canvas ; pas d'inversion des plans.

### X / restauration / interactions

Deux branches global/slot consomment `DcAction variant="icon"` : bouton natif,
icône Material close, aria-label « Fermer la recherche », tooltip partagé Fermer.
Même contrat que l'action canonique de fermeture utilisée via l'adaptateur des
compositions existantes. Taille34×34, rayon/pigment/focus/pressed du package,
aucune métrique physique Search. CSS local limité au placement column3/row1/end.

- Rectangles X :1857/29/34/34,2497/29/34/34,3777/29/34/34 ; bord droit sur l'inset
  droit du viewport. Aucun chevauchement avec la barre centrale.
- `closeSearch` délègue à `closeSlotPicker`, puis ferme le panneau des filtres ;
  aucune mutation du build. Clic global/slot, Entrée et Espace natifs et réouverture
  vérifiés. Focus-visible : bord canonique rgb255/255/255 ; pressed : fond canonique
  rgb50/50/50 en dark, sans nouvelle règle locale.
- Aux trois références, comparaison exacte des rectangles gauche/centre/droite,
  character-stage et footer avant/après ; même build sérialisé, mêmes IDs/hauteurs
  et distribution des Bonus. Scroll gauche15px à1920 conservé, droite0 ; aux plus
  grandes hauteurs les deux contenus tenaient sans scroll.

### Anatomie / QA / limites

`SearchRichItemCard.vue` n'est pas modifié dans cette passe : image48,
niveau/type, titre complet14/800/1.5, Panoplie, sections et C8 S1 conservés.
Témoins réels à179px (hauteurs de carte / titre) : Crocobur929/21,
Chant du Nécromant635/21, Bouclier du Stalak353/21, La Baguette des Limbes632/42,
Dofus Pourpre279/21, Heaume des Gardiens du Sanctuaire436/42. Aucun overflow
horizontal. Les homonymes Crocobur existent : witness premier résultat20353.

Scroll réel : fade bas32 au top, haut+bas32 au milieu, haut32 en bas d'un
résultat fini ; filter none. Pagination72→144 vérifiée. Filtres participent au flux
et restent à14px du viewport, sans overlay sur les cartes.

Pas de pageerror ni d'erreur JS/overlay Vite. Les requêtes d'icônes historiques
du catalogue DEV produisent encore des404 (pv.png, sagesse.png, terre.png,
feu.png, eau.png, air.png notamment) ; elles ne sont pas corrigées ni déclarées
une régression C7. Aucun téléchargement/réparation des données.

Tauri PID39296 et Vite5175 restent actifs. **Aucune prise de contrôle du PC** à
la demande utilisateur : pas de clic/saisie/capture dans Tauri, pas de changement
de fenêtre. Tests exclusivement Edge headless en profil éphémère séparé ; build
témoin monté en mémoire, jamais importé dans la bibliothèque utilisateur.

### Validations et ownership

- Ciblés Search/host/grille19 tests couverts par la suite ; suite **204/204**.
- Build/typecheck PASS (warnings chunks/imports Tauri préexistants).
- ui:validate et strict :0 erreur, legacy691/dynamic14 inchangés.
- Boundaries, governance, diff PASS ; aucune baseline/fingerprint/allowlist modifiée.
- Délégation V2 : Terra/high read-only `search_background_rendering`, sans récursion ;
  analyse du canvas/masquage et risque de mesure LPT, preuves relues par le main.
- Skills QA frontend et Playwright : tests headless, contrôle des erreurs et
  capture inspectée, sans interagir avec le bureau utilisateur.
- Fichiers de cette passe : App.vue, style.css, tests Search/host, présent audit,
  PROJECT_STATE et FRONTEND_IMPLEMENTATION_STATUS ; suppression du helper local
  non commité devenu inutile. Les autres modifications préexistantes sont préservées.
- Roadmap SHA256 inchangé :
  `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
  DofusCompanionUI inchangé, aucun staging/commit/push.

NEXT historique de R supplanté par S ci-dessous. C5/focus différé et C8/source
globale des labels ouverts. Search reste NON COVERED, audit exhaustif final
toujours requis. DOCUMENTATION_DRIFT_PENDING OUI.

## S — Liquid normal restauré, C7 fermé, garde d'accessibilité Conditions — 9 septembre 2026

### Décision et périmètre

C7 est **FERMÉ sur la géométrie grille Search**, décision humaine acquise.
Search reste **NON COVERED**. Les filtres historiques NON COVERED et leur
hauteur216,5px sont un chantier séparé ; ils ne bloquent plus C7. Aucun changement
de filtre, C1/C2/C6/C8a, C5 différé, C8b ouvert ou anatomie des cartes.
Références de ce seul périmètre Search :1920/2560/3840 ; intermédiaires best-effort,
sans adaptation des fondations14/8 ou généralisation au reste de l'application.

### Retour Liquid

Annulation précise de la section R : suppression du `display:none` sur les trois
panneaux `.build-workspace.search-active > .build-left-panel/.build-panel/.build-right-panel`
et du retour anticipé `if (searchOpen.value) return` de `measureSetBonusCards`.
Les panneaux restent montés **et peints**, toujours `inert` pendant Search.
Aucun renderer, voile supplémentaire, scrim, matière locale ou suppression de
glow n'est ajouté. La scène réelle mesure22 émetteurs en Search ouverte sur le
témoin à neuf équipements ; les panneaux arrière mesurent400/1064/400px à1920.
Un voile canonique `backdrop-filter:blur(10px)` ; foreground `filter:none`.
Capture headless inspectée : scène floutée visible notamment entre les cartes,
rim et texte Search nets ; glow coloré présent, volontairement non neutralisé.
Ce constat technique/optique navigateur ne remplace pas la validation Tauri.

| Référence | Host x/y/w/h | Viewport x/y/w/h | Cartes | Gaps | Reliquat horizontal |
| --- | --- | --- | --- | --- | --- |
| 1920×1080 | 14/14/1892/1052 | 29/83/1862/968 | 10×179 | 9×8 | 0 |
| 2560×1440 | 14/14/2532/1412 | 29/83/2502/1328 | 10×243 | 9×8 | 0 |
| 3840×2160 | 14/14/3812/2132 | 29/83/3782/2048 | 10×371 | 9×8 | 0 |

Rectangles fermés left/center/right/stage/footer et état métier exacts après
fermeture aux trois références. Global/slot fonctionnels ; pagination72→144.
X34, header interne, dix pistes et gap8 inchangés. Test de régression
`liquid-host-layering.test.ts` exige maintenant panneaux inert de dimensions
positives et non masqués ; mesure Bonus normale, sans suspension Search.

### Contrat edge-fade : généralisation ARRÊTÉE, aucun changement UI

UI consommée et HEAD : `78e7c4af0a29b037d78296237cccc31d57e45afa`.
Sources relues : UI `src/primitives/DcScrollArea.vue`, `scrollAreaContract.ts`,
`src/materials/scroll.css`, `src/templates/DcOverlayDialog.vue` et tests Scroll ;
BuildPlanner `src/App.vue` (Conditions et les deux piles).

Le défaut actuel `viewportTabbable=true` conserve `role=region`/nom accessible,
Tab stop et Arrow/Page/Home/End. `ownsDcScrollKeyboard` accepte exclusivement
`event.target===viewport` ; les tests UI excluent les boutons/descendants.
L'opt-out ne crée aucun proxy clavier. Le ring parent est déclenché uniquement
par le viewport lui-même keyboard focus-visible, pas par un descendant.
Le reveal descendant est existant ; rail, wheel/touch et masque32 restent intacts.

La décision cible « aucun grand ring edge-fade, Tab direct aux descendants »
n'est **pas implémentée** : aucun contournement CSS local ni repin UI non poussé.
Search a toujours tabindex0 et montre encore le contour1px si le viewport est
focusé au clavier. Bonus possède déjà tabindex-1 : Tab/Maj+Tab entre cartes,
reveal gauche/droite vérifiés à1920×600 (overflow495/459px), aucun ring parent
sur focus carte. Son viewport programmatique reste soumis au contrat actuel :
ne pas prétendre qu'un ring y est devenu impossible. Bonus reste COVERED dans
son périmètre actuel, non recertifié sous une règle UI inexistante.

### Conditions : preuve du blocage passif

Neuf vraies cartes, témoin catalogue monté en mémoire d'un navigateur isolé,
niveau1 pour rendre visibles les conditions de niveau. Aucun import utilisateur.

| Fenêtre | Viewport clientHeight | scrollHeight | Overflow |
| --- | --- | --- | --- |
| 1920×1080 | 454 | 454 | 0 |
| 1280×720 | 454 | 454 | 0 |
| 1024×600 | 520 | 762 | 242 |
| 800×480 | 400 | 762 | 362 |
| 640×400 | 320 | 1378 | 1058 |

Les neuf cartes restent dans le DOM ; aucun descendant interactif dans la liste.
Aux trois tailles débordantes, End atteint exactement le bas, Home le haut ;
masque32 actif. Dernière carte entièrement visible en bas à640×400, capture
inspectée ; fermeture toujours disponible et fonctionnelle. Le contour parent
blanc1px est présent lorsque le viewport porte le focus clavier actuel.

Simulation **DOM éphémère seulement**, sans modification du composant : tabindex-1,
focus sur l'unique bouton Fermer (frère de la liste). ArrowDown/PageDown/End/
Home/ArrowUp/PageUp laissent tous scrollTop0 ; Tab sort du dialogue vers BODY.
Il n'existe ni focus scope ni route clavier dans DcOverlayDialog ; le handler
global BuildPlanner ne gère que l'Escape des menus contextuels. Conditions est
inchangée et conserve son accès existant, pas une certification sans ring.

**Solution canonique existante : NON.** Inventer une délégation des touches depuis
le dialogue/bouton de fermeture vers la liste serait un nouveau contrat de
navigation/focus, même sans nouvelle couleur ou métrique. Un focus viewport
invisible sacrifierait son repère ; une nouvelle action serait hors autorisation.
Conformément au §7, STOP généralisation, pas d'API silencieuse ni de perte clavier.
Décision requise : définir le mécanisme générique d'accès au contenu passif avant
de rendre automatique l'absence de Tab stop/ring edge-fade. Rail inchangé.

### Validations, preuves et reprise

- Ciblés Search/host/Bonus/Conditions/scroll/certification :66/66.
- Suite complète204/204 ; build/typecheck PASS (warnings chunks/imports Tauri préexistants).
- Validate/strict :0 erreur, legacy691/dynamic14 inchangés ; boundaries/governance/diff PASS.
- Aucun changement de baseline/fingerprint/allowlist ou package UI ; pas de suite UI
  relancée puisque la généralisation est arrêtée et son working tree reste propre.
- QA navigateur éphémère headless uniquement : aucune prise de contrôle du PC,
  aucun lancement Sync, ni écriture bibliothèque/catalogue utilisateur. Pas de pageerror.
  Les404 d'icônes historiques observés auparavant restent hors de cette passe.
- Tauri PID39296 laissé actif, Vite5175 HTTP200. Pas de certification optique
  WebView2 affirmée ; rendu Liquid à regarder humainement dans l'app.
- Délégation V2 : Terra/high `passive_scroll_contract`, read-only sans récursion,
  audit indépendant de l'accès clavier passif ; preuves critiques relues et
  confrontées aux mesures par le main. Résultat utile : absence de proxy existant.
- Skills frontend-testing-debugging et Playwright utilisés pour QA isolée,
  assertions, contrôle d'erreurs et inspection des captures, sans bureau utilisateur.
- Fichiers de cette passe : App.vue, style.css, liquid-host-layering.test.ts,
  PROJECT_STATE.md, FRONTEND_IMPLEMENTATION_STATUS.md et présent audit. Tout autre
  dirty préexistant conservé. Aucun staging/commit/push.
- Roadmap inchangée : `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
  DOCUMENTATION_DRIFT_PENDING OUI.

NEXT : validation humaine du Liquid restauré puis décision sur l'accès clavier
passif. Aucun checkpoint UI edge-fade prêt ; une future évolution validée devra
être checkpointée séparément avant repin BuildPlanner. Ne pas ouvrir C8b/C5/catalogue.

## T — Décision edge-fade sans arrêt Tab / ring — 9 septembre 2026

Décision humaine postérieure à S : tous les edge-fade imposent tabindex-1 et
aucun ring de zone, même en focus programmatique. Rail inchangé. La limitation
clavier passive Conditions est connue et acceptée, sans route de remplacement
à concevoir dans cette passe ; sa preuve reste en S. Liste courte des exceptions
dans PROJECT_STATE, sans nouveau cahier ni autre exception.

Le package UI implémente cette évolution localement ; BuildPlanner ne la consomme
**pas encore** : package.json, lock et installation restent sur78e7c4af.
Aucun changement de node_modules, workspace, App.vue, CSS, scroll ou renderer.
Search Liquid normal, scène peinte/inert, blur10, glow non neutralisé et C7 FERMÉ
restent intacts. Filtres, C5 différé et C8b restent hors périmètre.

Inventaire source : Search globale et par slot (deux déclarations alternatives),
Bonus gauche/droite, Conditions ; aucun autre edge-fade actif dans src.
Après checkpoint UI poussé seulement : repin, retrait des deux
`viewport-tabbable=false` Bonus devenus inutiles, adaptation des marqueurs
`coveredContracts.ts`/tests associés puis smokes Search/Bonus/Conditions.
Ne pas résoudre l'exception Conditions dans cette migration sans mandat distinct.

Cette passe ne certifie aucun consumer avec une UI non poussée. Aucun staging,
commit ou push ; roadmap inchangée, DOCUMENTATION_DRIFT_PENDING OUI.

## U — Repin edge-fade canonique et QA consommateurs — 9 septembre 2026

Cette section supplante le statut « migration non appliquée » de T ; elle ne
réécrit pas les preuves historiques S/T ni l'exception clavier Conditions.

### Résolution et portée

Ancien UI `78e7c4af0a29b037d78296237cccc31d57e45afa` → nouveau
`a15419b88cbf13ad20799514756ecdcae171be31`, vérifié poussé sur origin/master UI.
Package.json, package-lock.json, `node_modules/.package-lock.json` et `npm ls`
concordent. Installation npm normale, sans édition de node_modules ni pont source.
Vite servait encore l'ancien bundle optimisé : redémarrage de Vite seul sur5175,
garde `VITE_BONUS_PANO_SURFACE_COMPARISON=1` conservé, Tauri existant non fermé.
Après rechargement, le vrai composant installé produit tabindex-1 et aucun ring.

App.vue : seules les deux props Bonus `viewport-tabbable=false` sont retirées.
Marqueurs COVERED correspondants et assertions de repin/opt-outs adaptés ;
le test de focus conserve le ring rail et exige son absence edge-fade, y compris
avec focus programmatique. Aucun style applicatif de compensation ajouté.
Ni SearchRichItemCard, filtres, styles, projection C6, labels C8b, catalogue,
renderer, C5, ni code UI modifiés par cette migration.

### Search globale / slot — frontend réel isolé

Edge headless, DPR1, Roboto chargé, données catalogue lues sans Sync. Build témoin
créé uniquement en mémoire d'un contexte éphémère, sans bibliothèque utilisateur.
Pas de contrôle bureau ni de profil WebView2 manipulé.

| Fenêtre | Host x/y/w/h | Viewport x/y/w/h | Carte | Gap | Pistes |
| --- | --- | --- | --- | --- | --- |
| 1920×1080 | 14/14/1892/1052 | 29/83/1862/968 | 179 | 8 | 10 |
| 2560×1440 | 14/14/2532/1412 | 29/83/2502/1328 | 243 | 8 | 10 |
| 3840×2160 | 14/14/3812/2132 | 29/83/3782/2048 | 371 | 8 | 10 |

Largeurs égales, aucun overflow horizontal ; géométrie fermée et build avant/après
fermeture strictement identiques. **C7 FERMÉ**, filtres toujours chantier séparé.
Les panneaux arrière restent peints (`display:grid`), inert, dimensions positives ;
22 émetteurs, un seul voile `backdrop-filter:blur(10px)`, host `filter:none`.
Aucun masquage/scrim ni neutralisation du glow. Contrôles numériques du Liquid,
pas une nouvelle certification optique du backend WebView2.

Global et slot : tabindex-1 natif au package, aucun contour parent. Parcours Tab
réel depuis X : bouton thème → champ Recherche → filtre → premier bouton équiper.
L'hypothèse de test « X → carte directement » était erronée : ces contrôles de
header précèdent réellement les cartes ; aucun ordre produit n'a été changé.
Pagination72→144, reveal d'un bouton équiper hors champ (scrollTop8045), molette,
fermeture X et réouverture passent. Aucun arrêt sur le viewport ; focus descendant
conservé. Search reste **NON COVERED**.

### Bonus et Conditions

Bonus : contrat partagé sans opt-outs, deux scrolls indépendants, Tab/Maj+Tab,
reveal, molette, aucun ring de zone même avec focus viewport programmatique.
À1920×600 : overflow495/459, reveal jusqu'aux deux extrémités ;40/32/202,
inset14/fade32 inchangés. **COMPOSITION COVERED conservée**, aucun changement DA/LPT.

Conditions : neuf cartes passives, zéro descendant interactif. Viewport tabindex-1
et aucun ring de zone aux cinq tailles de S : overflow0/0/242/362/1058,
dimensions identiques. Molette fonctionne, fin atteignable programmatiquement,
dernier contenu lisible à640×400, fermeture fonctionnelle. Depuis le bouton Fermer,
Arrow/Page/Home/End ne font toujours pas défiler la liste ; Tab quitte le dialogue.
**Exception clavier passive connue = Conditions uniquement.** Aucun proxy clavier,
contrôle supplémentaire ni résolution accessibilité introduit. Conditions reste
**COMPOSITION COVERED selon la décision produit**, avec cette limitation explicite.

### Validation et reprise

- Ciblés Search/global-slot, scroll, Bonus, Conditions, Liquid host et certification :79/79.
- Suite204/204, build/typecheck PASS ; avertissements préexistants chunks/imports
  Tauri, sans erreur de compilation.
- Validate/strict :0 erreur, legacy691/dynamic14 inchangés ; boundaries/governance/diff PASS.
- QA : aucune pageerror ou overlay Vite. Captures Search et Conditions inspectées.
- Installation :1 package changé ; npm signale les6 vulnérabilités déjà connues,
  aucune correction de dépendance hors UI. L'installation initiale a signalé
  Node21 vs engines24 ; build/typecheck et tests sont exécutés sous Node24.19.0.
- Skills frontend-testing-debugging et Playwright : Browser plugin non disponible,
  QA headless isolée. Aucun sous-agent, intégration séquentielle bornée.
- Aucun changement UI, source catalogue ou données métier ; aucune baseline,
  fingerprint ou allowlist modifiée. Roadmap byte-identical :
  `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
  DOCUMENTATION_DRIFT_PENDING OUI. Aucun staging/commit/push.

NEXT : contrôle humain Search/Bonus/Conditions dans Tauri laissé ouvert. L'état
affiché de la fenêtre native n'est pas piloté/certifié par l'automatisation isolée.
C5 géométrie focus différée ; C6 fermé ; C7 fermé ; C8b source globale des libellés
ouverte ; filtres Search séparés. Aucun de ces chantiers n'est commencé ici.

## V — FM : opt-out Tab ; C8b : inventaire des libellés — 9 septembre 2026

### Portée et preuves

UI réellement consommée : `a15419b88cbf13ad20799514756ecdcae171be31`.
Décision humaine appliquée uniquement au rail FM : `viewportTabbable=false`.
Aucune migration de libellé, aucun formatter modifié, aucune modification UI.
Search reste NON COVERED ; C8a validé ponctuellement, C8b OUVERT.
Cette section supplante le NEXT de U pour le registre et ajoute FM à l'exception
clavier connue ; les preuves de migration de U restent historiques.

Sources relues : AGENTS/startup, PROJECT_STATE, roadmap protégée, modèle agents V2,
Design System/registre/catalogue/playbook/statut UI et statut frontend BuildPlanner.
Luna/high, lecture indépendante des owners/consumers, sans récursion ni écriture ;
utile pour les sources combat/Conditions/bibliothèque. Le main a vérifié les
fonctions critiques et corrigé une erreur du rapport auxiliaire : **Search S1
affiche bien le label compact fourni par forgemagieCharacteristicLabel**, pas
simplement un label utilisé pour classifier S1. Preuve : searchStatSemantics
et projections du frontend réel. Ni couleurs, ni spacing, ni vocabulaire changés.

### FM : preuve avant/après

`src/App.vue:6222` consomme l'API stable, sans CSS de focus applicatif.
Marqueur de consommation COVERED adapté, pas une baseline/fingerprint.
`tests/scroll-area-contract.test.ts` protège le scope FM seul et compare le
rendu SSR du **vrai composant installé** true/false : seule la valeur tabindex diffère.
Le garde-fou Bonus est borné aux edge-fade au lieu d'interdire à tort tout
opt-out rail dans App.vue.

QA frontend réel sur5175, Edge headless isolé, sans contrôle du bureau :
fixture 53 caractéristiques avec exos uniquement en mémoire, hydratation de
persistance suspendue avant injection ; aucun build sauvegardé ni Sync.
À1920×600 : root1522/394/368/176, viewport1530/402/352/160,
scrollHeight1008, deux colonnes et 53 textes **identiques avant/après**.
Avant : Tab depuis Prévisualisation → viewport tabindex0, outline1px.
Après : viewport-1 sauté ; outline-style none dans ce parcours.
Molette : scrollTop0→450, contenu/rail inchangés.
À1920×1080 : root368×656, viewport352×640, deux colonnes, sans overflow.
À1920×1800 : root368×1376, viewport352×1360, une colonne, sans overflow.
L'extension verticale reste intrinsèque au panneau ; aucun style ni DOM Tags modifié.
Opt-out Tab **ne signifie pas interdiction du focus programmatique** :
le contrat rail conserve son ring si son viewport est focalisé au clavier par code.
Aucun contournement de ce contrat n'est introduit.

QA isolée, capture inspectée.
Page BuildPlanner non vide, aucune pageerror ni overlay Vite. Tauri existant
laissé ouvert ; cette QA ne prétend pas être une capture native WebView2.

### LABEL_SOURCES — owners, consumers, fallback et chaînes

Les numéros ci-dessous désignent le working tree de cette passe.

| Source | Rôle / chaînes possédées | Consumers / fallback |
| --- | --- | --- |
| `src/domain/types.ts:88` Characteristic ; `src/App.vue:3411` reloadLocalData ; `src/data/storage.ts:146` | `keyword/name` provenant de `catalog/characteristics.json` (123 lignes), pas de noms contenus dans les ItemEffect numériques | Allocation, BuildStat, formatters et index ; chargement vide si absent |
| `src/domain/build.ts:420` buildStats | name brut par characteristicId | agrégats/boards ; fallback `Stat <id>`, keyword de secours ; aucune nouvelle terminologie |
| `src/App.vue:1002` characteristicAllocationRows | name brut des six caractéristiques | Allocation ; fallback keyword |
| `src/App.vue:1396` overviewTopColumns ; `:1412` overviewBottomColumns | PdV, PP, PA, PM, PO, Initiative, Critique, Invocation, Soin, Puissance, Fuite, Esq. PA/PM, Pods, Tacle, Ret. PA/PM, Niv. stuff | relevés COVERED ; valeurs parfois dérivées, pas toujours un keyword brut ; libellés imposés |
| `src/App.vue:1427` statBoardGroups ; `:1798` statBoardRow | 28 noms Do/Ré, élément, Critique/Poussée, % et Armes/Sorts/Mêlée/Dist | boards Dommages/Résistances ; écrase BuildStat.name même s'il existe, sinon ligne zéro |
| `src/App.vue:1903` effectDisplayName ; `:1894` elementLabelFromKeyword | Puissance, Dommages, Dommages Critiques/Poussée/Pièges, Puissance Pièges, Renvoi, Résistances Critiques, Résistance Poussée ; Dommages/Résistance + élément ou Armes/Sorts/Mêlée/Distance ; Arme de chasse795 | fiches équipé, hover, dialogues panoplie/conflit, Search S2/D, filtres ; fallback Characteristic.name puis Stat ID |
| `src/App.vue:2098` forgemagieCharacteristicLabel | 27 branches compactes Do/Ré/% Do/% Ré ; Dist abrégé ; aucun alias pièges | FM, exos, Search S1 ; fallback Characteristic.name |
| `src/App.vue:2130` forgemagieEffectLabel | délégation, aucune chaîne supplémentaire | édition item FM/over-under et agrégat FM ; fallback effectDisplayName si caractéristique absente |
| `src/App.vue:2339` setBonusEffectDisplayName | préfixe unité `% ` + effectDisplayName | deux piles Bonus ; pas de second dictionnaire de noms |
| `src/App.vue:2952` searchRichChoice ; `src/compositions/searchRichChoice.ts:19` searchStatSemantics | S1 reçoit réellement le compact FM, préfixe % dédupliqué ; S2/D conservent le label long | Search globale/slot via SearchRichItemCard ; inconnu → S2/D, pas de nom inventé |
| `src/App.vue:630` itemSearchStatFilters ; `:273` groupes ; `:269` spécial | label effectDisplayName ; Effets/Dommages/Résistances ; Arme de chasse795 | titres/ARIA/min-max/reset filtre ; seuls keywords présents et non masqués ; vitality/hitPoints fusionnés par identité exotique |
| `src/App.vue:1039` quickExoticBonuses ; `:4431` savedBuildTechnicalBadges | PA/PM/PO, Exo/Exos/Sans exo/Exo d'item | exos rapides, FM agrégée et badges bibliothèque ; notions de badge distinctes du nom |
| `src/App.vue:2736` CONDITION_STATUSES | CS/CI/CC/CA/CW/CV → Force/Intelligence/Chance/Agilité/Sagesse/Vitalité ; CP/CM/PO → PA/PM/PO ; PL → Niveau | Conditions COVERED, critères item/Search/dialogues ; codes non évalués restent expression brute |
| `src/App.vue:1188`, `:1335`, `:1371` tooltips | unité %, Vitalité, Chance / 10, Agilité / 10, Sagesse / 10, Force × 5 ; Base/Points/Parchemins, sections de sources | tooltips relevés/Allocation ; raw name pour caractéristiques détaillées, keyword de secours ; phrases explicatives ≠ label simple |
| `src/domain/library.ts:6` BUILD_TAG_GROUPS | notamment Soin, Do poussée (p minuscule), Critique, Retrait PA/PM, Fuite/Tacle/Pods ; éléments/orientations | Tags actifs, bibliothèque/filtres/badges ; catégories de build, pas caractéristiques numériques |
| `src/components/SpellSimulator.vue:174` BUFF_DISPLAY_ORDER ; `:293` BUFF_ICON_BY_LABEL ; `:307` BUILD_STAT_KEY_BY_BUFF_LABEL ; `:785` buildStatKeysForBuff | dictionnaires **indexés par texte** : Dommages aux sorts/armes, mêlée/distance, Résistances…, PO/Portée, Soin/Soins, Critique/Critiques | ordre/icônes/liaison buffs→stats ; nom inconnu trié en fin, icône/fallback spécifique, aucune liaison build si non mappé ; modifier un nom peut changer le calcul |
| `src/components/SpellSimulator.vue:1052` effectLabel ; `:1616` automaticModifierLine | descriptions effects.json interpolées, PO, PV max, Bouclier, Dommages Poussée, Dommages reçus, Soin sur l'attaquant ; normalise singular/pluriel, subis→reçus | cartes/bibliothèque de buffs/sources build ; filtre regex de mécanismes admissibles, inconnu non promu en buff |
| `src/data/spellBuffCatalog.ts:6` SPELL_BUFF_CATALOG ; `src/domain/spells.ts:76` | registry curaté de descriptions/labels, destinataire, condition, valeur et durée | modifiers manuels avant automatique ; pas de fallback universel keyword, ne pas confondre Renvoi combat et reflectDamage fixe |
| `src/components/SpellSimulator.vue:233` MOVEMENT_EFFECTS ; `:264` WITHDRAWAL_EFFECTS | verbes mouvement ; PA/PM/PO, Dommages, attributs, Critiques, Résistances Poussée, tours d'envoûtements, Dommages finaux | lignes d'effets de sorts, lookup effectId ; rôles d'action/retrait distincts |
| `src/components/SpellSimulator.vue:874`, `:909` summonStats/displayedSummonStats ; `src/data/summonCatalog.ts:14` ; `scripts/sync-summon-catalog.mjs:134` | PdV/PA/PM/PO/Fuite/Tacle, Résistance élément, Résistance élément (%) ; labels pré-écrits dans snapshot généré | panneau invocation, données de grade ou héritage calculé ; snapshot `src/data/generated/summonCatalog.ts`, aucun générateur exécuté |
| `src/App.vue:2565` weaponEffectLabel, `:2604` itemWeaponEffects, `:2629` itemWeaponInformation ; SpellSimulator levelInfoLines1025, damageKind1241, buffDetailLabel1972 | descriptions EffectDefinition interpolées/nettoyées, dégâts/vol de vie/soins, Coût/Portée/Critique et descriptions de mécanismes | informations arme/effets combat, pas noms de caractéristiques échangeables ; gardent les unités et phrases propres |
| `src/domain/build.ts:462` STAT_GROUPS/groupedBuildStats | Base/Combat/Dommages/Résistances/Autres + regex des noms | helper actuellement sans appel dans src ; ne pas le compter comme occurrence UI active |

Les tables `STAT_ICON_FILES`, `EFFECT_DISPLAY_ORDER` (App2139) et les règles de
tri utilisent des keywords/noms mais ne produisent pas de libellé visible.
Elles ne doivent pas être supprimées sous prétexte de centraliser les noms.
Les effets descriptifs/mouvements, noms d'items/classes et group headings sont
inventoriés comme frontières : ce ne sont pas des synonymes de statistiques.

### LABEL_MATRIX — 55 notions réellement rencontrées

Extraction par les fonctions du frontend chargé avec le corpus réel :
tous les équipements de allEquipmentSearchResults pour Search, paliers2..N
non vides pour Bonus, filtres effectivement produits, tables de relevés/Allocation.
Un tiret signifie **aucune occurrence dans ce corpus/panneau**, pas une chaîne vide
à migrer. FM montre le résultat du formatter (les caractéristiques visibles à
icône sont disponibles en exo), pas la présence simultanée dans un build utilisateur.

Divergence = texte différent entre les sources/noms participants, y compris
raw name, casse, pluriel et unité. **OUI n'est pas une non-conformité DA ni une
autorisation de renommer**. Critique/% Critique est surtout une divergence de
présentation d'unité. PdV total, PV max, Vitalité ne sont pas une seule quantité.
Pour les buffs, « autres » distingue texte généré et clés des dictionnaires :
une clé d'ordre n'atteste pas à elle seule qu'un buff existe dans le corpus actif.

| Keyword / ID | Characteristic.name | Board COVERED / Allocation | FM | Search S1 | Bonus Pano | Filtre | Autres variantes / consumers | Divergence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `hitPoints` (0) | Points de vie | PdV | — (formatter brut : Points de vie) | — | — | — (fusion technique avec vitality, pas filtre PdV) | PdV (total calculé/invocation, pas Vitalité) ; PV max (mécanisme distinct) | OUI |
| `actionPoints` (1) | PA | PA | PA | PA | PA | PA | Fiche/hover : PA | NON |
| `strength` (10) | Force | Force | Force | Force | Force | Force | Fiche/hover : Force | NON |
| `vitality` (11) | Vitalité | Vitalité | Vitalité | Vitalité | Vitalité | Vitalité | Fiche/hover : Vitalité | NON |
| `wisdom` (12) | Sagesse | Sagesse | Sagesse | Sagesse | Sagesse | Sagesse | Fiche/hover : Sagesse | NON |
| `chance` (13) | Chance | Chance | Chance | Chance | Chance | Chance | Fiche/hover : Chance | NON |
| `agility` (14) | Agilité | Agilité | Agilité | Agilité | Agilité | Agilité | Fiche/hover : Agilité | NON |
| `intelligence` (15) | Intelligence | Intelligence | Intelligence | Intelligence | Intelligence | Intelligence | Fiche/hover : Intelligence | NON |
| `allDamageBonus` (16) | Dommages | Dommages | Dommages | Dommages | Dommages | Dommages | Fiche/hover : Dommages | NON |
| `criticalHit` (18) | Critique | Critique | Critique | % Critique | % Critique | Critique | Critiques (retrait sort171) ; Critique (tag/buff) | OUI |
| `range` (19) | Portée | PO | Portée | Portée | Portée | Portée | PO (exo rapide, badge, Conditions, sorts/invocations) | OUI |
| `movementPoints` (23) | PM | PM | PM | PM | PM | PM | Fiche/hover : PM | NON |
| `damagePercent` (25) | Puissance | Puissance | Puissance | Puissance | Puissance | Puissance | Fiche/hover : Puissance | NON |
| `maxSummonedCreaturesBoost` (26) | Invocation | Invocation | Invocation | Invocation | Invocation | Invocation | Fiche/hover : Invocation | NON |
| `DodgeApLostProbability` (27) | Esquive PA | Esq. PA | Esquive PA | Esquive PA | Esquive PA | Esquive PA | Fiche/hover : Esquive PA | OUI |
| `DodgeMpLostProbability` (28) | Esquive PM | Esq. PM | Esquive PM | Esquive PM | Esquive PM | Esquive PM | Fiche/hover : Esquive PM | OUI |
| `earthElementResistPercent` (33) | Terre (%) | % Ré Terre | % Ré Terre | % Ré Terre | % Résistance Terre | Résistance Terre | Résistances Terre (buff) ; Résistance Terre (%) (invocation) | OUI |
| `fireElementResistPercent` (34) | Feu (%) | % Ré Feu | % Ré Feu | % Ré Feu | % Résistance Feu | Résistance Feu | Résistances Feu (buff) ; Résistance Feu (%) (invocation) | OUI |
| `waterElementResistPercent` (35) | Eau (%) | % Ré Eau | % Ré Eau | % Ré Eau | % Résistance Eau | Résistance Eau | Résistances Eau (buff) ; Résistance Eau (%) (invocation) | OUI |
| `airElementResistPercent` (36) | Air (%) | % Ré Air | % Ré Air | % Ré Air | % Résistance Air | Résistance Air | Résistances Air (buff) ; Résistance Air (%) (invocation) | OUI |
| `neutralElementResistPercent` (37) | Neutre (%) | % Ré Neutre | % Ré Neutre | % Ré Neutre | % Résistance Neutre | Résistance Neutre | Résistances Neutre (buff) ; Résistance Neutre (%) (invocation) | OUI |
| `weight` (40) | Pods | Pods | Pods | Pods | — | Pods | Fiche/hover : Pods | NON |
| `initiative` (44) | Initiative | Initiative | Initiative | Initiative | Initiative | Initiative | Fiche/hover : Initiative | NON |
| `magicFind` (48) | Prospection | PP | Prospection | Prospection | Prospection | Prospection | Fiche/hover : Prospection | OUI |
| `healBonus` (49) | Soins | Soin | Soins | Soins | Soins | Soins | Soin (Tags) ; Soins (buff) ; Soins reçus/final : notions distinctes | OUI |
| `reflectDamage` (50) | Renvoi | — | Renvoi | Renvoi | Renvoi | Renvoi | Renvoi combat en % des dégâts subis : autre mécanisme | NON |
| `earthElementReduction` (54) | Terre (fixe) | Ré Terre | Ré Terre | Ré Terre | Résistance Terre | Résistance Terre | Résistances Terre (buff) ; Résistance Terre (invocation) | OUI |
| `fireElementReduction` (55) | Feu (fixe) | Ré Feu | Ré Feu | Ré Feu | Résistance Feu | Résistance Feu | Résistances Feu (buff) ; Résistance Feu (invocation) | OUI |
| `waterElementReduction` (56) | Eau (fixe) | Ré Eau | Ré Eau | Ré Eau | Résistance Eau | Résistance Eau | Résistances Eau (buff) ; Résistance Eau (invocation) | OUI |
| `airElementReduction` (57) | Air (fixe) | Ré Air | Ré Air | Ré Air | Résistance Air | Résistance Air | Résistances Air (buff) ; Résistance Air (invocation) | OUI |
| `neutralElementReduction` (58) | Neutre (fixe) | Ré Neutre | Ré Neutre | Ré Neutre | Résistance Neutre | Résistance Neutre | Résistances Neutre (buff) ; Résistance Neutre (invocation) | OUI |
| `trapDamageBonusPercent` (69) | Puissance Pièges | — | Puissance Pièges | Puissance Pièges | — | Puissance Pièges | Fiche/hover : Puissance Pièges | NON |
| `trapDamageBonus` (70) | Dommages Pièges | — | Dommages Pièges | Dommages Pièges | — | Dommages Pièges | « Do Pièges » absent des owners actuels | NON |
| `tackleEvade` (78) | Fuite | Fuite | Fuite | Fuite | Fuite | Fuite | Fiche/hover : Fuite | NON |
| `tackleBlock` (79) | Tacle | Tacle | Tacle | Tacle | Tacle | Tacle | Fiche/hover : Tacle | NON |
| `apReduction` (82) | Retrait PA | Ret. PA | Retrait PA | Retrait PA | Retrait PA | Retrait PA | Fiche/hover : Retrait PA | OUI |
| `mpReduction` (83) | Retrait PM | Ret. PM | Retrait PM | Retrait PM | Retrait PM | Retrait PM | Fiche/hover : Retrait PM | OUI |
| `pushDamageBonus` (84) | Poussée | Do Poussée | Do Poussée | Do Poussée | Dommages Poussée | Dommages Poussée | Do poussée (tag) ; Dommages Poussée (buff414) | OUI |
| `pushDamageReduction` (85) | Poussée (fixe) | Ré Poussée | Ré Poussée | Ré Poussée | Résistance Poussée | Résistance Poussée | Résistances Poussée (buff/retrait417) | OUI |
| `criticalDamageBonus` (86) | Critiques | Do Critique | Do Critique | Do Critique | Dommages Critiques | Dommages Critiques | Dommages Critiques (buff) | OUI |
| `criticalDamageReduction` (87) | Critiques (fixe) | Ré Critique | Ré Critique | Ré Critique | Résistances Critiques | Résistances Critiques | Résistances Critiques (buff) | OUI |
| `earthDamageBonus` (88) | Terre | Do Terre | Do Terre | Do Terre | Dommages Terre | Dommages Terre | Fiche/hover : Dommages Terre | OUI |
| `fireDamageBonus` (89) | Feu | Do Feu | Do Feu | Do Feu | Dommages Feu | Dommages Feu | Fiche/hover : Dommages Feu | OUI |
| `waterDamageBonus` (90) | Eau | Do Eau | Do Eau | Do Eau | Dommages Eau | Dommages Eau | Fiche/hover : Dommages Eau | OUI |
| `airDamageBonus` (91) | Air | Do Air | Do Air | Do Air | Dommages Air | Dommages Air | Fiche/hover : Dommages Air | OUI |
| `neutralDamageBonus` (92) | Neutre | Do Neutre | Do Neutre | Do Neutre | Dommages Neutre | Dommages Neutre | Fiche/hover : Dommages Neutre | OUI |
| `dealtDamageMultiplierDistance` (120) | Distance (%) | % Do Dist | % Do Dist | % Do Dist | — | Dommages Distance | Dommages distance (buff) | OUI |
| `receivedDamageMultiplierDistance` (121) | Distance (%) | % Ré Dist | % Ré Dist | % Ré Dist | % Résistance Distance | Résistance Distance | Résistances distance (buff) | OUI |
| `dealtDamageMultiplierWeapon` (122) | Armes (%) | % Do Armes | % Do Armes | % Do Armes | — | Dommages Armes | Dommages aux armes (ordre buff) / Dommages armes (mapping icône) | OUI |
| `dealtDamageMultiplierSpells` (123) | Sorts (%) | % Do Sorts | % Do Sorts | % Do Sorts | — | Dommages Sorts | Dommages aux sorts (buff) | OUI |
| `receivedDamageMultiplierMelee` (124) | Mêlée (%) | % Ré Mêlée | % Ré Mêlée | % Ré Mêlée | — | Résistance Mêlée | Résistances mêlée (buff) | OUI |
| `dealtDamageMultiplierMelee` (125) | Mêlée (%) | % Do Mêlée | % Do Mêlée | % Do Mêlée | — | Dommages Mêlée | Dommages mêlée (buff) | OUI |
| `extraScalePercent` (140) | Scale | — | Scale | Scale | — | — | Scale : Search, filtre volontairement masqué | NON |
| `receivedDamageMultiplierSpells` (141) | Sorts (%) | % Ré Sorts | % Ré Sorts | — | — | — | Résistances aux sorts (ordre buff) | OUI |
| `receivedDamageMultiplierWeapon` (142) | Armes (%) | % Ré Armes | % Ré Armes | — | — | — | Résistances aux armes (ordre buff) | OUI |

Précision invocation pour les cinq résistances en pourcentage : le chemin
d'héritage `summonStats` affiche « Résistance élément (%) », tandis que les grades
du snapshot généré portent « Résistance élément » sans suffixe dans le label.
Le générateur `scripts/sync-summon-catalog.mjs:134` définit ces noms ; le rendu
porte aussi l'unité sur la valeur. Ces deux chemins sont des sources distinctes,
pas une variante à canoniser implicitement. Aucun snapshot régénéré.

Compléments hors keyword simple :

| Notion | Sources/consumers | Divergence / frontière |
| --- | --- | --- |
| Arme de chasse (effect795) | App269/1904, Search D/filtres et fiches | **Pas hitPoints** : characteristic0 sur42 lignes Search, exclues du tableau de stats ; aucune migration par keyword0 |
| PdV / PV max / Vitalité | relevé, invocation, buff1048, Allocation | totaux/bonus/% max distincts ; ne pas fusionner les données à partir d'un mot ressemblant |
| finalDamagePercent / Dommages finaux | SpellSimulator307 et buffs, App971 | keyword combat absent des123 Characteristic ; ne pas fabriquer une ligne catalogue |
| Renvoi combat | SPELL_BUFF_CATALOG, NON_BUILD_BUFF_LABELS | pourcentage de dégâts subis, volontairement non mappé vers reflectDamage |
| Dommages reçus / Soins reçus / Soins finaux / Bouclier | buffs automatiques/manuels, descriptions effects.json | sémantiques composites ou combat, pas synonymes de healBonus/résistance |
| Niv. stuff / Niveau | overviewBottomColumns / conditionPL | niveau maximal équipé vs niveau personnage, pas caractéristique équivalente |
| Do poussée / Soin (tags) | library.ts | orientation de build ; orthographe à arbitrer séparément, pas label de valeur numérique |
| Résistance fixe vs % | filtres App630 | labels visuels/ARIA identiques « Résistance Terre » mais clés et icônes distinctes ; risque d'ambiguïté à conserver comme constat |

### SEARCH_ALIASES — non confondus avec le rendu

`src/App.vue:1992` possède exactement six entrées :
vitality/hitPoints → vitalité, points de vie, vie, pv ;
actionPoints → pa ; movementPoints → pm ; range → po, portée ;
damagePercent → puissance.
`itemSearchTagIndex:618` indexe aussi **effectDisplayName + Characteristic.name**.
`addItemSearchTag:2004` normalise et extrait les mots (≥3 caractères, plus
pa/pm/po/pv) ; `parseItemSearchQuery:2027` cherche les termes les plus longs puis
intersecte les ensembles d'items. `src/domain/catalog.ts:10` normalise accents/casse.

Un futur label unique ne doit donc pas effacer Poussée, PO, vie/PV, etc.
Le registre des noms et la liste d'alias de recherche peuvent avoir un même
owner de domaine, mais des champs/responsabilités séparés.
Les clés textuelles des buffs ne sont pas des alias Search : ce sont aujourd'hui
des dépendances du calcul/ordre/icônes, à migrer explicitement plus tard.

### HARDCODES — sort après une centralisation autorisée

| Bloc exact | Suppression des chaînes locales possible ? | Ce qui doit rester |
| --- | --- | --- |
| effectDisplayName1903 + noms élémentaires1894 | OUI pour noms des caractéristiques | mapping effect795, fallback inconnu, descriptions et format des unités |
| forgemagieCharacteristicLabel2098 / forgemagieEffectLabel2130 | OUI pour les27 noms compactés ; wrapper peut déléguer | identité de caractéristique et fallback |
| statBoardRow + 28 appels1427–1476 | OUI pour argument name | choix/ordre des lignes, valeurs et colonnes du board |
| overviewTop/Bottom1396–1425 | OUI pour PA/PM/PO/PP/Soin/Esq./Ret. etc. après décision | calculs dérivés, PdV et Niv. stuff sémantiquement nommés |
| Allocation1002, buildStats420 | aucune table concurrente à supprimer | fallback de catalogue, routage vers registre à prévoir |
| quickExoticBonuses1039, exoticLabels4433 | OUI pour PA/PM/PO | Exo/Exos, badge et mécanique d'agrégation |
| setBonusEffectDisplayName2339, searchStatSemantics19 | NON : wrappers unité/structure, pas dictionnaires | préfixe%, S1/S2/D ; seule source du nom pourra déléguer |
| filtre630 et alias1992 | OUI pour source du nom via délégation, NON pour groupes/alias | filtre795, identité, recherche et clés, unités à distinguer |
| CONDITION_STATUSES2736 | OUI pour neuf noms de caractéristiques si même règle retenue | codes/opérateurs, niveauPL, évaluateur |
| library.ts6 | NON automatiquement | orientations/tags ne deviennent pas stats ; décision d'orthographe séparée |
| SpellSimulator174/293/307/785 | PARTIEL après mapping sémantique explicite | tri/icônes/liaison calcul restent ; ne pas les supprimer par renommage textuel |
| SpellSimulator1616 / spellBuffCatalog6 | NON en bloc | curation, destinataires, effets composites, conditions et valeurs |
| summonStats874/909 et générateur134 | PARTIEL pour caractéristiques identifiées | stats grade/invocation et quantités propres ; pas de régénération ici |
| armes/effets de sort/mouvements/sections | NON | contrats de descriptions, actions, informations et groupements |

### ARCHITECTURE — décision requise, aucune table créée

**Owner : domaine BuildPlanner, par characteristic.keyword**, jamais
DofusCompanionUI. Le catalogue reste une source brute, pas une décision de
vocabulaire frontend. Les IDs sources doivent être résolus vers les keywords,
sans patch par item ni confusion effectId/characteristicId.

- **A : un nom visible par keyword.** Une seule autorité pour les labels de
  statistiques simples ; les consumers possèdent toujours nombre, signe, unité,
  layout et phrases de contexte. Alias de recherche indépendants. Élimine les
  forks board/FM/Bonus/filtres ; demande une migration/recertification des
  consommateurs, pas une modification de données.
- **B : même registre avec variantes nommées compact/long.** Préserve les
  usages actuels courts en relevé et longs dans fiches/Bonus/filtres. Mais leur
  existence n'est pas une preuve de nécessité : aucun besoin fonctionnel de
  deux synonymes pour la même stat simple n'est établi dans cet inventaire.
  Les descriptions de combat longues sont souvent d'autres mécanismes, pas
  une justification automatique de B.

**Recommandation : A pour les caractéristiques simples.** C'est le modèle
minimal qui supprime la concurrence sans pérenniser les anciennes différences.
Ne pas choisir silencieusement les chaînes finales : ce mandat propose
l'ownership, pas une nouvelle nomenclature. B reste à autoriser seulement
si un consommateur réel exige deux formes et si cette nécessité est documentée.
La règle ne centralise pas les unités/formatters ni le calcul des buffs dans
une simple table de noms. Avant migration future, décorréler les clés de calcul
des libellés affichés et protéger les aliases. Aucun de ces changements réalisé.

### Validation et statut

- Ciblés FM/Bonus/Search/certification :58/58, dont deux garde-fous FM ajoutés.
- Suite206/206 ; build/typecheck PASS, avertissements chunks/imports Tauri préexistants.
- Strict0, legacy691/dynamic14 inchangés ; boundaries PASS.
- Governance et git diff --check PASS.
- C8a : composant SearchRichItemCard, searchRichChoice, styles et fonctions de
  labels inchangés ; aucune migration C8b. Recherche NON COVERED.
- C8b OUVERT jusqu'à la décision humaine A/B ; C5/focus différé, C6/C7 inchangés.
- Aucun staging/commit/push ; roadmap byte-identical :
  `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
  DOCUMENTATION_DRIFT_PENDING OUI. Aucun fichier UI modifié.

NEXT : décision humaine sur la règle commune des libellés, sans changement
visible préalable. FM emploie désormais l'exception Tab autorisée.

## W — C8b : capacité des panneaux avant choix des libellés — 9 septembre 2026

### Périmètre / méthode

Ajout d'audit uniquement. Aucun libellé, formatter, layout ou package modifié.
Sources : AGENTS/startup, PROJECT_STATE, roadmap protégée, statut frontend, section V,
contrats installés UI a15419b88cbf13ad20799514756ecdcae171be31,
denseStatLineContract.ts / denseStatLine.css / denseStatReadout.css,
Design System § ligne dense, tests dense-data-panels / FM / Bonus,
App.vue, style.css, SearchRichItemCard, searchRichChoice, conditionIssueGrid.

Mesure du frontend Vite5175 dans Edge headless isolé, DPR1, 1920×1080 ;
FM aussi à1920×600 ; largeurs Search contrôlées à2560/3840.
Roboto effectivement chargé, rôles valeur/libellé Roboto12/700/12,
chiffres tabulaires. Pas de contrôle du bureau ni de nouvelle capture native Tauri.
Fixtures uniquement dans le contexte navigateur éphémère ; aucun import, Sync
ou modification de stockage utilisateur réel. Probes de texte rétablies après
chaque lecture ; aucune géométrie changée pour transformer un FAIL en PASS.

PASS signifie **intégralement monoligne**, et non « lisible après wrap ».
FAIL comprend wrap, ellipsis/crop et dépassement. La mesure intrinsèque de texte
et celle des pistes DOM sont séparées : les 18/24px d'icône n'imposent pas la
line-height du texte. Valeurs ci-dessous en px CSS, arrondies à3 décimales pour
lecture ; décisions prises sur les fractions complètes, sans arrondir un FAIL.

### Enveloppes numériques : contrat ≠ corpus ≠ clamp

- Capacité5 : positif `99 999` **35,921875**, négatif `-9 999` **33,765625** ;
  piste stable36. Relevés, FM et triplet Allocation.
- Capacité4 : positif `9 999` **29,03125**, négatif `-999` **25,390625** ;
  piste stable30. Bonus Pano. Ancienne piste27 supplantée, pas réutilisée.
- Signe mesuré **U+002D** ; espace de groupement **U+202F**. Aucun plus ni unité
  dans les pistes denses. Le % reste dans le libellé où le consumer le prévoit.
- Maxima du contrat UI : `DC_DENSE_STAT_LINE_VALUE_ENVELOPES`,
  `src/compositions/denseStatLineContract.ts:22` du package source ;
  valeur4 +9 999/-999, valeur5 +99 999/-9 999. Source physique theme.css112–113.
- Les fonctions App1781–1795 formatent fr-FR avec arrondi. Les maxima PA12/PM6/
  PO6/Critique100 et résistances50 déterminent un **état Capped, pas un clamp**.
  Un PASS dense est donc garanti **dans l'enveloppe déclarée**, pas pour toute
  valeur arbitraire importée ou issue d'une FM non bornée.
- Search possède explicitement une piste max-content **non bornée**, partagée
  par tous les effets de la carte (y compris S2 si présent) : App2952,
  searchRichChoice19, style.css3433. Aucun maximum autorisé à inventer.
  Sur les4093 équipements actuels, nombre le plus large `-1 000` =33,765625.
  Il ne coexiste pas nécessairement avec le libellé le plus long : calcul
  conjoint effectué **carte par carte**, pas produit de maxima sans témoin.
- Conditions : parseur App2885 accepte `-?\d+`, sans borne de magnitude.
  Fiches/FM détaillée : valeurs et plages issues du catalogue/overrides non bornés.
  Ces consumers n'ont pas de « pire nombre contractuel fini » démontré.
  Aucun +99 999 choisi arbitrairement pour les certifier.

### PANEL_CAPACITY — lignes denses et Search

Largeur totale requise = piste icône +2gaps + **piste valeur réservée** + largeur
du libellé. Ne pas récupérer artificiellement le reliquat35,922→36 pour le texte.

| Panneau | Ligne utile | Icône / gaps / piste valeur | Pire nombre contractuel (largeur) | Long candidat le plus contraignant applicable | Largeur label | Total requis | Marge | Verdict |
| --- | ---: | --- | --- | --- | ---: | ---: | ---: | --- |
| Stats principales |172|18 / 4+4 /36|99 999 (35,922)|Points de vie|69,500|131,500|+40,500|PASS enveloppe5 |
| Stats secondaires |172|18 / 4+4 /36|99 999 (35,922)|Esquive PM|63,281|125,281|+46,719|PASS enveloppe5 |
| Dommages |172|18 / 4+4 /36|99 999 (35,922)|% Dommages Distance|123,203|185,203|−13,203|FAIL ellipsis |
| Résistances |172|18 / 4+4 /36|99 999 (35,922)|% Résistance Distance|121,531|183,531|−11,531|FAIL ellipsis |
| FM globale, deux colonnes |172|18 / 4+4 /36|99 999 (35,922)|% Dommages Distance|123,203|185,203|−13,203|FAIL ellipsis |
| Allocation, premier triplet seulement |196|24 / 4+4 /36|99 999 (35,922)|Intelligence|63,109|131,109|+64,891|PASS enveloppe5 |
| Bonus Pano, corpus de keywords actuel |184|18 / 4+4 /30|9 999 (29,031)|% Résistance Distance|121,531|177,531|+6,469|PASS enveloppe4 |
| Search, pire combinaison réelle actuelle à1920 |149|18 /4+4 /25,391|piste dictée par −200 ; effet étudié10|% Résistance Distance|121,531|172,922|−23,922|FAIL wrap |

Réservations extérieures réellement mesurées :
- Relevés : Frost370, deux bords1, insets8+8, gap intercolonnes8 →172.
  Chaque ligne18 +4 +36 +4 +110. Ni padding ni bord supplémentaire dans la ligne.
- FM : shell370 avec bord1, scroll368 ; viewport352 et inset8 autour ;
  deux colonnes172/gap8, y compris avec overflow à600px. Pas de shrink caché
  imputé au rail dans ce témoin. Le mode une colonne est moins contraignant.
- Allocation : ligne complète352 ; triplet196 +8 +bonus36 +8 +Base48 +8 +Parcho48.
  La ligne complète n'est **pas** un dense-stat-readout.
- Bonus : coque202, bord1+padding8 par côté →184 ; libellé128.
  Un test d'enveloppe conservateur avec % Dommages Distance (absent des tiers
  actuels) requerrait179,203, marge4,797 : pas nécessaire pour le verdict corpus.
- Search : coque179, contenu inset15=(bordLiquid1 + space-panel14) par côté →149.
  Grille18 /max-content /résiduel, gaps4. À2560 : coque243/ligne213 ;
  à3840 :371/341. Tous les longs de la matrice passent sur le corpus actuel
  à ces deux grandes références, **sans garantie de borne future**.
  Aucun clamp/ellipsis Search : les FAIL de cet audit sont du wrap, permis
  par le layout actuel mais interdit par le critère monoligne demandé ici.

### Preuves combinées ciblées

- Dense : vrai nœud Do Poussée remplacé temporairement par « Dommages Poussée »
  avec99 999, sans CSS ajouté. Piste label110 ; Range texte110,71875 ;
  overflow hidden/text-overflow ellipsis : **FAIL**, pas d'approximation entière.
- Couronne de Brâm Barbe-Monde20359 : valeur −200 occupe25,390625 dans la même
  carte que10 % Résistance Distance. Place label97,609375 ; texte121,53125 ;
  deux lignes de12px observées. Pas une association de deux items différents.
- Musamune23590 : piste100=20,65625, label disponible102,34375 ;
  « % Dommages Distance »123,203125 : deux lignes.
- Anneau du Comte Harebourg14077 : piste−401=25,390625 ;
  « Résistances Critiques »117,5625 dans97,609375 : deux lignes.
- Collier de Bavdur22214 : piste1 000=29,03125, label93,96875.
  % Résistance Feu94,125 et Eau94,34375 wrappent réellement à24px, malgré
  les déficits de seulement0,15625 et0,375px. Terre/Neutre échouent aussi.
- Plus grand nombre seul du corpus Search : −1 00033,765625 ;
  place résiduelle89,234375. Ce nombre n'est pas employé artificiellement
  avec % Dommages Distance pour fabriquer le pire cas.

### LABEL_CONSTRAINTS — formes de stat simples

La section V reste l'inventaire des sources. Ici les variantes testées sont
les formes visibles de board/FM/Bonus/Search/filtre. Le raw name « Terre (fixe) »
ou « Poussée », un alias de recherche, une orientation Tags ou une description
de buff conditionnelle ne deviennent **pas** automatiquement un candidat de nom
universel. Leurs usages distincts sont recensés plus bas.

Courte = plus courte forme UI relevée ; longue = plus longue forme simple
relevée, pas une nouvelle chaîne inventée. Toutes les courtes ci-dessous PASS
dans leurs consumers denses et leur corpus Search actuel. Un consumer absent
de la colonne n'affiche pas ce keyword dans le corpus étudié : pas un PASS fictif.
La colonne Search est le minimum réellement disponible **par keyword** dans les
cartes qui contiennent ce keyword, pas une valeur globale choisie.

Critique : le % est une unité. Le témoin conservateur % Critique est mesuré
dans les lignes qui le placent devant le label ; les relevés affichant Critique
sans % ne sont pas migrés. PdV/Points de vie ne désigne pas Vitalité.

| Keyword | Courte (px) | Longue (px) | Consumers testés | Échecs du long | Plus contraignant (place du libellé) |
| --- | --- | --- | --- | --- | --- |
| `hitPoints` | PdV (22,266) | Points de vie (69,5) | Principales | aucun | Principales 110 |
| `criticalHit` | % Critique (54,484) | % Critique (54,484) | Principales, FM, Bonus, Search | aucun | Search 89,234 — Surpryz |
| `range` | PO (16,016) | Portée (36,141) | Principales, FM, Bonus, Search | aucun | Search 89,234 — Scaphandre Magmatique |
| `DodgeApLostProbability` | Esq. PA (40,984) | Esquive PA (59,875) | Secondaires, FM, Bonus, Search | aucun | Search 89,234 — Scaphandre Magmatique |
| `DodgeMpLostProbability` | Esq. PM (44,391) | Esquive PM (63,281) | Secondaires, FM, Bonus, Search | aucun | Search 89,234 — Scaphandre Magmatique |
| `earthElementResistPercent` | % Ré Terre (57,234) | % Résistance Terre (102,672) | Résistances, FM, Bonus, Search | Search | Search 93,969 — Collier de Bavdur |
| `fireElementResistPercent` | % Ré Feu (48,672) | % Résistance Feu (94,125) | Résistances, FM, Bonus, Search | Search | Search 93,969 — Collier de Bavdur |
| `waterElementResistPercent` | % Ré Eau (48,906) | % Résistance Eau (94,344) | Résistances, FM, Bonus, Search | Search | Search 93,969 — Collier de Bavdur |
| `airElementResistPercent` | % Ré Air (44,641) | % Résistance Air (90,094) | Résistances, FM, Bonus, Search | aucun | Search 93,969 — Collier de Bavdur |
| `neutralElementResistPercent` | % Ré Neutre (65,5) | % Résistance Neutre (110,953) | Résistances, FM, Bonus, Search | Résistances, FM, Search | Search 93,969 — Collier de Bavdur |
| `magicFind` | PP (15,469) | Prospection (65,109) | Principales, FM, Bonus, Search | aucun | Search 93,969 — Dragodinde Amande et Turquoise |
| `healBonus` | Soin (24,078) | Soins (30,234) | Principales, FM, Bonus, Search | aucun | Search 89,234 — Supprys |
| `earthElementReduction` | Ré Terre (45,375) | Résistance Terre (90,828) | Résistances, FM, Bonus, Search | Search | Search 89,234 — Aprybou |
| `receivedDamageMultiplierMelee` | % Ré Mêlée (62,141) | % Résistance Mêlée (107,578) | Résistances, FM, Search | Search | Search 102,344 — Bouclier Brâkmarien |
| `dealtDamageMultiplierMelee` | % Do Mêlée (62,531) | % Dommages Mêlée (109,25) | Dommages, FM, Search | Search | Search 102,344 — Amour d'Helséphine |
| `receivedDamageMultiplierSpells` | % Ré Sorts (58,078) | % Résistance Sorts (103,531) | Résistances, FM | aucun | Résistances 110 |
| `receivedDamageMultiplierWeapon` | % Ré Armes (64,5) | % Résistance Armes (109,953) | Résistances, FM | aucun | Résistances 110 |
| `fireElementReduction` | Ré Feu (36,828) | Résistance Feu (82,266) | Résistances, FM, Bonus, Search | aucun | Search 89,234 — Aprybou |
| `waterElementReduction` | Ré Eau (37,047) | Résistance Eau (82,5) | Résistances, FM, Bonus, Search | aucun | Search 89,234 — Aprybou |
| `airElementReduction` | Ré Air (32,797) | Résistance Air (78,234) | Résistances, FM, Bonus, Search | aucun | Search 89,234 — Aprybou |
| `neutralElementReduction` | Ré Neutre (53,656) | Résistance Neutre (99,094) | Résistances, FM, Bonus, Search | Search | Search 89,234 — Aprybou |
| `apReduction` | Ret. PA (39,531) | Retrait PA (53,906) | Secondaires, FM, Bonus, Search | aucun | Search 97,609 — Bêche de Corruption |
| `mpReduction` | Ret. PM (42,938) | Retrait PM (57,313) | Secondaires, FM, Bonus, Search | aucun | Search 97,609 — Cornes du Vénérable Endormi |
| `pushDamageBonus` | Do Poussée (64) | Dommages Poussée (110,719) | Dommages, FM, Bonus, Search | Dommages, FM, Search | Search 97,609 — Hache Ériphe |
| `pushDamageReduction` | Ré Poussée (63,594) | Résistance Poussée (109,047) | Résistances, FM, Bonus, Search | Search | Search 97,609 — Arc du Vénérable Endormi |
| `criticalDamageBonus` | Do Critique (60,188) | Dommages Critiques (113,063) | Dommages, FM, Bonus, Search | Dommages, FM, Search | Search 97,609 — Balance-Fléau de Misère |
| `criticalDamageReduction` | Ré Critique (59,781) | Résistances Critiques (117,563) | Résistances, FM, Bonus, Search | Résistances, FM, Search | Search 97,609 — Anneau du Comte Harebourg |
| `earthDamageBonus` | Do Terre (45,781) | Dommages Terre (92,484) | Dommages, FM, Bonus, Search | aucun | Search 97,609 — Anneau du Comte Harebourg |
| `fireDamageBonus` | Do Feu (37,219) | Dommages Feu (83,938) | Dommages, FM, Bonus, Search | aucun | Search 97,609 — Couronne de Brâm Barbe-Monde |
| `waterDamageBonus` | Do Eau (37,453) | Dommages Eau (84,172) | Dommages, FM, Bonus, Search | aucun | Search 97,609 — Bêche de Corruption |
| `airDamageBonus` | Do Air (33,188) | Dommages Air (79,906) | Dommages, FM, Bonus, Search | aucun | Search 97,609 — Couronne de Brâm Barbe-Monde |
| `neutralDamageBonus` | Do Neutre (54,047) | Dommages Neutre (100,766) | Dommages, FM, Bonus, Search | Search | Search 97,609 — Anneau du Comte Harebourg |
| `dealtDamageMultiplierDistance` | % Do Dist (50,609) | % Dommages Distance (123,203) | Dommages, FM, Search | Dommages, FM, Search | Search 102,344 — Musamune |
| `receivedDamageMultiplierDistance` | % Ré Dist (50,203) | % Résistance Distance (121,531) | Résistances, FM, Bonus, Search | Résistances, FM, Search | Search 97,609 — Couronne de Brâm Barbe-Monde |
| `dealtDamageMultiplierWeapon` | % Do Armes (64,906) | % Dommages Armes (111,625) | Dommages, FM, Search | Dommages, FM, Search | Search 97,609 — Couronne de Brâm Barbe-Monde |
| `dealtDamageMultiplierSpells` | % Do Sorts (58,484) | % Dommages Sorts (105,203) | Dommages, FM, Search | Search | Search 97,609 — Clairvoyance de Mériana |

### Autres consumers — ne pas inventer une capacité numérique

| Consumer réel | Géométrie / réservations observées | Valeurs et typo | Résultat / portée |
| --- | --- | --- | --- |
| Dialogue de panoplie, tiers | **521 dialogues parcourus** ; ligne193,703 à486,656 ; piste icône17 (img16), deux gaps5, valeur auto, label résiduel ; padding10+bord1 de la carte, section12×20 | valeur11/900/16,5, label11/750/16,5 ; fr-FR +% dans valeur ; aucune enveloppe bornée | **PASS corpus actuel**,0 dialogue avec échec du long. Pire marge54,25 : Terrdala/Ankarton,10%=20,922 + Résistance Neutre91,531 ; total139,453 dans193,703. Pas PASS universel pour un futur nombre sans borne |
| Fiche équipée / FM détaillée | ligne420 ;19 /max-content /résiduel /plage ;3gaps4. Témoin Strigide :19 /17,703 /319,938 /51,359 | valeur11/950/12,65, label11/780/12,65, plage11/700. -16, Résistances Critiques, [-16 à -20] | Témoin complet tient ; **pas de maximum contractuel**. Le total courant, les overrides FM et la plage doivent tous être réservés ; aucune capacité5 imposée |
| Hover équipement | ligne294 ;19 /max-content /résiduel /plage ;3gaps4 | valeur12/950/13,8, label12/780/13,8, plage11/700 ; pire combinaison du corpus testé : Strigide−16 (19,313), Résistances Critiques118,531, plage51,359 | **PASS corpus** à la géométrie294 : requis220,203, marge73,797. Aucun PASS garanti pour des overrides futurs non bornés |
| Dialogue remplacement équipement | ligne242 sur témoin Strigide, issue de carte minimale260 ;19 /max-content /résiduel /auto0 ;3gaps4 | valeur11/950/12,65, label11/780/12,65 ; pas de plage affichée. −16=17,703 ; label disponible193,297 | Témoin long tient. Carte260..320 dérivée du nom, pas largeur dense ; **borne numérique absente**, pas de certification universelle |
| Dialogue conflit panoplie, garder/remplacer | ligne242 sur Strigide/Bavdur ; même grille avec dernière pisteauto0 | valeur12/950/13,8 sur ce chemin, label11/780/12,65 ; −16=19,313 ; label disponible191,688 | Témoin long tient ; valeurs non bornées, aucun PASS universel annoncé |
| Conditions COVERED | **pas un triplet simple** : icône + expression(label/opérateur/seuil) + valeur actuelle parenthésée. Fureur de Gargandyas31787 : bloc134 =16+4+80+4+30 ; padding carte14, bord1, autres réservations identité/slot indépendantes |12/700/12 pour expression/nombres. « Vitalité > 3 949 » et « (500) ». Seuil3 949=29,031 ; réservations expression80/valeur actuelle30, pas une piste numérique fixe | **PASS témoin**, mais seuil/valeur actuelle sans borne maximale : impossible de donner honnêtement un pire nombre contractuel. Largeurs dérivées du contenu courant par conditionIssueGrid ; aucune adaptation simulée pour faire passer un nouveau nom |
| Conditions dans Search/fiches/dialogues | icône + label/opérateur/seuil/valeur actuelle, éventuellement jointures et expression brute | plusieurs quantités, pas une ligne stat simple | Hors matrice du triplet ; mêmes bornes numériques manquantes |
| Allocation, colonnes bonus/Base/Parcho/budget |36,48,48 séparées du triplet196 ; budget actuel/total distinct | saisie/total/budget, pas un label partagé à droite d'une unique quantité | Seul le premier triplet est comparé plus haut ; aucun changement de ces colonnes |
| Filtres Search | label + entrées min/max et actions ; groupes de critères | pas un triplet de relevé simple | Inventorié, pas assimilé au readout ni certifié par une largeur110 |
| Tags, exos rapides, badges/bibliothèque, tooltips | catégorie/action ou texte d'aide, parfois libellé ARIA/title sans texte visible | sans quantité de stat, ou phrases composées | Hors test monoligne icône/valeur/label |
| Invocations | ressources/résistances : **icône + valeur seulement**, noms dans aria-label ; SpellSimulator2624–2649 | noms de la matrice V non rendus comme troisième fragment visible | Ne pas fabriquer une contrainte de largeur de label absent. ARIA reste important pour une migration future |
| Sorts/buffs | icône + valeur/suffixe + condition/durée, dégâts en plages, mécanismes composés (SpellSimulator2517+) | textes de détail et/ou clés de calcul, pas un synonyme simple systématiquement visible | Hors assimilation au readout ; ne pas promouvoir automatiquement un label contextuel en candidat global |

**Limite explicite du mandat numérique :** pour un consumer sans borne finie
documentée, aucune « chaîne la plus large autorisée » n'est disponible.
Les PASS de corpus/témoins ci-dessus ne sont donc pas remplacés par un PASS
universel fictif. Une certification universelle de ces surfaces reste
**NON PROUVÉE**, indépendamment des FAIL déjà démontrés sur les surfaces bornées.
Aucune donnée hors corpus n'est inventée pour compléter artificiellement la table.

Faux positif éliminé : la ligne Conditions a `display:contents`.
Sa boîte propre mesure0, mais ses trois enfants participent réellement à la
grille du parent134. Ce0 n'est ni une collision ni une largeur disponible nulle.

### Conclusion

**Option A avec toutes les formes longues actuelles, partout sur une ligne et
sans toucher aux layouts : NON.** Sept formes longues dépassent déjà110 dans
les relevés/FM ; dix-sept dépassent la place réellement disponible dans certaines
cartes Search à1920. Les FAIL subpixel sont réels.

Cette mesure **ne réfute pas A en tant qu'architecture** : les formes courtes
testées passent dans les envelopes denses et le corpus Search actuel. Elle
invalide la prémisse qu'on pourrait choisir les longs sans coût géométrique.
Elle ne choisit ni les noms finaux ni B ; aucune migration, aucun renommage.
Les formes longues des buffs/descriptions restent à distinguer sémantiquement,
pas à importer mécaniquement comme variantes du même keyword.

La recommandation A de V est donc **conditionnée par cette preuve de capacité** :
le choix humain des noms doit tenir compte des17 FAIL Search et7 FAIL denses.
C8a inchangé ; C8b OUVERT ; Recherche NON COVERED. Aucun autre C rouvert.

### Preuves / contrôles

- Mesures détaillées sur les cartes, wraps/ellipsis, Conditions,521 dialogues
  et fiche/remplacement/conflit ; résultats synthétisés dans cette section.
- Page BuildPlanner non vide, Vite5175, aucune pageerror/overlay Vite.
  Screenshot isolé inspecté ; pas de manipulation du bureau/Tauri.
- Aucun test/source/package produit modifié ; pas de rebuild/suite inutile
  pour une passe d'audit. Contrôles documentaires/gouvernance et diff à clôture.
- Sous-agent Luna/high READ-ONLY : bornes/formatters par consumer, utile pour
  distinguer garanties de capacité, vrais clamps et corpus. Preuves critiques
  relues par le main ; aucune récursion, aucun choix de libellé délégué.
- Seul cet audit spécialisé est complété ; roadmap protégée, staging vide,
  aucun commit/push. DOCUMENTATION_DRIFT_PENDING reste OUI.

## X — C8b : registre unique et migration Option A — 9 septembre 2026

### Décision et architecture actuelles

Cette section supplante l'attente A/B de V et W : **Option A acquise humainement,
C8b FERMÉ sur les caractéristiques simples identifiées**, sans promouvoir Search
(NON COVERED). Aucun D humain résiduel sur ce périmètre. C5/focus reste différé ;
C6, C7 et le chantier de conformité des filtres ne sont pas modifiés.

- `src/domain/characteristicLabels.ts` possède55 noms de base, typés par keyword.
  `characteristicLabel(keyword, catalogueName?)` retourne le nom canonique,
  sinon le nom catalogue fourni, sinon le keyword technique explicite.
  Sans caractéristique résolue, l'adaptateur effet conserve `Stat <id>` ;
  l'effet795 conserve son cas sémantique distinct « Arme de chasse ».
- `characteristicUnits.ts` conserve séparément les conventions d'unité des relevés.
  Les effets Search/Bonus continuent à décider leur unité depuis leur formatter :
  `6` + `% Ré Terre`, pas une valeur opaque `6%` dans S1.
  Critique en board/FM conserve sa convention existante, distincte des effets %.
- `characteristicSearchAliases.ts` conserve les synonymes hors registre visible ;
  le nom catalogue brut reste indexé. Aucun calcul ne dépend du nouveau nom.
- `summonCharacteristicPresentation.ts` projette les keywords des invocations
  depuis leurs catégories/icônes stables sans modifier les snapshots générés.
  Portée reste associée à `icon_po.png`, jamais à un nom de fichier dérivé du label.

### Mapping canonique final — noms sans unités

Les doublons de nom entre réduction fixe et pourcentage ne fusionnent pas les
keywords : la projection d'unité reste séparée.

| Keyword | Nom canonique |
| --- | --- |
| `hitPoints` | Points de vie |
| `actionPoints` | PA |
| `strength` | Force |
| `vitality` | Vitalité |
| `wisdom` | Sagesse |
| `chance` | Chance |
| `agility` | Agilité |
| `intelligence` | Intelligence |
| `allDamageBonus` | Dommages |
| `criticalHit` | Critique |
| `range` | Portée |
| `movementPoints` | PM |
| `damagePercent` | Puissance |
| `maxSummonedCreaturesBoost` | Invocation |
| `DodgeApLostProbability` | Esquive PA |
| `DodgeMpLostProbability` | Esquive PM |
| `earthElementResistPercent` | Ré Terre |
| `fireElementResistPercent` | Ré Feu |
| `waterElementResistPercent` | Ré Eau |
| `airElementResistPercent` | Ré Air |
| `neutralElementResistPercent` | Ré Neutre |
| `weight` | Pods |
| `initiative` | Initiative |
| `magicFind` | Prospection |
| `healBonus` | Soins |
| `reflectDamage` | Renvoi |
| `earthElementReduction` | Ré Terre |
| `receivedDamageMultiplierMelee` | Ré Mêlée |
| `dealtDamageMultiplierMelee` | Do Mêlée |
| `extraScalePercent` | Scale |
| `receivedDamageMultiplierSpells` | Ré Sorts |
| `receivedDamageMultiplierWeapon` | Ré Armes |
| `fireElementReduction` | Ré Feu |
| `waterElementReduction` | Ré Eau |
| `airElementReduction` | Ré Air |
| `neutralElementReduction` | Ré Neutre |
| `trapDamageBonusPercent` | Puissance Pièges |
| `trapDamageBonus` | Do Pièges |
| `tackleEvade` | Fuite |
| `tackleBlock` | Tacle |
| `apReduction` | Retrait PA |
| `mpReduction` | Retrait PM |
| `pushDamageBonus` | Do Poussée |
| `pushDamageReduction` | Ré Poussée |
| `criticalDamageBonus` | Do Critique |
| `criticalDamageReduction` | Ré Critique |
| `earthDamageBonus` | Do Terre |
| `fireDamageBonus` | Do Feu |
| `waterDamageBonus` | Do Eau |
| `airDamageBonus` | Do Air |
| `neutralDamageBonus` | Do Neutre |
| `dealtDamageMultiplierDistance` | Do Distance |
| `receivedDamageMultiplierDistance` | Ré Distance |
| `dealtDamageMultiplierWeapon` | Do Armes |
| `dealtDamageMultiplierSpells` | Do Sorts |

`hitPoints` conserve la forme complète existante « Points de vie » ; le total
affiché demeure calculé avec la base et Vitalité, sans changer sa formule.
`vitality` reste Vitalité ; les textes/calculs PV max ne sont pas réécrits.
Critique (chance) et Do Critique (dommages) restent distincts.

### Consumers migrés / limites

- Relevés principaux/secondaires/Dommages/Résistances et tooltips associés.
- Premier triplet Allocation uniquement ; bonus/Base/Parcho/budget inchangés.
- FM globale, Bonus Pano, Search S1 et noms simples dans les filtres.
- Fiches/hover/dialogues d'effets via leur adaptateur partagé `effectDisplayName`.
- Exos rapides, badges de bibliothèque, Conditions (ligne et message d'issue).
- Ressources/résistances d'invocations, y compris noms accessibles ; icônes et
  valeurs conservées, sans fabriquer une troisième piste de texte visible.

Les dictionnaires concurrents de `effectDisplayName`,
`forgemagieCharacteristicLabel`, les deuxièmes arguments de `statBoardRow`
et les labels locaux des groupes ci-dessus sont remplacés par le registre.
`forgemagieEffectLabel` reste un adaptateur, pas un second propriétaire.

Restent volontairement hors registre : descriptions/armes/effets spéciaux C6,
phrases de combat, buffs dont le texte est une clé, Tags, « Niv. stuff »,
mécaniques de sorts et PV max. Les noms bruts internes de `buildStats` restent
des métadonnées de calcul/groupement non propriétaires des labels rendus :
aucun changement de calcul ou tri motivé par une nouvelle chaîne visible.

### Capacité après migration

Mesures Edge headless isolées,1920×1080, Roboto réellement chargé ;
aucun changement de CSS, piste, gap ou layout.

| Consumer | Lignes du témoin | Marge label minimale px | Verdict |
| --- | ---: | ---: | --- |
| Principales |10|40,5|PASS|
| Secondaires |8|46,71875|PASS|
| Dommages |12|33,5|PASS|
| Résistances |16|33,90625|PASS|
| FM |53|14,28125|PASS|
| Allocation, premier triplet |6|64,890625|PASS|
| Bonus Ankarton |22|62,5|PASS|
| Bonus, corpus7992 lignes de paliers |7992|51,90625|PASS|

Le garde-fou teste aussi les55 noms en dark/light dans la piste label110,
Roboto12/700/1 et valeur capacity-5 `99 999` : tous tiennent.
Pire label testé : Puissance Pièges95,71875px, marge14,28125px.

Search :4093 items du corpus,52 labels S1 distincts ; carte179 et ligne utile149
à1920. Largeur réelle des valeurs/max-content réservée par carte :
**aucun nouveau wrap S1**, aucun crop nécessaire aux nouveaux noms.
Valeur, kind, signe négatif, id et présence d'icône identiques à la projection
avant migration (les URLs blob d'icône ne sont pas comparées comme identifiants
persistants entre contextes). Les témoins DOM confirment les résultats.

Les limites numériques de W restent vraies : un PASS de corpus ne certifie
pas des overrides futurs sans borne dans les fiches/dialogues/Conditions.
Les scopes non simples ne sont pas transformés en dense-stat-readout.

### QA / non-régressions / alias

- Stats, FM, Ankarton, Search globale et slot (72 premières cartes), exos et
  Conditions vérifiés dans le DOM réel, sans contrôle du bureau.
- Search : Couronne de Brâm Barbe-Monde, Musamune, Anneau du Comte Harebourg,
  Collier de Bavdur ; Do Poussée/Do Critique/% Do Distance/Ré Critique/
  % Ré Distance/Portée/Prospection contrôlés dans les projections et témoins.
- Conditions : Fureur de Gargandyas31787, « Vitalité > 3 949 (500) » ;
  neuf codes de caractéristiques vérifiés, opérateurs/calculs non modifiés.
- Invocations : PA/PM/Portée et Ré élémentaires vérifiés ; trois icônes chargées,
  notamment `icon_po.png`, aucun pageerror.
-123 caractéristiques du catalogue : les adaptateurs effet/FM/Bonus partagent
  le même nom de base, différences d'unité existantes conservées.
- Recherche d'alias : po/portée632 résultats ; Dommages Poussée/Do Poussée266 ;
  Résistance Distance/Ré Distance20 ; points de vie/pv2558.
  Anciens synonymes et noms catalogue conservés, pas de perte d'indexation.
- C8a inchangé : DOM icône→valeur→label,12/700/1, pigments, Negative sur valeur,
  % dans label, gaps4 et alignement. Aucun nouveau rôle UI.
- FM `viewportTabbable=false` conservé (tabindex−1 runtime) ;
  liste d'exceptions clavier inchangée : Conditions / FM globale.

Screenshots inspectés, aucune
pageerror ni overlay Vite ; Tauri existant non manipulé. Cette QA navigateur
ne revendique pas une nouvelle validation optique native WebView2.

### Tests / gouvernance

- Registre :7/7, dont mapping55, fallback, unités, alias, anti-divergence AST des
  consumers, projection invocations et capacité réelle Roboto dark/light.
- Suite complète213/213, build/typecheck vert ; validate et strict :
 0 erreur stricte /691 legacy /14 dynamic unresolved ; boundaries et gouvernance verts.
- Aucune baseline, fingerprint ou allowlist modifiée.
- Sous-agent Luna/high READ-ONLY : revue indépendante des consumers, utile pour
  identifier tooltips, messages Conditions et couplage nom/icône des invocations.
  Preuves relues par le main ; aucun choix DA ni écriture délégué.
- Roadmap SHA-256 préservé :
 `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
  UI `a15419b88cbf13ad20799514756ecdcae171be31` inchangée.
  **DOCUMENTATION_DRIFT_PENDING OUI** ; aucun staging/commit/push.
- NEXT : reprendre les autres points Search encore ouverts sous mandat distinct ;
  ne pas confondre clôture du registre C8b et promotion COVERED de Search.

## Y. Effets d'arme à 179 px — inventaire conservé, prototype ANNULÉ

**Prototype rejeté puis annulé le 9 septembre 2026. Aucun candidat actif.**
Les mesures factuelles ci-dessous sont conservées ; la suite autorisée est
l'audit des libellés seulement en Z. S1/C8a, registre C8b, C5/C6/C7, filtres, host Search, Liquid,
Bonus et Conditions inchangés. UI a15419b88cbf13ad20799514756ecdcae171be31.
HEAD BuildPlanner a0a9a851c0f3bd22322f97743b454d75bfa45003 ; 29 fichiers déjà
dirty/non suivis avant cette passe, staging vide. Aucun checkpoint ici.

### Corpus, projection, DOM

Corpus réellement atteignable : 4 093 items Search, dont 769 armes ; 757 ont
au moins une ligne d'arme et 12 n'en ont pas. Total 1 310 lignes : 1 213 plages,
97 valeurs fixes, zéro valeur absente et zéro suffixe pourcentage dans cette
section sur le corpus actuel. 276 armes combinent plusieurs éléments.

| Libellé rendu | Lignes | effectId |
| --- | ---: | --- |
| Dommages Neutre | 441 | 100 |
| Dommages Feu | 152 | 99 |
| Dommages Terre | 80 | 97 |
| Dommages Eau | 116 | 96 |
| Dommages Air | 132 | 98 |
| Dommages du meilleur élément | 8 | 2822 |
| Vol Air | 51 | 93 |
| Vol Eau | 73 | 91 |
| Vol Neutre | 49 | 95 |
| Vol Feu | 61 | 94 |
| Vol Terre | 30 | 92 |
| Vol du meilleur élément | 2 | 2828 |
| Soins Feu | 31 | 108 |
| PA | 47 | 101 |
| PM | 12 | 127 |
| Vole PM | 5 | 77 |
| Repousse de case | 13 | 5 |
| Avance de case | 1 | 1042 |
| Attire de case | 5 | 6 |
| Vole Kamas | 1 | 130 |

Sources : `App.vue`, `itemWeaponEffects`, `weaponEffectLabel`,
`weaponEffectDisplayAmount`, `weaponEffectIcon`, puis `searchRichChoice` et
`SearchRichItemCard.vue`. Le formatter conserve les plages `a à b`, valeurs
fixes, signes (dont `-2 à -3 PA`) et suffixes éventuels ; aucun changement.
Les définitions d'effet fournissent les libellés, pas le registre des stats S1.
Six lignes n'ont pas d'image : cinq Attire de case et une Vole Kamas ; le point
décoratif existant est conservé. Pas de chantier assets ni de nouvel arrêt Tab.

Critique : 733 armes ont une information de chance/bonus dans Informations,
pas une seconde plage de dégâts calculée. Exemple Mauvaise Pioche :
`Critique : 5% (+4 Dommages)`. Dix armes ont des paragraphes Effets spéciaux,
distincts des 1 310 lignes ; Crocobur conserve intégralement son paragraphe.
Ni critique, ni descriptions, ni libellés métier ne sont réécrits.

DOM restauré : grille `img|bullet → span(strong(plage) + espace + libellé)`.
Le texte est inline, autorisé à wrapper ; l'élément de dégâts n'est pas S1.
Typo héritée Contenu UI multiligne 12/700/1.5 (18 px), chiffres tabulaires,
pigment principal, Negative existant sur la ligne entière ; pas de changement
de cette sémantique non-S1. L'icône mesure 18 px mais n'impose pas la typo.

### Mesures avant / cause exacte

Edge headless isolé, Roboto effectivement chargé, CSS/DOM réels. Carte 179,
insets 15 + 15 : ligne utile 149 ; icône 18 + gap 4 ; piste texte 127.
Aux cartes 243/371, ligne utile 213/341 et piste texte 191/319. Grille dix
colonnes et gap 8 inchangés. Mesures par Range sur les caractères, pas seulement
scrollWidth : aucun overflow horizontal, crop, collision ou plage cassée avant.
Le symptôme humain de Mauvaise Pioche est reproduit comme un mauvais découpage :
`10 à 13 Dommages` puis `Eau` seul, pas comme du texte hors de la carte.

| Témoin | Valeur px | Libellé px | Total monoligne avec icône/gap px |
| --- | ---: | ---: | ---: |
| Mauvaise Pioche : 10 à 13 / Dommages Eau | 39,9375 | 84,171875 | 149,078125 |
| Crocobur : 41 à 60 / Dommages du meilleur élément | 39,9375 | 171,515625 | 236,421875 |
| Arc Hétype : 51 à 100 / Soins Feu | 46,8125 | 52,875 | 124,671875 |

Total mesuré sur la chaîne assemblée plus 22 px ; les largeurs isolées sont
arrondies au 1/64 px et leur somme peut différer de 1/64 px. L'espace natif vaut
2,984375 px avec `white-space:pre` pour la mesure. La première sonde d'espace
isolé collapsait à zéro : ses totaux théoriques sont écartés, pas les mesures
de wrap/overflow sur DOM réel. Mauvaise Pioche manque donc de moins de 0,1 px
pour tenir sur une seule ligne dans l'ancien rendu.

La plage la plus large est `51 à 100` (Arc Hétype), seulement 46,8125 px :
ce n'est pas une piste numérique trop étroite. Cause dominante : combinaison
plage + libellé dans 127 px ; le plus long libellé seul dépasse aussi cette piste.
Aucune preuve d'information redondante à supprimer dans le formatter.

### Contrat existant / limite de portée

**AUCUN CAS COVERED ÉQUIVALENT** trouvé. `dense-stat-line`/`dense-stat-readout`
portent une caractéristique simple, pas ces plages, unités et libellés d'arme.
Les anciennes `.equipment-effect-row` / `.weapon-effect-row` sont legacy,
avec typographies/grilles/ellipsis différentes : pas une référence certifiée.
Les fondations typo et micro-gap sont réutilisables, pas une composition complète.

La tentative de regroupement plage/libellé est annulée sur décision humaine.
Les hunks Vue/CSS et le test créé uniquement pour ce prototype sont retirés.
Aucune solution de remplacement n'est active. Les mesures avant ci-dessus
restent factuelles ; aucune validation du prototype n'est conservée comme contrat.

## Z. Annulation ciblée puis audit des libellés d'arme — 9 septembre 2026

### Preuve d'annulation

Aucun fichier restauré globalement. Retrait du wrapper et des classes weapon,
du regroupement flex/nowrap, du micro-gap ajouté entre valeur/libellé et de
l'attribut aria-hidden ajouté à l'image ; retour au DOM d'avant tentative.
Suppression du seul fichier ajouté `tests/search-weapon-layout.test.ts`.
Les fichiers préexistants retrouvent exactement leurs SHA-256 pré-prototype :

- `SearchRichItemCard.vue` :
  `909F6F6AE8DE188CB6E0BFDF171CE82ACE15CAED7C9B71B610431C886CFDF345`.
- `src/style.css` :
  `237A01538BC734227D1A1358E9504081A4BED973D4CC048A683AAB11EC679B1E`.

C'est une preuve byte-exacte de conservation de tous leurs changements
antérieurs, pas une restauration depuis HEAD. Aucun formatter, registre,
catalogue, C8, UI ou autre produit n'a été modifié dans cette annulation.

### Source / inventaire actuel

Relevé après chargement complet du catalogue, dans une session navigateur isolée.
769 armes, 1 310 lignes, 20 libellés ; les couples item/valeur/libellé sont
identiques à l'inventaire avant prototype. Les occurrences comptent les lignes,
pas les items distincts : un item peut porter plusieurs lignes identiques.

Pipeline réel inchangé :
`item.effects[].effectId → effectDefinitionById → definition.description
→ weaponEffectLabel → itemWeaponEffects → searchRichChoice → SearchRichItemCard`.

`weaponEffectLabel` retire #1/#2, le template de plage et les directives {{…}},
le tiret initial éventuel, réduit les espaces et capitalise la première lettre.
`weaponEffectDisplayAmount` produit séparément la valeur/plage et ses signes.
La source commune est la définition d'effet du catalogue chargé ; la copie
`%LOCALAPPDATA%/DofusCompanionData/catalog/effects.json` a été lue seulement.

Dans le tableau, R signifie exactement `#1{{~1~2 à }}#2` ;
N signifie `-#1{{~1~2 à -}}#2`. Ce sont des abréviations documentaires, pas
des noms ou templates ajoutés au produit.

| Famille | Libellé visible exact | Source description / effectId | Occurrences | Exemple réel | Classe |
| --- | --- | --- | ---: | --- | --- |
| Dégâts élémentaires | Dommages Neutre | R dommages Neutre /100 |441|Aiguille de Psikopompe32244|B|
| Dégâts élémentaires | Dommages Terre | R dommages Terre /97 |80|Arc de Wulan24031|B|
| Dégâts élémentaires | Dommages Feu | R dommages Feu /99 |152|Arc corrompu19270|B|
| Dégâts élémentaires | Dommages Eau | R dommages Eau /96 |116|Mauvaise Pioche1439|B|
| Dégâts élémentaires | Dommages Air | R dommages Air /98 |132|Arc Volkorne19986|B|
| Dégâts adaptatifs | Dommages du meilleur élément | R dommages du meilleur élément /2822 |8|Crocobur20353|B|
| Vol de vie | Vol Neutre | R vol Neutre /95 |49|Arc du Chalœil17681|B|
| Vol de vie | Vol Terre | R vol Terre /92 |30|Baguette des égarés15779|B|
| Vol de vie | Vol Feu | R vol Feu /94 |61|Baguette de Malléfisk15216|B|
| Vol de vie | Vol Eau | R vol Eau /91 |73|Arc de Koutoulou18012|B|
| Vol de vie | Vol Air | R vol Air /93 |51|Aiguille de Psikopompe32244|B|
| Vol de vie adaptatif | Vol du meilleur élément | R vol du meilleur élément /2828 |2|Ciseaux du Destin20354|B|
| Soin | Soins Feu | R soins Feu /108 |31|Arc Hétype11755|B|
| Perte de ressource | PA | N PA /101 |47|Arc corrompu19270|B|
| Perte de ressource | PM | N PM /127 |12|Aiguille de Psikopompe32244|B|
| Déplacement cible | Repousse de case | Repousse de #1 case{{~ps}} /5 |13|Corne de Chasse31790|C|
| Déplacement lanceur | Avance de case | Avance de #1 case{{~ps}} /1042 |1|Ferveur d'Amayiro32163|C|
| Déplacement cible | Attire de case | Attire de #1 case{{~ps}} /6 |5|Fureur de Gargandyas31787|C|
| Vol de ressource | Vole PM | Vole R PM /77 |5|Griffes de la Déchireuse31759|C|
| Vol monétaire | Vole Kamas | Vole R Kamas /130 |1|Kamapêche10829|C|

Aucune variante concurrente pour un même effectId dans la section actuelle :
un effectId, une description, un libellé. Les cinq éléments ne sont pas des
variantes rédactionnelles concurrentes ; « meilleur élément » est un effet
adaptatif distinct. Les informations de critique et paragraphes spéciaux ne
sont pas des libellés de cette section, inventaire séparé conservé en Y.

### Comparaison sémantique, pas assimilation à S1

- Toutes ces lignes sont des effets d'arme, **aucune n'est une caractéristique
  simple S1** : characteristic=-1, sauf Vole Kamas=0. Le filtre actuel exclut
  characteristic>0. Un même mot PA/PM ne transforme pas une perte de ressource
  en total du personnage.
- `characteristicLabels.ts` canonise `waterDamageBonus → Do Eau`, etc. :
  ce sont les bonus élémentaires du personnage, pas les dégâts de base de
  l'arme. Ses alias de recherche « Dommages Eau », etc. ne sont pas des noms
  d'effet canoniques et ne doivent pas servir à réécrire les armes.
- `healBonus → Soins` désigne une caractéristique bonus, différente d'une
  ligne de soins rendus. « Soins Feu » vient de l'effet108, pas d'une variante
  concurrente du registre. Aucune raison canonique de supprimer Feu ici.
- Les IDs91–95/2828 sont aussi identifiés comme vol de vie dans
  `SpellSimulator.vue:LIFE_STEAL_EFFECT_IDS`. Le nom de famille « vol de vie »
  existe dans SPELL_RULEBOOK ; il ne prescrit pas un libellé de carte Search
  qui remplacerait automatiquement « Vol Air/Eau/etc. ».
- Pour PA/PM, SPELL_RULEBOOK décrit les pertes comme `- 2 PM`, `- 3 PO`,
  et non des dégâts. Le vocabulaire PA/PM est cohérent ; la provenance Search
  reste la description d'effet. La catégorie de section actuelle n'est pas
  réorganisée dans cet audit.
- Les déplacements possèdent un vocabulaire documenté dans SPELL_RULEBOOK
  §Déplacements : cible « Repousse / Attire », lanceur « Recul / Avance »,
  avec le nombre de cases. `MOVEMENT_EFFECTS` réemploie Repousse/Attire/Avance
  pour les mêmes IDs5/6/1042. Ce précédent lexical n'autorise ni migration du
  layout Search ni promotion d'une composition de ligne d'arme.
- Aucun registre canonique unique des libellés d'arme n'a été trouvé. Le package
  UI n'est pas propriétaire de ce vocabulaire métier.

### A/B/C/D et décisions restantes

**A :** aucun libellé d'arme n'est déclaré ici canonique par promotion.
PA/PM et les termes de déplacement ont des précédents documentés, mais leur
projection Search ne consomme pas un contrat lexical commun d'arme.

**B :** les quinze libellés dégâts (six), vol de vie (six), soins, PA et PM :
vocabulaire métier local, source unique par effet, cohérent entre les armes.
1 285 occurrences. Ni leur longueur ni leur différence avec « Do Eau » S1
ne prouvent une divergence. Pas de renommage requis par cet audit.

**C :** cinq libellés, 25 occurrences : Repousse de case, Avance de case,
Attire de case, Vole PM, Vole Kamas. Le problème est précis et préexistant :
le helper traite comme suffixe une phrase dont le nombre était au milieu.

- source `Repousse de #1 case{{~ps}}`, Corne de Chasse2 :
  rendu `2 Repousse de case` ; place du nombre et pluralisation perdue.
- source `Avance de #1 case{{~ps}}`, Ferveur1 :
  rendu `1 Avance de case` ; le libellé laisse « de case » sans son nombre.
- source `Attire de #1 case{{~ps}}`, Jugement de Thanatena2 :
  rendu `2 Attire de case` ; même problème et pluralisation perdue.
- source `Vole R PM`, Griffes1 : rendu `1 Vole PM`, verbe extrait d'une
  phrase et placé après le nombre ; différent du nom de famille « Vol… ».
- source `Vole R Kamas`, Kamapêche : rendu `21 à 30 Vole Kamas`,
  même décomposition de phrase. Ce n'est pas un effet de vol de vie.

Ces différences portent sur la formulation complète valeur + libellé, pas
sur une hypothèse de bug des calculs. Les mots restent identiques d'une arme
à l'autre pour chaque effet ; l'incohérence vient de la projection du template.

**D :** la formulation cible de ces cinq C nécessite une décision humaine.
Aucun nom de remplacement ni règle de syntaxe n'est choisi dans cette passe.
D qualifie l'arbitrage restant ; les textes actuellement rendus restent C.
Pas de correction produit, de formatter, de valeur, de layout ni de wrap.

### Validation après annulation

- Search ciblé11/11 + registre C8b7/7 =18/18.
- Suite pertinente exécutée intégralement :213/213.
- Build/typecheck OK ; avertissements connus de chunks/imports seulement.
- Strict0 / legacy691 / dynamic14 ; boundaries OK.
- Retour DOM/hauteurs de Mauvaise Pioche : carte179×309, ligne149×36,
  texte `10 à 13 Dommages Eau`, ancien wrap (« Eau » seul) retrouvé.
- Page BuildPlanner sur5175, chargement achevé, aucun overlay Vite ni pageerror ;
  zéro marqueur du prototype. Aucun contrôle du bureau ou nouvelle capture native.
- Les 1 310 couples item/valeur/libellé correspondent à l'inventaire précédent.
- Aucun sous-agent : annulation ciblée et lecture séquentielle d'un helper unique.
  Skills frontend-testing-debugging/playwright : preuve runtime de retour,
  Browser plugin absent, Playwright existant sans installation.
- Roadmap conservée byte-identical, drift toujours OUI ; UI inchangée.
- NEXT : décision sur les libellés uniquement ; aucune recomposition active.

## AA — C9 : effets d'arme, projection décidée sans recomposition (10 septembre 2026)

### Portée / provenance

Mandat C9 humain : valeurs/plages principales, libellés secondaires,12/700/1 ;
abréviations élémentaires, retraits et déplacements précisés ci-dessous.
Le prototype de regroupement retiré en Z n'est pas réintroduit. Le seul ajout
au helper historique `itemWeaponEffects` expose son effectId : ni formatter,
ni libellé des cartes équipées, ni valeurs, ni catalogue source ne changent.
`searchWeaponEffect.ts` est une projection Search bornée par effectId, sans
patch par itemId, distincte du registre de caractéristiques C8b.

### Contrat de ligne / couches A/B/C/D

- A : `dc-dense-data-value` / `dc-dense-data-label` réutilisent Content UI
  12/700/1, gris principal245/005 et secondaire165/045 ; valeurs tabulaires.
  Icône18 via `--dc-data-icon-track-size-dense`, gap icône/texte4 via
  `--dc-dense-inline-gap`, rythme vertical4 via `--dc-dense-row-gap`.
- B : Search conserve sa grille deux pistes18 + texte résiduel et le flux
  inline valeur, espace, libellé. Pas de piste numérique fixe ajoutée ; pas
  de flex/groupement/nowrap/word-break nouveau. L'espace typographique interne
  existant est conservé (pas de nouveau gap imposé à ce flux inline).
  Seules les lignes décidées sont centrées structurellement et passent à
  line-height1 ; ligne18 par l'icône, texte12. Carte intrinsèque inchangée.
- B : icônes décoratives (`alt=""`). Retrait/déplacement fournissent une phrase
  accessible complète via le sr-only existant et masquent uniquement le texte
  visuel abrégé à l'accessibilité, sans nouveau focus/contrôle.
- C/D restants : formulations `Vole PM` / `Vole Kamas` préservées, décision
  future requise. D : abréviation éventuelle des motifs adaptatifs, non décidée.
  Search reste NON COVERED ; aucune promotion du contrat d'arme dans UI.

### Décisions appliquées / occurrences

| Famille | Effect IDs | Rendu C9 | Occurrences |
|---|---|---|---:|
| Dégâts élémentaires |100/97/99/96/98|Do Neutre/Terre/Feu/Eau/Air|921|
| Vol de vie |95/92/94/91/93|Vol Neutre/Terre/Feu/Eau/Air conservés|264|
| Soins |108|Soins Feu conservé|31|
| Retrait |101/127|`-1 PA`, `-2 PM` etc., neutres, valeur source intacte|59|
| Déplacement |5/6/1042|`N case/cases` + icône d'action|19|

Retraits : assets Sorts `pa.png` / `pm.png`, textes accessibles `Retire 1 PA`
ou `Retire 2 PM`. ID77 est un vol, PAS un retrait : pas de reclassification.
Repousse5→`dmgPoussee.png`, Attire6→`attirer.png`, Avance1042→`dmgPoussee.png`
déjà démontré par `SpellSimulator.vue` MOVEMENT_EFFECTS. Singulier pour1,
pluriel sinon ; accessible `Repousse de 2 cases`, `Avance de 1 case`.
Le chargement des icônes Search inclut les fichiers de cette projection.
Sans URL d'asset, le mouvement conserve sa description antérieure : l'action
n'est jamais supprimée au profit d'une icône absente.
Téléporte4→`teleporter.png`, Échange8→`echanger.png` réutilisés comme mappings
d'icônes, zéro occurrence dans le corpus d'armes actuel : aucun texte inventé.

### Capacité et témoins réels

Edge isolé,1920×1080,Roboto700 chargé ; vrai composant Vue, mêmes feuilles CSS.
769 armes,1 310 lignes ;1 294 décidées et16 laissées intactes.

| Carte | Ligne / texte après icône+gap | Standard sur1 ligne | Standard coupé / crop / overflow | Non décidées multiligne |
|---:|---:|---:|---:|---:|
|179|149 /127|1 294|0 /0 /0|10|
|243|213 /191|1 294|0 /0 /0|7|
|371|341 /319|1 294|0 /0 /0|0|

Les dix témoins demandés sont rendus à179 : Mauvaise Pioche `10 à 13 Do Eau` ;
Crocobur adaptatif conservé + `6 à 9 Vol Eau/Air` ; Arc corrompu `41 à 55 Do Feu`,
`-1 PA` ; Arc du Chalœil `20 à 25 Do Terre`, `16 à 20 Vol Neutre` ; Arc Hétype
`28 à 44 Do Neutre`, `51 à 100 Soins Feu` ; Corne de Chasse `48 à 56 Do Air`,
`2 cases` ; Ferveur d'Amayiro `1 case`, adaptatif conservé, `-1 PA` ;
Fureur de Gargandyas adaptatif conservé, `-2 PM`, `1 case` ; Griffes de la
Déchireuse `11 à 13 Do Eau/Vol Feu`, `1 Vole PM` conservé ; Kamapêche
`9 à 14 Do Neutre`, `21 à 30 Vole Kamas` conservé. Icônes chargées sur les10.

Cas restants : dégâts adaptatifs8 lignes, vol adaptatif2, vol PM5, Kamas1.
Les10 adaptatifs wrappent à179 ;7 dégâts adaptatifs wrappent encore à243 ;
aucun à371. Kamas et vol PM tiennent aux3 largeurs mais leur ordre grammatical
historique reste à décider. Aucun de ces16 textes/valeurs n'est renommé.

### QA / validation / reprise

- Tests ciblés Search/C9 :17/17, dont rôles/pigments/typographie en dark/light,
  trois largeurs, singulier/pluriel, retrait neutre, fallback asset, non-décidés.
- Suite complète :219/219, aucune régression signalée.
- Build/typecheck OK ; strict0/legacy691/dynamic14, boundaries et governance OK.
- Runtime : aucune pageerror, aucune valeur changée ; clic Mauvaise Pioche
  équipe et ferme Search dans le profil navigateur éphémère uniquement.
- Tauri relancé directement en mode DEV protégé Sync/updater ; fenêtre
  BuildPlanner et WebView2 actifs, Vite/HMR5175 conservé. Pas de prise de contrôle
  du bureau. Pas de port CDP natif exposé : positionnement natif sur les témoins
  et validation optique restent humains, distincts de la QA Edge isolée.
- Skills frontend-testing-debugging / playwright : parcours et mesure isolés,
  pas de plugin Browser disponible. Aucun sous-agent : travail local séquentiel.
- C8/S1, characteristicLabels, géométrie Search, autres C, UI, données sources,
  roadmap préexistante préservés. DOCUMENTATION_DRIFT_PENDING OUI.
- NEXT : validation humaine C9, aucun renommage ni recomposition des cas restants.

## AB — C9 : prototype piloté par l'icône (10 septembre 2026)

### Décision et périmètre

Le nouveau mandat humain remplace les labels candidats de AA. Le prototype
reste local à Search, NON COVERED, en attente de validation perceptuelle.
Seule `searchWeaponEffect.ts` change côté produit : DOM, CSS, valeurs/plages,
géométrie dix colonnes, C8/S1, autres consumers et UI sont byte-identiques.
Les tests C9 et les trois sources de statut/audit accompagnent la projection.
Pas de nouveau layout, wrap, espacement, matériau ou rôle typographique.

### Grammaire visible / accessible

| Motif | Visible | Accessible | Source / occurrences |
|---|---|---|---|
| Cinq dégâts élémentaires |R Dommages|R Dommages + élément|100/97/99/96/98 ; 921|
| Dégâts adaptatifs |R Dommages|R Dommages du meilleur élément|2822 ; 8|
| Cinq vols de vie |R Vol|R Vol + élément|95/92/94/91/93 ; 264|
| Vol adaptatif |R Vol|R Vol du meilleur élément|2828 ; 2|
| Soins |R Soins|R Soins Feu|108 ; 31|
| Retrait PA/PM |R signé PA/PM|Retire R absolu PA/PM|101/127 ; 59 ; inchangé|
| Vol PA/PM |R positif Vol PA/PM|Vole R PA/PM|84/440 PA : 0 ; 77 PM : 5 ; 441 PM : 0|
| Vol Kamas |21 à 30 Vol Kamas|Vole 21 à 30 Kamas|130 ; 1|
| Déplacements |N case/cases|action complète inchangée|5/6/1042 ; 19|

R est exactement la valeur/plage existante, jamais recalculée. Les définitions
locales 84/440 et 77/441 portent explicitement « Vole ... PA/PM » : pas
d'assimilation au retrait et pas de signe négatif ajouté. Les effets hors
mapping restent inchangés. Sans URL d'icône, les labels élémentaires/adaptatifs,
soins et Kamas restent complets : ne pas perdre une information portée par
une image non disponible. Le mécanisme sr-only/aria-hidden existant suffit.

### Assets et provenance démontrée

- `neutre.png`, `terre.png`, `feu.png`, `eau.png`, `air.png` : mapping élémentaire
  de `weaponEffectIcon`, mêmes ressources déjà employées par SpellSimulator.
- `multiElement.png` : branche « meilleur élément » de `weaponEffectIcon`
  et `SpellSimulator.damageIconFile`. Fichier local4633 octets ; SHA256
  `B16CF8EB2201E8D92B1BE3F88F4E5DFB3A65475579251D030490FBBC1A94DE1C`.
- `kama.png` : branche Kamas déjà présente dans `weaponEffectIcon` ; fichier
  local4231 octets, SHA256
  `34C50B586248FA652F8F533710C2ABC3A4803D47844F84E6CDD695670DD6C69D`.
- Le manifeste commun `catalog/effect-icons.json` référence leurs sources
  `https://dofusdb.fr/icons/effects/multiElement.png` et
  `https://dofusdb.fr/icons/effects/kama.png`. Ces URLs documentent la provenance,
  elles ne sont PAS introduites dans le runtime Search. Aucun appel DofusDB
  ni téléchargement nécessaire ; aucune écriture dans le stockage partagé.
- Soins : l'effet108 décrit explicitement `soins Feu`, les31 occurrences
  d'arme ont elementId2. Le prototype consomme `feu.png` pour porter cet élément
  et « Soins » pour la nature. `soin.png` existe dans SpellSimulator, mais sa
  croix générique ne porte pas l'élément Feu ; aucune icône combinée inventée.
- `pa.png` / `pm.png` existants pour les ressources. Repousse/Attire/Avance
  inchangés ; icônes18, textes accessibles et labels case/cases préservés.
- Lecture seule via `loadEffectIcons` → commande Tauri `read_shared_effect_icons`
  ou endpoint DEV existant ; pas de nouvel emplacement d'asset/cache.

### Capacité et QA

Vrai composant Vue rendu sur les769 armes /1 310 lignes, Roboto700 chargé,
styles et géométrie courants. Les7 témoins demandés plus les3 mouvements de AA
sont contrôlés, avec toutes leurs images d'effet chargées et textes accessibles.
Les cinq éléments sont représentés ; vol PA absent du corpus, testé unitairement.

| Carte | Ligne / texte utile | Wrap avant AA | Wrap candidat AB | Overflow / crop / label isolé |
|---:|---:|---:|---:|---:|
|179|149 /127|10|0|0 /0 /0|
|243|213 /191|7|0|0 /0 /0|
|371|341 /319|0|0|0 /0 /0|

1 310/1 310 valeurs/plages byte-identiques ; aucune perte de description
accessible. Les19 déplacements restent identiques hors URLs blob éphémères.
Texte standard12/700/1, valeur tabulaire principale, label secondaire ;
icône18 et gaps existants conservés. Plus grande étendue textuelle104,21875px
pour127px disponibles à179, soit22,78125px de réserve, sans nouvelle règle CSS.

- Ciblés Search/C9 :18/18 ; suite complète220/220 ; build/typecheck OK.
- Strict0 / legacy691 / dynamic14, boundaries, governance et diff OK.
- QA Playwright/Edge isolée : identité BuildPlanner sur5175, contenu chargé,
  pas d'overlay d'erreur ni pageerror ; clic Mauvaise Pioche équipe puis ferme
  Search uniquement dans ce contexte éphémère. Aucun build utilisateur modifié.
- Tauri19116 et Vite/HMR5175 restent ouverts, sans relancement ni prise de contrôle
  du bureau. Le positionnement natif sur les témoins et l'optique WebView2 restent
  humains ; les captures Edge ne sont pas présentées comme captures Tauri.
- Aucun sous-agent : projection locale séquentielle ; skills frontend-testing-
  debugging/playwright pour QA isolée, Browser plugin absent.
- Roadmap conservée byte-identical, DOCUMENTATION_DRIFT_PENDING OUI.

NEXT : validation humaine de cette grammaire C9 ; aucune promotion automatique.

## AE — Characteristic Field Button local autorisé — 10 septembre 2026

Cette section supplante le blocage de AD, résolu explicitement par l'humain.
Exception limitée au prototype, révocable, NON canonique / NON COVERED :
contour `--success` numérique, `--dc-danger` exclusion, sans changement de fond.
DcAction garde géométrie34, rayon, matière, pressed, transitions et focus ;
son focus-visible commun reste prioritaire sur les contours d'état.
Valeur superposée : rôle dense principal/tabulaire, Negative si <0.
Aucun nouveau token ou modification du package UI. Retirer les règles de contour
locales avec le prototype ou lors d'une future standardisation autorisée.

Géométrie réellement rendue en Edge isolé à1920×1080 : Search x449→1471,
1022×34 ; grille x29→441,412×244 ; gap8,52 boutons34×34,10 colonnes.
Ordre/répartition comparés au tableau existant, aucune duplication/perte.
Largeur grille dérivée par10×34+9×8 (pas de seconde capacité indépendante).
Tous les sommets mesurés sont entiers, résiduel0. Inset14 + réserve Liquid1
conservés. Les commandes thème/filtres34 sont à droite de la barre avec gap8 ;
X34 reste en bout de header. Filtres fermés : barre1034×40 inchangée.
Les catégories de caractéristiques ne sont plus rendues ; ancien CSS/helper et
menu familles/niveau laissés en place, sans nettoyage ni refonte.

Machine d'état : neutre/exclusion portent null, numérique peut porter0 ou une
valeur négative. Clic neutre→exclusion→neutre ; clic numérique efface le filtre.
La molette réutilise exactement `acceleratedWheelStep`; aucune accélération ni
temporisation supplémentaire. Franchissement de zéro arrêté à0, prochain cran
autorise le passage. Valeurs runtime accélérées1,2,3,4,6,8,10,12,15,18.
Le vert reste un minimum (maximum préexistant conservé), jamais une égalité.
Exclusion réutilise `itemSearchStatValue` : une valeur finie, y compris0,
signifie présente ; null signifie absence selon le modèle visible existant.
Le prototype autorise les seuils signés aussi sur le filtre Arme de chasse,
dont la présence reste modélisée1/null ; ni nouveau calcul ni remapping.

QA : clic/reset, Enter/Space, molette depuis neutre/exclusion, signe, minimum0
actif, rejet des absences en numérique, exclusion des présences, reset global,
accélération et detent PASS. Nombre accessible annonce caractéristique/état/
minimum/instructions ; icône décorative, aucun input ni édition numérique clavier.
`-120` mesure25,390625px et reste dans la coque34 ; contour vert et texte Negative.
Fond sombre mesuré identique rgb(24,24,24) en neutre/numérique/exclusion.
Renvoi Stalak : image chargée identique au filtre. Pas d'erreur JS/Vite.
La lisibilité perceptuelle de l'icône sous le nombre et le confort de molette
restent à valider humainement dans Tauri ; pas de prise de contrôle du bureau.

Tests ciblés19/19, suite228/228, build/typecheck PASS ; validate/strict0,
legacy691/dynamic14, boundaries/governance/diff PASS. Aucun ancien test,
baseline, fingerprint ou allowlist affaibli. La formule de grille évite une
collision avec l'interdiction globale historique du littéral412px (équipement).
Pas de délégation supplémentaire : implémentation/QA locale séquentielle.
Skills frontend-testing-debugging/Playwright : Browser plugin absent, Edge isolé.
UI et roadmap inchangées ; aucun staging/commit/push. Tauri/Vite5175 conservés.

## AD — Précontrôle du prototype filtres et restauration Renvoi — 10 septembre 2026

Le prototype n'est pas encore appliqué. À1920, header utile x29→1891 (1862px).
Une barre centrée1050 laisse398px pour une grille412 après gap8 : déficit14.
La largeur1022 est désormais validée humainement ; les autres décisions du
mandat restent acquises, y compris hauteur34, états none/numeric/exclusion,
accélération existante et arrêt à zéro. Aucun CSS/layout/état de filtre changé.

Blocage de provenance : les filtres Search actuels consomment `--accent` bleu
(`src/style.css`, règles `.search-filter-button.active` et
`.item-search-filter-type.active`), sans contour vert/exclusion existant.
`--success` existe comme pigment applicatif historique, mais n'est pas ce
contrat de filtre. UI expose seulement `FrostSemanticState = 'danger'` ;
Danger teinte aussi le fond. Aucun nouvel état stable ni contour local ajouté.
Une décision explicite de contrat/exception locale est nécessaire avant ce
nouveau rendu ; UI reste inchangée, Search reste NON COVERED.

Renvoi, correction indépendante autorisée : `STAT_ICON_FILES.reflectDamage`
désigne `tx_return.png`, présent dans `icons/characteristics`, pas dans
`icons/effects`. `effectIconUrl` consultait uniquement le second cache.
Pour cette seule entrée, il réutilise maintenant `overviewIconUrl`, déjà utilisé
par les filtres. Pas de nouvel asset, label, source de données ou layout.
QA Edge headless isolée sur5175 : Bouclier du Stalak18715, ligne15 Renvoi,
image chargée32px intrinsèques, URL identique au filtre, aucune pageerror/Vite.
Ciblés12/12, suite221/221, build/typecheck PASS ; strict0, legacy691,
dynamic14, boundaries, governance et diff PASS. Tauri laissé ouvert.
Luna/medium READ-ONLY a confirmé séparément le mapping/cache ; le main a
vérifié la preuve et borné la correction à Renvoi. Roadmap byte-identical,
DOCUMENTATION_DRIFT_PENDING OUI ; aucun staging/commit/push.

## AC — Checkpoint Recherche riche — validation humaine du 10 septembre 2026

Le mandat humain de checkpoint valide l'état Recherche/consumers développé
depuis `a0a9a851c0f3bd22322f97743b454d75bfa45003`. Il autorise un commit ciblé
et un push BuildPlanner, pas une promotion de composition ni une nouvelle DA.
Il clôt l'attente perceptuelle C9 de AB ; ses preuves techniques restent valides.

| Point | État acquis dans ce checkpoint |
|---|---|
| C1 | Validé : micro-rythme dense4, heading→contenu8 ; anatomie actuelle C7 conservée. |
| C2 | Validé : titre complet en `type-label-ui-multiline`,14/800/1.5, wrap naturel. |
| C3 | Validé : tracking heading Quasar neutralisé selon le contrat applicable. |
| C4 | Validé : état vide, espacement possédé par le conteneur. |
| C5 | Inline-action et rendu texte acquis ; géométrie définitive du focus DIFFÉRÉE. Aucune exception Panoplie. |
| C6 | Fermé sur le corpus actuel : projection partagée des références item/sprites, sans modifier les données. |
| C7 | Fermé : host pleine zone, header interne/X, grille10 ; cartes179/243/371 aux1920/2560/3840, gap8 et reliquat0. Filtres hors certification. |
| C8a | Rendu S1 validé sur son périmètre : rôles denses, Negative sur valeur, % dans le libellé ; sans assimilation des armes. |
| C8b | Fermé sur les caractéristiques simples :55 noms par keyword, registre unique, unités/alias séparés, consumers migrés. |
| C9 | Validé : Dommages/Vol/Soins pilotés par l'icône, vols de ressources/Kamas distincts des retraits ; texte accessible complet, valeurs/plages et flux conservés. |

**Recherche demeure NON COVERED.** Les filtres Search restent NON COVERED,
leur géométrie/DA n'est pas certifiée. Le futur audit exhaustif de toute la
composition reste nécessaire avant toute promotion.

Le package, le lock et l'installation résolvent UI
`a15419b88cbf13ad20799514756ecdcae171be31` ; le dépôt UI reste inchangé.
Bonus Pano et Conditions conservent COMPOSITION COVERED et leurs preuves
ciblées wrap/focus/inset. Edge-fade n'a aucun Tab stop/ring de zone ; FM emploie
l'opt-out stable `viewportTabbable=false` du rail. Les exceptions clavier
Conditions / FM globale restent explicites, sans résolution dans ce checkpoint.

Les 30 fichiers Recherche/consumers incluent sources, repin, tests et quatre
documents de statut/audit. La roadmap Sync est exclue, reste non stagée et son
SHA256 doit rester `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
**DOCUMENTATION_DRIFT_PENDING OUI** ; aucune baseline/fingerprint/allowlist modifiée.
Ce checkpoint ne change aucun code produit supplémentaire : seule la reprise
documentaire est actualisée avant la validation fraîche et le staging ciblé.

Validation fraîche du checkpoint, avant commit :

- Ciblés101/101 : Search global/slot et carte, C6, registre/alias/capacité C8,
  C9, scroll/focus, Bonus, Conditions, FM, Liquid/layering et certification UI.
- `npm test` :220/220, aucun échec ni test ignoré.
- `npm run build` : typecheck et build PASS. Avertissements de regroupement
  d'imports Tauri et de chunks volumineux, sans erreur de compilation.
- `ui:validate` et `ui:validate:strict` PASS :0 strict,691 legacy,14 dynamic.
- `ui:boundaries`, `governance:check`, `git diff --check` PASS.

Les preuves runtime antérieures restent distinguées des vérifications exécutées
ici ; aucune nouvelle capture optique Tauri n'est revendiquée.

NEXT : chantier séparé des filtres Search, sous nouveau mandat. C5 focus demeure
différé ; audit exhaustif Search avant promotion COVERED. Ne rien commencer ici.

## Geometry — validation humaine et checkpoint canonique, 11 septembre 2026

Cette section décrit le checkpoint Geometry autorisé ; AC demeure le checkpoint
historique Recherche riche, antérieur à la nouvelle géométrie.
[Contrat, recertifications et provenance complète](../../docs/BUILD_GEOMETRY.md).

Le D typographique est résolu humainement : chaque métrique physique est
projetée depuis la référence UI non arrondie. Titre Label14/21 → 19/28 → 28/42,
pas 19×1.5 ni override local28. Les quatre rôles mono/multiligne sont testés.
**0 fraction structurelle sur6 192**, contre123 avant, y compris cartes Bonus,
mini-coques et cartes Search. Les fractions internes historiques hors Geometry
ne sont pas effacées pour embellir le compteur.

Runtime canonique sans V0→V5/DEV Geometry ; rapports expérimentaux préservés.
UI canonique commitée/poussée puis réellement installée :
`6c4c43407af0047df0036c42cd2a9941f646bc47`.
**UI_LOCAL_READY OUI / BUILDPLANNER_LOCAL_READY OUI / CANONICAL_UI_REPIN EFFECTUÉ**.
Package, lock, verrou installé et npm ls concordent ; plus de consommation locale.
135/141 fichiers dist byte-identical à la preuve locale ; six écarts uniquement
de scopes CSS catalogue/noms minifiés dus aux fins de ligne du checkout Git,
sans changement fonctionnel. Détail dans le contrat Geometry canonique.

Aux1920/2560/3840 : cartes192/256/384, quick64×32/85×43/128×64,
pistes36/48/72 ; texte réel `-9 999` de33.765625/45.015625/67.53125px tient.
51filtres/ordre11/11/15/14, detailed52, machine/clic/clavier/wheel/zero,
état partagé, Renvoi et pagination72→144 PASS.
Les deux headers Search possèdent leur contexte UI projeté : insets/gaps
résolus au bon facteur, sans doubler les projections.

Bonus/Conditions et autres anciens COVERED affectés sont recertifiés pour
les impacts de la migration (matrice de preuves dans le contrat Geometry).
Conditions a nécessité le raccord de son dériveur JS aux vrais insets/fonts UI,
cartes134 dérivées ; bibliothèque titre/Search32 et rack38.
Validation fraîche après vrai repin : ciblés81/81, suite BuildPlanner238/238
après migration des22 attentes/fixtures obsolètes ; UI101/101, builds/typechecks,
strict0, boundaries/governance/diff PASS. QA app isolée refaite aux quatre largeurs,
0/6192 fractions, puis Conditions/bibliothèque/panneaux aux trois références.
Legacy696/dynamic28 contre692/15 : +13 bindings de projection bornés, moins9
constantes retirées ; aucun changement de baseline/fingerprint/allowlist.

Search demeure **NON COVERED**. Quick filters : **B — LOCAL JUSTIFIÉ**, pas
primitive UI ni promotion Search. C5/detailed/iconographie/renderer/<1920 non rouverts.
Validation visuelle humaine Geometry et anciens consumers touchés acquise.
Rack Bibliothèque jugé trop haut, relation gaps/boutons dégradée : dette visuelle
non bloquante du futur chantier Bibliothèque, **non corrigée** dans ce checkpoint.
QA Edge isolée, pas contrôle du PC ; Tauri/Vite5175 laissés ouverts.
Roadmap byte-identical ; DOCUMENTATION_DRIFT_PENDING OUI.
NEXT après checkpoint : audit des fondations visuelles, **typographie → iconographie
→ rayons**, avant detailed filters et les autres sous-zones produit.
La passe de checkpoint ne commence aucun de ces travaux ; roadmap exclue du staging.

## SC2 — compact local, 12 septembre 2026

**ACTIF / HUMAN_VALIDATION_REQUIRED / NON COVERED.** Mandat SC2 repris après
validation humaine des deux D de preflight : fallback Conditions et condensation
du critique. B5 canonique local et le prototype SC1 restent actifs ; les sections
antérieures de ce rapport décrivent leurs checkpoints historiques, pas SC2.
UI/package/lock inchangés, toujours SHA6c4c434… avec le dist B5 local autorisé.

### Composition et provenance

- En-tête centré : image existante48, Heading14/900/20, métadonnée
  `Niveau {niveau} · {catégorie}` Body12/500/18, puis l'action Panoplie C5 intacte.
  Wrap naturel conservé ; Danger du niveau limité à son fragment.
- Les cinq headings visibles sont retirés, leurs `aria-label` restent.
  Corps : informations compactes, arme, stats, spéciaux, conditions ; blocs vides
  non rendus. `.search-rich-card__section + .search-rich-card__section` porte le
  bord supérieur : `--dc-material-border-width`1 et pigment neutre de liseré
  existant `--dc-gray-040-235` (dark40/light235). Ce n'est pas un nouveau token
  ou matériau. Gap contenu8 avant, padding contenu8 après ; bord1 non scalé.
- S1 et armes standard : DOM, texte, icônes, rôle/pigment, alignement et dimensions
  des fragments comparés avant/après, inchangés. SC1 conserve12/700/18 ;
  spéciaux conservés intégralement en Body12/500/18, sans heading.
- Sous-agents : aucun. Modification cohésive de la projection et de son rendu ;
  aucune branche indépendante utile. Main intégrateur, Fast non utilisé.

### Mini-grille d'arme

Les clés stables `cost`, `range`, `critical`, `casts` possèdent les colonnes1–4.
Assets réutilisés, déjà présents : `pa.png`, `po.png`, `critique.png`,
`dmgArme.png` (épée). Chargement explicite via le cache d'icônes existant pour
les armes visibles, sans Sync. Icônes décoratives ; cellule `role=group`,
`aria-label` et `title` conservent le libellé et la valeur source complète.
Une clé absente laisse son emplacement vide : ni zéro ni « illimité » inventés.
Les autres informations restent dans `choice.information`, sans rendu compact.

| Mesure | 1920 | 2560 | 3840 |
| --- | ---: | ---: | ---: |
| Carte extérieure | 192 | 256 | 384 |
| Intérieur disponible | 174 | 232 | 350 |
| Grille usuelle | 152 | 205 | 304 |
| Pistes usuelles | 4×32 | 4×43 | 4×64 |
| Gap horizontal / vertical | 8 / 8 | 11 / 11 | 16 / 16 |
| Box icône | 28×28 | 37×37 | 56×56 |
| Ligne valeurs | 18 | 24 | 36 |
| Hauteur du bloc | 54 | 72 | 108 |
| Grille portée maximale | 160 | 216 | 320 |
| Pistes portée maximale | 32/40/32/32 | 43/54/43/43 | 64/80/64/64 |

28 est le candidat SC2 temporaire explicitement autorisé, pas une fondation UI.
32 est une piste minimale locale, pas une capacité universelle. La portée
`20 à 21` de l'Arc de Mech Riorraw2341 mesure39.9375/53.234375/79.859375px :
une piste fixe32 ne suffirait pas à1920. Chaque piste utilise
`max(piste candidate projetée, ceil(largeur DOM de la valeur réelle))`.
Mesure après chargement de Roboto ; reads → computes → write idempotent.
Les gouttières de centrage et celles des icônes consomment la distribution
entière existante de Geometry, avec résidu éventuel d'un pixel dans les espaces.
Aucune modification de la stratégie Geometry globale ni reformat coût/portée.

Surface alpha visible dans les boxes28 à1920 : PA28×26.47, PO28×22.91,
Crit14.25×26.98, Arme24.95×24.44 (assets55×55 avec transparence intrinsèque).
Ces dimensions optiques ne sont pas des tracks structurels ni de nouveaux tokens.

### Critique : preuve corpus et préservation

Corpus réel :21748 items,4093 résultats d'équipement Search,769 avec informations
d'arme.733 cellules Critique,84 chaînes distinctes, toutes reconnues par la
projection bornée `critical`. Aucun format réel inconnu. La chance seule est
rendue ; tout format futur inconnu reste intact et est signalé par le résultat
`unrecognizedCritical`, sans extraction devinée.

- Crocobur20353 : modèle `10% (+7 Dommages)` → cellule `10%`.
- Crocobur20210/20213 : modèle `30% (+14 Dommages)` → cellule `30%`.
- Ciseaux du Destin20354 : `100%` compact tient.

Les769 modèles d'informations sont comparés avant/après : aucune valeur source
ni bonus détruit. Aucun formatter métier, fichier de corpus ou stockage modifié.

### Conditions : décision humaine appliquée

Sur4093 résultats Search :3491 sans condition ;602 conditionnés, dont451 aux
critères complètement reconnus et151 au résumé de repli (149 non parsés,
2 partiellement évalués). La détection réutilise le contrôle de couverture
existant, après retrait des seules parenthèses de groupement ; pas de nouveau
parser ni d'évaluation des critères PZ/Qa/BI/OS/Ps.

| Témoin | Affichage réel | État dans la fixture courante |
| --- | --- | --- |
| La crinière de Badoul66 | 1 condition | principal, satisfaite |
| Ailes du Chaos25221 | 2 conditions | principal, toutes satisfaites |
| Bélier de Gargandyas31788 | 1 condition | Danger, Vitalité évaluée échouée |
| La Baguette des Limbes180 | 3 conditions | Danger, Sagesse évaluée échouée |
| Crocobur20210/20213, PZ/Qa | Conditions | principal, inconnu seul |
| Couteaux sacrés15660, BI | Conditions | principal |
| Gelano Ankarton27284, OS | Conditions | principal |
| L'Ami Léhunui2367 / Ramoume2368, CW + Ps | Conditions | Danger seulement à cause du CW évalué échoué |

Le test unitaire couvre aussi un cas partiel dont la ligne connue réussit :
principal, jamais Danger du seul fait de l'inconnu. Jamais `0 conditions` pour
un item conditionné. Le résumé n'est pas une certification de réussite d'une
expression inconnue ; l'état principal ne signifie pas « succès vert ».

### Mesures avant / après à1920

Header mono sans panoplie :72→94 (image48, nom20, métadonnée18, deux gaps4).
Avec panoplie mono :94→116. Le titre deux lignes reste40 ; image48 inchangée.

| Témoin | Hauteur contenu SC1 → SC2 | Carte affichée SC1 → SC2 |
| --- | --- | --- |
| Crocobur20353 | 852 → 759 | 852 → 759 |
| La Baguette des Limbes180 | 570 → 389 | 736 → 662 |
| Dofus Tacheté7112 | 378 → 353 | 736 → 662 |
| Couteaux sacrés15660 | 242 → 209 | 852 → 759 |
| Gelano Ankarton27284 | 166 → 160 | 736 → 662 |

Les cartes continuent de s'étirer à la hauteur maximale de leur rangée : ne pas
confondre hauteur intrinsèque du contenu et hauteur extérieure affichée. Aucun
changement de grille de cartes ni de packing pour compenser cet effet existant.

### QA et limites

Navigateur Edge headless isolé, URL127.0.0.1:5175 ; Browser plugin absent,
fallback Playwright existant, aucune dépendance ajoutée ni contrôle du bureau.
20 mêmes témoins avant/après aux1920/2560/3840 :0/3144 fractions sur cartes,
headers, images, sections et cellules de mini-grille ;0 overflow de texte ;
0 changement des fragments S1/arme SC1 comparés. Les boîtes de glyphes et
l'action C5 intrinsèque ne sont pas assimilées à des pistes structurelles.
14 témoins supplémentaires aux deux thèmes et aux trois résolutions : portée
maximale, coût20PA, critique100%, sections absentes et conditions ci-dessus.
Compteur de séparateurs = max(0, blocs présents−1), vérifié sur chaque carte.
Gelano : bloc Conditions seul, aucun séparateur ; Couteaux : infos + Conditions,
un séparateur ; Crocobur : quatre blocs, trois séparateurs. Pas de h4 ni hr.
Action Panoplie réelle ouverte par clic aux trois résolutions, aucun équipement
ou import effectué. Recherche et données de test uniquement en mémoire isolée.

Aucune erreur JavaScript/pageerror ou overlay Vite. Les404 du pont DEV ont été
isolés : tentatives d'icônes `stat-icons` et JSON optionnel de modificateurs au
démarrage ; `effect-icons/tx_trap.png`, `tx_trapPercent.png`, `tx_return.png`
pendant Search (assets de ces filtres dans le cache characteristics). Ces chemins
préexistants ne sont pas modifiés par SC2. Les quatre assets ajoutés au rendu
compact sont effectivement chargés. Aucune réparation de données/Sync entreprise.
Build : avertissements préexistants de chunks et imports Tauri mixtes conservés.

Tests Search/arme/compact26/26, `vue-tsc --noEmit`, build, strict0 et boundaries
PASS. Legacy696→698, dynamic28→30 : uniquement les deux bindings de dimensions
SC2 `infoGridStyle` et placement de cellule/icône. Classés localement **B — LOCAL
JUSTIFIÉ** (grille mesurée entière), pas une nouvelle recette matérielle. Aucun
changement de baseline, fingerprint ou allowlist ; aucun autre finding nettoyé.

Tauri PID34108 conservé ; journal Vite confirme HMR App/SearchRichItemCard,
5175 HTTP200. La QA mesurée est celle d'Edge isolé, pas une certification optique
WebView2. **SC2 laissé actif pour le test humain dans l'application bureau.**

### Fichiers et suite

SC2 : `src/components/SearchRichItemCard.vue`, `src/compositions/searchCompactCard.ts`,
type d'information dans `src/compositions/searchRichChoice.ts`, câblage d'icônes
dans `src/App.vue`, `tests/search-compact-card.test.ts`, assertions SC2 dans
`tests/search-rich-choice.test.ts`, ce rapport, PROJECT_STATE et FRONTEND status.
Les hunks B5/SC1 préexistants sont conservés. UI, autres fichiers B5, stylesheet
global, package/lock et roadmap non modifiés par cette passe.
Roadmap SHA25649F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63.
DOCUMENTATION_DRIFT_PENDING OUI ; aucun staging/commit/push.

**NEXT historique : retour humain SC2 uniquement.**
Pas de satellites ni promotion de Search ou de la taille d'icône28.

## SC2.2B — portée compacte et cellules fixes36, 12 septembre 2026

**ACTIF / HUMAN_VALIDATION_REQUIRED / NON COVERED.** Cette section porte la
reprise actuelle ; SC2 ci-dessus est le témoin historique. B5/SC1/SC2.1 restent
la base hors des seuls deltas Weapon Info explicitement autorisés.

### Preflight avant écriture produit

Mesure DOM en Edge isolé, DPR1,1920, Roboto Bold réellement chargé,
12/700/18, chiffres tabulaires, letter-spacing normal.769 armes Search,
3037 informations visibles. Les portées candidates sont dérivées en mémoire
des `item.weapon.min_range/max_range`, sans modifier le corpus ni les formatters.
Si égales : valeur unique ; sinon U+2013 sans espaces.31 chaînes distinctes,
deux formes (valeur/plage), aucun format inattendu ni arme sans données weapon.

| Champ | Maximum rendu | Largeur exacte à1920 | Témoin |
|---|---|---:|---|
| Coût |20|13,78125|Pioche à usage unique26198|
| Portée |20–21|35,109375|Arc de Mech Riorraw2341|
| Critique |100%|29,53125|Ciseaux du Destin20354|
| Utilisations |1/2/3, ex æquo|6,890625|Aiguille de Psikopompe32244 notamment|
| Icône |piste dense|18|fondation publique existante|

Ancien `20 - 21` :38,234375px ; nouveau35,109375px ≤36 : **GATE36 PASS**.
36 est la cellule locale décidée, pas une capacité numérique S1 partagée.
Aucune réduction de fonte, gap, lettre ou carte. Tout changement futur du
corpus/formatter/typo impose ce preflight ; aucune croissance automatique de piste.

### Projection et structure

`SEARCH_WEAPON_INFO_BLOCK_REFERENCE = 36` est déclaré dans BuildPlanner Geometry,
projeté par le quantificateur existant en `--bp-geo-weapon-info-block`.
Une cellule contient son image et sa valeur ; sous-grille verticale existante
conservée. Suppression des mesures de texte cachées SC2/SC2.1 et du binding
individuel des anciennes colonnes. Les cellules présentes occupent des colonnes
contiguës ; leur grille entière est recentrée par `distributePixelRemainder`.
Icône : même fondation dense18, aucun nouveau choix18/28.

| Mesure runtime |1920|2560|3840|
|---|---:|---:|---:|
| Carte extérieure |192|256|384|
| Intérieur |174|232|350|
| Cellule fixe |36|48|72|
| Icône |18|24|36|
| Gap horizontal/vertical |8|11|16|
| Rangée icône préservée |28|37|56|
| Ligne valeur préservée |18|24|36|
| Hauteur bloc préservée |54|72|108|
| Grille4 blocs |168|225|336|
| Marges4 blocs gauche/droite |3/3|4/3|7/7|
| Grille3 blocs |124|166|248|
| Marges3 blocs gauche/droite |25/25|33/33|51/51|
| Plus grande valeur |35,109375|46,8125|70,21875|

Le résidu2560 de1px appartient uniquement aux marges ; les centres des cellules,
images et boîtes de valeurs sont exactement égaux, sans demi-pixel aux trois
résolutions. Les boîtes de glyphes intrinsèques ne sont pas des pistes structurelles.

### Présence et données préservées

Le producteur partagé `itemWeaponInformation` contient déjà le test raw
`critical_hit_probability > 0` ; il reste byte-identical.36 armes sans critique :
aucun bloc, icône, colonne réservée ou texte0% ajouté. Arc Honte14164, Baguette
des égarés15779, Claymomore27510 et Couteaux sacrés15660 rendent PA/PO/CASTS,
centrés comme une seule grille. L'Arc de Mech Riorraw2341 est aussi sans critique.
Les733 critiques restent condensés en chance ; bonus complet et libellé source
conservés dans le modèle, title et aria-label de la cellule.

Exception corpus préexistante : Balai rudimentaire27645, Boufballe25952 et
Bounihimée30828 n'ont pas de bloc utilisations (`max_cast_per_turn <= 0`).
Aucune valeur n'est inventée :3/2/3 cellules réelles respectivement, recentrées.
Coût sans PA, casts numérique et critiques SC2.1 inchangés ; portée compacte
`min–max` locale uniquement. Le formatter global reste `minimum à maximum`.
S1 garde sa piste dynamique par carte ; aucun couplage à la cellule fixe36.

### QA, conformité et limites

47/47 tests ciblés Search/compact/armes/descriptions/Geometry. Typecheck,
strict0, boundaries PASS. Legacy698→697 et dynamic30→29 : uniquement retrait
du binding de colonnes/icônes individuel devenu inutile ; aucune baseline,
fingerprint ni allowlist modifiée. Governance et diff vérifiés en fin de passe.

QA isolée sur127.0.0.1:5175,22 témoins ×3 résolutions, dont tous les témoins
demandés :150 cellules aux centres égaux (tolérance0),0/2160 coordonnées
structurelles fractionnaires,0 overflow/crop,3037 valeurs mesurées par résolution.
Les769 modèles complets restent identiques aux preuves SC2.1 ;273 lignes S1/arme,
header (texte/dimensions), Conditions, noms/descriptions spéciaux et séparateurs
comparés sans delta. Interactions limitées à la recherche en mémoire isolée,
aucun équipement/import, accès profil réel ou Sync.
Pas d'erreur JavaScript ni overlay Vite ;404 optionnels préexistants hors scope.
Browser plugin absent : compétences frontend-testing-debugging et Playwright,
réutilisation de playwright-core/Edge sans installation ni contrôle du bureau.

Tauri PID34108 conservé ; Vite/HMR5175 répond200 et journal de mise à jour observé.
Les captures sont celles d'Edge isolé, pas une certification optique WebView2.
**SC2.2B laissé actif pour validation humaine**, sans nouvelle décision/perfectionnement.
Sous-agents : aucun, passe locale séquentielle, main intégrateur.

Fichiers de cette passe : composant SearchRichItemCard, searchCompactCard,
ajout borné buildGeometry, test search-compact-card, ce rapport et deux statuts.
Tous les autres hunks préexistants, le repo UI et la roadmap sont préservés.
Roadmap SHA25649F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63.
DOCUMENTATION_DRIFT_PENDING OUI ; aucun staging/commit/push.

## SC2.3 — micro-gap Weapon Info et frontière Header/Body, 12 septembre 2026

**ACTIF / HUMAN_VALIDATION_REQUIRED / NON COVERED.** SC2.2B ci-dessus devient
la preuve de la base précédente. Deux changements CSS seulement, sans retoucher
le template, les projections métier, Geometry, la typo ou le package UI.

### Weapon Info : deux axes indépendants

`column-gap: var(--dc-space-content)` conserve8/11/16. Le seul axe vertical
consomme désormais `row-gap: var(--dc-dense-row-gap)` =4/5/8, token déjà public,
stable et projeté par Geometry. Aucune longueur4 locale ni compensation ajoutée.
Cellules36/48/72, icônes18/24/36, mêmes centres X ; rangées d'icône28/37/56 et
de valeur18/24/36 inchangées. Important : le gap CSS n'est pas la distance entre
les deux boîtes internes, puisque l'image18 reste centrée dans sa rangée28.

| Mesure avant→après |1920|2560|3840|
|---|---:|---:|---:|
| Gap vertical CSS |8→4|11→5|16→8|
| Boîte image→boîte valeur |13→9|17→11|26→18|
| Cellule / grille Weapon Info |54→50|72→66|108→100|
| Crocobur, hauteur intrinsèque contenu |543→548|721→727|1081→1090|
| Couteaux sacrés, hauteur intrinsèque contenu |209→214|279→285|415→424|

La grille perd4/6/8px. La frontière Header/Body ajoute séparément le bord1 et
son padding8/11/16 : les cartes armes gagnent donc au total5/6/9px intrinsèques,
sans padding compensatoire dans Weapon Info. L'étirement extérieur des cartes
à la hauteur de rangée reste inchangé ; il ne mesure pas leur contenu intrinsèque.

### Frontière Header/Body conditionnelle

Ajout du sélecteur `.search-rich-card__identity + .search-rich-card__section`
à la règle `.search-rich-card__section + .search-rich-card__section` existante.
Le premier bloc réel porte le bord : aucun hr, wrapper vide ou seconde recette.
Même `--dc-material-border-width`1 non scalé, même `--dc-gray-040-235`, même
padding supérieur `--dc-space-content`. Le gap du parent contenu garde8/11/16
avant la ligne ; le padding8/11/16 reste après. Aucune double ligne/gap, aucun
bord inférieur ou final. Panoplie reste dans le header avant la frontière.

| Témoin réel | Panoplie | Blocs body | Séparateurs SC2.3 |
|---|---|---:|---:|
| Crocobur20353 |non|4|4|
| Couteaux sacrés15660 |non|2|2|
| Alliance Brûlâme19264, non-arme |oui|1|1|
| Gelano Ankarton27284, Conditions seules |oui|1|1|
| Dofus Sylvestre29134, header seul |non|0|0|

102 résultats réels Search sans body identifiés par les prédicats de rendu
existants ; Dofus Sylvestre utilisé comme témoin, aucune fixture produit inventée.
Son contenu intrinsèque reste112/149/222px. Cas0/1/3/5 sections avec/sans
Panoplie également testés en fixture de stylesheet réelle, dark/light.

### Preuves, préservation et reprise

Tests ciblés41/41 ; typecheck, strict0, boundaries PASS ; governance/diff vérifiés
en fin de passe. Legacy697/dynamic29 inchangés ; aucune baseline modifiée.
QA avant/après :15 cartes ×3 résolutions,93 cellules aux centres exactement égaux,
0/2088 coordonnées structurelles fractionnaires, aucun dépassement des valeurs.
375 lignes S1/arme comparées identiques (texte/typo/pigment/dimensions), Conditions,
spéciaux et header interne identiques ; largeurs/gaps X/crit absents inchangés.
Aucune erreur JavaScript/Vite nouvelle ; mêmes404 optionnels préexistants.
URL127.0.0.1:5175, Edge headless isolé via compétences frontend-testing-debugging
et Playwright, Browser plugin absent ; aucune prise de contrôle du bureau,
écriture de données utilisateur, Sync ou installation de dépendance.
Sous-agents : aucun, micro-ajustement séquentiel sans branche indépendante utile.

Tauri PID34108 et Vite5175 conservés ; HMR CSS observé. SC2.3 laissé actif,
validation optique WebView2 encore humaine.
Fichiers de cette passe : SearchRichItemCard.vue, search-compact-card.test.ts,
ce rapport, PROJECT_STATE, FRONTEND_IMPLEMENTATION_STATUS. UI, roadmap et tous
les autres changements locaux sont préservés. DOCUMENTATION_DRIFT_PENDING OUI.
Aucun staging/commit/push ; aucune promotion. **NEXT : retour humain SC2.3,
puis seulement Conditions / Effets spéciaux sous mandat distinct.**

## SC2.4 — vrai gap dense et audit des 21 descriptions, 12 septembre 2026

**ACTIF / HUMAN_VALIDATION_REQUIRED / NON COVERED.** SC2.3 est désormais
la base précédente. Aucun autre rendu ni donnée métier modifié.

### Gate de conformité Weapon Info : PASS

La rangée28 était la boîte de l'icône28 expérimentale SC2 (preuve historique
ci-dessus). SC2.1 a réduit seulement l'image à la fondation dense18, en gardant
cette rangée ; SC2.2B/SC2.3 ont explicitement préservé ce témoin vertical.
Elle ne porte ni typographie, ni autre contenu, ni contrainte responsive.
Le seul offset `sc21-icon-top` et l'argument `iconRow` de `searchCompactGrid`
ne sont consommés que par SearchRichItemCard et ses tests.

La fondation stable UI `data-icon-track-dense` décrit « Piste/taille
iconographique seulement ; ne prescrit ni gap ni hauteur de ligne »
(`src/catalog/foundations.ts:212`). Elle peut donc dimensionner cette zone
d'icône et son image, sans gouverner la ligne de valeur ni le gap.
Zone et image consomment `--dc-data-icon-track-size-dense` ; retrait du
calcul/binding/margin vertical devenu inutile. Aucun nouveau token, variante,
padding ou translate. Geometry global et son `--bp-geo-s28` restent inchangés :
ce dernier est encore utilisé ailleurs, notamment par le bouton de filtres.

### Mesures réelles avant→après

|Mesure|1920|2560|3840|
|---|---:|---:|---:|
|Zone icône|28→18|37→24|56→36|
|Image, inchangée|18×18|24×24|36×36|
|Gap CSS dense, inchangé|4|5|8|
|Distance image box→value box|9→4|11→5|18→8|
|Line-box valeur, inchangée|18|24|36|
|Cellule / grille Weapon Info|50→40|66→53|100→80|
|Section Weapon Info avec son bord et padding supérieurs conservés|59→49|78→65|117→97|
|Typo locale SC1 valeur, inchangée|12/700/18|16/700/24|24/700/36|
|Largeur cellule, inchangée|36|48|72|
|Gap horizontal, inchangé|8|11|16|
|Largeur grille4 / grille3|168 /124|225 /166|336 /248|
|Crocobur, contenu intrinsèque|548→538|727→714|1090→1070|
|Couteaux sacrés, contenu intrinsèque|214→204|285→272|424→404|

CenterX cellule=image=valeur pour93 cellules comparées, delta horizontal nul.
Exemple Crocobur (coût/portée/crit/casts), coordonnées viewport du témoin :
1920 :1538/1582/1626/1670 ;2560 :2050/2109/2168/2227 ;
3840 :3076/3164/3252/3340. Trois cellules sans crit restent contiguës/recentrées.
Portée maximale20–21 :35,109375/46,8125/70,21875px dans36/48/72, sans overflow.

Les séparateurs SC2.3 sont inchangés : bord1, pigment neutre, gap et padding
de part et d'autre8/11/16. Même nombre de sections et mêmes hauteurs hors
Weapon Info ; elles remontent naturellement de10/13/20 après sa réduction.
Aucune nouvelle règle de carte, de wrap, de Conditions ou de données.

### Audit READ-ONLY : 21 lignes, une seule famille

Corpus Search réel4093 équipements, catalogue commun21748 items. La rubrique
locale `specialEffects` assemble deux collections de nature différente :

- **75** vrais effets liés à des sorts : `CatalogItem.special_effects`,
  avec `spell_id/name/description` ; nom et description propagés ;
- **21** effets ordinaires descriptifs : `CatalogItem.effects[0]`,
  tous `effectId=724`, `characteristic=0`, `category=7`, `to=0`.
  Famille : titre accordé par un équipement. Ce ne sont ni des S1 ni des
  ItemSpecialEffect dont le nom serait perdu.

Réponse à la question : **catégorie1=0, catégorie2=21, mélange=0**.
Le texte réellement affiché est **Titre : #3** pour chacun des21 ; la
substitution de titre est non résolue, pas un nom absent effacé par SC2.1.

|Item ID|Nom item|Effect ID|Characteristic ID|from / diceNum|Texte visible exact|
|---:|---|---:|---:|---:|---|
|10158|Bouclier trophée du Dark Vlad|724|0|17|Titre : #3|
|10159|Bouclier trophée du Moon|724|0|16|Titre : #3|
|10160|Bouclier trophée du Chêne Mou|724|0|15|Titre : #3|
|10161|Bouclier trophée du Dragon Cochon|724|0|14|Titre : #3|
|10162|Bouclier trophée du Minotoror|724|0|13|Titre : #3|
|10163|Bouclier trophée du Kimbo|724|0|12|Titre : #3|
|10164|Bouclier trophée du Wa Wabbit|724|0|11|Titre : #3|
|10165|Bouclier trophée du Koulosse|724|0|10|Titre : #3|
|10166|Bouclier trophée du Sphincter Cell|724|0|9|Titre : #3|
|10167|Bouclier trophée du Bworker|724|0|8|Titre : #3|
|10657|Chercheur d'Ogrines|724|0|99|Titre : #3|
|11563|Amulette Ementaire|724|0|58|Titre : #3|
|11792|Amulette Ementaire Deluxe|724|0|59|Titre : #3|
|11794|Racine Hueuse|724|0|61|Titre : #3|
|13095|Bandeau Rokwa|724|0|86|Titre : #3|
|13135|Casque de Metag Robill|724|0|91|Titre : #3|
|13170|Amulette de Pwâk|724|0|90|Titre : #3|
|13194|Chapeau Potin|724|0|94|Titre : #3|
|13197|Cape Reski|724|0|93|Titre : #3|
|13424|Troma du Vieux John|724|0|98|Titre : #3|
|14810|Insigne de Keukeuf|724|0|149|Titre : #3|

Sources exactes communes à chaque ligne du tableau :

- `%LOCALAPPDATA%\DofusCompanionData\catalog\catalog.json`,
  `items["<Item ID>"].effects[0]` et `items["<Item ID>"].possible_effects[0]`.
  Les deux entrées effect724 correspondent ; `diceNum=from`, `diceSide=0`,
  `spellId=-1`, `special_effects=[]` pour21/21. Aucun champ nominal de
  titre/effet dans l'entrée brute conservée.
- Même dossier, `effects.json[316]` (rechercher `id=724`, pas utiliser
  l'index comme clé métier) : description `Titre : #3`, show_in_tooltip=true,
  hide_value_in_tooltip=true, use_dice=false, is_in_percent=false, icon_id=0 ;
  aucun `name` ni `category`. Attention : category7 de l'instance n'est pas
  `EffectDefinition.category` ; le filtre actuel teste ce dernier, absent ici.
  Aucune modification de ce filtre pendant cet audit.
- Lecture via `src/data/storage.ts:146` / `loadStoredCatalog` ; le pont
  `vite.config.ts:17` et `src-tauri/src/lib.rs:81` pointent le même cache.
- Projection : `App.vue:itemSpecialEffects` → `specialEffectDescription`
  (remplace #1/#2, pas #3) → `projectItemDescription` (C6 item/sprite,
  pas une table des titres) → `searchRichChoice.specialEffects` →
  `SearchRichItemCard` : `special.name ?? special.description`.
  Les descriptions et le code de cette chaîne restent byte-identical.

### Recherche de nom canonique : borne et résultat

**NO_CANONICAL_NAME_AVAILABLE**, famille titre accordé, **dans les sources
déjà consommées et disponibles localement**. Ce résultat ne prouve pas qu'un
nom de titre n'existe nulle part chez l'éditeur ; il prouve qu'aucune relation
nominale de titre n'est disponible ici pour résoudre ces21 références.

Vérifications : special_effects vide21/21 ; EffectDefinition sans name ; brut
possible_effects sans champ nominal ; catalogue sans table titres ; manifeste
Sync cinq datasets items/recipes/itemSets/characteristics/effects, aucun titles.
La source amont déjà consommée est DofusDB, /items et /effects ; le normaliseur
Sync conserve possibleEffects brut dans possible_effects (main.rs:981).
Les seuls noms d'effets spéciaux récupérés séparément sont ceux des sorts
explicitement liés (main.rs:808) ; ces21 instances ont spellId=-1, sans lien1175.
Aucun ID de titre n'est traité comme spell_id par simple égalité numérique.
Aucune nouvelle requête amont ni Sync, aucun téléchargement de table supplémentaire.

Le catalogue de sorts déjà livré (`public/data/generated/spell_catalog.json`,
aussi source du module `src/data/generated/spellCatalog.ts`) fournit bien
les75 sorts réellement liés : zéro divergence de name/description avec les
75 enregistrements spéciaux du cache. Il ne fournit pas une table de titres.
Les JSON métier livrés/curated n'en contiennent pas non plus.
Aucun mapping heuristique, pseudo-titre ou fallback nouveau n'a été créé.

### ItemSpecialEffect : intégrité

75 occurrences Search, **75 noms non vides,75 descriptions non vides**,
aucun name null/undefined/vide. Le nom est exactement celui de la source ;
la description complète reste disponible dans le modèle, avec uniquement la
projection C6 déjà existante des références item/sprite. Comparaison runtime
75/75 avec cette projection attendue ; aucune description supprimée.
Crocobur20353 : `Appétit de Crocobur`. Le composant compact affiche son nom,
pas sa description, par la décision SC2.1 conservée.
Les éventuels sorts déclenchés de repli1175 sans description n'ajoutent pas de
ligne visible ; ils ne sont pas confondus avec les21 titres.

### QA, moyens et reprise

42/42 tests ciblés (Search/compact/arme/descriptions), typecheck, strict0,
boundaries PASS. Nouveau test de stylesheet réel : trois résolutions,
dark/light,3/4 cellules ; gap réel=token dense, offset vertical0.
QA Search réelle Edge headless, URL127.0.0.1:5175, mêmes15 témoins×3 :
93 centres alignés,0/2088 fractions structurelles,375 lignes S1/arme identiques.
Conditions, Header, spéciaux et séparateurs comparés sans delta.
Aucun crop/collision/overflow Weapon Info ; page significative, aucune overlay
Vite ni erreur JavaScript nouvelle ; mêmes404 optionnels préexistants hors scope.
Les21 descriptions ont aussi été rendues via la vraie Recherche et comparées
à leur projection exacte. Données en mémoire isolée, aucun équipement/import.

Browser plugin absent : skills frontend-testing-debugging / Playwright,
workflow existant réutilisé sans installation ni contrôle du bureau.
Un sous-agent Luna/high READ-ONLY a inventorié les21 sources indépendamment ;
utile pour la distinction catégorie d'instance/définition et les champs nominaux.
Le main a relu les preuves critiques et vérifié le corpus/rendu lui-même.

Legacy697/dynamic29 inchangés, aucune baseline/fingerprint/allowlist modifiée.
Tauri PID34108 conservé, Vite5175 HTTP200, HMR du composant observé :
**SC2.4 actif**. Pas de certification optique automatique WebView2.

Fichiers SC2.4 : SearchRichItemCard.vue, searchCompactCard.ts,
search-compact-card.test.ts, cet audit et les deux statuts. Autres hunks
préexistants conservés ; UI et roadmap byte-identical.
Roadmap SHA25649F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63.
DOCUMENTATION_DRIFT_PENDING OUI. Aucun staging/commit/push.

**NEXT : validation humaine du vrai gap dense dans Tauri. Aucun changement
des21 titres ou de Conditions sans mandat humain suivant.**

## SC2.5 — effets spéciaux nommés et signal d’échec Conditions (13 septembre 2026)

**Décision humaine explicite ; prototype local ACTIF / NON COVERED.** Deux
changements uniquement. B5/SC1/SC2.4, header, Weapon Info, S1/armes, Panoplie,
largeurs192/256/384 et layout Search conservés. Aucun audit catalogue commencé.

### Sources / iconographie

Sources rechargées : AGENTS/startup, PROJECT_STATE, roadmap lue seulement,
modèle opératoire V2, cet audit et statuts frontend ; Design System, registre,
catalogue/playbook/status UI locaux, composants et tests concernés.
HEAD BP648f9d29938776a2aecc1f7f10000d3b476d904d ; pin UI6c4c434… et copie
locale B5 déjà autorisée inchangés. Roadmap SHA-256 avant/après :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.

- `auto_awesome` : icône applicative déjà utilisée pour le catalogue de
  sorts, la prévisualisation et les capacités d'équipement de SpellSimulator
  (groupes classId>=100000 issus des special_effects). Retenue pour ce rôle,
  sans la promouvoir en nouveau rôle DS.
- `auto_fix_high` : forgemagie/arme magique ; non retenue.
- Les images `/spell-icons/<iconId>.png` représentent des sorts individuels,
  pas le signal générique demandé ; aucun nouvel asset ni téléchargement.
- Warning : `error_outline` du bouton Conditions existant ; même Danger
  `--dc-danger`. Les assets caractéristiques restent colorés comme dans
  Conditions, pas de recoloration locale.

### Vrais effets nommés, descriptions intactes

La projection `itemSpecialEffects` reste inchangée : seuls les vrais
ItemSpecialEffect ont un `name`, directement issu du modèle spell_id/name/
description. Le compact rend ce nom avec une icône décorative, une ligne par
effet. Aucun nom extrait de la description, aucune concaténation.
Typo expérimentale SC1 déjà autorisée12/700/18, projetée16/700/24 puis24/700/36.
Piste dense18/24/36, inline-gap4/5/8 ; rythme entre lignes dense4/5/8 existant.
Pas de badge, plaque, heading, nouvelle couleur ou métrique.

Crocobur20353 : « Appétit de Crocobur » ; Ciseaux du Destin20354 :
« Destin Fatidique ». Aucun item avec plusieurs special_effects n'a été trouvé
dans le corpus actuel lors de la recherche de ce témoin ; le multi-effets est
donc prouvé par une fixture explicitement synthétique réunissant ces deux noms
et leurs descriptions réelles. Deux lignes, gap4 à1920, descriptions conservées.

**Les21 effets ordinaires724 « Titre : #3 » ne sont pas des ItemSpecialEffect.**
Leur branche sans nom rend toujours la description, sans icône sort ni
correction de #3. Chapeau Potin13194 vérifié au runtime. Futur audit catalogue/
items à exclure, non entrepris ici.

### COMPACT CONDITIONS CONTRACT TEMPORAIRE

- succès / aucun échec connu → invisible ;
- échec connu → (!) + icônes fautives ;
- inconnu uniquement → invisible, sans le considérer satisfait ;
- évaluation sur **build résultant après équipement**.

SC2.5 transporte les `issues` de `evaluateCriterionExpression` dans le cache
des previews visibles. Il réutilise `itemPreviewConditionContext` : clone du
build, résolution du slot, remplacement, retrait d'un doublon éventuel, FM du
slot remise à zéro puis `buildStats`. Le fallback de projection Search utilise
également ce contexte candidat, jamais le build avant équipement.
Aucun changement d'évaluateur, de parseur, de source ou de formatter S1.

La détection ne repose plus sur les feuilles `rows.some(!satisfied)` :
un OU avec une branche vraie ne signale rien ; faux OU inconnu reste inconnu ;
faux ET inconnu conserve les échecs connus. Déduplication des icônes seulement
par `issue.code`, ordre de première apparition ; liste métier complète intacte.
Le niveau minimum de l'item reste signalé dans le header existant
`tooHigh` : pas de seconde alerte de niveau ajoutée au compact. Les critères
explicites PL continuent d'être évalués ; sans asset correspondant, le warning
et le nom accessible restent présents, sans pictogramme inventé.

Accessibilité : nom « Conditions non respectées : Force, Agilité » sur le
signal ; aucun texte visuel Conditions/compteur/succès. Icônes décoratives.
La détermination du slot de remplacement en recherche globale multi-slot
occupée reste celle du preview existant (premier compatible en attendant le
choix) ; aucune nouvelle politique de remplacement dans SC2.5.

### Preuves métier et rendu

|Témoin|Résultat SC2.5|
|---|---|
|Tout passe / OU satisfait|Aucun bloc Conditions|
|Arc Honte14164|(!) Intelligence, Chance, Agilité|
|Baguette des égarés15779|(!) Force, Chance|
|Limbes180|(!) Sagesse|
|L’Ami Léhunui2367 : CW>49 & Ps=1|(!) Sagesse seule ; partie inconnue non affichée|
|Crocobur20210/20213 PZ/Qa, Couteaux15660 BI, Gelano27284 OS|Aucun bloc Conditions|
|Fixture deux échecs CS|Deux issues conservées, une seule icône Force|
|Fixture PV500 + item100, CV>=600|Avant faux ; preview600 satisfait, aucun signal|
|Fixture réelle Ami +25 Sagesse, critère de test CW>=25|Avant0, preview25, aucun signal|
|Remplacement d’un item+200 par candidat+100|Preview600, pas800 ; état original inchangé|

Les fixtures ne modifient ni catalogue source ni bibliothèque utilisateur.

Séparateurs : CSS SC2.3 inchangé, nombre = blocs réellement présents.
À1920 : Couteaux2→1, Gelano1→0 (header seul normal), Chapeau Potin3→2 ;
Crocobur reste4. Pas de ligne finale, bord réservé, gap vide ou règle spéciale.

### QA / validations

Navigateur skill absent : fallback Playwright/Edge headless selon le skill
frontend-testing-debugging. Flux : Search ouverte → témoins réels / états
isolés → signal ou absence + vrais noms. Aucune prise de contrôle du bureau.
QA locale `http://127.0.0.1:5175/`, profils navigateur temporaires sans Tauri,
écritures réseau bloquées ; aucun build sauvegardé/importé, aucune Sync.

- 18 cartes ×3 résolutions ×2 thèmes = **108 cartes** ;
- **0/2064 fractions structurelles**, aucun overflow des nouveaux blocs ;
- **375 lignes S1/arme** comparées byte-logiquement au témoin mesuré SC2.4
  (texte, dimensions, styles et fragments), header et Weapon Info identiques ;
- icônes Conditions réellement chargées ; warning Danger rgb(200,0,0) ;
- **22 états complémentaires** du vrai composant compilé, sombre/clair :
  succès, échec simple/multiple, dedup, self, unknown, mixed, OU, multi-spécial,
  effet724. Aucun séparateur fantôme ;
- aucun pageerror/Vite overlay ; aucune nouvelle URL en erreur HTTP par
  rapport à SC2.4. Les tentatives/fallbacks d'assets et JSON optionnel
  préexistants restent hors scope ;
- ciblés Search compact/rich-choice/weapon/item-description **45/45** ;
  `vue-tsc --noEmit`, strict **0**, boundaries, governance et diff PASS ;
  legacy **697**, dynamic **29**, aucun changement de baseline/fingerprint.

Les deux premières assertions échouées attendaient le markup SC2.1 supprimé :
elles ont été adaptées pour protéger les nouvelles branches nom/description.
Le harness multi-effets a d'abord omis le contexte Quasar ; cette erreur du
harness a été corrigée en réutilisant le contexte Quasar de l'application
isolée, sans correction produit supplémentaire.

La QA ne certifie pas l’optique WebView2.
Tauri relancé une seule fois en direct, flag DEV conservé ; Vite5175 HTTP200,
HMR reçu. Application laissée ouverte pour décision perceptuelle humaine.

Sous-agent Terra/high READ-ONLY : contre-vérification indépendante du preview/
évaluateur ; utile pour confirmer auto-satisfaction, OU/AND/inconnu et limite
multi-slot. Main intégrateur, aucune délégation d'écriture.

**NEXT historique SC2.5 : retour humain avant audit catalogue complet.**
UI/roadmap et autres changements locaux préservés ; staging vide,
aucun commit/push. DOCUMENTATION_DRIFT_PENDING OUI maintenu.

## Checkpoint B5 + Liquid + Search compact, 13 septembre 2026

### Autorité et scope

Autorisation humaine fraîche de finalisation, commit et push UI puis repin Git
et checkpoint BuildPlanner. Conditions SC2.5 et lifecycle Liquid explicitement
validés humainement. Cette section remplace les attentes de retour humain,
d'injection locale et de non-checkpoint des passes historiques ci-dessus.
Search reste **NON COVERED** ; aucune exclusion catalogue ni promotion nouvelle.

Unique delta produit ajouté au compact : remplacement de `auto_awesome` par
**l'asset existant `dmgSort.png`**, sans autre retouche d'anatomie.
`STAT_ICON_FILES.dealtDamageMultiplierSpells` fournit son nom de fichier ;
`overviewIconUrl` réutilise le cache d'assets existant. La projection
`searchRichChoice` attache cette URL seulement aux effets dont `name` existe.
Le composant rend `img` décoratif + `special.name` brut, une ligne par effet ;
les descriptions complètes restent dans le modèle. Aucun nouvel asset, token,
fallback Material ni correction optique. Les21 effets724 restent ordinaires,
`Titre : #3` inchangé et sans cette icône.

Source réellement lue :
`%LOCALAPPDATA%\DofusCompanionData\icons\effects\dmgSort.png`.
SHA-256 fichier = SHA-256 blob réellement chargé dans Tauri :
`2ab66e1ea462ebc2392431c908054304ba93f751e3838d36a35625299bd08a30`.

| Résolution | Icône | Gap inline | Texte taille/poids/line-box |
|---|---|---|---|
|1920|18×18|4|12/700/18|
|2560|24×24|5|16/700/24|
|3840|36×36|8|24/700/36|

Sources inchangées : `--dc-data-icon-track-size-dense`,
`--dc-dense-inline-gap` et Data interne SC1. Header, Weapon Info36/gap8,
S1 dynamique, armes, Panoplie, séparateurs et largeur192 conservés.
Conditions : aucun hunk métier/rendu ajouté lors de cette finalisation ;
contrat temporaire SC2.5 acquis, après équipement, OU/inconnu, dedup et aria.

### Package Git et Liquid

UI commit poussé `806d41b738002a1e550ed772d6f6cf64b315bac3`,
`feat(ui): finalize typography and liquid lifecycle`,33 fichiers B5/Liquid.
Un seul checkpoint cohérent : les documents partagés mélangent les deux sujets,
aucune réécriture/partial-stage artificiel pour séparer les historiques.
Ancienne dépendance BP `6c4c43407af0047df0036c42cd2a9941f646bc47` remplacée
par ce SHA exact dans package/lock via `npm install`, confirmé par `npm ls`.
Version UI0.1.1 inchangée, aucune branche mutable ou injection finale.

Distribution : **141 fichiers des deux côtés**,135 byte-identical au build UI.
Les six autres sont `styles.css` et les cinq modules catalogue
`CatalogComponentCard.vue.js`, `CatalogContractDetails.vue.js`,
`InlineActionSpecimen.vue.js`, `UiCatalog.vue.js`, `UiCatalog2.vue.js`.
Différences prouvées uniquement sur quatre identifiants CSS scoped générés
(source et sélecteurs cohérents) et les bindings minifiés de deux wrappers.
Après normalisation de ces seuls identifiants : contenu identique ; aucune
différence fonctionnelle/optique ni fichier manquant. Renderer/shaders identiques.

Contrat Liquid conservé : primary explicite ou null, aucune dernière surface
de secours ; frame propre sans primary ; ancienne target désobservée, nouvelle
réobservée ; adaptateur BP transmet `key: element`. Aucune constante optique
modifiée. La validation humaine du spot est acquise, pas réouverte ici.

### Validation du package effectivement consommé

- UI : **111/111** tests, **19/19** Liquid ciblés, build/typecheck,
  validate/strict0, boundaries/diff PASS. Tests catalogue/registre compris dans
  la suite ; pas de commande governance séparée native au package.
- Runtime UI natif : **55 assertions** PASS (primary null/recréée, observers,
  frame sans primary, temps GPU, dispose) sur Edge153/GaneshGL.
- BP : **255/255** tests ; ciblés Search compact/rich-choice/armes/descriptions/
  Bonus **77/77**. Le seul échec initial venait des deux assertions de SHA
  dans le test Bonus, encore fixées au précédent commit ; mises à jour vers
  le nouveau SHA sans relâcher les assertions de géométrie.
- Build/typecheck, validate/strict **0**, boundaries, governance, diff PASS ;
  **legacy697/dynamic29** inchangés, aucune baseline/fingerprint/allowlist modifiée.
- L'installation initiale a signalé le Node21 du shell face à l'engine UI24.x.
  Les suites complètes et builds/typechecks des deux repos ont aussi été
  relancés avec **Node24.19.0** embarqué, PASS ; aucun changement de config globale.
- **108 cartes réelles** en dark/light aux1920/2560/3840 : zéro nouvel overflow,
  clipping des blocs concernés ou Vite overlay ; **0/2064 fractions structurelles**.
  **375 lignes S1/arme** comparées au témoin SC2.4 sans changement. Warning
  Conditions et icônes chargés, unknown-only/724 inchangés, séparateurs sans fantôme.
- Les **18 routes404 optionnelles préexistantes** restent exactement les mêmes :
  zéro nouvelle URL en erreur, zéro erreur JS. Aucun audit/patch d'assets ajouté.
- Liquid applicatif : **5 cycles par thème** en Edge isolé, target/null/recréée,
  temps arrêté sans primary et repris après fermeture, observers exacts.
- **Tauri/WebView2 réel** après redémarrage normal et réoptimisation Vite due
  au lock : **5 cycles supplémentaires** PASS ; code renderer chargé en WebView
  SHA-identique au module servi, donc pas l'ancien cache injecté. Aucun problème
  JS/WebGL/Vite. Crocobur affiche le vrai blob dmgSort18×18/gap4 ; Limbes affiche
  les échecs PA/PM du build utilisateur actuel, icônes chargées et aria complet.
  Aucun équipement/import/sauvegarde/Sync déclenché par la QA.

Browser plugin absent : Playwright existant, Edge isolé ; diagnostic Tauri
par CDP local temporaire, sans prise de contrôle du bureau.
Après diagnostic, Tauri relancé sans argument/port CDP, garde DEV Sync/updater
conservé. Vite/HMR5175 et application bureau restent ouverts sur le package Git.

### Documents et reprise

Audits typographiques Foundations/Candidate B/B3/B4/B5 conventionnel/B5 canonique
conservés comme preuves datées, pas des statuts actifs concurrents.
Le rapport `ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md` est versionné comme
**audit seulement** : aucune exclusion, correction de classe/Pk/monture/critère.
NEXT : reprendre ce rapport, **classer d'abord ce qu'on GARDE** avant toute
décision de retrait. Ne pas commencer ce travail dans le checkpoint.

Roadmap hors ownership/exclue du staging, SHA-256 initial et final attendu :
`49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
DOCUMENTATION_DRIFT_PENDING OUI maintenu. Les changements antérieurs B5,
SC1→SC2.5 et Liquid sont conservés, pas annulés ou reclassés COVERED.

Délégation V2 : **Terra/high READ-ONLY**, contre-revue indépendante des33
fichiers UI ; utile pour identifier deux anciennes capacités textuelles30/36
à réconcilier avec36/44, et vérifier scope/lifecycle. Main intégrateur : code,
preuves critiques, QA et Git. Aucune récursion ni Fast.
La même branche a relu les huit audits BP : aucun obstacle de scope ni secret,
preuves historiques distinguées du checkpoint courant. Le contrôle staged a
retiré seulement une ligne vide finale dans B3 et B4, sans changer leur contenu.

## 14 septembre — tooltips simples Search, géométrie publique

UI installée normalement depuis `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`.
Seuls les déclencheurs Search travaillés (dont nom de sort) rejoignent la
géométrie entière opt-in ; cartes/616 modificateurs/wording/aliases inchangés.
Les tooltips riches, détails différés et le simulateur ne sont pas migrés.
[Inventaire borné, mesures et lifecycle](SIMPLE_TOOLTIP_GEOMETRY_MIGRATION_2026-09-14.md).
À l'issue de cette migration, Search restait NON COVERED et la validation
visuelle humaine des tooltips était attendue ; cette attente est levée pour
les tooltips Search participants par la clôture ci-dessous. Aucun nouveau
chantier catalogue ou frontend n'avait été commencé.

## Search Item Card — COMPOSITION COVERED, 14 septembre 2026

### Décision, périmètre et ownership

**Décision humaine explicite du14 septembre2026 : Search Item Card =
COMPOSITION COVERED.** Audit final :
`SEARCH_ITEM_CARD_COMPLIANCE = PASS_WITH_LOCAL_JUSTIFICATIONS`.

| Classification BuildPlanner | Avant migration tooltip | Audit final |
| --- | ---: | ---: |
| A — CANONIQUE | 10 | 11 |
| B — LOCAL JUSTIFIÉ | 10 | 10 |
| C — LEGACY / NON CONFORME | 1 | 0 |
| D — DÉCISION HUMAINE REQUISE | 0 | 0 |

L'unique C, géométrie fractionnaire de la tooltip de sort, devient A par
consommation de `createDcTooltipGeometry`, API publique stable UI.
Les10 B restent **LOCAL JUSTIFIÉ** : notamment typo compacte SC1
(12/700/18 à la référence1920), anatomie compacte, capacités et pistes
mesurées par carte, composition/projections métier. Leur justification locale
est conservée ; ni métrique nouvelle ni fondation commune n'est promue.

Périmètre certifié : **SearchRichItemCard et ses descendants participants**,
en Search globale et par slot : S1, Weapon Info, dégâts/effets d'arme,
Conditions compactes, ItemSpecialEffect, effet724 dans son rendu actuel,
modificateurs de sorts, séparateurs, interactions/accessibilité et tooltips
simples Search concernés. La validation humaine couvre les616 modificateurs
et les tooltips migrées, centrage/bords/dark-light jugés satisfaisants dans Tauri.
Elle est acquise, non déduite des seuls tests automatiques.

**Search global = NON COVERED.** Ni ses autres sous-zones/filtres ni une
composition générique UI `item-card` ne sont promus. Le déclenchement des actions
de carte ne certifie pas leurs destinations : fiche active, previews, consumers
dérivés/menus/conflits/remplacements, tooltips riches, SpellSimulator et
spellzone-lab restent hors périmètre. Aucun changement du package commun.

### Preuves finales — audit read-only précédent

- HEAD BuildPlanner `48deae85f88442879cb5e00019ac9eaf662e5128`, master,
  origin0/0 ; package/lock/installation UI
  `b297138a073cc1f00c1fdf026fdffdcfc375d1fa` concordants.
- Catalogue local au recontrôle :21776 objets, SHA-256
  `61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`,
  distinct du snapshot historique21748. Aucun mélange de comptes : offre
  Search toujours4088 et616 modificateurs ; aucun audit ni changement catalogue.
- Edge isolé, Vite5175, DPR1 :1920×1080/2560×1440/3840×2160,
  dark/light, Search globale et par slot, **12 configurations**.
  **372 mesures tooltip** :216 survols réels de noms de sorts ;156 contrôles
  de géométrie via le dispatcher sur les métadonnées Weapon Info non
  interactives. Ces156 mesures ne prétendent pas prouver un nouveau survol
  ou arrêt de Tab sur ces métadonnées ; leurs rôles accessibles restent inchangés.
- **BORDERED_TOOLTIP_FRACTIONS = 0** : width/height/x/y entiers partout.
  Aucun nouveau wrap/crop/ellipsis/overflow de tooltip. Exemple Fétiches
  Calcinés, boîte121×40 : x/y1466/228,1974/302,2991/446 en Search globale
  aux trois résolutions, identiques dans les deux thèmes.
- **14 témoins /168 rendus de cartes**, sans overflow ni image manquante ;
  aucune dimension/contenu de carte perturbé par les tooltips.384 séparateurs
  vérifiés, zéro section vide ou séparateur fantôme. Noms accessibles complets
  conservés ;14 parcours clavier focus de carte/fermeture Search PASS.
- Sources des cartes, styles et modificateurs byte-identical à l'audit complet
  antérieur ; seul raccordement tooltip changé dans App.vue. Les autres A/B
  n'ont pas régressé : S1, Weapon Info, Conditions, effets spéciaux/724,
  projections616, séparateurs et interactions conservés. Pas de réouverture
  des choix validés sans preuve de régression.
- Ciblés Search/tooltips :**55/55** ; suite complète **308/308** ; build/typecheck,
  ui:validate, ui:validate:strict **0**, boundaries, governance et diff PASS.
  Legacy698/dynamic30 inchangés ; aucune baseline/fingerprint/allowlist modifiée.
  Zéro erreur JS/framework nouvelle ; mêmes18 routes404 optionnelles du bridge.
  Aucun contrôle du bureau réel ; la validation optique Tauri est humaine.

Ce recontrôle ciblé s’appuie sur l’audit
complet antérieur et les tests des616 projections ; il ne prétend pas mesurer
les616 tooltips à chaque résolution.
Sources spécialisées conservées comme preuves datées :
[modificateurs](CLASS_ITEM_SPELL_MODIFIERS_2026-09-13.md#validation-humaine-acquise--clôture-documentaire-bornée-du-14-septembre-2026)
et [migration tooltip](SIMPLE_TOOLTIP_GEOMETRY_MIGRATION_2026-09-14.md).
Leurs mentions historiques sans promotion/validation encore attendue ne
remplacent pas la décision actuelle, limitée à la Search Item Card.

### Dettes différées et clôture documentaire

Restent différés, sans correction ni motif d'échec de ce périmètre certifié :
collision `PA / Panoplie du Blanc Pa Wabbit`, contraste de certaines icônes en
clair, données de l'effet724, consumers dérivés/menus/conflits/remplacements
et tooltips riches. La certification du rendu724 ne valide pas sa donnée.

Passe actuelle : uniquement cet audit, FRONTEND_IMPLEMENTATION_STATUS et
PROJECT_STATE ; aucun fichier produit, UI, roadmap ou test modifié.
Validation documentaire : governance:check et git diff --check ; les résultats
produit ci-dessus sont ceux de l'audit final, pas un nouveau run de cette passe.
**HUMAN_VISUAL_VALIDATION_REQUIRED = NON pour ce périmètre.**
**DOCUMENTATION_DRIFT_PENDING = OUI** préexistant conservé, roadmap hors ownership.
Jalon documentaire local sans staging/commit/push ; pas un checkpoint Git.
Délégation : aucun sous-agent, tâche documentaire localisée sans gain indépendant.
**NEXT : attendre un mandat humain distinct ; aucun prochain sujet commencé.**

## Delta effet724 — décision humaine du 14 septembre 2026, validation visuelle en attente

La certification Search Item Card précédente reste un jalon acquis. Le nouveau
mandat retire onze objets de l'offre (4088→4077) et omet seulement la ligne
cosmétique724 dans la carte compacte des dix équipements utiles conservés.
Ce delta visible n'est pas encore certifié humainement ; Search global reste
NON COVERED. Les comptes A11/B10/C0/D0 ci-dessus concernent le jalon antérieur,
pas une auto-promotion de ce nouveau rendu.

Projection bornée `searchCompactSpecialEffects(choice.specialEffects)` : seul
`effect-724` est absent de la liste visible. Le helper partagé App, les modèles
complets et les détails restent identiques. `spell-724`, autres effets, S1,
Weapon Info, Conditions, modificateurs, interactions et tooltips sont préservés.
La présence du bloc dépend de cette même liste : pas de ligne/séparateur/gap
fantôme quand724 en était le seul contenu. Aucun CSS ou layout modifié.

QA headless Edge isolée : dix objets,120 configurations
globale/slot ×dark/light ×1920/2560/3840. Toutes les lignes de statistiques
correspondent au modèle complet ; aucun724 visible, overflow, image défaillante,
section vide ou fraction structurelle nouvelle. Clic équiper vérifié dans un
profil éphémère ; zéro erreur JS, mêmes18 routes404 optionnelles qu'avant.

Ciblés69/69 ; suite315/316 (seule assertion documentaire stale préexistante,
`tests/ui-runtime-certification.test.ts:71`, non modifiée). Build/typecheck,
validate/strict0 et boundaries PASS, legacy698/dynamic30 inchangés.
Aucune baseline/fingerprint/allowlist modifiée ; aucune nouvelle régression
produit détectée sur le périmètre de cette passe.

**HUMAN_VISUAL_VALIDATION_REQUIRED = OUI** : Amulette Ementaire Deluxe11792
(15 stats) et Chercheur d'Ogrines10657 (deux stats). Captures dark/light inspectées.
Vite5175 a été suspendu pour éviter le rechargement
Tauri pouvant activer Sync ; Tauri reste ouvert sur l'ancien état chargé.
Pas de contrôle du bureau. Le nouveau rendu a été mesuré dans le navigateur isolé uniquement.

Voir [la décision catalogue](ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#effect724_offer_decision_2026_09_14)
pour les onze retraits, les dix conservés et les preuves d'intégrité.
UI/roadmap préservées ; DOCUMENTATION_DRIFT_PENDING OUI, aucune résolution du drift.
Délégation : aucun sous-agent, changement localisé dont les preuves suivent
le même chemin d'index/projection ; aucun gain indépendant justifiant une branche.
**NEXT : validation humaine du delta724 uniquement.** Aucun autre sujet démarré.

## 15 septembre 2026 — Outil / Pioche, boutons existants rendus visibles

La décision catalogue des41 types masqués retire dix IDs précis et en garde31 :
[politique et preuves](ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#hidden_types_offer_decision_2026_09_15).
Offre3798 ; Outil27/Pioche4 accessibles par les filtres existants. Seuls les
deux noms sont retirés du Set de masquage UI ; Arme magique reste inchangé.
Ni nouveau type source, ni composant, style, géométrie, icône ou mécanisme d'état.
Les représentants sont résolus par l'algorithme existant ; groupes et ordre des
vingt-cinq autres boutons sont conservés. La taille demeure calculée par la
fonction existante de capacité de la ligne, sans nouvelle formule.

QA sur six configurations dark/light ×1920/2560/3840 : boutons à la même taille
que leurs voisins, pas d'overflow panneau/row, sélection/désélection et reset,
`aria-pressed`, focus clavier et Espace fonctionnels. Outil seul27, Pioche seule4,
OU31 ; ET avec niveau minimum100 et Vitalité minimum1 vérifiés (Kamapêche).
Témoins présents : Balai rudimentaire27645, Mauvaise Pioche1439, Kamapêche10829 ;
Peluche-boule absente. Source et anciens IDs résolvables, aucune recette de carte touchée.
Zéro erreur JS ; mêmes18 routes404 optionnelles.

Tests ciblés11/11 ; suite finale329/330 (unique assertion documentaire stale
connue), build/typecheck, validate/strict0, boundaries PASS. Legacy698/dynamic30
inchangés ; aucun nouveau contournement/baseline/fingerprint/allowlist.
Search Item Card : jalon COMPOSITION COVERED préservé ; **Search global NON COVERED**.
Vite5175 disponible, garde-fou existant anti-Sync activé seulement en mémoire
par le serveur temporaire. Relance Tauri refusée par l'environnement ; pas de
contrôle du bureau. **HUMAN_VISUAL_VALIDATION_REQUIRED = OUI**, pour ces deux
boutons et les résultats disponibles seulement. Aucun autre sujet ouvert.
Le NEXT courant est dans PROJECT_STATE ; aucun staging/commit/push.

## Search stat icons — cohérence filtres/cartes, 17 septembre 2026

> **État historique supersédé par le remplacement canonique51 ci-dessous.**
> Le framing et le fallback des51stats ne sont plus actifs. Les preuves
> antérieures restent datées ; les nouveaux PNG et les trois icônes actuelles
> sont validés humainement dans le mandat pré-checkpoint du18 septembre.


Mandat humain : conserver les trois PNG BuildPlanner et le framing des filtres
validé ; restaurer Pièges/Puissance Pièges dans les cartes et y cadrer Renvoi.
Pas d'asset DofusBook, retouche raster, changement Hunter/Scale, Sync/cache/UI.
HEAD1296f0773613240bc80b93522d4117fc4ed494fb ; UIb297138a073cc1f00c1fdf026fdffdcfc375d1fa.
Source catalogue61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21,
offre3759. Working tree préexistant10 modified/3 untracked, staging vide.

### Inventaire préalable au resolver

Vrai `createEquipmentSearchIndex`, overrides existants et fonctions App
`itemVisibleEffects`/`effectIconFile` :23049 lignes visibles,43 filenames non vides.
Effect MISS/stat HIT = exactement trois, sans autre collision (une caractéristique
par fichier). Aucun filename demandé absent des deux caches. Scale garde son
filename vide, donc n'entre pas dans ce dernier compte.

| Fichier | Caractéristique | Lignes | IDs concernés |
| --- | --- | --- | --- |
| tx_trap.png | 70 | 8 | 6981,7139,7143,7151,7191,7217,8927,9131 |
| tx_trapPercent.png | 69 | 13 | 6981,7139,7151,7515,8092,8134,8926,8927,8928,9137,9179,9180,11629 |
| tx_return.png | 50 | 9 | 6988,18694,18701,18715,27544,30681,30692,32115,33000 |

Union26 équipements,30 lignes :21 bullets Pièges remplacés par leur image ;
9 Renvoi déjà présents avant, désormais cadrés dans Search. Tous les autres
filenames demandés restent servis en priorité par le cache effects.

### Architecture et métriques

`effectIconUrl(effect)` délègue au resolver existant `overviewIconUrl` :
`cachedEffectIconUrls` → `cachedStatIconUrls` → `''`, à filename identique.
Exception spéciale Renvoi supprimée ; chargement/cache/provenance inchangés.

`searchQuickIconFraming.ts` devient `searchStatIconFraming.ts` : mêmes bounds,
centrage bbox alpha>0 et scale uniforme,90% de la dimension maximale.
La projection Search fournit seulement `iconFraming` optionnel à la carte.
Pas de cache, table dupliquée ou déduction depuis l'URL dans les composants.
SVG = conteneur de cadrage du PNG original, aucune reconstruction/vectorisation.

| PNG 32×32 | Bbox alpha exclusive | Alpha filtre20px | Alpha carte18px |
| --- | --- | --- | --- |
| tx_trap.png | 8/9 →22/23 | 18×18 | 16,2×16,2 |
| tx_trapPercent.png | 8/6 →24/26 | 14,4×18 | 12,96×16,2 |
| tx_return.png | 4/7 →25/26 | 18×16,286 | 16,2×14,657 |

Viewports extérieurs depuis les tokens canoniques : filtres20/27/40 et
cartes18/24/36 à1920/2560/3840. Aucun crop des pixels alpha, déformation ou
fraction structurelle ajoutée ; fractions de rasterisation internes autorisées.
Hashes sources conservés : trap7e1f93e2837ddd6b800a20201e85e8122661fbd66e2580108d51e3a319fac343 ;
trapPercent3770e5135c336af79c3b275698d5f16a6f6becc7430857cd1f77df03e11b2acd ;
return733b72ed63b89a55c9724b199653ab2d962ef91757b19d7abbc33cb44cf5b03e.
Réauditer les bounds si les bytes source changent. Pixelisation Trap non corrigée.

### Effets naturels hors Search

Huit sites img partagent le resolver : détail équipé/FM, Bonus Pano gauche/droite,
survol, détail des paliers de panoplie, comparaison conserver/remplacer et choix
de slot de remplacement. Aucun de ces sites ne reçoit de framing ou CSS nouveau.
Les Pièges y retrouvent naturellement leur PNG. Dans le détail équipé et le survol
de Dagues Lassay à1920, mesure avec/sans le fallback : bullet14×14 → img19×19,
ligne14 →19px (+5), largeurs respectives420/294 inchangées. Ce delta vient du
CSS natif déjà présent, pas d'une propagation du viewport Search.
Les conflits/remplacements partagent les mêmes img/classes, vérifiés en code ;
pas de recertification optique de ces compositions hors scope.
Les paliers catalogue de ce triplet ne contiennent que Renvoi : Prespic31
(paliers1–4), Laikteur147 (1–2), À plumes930 (1), donc URL déjà résolue avant.
Bibliothèque : aucun appel direct au resolver d'effets, thumbnails inchangés.

### Recertification et limites

Ciblés65/65, suite377/377, build/typecheck, validate/strict0,
boundaries/governance/diff PASS ; legacy698/dynamic30 inchangés.
Tests : priorité/fallback réel App, absence exception Renvoi, métadonnées uniques,
viewport dense, Hunter natif, Scale bullet, clavier Enter, absence décalage de
layout avec/sans framing et géométrie des filtres/types/scrolls conservée.
Les tests de cadrage reprennent les tests préexistants sous leur nouveau nom ;
aucune baseline/fingerprint/allowlist modifiée.

Navigateur Edge isolé :36 rendus avant et36 après (Dagues Lassay6981, Sulik6988,
Baguette Rikiki15990 ×globale/slot ×dark/light ×1920/2560/3840).
Rectangles filtres/cartes/sections exactement identiques avant/après,0 overflow,
0 erreur JS ; captures dark/light inspectées. Les compétences de QA frontend et
Playwright ont servi à isoler le navigateur, sans piloter le bureau utilisateur.
Tauri/WebView2 réel à2560×1392 : cartes256px, icônes cartes24px/filtres27px,
framing présent sur2 lignes Lassay/1 ligne Sulik,0 erreur JS/overflow constaté.
Build/bibliothèque comparés inchangés. Tauri et Vite5175 laissés ouverts sur
Dagues Lassay ; Sulik est le second témoin. Hôte de QA temporaire hors repo,
Sync/update/sauvegarde du brouillon neutralisés uniquement en mémoire.

**État historique supersédé.** Le retour humain était attendu à cette étape ;
la famille actuelle sans framing et les trois icônes sont depuis validées
humainement (mandat pré-checkpoint du18 septembre). Search Item Card garde
son jalon COMPOSITION COVERED antérieur, sans promotion des autres consumers.
Search global NON COVERED ; cadrage LOCAL JUSTIFIÉ, aucune fondation UI promue.
Roadmap utilisateur préservée ; DOCUMENTATION_DRIFT_PENDING OUI.
Pas de sous-agent : chaîne resolver/projection/rendu bornée, pas de branche
indépendante utile ; main intégrateur. Aucun staging/commit/push.
**Ancien NEXT satisfait par la validation de la famille actuelle.**

## Icônes standard — famille locale canonique, 17 septembre 2026

**IMPLEMENTED ; TECHNICALLY_VALIDATED ; HUMAN_VISUALLY_VALIDATED.**
La décision humaine remplace les51 visuels standard, sans reconduire le
cadrage alpha précédent. Le jalon Search Item Card COMPOSITION COVERED reste
historique ; ce delta d'images est validé explicitement par le mandat
pré-checkpoint du18 septembre, y compris Pièges/Puissance Pièges/Renvoi.
**Search global = NON COVERED.**

- Source canonique unique : `src/compositions/statIcons.ts`,51 clés métier
  distinctes → `public/stat-icons/*.png`. Chemins locaux namespacés, prioritaires
  et déterministes ; aucun appel/fallback aux caches pour ces51 stats.
- Import exact du JSON humain :51PNG,98167octets,42contenus distincts.
  SHA-256 du JSON :`18fc74f7a0c217e78d3db3d26963b8bf1b9accf38a422ea04d46608c52450990`.
  Le manifest de test protège chaque hash, taille et dimension native.
  Aucun pixel modifié, crop/resize/alpha framing/base64 ou hotlink runtime.
- `searchStatIconFraming.ts`, métadonnées/props/SVG/styles dédiés et tests
  de cadrage supprimés. Les composants gardent les img et tokens natifs :
  filtres20/27/40, cartes18/24/36 aux1920/2560/3840.
- Hunter reste `armeChasse.png`,52e filtre, dernier en colonne4 ; Scale
  reste non mappé. Aucun sp/ps/chs importé ; aucune sémantique dédupliquée.
- Propagation naturelle : filtres/cartes, stats/allocation/FM, Conditions,
  tags, détail/survol/Bonus Pano et autres projections d'effets partagées.
  Les buffs de caractéristiques et relevés d'invocation utilisent aussi le
  registre ; résistance fixe/% réutilise le mapping métier déjà existant.
  Pas de changement CSS de ces surfaces, de calcul métier ou de filtre.
- Aucun ancien PNG physique supprimé : les42 anciens filenames des51stats
  sont dans le cache partagé AppData, pas des assets possédés par ce repo.
  Combat/dégâts élémentaires, déplacements, effets de sorts/modificateurs,
  pictogrammes composites d'invocation et resArme/resSort hors51 sont préservés.
  Ces images ne servent plus de secours aux51stats ; cache/Sync inchangés.
- Validation : ciblés72/72, suite379/379, build/typecheck, validate/strict0,
  boundaries/governance/diff PASS ; legacy698/dynamic30 inchangés.
  Aucun baseline/fingerprint/allowlist modifié.
- QA navigateur isolé :36 états avant/après, globale/slot ×dark/light
  ×1920/2560/3840, mêmes rectangles/textes,0 overflow/erreur JS.
  51images locales chargées + Hunter ; Pièges/Renvoi sans bullet ni SVG.
  Détail/survol Lassay : img19px et lignes inchangés même en vidant l'ancien
  cache de ces icônes. Les compétences frontend/Playwright ont servi à la
  comparaison du rendu ; Browser plugin non disponible, Edge isolé utilisé.
- Tauri/WebView2 réel sur5175 vérifié à1920×1032 : Sulik puis Dagues Lassay,
  51images locales, filtres20px/cartes18px,0overflow/erreur JS.
  Build/bibliothèque inchangés ; aucune prise de contrôle du bureau.
  Après HMR, le diagnostic utilise l'instance Vue montée, pas l'ancienne
  instance démontée restée dans `app._instance`. Aucun correctif produit
  nécessaire pour cette particularité de l'outil de diagnostic.
- **NEXT = validation humaine des nouveaux visuels**, dans les filtres et
  cartes. Tauri/Vite restent ouverts sur Lassay ; Sulik est le témoin Renvoi.
  Aucune nouvelle validation humaine, promotion UI ou action Git.
  Roadmap utilisateur et package UI préservés ; DOCUMENTATION_DRIFT_PENDING OUI.

### Ownership et délégation

Départ15 fichiers modifiés/3 non suivis, staging vide. Main intégrateur ;
contre-inventaire READ-ONLY Terra/high (consumers/caches/fichiers partagés),
sans écriture ni décision produit déléguée ; preuves critiques relues par le main.
Les anciens fichiers physiques ne sont pas des orphelins repo supprimables :
ils appartiennent au catalogue commun et plusieurs servent encore aux effets
d'arme, sorts, buffs contextuels et mouvements. Aucun fichier AppData/UI modifié.
Les dommages élémentaires d'arme et les modificateurs de sorts ne sont pas des
caractéristiques S1 ; leur vocabulaire/asset métier indépendant reste conservé.
Les contrôles composites d'invocation (`summon-ui/icon_pv*.png` et ressources)
restent eux aussi dans leur famille spécifique, sans conversion de sémantique.
L'import local ne constitue pas une preuve de licence de redistribution ;
l'absence d'autorisation explicite trouvée lors de l'audit reste documentée.
Classification de provenance conservée : `ACQUISITION_SOURCE = DofusBook export
supplied by the human` ; `ARTISTIC_ORIGIN = UNKNOWN` ;
`EXPLICIT_REUSE_PERMISSION = NOT_FOUND`. Le JSON fourni et son SHA-256, ainsi
que les hashes physiques du manifest, maintiennent la trace d'acquisition et
l'intégrité des fichiers. Ces faits n'attribuent pas la création des rasters à
DofusBook ou Ankama et ne constituent ni conclusion juridique ni affirmation
de licence.
Relecture des règles canoniques BuildPlanner (`AGENTS.md`, pré-commit compliance
gate, `docs/AGENT_OPERATING_MODEL.md`) : aucune règle existante n'exige une
permission explicite pour chaque asset visuel nouvellement versionné. La
permission non trouvée demeure une incertitude documentée, mais n'est pas à elle
seule un bloqueur de politique projet pour le checkpoint ; cela ne vaut ni
autorisation ni validation juridique.
Aucune requête DofusBook effectuée par cette passe.

Anciennes références physiques retirées du rôle canonique51 (42 filenames,
aucun de ces PNG n'était suivi dans BuildPlanner) :
`pa.png`, `pm.png`, `po.png`, `pv.png`, `air.png`, `eau.png`, `terre.png`,
`feu.png`, `puissance.png`, `critique.png`, `sagesse.png`, `retraitPA.png`,
`esquivePA.png`, `retraitPM.png`, `esquivePM.png`, `soin.png`, `tacle.png`,
`fuite.png`, `initiative.png`, `invocation.png`, `pp.png`, `pod.png`,
`dommages.png`, `neutre.png`, `tx_trap.png`, `tx_trapPercent.png`, `dmgSort.png`,
`dmgArme.png`, `dmgCritique.png`, `dmgPoussee.png`, `dmgDistance.png`,
`dmgMelee.png`, `tx_return.png`, `resNeutre.png`, `resTerre.png`, `resFeu.png`,
`resEau.png`, `resAir.png`, `resCrit.png`, `resPoussee.png`, `resDistance.png`,
`resMelee.png`. Les fichiers AppData et les référentiels de Sync qui les
décrivent restent hors ownership de cette migration de visuels applicatifs.
Exemples prouvés de partage hors51 : pa/pm pour retraits d'arme ; éléments pour
leurs dégâts/vols ; dmgPoussee pour Repousse/Avance ; dmgSort pour modificateurs
de lancement ; soin pour soin sur attaquant. Il ne s'agit pas de fallbacks stat.

Compléments de QA finale : clic Force neutre → exclusion → molette numérique
→ reset neutre vérifié sur l'application rendue. Smoke du simulateur isolé :
193/247 entrées de buffs utilisent la famille standard,200 images locales
montées dans ce témoin ; les autres sont des effets de combat hors51.
Fuite/Tacle d'invocation résolvent fu/ta. Les cinq couples résistances fixe/%
sont testés via le helper métier existant, sans les fusionner par leurs bytes.
Source JSON = public = dist pour51/51PNG. Dix fichiers catalogue/manifestes/
état partagé vérifiés par hash, inchangés ; UI Git propre au SHA consommé.
Comparaison SHA-256 des1661 fichiers initiaux : seules12 sources/tests/docs
du mandat ont changé et les2 fichiers de framing non suivis ont été retirés.
Les autres fichiers préexistants, dont la roadmap, sont byte-identical.
État final :15 modified/55 untracked (51PNG + registre + manifest + test
canonique + test des types préexistant),0 staged ; aucun commit/push.


## Icônes standard — noms DofusDB historiques, 17 septembre 2026

**VALIDATION HUMAINE DES VISUELS ACQUISE.** Renvoi/Pièges/Puissance Pièges
et cohérence filtres/cartes sont validés. Cette décision supplante l'attente
humaine de la section précédente, sans promotion de Search global.

Refactor de naming uniquement : les51 clés de `statIcons.ts` reprennent
les filenames du `STAT_ICON_FILES` de `src/App.vue` au HEAD
`1296f0773613240bc80b93522d4117fc4ed494fb`. L'inventaire préalable a relié
chaque clé au nom court importé, au nom historique, à son SHA-256 réel et
aux autres clés visant la même destination. Aucun mapping déduit d'un nom
approximatif. Toutes les collisions ci-dessous avaient des bytes identiques.

| Destination locale | Sémantiques distinctes conservées | Sources importées identiques |
|---|---|---|
| air.png | agility / airDamageBonus | ag.png / daf.png |
| eau.png | chance / waterDamageBonus | ch.png / def.png |
| terre.png | strength / earthDamageBonus | fo.png / dtf.png |
| feu.png | intelligence / fireDamageBonus | in.png / dff.png |
| resNeutre.png | neutralElementReduction / neutralElementResistPercent | rn.png / rnp.png |
| resTerre.png | earthElementReduction / earthElementResistPercent | rt.png / rtp.png |
| resFeu.png | fireElementReduction / fireElementResistPercent | rf.png / rfp.png |
| resEau.png | waterElementReduction / waterElementResistPercent | re.png / rep.png |
| resAir.png | airElementReduction / airElementResistPercent | ra.png / rap.png |

Résultat : **51 sémantiques,42PNG physiques,78918octets,9copies mutualisées,
0collision bloquante**. Quatre noms étaient déjà historiques (pa/pm/po/pp) ;
38 fichiers renommés,9 copies redondantes retirées après contrôle du hash
source/destination. Les47 anciens chemins courts non nécessaires n'existent
plus dans cette famille locale. Aucun PNG AppData/shared supprimé.
`tests/fixtures/stat-icons-manifest.json` conserve les hashes physiques
et les51 hashes sémantiques d'avant renommage ; source = public = dist.
Aucun resize/crop/alpha/framing/conversion/recompression, aucune dépendance
runtime au JSON fourni ou à DofusBook. Hunter reste `armeChasse.png`,
Scale non mappé, autres effets et caches inchangés. Les composants n'ont
pas été modifiés par ce refactor : seul le registre runtime change.

Preuves : ciblés72/72, suite379/379, build/typecheck, validate/strict0,
boundaries/governance/diff PASS ; legacy698/dynamic30 inchangés.
La compétence frontend/Playwright a guidé la comparaison en Edge isolé
(Browser plugin absent), sans contrôle du bureau. Même application5175,
Dagues Lassay6981/Sulik6988/Baguette Rikiki15990 en globale/slot, deux thèmes,
1920/2560/3840 :36 états, mêmes rectangles/textes,0overflow/erreur JS.
**36 captures des6 icônes témoins byte-identical ;228 lignes de stats avec
0pixel différent.** Sur72 captures totales,12 cartes complètes diffèrent
uniquement par462 pixels de fond à l'extérieur du coin supérieur droit
arrondi (rayon inchangé), pas dans les images/contenus ni dans leur géométrie.
Aucun changement produit ajouté pour stabiliser ce fond animé.

Clic Force neutre → exclusion → molette numérique → reset neutre conservé.
Tauri/WebView21920×1032 :51 images locales et Hunter chargés, Sulik/Renvoi
puis Lassay/Pièges ouverts ; build/bibliothèque/thème et offre3759 inchangés.
Les captures n'inventent pas une nouvelle certification des consumers dérivés.
Aucun sous-agent : renommage/byte-vérification séquentiel, intégration main.
Roadmap utilisateur et UI préservés ; DOCUMENTATION_DRIFT_PENDING OUI.
Aucun staging/commit/push. **NEXT : décision humaine sur la prochaine étape
des filtres Search**, sans la commencer.

## Search — retrait des filtres avancés et bandeau 27 catégories, 17 septembre 2026

**IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUALLY_VALIDATED.**
Validation humaine enregistrée par le mandat pré-checkpoint du18 septembre.
Cette décision supersède les anciennes mentions du panneau avancé/détaillé
comme système actif. Les sections datées restent des preuves historiques.
Search global reste NON COVERED ; aucun descendant de Search Item Card
COMPOSITION COVERED n'est modifié par cette recomposition.

### Retrait et comportement conservé

Suppression complète du déclencheur, du panneau détaillé, des deux actions
externes, états open/close, plages de niveau/min-max avancés, compteurs,
handlers, refs, watcher/ResizeObserver/mesure et branches CSS dédiées.
Les constantes de géométrie1022 et28 réservées à cet ancien système sont
retirées ; aucune branche cachée/fallback conservée. Tests de préservation de
l'ancien panneau remplacés par assertions d'absence et tests du comportement
survivant. Les contrôles Reset d'autres domaines (FM/bibliothèque) restent
hors scope et inchangés.

**LEVEL_CONTROL = TEMPORARILY_REMOVED.**
**RESET_CONTROL = TEMPORARILY_REMOVED.**
Retrait produit volontaire, pas un oubli ; aucune nouvelle position, aucun
placeholder. La limite d'équipement liée au niveau personnage et les autres
conditions métier ne sont pas supprimées.

Le pipeline rapide conserve ses descripteurs, types OR, recherche/aliases,
minimum numérique signé, none distinct de0, exclusion de présence, molette
accélérée/arrêt zéro, reset individuel et pagination. Son état utilise un
minimum numérique par clé au lieu de conserver les anciennes plages textuelles
min/max du panneau retiré. Pas de second moteur de filtrage.
52 stats11/11/15/15 intactes ; Hunter effect:795/armeChasse.png reste dernier
colonne4 ;51 mappings et42PNG byte-identical ; Scale hors mapping inchangé.

### Composition et mesures

`SearchTypeFilters.vue` reprend les27 DcCompactControl de catégories dans
leur ordre antérieur7+3+5+6+6, désormais sur une ligne intrinsèque. Les deux
hosts globale/slot utilisent ce même composant ; SearchQuickFilters ne porte
plus que les quatre colonnes de stats. Aria-label/pressed, tooltip et bouton
natif restent identiques ; aucune extension UI ni workaround focus local.

Le header est `max-content minmax(0,1fr) max-content`, séparé par
`--dc-space-content`. La Search est téléportée dans sa cellule résiduelle,
puis vient directement Fermer. Largeurs des contrôles/icônes et gaps issus
des tokens UI projetés ; aucune constante95u/largeur responsive ajoutée.

| Largeur viewport | Bouton | Icône | Gap | Rangée27 | Search menu | Fermer |
|---|---:|---:|---:|---:|---:|---:|
|1920|32|20|8|1072|760|32|
|2560|43|27|11|1447|994|43|
|3840|64|40|16|2144|1520|64|

À1920 : catégories x20→1092, Search1100→1860, Fermer1868→1900 ; tous
alignés y20/hauteur32. La Search centrale fermée reste x437/y13/1046×48,
identique après ouverture/fermeture ; aucun raccourcissement de ce host.
À2560 la projection des boutons/gaps ne permet pas de forcer95u : le champ
résiduel994 découle de la vraie somme, sans fraction structurelle du bandeau.

### Scroll et espace libéré

Le scroll gauche est conservé **uniquement parce que les52 stats peuvent
déborder en faible hauteur**, pas pour compenser le panneau supprimé.
DcScrollArea edge-fade inchangé : sans overflow, masque absent ; aucun rail
ni tab stop de viewport. À1920×640 :592px de stats pour560px disponibles,
scroll indépendant nécessaire ; la dernière stat reste atteignable au clavier.
À1920×1080 : viewport gauche x20/y60/280×1000, dernières stats ày652 ;
après un gap, zone continue vide280×400 de y660 à1060. Aucun Niveau/Reset,
catégorie résiduelle, titre, carte ou placeholder n'y est ajouté.

### Validation et limites

- Ciblés99/99 ; suite380/380 ; build/typecheck PASS (avertissements Vite
  existants de chunk et imports Tauri conservés, hors sujet).
  Le contrôle final a révélé une assertion encore liée au gap vertical de
  l'ancienne grille de catégories. Après retrait de cette métrique inutilisée,
  ce test vérifie maintenant l'absence de catégories dans le bloc de stats ;
  les mesures réelles du bandeau/scroll restent exigées. Ce n'était pas un
  échec GPU ni une raison de conserver une règle CSS morte.
- ui:validate, ui:validate:strict, ui:boundaries, governance:check,
  git diff --check PASS. Strict0 ; legacy698→671 par suppression réelle des
  recettes avancées, dynamic30 inchangé. Aucune baseline/fingerprint/allowlist
  modifiée. Aucun autre nettoyage opportuniste.
- Fixture rendue des vrais composants :10 états dark/light dont1920×640,
  1920×1032,1920×1080,2560×1440,3840×2160.52stats/27types, bordures entières,
  ordre natif, clic/Entrée/Espace et scrolls indépendants vérifiés.
- Application réelle via navigateur isolé :12 configurations globale/slot
  ×dark/light ×1920/2560/3840, aucun overflow/collision du header ni erreur JS.
 27 catégories non coupées, tous les rectangles structurels du header entiers.
  Chaque catégorie activée/désactivée au clavier dans les deux modes ; états
  exclusion/numérique/neutre,0 actif, Hunter et recherche Lassay vérifiés.
  Tab reste dans Search ; fermeture rétablit la barre centrale ;72→144
  résultats par scroll. Offre3759 inchangée.
- Captures dark/light inspectées hors repo. La compétence frontend/Playwright
  a guidé les mesures et l'inspection ; Browser plugin absent, Edge isolé
  existant utilisé. Aucun contrôle de souris/clavier du bureau réel.
- Tauri/WebView2 sur5175 : Search globale laissée ouverte à1920×1032,
 27 images de catégories +52 icônes stats +72 images de cartes chargées,
  Search760 et Fermer32 aux positions attendues. Build, bibliothèque et thème
  inchangés. Le chargement asynchrone des images a été attendu avant capture.
  **La nouvelle géométrie attend toujours la validation visuelle humaine.**

### Ownership et reprise

Fichiers produit concernés : App.vue, SearchQuickFilters, nouveau
SearchTypeFilters, searchQuickFilters, buildGeometry.ts/css, style.css et
la liste d'éligibilité du dispatcher simpleTooltipGeometry (ancien trigger
retiré). Aucun changement aux cartes, aux données, au package UI ou auxPNG.
Tests adaptés : geometry-quick-filters, search-quick-types,
characteristic-field-button, hidden-type-offer, action-contract,
liquid-host-layering, desktop-tauri-window-shell. Les modifications
préexistantes hors ce périmètre sont préservées.

Sous-agents : aucun ; retrait de code/états/tests étroitement couplé, intégré
et vérifié par le main. Roadmap utilisateur byte-identical,
DOCUMENTATION_DRIFT_PENDING OUI ; UI et10 fichiers catalogue/état partagé
contrôlés par hash inchangés. Staging vide, aucun commit/push.
**NEXT : retour humain sur les27 catégories, le champ raccourci et la zone
bas-gauche libérée dans Tauri.** Ne pas commencer Niveau/Reset ou un autre
chantier avant ce retour.

## Search — Niveau et Reset filtres, 18 septembre 2026

### Décision et périmètre

Le bandeau27 catégories, la Search raccourcie, Fermer et les52 stats du jalon
précédent sont **validés humainement**. Son NEXT et le retrait TEMPORARILY_REMOVED
de Niveau/Reset sont supersédés par ce mandat : **LEVEL_CONTROL = IMPLEMENTED ;
RESET_CONTROL = IMPLEMENTED**. Aucune autre étape de filtres n'est ouverte.
Search global reste NON COVERED ; carte COMPOSITION COVERED inchangée.

### Architecture et comportement

`SearchLevelRangeControl.vue` compose un seul bouton natif `DcCompactControl` :
MIN, séparateur `-`, MAX. Une seule coque, aucun état coloré/toggle, aucun nouveau
token, matériau, rayon ou correctif focus. Les valeurs interactives héritent
Compact12/500/16 tabulaire. Nom accessible explicite MIN/MAX et instructions ;
`data-app-tooltip` réutilise le dispatcher et la géométrie publique existants.
Entrée/Espace activent le même reset natif que le clic.

L'état unique `searchLevelRange` d'App est partagé par globale/slot, comme les
autres quick filters. La borne haute vient de `characterLevel`, lui-même issu
de `build.characterLevel`, avec la normalisation canonique1..200 déjà existante.
L'initialisation après hydratation utilise le vrai build, pas le draft transitoire.
Filtrage inclusif via `Number(item.level || 0)`, comme la lecture de niveau
utilisée par les Conditions Search ; aucune nouvelle interprétation du corpus.

Les helpers purs `searchLevelRange.ts` ne possèdent que clamp, step et test
d'appartenance. **Aucun moteur de molette parallèle.** Le handler appelle
directement `acceleratedWheelStep(event)` inchangé : même WeakMap par contrôle,
direction, fenêtre360ms, streak et plafond10. La moitié pointée choisit MIN/MAX.
Un step vertical consommé prévient le scroll et sa propagation, y compris à
la borne ; deltaY nul n'est pas consommé. À la baisse, le build borne les deux
valeurs sans permutation :150–200→build120 donne120–120. La règle initiale sans
extension à la hausse est supersédée par la correction bornée ci-dessous.
Un clic redonne1–BUILD_LEVEL.

`resetSearchFilters()` est l'unique point de reset complet : minimums numériques,
exclusions de présence, catégories/types puis plage niveau. La query, le build,
le slot, l'item et le contexte hors filtres ne sont pas réinitialisés. Clic sur
Niveau = plage seule. Tous ces changements ramènent la pagination à72 ; la suite
du scroll continue72→144. Le libellé historique accessible « Réinitialiser les
filtres » est conservé ; texte court du bouton « Réinitialiser ».

### Composition et mesures réelles

Dans le scroll gauche existant, le wrapper de contenu devient flex vertical
(layout uniquement), les stats restent intactes, la rangée secondaire prend
`margin-top:auto`. Son espacement minimal est `--dc-space-content`. Ses colonnes
sont **les mêmes `--bp-geo-quick-tracks`**, alternant colonnes/pistes de gap :
Niveau couvre1/4, Reset5/8. Aucun136px, top absolu ou compensation responsive.

| Viewport | Niveau | Gap central réel | Reset | Largeur gauche | Bas de rangée |
|---|---:|---:|---:|---:|---:|
|1920×1080|136×32|8|136×32|280|1060|
|2560×1440|181×43|10|181×43|372|1413|
|3840×2160|272×64|16|272×64|560|2120|

À2560, le gap10 n'est pas forcé à11 : c'est la piste centrale de la répartition
entière canonique existante. Les deux spans comprennent chacun leur gap interne11.
Typos mesurées12/500/16,16/500/21,24/500/32. À1920×640, contenu632 pour viewport560 :
72px de scroll natif gauche, boutons atteignables par scroll ou Tab avec reveal.
Sans overflow, la rangée termine exactement le viewport sans masque edge-fade.
Pas de rail ni tab-stop de zone ajouté, aucune collision/crop/overflow horizontal.

Le header reste Search760/994/1520,27 catégories, un seul gap avant Fermer.
Stats11/11/15/15, Hunter final,51 mappings/42PNG, cartes, aliases et autres
surfaces restent inchangés. Aucun fichier UI, image ou contrat partagé édité.

### Validation

- Ciblés26/26 : helpers de plage, fonctions App réellement exécutées, moteur
  d'accélération réel sous horloge contrôlée, reset sans mutation de contexte,
  types/stats/tooltips et grille rendue. Série rapide MIN51,52,53,54,56,58,60,62,65,68 ;
  pause>360ms retourne au pas1 ; inversion et changement de cible aussi.
- Suite385/385 ; build/typecheck, validate/strict0, boundaries, governance et
  diff-check PASS. Avertissements Vite préexistants de chunks/imports seulement.
  Legacy671/dynamic30 inchangés ; aucun baseline/fingerprint/allowlist modifié.
- Application réelle isolée Edge :16 états globale/slot ×dark/light ×1920/2560/
  3840 et1920×640. Deux moitiés à la molette, clic Niveau, reset complet par
  Entrée, query/slot/build strictement conservés, clamp live, changement de
  surface, tooltips entières et pagination72→144 vérifiés.0erreur JS/overlay.
- Captures sombre/clair inspectées ; Browser plugin absent, compétences
  frontend-testing/Playwright utilisées pour QA isolée, aucun contrôle du bureau.
  Preuves locales temporaires non requises par les tests ou le produit ;
  assertions durables dans le repo.
- Tauri/WebView2 et Vite5175 ouverts : Lassay, plage140–194 (build194 conservé),
  Vitalité100/Force20, catégorie Dagues ; carte6981 présente, offre3759.
  Coques181×43, positionsx27/x218,y1322 dans fenêtre2560×1392.
  **Limite :** la permission Tauri `core:window:allow-unmaximize` est absente ;
  tentative de dimensionnement1920 refusée, aucun contournement ni changement
  de permission.1920 a été mesuré dans le navigateur isolé ; le témoin Tauri
  reste à la taille réellement disponible. Build/bibliothèque/localStorage
  strictement identiques avant/après la préparation des seuls filtres.

### Statut et reprise

**IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUALLY_VALIDATED.**
Position, proportions, lisibilité, molette et deux resets avec texte conservé
validés humainement ; ancien NEXT satisfait. Pas de tri-state catégories,
panoplie, filtre intelligent lancé lors de cette passe. Sous-agents : aucun, état/UI/tests couplés,
intégrés et vérifiés par le main. Roadmap byte-identical ; DOCUMENTATION_DRIFT_PENDING
OUI ; UI et catalogue/données partagées préservés. Aucun staging/commit/push.

### Correction bornée — MAX suivant le build, 18 septembre 2026

Validation humaine du jalon précédent acquise : géométrie, molette/accélération,
clic Niveau, Reset filtres et conservation du texte. La nouvelle décision ne
modifie que le watcher `characterLevel` dans App : l'ancien niveau est fourni
par Vue, pas par un deuxième état métier. Si `level > previousLevel` et
`range.max === previousLevel`, MAX prend le nouveau niveau avant le clamp
existant. Sinon le clamp reste seul applicable. MIN est préservé tant qu'il
reste dans les bornes. Aucun CSS, composant, helper de plage, moteur de molette,
reset, catégorie, statistique, icône ou fondation commune n'est modifié.

|Cas|Build avant → après|Plage avant|Plage après|
|---|---|---|---|
|A|194→200|140–194|140–200|
|B|194→200|140–180|140–180|
|C|200→120|150–200|120–120|
|D|100→150|50–100|50–150|
|E|100→150|50–90|50–90|
|F|100→150|reset Niveau →1–100|1–150|

G : texte Search strictement inchangé dans chacun des cas, y compris espaces.
Tests durables : extraction/exécution du vrai callback App pour A–G, contexte
global/slot, filtres et pagination protégés. Clamp pur toujours sans expansion.
Ciblés27/27 ; suite386/386 ; build/typecheck, validate/strict0, boundaries,
governance et diff-check PASS. Legacy671/dynamic30 inchangés, aucune baseline
modifiée. Vérification frontend isolée :24 essais A–F ×globale/slot ×dark/light
à1920, reset F par clic natif, changements via le vrai handler du build ;
rectangles Niveau/Reset identiques, aucun overflow/erreur JS, offre3759.
Captures sombre/clair inspectées, aucune nouvelle recette visuelle.

Relance explicitement autorisée : seul le processus BuildPlanner existant est
arrêté puis son exécutable debug relancé via `Start-Process -WindowStyle Hidden`.
Le serveur Vite5175 existant est conservé. Aucun terminal visible demandé,
aucun contrôle du bureau, souris/clavier utilisateur ou autre fenêtre.
Témoin Tauri/WebView2 laissé ouvert : build194 existant, Search Lassay,
plage140–194, autres filtres neutres. Build/bibliothèque/localStorage comparés
avant/après relance et préparation, empreinte identique ;0erreur JS observée.
Fenêtre2560×1392, contrôle181×43 ; aucune API de redimensionnement sollicitée.

**HUMAN_VISUALLY_VALIDATED : suivi MAX.** Décision acquise dans le mandat
pré-checkpoint du18 septembre ; ancien NEXT satisfait. Aucune autre étape
lancée lors de cette correction. Aucun sous-agent, staging, commit ou push.
Roadmap et UI préservés ; DOCUMENTATION_DRIFT_PENDING reste OUI.

## Search — Categories tri-state, 18 septembre 2026

Mandat humain borné aux27 catégories. État précédent binaire supprimé,
sans compatibilité morte. `App.vue` possède deux Sets réactifs disjoints,
initialement vides, partagés entre Search globale et Search par slot :
`includedItemSearchTypes`, `excludedItemSearchTypes`.

```ts
PASS = !excluded.has(type) && (included.size === 0 || included.has(type))
```

**Inclusions vides = wildcard/all implicite**, jamais une liste des27.
Cycle au clic natif, Entrée ou Espace : neutral→included→excluded→neutral.
Chaque transition efface la clé des deux Sets avant l'ajout éventuel dans un
seul. Dernier vert→rouge réautorise toutes les autres catégories non exclues,
par décision explicite. Exclusions toujours prioritaires, même face à un état
incohérent injecté en test. Helpers typés dans `searchQuickFilters.ts` ; ordre,
représentants, taxonomie/slots et pipeline de résultats existants conservés.
Changement de catégorie = pagination72, texte/plage/stats inchangés.
`resetSearchFilters` existant vide les deux Sets, stats et plage ; query exacte,
espaces compris, build et slot restent inchangés. Aucun second reset.

### Rendu / accessibilité / limite de conformité

`SearchTypeFilters` reste une rangée de27 `DcCompactControl` natifs, icônes
décoratives et géométrie existantes. Le bouton décrit son état par
`Coiffe — neutre/inclus/exclu`, sans se présenter comme toggle binaire.
`aria-pressed` retiré : son ancien matériau selected aurait changé le fond,
ce qui ne correspond pas aux contours caractéristiques demandés.
Tooltip par dispatcher existant : `Coiffe — inclus · Clic : changer d’état`.
Aucun handler wheel/contextmenu, aucune intervention sur le focus commun.

Réemploi visuel local demandé explicitement : seuls les pigments du contour
changent, `--success` pour inclusion, `--dc-danger` pour exclusion. Matériau,
fond, rayon, épaisseur, ombre/états hover-focus restent au contrôle commun.
Portée : ces27 boutons uniquement ; **LOCAL JUSTIFIÉ / NON COVERED**, pas un
standard DS. Motif : cohérence avec les états des caractéristiques Search.
Exception révocable, à retirer lorsqu'un contrat include/exclude commun
validé existe. Aucun nouveau token, aucune modification DofusCompanionUI.

### Preuves

- Tests durables A–I : wildcard,3 transitions,2 inclusions, exclusions seules,
  mixte, disjonction, veto, dernier vert. J/K : vrais handlers App extraits,
  composition plage/stats, query exacte, reset central, source partagée.
- Tests Outil/Pioche adaptés : inclusion27/31, exclusion4 puis wildcard3728,
  retour neutre3759 ; exclusions catalogue inchangées.
- Fixture réelle contrôles/scroll :10 configurations,3 états, Enter/Space,
  pigment, aria, tooltip, border-box/fond/rayon et scroll gauche indépendant.
- Ciblés30/30 ; suite391/391 ; build/typecheck, validate/strict0,
  boundaries/governance/diff PASS. Legacy671/dynamic30 inchangés ; aucune
  baseline/fingerprint/allowlist modifiée. Warnings Vite chunks/imports existants.
- App réelle dans Edge headless isolé :16 configurations globale/slot ×2thèmes
  ×1920/2560/3840 et1920×640. Images chargées, états et résultats DOM vérifiés,
 0overflow/erreur JS, icônes centrées. Dimensions identiques entre neutral,
  included et excluded. Pagination réelle72→144 puis72 ; état conservé au
  passage global→slot. Fenêtre courte : Reset accessible via scroll gauche.

|Viewport largeur|Bouton|Gap|Rangée27|Search restante|
|---|---|---|---|---|
|1920|32|8|1072|760|
|2560|43|11|1447|994|
|3840|64|16|2144|1520|

Mesures avant disponibles à1920 et3840 une fois le resize stabilisé ; les
captures initiales prises avant le RAF de resize ou hydratation image ont été
écartées de la comparaison. Toutes les dimensions finales sont vérifiées par
la fixture permanente et entre les3 états, sans modifier le CSS de layout.
Les probes temporaires ont été corrigées pour attendre hydratation, resize et
fin des transitions ; aucun contournement produit pour les faire passer.
Captures dark/light inspectées. Un timeout temporaire de navigation locale
a nécessité un nouvel essai ; run final complet sans erreur JS.

Preuves temporaires non dépendantes : mesures JSON, captures et probes locales ;
aucune dépendance produit.
Tauri/Vite5175 laissés ouverts après relance cachée autorisée : Search Bouftou,
Coiffe verte, Cape rouge,25 neutres ; aucun contrôle souris/clavier du bureau.
**HUMAN_VISUALLY_VALIDATED**, cycle/états catégories et modèle include/exclude,
sur décision explicite du mandat pré-checkpoint du18 septembre.
Search globale NON COVERED ; carte COMPOSITION COVERED et autres chantiers
inchangés. Aucun sous-agent : modèle/présentation/tests couplés ; compétence
frontend-testing-debugging utilisée pour QA isolée, sans installation plugin.
Roadmap préservée, DOCUMENTATION_DRIFT_PENDING = OUI. Aucun staging/commit/push.
Ancien NEXT satisfait ; ni filtres panoplie ni autre sujet démarrés dans cette passe.

## Search — easy wins locaux, 18 septembre 2026

**Historique : migration thème DcAction refusée humainement puis annulée dans
la section suivante.** Les autres easy wins restent actifs. Les résultats
ci-dessous décrivent cette passe, pas le design final du thème.

Mandat limité à quatre corrections issues de l'audit de conformité courant.
Baseline : HEAD `1296f0773613240bc80b93522d4117fc4ed494fb`,22 modified et51
untracked physiques préexistants, staging vide. UI consommée inchangée
`b297138a073cc1f00c1fdf026fdffdcfc375d1fa`. Aucun travail sur les autres écarts.

### Produit et nettoyage bornés

- État vide global : `!searchResults.length`, à la place du garde `query.trim()`.
  Message « Aucun équipement trouvé. » et classe existants ; slot inchangé.
  Query vide/filtres neutres affiche les résultats, query vide/filtres sans
  résultat affiche le message, query non vide sans résultat également.
- Bouton thème : `DcAction variant="icon"`, classe sémantique
  `search-theme-action` sans aucune règle CSS hôte. Même aria-label dynamique,
  glyphes light_mode/dark_mode, mousedown.prevent/click.stop, `toggleTheme` et
  clé locale `buildplanner-theme`. Dispatcher tooltip existant non modifié.
  Ancienne recette30/21/rayon999 supprimée ; action/glyphe32/20 à la référence,
  puis43/27 et64/40 par projection commune. Aucun contournement d'insertion.
- Fixture : plus de représentation latérale ni heading h4 artificiel.
  Identité image→h3→métadonnées inline, alignement centré, gap4, image projetée48 ;
  vrais styles globaux, scoped SC1/SC2 et contexte Geometry. Typo S1 comparée au
  relevé canonique avec la seule taille locale12, sans prétendre utiliser Data14.
  Séparateur1/inset8, stats18/gap4, titre14/900/20 ; assertions métier conservées.

|Groupe mort revérifié|Retrait précis|Consumer actif préservé / preuve|
|---|---|---|
|representation|Bloc local et grille projetée|Aucune occurrence dans la carte réelle ; identité SC2 conservée|
|h4 sections|Règle et deux sélecteurs groupés|Sections actuelles portent aria-label ; p/strong/S1 conservés|
|Image48 locale|width/height uniquement|object-fit conservé ; buildGeometry projette toujours48/64/96|
|Ancien header/close slot|span:first-child, slot-picker-close, branches groupées|Seul slot-picker-panel actuel = equipped-slot-details ; header en div ; item-set-dialog-close non supprimé|
|build-search-field-height|Déclaration sans lecture|DcQuasarFieldAdapter possède la hauteur Search|
|build-search-inset|Déclaration et trois lectures supplantées|Padding fermé par buildGeometry ; ouvert=0 ; panneau équipé left50%/right:auto|
|Bouton thème dupliqué|Deux recettes identiques + projection30/21|Remplacées ensemble par DcAction, sans CSS local|

Grille fermée side/centre/side, caches d'images, descendants de carte, autres
tooltips et surfaces dérivées n'ont pas été modifiés. Aucun test, baseline ou
fingerprint affaibli pour masquer un consumer encore actif.

### QA et validations

- Ciblés73/73 (`search-rich-choice`, `search-compact-card`, `action-contract`,
  `geometry-quick-filters`) ; suite394/394 ; `npm run build` incluant vue-tsc PASS.
- `ui:validate`, `ui:validate:strict`, boundaries, governance et diff-check PASS.
  Strict0 ; legacy671→669 (deux rayons999 retirés) ; dynamic30 inchangé.
  Warnings Vite imports/chunks déjà présents, pas de nouvelle erreur de build.
- App réelle Edge headless isolée :12 configurations globale/slot ×dark/light
  ×1920/2560/3840. Port5187, catalogue local réel, profil éphémère, sauvegarde/
  Sync/updater neutralisés uniquement par harness hors repo. Page identifiée,
  non vide, aucun overlay framework ni erreur JS. Les404 optionnels déjà
  observés sur tx_weaponRes.png, tx_spellsRes.png et modifiers ne concernent pas
  les deux changements ; aucune image de carte témoin cassée.
- Comparaison exacte avant/après des rectangles header, champ,27 catégories,
  fermeture, viewport et toutes les cartes Bouftou : delta0. Cartes192/256/384 ;
  Search760×32 /994×43 /1520×64. Seule l'action interne adopte son contrat32/43/64,
  à la place de30/40/60 : son occupation dans le prepend change normalement.
- États vides avec/sans query, globale/slot :24 cas PASS après correction ;
  retour aux filtres neutres montre les résultats sans message. Bascule réelle
  thème et persistance testées dans chaque configuration ; Entrée/Espace et
  focus clavier testés séparément. Search fermée : rectangle de rangée stable.
  Captures sombre/clair et état vide inspectées ;0overflow horizontal du document.
- Tauri/Vite5175 relancés avec hôtes console cachés, sans souris/clavier/bureau.
  Garde DEV Sync/updater existant activé au lancement, aucun produit modifié.
  WebView2 réel2560×1392 laissé sur Bouftou,22 cartes, thème dark, action43×43.
  Build/bibliothèque/localStorage/thème comparés avant/après préparation :
  identiques ; catalogue3759, aucun overlay ni erreur JS observée.

La compétence frontend-testing-debugging a imposé la boucle de QA rendue.
Browser plugin absent : Playwright du repo, sans dépendance installée.
Preuves locales facultatives (aucune dépendance durable) : mesures et captures
avant/après.

### Statut et suite

**Retour humain reçu : bouton thème DcAction REFUSÉ.** Le retour historique
transitoire est décrit ci-dessous et attend sa propre vérification humaine.
Rendu/structure internes de Search Item Card PASS, aucune refonte ; conformité
de son arbre utile encore PARTIAL à cause des tooltips participants hors mandat.
Le jalon humain COMPOSITION COVERED du14 septembre reste historique et n'est
ni une nouvelle promotion ni une preuve de fermeture des écarts récents.
Search global reste NON COVERED / PARTIAL. Capacité numérique, tooltips Escape
et survol, focus-visible DcCompactControl restent explicitement ouverts ;
Remplacer/Conflits/tooltips riches/Bibliothèque/responsive général non traités.
NEXT de cette passe satisfait par le refus ; reprise dans la section suivante.
Roadmap humaine byte-identical, UI/AppData préservés ; DOCUMENTATION_DRIFT_PENDING
OUI. Aucun sous-agent : corrections locales liées, sans gain indépendant.
Aucun staging, commit ni push.

## Search — retour thème historique pré-checkpoint, 18 septembre 2026

### Décision humaine et ownership

La migration thème DcAction ci-dessus est explicitement refusée. Autorisation
bornée de rétablir exactement son état immédiatement antérieur, sans nouvelle
variante ni conception du chrome. **THEME_BUTTON_CURRENT_STATE =
HISTORICAL_VERSION_RESTORED_FOR_CHECKPOINT ;
THEME_BUTTON_HUMAN_VALIDATED_FOR_CHECKPOINT = YES ;
THEME_BUTTON_FINAL_DESIGN = OPEN.**
Exception locale transitoire : seul le bouton thème Search et son CSS historique,
pour ce checkpoint ; retrait lors du futur chrome commun aux apps (thème,
contrôles fenêtre, drag frameless). Ni fondation ni design final conforme.
L'humain accepte visuellement cet état restauré pour le checkpoint. Cette
validation ne prétend pas à une identité pixel-perfect avec l'ancienne version
et ne clôt pas le design final ; la migration DcAction reste refusée.

Validations humaines acquises dans ce mandat : géométrie Search,27 catégories
sur une ligne, tri-state/include-exclude, Niveau/Reset, suivi MAX avec
BUILD_LEVEL, famille d'icônes/noms DofusDB, Pièges/Puissance Pièges/Renvoi et
deltas visibles concernés de Search Item Card. Ces lots ne sont plus pending.
La vérification humaine du bouton restauré reste seule attendue pour ce retour.

### Retour exact et conservation des autres easy wins

- `App.vue` : bouton natif `search-icon-button`, `type="button"`, aria-label
  dynamique, light_mode/dark_mode, mousedown.prevent/click.stop et toggleTheme
  d'origine. Ni handler ni persistance ni dispatcher tooltip modifiés.
- `style.css` : deux copies historiques identiques remises à leur emplacement,
 30px/inline-grid/padding0/border0/rayon999/fond transparent/muted/cursor pointer ;
  hover text/button d'origine, aucun focus local nouveau. Leur duplication
  historique n'est pas nettoyée dans ce retour exact.
- `buildGeometry.css` : projection historique s30 et glyphe s21 ; tailles
 30/40/60, glyphes21/28/42 aux1920/2560/3840. Aucun autre legacy restauré.
- `search-rich-choice.test.ts` : seules les assertions thème et son groupe de
  suppression CSS changent. Fixture SC1/SC2, état vide global, géométrie, S1,
  Weapon Info/Conditions/effets/modificateurs et six nettoyages hors thème conservés.
- Stat-icons,51 mappings/42 PNG, noms DofusDB, Hunter/Scale inchangés ; aucun
  framing ni hotlink, aucun changement UI commun ou baseline/fingerprint/allowlist.

### Preuves de rendu et comportement

Compétence frontend-testing-debugging / Playwright : navigateur Edge headless
isolé sur5187 (Browser plugin absent), aucun contrôle du bureau. Même application
et catalogue local, sauvegarde/Sync/updater neutralisés dans le harness hors repo.
Douze états globale/slot ×dark/light ×1920/2560/3840 : rectangles du bouton,
rayon/glyphe/aria, header/champ/27 catégories/fermeture/viewport et toutes les
cartes Bouftou exactement identiques à `before.json`, antérieur à DcAction.
Le centrage historique du bouton40 dans la ligne43 produit encore y28.5 à2560 :
fraction historique volontairement conservée, pas une nouvelle correction Geometry.

Captures1920 sombre et claire inspectées, **byte-identical** à l'avant DcAction :
SHA-256 sombre `360d5bffdc3a599d63b537c601bfdd30baee74207222a0b6e6ad4d9defdcb966`,
clair `d00063d105be4fb49b2b5f14c3d56ea2e9264b2f0d6a7c571657d968f135bc65`.
Pas de clipping/overflow ou overlay framework nouveau.24 états vides après
filtrage avec/sans query PASS, message corrigé conservé. Bascule clic/persistance
testée dans les12 états ; Entrée/Espace et focus-visible natif testés séparément,
rangée Search fermée stable.0 erreur JS ; mêmes trois404 optionnels préexistants
(tx_weaponRes, tx_spellsRes, spell-applied-build-modifiers), pas de régression.
Preuves temporaires facultatives : fichiers `restored*` comparés aux `before*` ;
aucune dépendance produit/documentaire.

Tauri relancé via son exécutable debug, `Start-Process -WindowStyle Hidden`,
sans console visible ni souris/clavier utilisateur ; Vite5175 conservé avec le
garde DEV anti-Sync/updater existant. WebView2 réel2560×1392 : Search Bouftou,
22 cartes, dark, bouton40×40, offre3759, aucun overlay ni erreur JS observée.
Build/bibliothèque/localStorage/thème identiques avant/après relance/préparation ;
142 fichiers catalogue/buildplanner/icônes AppData inchangés avant/après relance.
App laissée ouverte ; validation humaine reçue ensuite :
**HUMAN_VISUAL_VALIDATION_REQUIRED = NON** pour l'état transitoire du bouton
thème uniquement. Aucun design final ni identité pixel-perfect certifiés.

### Validation et statut pré-checkpoint

Ciblés73/73 ; suite finale394/394 ; build/typecheck PASS. Deux échecs intermédiaires
étaient dus à la cellule documentaire `PARTIAL / NON COVERED` : statut de
certification rétabli à `NON COVERED`, maturité `PARTIAL` dans la colonne preuve,
sans modifier/affaiblir les tests de portée. Validate/strict0 et boundaries PASS.
Governance et diff-check PASS après recalage des documents. Git conserve les
22 modified/51 untracked physiques préexistants,0 suppression et staging vide ;
seuls les huit fichiers annoncés de cette passe changent au sein de cet état,
aucun nouveau chemin. Tous les autres fichiers de la baseline restent identiques.
Legacy669→671 correspond exactement aux deux rayons historiques restaurés ;
dynamic30 inchangé. Warnings Vite imports/chunks préexistants seulement.

**SEARCH_GLOBAL_COMPOSITION = PARTIAL ; Search global = NON COVERED.**
Le jalon Search Item Card et ses B locaux ne sont pas promus en fondations.
Dettes UI communes **reportées explicitement et non bloquantes pour ce checkpoint** :
focus-visible DcCompactControl (27 catégories, Niveau, Reset) et contrat
hover/interactivité DcTooltip ; préexistantes, chantier UI séparé, aucun workaround.
Capacité numérique des filtres et fermeture tooltip Échap restent ouvertes.

Roadmap mise à jour sur autorisation explicite, uniquement l'état Search et le
futur chrome ; reste du contenu humain préservé. PROJECT_STATE et status frontend
recalés ; drift historique du checkpoint documentaire non effectué distingué de
ce recalage local autorisé. Aucun sous-agent : retour local précisément borné,
preuves historiques déjà disponibles, pas de gain indépendant. Aucun staging,
commit ni push. NEXT : vérification humaine du retour thème, puis chrome commun
sous nouveau mandat, sans commencer ce chantier ni les autres dettes.
