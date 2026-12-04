# BuildPlanner

BuildPlanner est une application desktop communautaire, gratuite et non officielle pour préparer des builds DOFUS hors ligne à partir de la base Dofus commune locale.

## Fonctionnalités actuelles

- Recherche locale d'équipements depuis la base commune.
- Sélection par slots principaux: arme, bouclier, coiffe, cape, amulette, anneaux, ceinture, bottes, familier/monture et Dofus/trophées/prysmaradites.
- Calcul des caractéristiques avec les jets maximums par défaut.
- Prise en compte simple des bonus de panoplie actifs.
- Icônes d'items et de caractéristiques chargées depuis `%LOCALAPPDATA%\DofusCompanionData`, sans fallback distant pendant l'utilisation normale.
- Lecture des données communes gérées par le launcher DofusCompanion.
- Updater Tauri signé avec une clé propre à BuildPlanner.

## Base commune

BuildPlanner lit la même base locale que les autres apps de la famille:

```text
%LOCALAPPDATA%\DofusCompanionData
```

Le launcher DofusCompanion vérifie et met à jour cette base avant d'ouvrir ses
applications. BuildPlanner ne lance plus son propre moteur Sync et ne réécrit
pas le catalogue partagé. Si l'application est ouverte directement et que la
base est absente, lancez DofusCompanion pour la synchroniser.

Les préférences du simulateur de sorts sont enregistrées dans le stockage local
de BuildPlanner. À la première ouverture après cette migration, d'anciens
fichiers de préférences sont copiés en lecture seule depuis le dossier commun;
les anciens fichiers ne sont pas supprimés.

## Limites MVP

Les jets sont pour l'instant les jets maximums issus de DofusDB. Les lignes de forgemagie, over/exo, contraintes de classe/niveau et calculs dérivés avancés seront ajoutés après validation de cette base.

## Développement

```powershell
npm install
npm run build
npm test
```

### Budget de la suite canonique

`npm test` utilise le runner natif `node:test` via tsx, avec
`--test-concurrency=4` : au maximum quatre fichiers de tests en parallèle,
pas une exécution séquentielle. Ce budget concerne uniquement cette commande ;
les autres workflows ne sont pas modifiés. Un worker peut ouvrir plusieurs
contextes/pages et un navigateur crée plusieurs processus : ces nombres ne
sont pas interchangeables.

Mesures du 9 octobre 2026 sous Windows, Node 21.2.0, Edge headless,
Core i9-9900K (8 cœurs / 16 processeurs logiques), même corpus de 449 tests :

| Budget fichiers | Résultat | Durée | Navigation réussie maximale | Relevés CPU ≥95 % |
| --- | --- | --- | --- | --- |
| Automatique : 15 observés | 446/449, trois timeouts de navigation | 246,9 s | 25,7 s, plus les navigations expirées à 30 s | 70/122 |
| 4 | 449/449 | 264,5 s | 9,6 s | 18/131 |
| 6 | 449/449 | 260,8 s | 16,6 s | 68/129 |

Quatre est retenu pour la marge de navigation et la moindre contention,
pas uniquement pour la vitesse. La concurrence automatique du Node installé
dépend de `availableParallelism() - 1` ; elle n'est pas un budget navigateur.
La limite explicite reste identique en local et pour un futur appel CI à
`npm test`. La CI Windows vérifie le build frontend et compile Tauri sans
exécuter cette suite ni créer de bundle. Ces mesures ne constituent pas une
validation CI de la suite complète, ni une garantie pour toutes les machines.

Les serveurs Vite restent propres aux fixtures/tests, avec leur setup/teardown
existant ; aucune mutualisation ni préparation nouvelle n'est nécessaire dans
cette correction. Contextes et état applicatif restent isolés. Aucun timeout,
retry, sélecteur, assertion, contrat de navigation `load` ou corpus n'est changé.
Les deux budgets mesurés libèrent tous les serveurs, navigateurs, contextes et
pages suivis. Le timeout historique du modificateur Pression/Casque Keutumedi
reste de cause inconnue : sa non-reproduction ne démontre pas sa résolution.

La première validation finale de cette configuration était **PARTIAL** : ciblés11/11,
premier run canonique448/449 (249,4 s), aucun timeout `page.goto`, mais
`replace-visual-conformance` expire sur `locator.fill` après le rejet par Edge
d'un module JavaScript requis par Quasar/UI avec `net::ERR_NO_BUFFER_SPACE`.
`load` termine sans que l'application soit disponible. L'origine de ce rejet
réseau reste à diagnostiquer ; aucun épuisement de ports n'est démontré.
Le fichier Replace visuel relancé isolément passe1/1, sans changement.
Le second run de répétabilité n'avait pas été lancé dans cette passe après cet échec. Les deux
expériences449/449 ci-dessus ne remplacent pas les validations finales.
Ni retry, ni délai accru, ni changement produit ne masque cette limite.

Diagnostic réseau complémentaire du 9 octobre 2026 : Replace visuel isolé1/1,
groupe voisin Search/Replace/résolution unifiée10/10, puis deux nouveaux appels
canoniques indépendants à `npm test` : **449/449** en298,9 s et **449/449**
en281,6 s. Ces résultats ne réutilisent pas les expériences précédentes.
La concurrence reste4 ; aucun nouveau correctif de harness n'est justifié.

Observation temporaire hors dépôt : événements réseau navigateur/CDP, NetLog,
requêtes/réponses et sockets serveur, puis ressources Windows avant/pendant/
après. Les processus du runner sont distingués des processus utilisateur.

| Mesure | Run canonique1 | Run canonique2 |
| --- | --- | --- |
| Pic de processus Node/Edge/esbuild appartenant aux tests | 46 | 48 |
| Pic de handles de ces processus | 25135 | 25337 |
| Pic de connexions TCP de ces processus | 288 | 236 |
| Pic de ports locaux dynamiques distincts, système entier | 532 | 532 |
| CPU moyen système | 82,2 % | 79,1 % |
| Réponses HTTP200 de modules précompilés observées | 495/495 | 495/495 |
| Temps serveur maximal de ces réponses | 919 ms | 829 ms |

Les plages TCP dynamiques IPv4/IPv6 comportent chacune16384 ports. Aucun
épuisement de ports/sockets, défaut de lifecycle Vite ou processus de test
survivant n'est démontré. Après teardown : zéro processus, listener, connexion
TCP active de test et socket serveur suivis. Les TIME_WAIT système subsistent ;
ils ne sont pas assimilés à des processus de test survivants. Les resets
serveur observés accompagnent les fermetures de contextes sans rejet de module.
Les ressources ne montrent pas d'accumulation retenue entre fichiers.

L'ancien module rejeté est un import précompilé requis par Quasar/UI ; les
nouveaux témoins CDP confirment son initiateur Quasar et une réponse HTTP200.
La trace ancienne ne contient ni NetLog ni relevé des sockets au moment exact
du rejet : elle ne permet pas d'en attribuer l'origine à Windows, au serveur,
à une allocation de socket précise ou à un propriétaire de fuite.
**NETWORK_FAILURE_DIAGNOSIS = PARTIAL ; ERR_NO_BUFFER_SPACE_CAUSE = UNKNOWN.**
Les deux suites vertes démontrent la répétabilité observée, pas l'explication
définitive de l'intermittence historique. Le timeout de sort reste également
UNKNOWN. Aucun réglage Windows, processus utilisateur, assertion, timeout,
retry, navigation ou code produit n'est modifié dans cette passe.

Pour lancer l'app Tauri en local:

```powershell
npm run tauri -- dev
```

## Crédits

BuildPlanner n'est affilié ni à Ankama ni à DofusDB. Les données et images DOFUS appartiennent à leurs ayants droit respectifs. Voir [NOTICE.md](NOTICE.md).
