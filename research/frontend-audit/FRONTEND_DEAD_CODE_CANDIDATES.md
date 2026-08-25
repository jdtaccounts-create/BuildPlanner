# Candidats dead code frontend — 24 août 2026

> **Statut :** RAPPORT NON CANONIQUE. Aucun code de rendu n'a été supprimé.
> Une absence de littéral n'est pas une preuve lorsqu'une classe peut être
> dynamique ou injectée par Quasar.

## PROUVÉ MORT dans les sources actuelles

| Candidat | Preuve statique | Action future sûre seulement après passe dédiée |
| --- | --- | --- |
| `.slot-picker-close` et ses règles associées | aucune occurrence hors CSS | revoir le bloc ensemble |
| `.level-pill strong` | aucune structure correspondante | supprimer seulement après audit Niveau |
| `.equipment-replacement-list` | aucune occurrence | vérifier workflow remplacement avant suppression |
| `.equipment-replacement-preview` / `-head` | aucune occurrence | idem |
| `.item-set-conflict-actions`, `-action`, `-versus` | aucune occurrence | idem conflit panoplie |
| `.item-set-dialog-actions` | aucune occurrence | vérifier dialogue panoplie |
| `.item-set-piece-check` | aucune occurrence | vérifier pièces panoplie |
| `.build-summary`, `.build-summary-list` | aucune occurrence | vérifier éventuel mode non monté |
| `.q-btn.q-btn--round.item-set-dialog-close` | les trois `item-set-dialog-close` sont désormais adaptateurs sans `round` | ne retirer qu'avec le CSS adjacent évalué |

## PROBABLEMENT MORT — ne pas supprimer sans runtime ciblé

- **129** classes CSS sans littéral hors CSS : beaucoup sont `q-*`, `tone-*`,
  `set-accent-*` ou des classes interpolées, donc une recherche texte ne suffit
  pas.
- Enregistrements `QBadge` et `QCheckbox` dans `main.ts` : aucun rendu direct
  retrouvé. Ils peuvent rester nécessaires à un composant chargé
  dynamiquement : preuve runtime manquante.
- Sélecteurs historiques de surfaces/overlays dans `style.css` : certains sont
  inactifs aujourd'hui, mais d'autres appartiennent à des workflows ouverts.

## INCERTAIN / À CONSERVER

| Élément | Pourquoi il ne faut pas le supprimer |
| --- | --- |
| `.liquid-cursor-orb` | invisible mais conservé par la façade émetteur historique |
| `data-liquid-*` / `data-frost-*` dans l'adaptateur | compatibilité explicite avec renderer legacy |
| variables `--window`, `--panel`, `--stroke`, etc. | 75 constantes forment deux palettes legacy, pas 75 composants indépendants |
| classes de palette panoplie/slots | associées à des couleurs résolues ou dynamique métier |
| sélecteurs Quasar | DOM/framework peut les injecter à runtime |

## Règle de nettoyage futur

1. isoler une famille explicitement fermée ;
2. tester recherche statique + workflow runtime ;
3. retirer le bloc minimal ;
4. relancer build, tests, validateurs, contrôles visuels si le rendu est touché ;
5. ne jamais utiliser ce rapport comme autorisation de suppression massive.
