# Typography B4 — Data utilise la line-box dense disponible

Date : 2026-09-12.
Statut : PROTOTYPE TEMPORAIRE RESTAURÉ.
Verdict : **PASS_VISUEL_AVEC_NOTE**.
HUMAN_VALIDATION_REQUIRED = OUI. Aucune promotion.

## Sources et protection

- BuildPlanner HEAD / origin/master : `648f9d29938776a2aecc1f7f10000d3b476d904d`.
- DofusCompanionUI consommée : `6c4c43407af0047df0036c42cd2a9941f646bc47`.
- Startup PASS ; AGENTS, PROJECT_STATE, AGENT_OPERATING_MODEL, roadmap, statut
  frontend, audits Foundations / Candidate B / B3 chargés, ainsi que les
  sources communes typographiques pertinentes (DS, registry/catalogue, playbook,
  état UI).
- Aucun sous-agent : comparaison locale séquentielle ; inventaire déjà disponible.
- Tous les fichiers produit et UI restent inchangés.
- Seul ajout repo de cette passe : ce rapport autorisé.
- Ni PROJECT_STATE ni FRONTEND_IMPLEMENTATION_STATUS modifiés.
- La règle stable mono/multiligne du DS n'est pas réécrite : B4 est une
  exception expérimentale explicitement demandée, pas un nouveau rôle canonique.

## Méthode

Browser plugin absent ; Playwright existant / Microsoft Edge
152.0.4191.66 headless, DPR1, contexte éphémère neuf.
L'application réelle sur `http://127.0.0.1:5175` est testée sans bridge Tauri.
Pas de contrôle du bureau, pas de profil utilisateur réutilisé, pas de Sync.

Même scène et mêmes données que B3 : panneaux principales/secondaires,
Dommages, Résistances, Allocation, FM PA/PM, Tags, Bonus Daïgoro/Comte Harebourg ;
puis ouverture réelle de Search et requête « Dofus », dont 40 lignes S1.
87 relevés de panneaux/Bonus + 40 S1 par variante et résolution.
Quelques lignes S1 mesurées se trouvent sous le premier écran ; les captures
complètes montrent notamment Dofusteuse, Cauchemar et Ébène.

Résolutions : 1920×1040, 2560×1387, 3840×2080.
Helper, JSON détaillés et captures :
`D:/Temp/BuildPlanner-typography-b4-2026-09-12/`.

## Différence unique entre B3 et B4

Heading14/900, Data14/700, Body12/500, Compact12/500 identiques.
Capacités de lecture36/44 et quick28/36 identiques.
Les projections utilisent les fonctions Geometry existantes.

Dans B4 uniquement, la line-box des fragments Data mono (valeur et libellé)
utilise la métrique projetée de piste dense existante :
`--dc-data-icon-track-size-dense`, référence18.
Ce câblage est une instrumentation temporaire, pas une proposition d'API DS.
La valeur n'est pas calculée depuis le font-size déjà arrondi.
Aucun min-height/height, padding, gap, align-items, transform, overflow ou token
de produit modifié.

| Viewport | Fonte Data B3=B4 | Line-box B3 | Line-box B4 | Rangée dense B3=B4 |
|---|---|---:|---:|---:|
| 1920 | 14/700 | 14 | 18 | 18 |
| 2560 | 19/700 | 19 | 24 | 24 |
| 3840 | 28/700 | 28 | 36 | 36 |

Le layout composé Allocation garde ses rangées32/43/64 :
ne pas assimiler ces lignes multi-contrôles à une rangée dense18/24/36.
Ses fragments Data utilisent la line-box du test sans agrandir leur rangée.
Les champs Compact restent inchangés.

## Prospection — rectangles exacts

Coordonnées absolues CSS ; notation x / y / largeur / hauteur.
Le rectangle DOM de texte représente ici la boîte du label.
Le rectangle Range représente la boîte typographique des glyphes, pas une
mesure exacte des pixels d'encre.

| Viewport | Rangée B3=B4 | Label B3 | Label B4 |
|---|---|---|---|
| 1920 | 29 / 52 / 187 / 18 | 99 / 54 / 117 / 14 | 99 / 52 / 117 / 18 |
| 2560 | 39 / 69 / 249 / 24 | 132 / 71,5 / 156 / 19 | 132 / 69 / 156 / 24 |
| 3840 | 57 / 102 / 375 / 36 | 197 / 106 / 235 / 28 | 197 / 102 / 235 / 36 |

| Viewport | Range B3 | Range B4 | Baseline B3 → B4 |
|---|---|---|---|
| 1920 | 99 / 52 / 75,96875 / 17 | identique | 65 → 65 |
| 2560 | 132 / 69,5 / 103,09375 / 23 | 132 / 69 / 103,09375 / 23 | 87,5 → 87 |
| 3840 | 197 / 103 / 151,921875 / 34 | identique | 130 → 130 |

`align-items:center` conservé ; le label reste `overflow:hidden`.
Pas de suppression du clipping CSS dans le candidat.
À 2560, la boîte gagne5px : son sommet remonte de2,5px et sa baseline interne
avance de2px, d'où un déplacement net **−0,5px**.
Aucune compensation optique ajoutée.
Les valeurs et libellés restent alignés aux icônes, sans collision.

## Pixels manquants — méthode reproduite

Pour chaque variante : capture du vrai label Prospection avec son overflow
normal, puis capture du même élément avec seulement overflow visible
temporaire. Comparaison RGBA ; rétablissement immédiat de l'overflow.
Le probe n'altère ni fonte, ni hauteur, ni position.
B3 reproduit exactement les comptes de la passe précédente.

| Viewport | Pixels récupérés B3 | Pixels récupérés B4 |
|---|---:|---:|
| 1920 | 0 | 0 |
| 2560 | 4 | **0** |
| 3840 | 10 | **0** |

Selon le critère humain demandé, clipping techniquement résolu pour
**Prospection2560 et Prospection3840** dans B4.

Sonde ink/baseline sur les labels réels :
B3 donne 0 / 16 / 16 alertes aux trois résolutions ; B4 donne **0 / 0 / 0**.
Les 16 occurrences B3 concernent 11 textes :
Prospection, Critique, Sagesse, Intelligence, Agilité, Esquive PA,
Esquive PM, % Critique, Ré Critique, Dommages, Do Critique.
La certification pixel par pixel est ici celle de Prospection ;
ne pas présenter les autres sondes comme un audit raster exhaustif.

Les stress probes historiques ne remplacent pas cette preuve REAL_CORPUS.
Aucune conclusion sur les contenus/armes non testés.

## Layout — aucune augmentation

Diff B3/B4 des rectangles des 127 lignes et de leurs icônes :
**0 changement** à chaque résolution.
Idem pour les panneaux/cartes inventoriés, gaps, paddings, alignements.
Aucun nouveau wrap ni overflow horizontal dans les témoins.

Panneau principal :

| Viewport | Rectangle B3=B4 | Hauteur de rangée | Pas vertical | Gap effectif |
|---|---|---:|---:|---:|
| 1920 | 20 / 21 / 400 / 124 | 18 | 22 | 4 |
| 2560 | 27 / 28 / 533 / 164 | 24 | 29 | 5 |
| 3840 | 40 / 41 / 800 / 246 | 36 | 44 | 8 |

Hauteurs B3=B4 des autres blocs :

| Bloc | 1920 | 2560 | 3840 |
|---|---:|---:|---:|
| Secondaires | 102 | 135 | 202 |
| Dommages | 146 | 193 | 290 |
| Résistances | 190 | 251 | 378 |
| Allocation | 330 | 445 | 658 |
| FM | 646 | 865 | 1298 |
| Tags | 376 | 498 | 760 |

- Cartes Search et Bonus : mêmes rectangles entre B3/B4.
- Heading / Body / Compact : fonte, line-height, texte et rectangles identiques.
- Quick filters : pistes, coques, centrage et valeurs identiques.
- Capacités36/44 conservées ; aucun changement de largeur.
- Aucun changement d'iconographie, pigment, matériau, rayon, focus, C5 ou règle de wrap.
- **0 fraction structurelle nouvelle** sur les coques/rectangles inventoriés.
  Les avances de glyphes et les pistes max-content internes ne sont pas des
  fractions de géométrie extérieure ; le décalage de baseline intermédiaire
  n'augmente aucune boîte structurelle.
- Ceci ne certifie pas tous les possibles retours à la ligne du corpus Search.

## Contrôle visuel

Crops identiques par résolution, sans redimensionnement :

| Viewport | B3 | B4 |
|---|---|---|
| 1920 | [panneau B3](D:/Temp/BuildPlanner-typography-b4-2026-09-12/1920-B3-main-panel.png) | [panneau B4](D:/Temp/BuildPlanner-typography-b4-2026-09-12/1920-B4-main-panel.png) |
| 2560 | [panneau B3](D:/Temp/BuildPlanner-typography-b4-2026-09-12/2560-B3-main-panel.png) | [panneau B4](D:/Temp/BuildPlanner-typography-b4-2026-09-12/2560-B4-main-panel.png) |
| 3840 | [panneau B3](D:/Temp/BuildPlanner-typography-b4-2026-09-12/3840-B3-main-panel.png) | [panneau B4](D:/Temp/BuildPlanner-typography-b4-2026-09-12/3840-B4-main-panel.png) |

Les captures complètes1920 `B3-build.png`, `B4-build.png`,
`B3-search.png`, `B4-search.png` sont également conservées.

- 1920 : **0 pixel différent dans le crop du panneau**, baseline identique.
- 2560 : 6 536 pixels du crop diffèrent avec la phase raster de texte déplacée
  de−0,5px ; ni rangée ni panneau déplacé. Différence ténue à taille native,
  plus perceptible en alternance/zoom ; pas un allongement du rythme.
- 3840 : 22 pixels diffèrent dans le panneau, dont les10 récupérés sur Prospection ;
  baseline inchangée, différence limitée aux extrémités d'encre auparavant coupées.
- Aucun effet de texte trop haut/bas ou de collision observé sur les crops.
- La validation perceptuelle définitive appartient à l'humain.
  Ces preuves Edge ne constituent pas une certification WebView2.

## Verdict

**PASS_VISUEL_AVEC_NOTE**

Le clipping du témoin est supprimé, les rangées/panneaux et le rythme sont
strictement conservés, sans nouveau wrap/overflow.
La note est la baseline **−0,5px à2560**, mesurée sur les lignes du témoin,
et sa différence d'anticrénelage. Pas de déplacement à1920/3840.
Aucune nouvelle correction ni normalisation automatique après ce constat.

## Validation et restauration

- 12 états : B3/B4 × panneaux/Search × trois résolutions.
- Aucun pageerror JS, aucune erreur Vite, aucune nouvelle erreur console/HTTP.
- Erreurs404 d'assets préexistantes inchangées :57 à la scène,60 après Search.
- UI/runtime réellement chargés ; interaction d'ouverture Search et requête vérifiée.
- Styles, métriques, pistes puis props quick restaurés ; contexte isolé fermé.
- Aucun override B3/B4 dans les fichiers produit ; Vite5175 reste canonique.
- Pas de build/full suite requis pour cette instrumentation sans intégration.
- Aucun staging, commit ou push. UI propre/inchangée.
- Diff check PASS ; seul nouvel audit B4 autorisé.

Hashes préexistants conservés byte-identical :

- roadmap : `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`
- Foundations : `0475628EB2D55225BCFD57324F131122C3C11E449D121C160748122860F66C72`
- Candidate B : `E7290087180BC97E5DFC96C04E655C3AC6550601DDF6B8D3EBFE6FA73B101AD7`
- B3 : `17DFF7DCB84BF0045EFBA65B40D3092F11133559D9E3556B373B7363B28428CC`

HUMAN_VALIDATION_REQUIRED = **OUI**.
