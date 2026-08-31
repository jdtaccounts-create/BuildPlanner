# Inventaire historique des conteneurs — BuildPlanner

> **Snapshot de recherche, non normatif.** Les règles communes de design sont
> dans le [design system DofusCompanionUI](https://github.com/jdtaccounts-create/DofusCompanionUI/blob/master/docs/DOFUS_APP_DESIGN_SYSTEM.md) ; l'état frontend BuildPlanner est dans [FRONTEND_IMPLEMENTATION_STATUS.md](../../FRONTEND_IMPLEMENTATION_STATUS.md). Les valeurs et recommandations ci-dessous décrivent l'inventaire à sa date de rédaction et ne doivent pas guider une migration actuelle.

Source inspectée : `src/App.vue` et `src/style.css`.

Ce document liste les **familles de conteneurs rendues**. Les lignes répétées par
`v-for` (une statistique, un slot, une ligne d'effet…) sont une même famille,
pas une entrée dupliquée.

## Tokens communs actuels

| Token | Valeur | Usage |
|---|---:|---|
| Grand rayon | `18px` | Panneaux structurels |
| Rayon moyen | `14px` | Recherche, overlays contextuels |
| Petit rayon | `10px` | Cartes, lignes, boutons |
| Inset grand | `14px` (`--scroll-edge`) | Bord interne des grands panneaux |
| Inset dense | `8px` | Espacement entre sous-surfaces |

## A. Structure de l'écran — Liquid Glass

Ces trois conteneurs sont les seuls à recevoir le shader SDF complet via
`data-liquid-panel`. Ils doivent rester transparents côté CSS ; le canvas dessine
leur matière, leur contour et le reflet du curseur.

| Conteneur | Classe | Contenu |
|---|---|---|
| Coque application | `.app-shell` | Cadre plein écran, inset global de 14 px |
| Grille principale | `.build-workspace` | Trois colonnes, écart de 14 px |
| Panneau gauche | `.stats-panel.build-left-panel` | Attributs, exos, allocation, tags |
| Panneau central | `.build-panel` | Recherche, personnage, équipement, Dofus |
| Panneau droit | `.stats-panel.build-right-panel` | Dommages, résistances, forgemagie |

## B. Sous-panneaux et surfaces denses — Frost

Ils vivent dans un grand panneau. Ils doivent rester plus opaques et calmes :
pas de réfraction individuelle, seulement un frost fin, une bordure discrète et
un hover local.

| Famille | Classes principales | Rôle |
|---|---|---|
| Résumé de caractéristiques | `.overview-stats-card`, `.overview-stats-top`, `.overview-stats-bottom`, `.overview-stats-column`, `.overview-stat-row` | Blocs de stats gauche |
| Exos rapides | `.quick-exotic-panel`, `.quick-exotic-toggle` | Trois bascules PA / PM / PO |
| Allocation | `.characteristic-allocation`, `.allocation-column-heading`, `.allocation-scroll-actions`, `.allocation-row`, `.allocation-budget` | Lignes d'attributs et budget |
| Tags du build | `.active-build-tags-panel`, `.active-build-tag-groups`, `.active-build-tag-group` | Tags sauvegardés |
| Recherche | `.build-search-row`, `.q-field__control`, `.search-icon-button`, `.search-filter-button` | Champ principal et actions |
| Contrôles personnage | `.character-controls`, `.character-class-row`, `.gender-toggle`, `.class-picker`, `.build-header-actions`, `.inline-build-name`, `.level-pill` | Barre de contrôles centrale |
| Scène personnage | `.character-stage`, `.character-layout`, `.character-center`, `.character-portrait`, `.portrait-game-backdrop`, `.portrait-halo` | Cadre du personnage et décor de jeu |
| Slots équipement | `.character-slots`, `.slot-line`, `.slot-card`, `.compact-slot-card`, `.build-item-card`, `.empty-slot`, `.dofus-slot-row` | Emplacements équipables et Dofus |
| Bonus de panoplie | `.set-bonus-stack`, `.set-bonus-card`, `.set-bonus-items`, `.set-bonus-effects` | Cartes conditionnelles autour du personnage |
| Tableau de stats | `.stats-list`, `.stat-group`, `.stat-board-group`, `.stat-board-columns`, `.stat-board-column`, `.stat-board-row` | Dommages et résistances |
| Forgemagie globale | `.global-forgemagie-panel`, `.global-forgemagie-list`, `.global-forgemagie-row` | Bonus FM et état vide |

## C. Surfaces contextuelles — Frost élevé

Elles s'ouvrent au-dessus du panneau central. Elles ne doivent jamais devenir du
Liquid Glass structurel : priorité à la lecture et au contraste.

| Famille | Classes principales | Géométrie actuelle |
|---|---|---|
| Filtres de recherche | `.item-search-filter-panel`, `.item-search-filter-scroll`, `.item-search-filter-section`, `.item-search-filter-group`, `.item-search-range-row` | Sous la recherche, rayon moyen |
| Résultats / choix de slot | `.slot-picker-panel`, `.character-search-results`, `.slot-picker-list`, `.slot-picker-item`, `.equipment-choice-card` | Overlay central, jusqu'à 760 px de haut |
| Détails d'item équipé | `.equipped-slot-details`, `.equipped-slot-item-card`, `.slot-picker-head` | Overlay centré, largeur de référence 340 px |
| Aperçu au survol | `.slot-hover-preview` | Fixe, 330 px max, `z-index: 120` |
| Données d'item | `.equipment-weapon-information`, `.equipment-effects`, `.equipment-special-effects`, `.equipment-conditions`, `.forgemagie-exotic-picker`, `.forgemagie-exotic-options` | Sections internes des cartes d'item |
| Menu d'effacement | `.clear-build-menu-layer`, `.clear-build-menu` | Petit menu temporaire du panneau central |

## D. Fenêtres et dialogues — Frost modal

Ces conteneurs reposent sur un voile assombri et un panneau frost opaque.
Ils gardent leur propre rayon (20 px pour les grands dialogues), sans shader SDF
de panneau principal.

| Fenêtre | Conteneur de voile | Carte / contenu |
|---|---|---|
| Bibliothèque de builds | `.build-library-dialog` | `.build-library-card`, `.build-library-filters`, `.build-library-list`, `.saved-build-card` |
| Problèmes de conditions | `.build-library-dialog.build-library-overlay` | `.condition-issues-dialog`, `.condition-issues-list` |
| Nom / import / confirmation / suppression | `.build-library-dialog.build-library-overlay` | `.build-name-dialog`, `.unsaved-build-dialog`, `.build-import-dialog` |
| Panoplie | `.item-set-dialog` | `.item-set-dialog-card`, `.item-set-piece-section`, `.item-set-bonus-section`, `.item-set-tier` |
| Conflit de remplacement | `.item-set-conflict-dialog` | `.item-set-conflict-card`, `.equipment-replacement-card`, `.item-set-conflict-row` |
| Synchronisation / mise à jour | `.sync-dialog` | `.sync-card`, `.sync-progress-card`, `.sync-progress-rows` |
| Simulateur de sorts | `.spell-simulator-overlay` | Composant `SpellSimulator` |
| Chargement catalogue | `.app-loading-overlay` | `.app-loading-card` |

## E. Infobulles, notifications et couches techniques

| Élément | Classe | Matériau recommandé |
|---|---|---|
| Infobulle globale | `.app-global-tooltip` | Frost élevé, compact |
| Aperçu de slot | `.slot-hover-preview` | Frost élevé |
| Notification copie / actions | `.q-notification.build-copy-notice` | Frost compact, accent sémantique |
| Canvas matière | `.liquid-glass-layer` | Technique, non interactif |
| Curseur lumière | `.liquid-cursor-orb` | Source lumineuse, jamais un conteneur de données |

## F. Zones à défilement

Le contenu reste à la même distance du bord que le reste du panneau : la barre
de scroll est logée dans l'inset, pas dans une marge ajoutée.

| Zone scrollable | Classe |
|---|---|
| Attributs | `.characteristic-panel-content` |
| Stats droite | `.stats-list` |
| Recherche / sélection | `.slot-picker-list`, `.character-search-results` |
| Détails d'item | `.equipped-slot-item-card` |
| Filtres | `.item-search-filter-scroll` |
| Forgemagie | `.global-forgemagie-panel`, `.global-forgemagie-list` |
| Bibliothèque | `.build-library-list` |
| Dialogues panoplie / conflits | `.item-set-piece-grid`, `.item-set-tier-list`, `.item-set-conflict-list` |

## G. Sélecteurs historiques non montés par l'écran BuildPlanner

Le CSS contient encore des familles provenant d'anciens modes ou d'autres vues :
`.workspace`, `.selection-sidebar`, `.item-column`, `.choice-panel`,
`.craft-panel`, `.main-board`, `.item-columns`, `.selection-list`, `.item-list`,
`.choice-list`, `.craft-list`, `.choice-dialog`, `.choice-card`.

Elles ne doivent pas dicter la DA du port actuel tant qu'elles ne sont pas
réintroduites dans le template. Elles sont conservées, pas supprimées.

## Décision de matériau actuelle

1. **Liquid Glass** : uniquement les trois panneaux structurels A.
2. **Frost dense** : toutes les surfaces B, C et le contenu des modales.
3. **Frost élevé** : infobulles, aperçus et fenêtres modales D/E.
4. **Opaque sémantique** : lignes d'erreur, état sélectionné, badges et actions
   destructives — lisibilité prioritaire sur l'effet.
