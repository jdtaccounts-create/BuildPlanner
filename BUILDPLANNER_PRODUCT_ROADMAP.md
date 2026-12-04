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

1. **Phase 1 — frontend, active :** mener les refontes UX/produit bornées ci-dessous, puis terminer la conformité frontend de BuildPlanner selon le [frontend playbook](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/DOFUS_APP_FRONTEND_PLAYBOOK.md), le design system et son registre communs, puis son statut d'occurrences [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md). Le [status UI](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/IMPLEMENTATION_STATUS.md) décrit uniquement le package commun.
2. **Phase 2 — finition fonctionnelle :** une fois le frontend déclaré conforme selon sa définition de DONE, terminer les travaux combat, sorts, dégâts et zones encore ouverts.
3. **Phase 3 — renderer personnage :** reprendre ensuite le renderer 3D animé des personnages.

Le renderer personnage n’est pas concurrent de la conformité frontend ni de la finition fonctionnelle.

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

## 6. Renderer personnage — Phase 3 / Deferred

Un POC isolé existe déjà : Look local, pose statique, huit directions, équipement de démonstration et monture. Les détails techniques restent dans [research/dofus-renderer-poc/README.md](research/dofus-renderer-poc/README.md).

La permission écrite pour l’usage BuildPlanner décrit dans [l’issue #2](https://github.com/PyDofus/d3-ts-renderer/issues/2) a été obtenue : le mainteneur souff a répondu « Yes you can use it. ». Cette permission couvre l’application desktop non commerciale, locale, sans redistribution des assets client ni appel runtime à un service de rendu distant, tels que décrits dans l’issue. Le dépôt d3-ts-renderer ne possède toutefois pas encore de licence générale explicite ; cette permission spécifique ne vaut ni licence générale ni autorisation pour d’autres usages.

Le chantier est **DEFERRED** uniquement par ordre produit volontaire : frontend → finition fonctionnelle → renderer personnage. Les travaux restant, à reprendre seulement en Phase 3, sont le mapping local objet/familier/monture vers skins et les mesures d’assets, cache, mémoire et coût des canvases.

## 7. Recherche et travaux différés

- **Responsive global / minima de fenêtre : DEFERRED**, sauf ouverture explicite ; ils ne découlent pas automatiquement du chantier filtres ou de la certification Search.
- **Consumers dérivés hors des périmètres refondus : DEFERRED.** Leur proximité avec une carte certifiée ne leur donne aucune couverture implicite.
- **DOCUMENTATION_DRIFT_PENDING = OUI** tant que la roadmap locale, incluant les modifications humaines conservées et ce recalage, n'est pas checkpointée sous autorisation humaine fraîche. L'ancien NEXT Bonus Pano du bloc Sync est explicitement historique, pas une priorité courante.
- **Liquid Glass avancé : RECHERCHE / DEFERRED.** SDF, raffinements optiques, blur multipass, Fresnel, morphing et WebGPU du [briefing Liquid Glass](research/liquid-glass/lab/docs/briefing-liquid-glass.md) ne sont pas un prérequis pour terminer BuildPlanner. Les contrats canoniques actuels restent la référence jusqu’à l’ouverture explicite d’un chantier technique dédié.
- **Skin Studio : intention / idéation.** Les données de corps, visages et palettes sont préparées, mais aucun périmètre produit n’est validé.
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
