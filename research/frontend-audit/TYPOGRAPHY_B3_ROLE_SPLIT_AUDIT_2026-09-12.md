# Typography B3 — séparation Heading / Data / Body / Compact

Date : 2026-09-12.
Statut : TEST VISUEL TEMPORAIRE, HUMAN_VALIDATION_REQUIRED.
Aucune promotion de rôle, de capacité ou de composition.

## Sources et périmètre

- BuildPlanner HEAD / origin/master : `648f9d29938776a2aecc1f7f10000d3b476d904d`.
- DofusCompanionUI consommée et HEAD local : `6c4c43407af0047df0036c42cd2a9941f646bc47`.
- Startup exécuté avec succès ; gouvernance et audits Typography Foundations / Candidate B lus.
- Mandat : comparer A et B3, pas résoudre le clipping Data ni les permissions de wrap Search S1 / effets d'arme.
- Aucune modification du Design System, des fichiers produit, de PROJECT_STATE ou de FRONTEND_IMPLEMENTATION_STATUS.
- Aucun sous-agent pour cette passe : mesures séquentielles A/B3 ; inventaire déjà disponible.

## Méthode et captures

Moteur Microsoft Edge 152.0.4191.66, headless, contexte neuf non persistant, DPR 1.
Application réelle servie sur `http://127.0.0.1:5175`, sans bridge Tauri.
Ce sont des captures navigateur de l'application, pas une certification optique WebView2/Tauri.

Données réelles du catalogue : équipement Daïgoro / Comte Harebourg, FM PA / PM,
tags, Allocation ; Search « Dofus », dont Dofusteuse, Cauchemar et Ébène.
Même équipement, même cadrage et même position de scroll entre A et B3.
Les quatre premières instances réelles de quick filter reçoivent temporairement
les valeurs `9 999`, `-9 999`, `0`, `120` via leurs props dans ce contexte isolé :
aucune modification des filtres qui pilotent les résultats.
Les arrière-plans Liquid restent animés ; aucune modification de leur recette.

Captures 1920×1040 :

- [A — panneaux](D:/Temp/BuildPlanner-typography-b3-2026-09-12/A-build.png)
- [B3 — panneaux](D:/Temp/BuildPlanner-typography-b3-2026-09-12/B3-build.png)
- [A — Search et quick filters](D:/Temp/BuildPlanner-typography-b3-2026-09-12/A-search.png)
- [B3 — Search et quick filters](D:/Temp/BuildPlanner-typography-b3-2026-09-12/B3-search.png)

Mesures complémentaires : 2560×1387 et 3840×2080.
Helper hors repo : `D:/Temp/BuildPlanner-typography-b3-2026-09-12/compare.cjs`.
Preuves détaillées dans ce même dossier : `measurements-{1920,2560,3840}.json`,
`summary.json` et paires de crops Prospection.

## A et B3

| Rôle | A réellement conservé | B3 à la référence 1920 |
|---|---|---|
| Heading | Titres 14/800 CSS → Roboto Black réel ; headings Search de section 12/700 existants | 14/900 Black ; mono 14, multiline 21 |
| Data lecture | 12/700 Bold | 14/700 Bold ; mono 14 |
| Body | 12/700 Bold ; mono 12 / multiline 18 | 12/500 Medium ; mono 12 / multiline 18 |
| Compact | 12/700 Bold ; mono 12 | 12/500 Medium ; mono 12 |

A est une capture sans override typographique : aucune « régularisation » des
headings de section existants. En B3, leur passage explicite 12/700/18 → 14/900/21
fait partie de l'hypothèse Heading demandée.

Faces contrôlées par CDP : Roboto-Bold, Roboto-Medium, Roboto-Black.
Aucune fonte importée. Aucun 600/650/800 demandé dans le candidat.
Le contrôle du champ natif Niveau ne renvoie pas de glyphes via
CSS.getPlatformFontsForNode ; son computed style est bien 12/500/12 et la face
Medium est prouvée sur Genre, les quick filters et le Body.

Compact est prioritaire sur le classement « numérique » :
Niveau, Genre, nom de build, Base/Parcho, textes PvM/PvP, quick filters.
Les valeurs en lecture, y compris FM et bonus d'équipement Allocation,
restent Data. Le lien C5 et les icônes sont exclus des overrides.

## Projection des métriques

Métriques physiques projetées indépendamment avec les fonctions Geometry existantes,
depuis les références ; aucune taille intermédiaire hardcodée par consumer.

| Largeur viewport | Heading mono / multi | Data mono | Body mono / multi | Compact mono |
|---|---|---|---|---|
| 1920 | 14/14 ; 14/21 | 14/14 | 12/12 ; 12/18 | 12/12 |
| 2560 | 19/19 ; 19/28 | 19/19 | 16/16 ; 16/24 | 16/16 |
| 3840 | 28/28 ; 28/42 | 28/28 | 24/24 ; 24/36 | 24/24 |

Aucune introduction de Data mono18. Aucun changement de permission de wrap.

## Data — capacités temporaires de lecture

Seules les capacités 4 et 5 des données en lecture sont projetées depuis les
candidats 36 et 44. Les capacités 3 / contrôles et quick filters restent inchangées.
Chaînes mesurées avec Roboto Bold, chiffres tabulaires et formatter fr-FR :
séparateur U+202F, signe négatif ASCII U+002D.

| Viewport | Chaîne | Largeur rendue | Piste projetée | Marge | Résultat |
|---|---|---:|---:|---:|---|
| 1920 | 9 999 | 33,875 | 36 | 2,125 | PASS |
| 1920 | -999 | 29,625 | 36 | 6,375 | PASS |
| 1920 | 99 999 | 41,90625 | 44 | 2,09375 | PASS |
| 1920 | -9 999 | 39,390625 | 44 | 4,609375 | PASS |
| 2560 | 9 999 | 45,96875 | 48 | 2,03125 | PASS |
| 2560 | 99 999 | 56,875 | 59 | 2,125 | PASS |
| 3840 | 9 999 | 67,75 | 72 | 4,25 | PASS |
| 3840 | 99 999 | 83,8125 | 88 | 4,1875 | PASS |

87 lignes Data de panneaux/Bonus + 40 S1 Search mesurées par variante/résolution :
aucun nouveau wrap ni overflow horizontal dans ces témoins.
Il ne s'agit pas d'une certification exhaustive du corpus.
À 1920, la plus petite marge des libellés nowrap des panneaux devient 27,75 px.
Les permissions de wrap S1 et armes restent ouvertes et inchangées.

## Compact — pistes intactes, Medium réel

| Viewport | Fonte rendue | Coque quick | Pistes icône / valeur | Largeur -9 999 | Marge |
|---|---|---|---|---:|---:|
| 1920 | 12/500/12 | 64×32 | 28 / 36 | 32,859375 | 3,140625 |
| 2560 | 16/500/16 | 85×43 | 37 / 48 | 43,8125 | 4,1875 |
| 3840 | 24/500/24 | 128×64 | 56 / 72 | 65,703125 | 6,296875 |

À 1920 : 0 = 6,828125 px ; 120 = 20,46875 px ; 9 999 = 28,78125 px.
Le passage Bold → Medium réduit -9 999 de 33,765625 à 32,859375 px.
Pas de modification 28/36 → autre partage.
Centrage conservé (`text-align:center`, `place-items:center`).
Les rectangles de texte, signe compris, restent dans la piste et la coque ;
aucun crop vertical/horizontal observé sur ces quatre témoins.
Exemple -9 999 à 1920 : piste x48..84/y100..132 ;
texte x49,5625..82,421875/y109..123.
Les fractions d'avance des glyphes ne sont pas des fractions de coque Geometry.

Base/Parcho : coque 48×32 conservée, largeur utile 30 px ;
999 en 12/500 = 20,46875 px, marge 9,53125 px.
Niveau et Genre restent 12/500/12 ; aucune promotion en Data14.
Aucune garantie d'enveloppe numérique illimitée : les quick filters ne deviennent
pas contractuellement bornés à ±9999 parce que ces témoins passent.

## Body — retours à la ligne réellement observés à 1920

| Texte | A lignes / hauteur | B3 lignes / hauteur |
|---|---|---|
| Dofusteuse | 6 / 108 px | 6 / 108 px |
| Cauchemar | 18 / 324 px | 17 / 306 px |
| Ébène | 16 / 288 px | 16 / 288 px |
| Émeraude (mesuré hors premier écran) | 8 / 144 px | 7 / 126 px |

Largeur de texte inchangée : 174 px sur ces cartes.
Même texte et même line-box18 ; seuls les glyphes Medium modifient certains wraps.
Aucune troncature, ellipsis ou modification de paragraphes.
Impression visuelle : Body moins lourd, descriptions plus distinctes des statistiques.

## Géométrie et Heading

Les hauteurs de panneaux à 1920 restent exactement :
Main124, Secondary102, Damage146, Resistance190, Allocation330, FM646, Tags376.
Les rows de stats restent 18 px (piste icône), avec line-box Data14 :
ne pas confondre hauteur de row et line-height typographique.
Allocation conserve ses lignes32 et ses champs ; Tags conserve ses contrôles32.
FM/Tags conservent leur espace vide du témoin : la typo ne remplit pas le panneau.

Les titres d'items existants Black et leurs line-boxes restent inchangés.
Les headings Search de section grandissent explicitement de 18 à 21 px.
Conséquence intrinsèque, sans modification de layout :
première rangée Search 549→555 px à 1920,
729→737 à 2560, 1096→1108 à 3840.
Cartes : largeurs192 / 256 / 384 conservées.
Le titre Bonus Daïgoro reste une ligne21 ; Comte Harebourg reste deux lignes42.
Son espace horizontal diminue légèrement car le compteur, classé Data, grandit.

0 fraction structurelle sur les rectangles de panneaux, stage, slots,
mini-slots, cartes, host Search et quick filters inventoriés aux trois résolutions.
Cette mesure n'est pas une certification de tous les descendants de l'application :
glyphes, alignements centrés internes et pistes max-content peuvent rester fractionnaires.

## Accents et clipping — aucune correction

REAL_CORPUS :

- 1920 B3 : aucune alerte de clipping sur les labels testés ; Prospection pixel-probe = 0.
- 2560 B3 Data19/700/19 : 16 occurrences / 11 libellés signalés par baseline + ink :
  Prospection, Critique, Sagesse, Intelligence, Agilité, Esquive PA, Esquive PM,
  % Critique, Ré Critique, Dommages, Do Critique.
- Prospection2560 : **4 pixels récupérés** en levant temporairement uniquement
  l'overflow du label pour une capture diagnostic ; preuve raster effective.
  A2560 = 0 pixel récupéré. Le problème persiste en B3.
- 3840 : Prospection A24/700 = 5 pixels récupérés, B3 Data28/700 = 10.
  Il existe donc aussi un cas de clipping préexistant en A à cette résolution.
- Les 16 alertes sont des indices ink/line-box ; seule Prospection fait ici
  l'objet du test raster comparatif précis. Ne pas présenter toutes comme
  16 défauts optiques certifiés.

EXTREME_PROBE :

- « É À Ç » 14/700/14 : ink16, baseline11, dépassement haut2 px.
- Ce stress test est distinct des textes réels affichés.
- Il ne vaut ni décision Data18 ni justification d'une correction globale.

## Comparaison perceptuelle — avis, pas validation humaine

- Data14 : chiffres et libellés nettement plus faciles à scanner ; panneaux plus
  denses optiquement, pas plus grands. La distinction avec les titres s'appuie
  davantage sur Black900 versus Bold700.
- Body12/500 : meilleur contraste de rôle avec Data, moins de « masse » textuelle ;
  Cauchemar respire sans élargissement de carte.
- Compact12/500 : reste lisible sur les captures à taille native ; états colorés et
  icônes conservent leur poids. Les nombres longs ne nécessitent plus le prototype
  d'élargissement des pistes.
- Heading14/900 : hiérarchie présente ; les headings de section Search deviennent
  plus insistants. À juger humainement, pas à promouvoir automatiquement.
- B3 paraît la candidate la plus cohérente pour cette séparation de rôles,
  sous réserve du clipping Data aux résolutions supérieures et du jugement humain.

## Validation, restauration et Git

- Aucun pageerror JavaScript, aucun overlay d'erreur Vite.
- Aucun nouveau message console/HTTP pendant A→B3.
- 57 erreurs console de chargement d'assets préexistantes à la scène,
  60 après ouverture Search : identiques entre A et B3 ; notamment anciens
  chemins stat-icons retournant404. Hors périmètre, pas corrigés.
- 0 changement des propriétés protégées (pigments, gaps/insets, bordures,
  rayons, focus, filtres, règles de wrap, alignement, chiffres tabulaires)
  et des dimensions d'icônes contrôlées.
- Styles, métriques et capacités runtime restaurés après chaque scène ;
  contrôles quick restaurés puis contexte isolé fermé, aux trois résolutions.
- Aucun override dans les fichiers produit ; le runtime 5175 n'a pas été patché.
- Pas de suite complète nécessaire : aucun produit intégré.
- Seul nouveau fichier repo : ce rapport facultatif autorisé.
- Roadmap et deux audits préexistants conservés byte-identical.
- UI inchangée ; staging vide ; aucun commit/push.

Hashes conservés :

- roadmap : `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`
- audit Foundations : `0475628EB2D55225BCFD57324F131122C3C11E449D121C160748122860F66C72`
- audit Capacity : `E7290087180BC97E5DFC96C04E655C3AC6550601DDF6B8D3EBFE6FA73B101AD7`

HUMAN_VALIDATION_REQUIRED = OUI.
