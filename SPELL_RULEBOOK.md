# Cahier des charges — catalogue et simulation des sorts

Ce document est la règle produit et technique de référence pour les cartes de
sort, leurs effets et les fiches d'invocation. Il complète
`DEVELOPMENT_HANDOFF.md` : lorsqu'une règle change ici, le code et les classes
déjà traitées doivent être ré-audités.

## Sources et méthode

- **DofusDB est l'unique source de données de jeu autorisée.** Ne pas compléter
  une information depuis un wiki, une vidéo ou un autre site sans validation
  explicite.
- L'interface consomme le catalogue local synchronisé. Aucun fallback HTTP ne
  doit être ajouté dans le rendu.
- Un effet est d'abord interprété génériquement à partir de son identifiant,
  de sa description DofusDB, de ses valeurs, de sa durée et de sa zone.
- Les sorts déclenchés doivent être résolus récursivement, avec protection
  contre les boucles. Leurs dégâts, retraits et déplacements font partie du
  sort lanceur.
- Une exception de classe n'est admise qu'après avoir constaté qu'une règle
  générique ne peut pas l'exprimer. Elle est alors ajoutée au catalogue ou à
  une table documentée, jamais cachée dans le composant.

## Ordre d'une carte de sort

1. En-tête : icône, nom, niveau d'obtention et boutons de rang.
2. Informations de lancer : coût, portée, relance, limites de lancers,
   critique, cumul, ligne/diagonale, ligne de vue et case libre/occupée.
3. Lignes de dégâts, vol de vie, soins et poisons, avec leurs conditions.
4. `DÉPLACEMENTS`, si le sort déplace une entité.
5. `INVOCATION`, si le sort invoque une entité consultable.
6. `BONUS / MALUS`, avec les bonus verts puis les malus rouges.

Une section absente ne laisse aucun séparateur ni espace vide.

## Informations de lancer

- La portée est affichée comme `min–max`, suivie de `(modifiable)` seulement
  lorsqu'elle est boostable.
- Une relance est affichée uniquement si elle existe.
- Les limites non renseignées/neutres ne sont pas affichées.
- Le rang est représenté par un bouton par rang ; le niveau visible est le
  niveau d'obtention du rang sélectionné.

## Calcul des dégâts directs

- Le mode `Base` conserve les jets DofusDB. Le mode `Calculés` utilise les
  statistiques du build réellement chargé pour chaque ligne élémentaire, y
  compris son jet critique. Les soins, poussées, renvois, pourcentages de PV
  et mécaniques conditionnelles qui ne sont pas encore simulables restent à
  leur jet de base : une valeur ne doit jamais être inventée.
- Pour une ligne directe, l'ordre est :
  `partie entière(jet × (100 + caractéristique élémentaire + puissance) / 100
  + dommages fixes élémentaires + dommages + dommages critiques si critique)`.
  La Force sert à la Terre et au Neutre, l’Intelligence au Feu, la Chance à
  l’Eau et l’Agilité à l’Air. « Meilleur élément » choisit la caractéristique
  la plus haute ; « pire élément » la plus basse.
- La future cible applique ensuite, dans cet ordre, ses résistances fixes de
  l’élément (et sa résistance critique en coup critique), puis sa résistance
  en pourcentage. Une résistance négative augmente les dégâts ; le résultat ne
  descend jamais sous zéro.
- Les multiplicateurs distincts se composent multiplicativement après les
  résistances : `% dommages aux sorts`, `% mêlée` ou `% distance`, bonus de
  dommages finaux et variations de dommages reçus. Deux états distincts de
  dommages reçus ne sont donc pas additionnés.
- Tant que la cible détaillée est reportée, le catalogue applique déjà les
  modificateurs offensifs du build : caractéristiques, puissance, dommages
  fixes, dommages critiques, `% sorts` et `% mêlée`/`% distance` selon la
  distance réglée dans le laboratoire. Les résistances et états temporaires de
  la cible restent à zéro jusqu’à la future prévisualisation.

## Dégâts, soins, poisons et conditions

- Une ligne de dégâts montre l'icône de son élément, le jet normal, puis le
  jet critique entre parenthèses : `26 à 29 (31 à 35)`.
- Le meilleur élément utilise son icône propre, pas une icône élémentaire au
  hasard.
- Le vol de vie, le soin et les dégâts de poussée utilisent leur propre icône.
  Lorsque DofusDB fournit une ligne de dégâts/vol et une ligne de soin
  distincte, elles restent séparées dans la carte ; le mot `(Vol)` ne figure
  jamais dans la carte courte. Cette règle est identique pour les sorts de
  personnage et les sorts d'invocation.
- L'effet de soin DofusDB `1109` est toujours un soin de PV max :
  `N % [icône PV] max`, précédé de l'icône de soin. Il ne doit jamais se
  réduire à un pourcentage isolé, quel que soit le sort ou la classe.
- Un poison affiche sa durée entre parenthèses, avec `tour.png` suivi du
  nombre de tours. La durée est celle de l'effet, jamais une durée supposée
  depuis la description.
- Les dégâts ou soins conditionnels restent affichés avec une condition courte
  et utile : état, charge, cible à `>= 50 % PV`, sobre/saoul, Téléfrag, etc.
- Les scénarios de charge produisent une ligne par valeur possible :
  `0 charge`, `1 charge`, etc. Les cas binaires sont `chargé` / `non chargé`.
- Les lignes identiques ne sont dédupliquées que lorsqu'elles sont réellement
  redondantes. Les lignes volontairement identiques mais appliquées à des zones
  distinctes (centre/extrémité d'un piège, par exemple) sont conservées et
  distinguées par leur condition.
- Les dégâts des glyphes et des pièges déclenchés sont des dégâts du sort : ils
  ne disparaissent pas parce qu'ils sont portés par un sort déclenché.

## Valeurs, pourcentages et durée

- Une valeur brute n'est jamais affichée seule. `20` devient par exemple
  `- 20 % Dommages infligés`, `+ 20 Puissance`, ou est retirée si son sens ne
  peut pas encore être établi.
- Les pourcentages comportent toujours un espace avant `%` : `+ 10 %`,
  `- 2 %`, `50 % des dommages occasionnés en soins`.
- Les signes sont toujours suivis d'une espace : `+ 2 PM`, `- 2 PO`.
- Les durées sont ajoutées entre parenthèses après la ligne, avec l'icône
  `tour.png` puis le nombre de tours. Cela couvre bonus, malus, poisons,
  érosion et retrait quand la durée appartient réellement à l'effet.
- Exception glyphes : le retrait appliqué par une glyphe ne reçoit pas la
  durée de vie de la glyphe. Il cesse lorsque la cible sort de la zone.

## Bonus / malus

- Les effets positifs sur le lanceur ou ses alliés sont des **bonus**, verts.
- Les effets négatifs appliqués à une cible ennemie sont des **malus**, rouges.
- Les vols de caractéristiques sont représentés deux fois quand cela est
  pertinent : bonus pour le lanceur, malus pour la cible.
- Les effets conditionnels restent dans la liste : la condition est affichée,
  elle ne sert pas à les masquer.
             - Les bonus quantifiables affichent toujours leur valeur : caractéristiques,
               PA/PM/PO, fuite, tacle, résistances, dommages finaux, dommages reçus,
               dommages infligés, soins reçus, etc.
             - Une baisse de `Dommages reçus` sur le lanceur ou un allié est un **bonus**
               vert, même si sa valeur porte un signe `-` (ex. `- 50 % Dommages reçus`).
               Une hausse appliquée à l'ennemi reste un malus rouge.
- Les variations de soins reçus sont conservées et explicites : par exemple
  `+ 15 % Soins reçus` ou `- 25 % Soins reçus`. Elles suivent les mêmes règles
  de couleur, de signe et de durée que les autres bonus/malus et utilisent
  systématiquement `soinRecu.png`.
- Les bonus aléatoires qui diffèrent au critique conservent le format du jet de
  dégâts : `+ 3 à 18 (21) Critique`, avec la valeur critique entre parenthèses.
- Les gains de bouclier sont conservés : `+ N points de bouclier` ou
  `+ N % du niveau en bouclier`, avec leur durée lorsque DofusDB la fournit.
- Les effets à conserver sont ceux utiles au futur calculateur. Sont exclus
  tant qu'ils n'ont pas de logique de simulation : invisibilité, intaclable,
  dérobade, invulnérabilité, interception de dégâts, pesanteur et états
  comparables.
- Les réductions de soins reçus sont exclues. Les soins rendus par le sort ou
  le vol de vie restent, eux, des lignes de combat.

## Retrait, érosion et désenvoûtement

- Retrait PA, PM, PO et retrait de durée d'envoûtements sont des **malus**,
  rouges, dans `BONUS / MALUS`, jamais des dégâts.
- Format : `- 2 PM`, `- 3 PO`, `- 1 tour d'envoûtements`, avec l'icône adaptée.
  Le désenvoûtement et les durées emploient `tour.png`; les bonus/malus
  d'Esquive PA et PM emploient respectivement `esquivePA.png` et
  `esquivePM.png`.
- L'érosion est une ligne dédiée avec son icône et son pourcentage :
  `+ 13 % Érosion` ou `- 13 % Érosion` selon l'effet DofusDB.
- Retrait, érosion et malus de statistiques reçoivent leur durée lorsqu'elle
  est portée par l'effet ; ils suivent l'exception des glyphes ci-dessus.

## Déplacements

- Afficher tous les déplacements directs et déclenchés : téléportation,
  poussée, attraction, échange de positions et retours de position. Une cible
  déplacée emploie `Repousse` ou `Attire` ; lorsque le lanceur se déplace de
  lui-même, employer `Recul` ou `Avance`.
- Une poussée/attraction indique son nombre de cases.
- Les lignes identiques sont dédupliquées. La résolution ne doit pas traverser
  deux fois le même sort déclenché.
- Les déplacements ne sont ni des dégâts ni des bonus/malus : ils restent dans
  leur propre section `DÉPLACEMENTS`.
- Référentiel d'icônes de déplacement validé sur Féca et Sram, à réutiliser
  dans toute l'application jusqu'à nouvel asset : téléportation `open_with`,
  poussée `keyboard_double_arrow_right`, attraction
  `keyboard_double_arrow_left`, échange `swap_horiz`, retour de position
  `history`.

## Référentiel de rendu — exemples canoniques du catalogue

Cette section est le **nuancier fonctionnel** à consulter avant toute nouvelle
interprétation d'effet. Elle résume les familles actuellement rencontrées dans
la bibliothèque entière ; un exemple est associé à un sort existant afin que la
syntaxe, la section, la couleur et l'icône restent stables. `N` représente la
valeur DofusDB du rang affiché, sans changer la forme de la ligne.

### DÉGÂTS / SOINS — texte blanc

| Famille | Forme affichée | Icône | Exemple du catalogue |
|---|---|---|---|
| Dégâts élémentaires | `26 à 29 (31 à 35)` | Élément correspondant (`terre.png`, `feu.png`, `eau.png`, `air.png`, `neutre.png`) | Truanderie (Sram) |
| Meilleur/pire élément | `N à N (N à N)` | `multiElement.png` | Ventripoussée (Ventrile) |
| Soin direct | `N à N (N à N)` | `soin.png` | Sorts d'Osamodas qui soignent directement |
| Poison | `N à N (N à N) (tour N)` | Élément du poison, puis `tour.png` dans les parenthèses | Arsenic, Toxines, Injection toxique (Sram) |
| Soin indexé sur les dégâts causés | `Soin : N % des dommages occasionnés` | `soin.png` | Poisse, Montée de sève, sorts de l'Épée vorace |
| Dégâts indexés sur les PV | `N % [PV] restants du lanceur`, `N % [PV] max du lanceur` ou `N % [érosion] du lanceur` | `pv.png` ou `erosion.png` comme valeur intégrée | Transfusion, Châtiment, Punition (Sacrieur) |
| Dégâts conditionnels | Intertitre court puis ligne : `Cible >= 50 % PV :` | Icône de la ligne de dégâts | Attaque/Piège mortel (Sram) |
| Charge simple | `Non chargé :` puis `Chargé :` | Icône de la ligne de dégâts | Colère de Iop, Épée du destin |
| Charges multiples | `0 charge :`, `1 charge :`, etc. | Icône de la ligne de dégâts | Piège funeste, Fureur |
| État | `Saoul :`, `Sobre :`, `État 0 :`, etc. | Icône de la ligne de dégâts | Pandawa, Ouginak |
| Cibles dans une zone | `1 ennemi dans la zone :`, etc. | Icône de la ligne de dégâts | Tumulte, Rayon obscur |
| Cible invocation | Ligne de base, puis ligne renforcée `(Invocation)` | Icône de la ligne de dégâts | Péremption, Remblai |
| Deux occurrences réelles | Deux lignes identiques conservées | Icône de la ligne de dégâts | Aiguille, Flèche détonante, Neuf vies |

Les parenthèses de ces lignes sont réservées à la durée. Aucun `(Vol)`,
`(Soin)` ou texte de mécanisme ne s'y ajoute dans la vue courte.

### BONUS / MALUS — statistiques et modificateurs

| Famille | Forme affichée | Couleur | Icône | Exemple du catalogue |
|---|---|---|---|---|
| Caractéristique élémentaire | `+ N Force`, `+ N Intelligence`, `+ N Chance`, `+ N Agilité` | Vert pour lanceur/allié, rouge pour cible | `terre.png`, `feu.png`, `eau.png`, `air.png` | Vols du Sram, Mot alchimique |
| Puissance | `+ N Puissance` | Vert / rouge selon le destinataire | `puissance.png` | Truanderie |
| Vitalité / PV max | `+ N Vitalité` ; `- N % [PV] max` | Vert / rouge | `pv.png` | Berserk, Libation |
| PA, PM, PO | `+ N PA`, `- N PM`, `+ N PO` | Vert / rouge | `pa.png`, `pm.png`, `po.png` | Manigance, La Fourbe |
| Fuite / Tacle | `+ N Fuite`, `- N Tacle` | Vert / rouge | `fuite.png`, `tacle.png` | Manigance, Défense du Féca |
| Critique | `+ N Critique` ou `+ N à N (N) Critique` | Vert / rouge | `critique.png` | Yams, Kraps |
| Dommages fixes | `+ N Dommages` | Vert / rouge | `dommages.png` | Manigance |
| Dommages critiques | `+ N Dommages Critiques` | Vert / rouge | `dmgCritique.png` | Belote |
| Dommages de poussée | `+ N Dommages Poussée` | Vert / rouge | `dmgPoussee.png` | Bocciara |
| Dommages finaux | `+ N % Dommages finaux` | Vert / rouge | `dmgEnvoyes.png` | Pâturage |
| Dommages aux sorts | `+ N % Dommages aux sorts` | Vert / rouge | `dmgSort.png` | Berserk |
| Dommages mêlée/distance/armes | `+ N % Dommages mêlée` (même structure pour les autres) | Vert / rouge | `dmgMelee.png`, `dmgDistance.png`, `dmgArme.png` | Effets DofusDB correspondants |
| Dommages reçus | `- N % Dommages reçus` ou `+ N % Dommages reçus` | **Vert** si le lanceur/allié en reçoit moins ; **rouge** si l'ennemi en reçoit plus | `dmgRecus.png` | Rempart, Seconde chance, Marque mortuaire |
| Dommages infligés | `- N % Dommages infligés` | Rouge si appliqué à l'ennemi | `dmgEnvoyes.png` | Prairie, Typhon |
| Soins reçus | `+ N % Soins reçus` ou `- N % Soins reçus` | Vert / rouge selon le destinataire et l'effet | `soinRecu.png` | Griffes du Chtigre, Blakjak |
| Soin sur l'attaquant | `Soin sur l'attaquant : N % des dommages (tour N)` | Vert | `soin.png` | Serres du Vautour, Guet-apens |
| Bouclier plat | `+ N Bouclier (tour N)` | Vert | `bouclier.png` | Boucliers directs |
| Bouclier sur niveau | `+ N % du niveau (tour N)` | Vert | `bouclier.png` | Toison d'Or, Fermentation, Scaphandre |
| Bouclier sur PV max | `+ N % [PV] max (tour N)` | Vert | `bouclier.png`, puis `pv.png` | Couronne d'épines, Pilori |
| Résistances élémentaires | `+ N % Résistances Feu` (même forme pour les cinq éléments) | Vert / rouge | Toujours `resMultiElement.png` | Armures et glyphes Féca |
| Résistance critique/poussée/mêlée/distance | `+ N % Résistances Critiques` (même forme) | Vert / rouge | Icône spécialisée correspondante | Buffs Féca |
| Esquive PA/PM | `+ N Esquive PA` / `+ N Esquive PM` | Vert / rouge | `esquivePA.png`, `esquivePM.png` | Effets DofusDB correspondants |
| Érosion | `+ N % Érosion` / `- N % Érosion` | Vert / rouge selon la cible et le sens | `erosion.png` | Vindicte, Marque mortuaire |
| Renvoi | `Dommages : N % des dommages finaux subis (tour N)` | Toujours rouge | `renvoi.png` | Fétiches calcinés, Massacre, Couronne d'épines, Orgueil |

### Retraits, déplacements et invocation

| Famille | Section / forme | Couleur | Icône | Exemple du catalogue |
|---|---|---|---|---|
| Retrait PA/PM/PO | `BONUS / MALUS` : `- N PA`, `- N PM`, `- N PO` | Rouge | `pa.png`, `pm.png`, `po.png` | Calamité, Désolation |
| Retrait de statistique | `BONUS / MALUS` : `- N Force`, etc. | Rouge | Icône de la statistique | Quatre premiers sorts Féca, vols Sram |
| Retrait de durée | `BONUS / MALUS` : `- N tours d'envoûtements` | Rouge | `tour.png` | Libation, Armada |
| Retrait de résistances poussée | `BONUS / MALUS` : `- N Résistances Poussée` | Rouge | `resPoussee.png` | Effraction |
| Téléportation | `DÉPLACEMENTS` : `Téléporte` | Bleu | `open_with` | Projection |
| Poussée / attraction de cible | `DÉPLACEMENTS` : `Repousse N cases` / `Attire N cases` | Bleu | `keyboard_double_arrow_right` / `keyboard_double_arrow_left` | Intimidation, Liens du Sang |
| Mouvement du lanceur | `DÉPLACEMENTS` : `Recul N cases` / `Avance N cases` | Bleu | Icône de poussée/attraction validée | Déplacements personnels |
| Échange / retour | `DÉPLACEMENTS` : `Échange de positions` / `Téléporte à la position précédente` | Bleu | `swap_horiz` / `history` | Pénitence, retours Xélor |
| Invocation | `INVOCATION` : `Invoque : Nom` | Texte normal, nom violet cliquable | `groups` | Double, Harponneuse, La Surpuissante |

### Règles transversales non négociables

- Les nombres bruts (`20`, `20 %`) ne sortent jamais seuls : une stat, une
  cible ou un contexte doit les qualifier ; sinon l'effet reste à traiter.
- Une ligne n'est jamais dédupliquée avant d'avoir vérifié qu'elle n'exprime
  pas un impact, un déclenchement, une case ou un tour distinct.
- Bonus/malus, retrait, érosion, poison et soin temporaire portent la durée
  uniquement lorsque celle-ci décrit l'effet lui-même, sous la forme
  `(tour N)` avec `tour.png`.
- Le même format, la même couleur et la même icône s'appliquent aux sorts de
  personnage et aux sorts des invocations.

## Cibles particulières

- Quand DofusDB fournit une ligne de dégâts de base et une ligne augmentée
  explicitement réservée aux invocations, la première reste sans parenthèse et
  la seconde affiche `(Invocation)`. Ne jamais ajouter `(Cible)` à la ligne de
  base. Cette règle couvre notamment Péremption, Remblai, Obsolescence,
  Banqueroute et Concentration.
- Les effets de type `Soin sur l'attaquant` sont des bonus temporaires. Ils
  figurent dans `BONUS / MALUS` partout sous la forme
  `Soin sur l'attaquant : N % des dommages`, avec l'icône locale `soin.png`
  et leur durée éventuelle.

## Invocations

- Toute invocation affiche `Invoque : Nom` dans la carte ; le nom ouvre la
  fiche dédiée de l'entité dans une fenêtre modale.
- La fiche d'invocation est une carte centrée sur fond flouté, comme les
  détails d'équipement. Elle ne réserve donc aucun panneau permanent dans le
  catalogue ; le clic sur le fond la ferme.
- Une invocation peut elle-même invoquer une autre entité. Cette seconde
  invocation reste affichée dans la carte de sort de l'entité intermédiaire et
  ouvre à son tour sa fiche locale (ex. Surpuissante → Fourbe) ; la
  synchronisation récupère donc récursivement ces profils.
- La fiche utilise l'icône et le nom du sort qui invoque, puis les
  caractéristiques utiles de l'entité. Elle ne répète pas la description du
  sort.
- Les stats explicitement héritées (notamment Double et Comploteur) sont
  calculées depuis le build réellement chargé, jamais depuis des valeurs
  génériques. Les autres fiches utilisent leurs données d'entité tant que leur
  règle de combat particulière n'est pas établie.
- Pour les invocations issues d'une entité, la valeur de vie de son grade est
  un pourcentage des PV de base du lanceur :
  `floor((50 + 5 × niveau) × valeur_de_vie / 100)`. Elle n'hérite donc ni de
  la Vitalité, ni des PV du stuff. Cette règle est validée sur les quatre
  tourelles Steamer au niveau 199 (`1 045 × 180 % = 1 881 PV`) ainsi que sur
  le Masque Grimaçant Zobal (`100 %`), les deux épées Sacrieur (`120 %`) et le
  Golem Huppermage (`110 %`) au niveau 200.

### Sorts spéciaux des tourelles Steamer

- Les sorts spéciaux référencés par l'effet DofusDB `2794` sont affichés comme
  troisième sort directement dans la fiche de leur tourelle.
- Leur rang agrégateur DofusDB contient les effets de tous les rangs de la
  tourelle. Il ne doit jamais être rendu tel quel : la fiche sélectionne le
  rang identique à celui du sort qui a invoqué la tourelle.
- Correspondances : Harponneuse → Armada, Foreuse → Excavation, Gardienne →
  Intervention, Bathyscaphe → Décompression, Chalutier → Mortier,
  Tactirelle → Écoutille.
- Le panneau d'entité conserve : PdV, PA, PM, PO, fuite, tacle et les cinq
  résistances plates et en pourcentage. Les icônes et valeurs sont alignées
  par colonne, indépendamment de la largeur de la valeur.
- Les boutons en haut à droite d'une fiche d'invocation représentent toujours
  les grades du **sort qui invoque**, jamais la liste brute des grades du
  monstre. Seuls les `n` premiers grades de l'entité sont pertinents, `n` étant
  le nombre de rangs distincts du sort qui l'invoque ; les grades bruts
  supplémentaires sont des vestiges de l'ancien système à six niveaux. Chaque
  rang du sort est relié au grade de l'entité référencé par son effet
  d'invocation : les statistiques et les sorts suivent donc le bon niveau. Le
  titre reste ainsi seul à côté de l'icône. Une invocation générique sans grade
  propre n'en reçoit pas : Double et Comploteur sont dans ce cas.
- Les invocations à données propres (Osamodas, Enutrof, etc.) sont reliées à
  leur entité DofusDB et à ses grades ; leurs statistiques affichées suivent
  la règle de combat ci-dessus, sans héritage arbitraire du stuff du lanceur.
- Les coefficients `characRatios` sont conservés dans le catalogue. Le client
  Dofus les relie aux formules de progression des monstres, et non à un simple
  héritage des caractéristiques du lanceur. Ne jamais calculer
  `coefficient / 100 × caractéristique du lanceur` : cette hypothèse donne des
  PV incompatibles avec le jeu pour le Masque Grimaçant. Une entité sans règle
  de combat confirmée garde une fiche indicative ; aucune progression générique
  ne doit lui être inventée.
- Le catalogue local des invocations est généré par
  `scripts/sync-summon-catalog.mjs`. Il lit les entités et leurs sorts depuis
  DofusDB puis les conserve dans `src/data/generated/summonCatalog.ts` : le
  rendu n'effectue jamais de requête réseau.
- Les cartes de sorts d'invocation réutilisent le même moteur de dégâts,
  déplacements, retraits et bonus/malus que les cartes de personnage. Une
  règle ajoutée au moteur s'applique donc aussi aux invocations lors de la
  prochaine synchronisation, y compris les intertitres de condition et les
  parenthèses réservées à la seule durée.
            - Lorsqu'un sort possède une ligne de vol de vie et une ligne de soin, les deux
              lignes restent affichées dans `DÉGÂTS / SOINS`. Leurs icônes indiquent leur
              nature ; la carte courte ne leur ajoute pas de libellé entre parenthèses.

## Présentation et rythme visuel

- La marge structurelle canonique est `--scroll-edge`, soit **14 px**.
- Dans la fiche d'invocation, l'icône est à 14 px du bord gauche et haut ; le
  nom est séparé de l'icône par 14 px ; l'icône, le séparateur, le titre de
  section et le panneau de statistiques suivent ce même rythme visible.
- Les grades des cartes du panneau central sont aussi ancrés en haut à droite,
  à la même marge que leur icône. Sur une carte trop étroite, le nom et le
  niveau passent sous la ligne icône/grades afin de ne pas être comprimés.
- Chaque séparation de section suit la séquence : **14 px après le contenu**,
  séparateur, **14 px avant le titre**, puis **14 px avant le contenu**.
- Pour faciliter les tests, tous les sorts de la classe active sont cochés par
  défaut au chargement et lors d'un changement de classe.
- Le bandeau de classes n'affiche que les icônes ; le nom reste disponible au
  survol. Un changement de classe replace toujours la galerie au tout début.
- La galerie centrale conserve quatre colonnes et se lit par lignes. Son ordre
  source est celui des **quatre colonnes physiques d'icônes** du panneau
  gauche : remplir verticalement toute la première, puis la deuxième, la
  troisième et la quatrième. Les deux variantes d'une même paire ne doivent
  donc pas être placées côte à côte dans la galerie par défaut.
- Les hauteurs de ligne des titres doivent être explicites : aucune règle
  globale ne doit créer du vide artificiel dans le panneau.
- Les espacements compacts à l'intérieur d'un groupe de statistiques peuvent
  être inférieurs à 14 px : ils représentent une même information, pas une
  nouvelle section.
- Toutes les icônes proviennent des assets locaux du jeu/DofusDB déjà intégrés
  à l'application ; les alignements spécifiques d'illustration sont centralisés
  et non corrigés sort par sort.

## Cas de dégâts conditionnels et libellés

- Les références riches DofusDB dans une description (`{{spell,…}}` et les
  balises `color`) sont réduites à leur libellé lisible dans toutes les
  infobulles et fiches.
- Une infobulle de description est toujours au-dessus de la modale
  d'invocation et de son fond flouté ; elle ne doit jamais être floutée ni
  passer derrière la carte qu'elle décrit.
- Un sort à une seule charge utilise toujours `Non chargé` puis `Chargé` ; les
  compteurs réels de plusieurs charges restent numériques.
- Les dégâts dépendant des PM restants gardent une seule ligne conditionnelle,
  avec `(%` suivi de la petite icône PM puis `restants)`, sans dupliquer la
  carte pour chaque valeur de PM.
- Les dégâts qui montent selon des entités indiquent directement la condition
  (`N cible(s) Téléfrag`, `N ennemi(s) dans la zone`) au lieu de parler de
  charges.
            - Les **charges**, états exclusifs (Saoul/Sobre, rage, etc.) et conditions qui
              changent directement le résultat (seuil de PV, cible avec bouclier,
              Téléfrag, position dans la zone, invocation…) sont des intertitres de lignes,
              par exemple `1 charge :` puis ses effets. Ils ne sont jamais répétés entre
              parenthèses sur chaque valeur.
            - Les parenthèses de la carte catalogue sont réservées à la **durée** avec
              `tour.png`. `Vol`, `Soin` et les précisions de mécanique ne sont pas répétés
              dans cette vue courte : ils pourront rejoindre la future fiche détaillée du
              sort.
- Les bonus et malus de résistances élémentaires emploient tous
  `resMultiElement.png`. Les résistances critiques, poussée, mêlée et distance
  conservent leur icône spécialisée.
- Les renvois de dégâts sont des effets temporaires : ils figurent dans
  `BONUS / MALUS`, jamais dans `DÉGÂTS / SOINS`, avec `renvoi.png` et le
  format `Dommages : 30 % des dommages finaux subis`. Ils sont toujours
  présentés comme un malus rouge, y compris lorsqu'ils sont appliqués au
  lanceur ou à un allié : ce ne sont pas des statistiques bénéfiques.
- Les dégâts proportionnels aux PV du lanceur restent des dégâts, sans
  parenthèses : `10 % [icône PV] restants du lanceur`,
  `35 % [icône PV] max du lanceur` ou `35 % [icône érosion] du lanceur`.
  Ne pas les confondre avec une statistique ou un bonus de vitalité.
- Un soin calculé sur les dommages occasionnés est une ligne blanche de
  `DÉGÂTS / SOINS` : `Soin : 50 % des dommages occasionnés`, avec l'icône de
  soin. Il ne rejoint jamais `BONUS / MALUS`, réservé aux états temporaires
  tels que Guet-apens.
- Les boucliers à pourcentage de PV s'affichent avec la valeur puis l'icône
  PV et `max` (`25 % [icône PV] max`). Une baisse de PV max est un malus rouge
  selon le même format (`- 30 % [icône PV] max`).
- L'effet DofusDB `1020` (« Bouclier ») est un pourcentage du **niveau du
  lanceur**, et non un montant fixe : `240 % du niveau`. Toison d'Or,
  Fermentation, Botte, Roublardise, Ruse, Scaphandre et Blindage suivent cette
  même règle. Les boucliers réellement indexés sur les PV max conservent leur
  format dédié : `25 % [icône PV] max`.
- Un vol de caractéristique affiche toujours ses deux conséquences séparées :
  le bonus vert pour le lanceur et le malus rouge pour la cible. La carte ne
  résume donc jamais ce mécanisme par le mot générique « vol ».
- Le vol de portée suit cette même règle : gain de PO vert pour le lanceur et
  retrait de PO rouge pour la cible. Un effet `+ PO` ordinaire ne devient pas
  un vol sans une seconde ligne de retrait associée.
- Dans un détail entre parenthèses, l'icône de durée suit immédiatement la
  parenthèse ouvrante, sans espace textuel ni marge CSS artificielle. La
  valeur de durée conserve ensuite son espacement compact avec l'icône.
- Les descriptions DofusDB conservent leurs retours à la ligne ; une nouvelle
  phrase n'est jamais remplacée par un séparateur « . » dans l'infobulle.

## Procédure d'extension par classe

1. Parcourir la classe entière avec les règles ci-dessus.
2. Corriger d'abord le moteur générique lorsqu'un effet est mal classé ou mal
   formaté partout.
3. Recenser les anomalies restantes avec le sort, le niveau, l'effet DofusDB,
   le rendu attendu et la raison de l'exception.
4. Ajouter une règle ciblée seulement pour ces anomalies.
5. Repasser toutes les classes déjà traitées après chaque nouvelle règle
   générique.
6. Ajouter à `SPELL_IN_GAME_CHECKLIST.md` chaque durée ou comportement que
   DofusDB ne permet pas de confirmer directement, avant de valider la classe.
7. Dès qu'une vérification en jeu révèle une règle réutilisable, l'ajouter ici
   puis ré-auditer les classes déjà parcourues.

Le but est un système homogène ; une classe ne doit jamais devenir un ensemble
de textes écrits à la main.

## Vérifications en jeu en attente

Les durées qu'aucune ligne DofusDB ne permet de confirmer directement sont
centralisées dans `SPELL_IN_GAME_CHECKLIST.md`, classées par classe. Ce registre
doit être mis à jour avant de considérer un complément manuel comme validé.
