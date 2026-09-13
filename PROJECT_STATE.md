# État actif — BuildPlanner

> **Mis à jour :** 13 septembre 2026. Ce fichier est le bâton de relais : il décrit
> l'état actif, pas l'historique détaillé ni le contrat de design.

## Reprise immédiate

- **CHECKPOINT B5 + LIQUID + SEARCH COMPACT SC2.5 — autorisé humainement.**
  Typography B5 canonique et lifecycle Liquid consommés par le SHA UI poussé
  `806d41b738002a1e550ed772d6f6cf64b315bac3` (package/lock/npm install),
  sans injection locale finale. UI111/111 et Liquid19/19 ; distribution141 fichiers,
  135 byte-identical, six écarts limités aux scope IDs catalogue/noms minifiés.
  Conditions SC2.5 **VALIDÉES HUMAINEMENT et inchangées** : échec connu seul,
  warning Danger + icônes dédupliquées, après équipement, OU/inconnu et aria.
  Unique delta final : vrais ItemSpecialEffect en `dmgSort.png` + `special.name`,
  dense18/gap4/texte12/700/18 à1920, projetés ; descriptions conservées.
  Les21 effets724 « Titre : #3 » restent ordinaires, sans cette icône.
  QA108 cartes dark/light1920/2560/3840 :0/2064 fractions structurelles,
  375 lignes S1/arme protégées ; Conditions/Weapon Info/header inchangés.
  BP255/255, ciblés77/77, build/typecheck/validate/strict0/boundaries/governance PASS ;
  legacy697/dynamic29. Tauri réel : cinq cycles fermé→Search→refermé PASS,
  asset chargé18×18, SHA source identique ; aucun pageerror/nouvelle404.
  Le correctif Liquid est validé humainement ; seule inspection de la nouvelle
  icône reste utile, sans autre décision d'anatomie ni promotion Search.
  **NEXT : reprendre l'audit catalogue déjà produit, classer d'abord les items
  à GARDER avant toute décision d'exclusion. Aucune exclusion appliquée.**
  [Rapport catalogue](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md) :
  4093 recherchables, KEEP3207 / DATA_ISSUE200 / REVIEW680 / candidats6.
  [Preuves du checkpoint](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#checkpoint-b5--liquid--search-compact-13-septembre-2026).
  Search reste **NON COVERED**. Roadmap exclue, byte-identical ;
  **DOCUMENTATION_DRIFT_PENDING OUI** (ownership préexistante inchangée).

### Historique B5 / SC2.x — états des passes avant le checkpoint ci-dessus

- **SEARCH COMPACT CARD SC2.4 — base antérieure conservée hors deltas SC2.5.**
  Gate PASS : la rangée28 du prototype n'a plus de responsabilité propre ;
  zone et image consomment ensemble `--dc-data-icon-track-size-dense`18/24/36.
  Décalage vertical local retiré ; gap réel image→valeur = dense4/5/8,
  bloc40/53/80. Largeurs36/48/72, centres X, séparateurs SC2.3, header,
  S1/armes, Conditions et données descriptives conservés.
  QA45 cartes :93 centres alignés,0/2088 fractions,375 lignes protégées.
  Ciblés42/42, typecheck/strict0/boundaries PASS ; legacy697/dynamic29 inchangés.
  Audit READ-ONLY :21 lignes ordinaires effect724 « Titre : #3 », pas des noms
  ItemSpecialEffect perdus ;75 vrais effets nommés conservent nom/description.
  Aucun masquage, renommage ou nouveau rendu des21 lignes.
  **NEXT historique remplacé par SC2.5 ci-dessus.** B5/SC1/SC2.1/SC2.2B/SC2.3 conservés
  hors cette seule réduction verticale ; Search NON COVERED.
  [Preuves SC2.4](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#sc24--vrai-gap-dense-et-audit-des-21-descriptions-12-septembre-2026).
  Tauri/HMR5175 conservés ; QA Edge isolée, pas de certification optique WebView2.
  UI/roadmap byte-identical ; DOCUMENTATION_DRIFT_PENDING OUI maintenu.
  Aucun staging/commit/push ni promotion.

- **SEARCH COMPACT CARD SC2.3 — base antérieure conservée hors rangée Weapon Info.**
  Deux deltas sur SC2.2B : Weapon Info `row-gap: var(--dc-dense-row-gap)`,
  et frontière Header→premier bloc réel via le séparateur SC2 existant.
  Gap vertical8→4 à1920 (11→5/16→8 projetés), bloc54→50/72→66/108→100.
  Rangée icône28 conservée : distance image→line-box13→9 à1920, distincte du gap.
  Aucun séparateur si body absent ; sinon nombre de séparateurs = blocs body.
  Cellules36/48/72, icônes18/24/36, gap horizontal8/11/16, formats SC2.2B,
  Critique absent quand impossible et centres X inchangés.
  QA45 cartes aux trois résolutions :93 centres alignés,0/2088 fractions,
  375 lignes S1/arme et Conditions/spéciaux/header interne inchangés.
  Ciblés41/41, typecheck/strict0/boundaries PASS ; legacy697/dynamic29 inchangés.
  NEXT historique remplacé par SC2.4 ci-dessus ; Conditions / rendu des effets
  descriptifs restent hors mandat d'implémentation.
  B5/SC1/SC2/SC2.1/SC2.2B préservés hors ces deltas, Search NON COVERED.
  [Preuves SC2.3](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#sc23--micro-gap-weapon-info-et-frontière-headerbody-12-septembre-2026).
  Mesures/captures : `D:\Temp\BuildPlanner-search-sc23-2026-09-12`.
  UI/roadmap byte-identical ; DOCUMENTATION_DRIFT_PENDING OUI maintenu.
  Aucun satellite, promotion, staging/commit/push.

- **TYPOGRAPHY B5 CANONICAL — état historique avant validation/checkpoint ci-dessus.**
  Heading14/900/20, Data14/700/18, Body12/500/18, Compact12/500/16 ;
  tailles et line-boxes projetées indépendamment. Data capacities36/44 ;
  quick64×32/pistes28/36 et toutes les coques conservées.
  QA isolée aux1920/2560/3840 : 21 états, 1596 fragments B5 conformes,
  0/2700 fractions structurelles, Prospection0/0/0 pixel perdu.
  UI106/106 et BP238/238 ; builds/typechecks, strict0, boundaries PASS ;
  legacy696/dynamic28 inchangés. Search reste NON COVERED.
  Library date8/700/10 = **C — LEGACY / NON CONFORME**, collision connue
  non corrigée. C5 focus, detailed filters, icônes/Renvoi et renderer gelés.
  UI consommée par copie locale autorisée du dist (141/141 fichiers identiques),
  conservée pour le test ; package/lock restent au vrai SHA6c4c434….
  **Aucun nouveau repin Git effectué pour B5**, aucun staging/commit/push.
  Tauri/WebView2 lancés, Vite/HMR5175 HTTP200 ; garde DEV Sync/updater actif.
  **NEXT : tester le confort, la densité et la hiérarchie B5 dans Tauri ;
  attendre ensuite une autorisation Git fraîche avant checkpoint UI et repin.**
  [Preuves et inventaire des reliquats](research/frontend-audit/TYPOGRAPHY_B5_CANONICALIZATION_2026-09-12.md).
  Roadmap et cinq audits historiques byte-identical ; DOCUMENTATION_DRIFT_PENDING OUI.

### Checkpoint antérieur — historique, avant B5 local

- **Geometry canonique — VALIDÉE HUMAINEMENT, repin Git effectué.**
  UI_LOCAL_READY = OUI ; BUILDPLANNER_LOCAL_READY = OUI.
  Le D typographique est résolu humainement : taille et line-box sont projetées
  indépendamment depuis les références UI. Label 14/21 → 19/28 → 28/42
  aux 1920/2560/3840 ; aucune surcharge locale 28 px.
  **0 fraction structurelle sur 6 192 mesures**, contre 123 avant la décision.
  Modules canoniques `compositions/buildGeometry` / `useBuildGeometry`, sans
  runtime/flag V0→V5. Tests/fixtures migrés ; suite BuildPlanner **238/238**,
  UI **101/101**, builds/typechecks, strict 0, boundaries/governance/diff PASS.
  Legacy **696**, dynamic **28** : +13 projections bornées moins 9 constantes
  retirées, aucune baseline/fingerprint modifiée.
  Consumers COVERED affectés recertifiés pour cette migration : Bonus Pano,
  Conditions, panneaux denses, Allocation, FM, Tags, header et bibliothèque /
  menus/actions. Tests runtime réels + fixtures publics explicités dans
  [la preuve canonique](docs/BUILD_GEOMETRY.md).
  Search demeure **NON COVERED** ; quick filters **B — LOCAL JUSTIFIÉ / NON COVERED**.
  UI canonique poussée et consommée par package/lock/installation :
  `6c4c43407af0047df0036c42cd2a9941f646bc47`.
  **CANONICAL_UI_REPIN EFFECTUÉ**, installation locale temporaire remplacée.
  Équivalence dist : 135/141 byte-identical ; six fichiers ne diffèrent que
  par les identifiants scoped du catalogue et noms minifiés, sans delta fonctionnel.
  Référence1920 et ×2 exact3840 ; projections intermédiaires quantifiées.
  **Dette Bibliothèque non bloquante : rack visuellement trop haut, relation
  gaps/boutons à revoir dans son futur chantier ; pas corrigée ici.**
  C5 focus, detailed filters, iconographie/Renvoi, renderer et viewport<1920
  restent différés ; aucun de ces chantiers n'est prétendu finalisé.
  **NEXT après checkpoint : audit des fondations visuelles, dans l'ordre
  typographie → iconographie → rayons.** Ensuite seulement detailed filters
  et autres sous-zones produit, sous mandat distinct.
  Tauri/Vite 5175 laissés ouverts, garde DEV Sync/updater conservé ; QA Edge
  isolée, aucune prise de contrôle du bureau ni donnée utilisateur modifiée.
  Roadmap byte-identical, DOCUMENTATION_DRIFT_PENDING OUI.
  Checkpoints UI puis BuildPlanner autorisés ; aucune release ni autre chantier produit.

### Historique de reprise (ne décrit pas la certification du diff local)

- **Geometry V5 — 11 septembre 2026 : implémentée, EXPERIMENTAL / NON COVERED.**
  Clarification humaine acquise : sortie entière sur les seules structures V5 ;
  fractions historiques détaillé/centrages/internals conservées. V5 remplace V4.
  Un facteur largeur/1920, nearest entier, résidus uniquement dans les espaces ;
  aucun transform/zoom, matériau/rim1 inchangé. V3 demeure la source1920.
  Parité1920 à état identique Build/Search/détaillé :0 différence mesurée.
  Shell2560 :16/555/11/1396/11/555/16 ; slots128, minis53, EXO171,
  cartes256, quick85×43/pistes37/48. À3840 : briques×2, remainder0.
  V5_STRUCTURAL_FRACTIONS=0 sur6192 mesures (1920/1921/2560/3840).
  51 quick/ordre, détaillé52, machine, Renvoi/pagination conservés.
  Ciblés28/28, suite237/237, build/typecheck, strict0/legacy692/dynamic15,
  boundaries/governance/diff PASS ; aucune baseline/fingerprint modifiée.
  **NEXT : validation humaine V5 sur l'écran2K, pas de nouvelle implémentation.**
  [Preuves V5](research/frontend-audit/EXPERIMENTAL_GEOMETRY_V5_2026-09-11.md).
  QA Edge isolée sans contrôle du bureau ; Tauri/Vite5175 laissés ouverts.
  Rapports V0→V4, roadmap et UI inchangés ; drift conservé. Aucun commit/push.
- **Geometry V4 — 11 septembre 2026 : EXPERIMENTAL / NON COVERED / RÉVOCABLE.**
  V3 validée visuellement par l'humain à1920 ; V4 teste uniquement son centrage.
  Une seule couche DEV `.bp-experimental-geometry-v4` remplace V3 : le parent
  commun `build-workspace` devient le canvas1920, `margin-inline:auto`, avec
  les deux insets12 inclus. Le shell/fond natif reste pleine largeur viewport.
  Offsets mesurés aux1920/2560/3840 :0/320/960 par côté, sans scaling.
  Build et Search partagent ce parent : Search x12/332/972, largeur1896.
  Intérieur V3 inchangé :12/416/8/1048/8/416/12, résiduel0, slots96,
  minis40, EXO128, actions32, cartes192, filtres64×32/pistes28/36.
  51 filtres/ordre11/11/15/14, détaillé52 et machine inchangés. `-9999`,
  renderer, iconographie et responsive<1920 hors scope ; axe vertical inchangé.
  **Historique : validation demandée ici, puis V4 rejetée par le mandat V5.**
  Ciblés24/24, suite233/233, build/typecheck et validateurs verts ;
  strict0/legacy693/dynamic14 : +1 legacy pour la référence locale1920px
  explicitement expérimentale, aucune baseline/fingerprint modifiée.
  Parité V3 exacte à1920 sur Build équipé/Search/détaillé ; coordonnées relatives
  et dimensions identiques aux trois largeurs, aucune nouvelle cassure observée.
  QA navigateur isolée, sans contrôle du bureau ; Tauri/Vite5175 laissés ouverts.
  [Preuve V4](research/frontend-audit/EXPERIMENTAL_GEOMETRY_V4_2026-09-11.md).
  Rapports V0/V1/V2/V3 conservés byte-identical comme historique.
  Les certifications ci-dessous décrivent le mode sous-jacent, pas V4.
  Roadmap byte-identical / DOCUMENTATION_DRIFT_PENDING OUI ; Sync hors scope.
- **Checkpoint Recherche riche — 10 septembre 2026 : validation humaine acquise.**
  C1/C2/C3/C4/C6/C7/C8a/C8b/C9 sont validés dans leurs périmètres documentés,
  sans promotion globale. C5 conserve inline-action et son rendu texte validé ;
  sa géométrie définitive de focus reste différée. **Search NON COVERED**.
  Le mandat de checkpoint valide la grammaire C9 pilotée par l'icône (section AB) :
  valeurs/plages intactes, description accessible complète, 1 310 lignes sans
  crop/overflow aux cartes179/243/371. La section AC de l'audit Search donne
  désormais l'état courant ; les états antérieurs ci-dessous restent historiques.
  UI consommée : `a15419b88cbf13ad20799514756ecdcae171be31`.
  Bonus Pano et Conditions restent COMPOSITION COVERED, avec les exceptions
  clavier connues Conditions / FM globale explicitement conservées.
  **NEXT : chantier séparé des filtres Search, NON COVERED**, sous nouveau mandat.
  Ensuite : C5 focus différé et futur audit exhaustif Search avant toute promotion.
  Aucune nouvelle correction produit dans ce checkpoint. Validation fraîche :
  ciblés101/101, suite220/220, build/typecheck, validate/strict0, legacy691/dynamic14,
  boundaries, governance et diff verts. Roadmap byte-identical,
  DOCUMENTATION_DRIFT_PENDING OUI.
- **FM / C8b — 9 septembre 2026 :** opt-out Tab local FM appliqué via
  `viewportTabbable=false` du rail stable ; géométrie, rail, molette, lignes et
  Tags conservés. Exception clavier ajoutée à la liste courte ci-dessous.
  **C8b FERMÉ : Option A validée puis implémentée**,55 noms de base par keyword
  dans le domaine, unités/alias séparés ; consumers simples migrés, sans layout.
  Section X de l'audit Search fait autorité sur V/W (audit avant décision).
  Capacité dense/Bonus PASS,7992 lignes de paliers et4093 items Search contrôlés ;
  aucun nouveau wrap S1. Invocations : noms découplés des chemins d'icônes.
  C8a reste ponctuellement validé, Search NON COVERED ; C5/focus différé,
  autres C inchangés. Aucun D résiduel sur les noms simples de ce registre.
  **NEXT : autres points Search ouverts, sous mandat distinct**, pas de promotion.
  Registre7/7, suite213/213, build/strict0/legacy691/dynamic14/boundaries verts.
  QA isolée sans contrôle du bureau ; Tauri existant conservé.
  UI `a15419b88cbf13ad20799514756ecdcae171be31` inchangée.
  Roadmap byte-identical, **DOCUMENTATION_DRIFT_PENDING OUI**.
- **Actualisation Liquid / C7 — 9 septembre 2026 : C7 FERMÉ, Search NON COVERED.**
  Emprise pleine zone et anatomie image/métadonnées puis titre/Panoplie validées
  humainement. Grille CSS dix pistes égales, sans quantification JS : aux références
  1920/2560/3840, viewport1862/2502/3782, carte179/243/371, gap8, reliquat0.
  Fondations14/8 conservées ; hors références : best-effort, pas certification.
  Masquage rejeté annulé : les trois panneaux arrière peignent de nouveau,
  émetteurs actifs, mais restent inert. Aucun traitement spécial du glow Bonus.
  Liquid canonique blur10, contenu net, X34 et géométrie conservés.
  Les filtres NON COVERED (hauteur216,5px) sont un chantier distinct, pas un
  bloqueur C7. Portée des références limitée à Search, sans migration globale.
  **Décision edge-fade du 9 septembre :** viewport jamais dans Tab, aucun ring
  de zone ; limitation clavier passive Conditions acceptée comme exception connue,
  sans résolution dans cette passe. UI poussée puis réellement installée :
  `a15419b88cbf13ad20799514756ecdcae171be31` (package, lock et verrou installé).
  Les cinq déclarations edge-fade appliquent le contrat commun sans opt-out local.
  Bonus : deux props redondantes retirées, marqueurs/tests adaptés ; COVERED conservé.
  Conditions : COVERED conservé avec l'exception clavier passive connue ci-dessous.
  NEXT : validation humaine Search/Bonus/Conditions dans Tauri, sans nouvelle DA.
  Liquid restauré et C7 inchangés. C5/focus différé et C8b/labels globaux ouverts ;
  C6 fermé, filtres séparés. Suite204/204, strict0/legacy691, build et QA isolée verts.
  Preuves section U, après historique S et décision T de l'audit Search ;
  section R historique supplantée pour le masquage et le statut C7.
  Tauri/Vite5175 laissés actifs sans aucune prise de contrôle du bureau.
  Roadmap byte-identical, **DOCUMENTATION_DRIFT_PENDING** toujours OUI.
- **Actualisation C6 — 9 septembre 2026 : fermé sur le corpus actuel.**
  Projection texte partagée `projectItemDescription` : références item résolues
  par ID catalogue, quatre sprites élémentaires traduits sans perte ; aucun
  patch par item ni modification des sources. Dofusteuse958 et Tacheté7112
  vérifiés dans Recherche et hover en navigateur isolé. Search reste NON COVERED.
  Contrôle humain de ces descriptions restant distinct ; les autres C ne sont pas modifiés,
  les labels globaux restent ouverts. La décision humaine postérieure à la
  section C5 ci-dessous conserve le contrat inline-action mais laisse ouverte
  sa géométrie de focus ; le correctif UI rejeté n'est pas réintroduit.
  Preuves et limites : section P de l'audit Search. Roadmap protégée,
  **DOCUMENTATION_DRIFT_PENDING** inchangé.
- **Phase produit :** Phase 1 — conformité frontend BuildPlanner.
- **Dernier jalon certifié :** Bonus Pano est **COMPOSITION COVERED**, comme
  les sept compositions Frost latérales et le dialogue Conditions ; voir
  [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
- **Chantier clôturé, checkpoint poussé sur origin/master :** les décisions Bonus
  Pano D1 à D5 sont validées perceptuellement dans Tauri, puis la composition a été certifiée. D1
  surface/états, D2 typo/signes, D3 ligne `icône → valeur → libellé`, D4
  largeur/wrap et mini-cases, puis D5 accès vertical sont fermés.
- **Scrolls certifiés :** Recherche, les deux piles Bonus Pano et Conditions
  consomment `DcScrollArea` stable `visualCue="edge-fade"` : fade linéaire
  canonique 32 px, aucun rail, blur ou fragment expérimental. UI verrouillé sur
  `a15419b88cbf13ad20799514756ecdcae171be31`. Le rail reste le défaut du package.
  Tous les edge-fade imposent `tabindex=-1` et aucun ring de zone ; aucun
  `viewportTabbable=false` local. Tab atteint les descendants interactifs,
  avec reveal et focus propres ; aucune route clavier passive ajoutée à Conditions.
  Le rail de FM garde sa géométrie et la molette ; son viewport passif utilise
  désormais l'opt-out stable `viewportTabbable=false`, sur décision humaine.
  Le voile de fond Liquid Recherche 10 px est **validé humainement dans Tauri**.
  La passe géométrique suivante réserve `--dc-space-panel` sous chacun des deux
  hosts Bonus Pano, sans padding dans le masque. Leur indépendance et le footer
  central hors Recherche sont conservés ; **inset validé humainement**.
  Aucun contour racine edge-fade, même au focus programmatique du viewport.
  Smokes navigateur des trois consumers
  verts, sans override local. Conditions est
  **COMPOSITION COVERED recertifiée** : marge de composition haut/bas
  `var(--dc-space-panel)` extérieure au scroll, panneau à sa baseline et delta
  x/y/w/h des cartes nul. Validation humaine Tauri des trois consommateurs
  acquise; [preuve spécialisée](research/frontend-audit/EDGE_FADE_CONSUMERS_CERTIFICATION_2026-09-05.md).
  Le scroll Recherche est A / canonique, **pas la composition Recherche**.
- **Décisions D3/D4 conservées :** mini-slots locaux `40 × 40 px`, image locale
  `32 × 32 px`, largeur de carte dérivée (`4 × 40 + 3 × 8 + 2 × 8 + 2 × 1 =
  202 px`), hauteur intrinsèque et titre en wrap naturel. Une pièce non équipée
  reste `set-dominant` / `tinted` : seul son `img` réel consomme
  `grayscale(var(--dc-deemphasized-grayscale))`; le shell reste intact. Une
  pièce équipée reste `set-dominant` / `asserted`, sans désaturation. Le fallback
  texte sans image et son padding `3 px` sont **B — locaux justifiés**, filet
  défensif exceptionnel autorisé humainement, pas un bloqueur de certification
  ni un token commun.
- **Gate Bonus Pano : COMPOSITION COVERED.** D1–D5 restent fermés.
  **C1 fermé — A CANONIQUE** : la transition `filter` de l'image non équipée
  consomme `--dc-state-transition-duration/easing`, toujours 160 ms / ease.
  **C2 fermé** : bullet décoratif `•`, Contenu UI et pigment secondaire
  canoniques, dans la piste dense 18 px; aucun matériau local ni annonce
  redondante. **C3 fermé** : l'initiale de secours d'item consomme Contenu UI
  et le pigment secondaire, décision humaine « initiale discrète ». Le centrage
  grid reste intact, sans compensation; initiale et padding 3 px restent B.
  **C=0 / D=0 ; recertification ciblée focus/inset obtenue en navigateur isolé**,
  sans prétendre à une nouvelle capture optique WebView2. L'inset inférieur est validé humainement. Les cartes, mini-coques, lignes de
  stats et deux scrolls sont enregistrés; strict passe sans exception. Le
  validateur attribue désormais les propriétés aux classes du nœud ciblé,
  pas à ses ancêtres : grayscale appartient à l'image, coque Frost sans filtre.
  Correctif générique testé, aucune allowlist ni baseline Bonus Pano.
- **Historique du 8 septembre (supplanté par la reprise immédiate ci-dessus) :** contrôle humain Panoplie inline-action et navigation/focus Bonus Pano dans Tauri.
  UI78e7c4a poussé, package/lock/installation concordants. C5 fermé techniquement :
  vrai bouton `.dc-inline-action`, clic/Entrée/Espace ouvrent la panoplie sans
  équiper ; idle mesuré identique. Bonus recertifié techniquement COVERED :
  parcours Tab/Shift+Tab direct entre cartes, reveal haut/bas, sans ring parent,
  overflow et no-overflow. Géométrie40/32/202, fade32/inset14 inchangés.
  Suite194/194, strict0, legacy691 ; preuve navigateur isolé, Tauri laissé ouvert.
  Le contrôle humain antérieur des titres Bonus Pano et noms Conditions reste à faire :
  Règle wrap figée et poussée côté UI0424865 ; repin installé. Les deux noms
  consomment `type-label-ui-multiline`,14/800/1.5. Bonus : titres21/42px,
  hausse intrinsèque des cartes7/14px, largeur202/insets/mini-slots inchangés.
  Conditions : comptage par line-height résolu21, max4lignes ; pistes intrinsèques
  dans116px, noms21/42/63/84px sans chevauchement, cartes146 inchangées.
  Recertification technique ciblée obtenue (suite194/194, strict0, legacy691,
  dark/light, scroll/focus navigateur isolé) ; deux statuts COVERED conservés.
  Aucune nouvelle certification optique WebView2 affirmée. Les dix rôles
  indéterminés restent documentés, sans migration. Puis reprendre le chantier
  Search existant, sans avoir modifié C1/C2/C8 ni fermé les labels globaux.
- **Historique C1/C2 avant C7/C8b/C9 (supplanté par le checkpoint ci-dessus) :**
  Repin voile Liquid 10 px installé ; fond Liquid validé humainement, géométrie
  shell/scroll séparée et conflit footer réparé. Les contextes workspace/panel sont
  supprimés, les hosts Recherche partagent le plan base des canvas, leur contenu
  est au niveau suivant. Les trois voiles locaux de menus sont retirés ;
  les dialogues enfants emploient le plan contextual existant, sans déplacer
  tout le canvas base. Les backdrops modaux restent distincts et conservés.
  Le shell Search couvre tout l'espace central utile. Le footer est hors du mode
  Search : `v-if="!searchOpen"`, globale comme slot. Une row `minmax(0,1fr)`
  donne toute la hauteur intérieure au scroll, sans réserve footer. Fermeture :
  le bouton retrouve son emplacement et son action historiques.
  Gate focus verte ; corrections des cartes appliquées. Les recherches
  globale/par slot utilisent `DcWorkspaceOverlay`, le scroll edge-fade existant
  et une carte locale `SearchRichItemCard` : cinq colonnes dérivées, quantifiées
  au pixel entier avec résidu extérieur,
  contenu complet, valeur unique historique hors plages d'arme, actions équipement/
  panoplie indépendantes. Coque ordinaire/panoplie neutre, légendaires inchangés,
  piste de valeur dérivée par carte avec libellés en wrap, action panoplie en
  pigment principal et informations structurées `label : valeur`.
  Audit sémantique : les lignes simples S1 réemploient la hiérarchie couverte
  (valeur primaire, libellé secondaire, Negative sur valeur seule) et le
  vocabulaire compact existant de FM/relevés. Après autorisation humaine,
  les pourcentages entiers simples de caractéristiques passent en S1 : nombre
  dans la valeur, `%` au début du libellé secondaire. Les autres S2 et les
  descriptions D/X sont conservés. C1 consomme `--dc-dense-row-gap` pour
  nom→niveau, niveau→type et stat→stat (4px) ; heading→contenu conserve
  `--dc-space-content` (8px). C2 consomme la composition canonique opt-in
  `type-label-ui-multiline` (14/800/1.5). C8 reste inchangé et validé
  ponctuellement : rôles12/700/1 et Negative sur valeur seule. Le chantier
  global de source de vérité des libellés reste OUVERT.
  C3 tracking Quasar,
  C4 marge du message vide et C7 arêtes fractionnaires sont fermés.
  Statut **EXPERIMENTAL / CANDIDAT — NON COVERED** ; aucune promotion item-card.
  [Architecture, témoins et limites QA](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md).
  Cette correction Search ne touche ni le DOM/style Bonus ni Conditions.

## Bloqueurs et décisions humaines

### EXCEPTIONS ACCESSIBILITÉ CLAVIER CONNUES

- Conditions
- FM globale

### Autres bloqueurs et décisions

- Recherche reste **NON COVERED** : les périmètres C1/C2/C3/C4/C6/C7/C8a/C8b/C9
  sont validés à ce stade, pas l'intégralité de la composition. C5 conserve
  l'action texte canonique mais sa géométrie de focus reste différée.
  Les filtres Search restent NON COVERED et constituent le prochain chantier
  séparé ; leur géométrie/DA ne sont pas certifiées par la grille C7.
  Références C7 : dix cartes179/243/371 aux1920/2560/3840, gap8, reliquat0.
  Search conserve la scène Liquid peinte, les trois panneaux arrière inert,
  le footer absent pendant son ouverture et les actions natives indépendantes.
  [État courant et preuves, section AC](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#ac--checkpoint-recherche-riche--validation-humaine-du-10-septembre-2026).
  Les alertes assets locales restent hors chantier ; aucune réparation/Sync.
- Bonus Pano : D1–D5 et C1–C3 restent fermés ; **COMPOSITION COVERED conservée**.
  Hosts bas1051, inset14, mini40/image32/carte202 et LPT conservés.
  UIa15419b possède l'absence de Tab stop et de ring edge-fade ; les cartes
  gardent leur focus propre, reveal et les deux scrolls indépendants.
  Conditions conserve sa recertification COVERED et l'exception clavier passive
  connue. Aucune baseline, fingerprint ni allowlist adaptée pour ce checkpoint.
  Zéro consommation runtime de l'ancienne API Edge Blur expérimentale.
- Sync, asset integrity, catalogue/import et Launcher restent **DEFERRED**, hors
  de la Phase 1 graphique; le fallback défensif n'ouvre aucun de ces chantiers.
- Le garde-fou DEV Bonus Pano est conditionnel et désactivé par défaut ; il
  suspend Sync et l’updater pendant un comparatif sans modifier la résolution
  Git canonique du package UI.
- Les minima natifs de fenêtre restent différés et exigent leur propre audit;
  leur déclenchement ne découle pas automatiquement de la clôture D5.

## Documentation en attente

**DOCUMENTATION_DRIFT_PENDING = OUI**

- **Fichier :** [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md).
- **Information obsolète :** le bloc local « Reprise après clôture provisoire
  Sync » cite encore Bonus Pano comme prochain chantier ; le NEXT actif est
  celui de ce fichier.
- **Blocage :** ce bloc est entièrement non commité. Corriger sa phrase puis
  la stager seule par rapport à HEAD imposerait d'inclure du travail Sync
  préexistant, hors mandat. La roadmap est conservée intacte ; la clôture
  documentaire totale reste en attente.
- **Propriétaire / prochaine action :** chef de projet pour autoriser le sort
  documentaire du bloc Sync, puis Codex main pour son intégration ciblée.
  Remplacer alors la référence volatile par un renvoi à `PROJECT_STATE.md`,
  sans rouvrir Sync runtime.

## Lire pour ce chantier

1. [AGENTS.md](AGENTS.md), puis `npm run agent:startup`.
2. Ce fichier et [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md).
3. Les documents UI communs dans l'ordre imposé par `AGENTS.md`.
4. [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
5. [SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md), puis le code et les tests qu'il cite. Les preuves Bonus Pano et Conditions restent dans les sources référencées par le statut frontend.

## Frontières à ne pas franchir

- Le package commun est consommé via `@dofus-companion/ui` ; `package.json` et
  `package-lock.json` sont l'autorité de sa version et de son SHA.
- Sync, QuestPlanner, le renderer et le Launcher sont hors périmètre de Bonus
  Pano et de la reprise frontend courante.
- Une valeur historique, une baseline ou un précédent rendu n'est pas une
  autorisation de créer un token, une variante ou une promotion COVERED.

Quand ce point de reprise change, mettre à jour ce fichier dans la même passe
que le statut spécialisé, les validations et le commit correspondant.
