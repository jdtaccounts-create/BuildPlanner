# Matrice contrats ↔ certification ↔ couverture — 24 août 2026

> **Statut :** SNAPSHOT D'AUDIT NON CANONIQUE. `STABLE` décrit un contrat
> réutilisable ; `COVERED` décrit une occurrence BuildPlanner qui le consomme.
> L'un ne prouve jamais l'autre.

| Contrat STABLE | Registre | Design system / Catalog | Specimen catalogue | Runtime cert | Tests contractuels | `COVERED` BuildPlanner | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `liquid-panel` | oui | oui | oui, renderer réel requis | oui | packing/hash/geometry | non déclaratif | Cohérent ; moteur stable, intégration app legacy |
| `liquid-overlay` | oui | oui | oui, renderer réel requis | oui | packing/hash/geometry | non déclaratif | Cohérent ; overlays app legacy |
| `frost-panel` | oui | oui | oui | oui | mutation/certification | overview | Cohérent |
| `frost-overlay` | oui | oui | oui | oui | mutation/certification | non | Stable sans consommateur couvert déclaré |
| `frost-action` | oui | oui | icon, dense, destructive, text | oui | action/runtime | actions ciblées | Cohérent |
| `frost-field` | oui | oui | search + number dense | oui | field/runtime | search, allocation, niveau interne | Cohérent ; text non stable |
| `frost-compact-control` | oui | oui | base/stacked/selected | oui | compact/runtime | tags/classes | Cohérent |
| `frost-compact-rack` | oui | oui | rack passif | oui | runtime | filtres/classes | Cohérent ; `gender` retiré factuellement |
| `frost-tooltip` | oui | oui | tooltip simple | oui | runtime | portail tooltip simple | Cohérent ; a11y riche hors contrat |
| `dense-data` | oui | oui | hiérarchie dense | oui | runtime | panneaux statistiques | Cohérent |
| `frost-colored` | oui | oui | profils/états réels | oui | colored/slots/runtime | Exos + 16 Slots | Cohérent ; cartes panoplie exclues |
| `context-menu` | oui | oui | shell live | oui | geometry/runtime | menus rapides | Visuel couvert ; a11y menu ouverte |
| `menu-action` | oui | oui | lignes live | oui | action/runtime | menus contextuels | Visuel couvert ; composition menu a11y ouverte |
| `overlay-dialog` | oui | oui | contrat/template | oui | runtime | non | Stable sans migration app déclarative |
| `workspace-overlay` | oui | oui | contrat/template | oui | runtime | non | Stable sans migration app déclarative |

## Hors matrice STABLE

| Élément | Statut | Raison |
| --- | --- | --- |
| `item-card` | `EXPERIMENTAL` | Le chantier Item Card reste distinct malgré les Slots couverts. |
| Homme/Femme | `EXPERIMENTAL / À REVALIDER` | Support coloré émetteur, absent du rack neutre. |
| Coque Niveau composite | `LEGACY / À AUDITER` | Seule la valeur dense interne est couverte. |
| Cartes/panneaux panoplie | `EXPERIMENTAL / À REVALIDER` | Frost coloré ne couvre pas la composition métier. |
| Scrolls BuildPlanner | `DEFERRED` | Mesures provisoires, pas contrat universel. |

## Trous et limites documentés

1. Les tests de runtime certifient toutes les **15** entrées STABLE, mais les
   cinq contrats Liquid/overlay déclaratifs ne possèdent pas encore de
   consommateur BuildPlanner marqué `COVERED`. C'est attendu, pas une absence
   de test moteur.
2. `coveredContracts.ts` contient **14** occurrences consommateur, couvrant
   neuf familles de contrat distinctes. Il ne signifie pas que leurs parents
   ou workflows sont intégralement couverts.
3. Les certifications CSS/runtime ne déterminent pas l'a11y des menus,
   dialogues et tooltips ; cette couche est auditée séparément.
4. Le catalogue ne simule pas une matière Liquid différente : il indique
   explicitement lorsque l'intégration renderer est nécessaire.

## Corrections de cohérence apportées

- La matrice runtime et le status sont alignés sur les **15** entrées STABLE
  réellement présentes dans le registre.
- `gender` n'est plus annoncé comme variante STABLE du rack compact.
