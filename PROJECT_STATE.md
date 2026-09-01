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
- **Prochain jalon :** D3 Bonus Pano — composition interne, groupement et
  spacing. Sa première sous-décision est validée humainement :
  `icône → valeur → libellé`, `capacity-4` commune 30 px, signe dans cette piste,
  micro-gap dense commun et `% ` porté par le libellé selon le mapping actuel.
  Les autres décisions D3, puis D4–D5, restent ouvertes. La ligne d’effet
  consomme maintenant la micro-composition commune `dense-stat-line` en
  dense/capacity-4 ; l’icône 18 px et la piste 30 px sont validées
  perceptuellement. Le groupement/spacing restant, D4 largeur/wrap et D5
  accès vertical restent ouverts.

## Bloqueurs et décisions humaines

- Bonus Pano : D1 surface/états et D2 typographie/signes sont fermés après
  validation humaine Tauri sur les vraies cartes ; Negative a aussi été observé
  et validé. D3 groupement intérieur reste ouvert, sauf sa première
  sous-décision validée `icône → valeur → libellé`; D4 largeur/wrap et D5 accès
  vertical restent à décider. La composition reste non promue et non COVERED.
- Le garde-fou DEV Bonus Pano est conditionnel et désactivé par défaut ; il
  suspend Sync et l’updater pendant un comparatif sans modifier la résolution
  Git canonique du package UI.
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
