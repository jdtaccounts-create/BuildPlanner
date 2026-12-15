# Données de skins d’équipement

`jondoemu-character-appearances.json` contient un sous-ensemble de
`Keka-Bron/JondoEmu`, fichier `datos/cosmetic_skins.json`, commit
`db632f86b75b5b9a6c69755714f864eab333937e`, sous licence MIT. Il regroupe
1 603 associations d’objets cosmétiques vers un ou plusieurs skins (1 606 skins
au total), 242 familiers et 272 apparences de monture. Les mesures proviennent
de captures serveur documentées pour Dofus 3.6.10.10; elles n’ont pas encore
été validées visuellement contre le client Dofus actuel de BuildPlanner.

La source précise une confiance plus faible pour les boucliers : 37 des 39
captures sans différence ont été attribuées à la skin 1256, partagée par 39
boucliers recensés. Ces associations sont conservées comme pistes mesurées,
mais certaines peuvent produire un rendu identique faute de changement visible
dans la capture.

Les objets qui ont plusieurs skins gardent toutes leurs valeurs. Les couleurs
des familiers sont décodées depuis les valeurs varint du Look; le marqueur
`portador` réutilise la palette du personnage. Les couleurs des montures sont
les valeurs mesurées à la capture et peuvent contenir des couleurs propres au
personnage observé. Les Looks générés localement depuis `MountsDataRoot` restent
prioritaires sur les apparences de monture de cette table.

`dofus-forge-character-gear.json` vient de `Wembie/dofus-forge`, fichier
`scripts/character-gear.json`, commit
`d9acfa4f3e515e966d5996b45ba5d1e09426a414`.

Cette carte MIT associe des IDs d’objets aux skins de coiffes, capes et
boucliers. Elle sert de fallback local, versionné, sans requête vers Barbofus,
Souff ou un autre service au runtime. Elle complète les associations JondoEmu
avec 803 objets, dont `14076 → 2512`.

`dofus-forge-character-pets.json` reprend le sous-ensemble `PET_BONES` et
`PET_COLORS` de `scripts/extract-characters.py`, au même commit. Il associe
53 familiers à un bone, une échelle et parfois des couleurs. Cette liste est
un complément aux 242 familiers JondoEmu; les deux listes ne se recouvrent pas.
Les familiers et montiliers absents de ces tables restent sans rendu. Les bones
et textures correspondants sont extraits à la demande du client Dofus local.

La table JondoEmu ne contient pas les variantes des objets vivants, car leur
skin et leur emplacement dépendent de la variante sélectionnée. BuildPlanner ne
conserve pas encore ce choix. Les armes n’ajoutent aucun champ au Look serveur;
ce renderer ne les dessine donc pas.

Les textes exacts des licences MIT sont conservés dans
[`LICENSE-dofus-forge-MIT.txt`](./LICENSE-dofus-forge-MIT.txt) et
[`LICENSE-JondoEmu-MIT.txt`](./LICENSE-JondoEmu-MIT.txt).
