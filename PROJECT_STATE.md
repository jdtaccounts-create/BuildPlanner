# État actif — BuildPlanner

> **Mis à jour :** 31 août 2026. Ce fichier est le bâton de relais : il décrit
> l'état actif, pas l'historique détaillé ni le contrat de design.

## Reprise immédiate

- **Phase produit :** Phase 1 — conformité frontend BuildPlanner.
- **Dernier jalon certifié :** les sept compositions Frost latérales et le
  dialogue Conditions disposent de preuves BuildPlanner actuelles ; voir
  [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
- **Chantier ouvert :** Bonus Pano. L'audit du 30 août est complet sur son
  périmètre déterministe, mais la composition reste non promue.
- **Prochain jalon :** décision humaine sur D1–D5 de Bonus Pano, puis seulement
  la migration conforme, les mesures et l'audit de clôture qui en découlent.

## Bloqueurs et décisions humaines

- Bonus Pano : surface/états, typographie et sens du signe, groupement
  intérieur, largeur/wrap et stratégie d'accès vertical restent à décider.
- Le pont DEV local de comparaison de surface UI est conditionnel et désactivé
  par défaut. Il ne devient pas une voie de consommation admise sans décision
  humaine explicite ; ne pas le généraliser.
- Ne pas commencer les minima natifs de fenêtre avant les décisions Bonus Pano.

## Lire pour ce chantier

1. [AGENTS.md](AGENTS.md), puis `npm run agent:startup`.
2. Ce fichier et [BUILDPLANNER_PRODUCT_ROADMAP.md](BUILDPLANNER_PRODUCT_ROADMAP.md).
3. Les documents UI communs dans l'ordre imposé par `AGENTS.md`.
4. [FRONTEND_IMPLEMENTATION_STATUS.md](FRONTEND_IMPLEMENTATION_STATUS.md).
5. [BONUS_PANO_AUDIT_2026-08-30.md](research/frontend-audit/BONUS_PANO_AUDIT_2026-08-30.md), puis le code et les tests qu'il cite.

## Frontières à ne pas franchir

- Le package commun est consommé via `@dofus-companion/ui` ; `package.json` et
  `package-lock.json` sont l'autorité de sa version et de son SHA.
- Sync, QuestPlanner, le renderer et le Launcher sont hors périmètre de Bonus
  Pano et de la reprise frontend courante.
- Une valeur historique, une baseline ou un précédent rendu n'est pas une
  autorisation de créer un token, une variante ou une promotion COVERED.

Quand ce point de reprise change, mettre à jour ce fichier dans la même passe
que le statut spécialisé, les validations et le commit correspondant.
