# Rapport d'audit — catalogue de sorts

> Archive d'audit. Pour le travail actif, utiliser `ROADMAP.md`,
> `SPELL_IN_GAME_CHECKLIST.md` et `SPELL_FOLLOWUP_ISSUES.md`.

Audit exécuté sur le snapshot local DofusDB du 27 juillet 2026, complété par
la passe Eliotrope / Huppermage / Ouginak / Forgelance du 29 juillet 2026.

## Couverture appliquée

- 19 classes, 1 672 entrées de sorts de classe (88 par classe, variantes
  comprises dans la présentation), parcourues par le même moteur.
- Les dégâts, soins, vol de vie, retraits, érosion et déplacements des sorts
  déclenchés remontent désormais de façon récursive, avec protection contre les
  boucles et déduplication sur l'effet réellement identique.
- Les effets de combat au libellé non standard sont reconnus : dégâts fondés
  sur les PV, meilleur/pire élément, soins liés aux dommages et dégâts subis.
  Ils ne peuvent donc plus être interprétés comme un mystérieux `20` ou `20 %`.
- Les bonus/malus automatiques couvrent maintenant aussi les effets déclenchés.
  Les valeurs et le `%` sont explicitement formatés, avec les nouvelles icônes
  locales PA, esquive PA/PM, retrait PA/PM, vitalité, dommages mêlée/distance/
  critiques/sorts/armes et résistances élémentaires/critiques.
- Le lancer Pandawa (effet 51) est classé dans les déplacements. Il utilise
  provisoirement l'icône neutre de déplacement `open_with` : aucune icône de
  lancer dédiée n'est encore validée dans le référentiel visuel.
- Les 77 invocations détectées (effets 181, 405, 1008, 1011 et 2796) et leurs
  105 sorts propres sont stockés localement. Leurs cartes passent maintenant
  par le même rendu de dégâts, déplacements, bonus et malus que les sorts des
  personnages.
- La passe des quatre dernières classes a corrigé au niveau du moteur : les
  soins `1109` en `% PV max`, la résistance multi (`resMultiElement.png`),
  les deux côtés du vol de PO, les réductions de dommages reçus des Forgelances
  et les dégâts par entité au contact de Muselière et Dépouille.

## Durées à vérifier en jeu

Les poisons explicitement décrits par DofusDB mais dont l'effet de dégâts est
à durée `0` ont été ajoutés à `SPELL_IN_GAME_CHECKLIST.md` : Épidémie, Aiguille,
Flèche Harcelante, Flèche Tyrannique, les cinq poisons Sadida, Distillation,
Affliction, Extinction et Vertèbre. Les cas déjà connus Sram/Féca/Osamodas ont
été conservés.

## Points qui restent volontairement non inventés

- 27 entités d'invocation n'ont aucun sort propre dans la fiche DofusDB
  actuelle (balises, bombes, arbres, tonneaux, Égide, Pavois, etc.). Le panneau
  affiche leurs statistiques, mais ne fabrique pas une section de sorts vide.
- Les effets dépendants d'un état, d'un portail Eliotrope, d'un réseau de
  bombes Roublard, d'un tirage Écaflip ou d'une interaction de carte complexe
  restent affichés seulement quand leur valeur brute est certaine. Le calcul
  contextuel sera traité dans une phase dédiée ; aucune ligne fictive n'a été
  ajoutée pour les remplacer.
- Quand DofusDB expose une valeur sans cible explicite, le moteur ne déduit pas
  arbitrairement s'il s'agit du lanceur, d'un allié ou d'un ennemi. Ces rares
  comportements doivent être ajoutés au catalogue ciblé après validation en
  jeu, plutôt que de risquer un bonus/malus inversé.
- Les effets internes `2794` ne sont pas encore suivis par le synchroniseur.
  Cela concerne les tourelles Steamer, certaines runes Huppermage et les sorts
  Forgelance listés dans `SPELL_IN_GAME_CHECKLIST.md`. Leurs lignes certaines
  restent affichées ; seul le comportement interne non résolu est différé.

## Icônes

Toutes les statistiques nouvellement rencontrées dans cette passe possèdent un
asset local DofusDB et sont désormais mappées. Il n'y a pas de nouvelle icône
de statistique à rechercher. Le seul visuel provisoire est celui du lancer,
signalé ci-dessus.
