# Feuille de route détaillée — BuildPlanner

L'ordre global canonique est dans `BUILDPLANNER_PRODUCT_ROADMAP.md`. Ce fichier
conserve le backlog détaillé de combat/sorts et les dépendances du renderer.
Les décisions de présentation et de parsing sont dans `SPELL_RULEBOOK.md`; les
seules vérifications en jeu qui restent sont dans `SPELL_IN_GAME_CHECKLIST.md`.

## Prochaines priorités

### 1. Dégâts et zones

- [ ] Finaliser la formule de dégâts sur mannequin : caractéristiques,
  dommages fixes, modificateurs de sort/arme, distance/mêlée, finaux et
  critiques, dans le bon ordre de calcul.
- [ ] Brancher la bascule **Base / Calculés** sur ce calcul sans changer les
  règles de lecture actuelles des cartes.
- [ ] Fiabiliser le laboratoire de zone existant et l'intégrer à la vue de
  prévisualisation.
- [ ] Ajouter une mini-prévisualisation (lanceur, portée, zone) dans l'en-tête
  des cartes de sort.

### 2. Données de combat encore incomplètes

- [ ] Vérifier en jeu les dernières durées listées dans
  `SPELL_IN_GAME_CHECKLIST.md`.
- [ ] Finir l'audit des invocations : valider les PV/grades réels, en priorité
  ceux de l'Osamodas, et ne corriger une formule qu'avec une donnée vérifiée.
- [ ] Résoudre les effets internes restants : runes Huppermage et déclencheurs
  Forgelance. Les sorts spéciaux des tourelles Steamer sont déjà intégrés.
- [ ] Traiter les cas ciblés encore incertains : Tourbière, Sacrifice Vaudou,
  Blakjak et Belote (voir `SPELL_FOLLOWUP_ISSUES.md`).

### 3. Buffs et ergonomie

- [ ] Passer une dernière fois les buffs pour exclure les effets qui ne peuvent
  pas concerner le lanceur (alliés, invocations et entités spéciales).
- [ ] Valider en situation les buffs conditionnels fournis par les équipements
  spéciaux.
- [ ] Finaliser le placement des contrôles temporaires de la page Sorts une fois
  les filtres et le calcul de dégâts stabilisés.

### 4. Rendu animé des personnages — POC isolé (Phase 3 / volontairement différé)

- [x] Valider Live Extract dans `experiments/dofus-renderer-poc` : personnage,
  pose statique, Look équipé et huit directions, sans toucher au rendu 2D.
- [x] Valider un Sram femme Avant-gardiste équipé (Coiffe du Comte Harebourg,
  Pèlerine de Jahash, Perfidoclier), rendu depuis les assets du client local.
- [x] Valider le montage : Look de monture racine + personnage en sous-entité
  `MOUNT_DRIVER`, ancré et animé par les données locales du jeu.
- [x] Générer le catalogue local versionné des 19 apparences de base et des
  266 montures à Look complet (`src/data/generated/characterAppearanceCatalog.ts`).
- [x] Isoler le point d’intégration dans `DofusCharacterRenderer` : fallback
  2D actuel, requête de rendu/cachage stable, build réel et huit orientations.
- [x] Préparer les données du futur Skin Studio : tous les corps, visages et
  palettes de base sont disponibles pour chaque classe et genre.
- [ ] Identifier et générer localement la correspondance complète
  `ID d’objet / familier / monture → skins` (le catalogue `Items` seul ne
  l'expose pas ; les montures à certificat sont déjà couvertes, les montiliers
  et les équipements visibles ne le sont pas encore).
- [x] Obtenir une permission écrite du mainteneur pour l’usage BuildPlanner
  décrit dans [l’issue #2](https://github.com/PyDofus/d3-ts-renderer/issues/2).
  `souff` a répondu « Yes you can use it. ». Le dépôt ne possède pas encore
  de licence générale explicite ; la permission est limitée à l’usage décrit.
- [ ] Mesurer poids des assets, cache, mémoire et coût de plusieurs canvases.
- [ ] Brancher l’adaptateur WebGL autorisé dans le composant isolé
  `DofusCharacterRenderer`, après reprise explicite de la Phase 3 et
  validation des mesures de performance.

Le briefing historique complet est versionné dans
`research/dofus-renderer-poc/docs/briefing-rendu-anime-personnages-dofus3-2026-08-08.md`.

## Reporté volontairement

- Portails Eliotrope.
- Réseaux de bombes Roublard.
- Logiques Écaflip très contextuelles, notamment Rekop.
- API Barbofus : uniquement pour des previews statiques et avec autorisation.
- Modèles 3D/équipements visibles dans l'interface principale, jusqu'à la
  reprise explicite de la Phase 3.
