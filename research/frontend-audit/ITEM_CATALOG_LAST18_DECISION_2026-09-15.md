# Catalogue — résolution bornée des 18 derniers cas hors Conditions

## Sources et portée

Décision humaine du 15 septembre 2026 appliquée localement, sans staging,
commit ni push. HEAD BuildPlanner de départ :
`48deae85f88442879cb5e00019ac9eaf662e5128`.
UI consommée inchangée : `b297138a073cc1f00c1fdf026fdffdcfc375d1fa`.
Catalogue local : 21 776 objets, SHA-256
`61169e5da9825905ab7cd61bfdc631df72d24742856cad334387f9f66acd1f21`.

L'audit préalable était READ-ONLY : ses propositions ne constituaient pas une
politique active.
Ce document enregistre les décisions ultérieures, sans réécrire l'export
historique ni poursuivre l'analyse des effets 1175.

Population reconstruite depuis cet audit, et comparée aux 18 unresolved
hors Conditions du dernier recalage : 4 effect1175, 2 characteristic38,
7 versions dégradées/échange, 3 armes extrêmes, 2 MJ. Union : 18 IDs uniques.

## Gate d'identité

Le nom exact **Flûte de Sarr Ys** correspond à un seul item source : **8627**.
**8927 est Dagues Eudin**, sans lien avec cette décision ; il reste inchangé.
La décision humaine fondée sur le nom s'applique donc à 8627, sans ambiguïté.

## Décisions appliquées

| Groupe | KEEP nouvellement résolus | EXCLUDE_FROM_OFFER | UNRESOLVED |
| --- | --- | --- | --- |
| effect1175 | — | 18853, 29133, 29135, 30356 | — |
| characteristic38 | 8627 | 9919 | — |
| Versions dégradées/échange | — | 11603, 11610, 11617, 11733, 11748, 11819, 13063 | — |
| Armes extrêmes | 2341, 2361, 9627 | — | — |
| MJ | — | 9031 | 7913 |
| Total parmi les 18 | 4 | 13 | 1 |

Les quatre 1175 sont retirés par décision explicite, sans prétendre avoir
résolu leurs chaînes de sorts. 9919 et 9031 sont également des décisions
explicites. Ni characteristic38, ni statistiques/dégâts des armes extrêmes,
ni projection de ces effets ne sont modifiés.

### Sept comparaisons dégradées/échange

| Copie retirée | Contrepartie démontrée | Faits déterminants et maintien |
| --- | --- | --- |
| 11603 Chapeau Tiche troué | 11706 Chapeau Tiche | Copie vide d'effets, échange décrit ; version normale avec 15 statistiques, conservée. |
| 11610 Pagniglou défectueux | 11686 Pagniglou | Copie vide d'effets, échange décrit ; version normale avec 13 statistiques, conservée. Niveau 138 contre 137 : différence non masquée. |
| 11617 Bottes Hoktone usées | 11667 Bottes Hoktone | Copie vide d'effets contre 13 statistiques normales. Description identique, pas une preuve textuelle d'inutilisabilité ; décision fondée sur la paire et l'absence de bénéfice build. |
| 11733 Ceinture Bine encrassée | 12068 Ceinture Bine | Explicitement inutilisable, sans effet ; contrepartie avec 15 statistiques, conservée. |
| 11748 Le Thanos rongé | 12057 Le Thanos | Métadonnées d'arme mais aucun effet/dégât sur la copie ; échange décrit. Version normale avec statistiques, vol Feu et soins, conservée. Les métadonnées diffèrent aussi : bonus critique 10 contre 5, utilisations 1 contre 2. |
| 11819 Marteau de Percimol ramolli | 12203 Marteau de Percimol | Copie ramollie sans effet/dégât. La contrepartie est une **Arme d'apparat**, sans statistiques ni dégâts : elle n'est pas ajoutée à l'offre combat. Aucune version normale/statée n'est inventée. |
| 13063 Canne Hassukre Édulcorée | 13245 Canne Hassukre | Copie explicitement inutilisable, malgré ses statistiques/dégâts. Décision explicite : EXCLUDE 13063 / KEEP 13245. |

Les six contreparties utiles **11667, 11686, 11706, 12057, 12068, 13245**
étaient déjà RESOLVED_KEEP. Elles restent présentes et ne sont pas comptées
une deuxième fois comme nouveaux KEEP. Les 26 fiches source (18 sujets,
7 contreparties, 8927) sont conservées verbatim dans la fixture dédiée.

### 7913 — Diviseur

L'audit ne démontre aucune contrepartie normale de 7913. La recherche locale
croisée du nom dans les noms/descriptions ne fournit que 7913 lui-même :
ce résultat n'établit pas une absence universelle, mais ne permet pas
d'appliquer la règle conditionnelle de retrait. Il reste **UNRESOLVED et
présent dans l'offre**. Aucune paire avec 9031 n'est inventée.

## Politique et conservation

Seul fichier produit modifié :
`src/domain/equipmentOfferPolicy.ts`.
Nouvelle liste readonly/frozen `LAST_NON_CONDITION_OFFER_EXCLUDED_IDS` :

`9031,9919,11603,11610,11617,11733,11748,11819,13063,18853,29133,29135,30356`.

Pas de règle dynamique par nom, ancienneté, type, effectId, absence d'effet
ou statistiques extrêmes. Les 320 exclusions antérieures sont inchangées.
Index, parsing, conditions, catalogue, hydratation par ID, bibliothèque et
partages ne sont pas modifiés. Tous les 333 exclus restent dans la source
et sont testés résolvables via builds, bibliothèque et BP1.

## Recalcul des ensembles

| Population | Avant | Après |
| --- | ---: | ---: |
| Offre | 3773 | 3760 |
| RESOLVED_KEEP | 3741 | 3745 |
| RESOLVED_EXCLUDED_SOURCE_ONLY | 320 | 333 |
| UNRESOLVED | 32 | 15 |
| Dont Conditions | 14 | 14 |
| Dont autres | 18 | 1 |

Différence exacte : **13 retraits, aucun ajout**.
`3745 + 15 = 3760` ; `3745 + 333 + 15 = 4093`.
Les ensembles complets sont comparés, sans doublon ni manquant. Les 453
montures/familiers et 31 Outils/Pioches conservés restent dans l'offre.
Les 14 Conditions restent exactement :
`2154,2155,2156,6713,8575,19105,27265,27266,27267,27268,27278,27280,27282,27284`.

Preuves reproductibles :

- `tests/fixtures/last-non-condition-offer-audit.json` : population, provenance,
  décisions, paires et fiches source ;
- `tests/last-non-condition-offer.test.ts` : identité, partition 18, delta exact,
  KEEP, paires, source/hydratation et absence d'heuristique ;
- tests d'offre historiques : deltas antérieurs maintenus explicitement,
  attentes d'offre actuelle adaptées sans modifier les fixtures précédentes ;

## Validation et reprise

Ciblés d'offre **32/32** ; suite **350/351**, seul échec documentaire stale
préexistant `tests/ui-runtime-certification.test.ts:71` (ancien statut Search).
Build/typecheck, validate, strict **0** et boundaries PASS ; legacy **698** et
dynamic **30** inchangés. Aucune baseline/fingerprint/allowlist modifiée.

**VISUAL_DELTA = OFFER_ONLY.** Aucun composant/CSS, géométrie de carte,
alias, tooltip, Condition, Weapon Info, S1, ItemSpecialEffect ou modificateur
de sort modifié. Search Item Card garde son jalon COMPOSITION COVERED ;
Search global reste NON COVERED. Aucune nouvelle promotion.

Témoins calculés par la recherche réelle :

- Flûte de Sarr Ys **8627 présente** ;
- Bague du hibou **9919 absente** ;
- Canne Hassukre **13245 présente**, Édulcorée **13063 absente** ;
- Arc de Mulic Bere **2361 présent**.

**NEXT : retour humain sur ces résultats Search**, sans ouvrir les 14
Conditions ni décider pour 7913. Tauri et Vite5175 restent ouverts, sans
contrôle du bureau réel. Le serveur temporaire conserve son garde-fou
anti-Sync existant ; aucun Sync lancé.

Roadmap, UI, données et changements locaux hors ownership sont préservés.
DOCUMENTATION_DRIFT_PENDING reste OUI. Aucun staging/commit/push.
Sous-agents : aucun, application locale et séquentielle de décisions établies ;
pas de recherche indépendante utile ni de Fast.
