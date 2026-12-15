# BuildPlanner — Product Roadmap

> **Statut :** roadmap produit maîtresse. Dernière mise à jour : **26 septembre 2026**.
>
> Elle synthétise l’ordre produit et renvoie vers les sources spécialisées. Elle ne crée ni statut ni engagement absent de ces sources.

## Décision humaine de chantier — 4 décembre 2026

Le mandat explicite de la session DofusCompanion autorise la fondation du
launcher et la migration progressive de ses consommateurs depuis leurs versions
GitHub. Cette tâche précède le nouvel ordre historique de la section 2 pour le
seul périmètre Sync/base commune. Elle ne change ni les priorités frontend de
BuildPlanner, ni sa roadmap produit au-delà du retrait de son writer Sync, et ne
vaut pas autorisation de commit, push ou release. Voir le point de reprise
courant dans [PROJECT_STATE.md](PROJECT_STATE.md).

## 1. Rôle du document

Cette roadmap porte l'ordre produit global, les phases et les priorités. Le point de reprise et le **NEXT actif** appartiennent à [PROJECT_STATE.md](PROJECT_STATE.md). Les détails fonctionnels, techniques et visuels restent dans leurs sources spécialisées. Elle ne remplace pas le design system, le frontend playbook, IMPLEMENTATION_STATUS.md, les rulebooks/checklists ou les briefings détaillés.

## 2. Priorité globale

1. **Phase 1 — frontend, incomplète :** mener les refontes UX/produit bornées ci-dessous, puis terminer la conformité frontend de BuildPlanner selon le [frontend playbook](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/DOFUS_APP_FRONTEND_PLAYBOOK.md), le design system et son registre communs, puis son statut d'occurrences [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md). Le [status UI](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/IMPLEMENTATION_STATUS.md) décrit uniquement le package commun.
2. **Phase 2 — finition fonctionnelle :** une fois le frontend déclaré conforme selon sa définition de DONE, terminer les travaux combat, sorts, dégâts et zones encore ouverts.
3. **Phase 3 — renderer personnage :** ordre initial après les phases 1 et 2, rouvert le 9 décembre 2026 à la demande explicite de l’utilisateur. Le renderer est le chantier actif jusqu’à validation de son socle Windows et des contrôles d’apparence.

La reprise explicite de la Phase 3 suspend temporairement l’ordre initial ; elle ne clôture ni la conformité frontend ni la finition fonctionnelle.

**Lecture historique du bloc Sync ci-dessous :** le « prochain chantier Bonus
Pano » décrit la reprise décidée le 30 août, pas le NEXT actuel. Ce bloc humain
est conservé intégralement ; le report de Sync et l'ordre écosystème restent
acquis. La reprise courante est dans [PROJECT_STATE.md](PROJECT_STATE.md) et
l'ordre court terme post-catalogue figure en section 5.

### Reprise après clôture provisoire Sync — décision humaine du 30 août 2026

Le prochain chantier BuildPlanner est **Bonus Pano**. **La validation complète
de Sync n'est plus un prérequis à ce chantier ni à la poursuite de BuildPlanner.**

DofusCompanionSync v0.2.0 a réussi sa première migration réelle via
CraftPlanner : moteur `0.1.0` → `0.2.0`, catalogue schéma `0` → `2`, sans perte
d'ID ni mutation hors ownership Sync observée. La validation multi-app reste
**NON acquise et volontairement différée**. Un défaut connu de conservation de
`catalog/failed-images.json` maintient `needsSync:true` pour un 404 déjà absent
(Égide de Sagesse, ID 34559) ; il ne correspond pas à une suppression d'image
ni à une corruption du catalogue. Les preuves et la dette sont consignées dans
le [README de DofusCompanionSync](https://github.com/jdtaccounts-create/DofusCompanionSync/blob/main/README.md#statut-de-validation-et-dette-connue--30-août-2026).

Le moteur embarqué par application est une **INFRASTRUCTURE TRANSITOIRE**.
L'ordre écosystème décidé est : finaliser BuildPlanner selon les phases
ci-dessus, refondre ensuite les autres apps à partir de sa
fondation/architecture éprouvée, puis construire le Launcher et revoir alors
l'orchestration Sync/base commune. Ce report ne vaut ni validation technique
supplémentaire ni autorisation de relancer CraftPlanner, une deuxième app ou
QuestPlanner, de corriger Sync ou de restaurer le catalogue. La reprise de ce
chantier nécessitera une décision distincte ; elle ne doit pas rebloquer Bonus
Pano.

## 3. État fonctionnel confirmé

- **Catalogue — clôturé au checkpoint poussé `1296f0773613240bc80b93522d4117fc4ed494fb` :** 4093/4093 équipements audités résolus, 3759 proposés, 334 exclus de l'offre mais conservés dans la source, 0 unresolved. Ce bilan ne certifie pas leur obtenabilité live. Voir [l'audit catalogue](research/frontend-audit/ITEM_CATALOG_EXCLUSION_AUDIT_2026-09-13.md#catalog_technical_closure_2026_09_16).
- **Search Item Card et composition Search globale/par slot actuelle = COMPOSITION COVERED.** Les B restent LOCAL JUSTIFIÉ, sans promotion en fondations communes. Périmètres et preuves dans [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
- **Construction de build :** équipement par slots, jets maximums, forgemagie, over/exo, conditions, bonus de panoplie, bibliothèque locale, sauvegarde/duplication, tags, import/export, recherche et filtres Search refondus (ancien panneau avancé supprimé). Voir [DEVELOPMENT_HANDOFF.md](DEVELOPMENT_HANDOFF.md) pour les autres capacités et le statut frontend pour la refonte Search actuelle.
- **Données locales :** synchronisation commune, assets locaux et effets spéciaux Dofus/Prysmaradites/légendaires sont documentés dans le handoff.
- **Sorts :** catalogue de sorts, buffs appliqués, sources de statistiques au survol et sources Dofus/Prysmaradites/légendaires sont indiqués comme en place. Le contrat détaillé reste [SPELL_RULEBOOK.md](SPELL_RULEBOOK.md).
- **Audit de données :** l’audit couvre les 19 classes et les effets principaux connus ; ses limites assumées sont archivées dans [SPELL_AUDIT_REPORT.md](SPELL_AUDIT_REPORT.md).

Cette synthèse reprend uniquement des réalisations explicitement affirmées par les sources ; elle ne les déduit pas du code.

## 4. Fonctionnalités actives à terminer en Phase 2

**Après clôture humaine de la Phase 1 seulement**, conserver cet ordre :

1. Formule de dégâts sur mannequin.
2. Bascule **Base / Calculés**.
3. Zones / preview.
4. Données de combat restantes.
5. Buffs et buffs conditionnels.

[ROADMAP.md](ROADMAP.md) conserve le détail fonctionnel existant, y compris
les contrôles temporaires de la page Sorts. Les validations en jeu et cas de
données restent dans [SPELL_IN_GAME_CHECKLIST.md](SPELL_IN_GAME_CHECKLIST.md)
et [SPELL_FOLLOWUP_ISSUES.md](SPELL_FOLLOWUP_ISSUES.md). Aucun de ces chantiers
n'est ouvert par le présent recalage frontend.

Le [SPELL_RULEBOOK.md](SPELL_RULEBOOK.md) reste le contrat fonctionnel ; il ne transforme pas ces incertitudes en règles inventées.

## 5. Frontend / design system — Phase 1 active

L’avancement détaillé des occurrences et compositions BuildPlanner est exclusivement dans [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md). Le [status UI](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/IMPLEMENTATION_STATUS.md) décrit l'état du package commun, sans occurrence ni dette applicative. La méthode, la validation humaine et le DONE frontend sont dans le [frontend playbook](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/DOFUS_APP_FRONTEND_PLAYBOOK.md). Cette roadmap ne les recopie pas.

### Principe des refontes UX/produit

Filtres Search, flow Remplacer, gestion des Conflits et tooltips riches /
détails dérivés sont **quatre refontes produit distinctes**, pas de simples
passes de conformité. Chacune suit cet ordre :

1. Brainstorm humain.
2. Décision fonctionnelle et visuelle.
3. Spécification bornée.
4. Implémentation.
5. Validation humaine.
6. Audit / certification éventuelle sur preuves.

Aucune solution UX, aucun composant ni design n'est prédéfini ici. Le
brainstorm précède obligatoirement le code ; la certification ne remplace pas
la décision produit. Le point de reprise concret reste dans PROJECT_STATE.

### 1. Search — refonte des filtres

**Refonte engagée : premiers lots implémentés et validés humainement.**

Géométrie Search,27 catégories sur une ligne, tri-state/include-exclude,
Niveau/Reset et suivi dynamique MAX, nouvelle famille d'icônes et noms DofusDB
sont acquis. L'ancien système avancé est supprimé. Les deltas visibles concernés
de Search Item Card sont validés ; cela ne certifie pas tout Search.

**SEARCH_GLOBAL_COMPOSITION = COMPOSITION COVERED**, promotion bornée du 26 septembre 2026.
La capacité numérique, Échap, le hover passif de DcTooltip, le focus partagé
DcCompactControl, le clipping Level/Reset, le chargement initial et la priorité
des noms/alias complets sont résolus techniquement dans le périmètre actuel ;
les comportements concernés ont une couverture automatisée. Le responsive
<1920 exige toujours une ouverture explicite. Le 26 septembre, une revue humaine
ciblée a accepté pour l'instant les icônes de filtre/catégorie Search en thème clair
examinées : cela clôt leur réserve d'arbitrage pour cette frontière seulement,
sans retouche, seuil de contraste ni certification WCAG/non-textuelle ; cette
acceptation n'interdit pas une finition visuelle ultérieure.
La certification de cette composition Search bornée est acquise aux références
1920/2560/3840. Replace, Conflicts et les tooltips riches restent des refontes
futures séparées, hors de cette frontière. Le NEXT actif est dans PROJECT_STATE.

La migration du thème vers DcAction est refusée. Le bouton historique a été
rétabli transitoirement pour le checkpoint, sans devenir un design final. Le
mini-chrome frameless BuildPlanner a depuis été implémenté localement et accepté
comme pilote pour checkpoint ; le design final et son éventuelle extraction
commune restent ouverts. Ce n'est plus le NEXT actif : consulter PROJECT_STATE.

### 2. Search global — certification de la composition actuelle

**Jalon acquis — COMPOSITION COVERED, 26 septembre 2026.** Le périmètre Search
actuel globale/par slot est certifié, sans attendre les refontes distinctes
ci-dessous. Cette clôture ne couvre ni Remplacer, ni Conflicts, ni les tooltips
riches, ni Library, ni le responsive hors 1920/2560/3840 et ne les promeut pas
par analogie. Les preuves de cohérence globale/par slot et des interactions/
accessibilités sont acquises ; la revue humaine ciblée des icônes claires reste
une acceptation bornée, pas une mesure normative. La Search Item Card déjà COMPOSITION COVERED ne certifie pas
Search global par analogie ; ses B restent locaux justifiés. Les décisions et
preuves détaillées restent dans
[PROJECT_STATE.md](PROJECT_STATE.md) et le [statut frontend](FRONTEND_IMPLEMENTATION_STATUS.md).

### 3. Search — refonte du flow Remplacer

Chantier futur après la certification de la composition Search actuelle :
repenser le parcours de remplacement d'un équipement déjà porté. Le brainstorm
doit couvrir le déclenchement, la
compréhension de ce qui sera remplacé, la sélection, la confirmation /
annulation si nécessaire et le feedback après action. Aucune solution UI
prédéfinie.

### 4. Search — refonte de la gestion des Conflits

Chantier distinct après Remplacer : rendre les incompatibilités compréhensibles
et actionnables. Brainstorm obligatoire avant code, sans présumer du futur
composant ou menu.

### 5. Search — tooltips riches et surfaces dérivées

Réévaluer les branches riches legacy : contenu utile, hiérarchie,
interactions et éventuelles redondances avec les cartes complètes. Traiter
comme une refonte avant migration. Les tooltips simples déjà conformisés
ne sont pas concernés.

### 6. Bibliothèque / dettes frontend résiduelles

Après Search, **réauditer avant toute correction** la date Library historiquement
legacy/non conforme, la hauteur / le rythme du rack Bibliothèque et les autres
dettes encore réellement présentes. Les constats historiques servent de pistes
à vérifier, pas de preuve que chaque défaut existe encore ; ne pas réactiver
une dette disparue.

### 7. Clôture Phase 1 frontend

Audit transversal final : compositions COVERED, B / locaux justifiés,
exceptions acceptées, dettes volontairement différées et validation humaine
finale. Décider explicitement alors si la Phase 1 peut être déclarée terminée,
avant toute ouverture de la Phase 2.

## 6. Renderer personnage — Phase 3 / In progress

La Phase 3 a été rouverte le 9 décembre 2026. Le POC isolé avait déjà validé un Look local, une pose statique animée, huit directions, un équipement de démonstration et une monture. Les nouveaux raccords au produit sont suivis dans [research/dofus-renderer-poc/README.md](research/dofus-renderer-poc/README.md).

### Réalisé dans cette reprise

- `DofusCharacterRenderer` charge maintenant le renderer WebGL à la demande, conserve le portrait 2D en repli et pilote direction, Look équipé et Look monté. La pose produit est `AnimStatique`.
- L’éditeur d’apparence permet de choisir le corps, le visage et chacune des six couleurs. Les choix sont conservés avec le build et inclus dans ses liens de partage. Cette occurrence reste expérimentale et sans validation visuelle humaine.
- Après l’essai Windows v0.1.10, le sélecteur `Repos / Marche` a été retiré à la demande de l’utilisateur; le renderer reste en `AnimStatique`, et les huit orientations restent accessibles.
- Le Look peut recevoir des skins locaux depuis les tables JondoEmu `skins`, `pets` et `mounts` sous MIT : 1 603 IDs cosmétiques, 1 606 skins, 242 familiers et 272 montures. Le mapping Wembie (803 objets) reste en fallback et inclut `14076 → 2512`. Les associations JondoEmu couvrent les deux références POC `25379 → 4253` et `15242 → 3004`.
- Un extracteur Windows Python/UnityPy, empaqueté par le workflow CI, extrait les bones, skins et trois datacenters requis depuis le client Dofus installé. Les assets restent dans le cache local BuildPlanner; ils ne sont pas redistribués et ne sont pas envoyés à un service distant.
- La v0.1.10 arrête l’extracteur Windows après 180 secondes, borne l’attente de l’interface à 190 secondes, garde le ratio du canvas et propose un nouvel essai après échec. En réponse au retour utilisateur sur la pixellisation, la release stable v0.1.11 demande un rendu WebGL à 2× la taille d’affichage (plafond 1 440 px). Le chemin Tauri évite de relancer l’extracteur quand le cache correspond aux ressources demandées et à la version du client Dofus. L’état de chargement apparaît après 700 ms pour éviter un flash au changement de classe, et la posture `Marche` est retirée. La CI Windows `49531676652` et la release signée `49533381828` passent; la netteté et les délais restent à vérifier sur un véritable client Windows.
- L’adaptateur utilise `d3-ts-renderer` épinglé à `d24424114854e8eddcddba0bf349486c052a8f68`. La permission du mainteneur dans [l’issue #2](https://github.com/PyDofus/d3-ts-renderer/issues/2) couvre l’usage local non commercial décrit pour BuildPlanner. Le dépôt n’a toujours pas de licence générale.

### À faire et à vérifier

- Les cartes d’apparence JondoEmu ont été mesurées sur captures de la version 3.6.10.10; le rendu visuel avec le client Dofus actuel reste à confirmer. La source avertit aussi que 37 captures de bouclier sans différence ont reçu la skin 1256, partagée par 39 boucliers. Les armes n’ajoutent aucun champ au Look serveur et ne sont pas dessinées par le renderer. Les variantes d’objets vivants ne sont pas intégrées, car leur peau et leur emplacement dépendent de la variante choisie. Les familiers/montiliers absents des cartes locales restent sans rendu.
- Le nouvel extracteur et le rendu n’ont pas encore été exécutés sur un client Dofus réel depuis cet environnement Cloud. Le build frontend passe, mais la sortie visuelle et le chargement via le protocole asset Tauri restent à confirmer sur Windows.
- L’extracteur est déclaré dans `tauri.conf.json` pour les paquets normaux; le workflow CI le fabrique avant le bundle Windows. Chaque push de branche publie une préversion GitHub non signée contenant l’installateur; les pull requests ne publient qu'un artefact CI. Les artefacts d’auto-update Tauri restent désactivés dans la configuration CI; voir [la procédure de release](docs/RELEASES.md).
- Il reste à vérifier la netteté du rendu, le délai après changement de classe, les huit orientations, les sélecteurs de tête/corps/couleurs, montures, cohérence des skins, temps de première extraction, cache, mémoire et plusieurs canvases.
- L’éditeur d’apparence utilise `DcFrostPanel`, `DcAction` et `DcField type=color`; cette dernière projection n’est pas explicitement certifiée par le contrat `DcField`. L’occurrence complète reste **EXPERIMENTAL / NOT COVERED** jusqu’à revue.

La Phase 3 reste **IN PROGRESS**. Aucun niveau de parité Barbofus n’est revendiqué tant que la couverture des objets et la validation Windows ne sont pas terminées.

## 7. Recherche et travaux différés

- **Responsive global / minima de fenêtre : DEFERRED**, sauf ouverture explicite ; ils ne découlent pas automatiquement du chantier filtres ou de la certification Search.
- **Consumers dérivés hors des périmètres refondus : DEFERRED.** Leur proximité avec une carte certifiée ne leur donne aucune couverture implicite.
- **DOCUMENTATION_DRIFT_PENDING = OUI** tant que la roadmap locale, incluant les modifications humaines conservées et ce recalage, n'est pas checkpointée sous autorisation humaine fraîche. L'ancien NEXT Bonus Pano du bloc Sync est explicitement historique, pas une priorité courante.
- **Liquid Glass avancé : RECHERCHE / DEFERRED.** SDF, raffinements optiques, blur multipass, Fresnel, morphing et WebGPU du [briefing Liquid Glass](research/liquid-glass/lab/docs/briefing-liquid-glass.md) ne sont pas un prérequis pour terminer BuildPlanner. Les contrats canoniques actuels restent la référence jusqu’à l’ouverture explicite d’un chantier technique dédié.
- **Skin Studio : première version en cours.** Le périmètre initial couvre corps, visages et six couleurs; contrôles branchés au build, encore à valider visuellement et sur un client Windows réel.
- Les portails Eliotrope, réseaux de bombes Roublard, logiques Écaflip très contextuelles et l’API Barbofus restent volontairement différés selon [ROADMAP.md](ROADMAP.md).

## 8. Documents sources et autorité

| Document | Rôle après consolidation |
| --- | --- |
| Ce document | Ordre global et état produit synthétique. |
| [ROADMAP.md](ROADMAP.md) | Backlog détaillé combat/sorts et dépendances renderer ; il suit cette priorité globale. |
| [SPELL_RULEBOOK.md](SPELL_RULEBOOK.md) | Contrat fonctionnel des sorts. |
| [SPELL_IN_GAME_CHECKLIST.md](SPELL_IN_GAME_CHECKLIST.md) | Validations en jeu restantes. |
| [SPELL_FOLLOWUP_ISSUES.md](SPELL_FOLLOWUP_ISSUES.md) | Cas ciblés de données/parsing non résolus. |
| [DEVELOPMENT_HANDOFF.md](DEVELOPMENT_HANDOFF.md) | Snapshot produit/technique utile ; ses règles frontend historiques sont remplacées par le système commun. |
| [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md) | État actuel des compositions, occurrences et chantiers frontend BuildPlanner. |
| [Frontend docs](https://github.com/jdtaccounts-create/DofusCompanionUI/tree/master/docs) | Sources spécialisées de la Phase 1. |
| [POC renderer](research/dofus-renderer-poc/README.md) et [note de permission](LICENSE_REQUEST_DRAFT.md) | Sources spécialisées de la Phase 3. |
| Rapports d’audit, changelog et ancien README | Archives ou présentation ; ils ne prévalent pas sur une source plus récente. |

## 9. Règle de mise à jour

Lorsqu’un jalon produit change, mettre à jour cette roadmap **et** le document spécialisé concerné. Une décision ne doit jamais rester uniquement dans un chat.
