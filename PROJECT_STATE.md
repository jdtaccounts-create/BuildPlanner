# État actif — BuildPlanner

> **Mis à jour :** 15 décembre 2026. Ce fichier est le bâton de relais : il décrit
> l'état actif, pas l'historique détaillé ni le contrat de design.

## Focus courant — Reprise du renderer de personnage

- **Phase 3 rouverte le 9 décembre 2026.** Le composant `DofusCharacterRenderer`
  charge désormais `d3-ts-renderer` à la demande, conserve le portrait 2D en
  repli et transmet Looks équipés/montés, orientations et la pose `AnimStatique`.
  Les skins combinent maintenant 1 603 associations mesurées
  d’objets cosmétiques (`1 606` skins, dont trois multi-skins) et 803 objets de
  la carte de fallback Wembie; la carte inclut les deux références POC
  `25379` et `15242`. Le rendu connaît aussi 242 familiers et 272 apparences de
  monture JondoEmu, plus 53 familiers Wembie. Les variantes d’objets vivants et
  les armes restent à intégrer; les autres IDs non recensés sont signalés.
- L’éditeur d’apparence permet désormais de choisir le corps, le visage et les
  six couleurs; ces choix suivent le build sauvegardé et ses liens de partage.
  Les surfaces sont encore `EXPERIMENTAL / NOT COVERED`; le champ de couleur
  passe par `DcField type=color`, usage non couvert explicitement par son contrat.
- À la demande de l’utilisateur après l’essai Windows v0.1.10, le choix
  `Marche` est retiré : le personnage reste en pose `AnimStatique`; les huit
  directions restent disponibles.
- Un extracteur Windows UnityPy, empaqueté par le workflow CI, prépare dans le
  cache local de BuildPlanner les datacenters, bones et skins tirés de
  l’installation Dofus de l’utilisateur. L’installeur de test CI l’inclut via
  `tauri.ci.conf.json`; `tauri.conf.json` l’inclut également pour les builds
  normaux. Les deux configurations embarquent aussi les licences tierces. Le
  démarrage Windows signalé par l'utilisateur était causé par l'initialisation
  audio de UnityPy, qui exigeait la DLL FMOD absente alors que l'extracteur ne
  traite que des textures. Il charge maintenant le convertisseur de textures
  sans initialiser les exports audio; les workflows CI et release démarrent
  l'exécutable PyInstaller avec `--help` avant de poursuivre. Ce smoke vérifie
  les imports, DLL et fichiers de données nécessaires au démarrage, mais pas
  l'extraction avec le client Dofus. Après installation de la v0.1.4, le test
  réel a franchi le chargement Unity puis échoué dans `container_asset` :
  UnityPy 1.25.4 fournit un `ContainerHelper` sans méthode `.get()`, et
  l'appel était interprété comme une recherche de ressource nommée `get`.
  L'extracteur utilise désormais l'adhésion et l'indexation documentées de ce
  helper. Le correctif est publié en `v0.1.5`; l'extraction réelle d'un bundle
  reste à confirmer sur Windows. Le fallback `6000.3.16f1` est conservé.
  L'utilisateur confirme que `v0.1.5` n'affiche plus l'exception UnityPy mais
  laisse seulement le message générique d'échec 3D avec le portrait 2D. Le
  composant masquait le détail de l'exception dans un attribut non visible.
  La release `v0.1.6` affiche maintenant l'étape fautive et le message exact
  dans le panneau d'état, en plus du journal console. Le rendu dynamique réel
  reste à diagnostiquer sur Windows avec le client Dofus; cette release rend
  l'erreur observable, sans prétendre corriger le rendu 3D.
  L'exécution Windows de l'utilisateur a ensuite révélé un `SyntaxError` JSON
  avec `Infinity` pendant la création du modèle et le chargement de ses assets.
  L'extracteur Python utilisait le comportement permissif par défaut de
  `json.dumps`, qui peut écrire `Infinity` ou `NaN` comme pseudo-valeurs JSON.
  La release `v0.1.7` normalise les flottants non finis à `null`, refuse toute
  autre sortie non conforme et augmente le schéma du cache afin de régénérer
  les assets déjà extraits. La correction doit encore être confirmée sur le
  client Dofus Windows de l'utilisateur. L'essai suivant a montré un HTTP 404
  sur `AnimStatiqueExplo0_1.dat` : l'extracteur sérialisait les métadonnées des
  animations mais ne récupérait pas leur PPtr Unity vers le `TextAsset` binaire.
  La release stable `v0.1.9` résout cette référence, écrit les octets `.dat`
  sans perte et incrémente le schéma du cache à 3. Elle retire aussi
  le parcours d'auto-mise-à-jour de BuildPlanner; seul le launcher contrôle
  désormais les mises à jour des applications. Le plugin Rust et sa
  configuration Tauri sont conservés sans permission frontend pour permettre
  à Tauri de produire les artefacts signés du launcher. La release reste à
  confirmer sur le client Dofus Windows. Le tag `v0.1.8` n'a pas produit de
  release : son premier packaging a échoué car la configuration du plugin
  avait été retirée.
- Le workflow `.github/workflows/windows-ci.yml` construit un installateur CI
  temporaire pour les pushes, PR et exécutions manuelles; il ne crée pas de
  Release GitHub. Le workflow `.github/workflows/release.yml` publie une
  Release stable signée sur un tag `v*` correspondant aux versions de
  `package.json`, `package-lock.json`, `src-tauri/Cargo.toml`,
  `src-tauri/Cargo.lock` et `src-tauri/tauri.conf.json`. Il inclut le setup,
  sa signature et `latest.json` pour le launcher.
  Détails dans [docs/RELEASES.md](docs/RELEASES.md).
- **Mises à jour de BuildPlanner via le launcher :** la dernière release stable
  signée est `v0.1.11`, publiée le 15 décembre 2026 depuis le commit
  `ffe63c0d3b07f8483a409f3e42e54c5103d9fb88`. La CI Windows `49531676652` et
  le workflow de release signée `49533381828` ont réussi. La release contient
  l'installeur NSIS signé, sa signature, le MSI et `latest.json` :
  [BuildPlanner v0.1.11](https://github.com/jdtaccounts-create/BuildPlanner/releases/tag/v0.1.11).
  Elle demande au renderer une sortie WebGL supersamplée à 2× (plafond
  1 440 px), évite de relancer l’extracteur pour les ressources déjà en cache
  correspondant à la version du client, retarde le message de chargement de
  700 ms et ne propose plus la posture `Marche`. La netteté réelle et le délai
  lors d’un changement de classe restent à vérifier sur Windows. BuildPlanner
  n’a toujours pas de mécanisme de mise à jour propre; il dépend du launcher.
  La release précédente `v0.1.10`, publiée depuis le commit
  `f9da94df0b8282ca9f9763f5c36de06c684fad52`, avait réussi via le workflow
  `49521910010`; elle corrigeait le format du verrou partagé et la temporisation
  du renderer. La release stable signée précédente
  `v0.1.9`, publiée le 15 décembre 2026 depuis le commit
  `c8ef01e0822ce8289187a18fed9353e25aed2604`, a réussi via le workflow
  `49452481858`; elle rétablit les artefacts signés dont le launcher a besoin.
  Le tag `v0.1.8` n'a pas généré de release car le workflow
  `49448270735` a échoué pendant le packaging Tauri.
  La release stable signée `v0.1.7` a été publiée le 15 décembre 2026 depuis le commit
  `aecb06c3e501edeeb5d005affa5015067dfc047d`; le workflow Windows release
  `49441506625` a réussi. Elle comprend l'installeur NSIS signé, sa signature,
  le MSI et `latest.json`. Elle normalise les flottants non finis des assets
  Unity avant leur sérialisation JSON et invalide le cache d'extraction pour
  régénérer les fichiers déjà créés. La release `v0.1.6`, publiée le 15
  décembre 2026 depuis le commit
  `af913e2a556b8ef6d97e04b764a26ac335d69af9`, a réussi via le workflow
  `49438316435`; elle rend visible l'étape et le détail de l'erreur du renderer
  3D. La release `v0.1.5`, publiée le 15 décembre 2026 depuis le
  commit `690f9ba5942d06920f8c59188533fa4ba39bfb53`, a également été construite
  avec succès (`49434187934`) et corrige la recherche des assets dans
  `ContainerHelper`; son exécution sur un vrai bundle Dofus reste à tester sur
  Windows. La release
  précédente `v0.1.4` date du 14 décembre 2026 depuis le commit
  `e359c10d002a32f2163f8383dea7c43a3f18a414`; le workflow Windows release
  `49418895409` a réussi. Le workflow
  `48394441235` avait publié la première release stable `v0.1.2` le 9 décembre
  après ajout du secret Actions
  `TAURI_SIGNING_PRIVATE_KEY`. La v0.1.4 comprend l'installateur NSIS, sa
  signature, le MSI et `latest.json`. La v0.1.2 initiale comprenait également
  ces éléments; les préversions historiques
  `buildplanner-17` et `buildplanner-19` restent non signées en version `0.1.0`.
  Les tentatives de tags `v0.1.0` (`48387086757`) et `v0.1.1`
  (`48389837057`) ont échoué pendant leur validation de versions, sans créer de
  release. Le validateur Node partagé `scripts/validate-release-version.mjs`
  contrôle maintenant les métadonnées en CI et avant publication.
- **État de validation v0.1.9 après publication :** la validation des versions,
  `ui:validate:strict` (0 erreur stricte), `ui:boundaries`, `governance:check`,
  `agent:startup`, `cargo fmt --all -- --check`, `cargo metadata --no-deps`,
  le parse JSON Tauri et `git diff --check` passent localement. Les workflows
  Windows `49450806097` (push) et `49450813722` (pull request) passent; ils
  compilent le frontend et l'installeur CI et démarrent le sidecar. Le workflow
  release signé `49452481858` passe et publie les quatre assets. La Cloud n'a
  pas le client Dofus : l'extraction des assets Unity et le rendu restent à
  confirmer sur Windows avec l'installation réelle de l'utilisateur. Aucune QA
  visuelle humaine n'est revendiquée.
- **Validation de la v0.1.10 :** les contrôles locaux consignés au commit
  passent, notamment le build frontend, les validateurs UI et gouvernance,
  `agent:startup`, `cargo fmt --all -- --check`, Cargo metadata et
  `git diff --check`. La CI Windows `49520141162` et la release signée
  `49521910010` passent; cette dernière publie les quatre assets attendus.
  Elle vérifie que le sidecar démarre, sans valider l'extraction des assets ni
  la qualité du rendu sur un client Dofus réel.
- **Diagnostic des captures reçues le 15 décembre :** le message du launcher
  `missing field 'startedAt'` venait du verrou partagé écrit en `snake_case`
  par BuildPlanner et lu en `camelCase` par DofusCompanion. Le correctif
  publié en v0.1.10 standardise `camelCase` et accepte aussi les anciens
  verrous. Le message affiché dans BuildPlanner est un écran d'attente pendant
  une opération du launcher; l'application ne télécharge ni n'installe ses
  propres mises à jour. La copie de secours 2D était affichée trop grande
  pendant que le renderer attendait; le canvas est maintenant contraint à garder
  ses proportions. L’extracteur Windows est arrêté après 180 secondes; l’écran
  affiche l’erreur après 190 secondes avec un bouton de nouvel essai. Ces
  corrections ont passé la CI Windows et sont publiées; elles ne certifient pas
  le rendu sur un poste réel.
- **Retour Windows après v0.1.10 :** le modèle 3D apparaît, mais l’utilisateur
  le trouve fortement pixellisé et constate un délai visible au changement de
  classe. L’extracteur conserve les dimensions des textures Unity; la cause
  observée est donc à rechercher dans la résolution de sortie du canvas et le
  lancement répété du sidecar, pas dans un redimensionnement à l’export.
- **Correctifs publiés en v0.1.11 :** le rendu WebGL demande au moteur une
  sortie supersamplée à 2× la taille d’affichage (plafond 1 440 px); l’extracteur
  n’est plus lancé quand les fichiers requis sont déjà en cache pour la même
  version de Dofus; le message de chargement n’apparaît qu’après 700 ms. Aucun
  rendu réel avec le client Windows n’a encore validé l’amélioration visuelle.
- **Prochaines étapes :** essayer BuildPlanner `v0.1.11` via le launcher, en
  pose `AnimStatique` uniquement. Vérifier la netteté, le délai
  après le changement de classe et l’extraction lors du premier passage d’une
  classe absente du cache. Le renderer extrait ses ressources depuis une
  installation locale de Dofus; aucune source d’assets hébergée comme Barbofus
  n’est intégrée.
  Continuer ensuite les essais du renderer :
  vérifier qu’un bundle CI Windows contient bien le
  sidecar, valider l’extraction et le protocole asset Tauri sur un poste avec
  Dofus, résoudre les mappings manquants, faire revoir l’éditeur d’apparence,
  puis mesurer le coût mémoire et le temps de rendu. Détails :
  [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md) et
  [research/dofus-renderer-poc/README.md](research/dofus-renderer-poc/README.md).

## Reprise immédiate

- **Migration des données communes vers DofusCompanion — terminée localement,
  4 décembre
  2026.** Le travail part exclusivement du commit GitHub
  `5449c50934118d4b06e76877c01faccb8c35b0ad`, dans un worktree isolé sur la
  branche `codex/dofuscompanion-data-owner`, désormais poussée sur le dépôt GitHub existant. Le checkout Windows contenant d'éventuels
  changements non publiés n'a pas été modifié. La synchronisation DofusDB
  déclenchée par BuildPlanner, son vérificateur de fraîcheur et son updater
  embarqué pour Sync ont été retirés. BuildPlanner continue à lire les fichiers
  existants sous `%LOCALAPPDATA%\DofusCompanionData`, à attendre un verrou actif
  avant la lecture et à garder ses données propres localement. La réparation de
  chemins d'images se fait uniquement en mémoire ; les commandes Rust
  n'autorisent plus BuildPlanner à écrire dans le dossier commun. Les
  préférences du simulateur sont enregistrées dans l'IndexedDB locale. Les
  anciens fichiers de préférences dans `buildplanner/` sont copiés une fois
  par lecture seule, sans être supprimés. Les quêtes, builds et releases ne
  sont pas modifiés.
  Validations locales : build frontend PASS ; suite ciblée historique 11/11 et
  contrat de stockage 4/4 ; `rustfmt --check`, `cargo metadata --no-deps`,
  UI strict (0 erreur), UI boundaries et `git diff --check` PASS.
  `npm test` complet dépend d'Edge Windows et n'a pas pu être validé ici :
  plusieurs tests navigateur ne trouvent pas le binaire Edge requis.
  `cargo check` Windows MSVC reste bloqué avant le code de l'app, faute de
  `lib.exe`. `governance:check` et `agent:startup` reconnaissent désormais soit
  la racine Windows canonique, soit un checkout Cloud vérifié par son marqueur,
  son manifeste et son origine GitHub. L'audit UI compte649 dettes legacy et33 styles
  dynamiques après retrait de l'ancien indicateur inline ; aucune revue visuelle
  humaine n'est revendiquée. Le workflow
  `.github/workflows/windows-ci.yml` utilise le secret Actions
  DOFUSCOMPANION_UI_READ_TOKEN pour la dépendance privée, puis construit un
  installateur Windows NSIS. Il le conserve 30 jours comme artefact CI et
  publie une préversion durable pour les événements prévus dans
  [docs/RELEASES.md](docs/RELEASES.md).
  `src-tauri/tauri.ci.conf.json` désactive uniquement la génération des
  artefacts d'auto-update signés pour ce paquet d'essai : il ne valide donc pas
  l'auto-update. Le succès Windows CI antérieur construisait sans paquet et ne
  fournissait pas d'installateur avant la reprise renderer. La dépendance UI
  stable reste épinglée à 91c56a8 et SpellZone à son commit audité. Aucun
  release BuildPlanner n'avait été créée au checkpoint du 4 décembre.
  Depuis, le commit `860ead78` a activé la publication automatique et
  l'exécution Windows CI `48373397093` a réussi : la
  [préversion `buildplanner-17`](https://github.com/jdtaccounts-create/BuildPlanner/releases/tag/buildplanner-17-860ead78a7845c8fd826f5b9572d4e62a3339838)
  contient l'installateur NSIS non signé. L'auto-update n'est pas activé.
  Sur ce delta : YAML du workflow, JSON Tauri et `git diff --check` valides ;
  `ui:boundaries` passe et `ui:validate:strict` rapporte 0 erreur.
  Le workflow de release a été poussé et son premier build validé. NEXT :
  installer cette préversion sur un poste Windows avec Dofus, vérifier
  l'extraction des assets et le rendu, puis poursuivre les mappings manquants.

- **Replace — certification bornée du chooser,17 octobre 2026.** État frontend
  conservé du checkpoint précédent ; il n'a pas été réaudité dans la migration
  des données communes ci-dessus. Seul le chooser depuis Search globale
  (deux anneaux ou six Dofus/Trophées) est
  `REPLACE_CHOOSER_COMPOSITION = COMPOSITION COVERED`, C=0/D=0 ; les B de
  projection, grille, positionnement et inset sont documentés.
  Le registre relie sa coque au `liquid-overlay` stable et sa fermeture au
  `frost-action` stable ; SearchRichItemCard réutilise son ownership certifié,
  sans promouvoir `item-card` expérimental. Racine unique, contexte overlay,
  18 px, header/capsule/X32 px, inset contenu9 px, géométries, parcours clavier,
  annulation/application, stack active et transferts restent vérifiés. La
  comparaison Edge155/GaneshGL/DPR1 donne24/24 parités avant/après ; le header32
  a déjà reçu l'acceptation humaine. Cela ne constitue pas de QA native Tauri.
  La limitation optique du renderer partagé reste différée et non bloquante.
  `REPLACE_STATUS = EXPERIMENTAL / DEFERRED ; REPLACE_COMPOSITION = NOT
  COVERED` pour Replace global, dont `.equipped-slot-details` legacy, Conflicts
  et futures surfaces sont explicitement exclus. Validation finale : ciblés
  20/20, Forgemagie9/9, suite canonique458/458 à quatre workers,
  build/typecheck, validate, strict, boundaries, gouvernance et diff-check PASS ;
  zéro erreur stricte,650 dettes legacy signalées et34 styles dynamiques.
  NEXT : gate pré-commit seulement ; aucun staging, commit ou push n'est
  autorisé par cette passe. Shared et roadmap inchangés.

- **Budgets Liquid — recâblage local sans delta de rendu,15 octobre.** Les
  quatre compensations de `buildGeometry.css` créditent désormais la réserve
  Liquid E ; la propre bordure Frost M des cartes Bonus reste indépendante.
  Le budget extérieur B et sa relation `B - E` sont formalisés dans
  [BUILD_GEOMETRY](docs/BUILD_GEOMETRY.md#budget-extérieur-possédé-par-la-composition--formalisation-du-15-octobre-2026),
  sans redéfinir l'inset partagé `E + P`. Parité sombre/clair aux trois
  projections, garde rendue E≠M,77/77 ciblés et validations PASS. Shared et
  roadmap inchangés ; dette de commentaire shared1+14=15 signalée seulement.
  Les corrections Replace non publiées sont préservées ; la QA humaine du
  header compact32 est ACCEPTED, sans clôturer la conformité globale de la
  fiche équipée legacy. Aucun nouveau COVERED. NEXT : audit de clôture borné
  du delta Replace conservé, sans opération Git implicite.

- **Panoplie — Bonus accepté, parité du titre,14 octobre.** Décision humaine
  appliquée : largeur commune `ceil(max(max-content))` avec les fontes réelles,
  colonnes explicites suivant le budget du viewport, adaptation de la largeur
  Liquid inférieure et reliquat distribué hors grille par l'allocateur existant.
  Plancher148 retiré, pas de nouveau minimum arbitraire ; stretch naturel égal
  par rangée conservé. Bouftou :135/180/267 aux projections1920/2560/3840,
  6+1 cartes de135 à1024 ; Ankarton à1024 préfère5+2 de155 sans compression.
  Rail/couloir, deux lentilles, sélecteur supérieur et métier inchangés.
  Construction et preuves : [contrat §4.3](docs/PANOPLIE_COMPOSITION_CONTRACT.md#43-construction-entière-autorisée--décision-l6).
  La géométrie Bonus L6 a été acceptée visuellement par l'humain après sa
  réalisation : `HUMAN_BONUS_GRID_QA = ACCEPTED`. L'audit indépendant a ensuite
  identifié le titre à demi-pixel aux largeurs impaires. Correctif borné :
  origine du titre arrondie vers le bas, au plus0,5px du centre idéal, sans
  changer sa taille, les boutons, les deux Liquid ou la grille Bonus ; même
  politique que le centrage entier du sélecteur. Preuves finales PASS :11/11
  ciblés,455/455 canoniques à quatre workers (+1 garde de parité, aucun retrait
  ni skip), build/typecheck et tous les validateurs PASS, dette651/dynamique34.
  Acceptation humaine finale confirmée le15 octobre :
  `HUMAN_PANOPLIE_VISUAL_QA = ACCEPTED`, `TITLE_FIX_VISUAL_QA = ACCEPTED`.
  Gate final du15 octobre : `PRE_COMMIT_COMPLIANCE = READY`, après revue des
  13 fichiers,11/11 ciblés et455/455 canoniques frais à quatre workers, sans
  échec ni skip ; build/typecheck et validateurs PASS. Publication toujours en
  attente. NEXT : attendre une autorisation Git humaine fraîche, sans staging implicite.
  La proposition shared reste NON APPROUVÉE/NON APPLIQUÉE. Cette clôture concerne
  uniquement Panoplie, pas l'application entière ; deux Liquid, Bonus et rail conservés.
  Les entrées Panoplie plus anciennes ci-dessous restent historiques et sont
  supersédées par ce statut, y compris leurs anciens PENDING et NEXT.
  Validation avant ce correctif :51/51 ciblés (4 Panoplie +47 voisins),
  454/454 canoniques à quatre workers, zéro skip/retry ; build/typecheck, validate/strict zéro erreur,
  boundaries, gouvernance et diff-check PASS. Dette651/dynamique34 inchangés.
  Historique du14 octobre avant cette acceptation : QA acquise pour le rendu
  précédant le snap, `TITLE_FIX_VISUAL_QA = PENDING`, gate `NOT_READY`.

- **Historique supersédé par L6 — arrêt conditionnel du14 octobre.** Le rendu
  courant est accepté humainement et les hauteurs égales par rangée via stretch
  sont explicitement confirmées. Certification technique globale toujours
  ouverte. L'audit de148 retrouve sa première présence dans le snapshot initial,
  sans justification de capacité approuvée. Son remplacement n'est pas neutre :
  Bouftou1920 grille1084→993 avec largeur commune dérivée135 ; à1024 une
  stratégie plus wrappée peut changer6+1→7 sur une ligne. De plus, à3840,
  quantifier dans le budget actuel à266 fait passer la hauteur390→426 ;267
  conserve le wrap mais nécessite une enveloppe1984 au lieu1978. **Arrêt avant
  tout changement produit**, conformément au mandat. NEXT : arbitrer largeur
  dérivée du contenu/adaptation de l'enveloppe basse contre conservation des
  dimensions/wrap, puis implémenter la quantification et tester. Deux Liquid,
  scroll, grille et travail non publié intégralement préservés. Voir le
  [contrat §4.2](docs/PANOPLIE_COMPOSITION_CONTRACT.md#42-mandat-géométrique-bonus--arrêt-conditionnel-sans-changement-produit).
  `HUMAN_VISUAL_QA = ACCEPTED_FOR_PREVIOUS_RENDER`,
  `FINAL_GEOMETRY_QA = PENDING_IF_RENDER_CHANGED`,
  `PRE_COMMIT_COMPLIANCE = NOT_READY`. Proposition shared toujours non approuvée.
  Validation du travail préservé :30/30 ciblés,454/454 canoniques à quatre
  workers sans skip, build/typecheck et validateurs PASS ; fractions non fermées.

- **Historique avant la QA ci-dessus — intégration locale du rail inférieur,
  14 octobre.** Réutilisation
  des contrats existants, pas d'extension shared : réserve Liquid E seule puis
  couloir physique S du scroll, selon le modèle rail FM certifié et le template
  Liquid partagé. Le cumul I+S est retiré uniquement du bas ; borne de contenu
  alignée sur E+S. Bord→première carte basse17/20/25→9/9/9 à1920/2560/3840,
  et17→9 à1280/1024, sombre/clair. Le haut garde son inset9/12/17 et son modèle
  edge-fade ; grille, ordre et tracks Bonus inchangés. Voir le
  [ledger et les preuves](docs/PANOPLIE_COMPOSITION_CONTRACT.md#41-réutilisation-des-contrats-de-scroll-existants--14-octobre).
  Le Bonus passif conserve Tab, PageDown/End/Home, pouce4 dans couloir8,
  sans réservation conditionnelle ni shift lors de l'overflow. Le groupe se
  recentre naturellement après réduction du bas ; deux lentilles préservées.
  La courbe intérieure du scroll est dérivée du rayon enveloppe moins E pour
  préserver les quatre coins du ring canonique, sans nouvelle recette de focus.
  NEXT : décisions de distribution/largeur/stretch des tracks Bonus puis QA
  humaine ; les fractions restent un sujet distinct. Proposition shared §7
  toujours **NON APPROUVÉE**, aucun changement partagé/roadmap ni publication.
  Validation :77 ciblés distincts,454/454 canoniques à quatre workers sans skip,
  build/typecheck et validateurs PASS ; Tauri/HMR ouverts, staging vide.
  `HUMAN_PANOPLIE_VISUAL_QA = NOT_ACCEPTED`, `BONUS_GRID_LAYOUT_QA = NOT_STARTED`,
  `PRE_COMMIT_COMPLIANCE = NOT_READY`.

- **Historique — contrat de construction, audit initial du14 octobre.**
  [Spécification locale](docs/PANOPLIE_COMPOSITION_CONTRACT.md) : autorités
  existantes, registre OWNER/AUTHORITY/TOKEN/règle/invariant/assertion et
  proposition documentaire partagée §5.1, **non approuvée/non appliquée**.
  Mesures fraîches sombre/clair : bord→carte haute9/12/17 contre basse17/20/25
  à1920/2560/3840. Le bas cumule l'inset Liquid avec le padding fixe8 du scroll
  rail ; sections/grilles n'ajoutent pas de padding. B/D/E valent8/11/16.
  Le cumul est prouvé ; la conclusion initiale d'arbitrage est remplacée par
  la vérification des références certifiées et le correctif borné ci-dessus.
  Les fractions Bonus restent une violation de l'invariant entier, indépendamment
  du scroll. Le NEXT de cet audit est remplacé ci-dessus ; les décisions
  de grille/largeur/stretch restent ouvertes ; ne pas traiter les tests
  verts comme une certification de construction. Aucun code/test/shared/roadmap
  changé dans cet audit ; travail non publié préservé.
  `HUMAN_PANOPLIE_VISUAL_QA = NOT_ACCEPTED`, `BONUS_GRID_LAYOUT_QA = NOT_STARTED`,
  `PRE_COMMIT_COMPLIANCE = NOT_READY`.

- **Panoplie — corrections de fondation bornées, 13 octobre 2026.** Le gap
  actif Bonus consomme maintenant `--dc-space-content` :8/11/16 px à1920/2560/
  3840. Le nom et les métadonnées du seul sélecteur Panoplie consomment les
  pigments principal/secondaire partagés, sans migration de Conflicts. Les
  largeurs intrinsèques des équipements et la capsule du titre sont quantifiées ;
  le reste de centrage demeure dans l'espace vide. Le budget vertical flex
  existant est quantifié après mesure, avec le répartiteur de restes existant,
  sans hauteur imposée aux cartes. Bouftou et quatre témoins atypiques passent
  les mesures titre/sélecteur/enveloppes aux cinq viewports en sombre/clair.
  **PARTIAL :** les cartes Bonus `auto-fit / 1fr` restent fractionnaires à2560/
  3840 (Bouftou179,921875/266,234375 px). Leur correction exige une décision de
  distribution/largeur, expressément différée ; aucun nouveau layout n'est
  choisi. Deux lentilles, largeurs indépendantes, données et piste numérique
  commune sont préservées. Le test rendu ajouté contrôle les autorités partagées,
  leur câblage, les fontes réellement peintes et les boîtes entières corrigées ;
  il mesure les fractions Bonus restantes sans les déclarer conformes.
  `HUMAN_PANOPLIE_VISUAL_QA = NOT_ACCEPTED`, `BONUS_GRID_LAYOUT_QA = NOT_STARTED`,
  `PRE_COMMIT_COMPLIANCE = NOT_READY`. NEXT : choix explicite de quantification
  des tracks Bonus puis QA humaine, sans toucher au plancher148, au stretch,
  au blur modal10 ou aux styles dormants dans cette passe. Voir les preuves et
  limites dans le statut frontend ; aucune promotion de contrat EXPERIMENTAL.
  Validation finale :72 ciblés distincts et453/453 canoniques à quatre workers,
  sans ignoré ; +1 test de fondation depuis452. Build/typecheck et validators
  passent, zéro erreur stricte ; le compteur dynamique33→34 provient seulement
  du binding de quantification du propriétaire modal. Tauri/HMR sont ouverts,
  shared et roadmap inchangés ; aucun staging/commit/push.

- **Panoplie — deux enveloppes Liquid, propriétaire modal unique, 13 octobre
  2026.** Le parent neutre conserve `activeItemSetDialogCard`, l'inscription
  `panoplie` et les handlers existants. Deux `DcLiquidOverlay` sœurs portent
  séparément header/actions/sélecteur et paliers Bonus, avec leurs rectangles,
  rayons enveloppe18 et voiles optiques ; un seul backdrop modal demeure.
  Focus, fermeture et retour depuis Conflicts restent unifiés. Les largeurs
  sont calculées indépendamment et centrées sur l'axe du viewport avec un snap
  entier ; aucun calcul Bonus ne dépend des noms ou largeurs d'équipements.
  Les enveloppes restent fixes et leurs contenus défilent dans des viewports
  bornés ; le Bonus passif emploie le rail partagé accessible au clavier.
  Cartes Frost, données, états et piste numérique dynamique sont préservés.
  L'algorithme `auto-fit` Bonus demeure : sa nouvelle largeur intrinsèque
  permet naturellement sept paliers Bouftou sur une ligne à1920, au lieu du
  6+1 lié au sélecteur. Aucun plafond artificiel ne rétablit cette distribution.
  La grille finale reste à décider après inspection humaine ; les variantes
  compactes mesurent leurs propres libellés Bonus plutôt qu'une estimation
  issue des noms d'items. Pattern local BuildPlanner, sans nouvelle API/règle
  partagée ni promotion STABLE/COVERED. `HUMAN_MULTI_LIQUID_PANOPLIE_QA =
  PENDING`, `HUMAN_BONUS_TIER_CARD_QA = PENDING` et `BONUS_GRID_LAYOUT_QA =
  NOT_STARTED`. NEXT local : inspecter proportions, séparation, alignement et
  scroll dans Tauri avant toute décision de grille Bonus. Ciblés61/61 et shared
  Liquid/active-surface29/29 ; suite finale452/452 à quatre workers, sans
  timeout/retry/exclusion ajouté. Le premier449/452 concernait trois anciennes
  gardes header/inventaire adaptées ; le nouvel unique test rendu explique
  451→452. L'incident historique450/451 n'est pas déclaré résolu. Build/typecheck
  et validate/strict/frontières/gouvernance/diff-check passent. Tauri/HMR laissés
  ouverts ; aucun staging/commit/push. Voir le statut frontend.

- **Conflicts — remplacement rapide et sélection collective d'anneaux,
  9 octobre 2026.** Le plan unifié C1 et sa fondation générale à N options
  demeurent ; aucun chooser Replace individuel n'est ouvert pour un set.
  Le choix ordinaire reste une paire garder/équiper, avec entrant présélectionné
  et titre centré. Ajustement ciblé du 9 octobre : entrant à gauche, équipé
  actuel à droite dans le DOM, sans échange d'identités/réservations C1 ;
  la section « Anneaux » conserve son titre Heading centré et son gap canonique,
  mais son instruction de cardinalité est désormais uniquement accessible.
  Deux groupes maximum par ligne, une colonne si nécessaire,
  largeur intrinsèque commune à toutes les cartes, groupes Frost passifs et
  scroll vertical partagé inchangés. Bouftou entièrement équipé : sept groupes
  ordinaires (2+2+2+1 aux grandes références) et une section Anneaux au-dessus,
  à trois candidats, initialement sans sélection. Les anneaux ne sont pas
  dupliqués dans la grille ordinaire. Deux entrants admis sont présélectionnés
  dans l'ordre C1 ; tous les candidats sont retenus automatiquement lorsqu'ils
  tiennent dans les slots, sans dialogue inutile si aucun autre conflit.
  Le nombre requis est `min(2, candidats distincts)` ; la limite métier n'est
  pas un plafond de quatre candidats. Toggle/FIFO modifient uniquement le plan
  temporaire ; leur chronologie ne choisit pas les slots. L'ancien retenu garde
  son slot/FM, l'entrant prend le slot restant et une affectation provisoire
  libre est révocable. Admission/surnuméraires et réservations C1 sont préservés.
  Essai géométrique du 11 octobre : les anneaux sont ordonnés visuellement
  entrants à gauche puis équipés à droite, indépendamment de la sélection, en
  conservant l'ordre C1 interne à chaque catégorie. À quatre candidats, la
  section forme deux paires sur une ligne quand la capacité mesurée permet deux
  groupes ordinaires ; son espace central est dérivé des largeurs réelles et sa
  largeur extérieure s'aligne sur leur rangée. Sinon, elle revient en 2+2.
  Le dernier groupe ordinaire solitaire est centré sans étirement. Les témoins
  Ventouse, Ephedrya et Aurore Pourpre passent en sombre/clair aux cinq
  viewports (1920/2560/3840/1366/1280), sans débordement horizontal ni variation
  de largeur des cartes. Le 12 octobre, l'humain a accepté la QA fonctionnelle
  Conflicts, la sélection des anneaux et la QA visuelle générale de la
  composition actuelle, y compris cette disposition ; aucune comparaison
  pixel-perfect n'est revendiquée. Conflicts demeure non couvert/non certifié et
  le contrat partagé des cartes reste EXPERIMENTAL : cette acceptation humaine
  ne les promeut pas.
  Vérifications du 11 octobre : ciblés Conflicts/C1/C2 23/23 ; la suite
  canonique est passée 450/450 (une première exécution 449/450 n'a pas reproduit
  son échec au second run ; sa cause reste non établie). Build/typecheck,
  validate/strict, frontières, gouvernance et diff-check PASS.
  Les cartes consomment le précédent Bonus Pano : profil partagé,
  asserted/tinted, coque opaque, grayscale partagé sur l'image seule et
  transition160 ms ; les non-retenues restent interactives et focusables.
  L'audit couleur rendu sur Bouftou, Ventouse, Ephedrya et Aurore Pourpre,
  sombre/clair, retrouve les recettes Bonus Pano : même fond teinté dans les
  deux états, liseré accentué asserted/neutre tinted et liseré Focus blanc/noir.
  Les dominantes de set expliquent les variations ; aucune couleur n'est corrigée.
  La confirmation explicite dense32 / glyphe20 / interne10 est dans le header,
  à gauche du X avec gap8 et tooltip contextuelle. Un même prédicat pur gouverne
  disabled et garde finale ; aucune sélection n'auto-applique. Seule cette
  action publie une transaction atomique. C2 conserve Tab/Enter/Space,
  reveal/focus, anti-click-through, Escape/X et restauration de Panoplie.
  Les anciennes règles huit paires, quatre groupes par ligne, anneaux limités
  à leur destination provisoire et auto-apply sont supersédées pour ce parcours.
  Statuts humains au 12 octobre 2026 : `HUMAN_FAST_REPLACEMENT_QA = ACCEPTED`,
  `HUMAN_RING_SELECTION_QA = ACCEPTED`,
  `HUMAN_RING_LAYOUT_QA = ACCEPTED` et
  `HUMAN_CONFLICTS_FINAL_VISUAL_QA = ACCEPTED`. Ces acceptations portent sur le
  parcours et la composition actuelle ; elles ne sont ni une conformité globale
  ni une promotion COVERED/STABLE. Conflicts reste non couvert/non certifié ;
  son contrat partagé de cartes reste EXPERIMENTAL.
  Passe ciblée de présentation/audit : tests ciblés38/38 ; build/typecheck et
  validate/strict/frontières/gouvernance PASS. Suite canonique de cette passe446/449 :
  deux timeouts `page.goto`30s (Search et résolution unifiée) et une attente
  d'icône de sort30s (Replace visuel). Cause non démontrée, sans augmentation
  de délai/retry/exclusion ; suite non déclarée verte. Les résultats128/128 et
  447/449 de la passe précédente restent historiques. Détails : statut frontend.
  Stabilisation technique du harness : `npm test` borne désormais le runner
  natif à quatre fichiers parallèles, après comparaison des budgets4/6 ;
  fixtures, assertions, timeouts, retries et navigation `load` inchangés.
  Ciblés11/11 ; expériences4 et6 à449/449, mais premier run canonique final
  448/449 : module Quasar/UI rejeté par Edge (`net::ERR_NO_BUFFER_SPACE`),
  puis attente du champ Search dans Replace visuel. Aucun `page.goto` expiré.
  Replace visuel repasse1/1 isolément, sans changement. Répétabilité alors non
  démontrée ; second run non lancé dans cette première passe après cet échec.
  Diagnostic réseau complémentaire : isolé1/1, groupe voisin10/10, puis deux
  nouveaux runs canoniques indépendants449/449 et449/449 à quatre workers.
  Aucun rejet réseau ni timeout de sort reproduit ; aucun épuisement de ports/
  sockets, processus survivant ou défaut de lifecycle Vite démontré.
  `NETWORK_FAILURE_DIAGNOSIS = PARTIAL` : cause historique de
  `ERR_NO_BUFFER_SPACE` et du timeout de sort toujours UNKNOWN, sans correctif
  spéculatif. La répétabilité observée ne prouve pas leur résolution définitive.
  Build/typecheck et validate/strict/frontières/gouvernance PASS. Aucun changement
  produit ni nouvel ajustement du harness ; détails dans README,
  « Budget de la suite canonique ».
  NEXT : audit de conformité pré-commit en lecture seule du delta Conflicts
  courant ; aucune écriture Git sans autorisation humaine fraîche après le gate.
  Search reste COMPOSITION COVERED, Panoplie ACCEPTED et Replace EXPERIMENTAL / DEFERRED.

- **Carte compacte Panoplie — QA humaine acceptée, 7 octobre 2026.**
  `HUMAN_PANOPLIE_QA = ACCEPTED` ; `PANOPLIE_CONFORMANCE =
  PASS_WITH_DEFERRED_BONUS`. La surface Panoplie hors Bonus/stats suit les
  contrats existants et a été acceptée dans sa version actuelle. La sélection
  conserve `DcColoredFrost`, le rayon interne
  partagé 10 px, Heading/Body, l'état « Équipé » inline, le focus et la sélection
  accessibles. Le média et sa piste consomment désormais `--bp-geo-s48`, projeté
  depuis le contrat public partagé `--dc-item-media-primary-size-48` ; la
  hauteur est intrinsèque au contenu (66 px attendus à la référence), sans
  hauteur minimale ni hauteur mesurée imposée. La grille et son budget utilisent
  le même `--dc-space-content`. Le titre est une capsule Heading de 32 px,
  intrinsèque et interne à 10 px ; la fermeture suit l'action dense partagée.
  Tests et mesures navigateur couvrent sombre/clair et les tailles prévues.
  L'acceptation couvre aussi Search recâblé sans delta, la hauteur pilotée par
  le contenu, la largeur intrinsèque maximale du groupe avec cartes uniformes
  dans une même panoplie, le gap de grille 8, le header sans double gap, le
  titre conforme, les actions 32×32 et icônes 20 px, le focus partagé visible,
  l'absence de tooltip X à l'ouverture et les tooltips au survol, l'ajout
  icon-only, l'enveloppe Liquid et le plan contextual corrigé. **Bonus/stats
  reste DEFERRED_VISUAL_FAMILY** ; aucune promotion COVERED ou STABLE de cette
  famille n'est revendiquée. **COMPACT_SET_CARD_CONFORMANCE =
  PASS_WITH_DEFERRED_BONUS.** BuildPlanner est repinné sur l'UI publiée
  `779eea88a6c5031472d38fa86a87604a6095f34d`. Conflicts reste hors de cette
  passe. L'espacement du header suit maintenant l'inset Liquid du panneau
  (9 px à 1920), avec 8 px jusqu'au contenu. Les cartes de pièces prennent la
  largeur intrinsèque maximale du groupe, sans être étirées par le dialogue ;
  seul le nombre de colonnes se réduit si cette largeur ne tient plus dans le
  viewport. Search reste COMPOSITION COVERED ; Conflicts visuel reste hors de
  cette validation Panoplie. **Actualisation du 12 octobre — bonus/stats de
  panoplie dans la modale :** nouvelle famille implémentée et vérifiée
  techniquement dans un navigateur isolé (états retenu/non retenu, thème sombre
  et clair, cinq viewports et témoin à libellés longs) ; les seuils et leurs
  données restent inchangés, sans troncature ; l'ancien conteneur produit le
  témoin Bouftou 6+1. La composition consomme `DcColoredFrost` passif, rayon interne
  10 px et rôles typographiques/denses partagés. `DcDenseStatLine` n'est pas
  utilisé car son contrat tronque le libellé résiduel ; la ligne locale garde
  les mêmes pistes/métriques partagées et autorise le retour à la ligne. QA
  humaine Tauri encore **PENDING** : aucune acceptation ni promotion COVERED de
  cette famille n'est revendiquée ; `DEFERRED_VISUAL_FAMILY` reste ouvert.
  Décision locale validée le 12 octobre : les lignes numériques partagent une
  piste unique calculée par la plus large valeur réellement rendue parmi tous
  les paliers de la Panoplie courante, conformément au §7.1 du Design System.
  La mesure DOM réutilise formatter et typo chargée/projetée ; Bouftou passe de
  capacity-4 fixe36 px à17 px au viewport1920, sans imposer sa piste aux autres
  Panoplies. Les autres compositions capacity-4 ne changent pas. QA humaine de
  cette adaptation dynamique encore **PENDING**.

- **Conflicts — rollback visuel sélectif, 5 octobre 2026.** Le rendu a été
  restauré au HEAD `3dc3ca556b48f3fa00ed919deeb3016b156819f7` après rejet de
  C3/C3R : le dialogue historique reste superposé à Panoplie, avec cartes de
  détail complet et rayon Liquid 18 px. Ce HEAD ne rend pas de colonne « VS » ;
  l'ancien sélecteur CSS associé est sans élément correspondant. C1 transactionnel
  = PASS. C2 technique non visuel = PASS pour les noms accessibles, le clavier,
  le focus entre choix et l'isolation du geste sur la couche supérieure ;
  `HUMAN_C2_QA = NOT_VALIDATED`. `CONFLICTS_C3 = REJECTED` ;
  `CONFLICTS_C3R = REJECTED` ; `CONFLICTS_VISUAL_BASELINE =
  RESTORED_TO_HISTORICAL_PENDING_PRODUCT_REVIEW`. Conflicts n'est ni couvert ni
  certifié. Search reste COMPOSITION COVERED ; Replace reste EXPERIMENTAL /
  DEFERRED. Prochaine étape : montrer le rendu historique restauré pour revue
  produit, sans préjuger d'une nouvelle décision visuelle. Le moteur et le
  template fonctionnel à N options sont désormais ceux du jalon unifié ci-dessus,
  avec deux choix visibles provisoires par conflit ;
  cette baseline historique n'est pas une certification de son nouveau rendu.

- **Replace — suspension Search globale finalisée, 4 octobre 2026.**
  `HUMAN_SEARCH_SUSPENSION_QA = ACCEPTED` : l'ouverture multi-destination de
  « Quel item remplacer ? » suspend Search visuellement et interactionnellement,
  sans démontage ni perte de requête, filtres, résultats ou défilement. Son subtree
  est exclu du composite Liquid et son aide résiduelle est fermée. X/Échap
  restaurent Search et le focus sur son déclencheur ; le remplacement réussi
  conserve le flux existant. Search par slot et la reprise d'ajout Panoplie sont
  exclus de cette suspension ; l'ownership R3A et l'anti-click-through restent
  inchangés. Géométrie/composition destination et comportement local acceptés.
  Les audits WebView2 établissent `CURSOR_REFLECTION_CAUSE = NORMAL_ALPHA_DILUTION` :
  framebuffer identique aux points comparés, canvas straight-alpha cohérent,
  composite source-over, sans double alpha ni mismatch premultiplied démontré.
  La chroma perçue dépend du fond réel, pas d'un bug alpha/compositor local.
  `CURSOR_CHROMA_COMPENSATION = NOT_PROMISING` : la compensation fixe abandonnée
  n'est pas universellement meilleure (cyan, noyau blanc clair et certains roses).
  `SHARED_RENDERER_LIMITATION = background-independent semi-transparent cursor
  reflection cannot preserve perceived chroma uniformly across arbitrary backgrounds.`
  Cette limitation reste partagée/future et ne bloque plus le comportement
  Replace accepté avec Search suspendu ; aucun shader ni renderer n'est déclaré
  corrigé. Cette décision supersède le blocage optique historique pour ce parcours,
  sans certification Liquid générale. **Search COMPOSITION COVERED ; Replace
  EXPERIMENTAL / DEFERRED, NOT COMPOSITION COVERED**, sans promotion dans cette passe.

- **Replace — composition finale du choix de destination acceptée, 4 octobre
  2026.** La QA humaine a accepté le titre invariant « Quel item remplacer ? »,
  les rangées de 2 anneaux ou 6 Dofus/Trophées, les cartes de même hauteur,
  l'absence de scroll interne et la réutilisation de `SearchRichItemCard`.
  Cette acceptation porte sur la géométrie/composition, pas sur le rendu Liquid.
  Les destinations réutilisent directement la présentation
  `SearchRichItemCard`, sans étiquette de slot visible. Les états atteignables
  restent 2 anneaux (une rangée de 2) ou 6 Dofus/Trophées (une rangée de 6) ;
  l'en-tête invariant porte maintenant le titre « Quel item remplacer ? ».
  Les colonnes et espacements proviennent de la géométrie Search projetée ; les
  hauteurs sont distribuées par le même track CSS Grid / stretch que Search,
  sans calcul de hauteur par item. Les deux compositions tiennent sans scroll
  interne aux références desktop ; la largeur du dialogue suit naturellement le
  maximum entre en-tête et rangée, puis l'inset Liquid. L'ancien cap 820 px, la
  grille deux colonnes et les réserves/scroll de destination sont retirés. Le
  contexte de slot reste accessible sans modifier la carte. L'audit rendu ne
  trouve pas de couche de contour CSS redondante ; l'arête reste celle du
  renderer Liquid partagé. La surface utilise la passe contextuelle requise par
  R3A ; les coordonnées du pointeur et les paramètres du shader restent ceux du
  renderer partagé, sans atténuation/clipping local identifié. Le blur plein
  écran `blur(10px)` du backdrop Replace est restauré sur décision humaine du
  2 octobre : une ouverture Liquid Overlay doit flouter la scène derrière. La
  suppression précédente est rejetée ; l'ancienneté locale ne suffisait pas à
  invalider ce rôle produit. Le voile de profondeur Liquid partagé, lié aux
  limites de cette surface, est conservé. Aucun renderer,
  matériau, plan ou paramètre pointeur n'a changé. L'audit Panoplie/Replace du
  2 octobre, à 1920 en sombre/clair sous GaneshGL confirmé, mesure une énergie
  curseur et des pixels RGBA de bord identiques avant composition. Le composite
  écran différait dans ce témoin historique : Panoplie ferme Search et floute le
  Build ; Replace conserve Search dessous et le floute au plan contextuel.
  Ce Search est une couche R3A
  attendue, pas une registration périmée. Un Replace ouvert depuis Panoplie,
  à géométrie/pointeur identiques, confirme l'influence du fond sans changer le
  shader. Aucun correctif lumineux ni changement de stack n'est appliqué.
  L'audit contrôlé du 3 octobre classe maintenant le blocker comme
  `SHARED_GANESHGL_RENDERER_LIMITATION` : aucune cause locale Replace du contour
  ou de l'illumination n'est démontrée. Sur fond identique, le composite local
  historique Panoplie/Replace correspond aux points mesurés ; les différences
  de scène complète viennent notamment du fond et de la pile de surfaces. Le
  renderer partagé n'a pas de véritable politique adaptative à la luminance,
  chroma ou détail du fond. Capture/raster DOM et destination compositing sont
  rejetés ; la décomposition edge/pointeur préserve le corps central et l'alpha
  historique mais atténue le highlight Panoplie, n'améliore pas Replace et
  dépasse 15 s pour Search 3840×2160/DPR2. Aucune retouche métier Replace ne
  doit masquer cette limite. Une piste future de renderer partagé RGB/alpha et
  sorties bornées/MRT demanderait un mandat distinct. Le blocage optique de ce
  jalon est supersédé pour le parcours global par la suspension Search acceptée
  ci-dessus, sans acceptation Liquid générale. Replace reste EXPERIMENTAL /
  DEFERRED et NOT COMPOSITION COVERED ; Search reste COMPOSITION COVERED.

- **Conflicts C2 — retenue technique non visuelle seulement, 5 octobre 2026.**
  Les noms accessibles par choix, la navigation clavier, le placement du focus
  et l'isolation du geste pointeur sont conservés sans les nouveaux libellés,
  styles ou compositions visuels rejetés. C1 transactionnel reste inchangé.
  **C2_TECHNICAL_NONVISUAL = PASS ; HUMAN_C2_QA = NOT_VALIDATED.** Aucune
  validation visuelle ou couverture Conflicts n'est revendiquée. Search reste
  COMPOSITION COVERED ; Replace reste EXPERIMENTAL / DEFERRED.

- **Search — COMPOSITION COVERED, promotion formelle du 26 septembre 2026.**
  Audit final CERTIFIABLE sur Search globale/par slot actuelle à 1920/2560/3840,
  sombre/clair : 12/12 configurations rendues, 48 vérifications de focus,
  aucun défaut connu dans cette frontière, preuves humaines représentatives
  complètes. UI `57e789b3bb1479bd9c8f355ca346b65aa7434f5f`.
  Ownership des deux workspaces et deux scrolls enregistré sans duplication
  de Search Item Card ni du portal simple. Grammaire comma-segment et priorité
  exacte, 23/23 tooltips simples à 10 px, Info Arme accessible au vrai pointeur,
  focus/Échap/chargement/contexte et seuils entiers ±4 000 certifiés inchangés.
  Les B restent locaux justifiés. Aucun changement production/visuel/fonctionnel
  dans cette promotion. Replace, Conflicts, surfaces riches, Library, responsive
  hors références et consumers non liés restent exclus. Voir le statut frontend.
  Les gardes ciblées passent 76/76 ; la nouvelle garde de périmètre ajoute
  un test (410→411), sans perte/exclusion. Deux suites canoniques consécutives
  et les validations build/strict/boundaries/governance sont requises à la clôture.

- **Replace — R2 mécanique/accessibilité implémenté, 27 septembre 2026.** Le
  parcours validé reste inchangé : remplacement direct depuis un slot et choix
  de destination depuis Search globale, sans confirmation ajoutée. Une
  réapplication du même ID dans le même slot est maintenant un no-op au niveau
  du domaine ; un autre item efface seulement la FM de sa destination, sans
  altérer les autres slots ni les exos globaux. Dans le Replace par slot, l'item
  déjà équipé n'est pas proposé ; Search globale conserve ses résultats. Le
  dialogue de destinations reçoit le focus, contient Tab/Shift+Tab, intercepte
  Échap sans fermer Search dessous et rend le focus au déclencheur lors d'une
  annulation. Test navigateur durable : remplacement direct, FM, dialogue,
  annulation, choix parmi six destinations et handoff vers Conflicts. R2 n'est
  pas une validation humaine. **Replace reste EXPERIMENTAL / DEFERRED et NOT
  COMPOSITION COVERED** ; rayons et conformité visuelle restent ouverts pour R3.
- **Replace — visibilité de destination dans Search, 27 septembre 2026.** En
  Replace par slot, le libellé canonique de destination reste visible dans le
  prepend du champ Search, sans entrer dans la requête. Les 27 catégories restent
  présentes ; leur état disponible/indisponible est dérivé des objets de l'offre
  courante acceptés par le slot, sans matrice de catégories codée à la main.
  Une catégorie incompatible est muette, annoncée `indisponible pour <slot>` et
  non cyclable (sans `disabled` natif ni faux état exclu) ; les choix de
  catégories incompatibles ne filtrent pas les résultats de cette destination.
  Reset réinitialise filtres/statistiques/niveau sans fermer Replace ni enlever
  la destination et conserve la requête selon le contrat existant. Le filtre
  `activeSlot.accepts()` reste la garde finale. Vérifications navigateur sur
  l'offre réelle : tous les slots, et arme/Dofus 1/Dofus 2/Dofus 6/familier aux
  références 1920/2560/3840 en sombre/clair ; Prysma suit `accepts` (Dofus 1
  disponible, Dofus 2–6 indisponible). **Replace reste EXPERIMENTAL / DEFERRED** ;
  `HUMAN_DESTINATION_GEOMETRY_QA = ACCEPTED`. La limitation Liquid partagée reste
  future, mais ne bloque plus le parcours global accepté avec Search suspendu ;
  aucune certification Liquid ou Replace globale n'est revendiquée.

- **R3A — consommation des surfaces actives partagées, 27 septembre 2026.**
  UI repinnée à `97d6cde2cf6e8b76476b3b3325d11e337cdf7edd`, sans dépendance
  locale. Une seule stack applicative, disposée avec l'app, possède Search,
  Replace, Panoplie et Conflicts : Tab/Shift+Tab, focus, Échap et pointeur restent
  au propriétaire bloquant supérieur. Un Échap ferme au plus une couche ; un
  geste de backdrop ne traverse pas vers Search/chrome. Les infobulles passives
  restent hors stack et consomment leur premier Échap dans Search, sans fermer
  Search ni perdre la suppression jusqu'à vraie sortie/rentrée. Search → Panoplie
  reste un transfert ; Replace → Conflicts conserve le parcours métier et rend
  le focus au contexte réel, sans fallback BODY normal. Les gardes globales
  consultent l'autorité partagée, sans deuxième pile locale. **Search reste
  COMPOSITION COVERED ; Replace EXPERIMENTAL / DEFERRED.** Aucun style visuel
  R3 n'a changé. La QA humaine d'interaction R3A est acceptée : les parcours
  clavier Search/Replace et les gestes testés fonctionnent ; une action physique
  agit au plus sur la couche supérieure. Fermer une surface Liquid bloquante par
  un clic extérieur ne transmet pas ce même clic au contrôle sous-jacent.
  Routage du focus accepté ; traitement visuel du focus encore en attente de la
  conformité visuelle Replace R3. Les surfaces héritées/non conformisées peuvent
  encore montrer un contour natif/sombre ; aucune acceptation visuelle n'est
  revendiquée. Replace reste EXPERIMENTAL / DEFERRED. Library/confirmations,
  Conditions, simulation/invocation, Allocation et sync/update ne sont pas
  migrés ; aucune conformité app-wide des surfaces actives n'est revendiquée.
  Validation : ciblés 69/69, suite canonique 419/419 (+3 scénarios navigateur
  R3A depuis 416, aucun test retiré/exclu), build/typecheck, validate/strict
  (0 erreur), boundaries, governance et diff-check PASS. Aucun CSS modifié par
  R3A ; delta R2/visibilité conservé. Tauri existant réutilisé avec serveur frais.

- **Replace — correction R3 après refus visuel initial, 28 septembre 2026.**
  L'humain n'a pas accepté la première proposition R3 comme résultat visuel
  complet : la nouvelle matière et typographie de la fiche d'item équipé
  dépassaient les décisions prises. Sa présentation historique est rétablie ;
  seuls ses rayons internes 10 px, les actions canoniques approuvées et l'aide
  simple contextuelle 10 px demeurent. Le dialogue autonome reste à 18 px,
  les cartes de destination et contrôles internes à 10 px ; les espacements
  démontrés utilisent les rôles structurel/fonctionnel de 8 px, avec réserve
  de défilement et sans réinterprétation générale de la fiche. Search répare
  le focus des filtres de caractéristiques (contour Focus non coupé) et la
  réouverture en un clic du champ encore focalisé après fermeture.
  **Search COMPOSITION COVERED ; Replace EXPERIMENTAL / DEFERRED, NOT
  COMPOSITION COVERED.** La géométrie/composition destination est acceptée par
  l'humain ; le parcours global avec Search suspendu est également accepté.
  La limitation optique partagée reste future, sans certification Liquid générale.

**Lecture des jalons précédents ci-dessous :** leurs mentions Search NON COVERED
et attentes de certification sont historiques ; la promotion ci-dessus les
supersède uniquement pour la frontière Search actuelle, sans effacer les preuves.

- **Hiérarchie des rayons 18/10 — corrections mécaniques et repin UI effectués,
  24 septembre 2026.** La régression temporaire de bordure/halo Liquid sur les
  trois grands panneaux venait de la spécificité d'un sélecteur local
  BuildPlanner, pas du repin DofusCompanionUI. La cascade de matière est
  restaurée et l'opt-in 18 px isolé ; bordure/ombre Liquid neutralisées et
  hiérarchie 18/10 préservée dans l'état de base accepté, sans prétendre à une
  identité pixel-perfect historique. Contrat consommé depuis
  DofusCompanionUI `70cb73a9442bc89ba3d41a712e0cc0e2dc04c5cd` ; **le matériau
  ne détermine pas le rayon**. Les six familles initialement signalées à 14 px
  sont corrigées ; la recherche d'équipement au repos a également reçu le rôle
  interne, comme son état overlay et la recherche Bibliothèque. Ces champs et
  les autres surfaces corrigées calculent 10 px en sombre et clair ; Search
  global reste NON COVERED. Le 24 septembre, l'humain a inspecté l'état Tauri
  après la remédiation complète et accepte le rendu courant, bien que le nouveau
  langage de rayons lui paraisse encore inhabituel ; aucun défaut visuel
  nécessitant une correction n'a été relevé. Cette acceptation ne prétend pas à
  la perfection esthétique.
  Voir le [statut frontend](FRONTEND_IMPLEMENTATION_STATUS.md).
- **Mini-chrome frameless — pilote local BuildPlanner accepté visuellement le
  24 septembre 2026 comme assez abouti pour être conservé au checkpoint.** Thème
  à gauche, commandes fenêtre à droite, dans la bande supérieure extérieure
  ancrée aux tangentes des panneaux latéraux. C'est une implémentation pilote
  locale, pas un contrat partagé ni une clôture du design final. Voir le
  [statut frontend](FRONTEND_IMPLEMENTATION_STATUS.md).
- **Search — clôture des défauts mécaniques identifiés, 26 septembre 2026.**
  Les quatre défauts finaux de la passe sont corrigés et couverts par DOM/navigateur :
  Échap libère la suppression à la vraie sortie/rentrée du déclencheur ; l'ouverture
  de Search pendant le chargement attend l'inventaire complet sans perdre la requête ;
  fermer Search rend le focus au champ global ou au slot qui l'a ouvert ; le bouton
  clear de Quasar porte le nom français canonique « Effacer » via le pack `fr`.
  Les minima
  des caractéristiques sont entiers et bornés à ±4 000 ; toutes les mutations
  actuellement prises en charge passent par cette normalisation. Le contrôle
  est un bouton, sans édition clavier/paste ; Hunter `effect:795` et Niveau
  conservent leur comportement distinct. Le rendu fr-FR `−4 000`
  tient dans la piste compacte actuelle sans changement de largeur. L'hôte
  d'infobulle passive conserve l'ouverture pendant le survol/focus du déclencheur
  ou le survol de la surface, et Échap ferme sans réouverture avant une vraie
  sortie puis rentrée. Le contrat contextuel désormais consommé depuis
  DofusCompanionUI `57e789b3bb1479bd9c8f355ca346b65aa7434f5f` établit que les
  23 familles actuelles de tooltips simples auditées prolongent leur déclencheur
  interne : elles optent donc explicitement pour 10 px. L'ancienne interprétation
  Search à 18 px est supersédée ; les surfaces autonomes restent distinctes.
  Les actions compactes de l'en-tête Bibliothèque, le menu d'un build enregistré
  et la fermeture du dialogue Conditions sont également migrés de 14 à 10 px,
  sans changement de taille ni de comportement. Les surfaces hors liste gardent
  leurs fallbacks. Le sweep navigateur isolé vérifie les 23/23 rayons à 10 px
  en sombre et clair ; les tooltips s'ouvrent, restent dans le viewport et ne
  changent pas de taille. Search global/slot est aussi vérifié à 1920/2560/3840.
  Les cinq actions compactes migrées gardent les mêmes dimensions. Le 26 septembre
  2026, l'humain a accepté visuellement le rayon contextuel de 10 px sur des
  occurrences représentatives Search (infobulles de catégorie et de
  caractéristique), une infobulle de stat principale, Bibliothèque (action
  d'en-tête et relation déclencheur/infobulle) et une infobulle simple d'icône
  de sort modificateur dans une carte d'objet de classe. L'infobulle simple
  d'Info Arme dans une carte Search n'a pas été rencontrée pendant cette revue
  représentative. Après la correction d'accès pointeur, l'humain a confirmé
  l'avoir vue : cela établit uniquement sa visibilité. Un test navigateur
  prouve désormais en sombre/clair le hit-testing réel de la cellule, son tooltip
  passif à 10 px, le clic transmis à l'équipement et l'absence de nouveau tab
  stop.
  Search ne possède actuellement aucune tooltip riche/au niveau de la carte ;
  les futures surfaces d'informations complémentaires restent du travail produit futur.
  Les tests d'interaction hover/Échap restent verts. Le jalon précédent était
  à 408/408 ; la grammaire ajoute deux tests (+1 domaine, +1 navigateur Search
  avec corpus courant), portant le total à 410. Cette exécution canonique a
  initialement donné 409/410 sur la couleur d'inclusion. Ce flake Search est
  désormais démontré comme TEST_SYNCHRONIZATION_FLAKE et stabilisé dans le test :
  état sémantique → résolution de style → transition terminée → frame → RGB
  exact inchangé. Aucun changement production ni test perdu/exclu. L'audit
  final a ensuite terminé par deux suites consécutives 410/410, ciblés 135/135.
  Un échec antérieur indépendant dans le test DcAction inchangé à attente fixe
  a été investigué comme désynchronisation de transition, sans défaut Search. Build/typecheck, validate,
  strict, boundaries, governance et diff-check PASS. Cette validation humaine
  représentative est acquise sans inspection manuelle de chacune des 23 familles.
  Le focus-visible partagé est
  corrigé dans DofusCompanionUI
  `70cb73a9442bc89ba3d41a712e0cc0e2dc04c5cd` et vérifié sur les consumers
  Search réels (catégorie, Niveau, Reset), en sombre/clair et neutre/sélectionné,
  sans workaround local ni déplacement géométrique. Sur cette base, la capacité
  numérique, les tooltips passives/Échap et le focus partagé sont résolus
  techniquement. Le 25 septembre 2026, l’humain a inspecté dans Tauri Level et
  « Réinitialiser » après la correction du clipping de l’outline externe ; il est
  désormais entièrement visible et le rendu est accepté pour cette correction
  limitée. Ce n’est pas une certification visuelle globale. Search global reste
  NON COVERED. La grammaire Search approuvée sépare les segments par virgule :
  un tag implicite n'est reconnu que si le segment normalisé entier correspond
  à un tag. Le texte libre sans virgule, par exemple « coiffe pa », conserve
  ses mots littéralement ; « coiffe, pa » exprime le filtre mixte. Les tags
  isolés restent des filtres. La priorité des noms/alias complets exacts précède
  cette segmentation et reste inchangée. L'audit clair du 26 septembre a mesuré 27/42 PNG statiques
  de filtres sous le repère descriptif 3:1 sur le fond Search `#f3f3f3` aux trois
  résolutions ; l'image de `effect:795` est un blob distinct. Lors d'une revue
  humaine ciblée le même jour, les icônes de filtre/catégorie Search en thème clair
  effectivement examinées ont été jugées acceptables pour l'instant dans cette
  frontière. La réserve historique d'arbitrage est close pour la certification
  Search actuelle ; aucune icône n'est modifiée et aucun seuil numérique/WCAG de
  contraste non textuel n'est adopté. Cette acceptation ne certifie ni une
  perfection optique ni les réutilisations ailleurs, et n'interdit pas une
  finition visuelle future. Les aperçus des types sont des images d'objets en
  cache, sans nom de fichier stable ; leur signal mesuré
  varie avec la taille affichée. Cause observée : pixels des rasters sur support
  clair, sans opacité ni filtre CSS. Aucune apparence modifiée. Search global
  reste NON COVERED. Aucun blocage mécanique identifié ne reste ouvert dans
  cette frontière ; seule la certification finale de Search reste à effectuer.
  Voir le
  [statut frontend](FRONTEND_IMPLEMENTATION_STATUS.md).

### NEXT — ordre acté

1. **Conflicts : QA humaine du remplacement rapide et des anneaux collectifs.**
   Les règles courantes de la reprise immédiate supersèdent le rendu restauré
   du 5 octobre et la correction provisoire du 8 octobre. Vérifier dans Tauri
   le témoin Bouftou équipé, les ajustements sans mutation, la confirmation
   header, Escape/X et le responsive. Aucun COVERED/CERTIFIED avant cette QA
   et le gate du delta exact ; aucune autorisation Git dans cette passe.
2. Puis poursuivre les phases Conflicts prévues, tooltips riches / surfaces
   complémentaires et Library, sans étendre Search par analogie.

**Direction d'architecture et artistique :** BuildPlanner est l'application
pilote/référence du nouveau langage visuel pendant cette refonte. Ses contrats
validés sont progressivement extraits dans DofusCompanionUI pour réutilisation
par les autres apps. Les défauts historiques par défaut de DofusCompanionUI ne
prévalent pas sur une composition BuildPlanner déjà validée humainement.

- **Search — nettoyage pré-checkpoint, 18 septembre 2026.**
  Validations humaines acquises : nouvelle géométrie,27 catégories sur une ligne,
  tri-state/include-exclude, Niveau/Reset, suivi MAX avec BUILD_LEVEL, famille
  d'icônes et renommage DofusDB, Pièges/Puissance Pièges/Renvoi et deltas visibles
  concernés de Search Item Card. Ces jalons ne sont plus en attente humaine.
  La migration thème DcAction est **REFUSÉE**. Seuls le bouton natif et son CSS
  historique sont restaurés :30/40/60, glyphe21/28/42, rayon999, mêmes placement,
  hover/focus/aria/clic/clavier/persistance. Exception humaine transitoire pour
  ce checkpoint, pas un design final conforme.
  **THEME_BUTTON_CURRENT_STATE = HISTORICAL_VERSION_RESTORED_FOR_CHECKPOINT**.
  **THEME_BUTTON_HUMAN_VALIDATED_FOR_CHECKPOINT = YES** ;
  **THEME_BUTTON_FINAL_DESIGN = OPEN**. Accepté visuellement comme état
  transitoire ; cela ne prétend pas à une identité pixel-perfect avec l'ancienne
  version ni à un design final.
  État vide global corrigé, fixture SC1/SC2 et six groupes CSS morts hors thème
  conservés. Aucun ancien panneau avancé/framing/legacy non lié restauré.
  51 mappings/42PNG strictement conservés.
  **DETTES COMMUNES REPORTÉES, NON BLOQUANTES POUR CE CHECKPOINT** : focus-visible
  DcCompactControl (27 catégories, Niveau, Reset) et hover/interactivité
  DcTooltip. Préexistantes dans UI, pas des régressions Search ; chantier UI
  distinct, aucun workaround local. Capacité numérique et tooltip Échap restent
  aussi ouverts, sans correction dans cette passe.
  **SEARCH_GLOBAL_COMPOSITION = PARTIAL ; Search global = NON COVERED**.
  Search Item Card conserve son jalon COMPOSITION COVERED et ses B locaux ;
  aucune promotion globale ni fermeture implicite des réserves tooltip.
  [Preuves et validations](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search--retour-thème-historique-pré-checkpoint-18-septembre-2026).
  Ciblés73/73, suite394/394, build/typecheck, validate/strict0, boundaries,
  governance/diff PASS. Legacy669→671 = seuls deux rayons historiques rétablis ;
  dynamic30 inchangé.12 géométries identiques à l'avant DcAction, captures1920
  sombre/clair byte-identical ; clic/clavier/persistance vérifiés. Tauri5175
  relancé sans console, laissé sur Bouftou, build/bibliothèque préservés.
  Son ancien NEXT chrome est remplacé par l'ordre explicite ci-dessus ; aucun
  travail futur n'est déclaré terminé ou commencé par cette mise à jour.
  Roadmap actualisée sur autorisation humaine explicite, reste du contenu
  humain préservé. **DOCUMENTATION_DRIFT_PENDING = OUI** jusqu'au checkpoint
  documentaire autorisé, non effectué ici. Aucun staging/commit/push.

## Historique — easy wins, migration thème refusée puis annulée ci-dessus

- **Search — easy wins locaux, 18 septembre 2026.**
  **IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUAL_VALIDATION_REQUIRED.**
  État vide global basé uniquement sur les résultats finaux, y compris query
  vide avec filtres ; message et branche slot conservés. Bouton thème migré
  vers `DcAction` icon, sans override local ni changement de handler/persistance.
  Sept groupes CSS morts démontrés retirés ; fixture rich-choice réalignée
  sur SC1/SC2 (identité centrée, métadonnées inline, sans representation/h4).
  Ciblés73/73, suite394/394, build/typecheck, validate/strict0, boundaries,
  governance/diff PASS ; legacy671→669, dynamic30 inchangé, baselines intactes.
  QA globale/slot ×dark/light ×1920/2560/3840 :12 configurations,
  géométrie extérieure du header/champ/scroll et rectangles des cartes identiques
  avant/après. Action32/43/64, glyphes20/27/40 ; états vides et bascule réels,
  Entrée/Espace vérifiés ;0erreur JS. Aucune refonte de carte.
  **Search global reste NON COVERED / conformité PARTIAL** : capacité numérique,
  tooltips Escape/survol et focus DcCompactControl hors mandat restent ouverts.
  Carte : rendu/structure internes PASS, réserve tooltips participants inchangée ;
  aucune nouvelle promotion ni retrait du jalon humain du14 septembre.
  Tauri/Vite5175 ouverts sans console, Search Bouftou, dark, build existant
  préservé. Ce NEXT historique a reçu un refus humain du bouton DcAction ;
  son retour transitoire et les validations acquises sont enregistrés ci-dessus.
  [Preuves et périmètre](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search--easy-wins-locaux-18-septembre-2026).
  Roadmap byte-identical ; **DOCUMENTATION_DRIFT_PENDING = OUI**.
  Aucun staging/commit/push ; aucun sous-agent, changements locaux couplés.

## Jalon précédent — Catégories tri-state

- **Search — 27 catégories tri-state, 18 septembre 2026.**
  **IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUALLY_VALIDATED.**
  Deux Sets partagés globale/slot, `includedItemSearchTypes` et
  `excludedItemSearchTypes`, initialement vides et disjoints. Inclusion vide =
  wildcard/all implicite ; exclusion toujours prioritaire. Clic natif :
  neutre→inclus→exclu→neutre ; dernier vert→rouge réautorise tout sauf les rouges.
  Ancien état binaire supprimé. Reset central vide les deux Sets, stats et
  plage, jamais la query. Changement de catégorie = pagination72, autres
  filtres préservés. Aria catégorie/état et tooltip commun avec aide au clic.
  Réemploi local explicite des pigments caractéristiques `--success` et
  `--dc-danger` sur le seul contour ; aucun changement DS/focus/matériau/fond.
  Statut local NON COVERED, sans promotion des états verts/rouges en fondations.
  Ciblés30/30, suite391/391, build/typecheck, validate/strict0,
  boundaries/governance/diff PASS ; legacy671/dynamic30 inchangés.
  QA isolée16 états globale/slot ×dark/light ×1920/2560/3840 et1920×640 :
 0erreur JS/overflow, géométrie identique entre états ;1920 =27×32+26×8=1072.
  Pagination72→144 puis72, filtre texte et résultats réellement rendus vérifiés.
  Tauri5175 relancé sans console visible ; témoin Bouftou, Coiffe verte,
  Cape rouge, autres catégories neutres. Cycle/états et modèle include/exclude
  désormais validés humainement ; ancien NEXT satisfait, reprise ci-dessus.
  Carte COMPOSITION COVERED, Search global NON COVERED inchangés.
  [Contrat et preuves](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search--categories-tri-state-18-septembre-2026).
  **DOCUMENTATION_DRIFT_PENDING = OUI** ; roadmap utilisateur et UI préservés.
  Aucun staging/commit/push. Aucun sous-agent : modèle/vue/tests étroitement liés.

## Jalon précédent — Niveau + Reset

- **Search — Niveau + Reset filtres, 18 septembre 2026.**
  Le bandeau27 catégories et sa géométrie précédente sont validés humainement.
  **LEVEL_CONTROL = IMPLEMENTED ; RESET_CONTROL = IMPLEMENTED** : une seule
  coque Niveau MIN–MAX et une action Réinitialiser, chacun sur deux colonnes
  réelles de la grille gauche. Rangée en bas par flex, scroll gauche conservé
  en faible hauteur.1920 :136+8+136, hauteur32 ;2560 :181+10+181, hauteur43 ;
  3840 :272+16+272, hauteur64. Aucun changement des autres géométries.
  Source haute = `characterLevel` du build hydraté ; filtrage inclusif,
  clamp à la baisse sans permutation. À la hausse, MAX suit seulement s'il
  égalait l'ancien niveau du build ; une borne personnalisée inférieure reste
  inchangée. Ancien niveau fourni par le watcher Vue, sans état dupliqué. Molette = fonction
  `acceleratedWheelStep` existante, inchangée. Clic Niveau réinitialise la
  plage seule ; `resetSearchFilters` réinitialise stats/exclusions/types/plage,
  jamais la query, le build ou le slot. État partagé globale/slot.
  Géométrie, molette/accélération, deux resets et conservation du texte validés
  humainement, ainsi que la règle MAX suivant le build.
  **IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUALLY_VALIDATED**.
  Ciblés27/27, suite386/386, build/typecheck, validate/strict0,
  boundaries/governance/diff PASS ; legacy671/dynamic30 inchangés.
  QA16 états globale/slot ×dark/light ×1920/2560/3840 et1920×640 :
  contrôles entiers,0overflow/erreur JS ; pagination72→144 préservée.
  Correction MAX :24 essais A–F globale/slot ×dark/light à1920 ; G (query
  inchangée) dans chaque cas,0erreur JS et géométrie des contrôles inchangée.
  Tauri5175 relancé via `Start-Process -WindowStyle Hidden` (host console caché),
  laissé sur Lassay, plage140–194, build194 existant, autres filtres neutres.
  Build/bibliothèque/localStorage inchangés, fenêtre réelle2560×1392 conservée ;
  aucun contrôle du bureau ni nouvelle tentative de redimensionnement.
  NEXT historique satisfait : suivi MAX validé explicitement par l'humain ;
  reprise actuelle ci-dessus.
  Search global NON COVERED ; carte COMPOSITION COVERED inchangée.
  [Contrat et preuves](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search--niveau-et-reset-filtres-18-septembre-2026).
  **DOCUMENTATION_DRIFT_PENDING = OUI** ; roadmap utilisateur byte-identical,
  package UI et données persistées préservés. Aucun staging/commit/push.

## Jalon précédent — bandeau validé humainement, retrait temporaire supersédé

- **Search — retrait complet des filtres avancés et nouveau bandeau, 17 septembre 2026.**
  Les 27 catégories occupent une seule ligne continue dans le header commun
  globale/slot, dans leur ordre métier conservé. Search prend le reste du
  corridor, puis un unique gap avant Fermer :760/994/1520px aux1920/2560/3840.
  Panneau détaillé, déclencheur, deux actions externes, états, min/max avancés,
  handlers, mesure/observer, CSS et anciennes attentes de tests supprimés.
  **LEVEL_CONTROL = TEMPORARILY_REMOVED ; RESET_CONTROL = TEMPORARILY_REMOVED**,
  par décision humaine ; aucune nouvelle présentation ou fallback caché.
  Les52 stats11/11/15/15, Hunter dernier colonne4, les51 mappings/42PNG,
  les cartes et aliases restent conservés. Le scroll gauche reste utile aux
  fenêtres courtes pour les seules stats ; sans overflow, aucun edge-fade.
  Bas-gauche libre ; panneau central Search géométriquement inchangé.
  **IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUAL_VALIDATION_REQUIRED.**
  Suite380/380, build/typecheck, validate/strict0, boundaries/governance/diff PASS.
  Legacy698→671 par retrait du code avancé ; dynamic30 inchangé, sans baseline
  modifiée. QA globale/slot ×dark/light ×1920/2560/3840 :12 états, géométrie
  entière du bandeau, aucun overflow ni erreur JS. Search global NON COVERED ;
  le jalon Search Item Card COMPOSITION COVERED n'est pas rouvert.
  [Preuves et portée](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search--retrait-des-filtres-avancés-et-bandeau-27-catégories-17-septembre-2026).
  Ce NEXT historique est satisfait par la validation humaine du18 septembre ;
  la réintroduction bornée de Niveau/Reset est décrite dans la reprise ci-dessus.
  **DOCUMENTATION_DRIFT_PENDING = OUI** : roadmap utilisateur hors ownership,
  préservée byte-identical ; UI et données persistées inchangées.
  Aucun staging, commit ou push ; aucun sous-agent, ce retrait couplé est
  intégré et vérifié par le main.

## Jalon précédent — icônes validées, géométrie de filtres supersédée ci-dessus

- **Search filters — validation géométrique acquise, 16 septembre 2026.**
  L'humain valide 52 filtres, colonnes **11/11/15/15**, Hunter en dernière
  position, cinq rangées de types et le scroll gauche indépendant/borné.
  Ce jalon visuel ne certifie pas Search global : il reste **NON COVERED** ;
  Search Item Card conserve son jalon **COMPOSITION COVERED**, sans certifier
  automatiquement le nouveau delta ci-dessous.
  **17 septembre : nouveaux visuels validés humainement, noms historiques rétablis.**
  Source unique `src/compositions/statIcons.ts` :51 clés →42PNG locaux
  `public/stat-icons/`,78918octets, bytes du JSON humain conservés exactement.
  51 mappings historiques retrouvés,9 collisions byte-identical mutualisées ;
  aucun écrasement divergent. Les noms locaux redeviennent ceux de DofusDB,
  sans reprendre les anciens pixels du cache partagé ni modifier Hunter/Scale.
  Manifest SHA-256 de validation ; aucune transformation graphique ni hotlink.
  Framing spécial précédent supprimé (module/props/SVG/styles/tests), remplacé
  par les img et tokens inchangés. Aucun fallback ancien pour les51stats.
  Hunter/Scale inchangés ; autres icônes de combat/caches partagés conservés.
  Filtres52 en11/11/15/15, cartes, stats/FM/allocation/Conditions/tags et
  consumers naturels emploient la même famille, sans refonte de géométrie.
  [Architecture, provenance et preuves](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#icônes-standard--famille-locale-canonique-17-septembre-2026).
  Ciblés72/72, suite379/379, build/typecheck, validate/strict0,
  boundaries/governance/diff PASS ; legacy698/dynamic30 inchangés.
  QA36 états Search avant/après : mêmes rectangles/textes,0overflow/erreur JS,
  globale/slot ×dark/light ×1920/2560/3840. 51images locales + Hunter chargées.
  Tauri/WebView2 sur5175 à1920×1032 : Sulik vérifié puis Dagues Lassay ouverte ;
  filtres20px/cartes18px, aucun changement build/bibliothèque.
  **IMPLEMENTED / TECHNICALLY_VALIDATED / HUMAN_VISUALLY_VALIDATED.**
  Validation humaine acquise pour Renvoi/Pièges/Puissance Pièges et la cohérence
  filtres/cartes. Refactor de naming :36 captures d'icônes et228 lignes de stats
  avant/après pixel-identiques ; mêmes dimensions aux trois références.
  **NEXT = décision humaine sur la prochaine étape des filtres Search.**
  Aucun prochain chantier, promotion Search global ou checkpoint commencé.
  Focus commun DcCompactControl, Niveau/Reset, PA/Wabbit, ancien panneau,
  Remplacer/Conflits et tooltips riches restent ouverts et hors cette passe.
  **DOCUMENTATION_DRIFT_PENDING = OUI**, roadmap utilisateur préservée.
  Aucun staging, commit ou push autorisé ; aucun chantier suivant commencé.

## Checkpoint catalogue antérieur — NEXT supersédé ci-dessus

- **Clôture technique catalogue / Search / documentation — 16 septembre 2026.**
  **CATALOG_AUDIT_RESOLUTION = 4093 / 4093 ; UNRESOLVED = 0.**
  Offre = **3759 RESOLVED_KEEP** ; **334 RESOLVED_EXCLUDED_SOURCE_ONLY**.
  Recalcul depuis le catalogue courant et le vrai index :3759+334=4093,
  aucun doublon/manquant/chevauchement ;334/334 anciens IDs hydratables.
  Source complète21776, SHA61169e5d…c1f21 ; les4093 sont le seul périmètre
  d'équipements audité, pas une certification d'obtenabilité live.
  **EQUIPMENT_OFFER_POLICY_ARCHITECTURE = PASS** : huit cohortes explicites,
  lookup Set unique, uniquement à l'entrée de l'offre ; aucune refonte produit.
  Test documentaire stale corrigé : il gelait l'ancienne ligne fusionnant
  Search et ses cartes. Deux statuts distincts et des sentinelles protègent
  désormais **Search Item Card COMPOSITION COVERED / Search global NON COVERED**.
  Les B restent LOCAL JUSTIFIÉ ; aucune promotion supplémentaire.
  [Preuves de clôture, tests et limites](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#catalog_technical_closure_2026_09_16).
  Ciblés **152/152**, suite complète **368/368**, build/typecheck,
  validate/strict0 et boundaries PASS ; legacy698/dynamic30 inchangés.
  **VISUAL_DELTA = NONE pour cette passe tests/docs uniquement.** Aucun rendu
  ni nouvelle validation humaine nécessaire ; les réserves historiques non
  explicitement levées ne sont pas validées rétroactivement.
  PA/Wabbit, contraste light, tooltips riches/consumers dérivés et autres
  dettes frontend hors catalogue restent séparés. Aucun nouveau sujet lancé.
  **Checkpoint catalogue poussé : `1296f0773613240bc80b93522d4117fc4ed494fb`.**
  **Phase 1 frontend toujours active.** Le recalage documentaire post-catalogue
  conserve les modifications humaines de la roadmap ; son ordre court terme
  distingue les refontes filtres, Remplacer, Conflits et tooltips riches avant
  la finition/certification Search, puis Bibliothèque et clôture Phase 1.
  **DOCUMENTATION_DRIFT_PENDING = OUI** jusqu'au checkpoint de la roadmap locale.
  **NEXT = brainstorm humain Search / filtres**.
  Aucune implémentation de la refonte des filtres commencée ; aucune solution UX
  figée. Cette passe documentaire ne stage, ne commit ni ne push.

## Passe précédente — exclusion finale7913 (NEXT supersédé ci-dessus)

- **7913 — exclusion finale d'offre, décision humaine du 16 septembre 2026.**
  Le Diviseur (MJ), alias anglais Animagi (GM), rejoint uniquement la liste
  déterministe `FINAL_CATALOG_OFFER_EXCLUDED_IDS` de la politique locale.
  Destination MJ/GM fortement corroborée ; aucune stat, aucun dégât ni autre
  effet build démontré ; accessibilité joueur non prouvée. Aucune règle dynamique.
  **Offre3760 →3759 : retrait exact {7913}, aucun ajout.** Catalogue source et
  résolution par ID conservés, y compris anciens builds/bibliothèque/partages.
  **RESOLVED_KEEP =3759 ; RESOLVED_EXCLUDED_SOURCE_ONLY =334 ; UNRESOLVED =0.**
  **CATALOG_AUDIT_RESOLUTION = 4093 / 4093** ;3759+334=4093, sans chevauchement
  ni manquant. Ce périmètre d'équipements n'est pas le catalogue entier de21776.
  [Clôture du registre, preuves et limites](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#final_catalog_offer_decision_2026_09_16).
  **VISUAL_DELTA = OFFER_ONLY** : « Le Diviseur » et « Animagi » ne proposent
  aucun résultat. Aucun composant/CSS/carte/condition/alias/tooltip modifié.
  Search Item Card COMPOSITION COVERED conservée ; Search global NON COVERED.
  Les validations humaines OS/Pm et les wordings OS/Pk acquis restent conservés.
  Ciblés offre/policy35/35 ; suite365/366, seul documentaire stale préexistant
  `tests/ui-runtime-certification.test.ts:71`, reproduit avant cette modification.
  Build/typecheck, validate/strict0, boundaries PASS ; legacy698/dynamic30.
  UI, catalogue/hash61169e5d…c1f21, roadmap et autres changements locaux préservés.
  DOCUMENTATION_DRIFT_PENDING OUI maintenu ; aucun staging/commit/push.
  **NEXT = passe de clôture globale**, non démarrée, sans checkpoint Git autorisé.

## Passe précédente — OS/Pm et wording Conditions (NEXT supersédé ci-dessus)

- **OS / Pm — implémentation bornée locale, décision humaine du 16 septembre 2026.**
  `OS=<setId>` évalue les neuf slots occupés équivalents aux positions client
  **0–7 +15** : weapon,hat,cloak,amulet,ring1,ring2,belt,boots,shield.
  Vides autorisés ; sans panoplie/autre panoplie = échec. Dofus1–6 et pet
  (Dofus,trophées,familiers,montiliers,montures) libres. Aucun minimum de pièces.
  Contexte existant après simulation/remplacement, sans exception par ID Ankarton.
  True/false/null et AND/OR préservés ; Danger/aria existants seulement sur échec.
  `Pm` reste brut/structuré et inconnu ; masquage compact limité à **19105**,
  sans contexte carte ni satisfaction forcée. Les neuf objets restent proposés.
  **3750 →3759 RESOLVED_KEEP ; 10 →1 UNRESOLVED ; 333 exclus source-only.**
  **Offre3760 inchangée**, différence d'ensemble vide ;3759+1+333=4093,
  aucun doublon/manquant. Seul **7913**, inchangé, reste unresolved.
  [Décision, sémantique et preuves OS/Pm](research/frontend-audit/ITEM_CONDITIONS_SAFE_FIX_2026-09-15.md#os_pm_implementation_2026_09_16).
  Ciblés60/60 ; suite358/359, seul documentaire stale préexistant
  `tests/ui-runtime-certification.test.ts:71`, reproduit avant modification.
  Build/typecheck, validate/strict0, boundaries PASS ; legacy698/dynamic30.
  Tauri/WebView2 : six scénarios réels vérifiés, aucun message runtime nouveau.
  QA isolée72 cas : Search globale/par slot ×dark/light ×1920/2560/3840,
  aucun overflow/bloc vide,0 fraction sur288 métriques de carte,0 erreur JS.
  Témoins : Broche Ankarton seule ; +Chapeau Pointu629 = Danger ;
  +Dofus694/trophée12622/pet1711/monture33001 = aucun nouveau Danger ;
  Réanimée19105 = null conservé, aucun bloc Conditions/trou résiduel.
  Tauri/Vite5175 laissés ouverts sur Ankarton avec la coiffe hors set.
  Témoins temporaires sans sauvegarde automatique du brouillon, sans Sync/update,
  via hôte de QA hors repo ; aucun contrôle souris/clavier du bureau.
  **Validation humaine acquise le 16 septembre 2026** : OS Ankarton, masquage
  Pm sur19105 et projection modale `Panoplie exclusive : Ankarton` validés.
  Le wording Pk existant `Bonus de panoplie < 3 (3)` est conservé volontairement.
  **HUMAN_VISUAL_VALIDATION_REQUIRED = NON** pour ces seuls deltas Conditions.
  Search Item Card garde son jalon COMPOSITION COVERED ; aucune nouvelle
  certification globale Search, aucun CSS/composant changé.
  UI, catalogue/hash61169e5d…c1f21, roadmap et travail local hors ownership préservés.
  DOCUMENTATION_DRIFT_PENDING OUI maintenu. Aucun staging/commit/push.
  **NEXT = décision humaine sur7913**, après son audit final read-only.
  Aucun retrait ni reclassement appliqué :7913 reste le seul UNRESOLVED.

## Passe précédente — PN (NEXT supersédé ci-dessus)

- **PN — masquage compact appliqué, décision humaine du 15 septembre 2026.**
  Les cinq IDs **2154,2155,2156,6713,8575** restent proposés. Seul le code exact
  `PN` rejoint la politique d'affichage de Search compact : ni texte, ni Danger,
  ni aria PN, ni bloc/séparateur vide. Critères bruts et arbre conservés ; aucune
  modification de parsing/évaluation, aucun `null` forcé à `true`.
  Le registre démontre que PN était leur seul blocage restant (BI déjà masqué).
  **3745 →3750 RESOLVED_KEEP ; 15 →10 UNRESOLVED ; 333 exclus source-only.**
  **Offre3760 inchangée**, différence d'ensemble vide ;3750+10+333=4093,
  aucun doublon/manquant. Reste **8 OS +1 Pm +7913** ; aucun de ces cas modifié.
  [Décision et preuves PN](research/frontend-audit/ITEM_CONDITIONS_SAFE_FIX_2026-09-15.md#pn_compact_decision_2026_09_15).
  Ciblés54/54 ; suite352/353, seul documentaire stale préexistant
  `tests/ui-runtime-certification.test.ts:71`, reproduit avant modification.
  Build/typecheck, validate/strict0, boundaries PASS ; legacy698/dynamic30.
  Dix cartes dark/light : mêmes textes, aria, blocs et rectangles, aucune erreur
  runtime nouvelle, aucun overflow/gap fantôme. PN était déjà inconnu/silencieux ;
  aucune nouvelle validation visuelle requise pour ce seul masquage.
  Search Item Card COMPOSITION COVERED conservée ; aucun CSS/composant modifié.
  Catalogue/hash61169e5d…c1f21, UI, roadmap et travail local hors ownership préservés.
  DOCUMENTATION_DRIFT_PENDING OUI maintenu. Aucun staging/commit/push.
  **NEXT = OS/Pm**, sous mandat humain distinct, **non démarré**.7913 reste hors lot.

## Passe précédente — 18 derniers cas hors Conditions (NEXT supersédé ci-dessus)

- **18 DERNIERS CAS HORS CONDITIONS — décisions appliquées localement, 15 septembre 2026.**
  Gate exact : **Flûte de Sarr Ys = 8627** ; 8927 est Dagues Eudin, inchangé.
  Quatre nouveaux KEEP : **2341,2361,8627,9627**. Treize retraits explicitement
  listés dans la politique d'offre ; six contreparties normales déjà KEEP
  conservées, dont13245. **7913 reste UNRESOLVED et proposé**, faute de paire
  normale démontrée. Aucune correction1175/38 ni modification des armes extrêmes.
  Offre **3773 →3760**,13 retraits sans ajout ; **3745 KEEP +15 UNRESOLVED =3760**,
  **333 exclus source-only**, tous hydratables ; total4093 sans doublon/perte.
  Reste exactement **14 Conditions +7913**. Catalogue21776/hash61169e5d…c1f21,
  453 montures/familiers et31 Outils/Pioches conservés.
  [Décisions, paires et preuves](research/frontend-audit/ITEM_CATALOG_LAST18_DECISION_2026-09-15.md).
  Ciblés32/32 ; suite350/351, seul documentaire stale préexistant
  `tests/ui-runtime-certification.test.ts:71`. Build/typecheck, validate/strict0,
  boundaries PASS ; legacy698/dynamic30 inchangés, aucune baseline modifiée.
  **VISUAL_DELTA = OFFER_ONLY** ; aucun changement de carte, Conditions,
  stats, alias, tooltip ou UI. Search Item Card COMPOSITION COVERED conservé,
  Search global NON COVERED. Vite5175 sert la politique ; Tauri reste actif.
  **NEXT : retour humain Search** : Flûte8627 présente, Bague du hibou9919
  absente, Canne Hassukre13245 présente/13063 absente, Arc de Mulic Bere2361 présent.
  Ne pas démarrer les14 Conditions ni trancher7913. Roadmap/UI/AppData et
  changements préexistants hors ownership préservés ; drift OUI maintenu.
  Aucun staging/commit/push.

## Passe précédente — 18 items sans bénéfice build (NEXT supersédé ci-dessus)

- **18 ITEMS SANS BÉNÉFICE BUILD — exclusions humaines appliquées localement, 15 septembre 2026.**
  Liste explicite `EMPTY_EFFECTS_OFFER_EXCLUDED_IDS` dans la politique d'offre
  existante ; aucune règle générale par absence de stats/dégâts, nom ou type.
  Offre **3791 → 3773**, exactement les18 retraits autorisés, aucun ajout.
  **3741 RESOLVED_KEEP +32 UNRESOLVED =3773** ; **320 exclus source-only**,
  tous encore résolvables/hydratables. Population4093 sans chevauchement ni perte.
  Reste **14 conditions +18 autres** ; aucune autre population reclassée.
  Catalogue21776/hash61169e5d…c1f21 inchangé ;302 exclusions précédentes,
  453 montures/familiers et31 Outils/Pioches conservés sans changement.
  [Décision,18 IDs et preuves](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#empty_effects_offer_decision_2026_09_15).
  Ciblés d'offre26/26 ; suite344/345 : seul test documentaire stale préexistant
  `tests/ui-runtime-certification.test.ts:71`. Build/typecheck, validate/strict0,
  boundaries PASS ; legacy698/dynamic30 inchangés, aucune baseline modifiée.
  **VISUAL_DELTA = OFFER_ONLY** : aucun composant/CSS/layout de carte modifié.
  Vite5175 sert la nouvelle politique ; Tauri actif, sans contrôle du bureau.
  **NEXT : retour humain sur l'absence de « Cape Banale » et « Pandaclier »
  dans Search**, sans ouvrir d'autre population catalogue.
  Search Item Card conserve son jalon COMPOSITION COVERED ; Search global NON COVERED.
  Roadmap/UI/AppData et autres changements locaux préservés ;
  DOCUMENTATION_DRIFT_PENDING OUI maintenu. Aucun staging/commit/push.

## Passe précédente — conditions non-build et16 items (NEXT supersédé ci-dessus)

- **CONDITIONS NON-BUILD + 16 ITEMS TECHNIQUES — décision appliquée localement, 15 septembre 2026.**
  Search compact masque uniquement Qa/Qf/Qo, Pa/Ps, PJ/PK, SG/Sd et BI/Sc/PX.
  **SG/Sd : option 1 explicitement autorisée**, projection compacte seulement.
  Moteur, données, parsing, AND/OR et true/false/null inchangés ; aucune condition
  inconnue déclarée satisfaite. PG/PS validés humainement, Pk et PO conservés.
  Neuf KEEP parmi les16 ; sept retraits exacts :9396,15157,15660,18145,18146,19639,19641.
  Offre **3798 →3791**, zéro ajout ; catalogue21776/hash61169e5d…c1f21 inchangé.
  **3741 RESOLVED_KEEP +50 UNRESOLVED =3791** ;302 exclus source-only,
  tous hydratables ; total4093 sans chevauchement ni perte.
  Les28 nouveaux KEEP sont résolus pour l'offre/compact selon la décision,
  pas par décodage ou évaluation des critères non-build. Parmi les16, PN reste
  ouvert sur2154/2155/2156/8575 malgré leur conservation pour stats/dégâts.
  Reste conditions :5 PN,8 OS,1 Pm ;36 autres unresolved strictement préservés.
  [Politique, listes et preuves](research/frontend-audit/ITEM_CONDITIONS_SAFE_FIX_2026-09-15.md#conditions-non-build-et-tri-des16--décision-du15-septembre-2026).
  Ciblés69/69 ; suite340/341, seul test documentaire stale préexistant
  `tests/ui-runtime-certification.test.ts:71`. Build/typecheck, validate/strict0,
  boundaries PASS ; legacy698/dynamic30 inchangés, aucune baseline modifiée.
  QA isolée36 témoins avant/après, dark/light ×1920/2560/3840 : mêmes textes
  et rectangles,0 fraction/overflow/bloc vide,32 captures byte-identical sur36.
  Aucun nouveau warning/erreur JS ; sept recherches exclues désormais absentes.
  Aucun CSS/DOM de carte modifié ; jalon Search Item Card COMPOSITION COVERED
  conservé, Search global NON COVERED. Aucun contrôle du bureau ni Sync lancé.
  **NEXT : validation humaine du delta d'offre dans Tauri**, avec Fléau,
  Banana Cape, Scalpel de Bworknroll et Enutrofion/Chapeau de la Mariée.
  HUMAN_VISUAL_VALIDATION_REQUIRED OUI pour les résultats Search modifiés.
  Roadmap/UI/AppData et autres changements locaux préservés ; drift OUI maintenu.
  Aucun staging/commit/push ; aucune autre population à traiter dans cette passe.

## Passe précédente — conditions sûres (NEXT supersédé ci-dessus)

- **CONDITIONS SÛRES — correction bornée locale, 15 septembre 2026.**
  PG lit la classe existante, PS le sexe existant (homme0/femme1), sans nouvelle
  source d'état ni confusion avec Ps. True/false/null conservés jusqu'au modèle
  Search ; inconnu n'est ni satisfied ni failed. Dix expressions de quête
  conservées, dont sept auparavant vidées ; aucun état de quête évalué.
  ET/OU, contexte après équipement, Pk et PO Vampyre inchangés.
  **6 items B→A** dans l'audit sémantique :1499,6506,6660,6662,6839,6840.
  Les12237/12238 restent unresolved pour Qf=714 ; aucune résolution automatique
  des autres critères. Lot55 :6 résolus /49 restants.
  **3713 RESOLVED_KEEP +85 UNRESOLVED =3798** ;295 exclus source-only,
  toujours hydratables ;4093 IDs sans doublon/manquant, aucun retrait/ajout.
  Catalogue21776/hash61169e5d…c1f21 et UI b297138a…d1fa inchangés.
  [Audit, preuves et frontière](research/frontend-audit/ITEM_CONDITIONS_SAFE_FIX_2026-09-15.md).
  Ciblés52/52 ; suite335/336 : seul test documentaire stale préexistant
  `tests/ui-runtime-certification.test.ts:71`. Build/typecheck, validate/strict0,
  boundaries PASS ; legacy698/dynamic30 conservés. Aucun CSS/layout/carte modifié.
  QA isolée42 captures par état avant/après et13 scénarios métier runtime :
  aucun overflow/erreur JS,0 fraction dans les168 métriques de cartes après.
  **VISUAL_DELTA = PRESENT** : le Danger existant apparaît pour PG/PS faux ;
  inconnu seul reste sans signal ni section. Pas de nouvelle politique visuelle.
  **NEXT : validation humaine de ces signaux dans Tauri** (Enutrofion, Chapeau
  du Marié, Amourlettes, Scalpel de Bworknroll), sans ouvrir d'autre critère.
  Tauri/Vite5175 laissés disponibles ; aucun contrôle du bureau ni Sync lancé.
  Search Item Card garde son jalon COMPOSITION COVERED ; Search global NON COVERED.
  Roadmap/UI et état local préexistants préservés ; DOCUMENTATION_DRIFT_PENDING OUI.
  Aucun staging/commit/push.

## Passe précédente — types masqués (NEXT supersédé ci-dessus)

- **41 TYPES MASQUÉS — décision humaine appliquée localement, 15 septembre 2026.**
  **31 KEEP / 10 EXCLUDE**, liste exacte issue de l'audit, sans filtre par nom/type.
  Offre **3808 → 3798**, dix retraits et aucun ajout ; les31 conservés, dont
  Balai rudimentaire27645, restent présents. La source conserve les dix exclus.
  Partition recalculée : **3707 RESOLVED_KEEP +91 UNRESOLVED =3798** ;
  **295 RESOLVED_EXCLUDED_SOURCE_ONLY**, tous hydratables, total4093 sans chevauchement.
  Les285 exclusions antérieures et tous les KEEP déjà décidés sont préservés.
  Snapshot21776/hash `61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21` inchangé.
  Outil et Pioche rejoignent les boutons de types existants :27 Outils et4 Pioches,
  sélection OU, combinaisons ET avec niveau/statistiques, reset/clavier préservés.
  Arme magique reste masqué ; aucun CSS, taxonomie, composant de carte ou contrat UI modifié.
  Search Item Card conserve son jalon COMPOSITION COVERED ; Search global NON COVERED.
  [Décision, IDs et preuves](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#hidden_types_offer_decision_2026_09_15).
  Ciblés11/11 ; suite finale329/330 : seul échec documentaire stale déjà présent
  `tests/ui-runtime-certification.test.ts:71`. Un échec de couleur DcAction au
  premier run complet ne se reproduit ni isolément ni au second run ; aucun correctif ajouté.
  Build/typecheck, validate/strict0, boundaries PASS ; legacy698/dynamic30 inchangés.
  QA Edge headless isolée : dark/light ×1920/2560/3840, six configurations,
  aucun débordement du panneau ni erreur JS ; mêmes18 routes optionnelles404.
  **HUMAN_VISUAL_VALIDATION_REQUIRED = OUI** pour l'apparition Outil/Pioche.
  Vite5175 disponible avec le garde-fou anti-Sync existant activé en mémoire
  uniquement par le serveur temporaire. Lancement Tauri refusé par l'environnement ;
  aucune fenêtre bureau pilotée. Témoins : Kamapêche, Mauvaise Pioche,
  Balai rudimentaire présents ; Peluche-boule absente ; boutons Outil/Pioche.
  **NEXT : retour humain sur ces filtres et résultats dans Tauri**, sans démarrer
  les91 autres unresolved. Aucun déchiffrage1175 ni autre décision catalogue.
  Roadmap/UI préservées ; DOCUMENTATION_DRIFT_PENDING OUI préexistant.
  Aucun staging/commit/push.

## Passe précédente — recalage catalogue (NEXT supersédé ci-dessus)

- **RECALAGE CATALOGUE READ-ONLY — 14 septembre 2026.**
  Recalcul par le vrai index courant sur le snapshot SHA-256
  `61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21` :
  **21776 objets source ; 4093 équipements concernés ; offre3808**.
  Partition exacte : **3676 RESOLVED_KEEP**, **132 UNRESOLVED** dans l'offre,
  **285 RESOLVED_EXCLUDED_SOURCE_ONLY**, toujours résolvables depuis la source.
  Zéro doublon/manquant :3676 +132 =3808 ; +285 =4093.
  L'union des décisions est reconstruite par IDs ; les familles ne sont pas
  additionnées naïvement. Les3207 KEEP initiaux restent une baseline acceptée,
  pas une certification de disponibilité live.
  **Validation humaine montures acquise dans Tauri** : certificat générique
  absent, Dragodinde Amande présente, Kouin-Kouin et amélioré présents.
  Le lot722 est résolu ; aucune validation de rendu des autres lots n'est déduite.
  Reste exclusif :41 types masqués,55 conditions/restrictions,4 déclencheurs1175
  hors types masqués,2 références characteristic38 hors arme extrême,
  7 versions dégradées/échange,3 armes extrêmes,18 sans effet exploitable/techniques,
  2 candidats de cohorte MJ. Les9 déclencheurs1175 restent bien présents dans
  cette vue :5 sont déjà comptés parmi les41 types masqués.
  [Inventaire, preuves et priorité proposée](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#catalog_reconciliation_2026_09_14).
  **NEXT proposé, à autoriser : auditer les41 types masqués mais recherchables**,
  puis les conditions et les déclencheurs1175. Aucun nouveau statut produit,
  retrait ou correctif appliqué ; aucun chantier suivant commencé.
  Seuls cet état et l'audit catalogue évoluent. Roadmap/UI/données et changements
  produit antérieurs préservés ; DOCUMENTATION_DRIFT_PENDING OUI préexistant.
  Diagnostic ciblé, `governance:check` et `git diff --check` PASS.
  Aucun staging/commit/push.

## Passe précédente montures — validation humaine désormais acquise

- **MONTURES / CERTIFICATS — décision humaine appliquée localement, 14 septembre 2026.**
  Offre **4077 → 3808**, différence exacte **269 IDs**, aucun ajout :
  les267 certificats de l'inventaire exhaustif +6894/6895 (Chachas MJ).
  **453 conservés** :308 montures actuelles,143 familiers/montiliers normaux,
  6604 Kouin-Kouin et11104 Kouin-Kouin amélioré. La population722 est
  entièrement arbitrée (269 exclus de l'offre +453 gardés), sans règle par nom/type.
  Liste typée `src/domain/equipmentOfferPolicy.ts`, uniquement consommée par
  l'index d'offre ;16 exclusions précédentes conservées, total285.
  Les269 IDs restent dans le catalogue, compatibles et résolvables dans les
  anciens builds/partages. Aucun CSS ni composant Search modifié.
  [Décision, inventaire et preuves](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#mount_offer_decision_2026_09_14).
  Tests ciblés87/87 ; suite324/325 : unique échec documentaire stale connu
  `tests/ui-runtime-certification.test.ts:71`, laissé intact. Build/typecheck,
  validate/strict0, boundaries PASS ; legacy698/dynamic30 inchangés.
  Source21776/hash61169e5d… et UI b297138a… conservés ;12 Pattes,87Pk,
  six Vampyre,95 équipements de classe/616 modificateurs et dix724 gardés.
  **HUMAN_VISUAL_VALIDATION_REQUIRED = NON pour ce lot** : retour humain acquis
  sur « Certificat de Monture » absent, « Dragodinde Amande » présente,
  « Kouin-Kouin » et « Kouin-Kouin amélioré » présents.
  À la fin de l'implémentation, Tauri laissé ouvert, aucun contrôle du bureau.
  Vite5175 servait le nouveau code
  avec le garde-fou `isSmokeMode` existant activé en mémoire par un serveur
  temporaire isolé, pour empêcher Sync au rechargement. Aucun changement
  de configuration/source produit ; un redémarrage Vite normal retire ce garde-fou.
  La fenêtre n'a pas été pilotée par l'agent pour sélectionner une recherche.
  L'attente de retour humain est close ; le NEXT est celui du recalage ci-dessus.
  Search Item Card garde son jalon COMPOSITION COVERED ; Search global NON COVERED.
  Roadmap hors ownership préservée ; DOCUMENTATION_DRIFT_PENDING OUI préexistant.
  Aucun staging/commit/push.

## Passe précédente Vampyre — contexte conservé

Le NEXT PO ci-dessous décrit sa fin de passe ; il est supersédé par la reprise
montures/certificats ci-dessus, sans réouverture des autres populations.

- **VAMPYRE / PO — correction bornée appliquée, 14 septembre 2026.**
  Décision humaine : garder les six équipements10054,10055,10056,10058,10061,
  10102 et leurs critères `PO!10119`. PO signifie possession d'objet dans
  l'inventaire réel, pas Portée. Sans inventaire fiable, moteur existant :
  **reconnu / non évaluable (`valid:null`)**, aucun succès/échec fabriqué.
  Search compact : aucun signal PO, ni ligne ou séparateur fantôme ; critères
  source et modèle complet conservés. Les six sortent du DATA_ISSUE actif de
  mauvais mapping, sans prétendre que leur condition est satisfaite.
  [Décision et preuves](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#vampyre_po_unsupported_2026_09_14).
  Offre4077 identique ;16 exclusions,12 Pattes,87Pk,95 équipements de classe/
  616 modificateurs, dix724 conservés, aliases et tooltips inchangés.
  QA72 rendus avant/après globale/slot ×dark/light ×1920/2560/3840 :
  **VISUAL_DELTA = NONE**, rectangles/textes/sections identiques, zéro fraction
  nouvelle/overflow/erreur JS. Pas de nouvelle validation optique requise pour PO.
  Ciblés93/93 ; suite318/319, seul test documentaire stale connu
  `tests/ui-runtime-certification.test.ts:71`. Build/typecheck, validate/strict0
  et boundaries PASS ; legacy698/dynamic30 inchangés. Aucune baseline modifiée.
  HEAD48deae85f88442879cb5e00019ac9eaf662e5128 ; UI
  b297138a073cc1f00c1fdf026fdffdcfc375d1fa inchangée. Snapshot21776/hash61169e5d…
  préservé ; données utilisateur contrôlées inchangées. Les quatre fichiers
  de suivi catalogue réécrits après HMR sont documentés séparément dans l'audit,
  sans Sync manuel ni intervention sur AppData. Vite5175 rétabli lors du
  diagnostic précédent ; QA isolée, aucun contrôle du bureau.
  Search Item Card garde sa certification antérieure ; Search global NON COVERED.
  **NEXT : attendre un mandat humain distinct, ne traiter ni POX ni inventaire
  ni autre famille catalogue.** Les réserves visuelles Pk/724 précédentes
  restent historiques et non levées sans retour humain explicite.
  Roadmap hors ownership préservée ; DOCUMENTATION_DRIFT_PENDING OUI préexistant.
  Aucun staging/commit/push ; aucun autre chantier commencé.

## Passe précédente724 — contexte conservé

Son NEXT et son état runtime ci-dessous décrivent la fin de la passe724,
avant le diagnostic puis la correction PO ; aucune validation humaine724
n'est déduite du mandat PO.

- **EFFET 724 — décision humaine appliquée localement, 14 septembre 2026.**
  Offre **4088 → 4077**, différence exacte : **10158–10167 et 13424**.
  Le mécanisme d'exclusion existant porte désormais16 IDs (cinq historiques
  + onze autorisés) ; aucune suppression du catalogue ni des builds sauvegardés.
  Les dix équipements utiles portant724 et les douze Pattes restent proposés.
  La carte Search omet uniquement `effect-724` dans sa liste visible ; les
  données source/normalisées, le helper détaillé et les autres effets restent
  intacts. Aucun changement de CSS, S1, Conditions, Weapon Info ou tooltip.
  [Décision, IDs et preuves](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#effect724_offer_decision_2026_09_14).
  QA : dix cartes dans120 configurations globale/slot ×dark/light ×1920/2560/3840,
  zéro fraction structurelle/overflow/section vide ; statistiques conservées.
  Ciblés69/69 ; suite315/316, seul échec documentaire préexistant à
  `tests/ui-runtime-certification.test.ts:71` (ancien statut Search attendu).
  Build/typecheck, validate/strict0 et boundaries PASS ; legacy698/dynamic30
  inchangés. Aucune baseline/fingerprint/allowlist modifiée.
  **NEXT : validation humaine du delta724 Search compact uniquement** :
  Amulette Ementaire Deluxe11792 (15 lignes de stats) et Chercheur d'Ogrines10657
  (deux lignes). **HUMAN_VISUAL_VALIDATION_REQUIRED = OUI** ; ne pas étendre
  automatiquement la certification antérieure au nouveau delta visible.
  Search Item Card conserve son jalon antérieur ; Search global NON COVERED.
  Pour éviter le montage Tauri susceptible de relancer Sync, Vite5175 a été
  suspendu avant les modifications ; QA isolée dans le navigateur isolé, sans bureau réel.
  Tauri reste ouvert sur l'ancien état chargé, pas un témoin du nouveau rendu.
  Le catalogue (huit fichiers contrôlés, contenu/mtime), UI et roadmap sont
  préservés dans cette passe. DOCUMENTATION_DRIFT_PENDING = OUI préexistant.
  Aucun staging/commit/push ; aucun autre chantier catalogue commencé.

## Passe précédente `Pk` — contexte conservé

Le NEXT `Pk` et l'interdiction de commencer724 ci-dessous sont historiques,
supersédés par le mandat724 reçu ensuite. Sa réserve visuelle reste enregistrée,
sans inventer un retour humain sur le signal `Pk`.

- **TROPHÉES `Pk<3` — KEEP acquis, condition implémentée localement, 14 septembre 2026.**
  Les87 IDs sont inchangés sur le snapshot21776
  `61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.
  **PK_SEMANTIC_MAPPING_COMPLETE = OUI** : somme, pour chaque panoplie,
  de `max(nombre de pièces équipées - 1, 0)` ; comparaison source strictement
  `<3`, sans décalage. Trois pièces d'une panoplie donnent2 et passent ;
  trois + deux pièces de deux panoplies donnent3 et échouent.
  Moteur Conditions existant, contexte après équipement/remplacement et
  sémantique OU/inconnu conservés. Libellé « Bonus de panoplie » ; uniquement
  le warning Danger SC2.5 existant en cas d'échec, aucune nouvelle icône/CSS.
  Cette famille sort des DATA_ISSUE actifs ; les comptes historiques restent
  historiques. Aucun autre sujet catalogue traité. Offre4088, cinq retraits,
  douze Pattes,95 équipements de classe/616 modificateurs inchangés.
  [Sémantique, contre-épreuves et QA](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#pk_trophies_conditions_2026_09_14).
  QA ciblée91/91 ; suite **311/312**, seul échec : assertion documentaire
  préexistante `tests/ui-runtime-certification.test.ts:71` qui attend encore
  l'ancienne ligne Search entièrement NON COVERED. Test et statut antérieur
  préservés, non corrigés dans ce mandat. Build/typecheck, validate/strict,
  boundaries et governance PASS ; strict0/legacy698/dynamic30 inchangés.
  **Réserve d'intégrité AppData :** catalogue source inchangé, mais écritures
  de suivi Sync constatées à17:54 UTC (failed-images/manifest ; deux index
  d'icônes réécrits à contenu identique). Le chemin automatique de démarrage
  Tauri peut être réactivé par HMR ; origine probable, non certifiée par PID.
  Aucun Sync explicitement lancé par les outils ; aucune restauration tentée.
  Ne pas présenter AppData entier comme byte-identical : détails dans l'audit.
  **NEXT : validation humaine du signal `Pk` dans Tauri uniquement.**
  **HUMAN_VISUAL_VALIDATION_REQUIRED = OUI** pour ce nouveau cas de condition ;
  la certification antérieure Search Item Card ci-dessous reste acquise,
  Search global reste NON COVERED. Pas de staging/commit/push.
  Roadmap hors ownership préservée ; **DOCUMENTATION_DRIFT_PENDING = OUI**
  préexistant. Ne pas démarrer724, Vampyre ou un autre chantier catalogue.

## Dernière certification Search — contexte conservé

La clôture suivante reste acquise ; son NEXT daté est désormais remplacé par
la validation du delta724 de la reprise immédiate ci-dessus.

- **SEARCH ITEM CARD — COMPOSITION COVERED, décision humaine du 14 septembre 2026.**
  Jalon documentaire local, sans nouveau commit : HEAD BuildPlanner
  `48deae85f88442879cb5e00019ac9eaf662e5128`, UI installée
  `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`.
  Audit final : **A=11 / B=10 / C=0 / D=0**,
  `SEARCH_ITEM_CARD_COMPLIANCE = PASS_WITH_LOCAL_JUSTIFICATIONS`.
  Périmètre : SearchRichItemCard et descendants participants dans Search
  globale et par slot, S1, Weapon Info, dégâts/effets d'arme, Conditions,
  ItemSpecialEffect, rendu actuel724, modificateurs de sorts, séparateurs,
  interactions/accessibilité et tooltips simples Search concernés.
  Validation humaine acquise pour les616 modificateurs et les tooltips
  migrées (centrage, bords, dark/light dans Tauri). Dernier C résolu :
  `BORDERED_TOOLTIP_FRACTIONS = 0`, x/y/width/height entiers sur les12
  combinaisons globale/slot ×1920/2560/3840 ×dark/light.
  Les10 B restent **LOCAL JUSTIFIÉ**, dont la typo compacte SC1 ; aucune
  promotion de ces choix en fondations ou en composition commune UI.
  **Search global = NON COVERED** : cette certification ne couvre pas les
  autres sous-zones, filtres, consumers dérivés/menus/conflits/remplacements,
  tooltips riches, collision PA/Wabbit, contraste clair différé ou données724.
  [Statut de composition](FRONTEND_IMPLEMENTATION_STATUS.md#compositions-certifiées-dans-lapplication)
  et [audit final / décision](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md#search-item-card--composition-covered-14-septembre-2026).
  QA précédente : ciblés55/55, suite308/308, build/typecheck et validateurs PASS,
  strict0/legacy698/dynamic30 inchangés. Passe actuelle documentaire seulement :
  gouvernance/diff ; aucun changement produit, staging, commit ou push.
  **HUMAN_VISUAL_VALIDATION_REQUIRED = NON pour ce périmètre certifié.**
  **NEXT : attendre un mandat humain distinct pour le prochain sujet.**
  Aucun chantier catalogue ni traitement des dettes différées démarré.
  Roadmap hors ownership préservée ; **DOCUMENTATION_DRIFT_PENDING = OUI**
  préexistant, non résolu par cette clôture bornée.

## Étapes antérieures — preuves conservées

Les statuts de carte et attentes de validation/NEXT ci-dessous décrivent leur
passe datée ; pour la Search Item Card et ses tooltips participants, ils sont
supersédés par la décision de clôture ci-dessus. Search global reste NON COVERED.

- **TOOLTIPS SIMPLES — MIGRATION BORNÉE, 14 septembre 2026.** UI repinnée par
  installation Git normale sur `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`.
  30 sites sources éligibles consomment la géométrie publique ; branche riche
  et consumers différés préservés. 225 mesures simples, fractions x/y/w/h0,
  aucun nouveau wrap/crop ; suite308/308, build et validateurs PASS,
  strict0/legacy698/dynamic30. Aucun statut COVERED changé ; Search NON COVERED.
  [Portée, lifecycle et limites](research/frontend-audit/SIMPLE_TOOLTIP_GEOMETRY_MIGRATION_2026-09-14.md).
  **NEXT : validation humaine des tooltips simples migrées uniquement.**
  HUMAN_VISUAL_VALIDATION_REQUIRED OUI ; pas de staging/commit/push.
  Roadmap et UI préservées ; DOCUMENTATION_DRIFT_PENDING OUI préexistant.
  Aucun autre sujet ouvert par cette migration.

- **ÉQUIPEMENTS DE CLASSE — PRÉSENTATION VALIDÉE HUMAINEMENT, 14 septembre 2026.**
  Décision humaine explicite : sémantique descriptive des 616 modificateurs,
  projection UI actuelle et présentation dans les cartes des 95 équipements
  validées ; densité et hiérarchie jugées satisfaisantes. Format acquis :
  icône du sort → icône d'effet → valeur éventuelle → libellé éventuel.
  Nom complet conservé au tooltip/accessibilité ; booléens sans piste vide,
  valeurs alignées entre lignes numériques seulement.
  Présentation seule : Portée maximale/minimale/modifiable, Dommages, Dégâts
  de base, `% Critique`, Sans lancer en ligne/ligne de vue/case occupée.
  Lancer par tour/cible conservés ; relance selon magnitude absolue :
  `-1 Tour de relance` (60 lignes), `-2 Tours de relance` (2 lignes).
  `%` appartient au libellé, jamais à la valeur ; aucun `+` visible.
  Source métier/aria/tooltip, icônes, Row/Rows/List, CSS et autres sections
  inchangés. QA 95 cartes / 616 lignes × 3 résolutions × dark/light :
  **616 simples / 0 double / 0 triple / 0 >3**, avant comme après ; mêmes
  hauteurs et capacités par carte, **0/98568 fractions structurelles**.
  Marge minimale réelle à 1920 : 20,296875 px ; aucun raccourcissement imposé.
  Ciblés 68/68, suite 306/306, build/typecheck/validate/strict0/boundaries/
  governance PASS ; legacy698/dynamic30 inchangés. Tauri/Vite5175 avaient été
  laissés actifs à l'issue de la passe technique.
  Preuves techniques antérieures en navigateur isolé ; la validation visuelle
  humaine est désormais acquise explicitement, pas déduite de ces mesures.
  Témoins minimaux : Ytale8645, Luthe8656, Huée8659, Cible8660 couvrent 12/12 ;
  Hans8657 permet en complément de voir le pluriel `-2`.
  [Formes, marges et preuves](research/frontend-audit/CLASS_ITEM_SPELL_MODIFIERS_2026-09-13.md#libellés-explicites--14-septembre-2026).
  **PRÉSENTATION VALIDÉE ; clôture documentaire bornée effectuée.**
  **HUMAN_VISUAL_VALIDATION_REQUIRED = NON pour cette présentation validée.**
  Aucun statut STABLE/COVERED promu ; aucune validation de l'application des
  modificateurs au moteur de sorts/combat. FRONTEND_IMPLEMENTATION_STATUS
  inchangé : aucun statut canonique d'occurrence/composition n'évolue.
  **NEXT : attendre le choix humain d'un nouveau sujet sous mandat distinct.**
  Aucun sujet catalogue démarré : trophées `Pk<3`, effet724, Vampyre, les668
  objets restants et bug Search PA restent hors de cette clôture.
  Search NON COVERED ; `PA / Panoplie du Blanc Pa Wabbit` et contraste des
  icônes claires DOCUMENTED + DEFERRED. UI/AppData/roadmap et tout autre
  changement préexistant préservés ; DOCUMENTATION_DRIFT_PENDING OUI.

- **ÉQUIPEMENTS DE CLASSE — WORDING COMPACT, 14 septembre 2026.**
  **État historique : wording et NEXT supersédés par les libellés explicites
  validés ci-dessus ; les mesures suivantes décrivent la baseline précédente.
  Les attentes visuelles des prototypes de modificateurs ci-dessous restent
  historiques, désormais levées pour la seule présentation actuelle.**
  Structure sort → effet → valeur optionnelle conservée, jugée meilleure par
  l'humain. Présentation seule : Ligne de vue, Lancer en ligne, Lancer par tour,
  Lancer par cible et Relance ; positifs sans `+`, critiques sans `%`, négatifs
  inchangés. Source métier, aria, tooltip, icônes, CSS et DOM byte-identical.
  QA95 cartes/616 lignes ×1920/2560/3840 ×dark/light : **616 simples /0 double**
  avant comme après, aucune hauteur de bloc modifiée, **0/96504 fractions**.
  Pistes numériques naturellement réduites dans94/95 cartes ; aucun réglage
  de capacité globale. Ciblés67/67, suite305/305, build/typecheck/validate/
  strict0/boundaries/governance PASS ; legacy698/dynamic30 inchangés.
  Témoins minimaux exacts : Ytale8645, Luthe8656, Huée8659, Cible8660 couvrent12/12.
  [Formes, mesures et preuves](research/frontend-audit/CLASS_ITEM_SPELL_MODIFIERS_2026-09-13.md#ajustement-des-libellés-et-valeurs--14-septembre-2026).
  **EXPERIMENTAL / NON CLÔTURÉ ; HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.**
  **NEXT : uniquement verdict humain sur les nouveaux mots, absence de `+`/`%`,
  Relance, densité et ordre visuel.** Search NON COVERED. Collision
  `PA / Panoplie du Blanc Pa Wabbit` et contraste clair DOCUMENTED + DEFERRED.
  UI/AppData/roadmap et autres changements préexistants préservés ; drift OUI.

- **ÉQUIPEMENTS DE CLASSE — PROTOTYPE SORT → EFFET, 14 septembre 2026.**
  **État précédent : structure conservée ; wording et NEXT supersédés par
  la finition ci-dessus. Les mesures suivantes décrivent son état antérieur.**
  Nouvelle décision humaine : deux pistes d'icônes communes, puis valeur/texte
  pour les seules lignes numériques ; booléens sans cellule ni réserve valeur.
  `:` et parenthèses retirés du rendu, source accessible intégrale conservée.
  403 lignes numériques /213 booléennes,616 mappings/assets et tooltip existant.
  Capacités numériques mesurées par carte ; icônes18/24/36 et gaps4/5/8 conservés.
  QA95cartes ×3résolutions ×2thèmes : **616 simples /0 double /0 triple**
  contre581/35/0, zéro overflow/crop/ellipsis, **0/93528 fractions structurelles**.
  Ciblés67/67, suite305/305, build/typecheck/validate/strict0/boundaries PASS ;
  legacy698/dynamic30 inchangés. Resize/remontage/tooltip/clic équipement PASS
  en navigateur isolé ; Tauri/Vite5175 conservés, aucun contrôle du bureau.
  [Preuves et hauteurs](research/frontend-audit/CLASS_ITEM_SPELL_MODIFIERS_2026-09-13.md#grammaire-sort--effet--valeur-optionnelle--14-septembre-2026).
  **EXPERIMENTAL / NON CLÔTURÉ ; HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.**
  **NEXT : verdict humain dans Tauri sur le nouvel ordre, les valeurs alignées,
  les booléens libérés, la compacité et la reconnaissance des deux icônes.**
  Search NON COVERED ; contraste clair et collision `PA / Panoplie du Blanc
  Pa Wabbit` toujours DOCUMENTED + DEFERRED. Aucun chantier suivant.
  UI, AppData, roadmap et travail antérieur hors delta préservés ; drift OUI.

- **ÉQUIPEMENTS DE CLASSE — PROTOTYPE ICÔNE DU SORT, 13 septembre 2026.**
  Le nom visible est remplacé par son asset local de sort, dans la quatrième
  piste existante ; valeur/`:`/booléens/qualificatifs conservés. Gate616/616,
  zéro manque/ambiguïté, PNG96×96 embarqués comme dans SpellSimulator.
  Dense18/24/36, nom complet accessible et tooltip DcTooltip existant ; clic
  sur icône Search conserve l'équipement, sans nouveau Tab stop.
  QA95cartes/616lignes ×3résolutions ×2thèmes :581simples/35doubles partout,
  zéro overflow, **0/106272 fractions structurelles**. ZERO_WRAP_1920=NON.
  Ciblés67/67, suite305/305, build/typecheck/validate/strict0/boundaries PASS ;
  legacy698/dynamic30 inchangés. Tauri/HMR5175 conservés, QA navigateur isolé.
  [Preuves du prototype](research/frontend-audit/CLASS_ITEM_SPELL_MODIFIERS_2026-09-13.md#icône-du-sort-à-la-place-du-nom--13-septembre-2026).
  **EXPERIMENTAL / NON CLÔTURÉ ; HUMAN_VISUAL_VALIDATION_REQUIRED = OUI.**
  **État historique, supersédé par le prototype sort → effet ci-dessus ;
  aucune validation finale déduite de ces anciennes mesures.** Search NON COVERED.
  Alias panoplies/classes inchangés ; **SEARCH_FILTER_TOKEN_COLLISION =
  PA / Panoplie du Blanc Pa Wabbit** reste DOCUMENTED + DEFERRED.
  Aucun autre chantier ; roadmap/UI/AppData préservés, drift OUI maintenu.

- **SEARCH — ALIAS PANOPLIES / CLASSES, 13 septembre 2026.**
  Index enrichi, sans changement de rendu : nom item prioritaire, puis nom
  panoplie, puis alias classe. Gate19/19sets,95items/616références de sorts ;
  table curatée explicable, normalisation/jointure à la création de l'index.
  Offre4088 et cinq retraits/12Pattes conservés ;8176requêtes nom/compact sans
  régression de priorité,521sets/1825membres trouvés au niveau domaine.
  QA navigateur isolé :19classes/95items, trois panoplies, slot et pagination.
  **Limite UI préexistante non corrigée :** le parseur de tags consomme `PA`
  dans « Panoplie du Blanc Pa Wabbit » :0/3 dans la barre contre3/3 au domaine.
  Les filtres restent hors mandat ; aucun contournement ou nouveau comportement.
  [Contrat, mapping19 et limites](research/frontend-audit/EQUIPMENT_SEARCH_ALIASES_2026-09-13.md).
  **NEXT de cette passe supersédé par le prototype icône ci-dessus ; retour
  humain sur le comportement Search toujours attendu, sans nouvelle correction.**
  **HUMAN_SEARCH_VALIDATION_REQUIRED = OUI** ; Search NON COVERED.
  À l'issue de cette passe alias, le chantier visuel était **EN PAUSE, NON CLÔTURÉ** ;
  il reprend uniquement dans le prototype décrit plus haut. UI/roadmap protégés ; drift OUI maintenu.
  Aucun autre chantier, staging/commit/push ni contrôle du bureau.

- **ÉQUIPEMENTS DE CLASSE — ALIGNEMENT PAR CARTE, 13 septembre 2026.**
  Quatre pistes réelles icône/valeur/`:`/libellé ; valeur alignée à droite,
  cellule vide conservée pour les booléens, wraps indentés dans le libellé.
  Colonnes valeur/ponctuation mesurées par carte avec la fonte réelle puis ceil ;
  textes, cinq assets et projection616 inchangés. Grille partagée Search/fiches.
  QA95cartes/616lignes ×3résolutions ×2thèmes : axes communs exacts, zéro
  overflow, **0/94008 fractions structurelles**. Lignes1/2/3 :308/299/9 à1920,
  316/292/8 à2560,320/289/7 à3840. **Wrap accepté ; ZERO_WRAP n'est plus un DONE.**
  Modificateurs12/12, suite274/274, build/typecheck/validate/strict0/boundaries PASS.
  Legacy697→698/dynamic29→30 : seul binding local des pistes mesurées,
  sans recette matérielle ni changement de baseline/fingerprint/allowlist.
  [Preuves et limites](research/frontend-audit/CLASS_ITEM_SPELL_MODIFIERS_2026-09-13.md#alignement-par-carte--13-septembre-2026).
  **NEXT historique remplacé par le prototype icône du sort ci-dessus :
  alignement/indentation conservés, nouveau retour visuel attendu ; non clôturé.**
  **HUMAN_VISUAL_VALIDATION_REQUIRED = OUI** ; Search NON COVERED, aucune
  clôture optique automatique. Contraste des icônes claires connu/différé,
  non bloquant, inchangé. Tauri/Vite5175 conservés sans contrôle du bureau.
  UI/roadmap préservés ; DOCUMENTATION_DRIFT_PENDING OUI. Aucun autre chantier/Git.

- **ÉQUIPEMENTS DE CLASSE — PROTOTYPE COMPACT ANTÉRIEUR, 13 septembre 2026.**
  Grammaire humaine des12types appliquée aux616lignes, avec les cinq assets
  existants PO/Dommages/Durée/Critique/Sort. Projection métier complète conservée ;
  rendu partagé Search/fiches, aucune conversion S1 ni application au combat.
  QA isolée dark/light : à1920,297/319 lignes simples/doubles →414/202,
  soit117wraps supprimés (36,68%), aucun nouveau. À2560 :417/199 ;3840 :420/196.
  **ZERO_WRAP = NON aux trois résolutions** ; aucun ajustement automatique des
  textes après mesure. Zéro overflow,0/49656fractions structurelles.
  Modificateurs9/9, suite271/271, build/typecheck/validate/strict0/boundaries/
  governance/diff PASS ; legacy697/dynamic29 inchangés.
  [Résultats et limites](research/frontend-audit/CLASS_ITEM_SPELL_MODIFIERS_2026-09-13.md#prototype-compact--13-septembre-2026-validation-humaine-requise).
  **NEXT historique remplacé par l'alignement par carte ci-dessus.**
  **HUMAN_VISUAL_VALIDATION_REQUIRED = OUI**, Search NON COVERED ; ni autre file
  catalogue ni opération Git. UI/roadmap préservés, DOCUMENTATION_DRIFT_PENDING OUI.

- **ÉQUIPEMENTS DE CLASSE — résolution et projection locales, 13 septembre 2026.**
  Gate sémantique complet :95 équipements/19panoplies/616lignes,12effectIds
  réellement présents ;616sorts nommés, zéro collision/inconnu. Jointure
  `effectId + from/diceNum` vers `possible_effects.value`, sans mutation source.
  Descriptions dédiées dans Search et les fiches d'équipement ; aucune conversion
  S1 ni application au combat. SC2.5/Conditions/724/ItemSpecialEffect et UI conservés.
  Ciblés43/43, suite269/269, build/typecheck/strict0/boundaries/governance PASS ;
  legacy697/dynamic29 inchangés. QA isolée570cartes/3696lignes aux trois
  résolutions dark/light : zéro overflow et0/20088fractions nouvelles.
  [Preuves et contrat](research/frontend-audit/CLASS_ITEM_SPELL_MODIFIERS_2026-09-13.md).
  **NEXT historique remplacé par le prototype compact ci-dessus ;
  ne démarrer aucune autre file catalogue ni opération Git.**
  Search NON COVERED ; cinq retraits précédents et12Pattes préservés.
  Roadmap byte-identical ; **DOCUMENTATION_DRIFT_PENDING OUI** reste préexistant.

- **OFFRE CATALOGUE — décision humaine bornée appliquée localement, 13 septembre 2026.**
  Depuis le checkpoint `48deae85f88442879cb5e00019ac9eaf662e5128`, l'index
  d'équipements retire uniquement **20210,20213,21186,29134,20833** de la nouvelle
  offre Search/sélection : **4093 → 4088**, aucun autre retrait ni ajout.
  Versions conservées : Crocobur20353, Vulbis6980, Sylvestre29136, Cacao20987.
  Les11 Patte d'Ecaflip et **8966 Patte d'Ecaflip Parfaite** restent proposées.
  Catalogue source intact ; slots, hydratation de bibliothèque et import BP1
  conservent les anciens IDs. Overrides, App.vue, UI et SC2.5 inchangés.
  Tests ciblés32/32, suite262/262 et build/typecheck PASS ; preuves dans
  [la décision d'offre](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#offer_decision_2026_09_13).
  **NEXT historique de cette passe : remplacé par le mandat équipements de classe
  ci-dessus ; aucune nouvelle exclusion ni opération Git autorisée.** Les autres files restent différées.
  Search **NON COVERED** ; roadmap utilisateur byte-identical ;
  **DOCUMENTATION_DRIFT_PENDING OUI**, ownership préexistante inchangée.
  Aucun staging/commit/push pour cette implémentation.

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
  **NEXT historique au checkpoint : classer d'abord les items à GARDER ;
  aucune exclusion n'était alors appliquée. Supersédé par la décision bornée ci-dessus.**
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

- **Search Item Card COMPOSITION COVERED**, décision du14 septembre2026,
  A11/B10/C0/D0 et B locaux justifiés. **Search global NON COVERED** : ses
  filtres, autres sous-zones et consumers dérivés ne sont pas certifiés par
  analogie. La section AC du10 septembre et ses dimensions pré-Geometry sont
  historiques, pas l'état courant de la carte.
  [Statut courant et limites](FRONTEND_IMPLEMENTATION_STATUS.md).
  PA/Wabbit, contraste de certaines icônes en clair, tooltips riches, menus/
  conflits/remplacements et normalisation commune du focus inline restent
  différés ; aucune nouvelle correction ni promotion dans cette clôture.
  Les alertes assets locales restent hors chantier ; aucune réparation/Sync.
- Bonus Pano : D1–D5 et C1–C3 restent fermés ; **COMPOSITION COVERED conservée**.
  Hosts bas1051, inset14, mini40/image32/carte202 et LPT conservés.
  UIa15419b possède l'absence de Tab stop et de ring edge-fade ; les cartes
  gardent leur focus propre, reveal et les deux scrolls indépendants.
  Conditions conserve sa recertification COVERED et l'exception clavier passive
  connue. Aucune baseline, fingerprint ni allowlist adaptée pour ce checkpoint.
  Zéro consommation runtime de l'ancienne API Edge Blur expérimentale.
- L'audit d'offre catalogue est clos sur4093/4093. Sync, asset integrity,
  orchestration catalogue/import et Launcher restent **DEFERRED** ; cette
  clôture ne valide ni ne lance ces infrastructures.
- Le garde-fou DEV Bonus Pano est conditionnel et désactivé par défaut ; il
  suspend Sync et l’updater pendant un comparatif sans modifier la résolution
  Git canonique du package UI.
- Les minima natifs de fenêtre restent différés et exigent leur propre audit;
  leur déclenchement ne découle pas automatiquement de la clôture D5.

## Documentation en attente

**DOCUMENTATION_DRIFT_PENDING = OUI**

- **Fichier :** [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md).
- **État local non checkpointé :** ordre court terme post-catalogue recalé le
  16 septembre 2026, sans écraser les modifications humaines. Le bloc Sync du
  30 août reste intégralement conservé et explicitement historique : Bonus
  Pano n'y est plus à lire comme le NEXT courant, porté par ce fichier.
- **Attente :** le checkpoint catalogue `1296f077…` n'inclut pas la roadmap
  locale. Son recalage documentaire ne vaut pas autorisation de staging,
  commit ou push ; DOCUMENTATION_DRIFT_PENDING reste OUI jusque-là.
- **Propriétaire / prochaine action :** chef de projet pour valider le diff
  documentaire local et autoriser un éventuel checkpoint ultérieur ; Codex
  main pour l'intégration alors autorisée, sans rouvrir Sync runtime.

## Lire pour ce chantier

1. [AGENTS.md](AGENTS.md), puis `npm run agent:startup`.
2. Ce fichier et [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md).
3. Les documents UI communs dans l'ordre imposé par `AGENTS.md`.
4. [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
5. [Clôture catalogue et décisions d'offre](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#catalog_technical_closure_2026_09_16), puis [Conditions](research/frontend-audit/ITEM_CONDITIONS_SAFE_FIX_2026-09-15.md).
6. [SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md](research/frontend-audit/SEARCH_RICH_ITEM_CARD_CONTRACT_AUDIT_2026-09-07.md), puis le code et les tests qu'il cite. Les preuves Bonus Pano et Conditions restent dans les sources référencées par le statut frontend.

## Frontières à ne pas franchir

- Le package commun est consommé via `@dofus-companion/ui` ; `package.json` et
  `package-lock.json` sont l'autorité de sa version et de son SHA.
- Sync, QuestPlanner, le renderer et le Launcher sont hors périmètre de Bonus
  Pano et de la reprise frontend courante.
- Une valeur historique, une baseline ou un précédent rendu n'est pas une
  autorisation de créer un token, une variante ou une promotion COVERED.

Quand ce point de reprise change, mettre à jour ce fichier dans la même passe
que le statut spécialisé, les validations et le commit correspondant.
