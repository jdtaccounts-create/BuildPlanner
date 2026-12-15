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

### 4. Rendu animé des personnages — Phase 3 / reprise en cours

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
- [x] Préparer les données du sélecteur d’apparence : tous les corps, visages et
  palettes de base sont disponibles pour chaque classe et genre.
- [x] Reprendre la Phase 3 : raccorder le composant produit au renderer
  `d3-ts-renderer` à la demande, garder le portrait 2D en repli et piloter le
  Look équipé/monté et les huit directions.
- [x] Ajouter les contrôles d’apparence pour le corps, le visage et les six
  couleurs. Sauvegarder ces choix avec le build et les transporter dans les
  liens de partage. Cette occurrence UI n’est pas encore validée visuellement.
- [x] Ajouter un choix d’affichage `Repos / Marche`, avec le repli du moteur sur
  la pose statique lorsque l’animation de marche n’existe pas. Cette occurrence
  UI n’est pas encore validée visuellement.
- [x] Ajouter un extracteur Windows local des datacenters, bones et skins
  demandés, empaqueté par le workflow CI sans embarquer les assets Dofus.
- [x] Importer sous licence MIT la carte partielle de `Wembie/dofus-forge`
  (803 coiffes/capes/boucliers ; `14076 → 2512`). Attribution et licence dans
  `src/data/external/`.
- [x] Ajouter les tables `skins`, `pets` et `mounts` de `Keka-Bron/JondoEmu`
  sous MIT (commit `db632f86b75b5b9a6c69755714f864eab333937e`): 1 603 IDs
  cosmétiques, 242 familiers, 272 apparences de monture, dont les références
  POC `25379` et `15242`. Les citations et limites sont dans
  `src/data/external/README.md`.
- [ ] Vérifier toutes les associations JondoEmu avec le client Dofus actuel;
  la source les a mesurées sur des captures 3.6.10.10. Garder les montures
  locales de `MountsDataRoot` prioritaires et documenter les couleurs de
  monture issues de captures de personnage.
- [ ] Ajouter la sélection des variantes d’objets vivants et leur slot; leur
  skin change selon la variante, et BuildPlanner ne conserve pas encore ce
  choix.
- [ ] Décider si un rendu d’arme séparé est possible : les captures JondoEmu
  montrent qu’aucune arme ne modifie le Look serveur et le renderer actuel ne
  la dessine pas.
- [x] Obtenir une permission écrite du mainteneur pour l’usage BuildPlanner
  décrit dans [l’issue #2](https://github.com/PyDofus/d3-ts-renderer/issues/2).
  `souff` a répondu « Yes you can use it. ». Le dépôt ne possède pas encore
  de licence générale explicite ; la permission est limitée à l’usage décrit.
- [ ] Construire l’installeur Windows avec l’extracteur et valider sur une
  installation Dofus réelle : extraction, protocole asset Tauri, rendu animé,
  changement de classe/genre, équipement et monture.
- [ ] Revoir visuellement les contrôles d’apparence, puis valider la sélection
  et son effet sur le rendu avec un client Windows réel.
- [ ] Mesurer poids des assets, cache, mémoire et coût de plusieurs canvases.
- [x] Déclarer l’extracteur dans la configuration Tauri normale et le construire
  dans le workflow Windows CI avant le paquet de test.
- [ ] Ajouter un workflow de release signé qui reconstruit également
  l’extracteur; aucun workflow de release n’est encore présent.

Le briefing historique complet est versionné dans
`research/dofus-renderer-poc/docs/briefing-rendu-anime-personnages-dofus3-2026-08-08.md`.

## Reporté volontairement

- Portails Eliotrope.
- Réseaux de bombes Roublard.
- Logiques Écaflip très contextuelles, notamment Rekop.
- API Barbofus : uniquement pour des previews statiques et avec autorisation.
- Parité complète de la visualiseuse avec Barbofus jusqu’à couverture des
  équipements et vérification humaine sur Windows.
