# Mentions et Crédits

BuildPlanner est un projet communautaire gratuit et non officiel.

## DOFUS et Ankama

DOFUS, Ankama et les éléments visuels associés sont la propriété de leurs ayants droit respectifs. BuildPlanner n'est pas affilié à Ankama.

## Données DofusDB

L'application utilise des données publiques issues de DofusDB, notamment les items, types, panoplies, caractéristiques, effets et images nécessaires à l'affichage local.

Les données synchronisables sont stockées dans la base commune locale:

```text
%LOCALAPPDATA%\DofusCompanionData
```

Les images et icônes sont utilisées uniquement pour afficher les équipements, caractéristiques et bonus dans l'application.

## Logiciels tiers

BuildPlanner s'appuie notamment sur Tauri, Vue.js, Quasar, TypeScript et Vite. Les licences de ces projets restent celles de leurs auteurs respectifs.

Le rendu de personnages utilise `PyDofus/d3-ts-renderer`, épinglé au commit
`d24424114854e8eddcddba0bf349486c052a8f68`. Son dépôt ne fournit pas de licence
générale; son mainteneur a donné dans
https://github.com/PyDofus/d3-ts-renderer/issues/2 une permission spécifique
pour l’usage local non commercial décrit pour BuildPlanner. Cette permission
ne couvre pas la redistribution des assets Dofus.

La carte locale d’équipements
[`dofus-forge-character-gear.json`](src/data/external/dofus-forge-character-gear.json)
provient de `Wembie/dofus-forge`, commit
`d9acfa4f3e515e966d5996b45ba5d1e09426a414`, sous licence MIT. Le texte de
licence est fourni à côté de la carte. La carte
[`dofus-forge-character-pets.json`](src/data/external/dofus-forge-character-pets.json)
reprend aussi les tables partielles `PET_BONES` et `PET_COLORS` du même dépôt,
commit et licence. UnityPy est utilisé par l’extracteur Windows sous licence
MIT; PyInstaller le met en paquet avec son exception de bootloader GPL.

Le sous-ensemble local
[`jondoemu-character-appearances.json`](src/data/external/jondoemu-character-appearances.json)
reprend les tables `skins`, `pets` et `mounts` de
`Keka-Bron/JondoEmu/datos/cosmetic_skins.json`, commit
`db632f86b75b5b9a6c69755714f864eab333937e`, sous licence MIT. Le fichier
[`LICENSE-JondoEmu-MIT.txt`](src/data/external/LICENSE-JondoEmu-MIT.txt)
contient la licence. Ces tables ne redistribuent aucun asset Dofus; elles
associent des IDs d’objets à des Looks mesurés dans les captures du dépôt.

Les ressources graphiques sont extraites uniquement depuis le client Dofus
installé par l’utilisateur, puis conservées dans le cache local de BuildPlanner.
Elles ne sont pas incluses dans l’installeur ni envoyées à un service distant.

## Clés de signature

La clé privée de signature updater est locale et ne doit jamais être commitée ni affichée.

Chemin local prévu:

```text
C:\Users\Moufle\.tauri\updater-keys\buildplanner.key
```

Seule la clé publique associée est présente dans la configuration Tauri.
# Third-party notices

- SpellZone (ISC), Copyright DofusDB contributors: https://github.com/DofusDB/SpellZone
- UnityPy 1.25.4 (MIT), Copyright (c) 2019-2026 K0lb3; license copy: `licenses/UnityPy-MIT.txt`.
- PyInstaller 6.16.0 (GPL with Bootloader Exception); license copy: `licenses/PyInstaller-COPYING.txt`.
- Wembie/dofus-forge gear and partial pet mappings (MIT), Copyright (c) 2026 Juan Acosta; license copy: `src/data/external/LICENSE-dofus-forge-MIT.txt`.
