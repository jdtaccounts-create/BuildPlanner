# Audit frontend BuildPlanner — 24 août 2026

> **Statut :** SNAPSHOT D'AUDIT NON CANONIQUE.\
> Ce document cartographie l'existant ; il ne crée aucun contrat, aucune DA et
> aucune autorisation de migration. Les sources canoniques restent le design
> system, le registre et `IMPLEMENTATION_STATUS.md`.

## Méthode et baseline

- Baseline `ui:validate` avant durcissement : **656** signalements legacy,
  **0** erreur stricte.
- Déduplication technique contrôlée : **592** lignes source, **291** recettes
  CSS distinctes par `fichier + sélecteur`, regroupées ici en **15** familles
  sémantiques. Une recette peut produire plusieurs signaux (fond, bord, ombre,
  rayon et état) : le total brut n'est pas un nombre de composants.
- Le rapport machine contient chaque signal, ses coordonnées, sa règle, sa
  catégorie, sa zone, son voisin stable et son blocage :
  [`frontend-legacy-inventory.json`](./frontend-legacy-inventory.json).
- Le validateur a été durci pendant cette passe pour inclure les bordures
  latérales (`border-top`, `border-inline-*`, etc.). La sortie actuelle est
  **702** signaux legacy : les **46** supplémentaires étaient des faux négatifs
  de surface, pas de nouvelles dettes créées.

| Règle baseline | Signaux |
| --- | ---: |
| rayon non canonique | 154 |
| bord matériel local | 150 |
| fond matériel local | 107 |
| constante physique locale | 107 |
| ombre/glow local | 70 |
| marqueur Frost/Liquid direct | 48 |
| blur matériel local | 20 |

## Dette non vue par `ui:validate`

Le validateur garantit le socle strict ; il ne remplace pas un audit frontend.

- **52** `background` et **8** `box-shadow` multilignes échappent à son
  parseur ligne par ligne.
- **34** `:style` Vue ne sont pas analysés.
- Il ne résout ni cascade, ni `!important`, ni styles calculés Quasar.
- Il n'analyse pas encore typographie, gap/padding/grille, dimensions,
  transitions, transform, z-index, focus réel, disabled, props Quasar, titre
  natif, tooltip, ARIA, ordre Tab, focus trap ou Escape.
- La façade Liquid et les marqueurs historiques sont signalés comme dette
  `LEGACY / COMPATIBILITY`, pas comme une nouvelle recette applicative.

## Cartographie par zone

Les pourcentages sont **indicatifs de couverture structurelle** ; ils ne
déclarent jamais une conformité visuelle ou fonctionnelle.

| Zone | Couverture indicative | Stable réellement consommé | Reste ouvert / statut | Frontière logique suivante |
| --- | ---: | --- | --- | --- |
| En-tête personnage | 20 % | Actions isolées | Nom, niveau composite, genre, composition | Nom du build / niveau / genre séparément |
| Nom du build | 0 % | — | Champ natif Frost + radial, `DcField text` absent | Petit chantier DA champ texte |
| Niveau | 25 % | valeur `DcField number-dense` | Coque, label et radial `LEGACY` | Composition label + champ |
| Homme/Femme | 0 % | — | Émetteur Frost coloré `EXPERIMENTAL` | Famille genre dédiée |
| Allocation caractéristiques | 70 % | `DcField number-dense`, `DcAction icon dense` | micro-labels/counter legacy | Counter et micro-labels |
| Exos rapides | 100 % pour le contrat | `DcColoredFrost` | composition métier seulement | Audit de clôture déjà acquis |
| Item Slots | 100 % pour le contrat | `DcColoredFrost` | petite fenêtre/scroll et Over/Exo visuel différés | Responsive/scroll dédié |
| Cadre personnage | 0 % déclaratif | moteur Liquid legacy | surface pilotée par adaptateur, pas `COVERED` | Migration Liquid déclarative, séparée |
| Cartes/panneaux panoplie | 10 % | matériau coloré voisin | carte, palettes, tiers, émetteurs `EXPERIMENTAL` | Famille cartes panoplie |
| Statistiques | 75 % | Frost Panel + dense-data | compositions/scrolls locaux | Audit de détail/scroll |
| FM globale | 45 % | sous-panneaux/données denses partiels | picker, inputs, opérations et menus legacy | Formagemagie dédiée |
| Tags | 90 % | compact control/rack | composition résiduelle | Clôture après a11y/rack |
| Recherche principale | 25 % | `DcField search` | accessoires, filtres, résultats, détail, scroll | Recherche/filtres |
| Filtres | 35 % | rack et contrôles isolés | mini-filtres, panel et titres natifs legacy | Filtres de recherche |
| Recherche Bibliothèque | 90 % | Field search + action/rack | clear Quasar legacy | Refonte minutieuse clear |
| Cartes sauvegardées | 20 % | action `…` seule | template de carte, sync, mini-slots | Carte sauvegardée |
| Mini-slots | 0 % | — | `.frost-control`, title, géométrie propre | Slots miniatures |
| Menus contextuels | 75 % visuel | context-menu + menu-action | focus/ARIA non stabilisés | A11y menus |
| Conditions | 10 % | source Danger + X seulement | action alerte et contenu legacy | Conditions UX/DA |
| Fenêtre Conditions | 5 % | X `DcAction` | overlay/header/listes legacy | Dialogue de conditions |
| Import | 25 % | action Importer | fenêtre import et actions internes legacy | Dialogues/workflows |
| Confirmations | 0 % | — | nommage, suppression, non-sauvegardé | Dialogues/actions textuelles |
| Remplacement/conflit | 10 % | actions d'annulation adaptées | overlay et cartes legacy | Workflow de conflit |
| Fenêtre Panoplie | 10 % | X et matériau voisin | overlay/cartes/scroll legacy | Panoplie dédiée |
| Tooltips simples | 90 % visuel | `DcTooltip` | pas de `aria-describedby` | Accessibilité tooltip |
| Tooltips riches/fiches item | 0 % | — | composition riche explicitement legacy | Tooltips riches/items |
| Overlays Liquid | 20 % | moteur générique certifié | intégration app legacy | Migration déclarative Liquid |
| Scrolls | 0 % stable | — | mesures BuildPlanner provisoires | Checkpoint Scroll obligatoire |
| Simulateur de sorts | 0 % | — | 112 signaux / 49 sélecteurs | Grand chantier autonome |
| SpellZone Lab | 0 % | — | POC autonome | Lab/produit séparé |

## COVERED mais parent partiellement legacy

| Occurrence `COVERED` | Ce qui est couvert | Parent non couvert |
| --- | --- | --- |
| Panneaux overview | matière `DcFrostPanel` | grilles/scrolls stats |
| Actions Bibliothèque | `DcAction` | header et carte sauvegardée |
| Search Bibliothèque et Allocation | `DcField` | clear Quasar / compteurs/micro-labels |
| Valeur Niveau | champ dense seul | coque Niveau, label et radial |
| Tags/classes | controls et racks | densité/réactivité de certains parents |
| Menus rapides | shell/menu actions | contrat a11y de menu |
| Exos/Slots | Frost coloré et Danger | responsive/scroll et représentation Over/Exo |
| Tooltip simple | matière/positionnement | liaison sémantique aux appelants |

## Quatre files pour le retour humain

### A — DOC / META ONLY

| Chantier | Taille | Valeur / dépendance |
| --- | ---: | --- |
| Suivre le rapport de dette et les faux négatifs du validateur | XS | Aucun rendu ; base de futures décisions |
| Contrat strict pour portions applicatives `COVERED` | M | Bloque la réintroduction locale ; nécessite stratégie de portée |
| Dette a11y de navigation/focus en statut persistant | XS | Aucun rendu immédiat |

### B — Migration exacte possible après vérification de périmètre

| Chantier | Taille | Valeur / dépendance |
| --- | ---: | --- |
| Aucun gros candidat supplémentaire démontré à 100 % | — | Ne pas forcer une migration sur une proximité visuelle |
| Éventuels styles résiduels des occurrences déjà `COVERED` | S | Audit selector par selector requis, sans toucher le parent |

### C — Petits chantiers DA

| Chantier | Taille | Valeur / dépendance |
| --- | ---: | --- |
| Champ Nom du build | M | Contrat `DcField text` absent |
| Coque Niveau composite | S | Nécessite décider rôle label + field |
| Tooltip simple accessible | S | Décider relation AT sans changer tooltip riche |
| Focus/menu a11y | M | Choisir contrat menu et retours focus |
| Genre Homme/Femme | M | Couleur/émission/composition expérimentales |

### D — Gros chantiers DA

| Chantier | Taille | Valeur / dépendance |
| --- | ---: | --- |
| Recherche/filtres/résultats d'items | XL | Item Cards et scroll pas stabilisés |
| Cartes sauvegardées / mini-slots | L | Template de carte absent |
| Dialogues et workflows | XL | Actions textuelles sémantiques + focus/Escape |
| Panoplies et cartes colorées | XL | composition + émetteurs + scroll |
| Formagemagie | XL | contrôles, picker, exos et workflows |
| Scroll/min-window/responsive | XL | référence desktop 1920×1080 seulement |
| Simulateur de sorts | XL | produit/famille autonome |

## Top 10 recommandé — sans lancement automatique

1. Définir le futur chantier **scroll/min-window** : il conditionne la
   conformité finale et les petites fenêtres.
2. Auditer **recherche/filtres/résultats** : volume élevé et Item Card encore
   expérimental.
3. Stabiliser **carte sauvegardée/mini-slots** avant de poursuivre Bibliothèque.
4. Décider le contrat **dialogue/workflow/focus trap/Escape**.
5. Auditer **Formagemagie** comme famille, pas bouton par bouton.
6. Reprendre **panoplies** comme cartes colorées/composition dédiée.
7. Auditer **Nom du build** pour éventuellement décider `DcField text`.
8. Définir l'a11y des **menus contextuels** (rôle, focus, retour trigger).
9. Reprendre **Homme/Femme** comme Frost coloré expérimental autonome.
10. Ouvrir le **simulateur de sorts** seulement comme chantier produit séparé.

## Corrections factuelles réalisées durant le snapshot

- `gender` a été retiré des variantes STABLE de `frost-compact-rack`.
- Le cahier ne présente plus Homme/Femme ni le support Niveau composite comme
  références de ce rack stable.
- Le status indique maintenant correctement **15** contrats STABLE certifiés.
- Le validateur détecte maintenant les bordures matérielles latérales ; une
  fixture négative verrouille ce comportement.
