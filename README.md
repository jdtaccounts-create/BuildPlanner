# BuildPlanner

BuildPlanner est une application desktop communautaire, gratuite et non officielle pour préparer des builds DOFUS hors ligne à partir de la base Dofus commune locale.

## Fonctionnalités actuelles

- Recherche locale d'équipements depuis la base commune.
- Sélection par slots principaux: arme, bouclier, coiffe, cape, amulette, anneaux, ceinture, bottes, familier/monture et Dofus/trophées/prysmaradites.
- Calcul des caractéristiques avec les jets maximums par défaut.
- Prise en compte simple des bonus de panoplie actifs.
- Icônes d'items et de caractéristiques chargées depuis `%LOCALAPPDATA%\DofusCompanionData`, sans fallback distant pendant l'utilisation normale.
- Synchronisation commune DofusDB via `DofusCompanionSync`.
- Updater Tauri signé avec une clé propre à BuildPlanner.

## Base commune

BuildPlanner utilise la même base locale partagée que les autres apps de la famille:

```text
%LOCALAPPDATA%\DofusCompanionData
```

Au démarrage, l'application vérifie cette base et lance le moteur commun uniquement si une mise à jour est nécessaire. Un simple check silencieux ne doit pas flouter ni bloquer l'interface.

## Limites MVP

Les jets sont pour l'instant les jets maximums issus de DofusDB. Les lignes de forgemagie, over/exo, contraintes de classe/niveau et calculs dérivés avancés seront ajoutés après validation de cette base.

## Développement

```powershell
npm install
npm run build
npm test
```

Pour lancer l'app Tauri en local:

```powershell
npm run tauri -- dev
```

## Crédits

BuildPlanner n'est affilié ni à Ankama ni à DofusDB. Les données et images DOFUS appartiennent à leurs ayants droit respectifs. Voir [NOTICE.md](NOTICE.md).
