# Audit structurel accessibilité / Quasar — 24 août 2026

> **Statut :** SNAPSHOT D'AUDIT NON CANONIQUE. Aucun comportement n'a été
> modifié ; les sujets UX/DA restent explicitement ouverts.

## Synthèse

| Classe | Constats |
| --- | --- |
| A — conforme par contrat | Actions via adaptateur, champs common, menu actions natives, compact controls/slots/exos. |
| B — legacy fonctionnel | clear Quasar, tooltips historiques interceptés, menus avec boutons réels, picker FM. |
| C — dette probable | focus trap/retour, Escape, tooltip AT, faux boutons Enter-only, tabs/listbox. |
| D — décision UX/DA | Escape des confirmations, focus initial/restauration, contrat menu, genre et contenus riches. |

## Quasar visible

| Composant | Compte / occurrence | Encadré | État |
| --- | ---: | --- | --- |
| `QBtn` via `DcQuasarActionAdapter` | 14 | oui : ripple false, glyph, focus, tooltip | A |
| `QBtn` direct | 18 | non | legacy : ripple Quasar actif, focus helper masqué globalement |
| `QInput` via `DcQuasarFieldAdapter` | 2 | search encadré | A pour champ, clear legacy |
| `QIcon` | nombreux | seulement dans actions common | selon parent |
| `QDialog` / `QCheckbox` / `QBadge` rendus | 0 | — | registrations QBadge/QCheckbox potentiellement mortes |

Les `q-btn` directs se concentrent dans les détails Item Slot, Conditions,
prévisualisation Liquid, dialogues métier et ajout de panoplie. Aucun n'a
encore `ripple=false` déclaré par adaptateur.

## Tooltips et titres natifs

- App : **29** `title` ; SpellSimulator : **11** ; SpellZoneLab : **1**.
- Dans `App.vue`, le système global copie `title` vers `data-app-tooltip` au
  premier pointer/focus puis supprime le titre. Les tooltips simples sont rendus
  par `DcTooltip`; les riches restent explicitement legacy.
- SpellZoneLab est monté séparément : son `title` reste navigateur natif.
- Aucun appelant n'est relié au tooltip via `aria-describedby`. La bulle est
  donc visuelle, pas structurellement annoncée aux technologies d'assistance.

## Dialogues et overlays

- **10** surfaces App ont `role="dialog" aria-modal="true"`, plus une dans le
  simulateur.
- Aucun `QDialog`, focus trap générique, focus initial générique, retour au
  déclencheur ou Escape global n'existe. Le nommage seul possède `autofocus`.
- Les `aria-modal` ne rendent pas les autres nœuds inertes : Tab peut quitter
  le dialogue.
- Décider si Escape annule une confirmation est un choix UX ; trap/retour est
  une dette a11y technique à traiter par une passe dédiée.

## Menus contextuels

- Les lignes sont des `<button>` et Escape/click-away ferment déjà les menus.
- Il manque `role=menu`, `aria-expanded`, `aria-controls`, focus à l'ouverture
  et restauration vers le déclencheur.
- Le contrat visuel `DcContextMenu`/`DcMenuAction` est stable ; le contrat a11y
  de menu ne l'est pas encore.

## Autres dettes repérées

| Élément | Problème | Statut |
| --- | --- | --- |
| Cartes panoplie et liens résultats | `role=button`, Enter seulement, pas Space | C, famille carte |
| Homme/Femme | boutons sans `aria-pressed`, groupe sans label | C, expérimental |
| Picker FM | `role=option` sans navigation Arrow/activedescendant | B/C legacy |
| Tabs SpellSimulator | pas de panel/controls ni flèches/roving tabindex | C |
| Aides description Spell | spans focusables sans rôle/action cohérente | C |
| Grilles Spell/Zone | noms souvent dépendants de `title` | C |
| Inputs FM et nommage | placeholder/title sans nom explicite uniforme | C |
| X conflit/remplacement | annulations métier, pas fermetures ; sans tooltip | classement intentionnel |

## Prochaines décisions à ne pas prendre durant cet audit

1. sémantique Escape et annulation des workflows ;
2. focus initial/trap/retour pour les dialogues ;
3. rôle et navigation des menus ;
4. modèle accessible des cartes interactives ;
5. accessibilité des tooltips riches et simulations.
