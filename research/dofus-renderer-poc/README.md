# Dofus Renderer POC

Laboratoire de référence pour valider `d3-ts-renderer` avec les données du
client Dofus 3. La Phase 3 produit est rouverte : le composant BuildPlanner
utilise désormais le renderer lorsque le cache local est disponible et garde
le portrait 2D en repli.

## État validé

- rendu WebGL d'un personnage depuis un `Look` Dofus ;
- pose `AnimStatique` ;
- huit directions ;
- lecture des skins et des équipements inclus dans le `Look` ;
- conversion testée des IDs BuildPlanner `14076, 25379, 15242` vers un Look
  équipé (Coiffe du Comte Harebourg, Pèlerine de Jahash, Perfidoclier) ;
- Sram femme Avant-gardiste par défaut, en vue trois-quarts ;
- 39 animations détectées sur le personnage de démonstration.
- monture testée comme entité racine avec le personnage attaché en sous-entité
  `MOUNT_DRIVER` sur le squelette de cavalier `2` : l'ancrage, la pose assise
  et les animations sont fournis par les assets du jeu, sans coordonnées
  manuelles.

## Résolution d’équipements

Le rendu lui-même est bien local : `d3-ts-renderer` lit uniquement les assets
extraits du client Dofus installé. Pour ce POC, la conversion temporaire
`ID d’objet → Look` passe derrière le proxy de développement Vite, puis est
mise en cache dans le navigateur par combinaison personnage + équipements.

Le relais Vite et le resolver Souff restent réservés au POC; BuildPlanner ne
les appelle pas. Le produit utilise les tables MIT `skins`, `pets` et `mounts`
du dépôt `Keka-Bron/JondoEmu`, mesurées sur captures client 3.6.10.10 : 1 603
IDs cosmétiques (1 606 skins, dont trois multi-skins), 242 familiers et 272
apparences de monture. Elles couvrent `25379 → 4253` et `15242 → 3004`. La
table MIT Wembie reste en fallback pour 803 objets, dont `14076 → 2512`, et 53
familiers supplémentaires. Les deux tables de familiers ne se recouvrent pas.
Ces correspondances n’ont pas encore été vérifiées visuellement contre le
client Dofus actuel. L’attribution, les licences et les limites sont décrites
dans [`src/data/external`](../../src/data/external/README.md).

## Reprise de la Phase 3 (9 décembre 2026)

- `src/components/DofusCharacterRenderer.vue` charge `d3-ts-renderer` à la
  demande, transmet le Look équipé/monté, l’orientation et garde le portrait
  2D si le renderer ou les ressources ne sont pas disponibles. La pose produit
  est `AnimStatique`; le sélecteur `Marche` a été retiré à la demande de
  l’utilisateur.
- Sur Windows, Tauri demande au sidecar de CI d’extraire localement les
  datacenters `Bodies`, `Breeds` et `SkinSlotsRules`, les bones et les skins
  réellement demandés depuis le client Dofus installé. Le cache va dans le
  dossier local de BuildPlanner. Aucun asset Dofus n’est inclus dans le
  paquet ou envoyé sur Internet.
- Le sidecar utilise UnityPy et est construit par
  `.github/workflows/windows-ci.yml`. La configuration de l’installeur de test
  et celle des builds normaux l’embarquent. Les deux incluent les textes de
  licence du renderer et des données tierces.
- Le build frontend passe. L’extracteur et le rendu n’ont pas encore été
  exécutés sur une installation Dofus Windows réelle depuis l’environnement
  Cloud; il reste à valider leur sortie et le protocole asset Tauri.
- Depuis v0.1.10, l’extracteur Windows est arrêté après 180 secondes et
  l’interface affiche une erreur après 190 secondes. Le
  portrait de secours reste à taille normale et le canvas suit les proportions
  calculées par le moteur. En cas d’échec, le détail est affiché et un bouton
  permet de réessayer. Ce comportement évite une attente infinie mais ne prouve
  pas que l’extraction ou le rendu 3D fonctionne sur le poste Windows.
- L’essai utilisateur de v0.1.10 affiche le modèle, mais le rendu est fortement
  pixellisé et le changement de classe prend du temps. La release stable
  v0.1.11 demande un buffer WebGL supersamplé à 2× (plafond 1 440 px), saute le
  démarrage de l’extracteur quand le cache correspond au client et aux IDs
  demandés, et retarde le message de chargement de 700 ms. La qualité et le
  délai doivent être réévalués sur le même poste Windows. La CI `49531676652` et
  le workflow de release signée `49533381828` passent; cette validation du
  paquet ne vérifie pas la qualité du rendu sur un client Dofus réel.
- L’éditeur produit permet maintenant de choisir un corps, un visage et les six
  couleurs, et conserve ces choix dans le build et le partage. Il n’a pas encore
  été revu visuellement ni validé avec le renderer Windows.
- Le sélecteur de posture a été retiré. Le champ de couleur n’est pas validé
  visuellement et reste `EXPERIMENTAL / NOT COVERED`.
- Les armes ne changent pas le Look transmis par le serveur et ne sont donc pas
  dessinées par le renderer. Les variantes des objets vivants ne sont pas
  intégrées, car leur skin et leur slot changent selon la variante choisie.
- Les familiers/montiliers absents des tables restent sans rendu; les couleurs
  de monture mesurées peuvent contenir celles du personnage utilisé lors de la
  capture.
- Les mesures de performance et la validation d’extraction/rendu sur une
  installation Dofus Windows réelle restent à faire.

La permission du mainteneur dans
https://github.com/PyDofus/d3-ts-renderer/issues/2 couvre l’usage local non
commercial décrit pour BuildPlanner. Le dépôt ne fournit pas de licence
générale; cette permission n’autorise pas d’autres projets ni la redistribution
des assets Dofus.

## Lancer le POC

Le navigateur pointe par défaut vers un extracteur local à
`http://127.0.0.1:8000`.

```powershell
npm run dev:renderer-poc
```

Puis ouvrir <http://127.0.0.1:5181>.

## Extracteur local (développement uniquement)

Le renderer amont fournit `live_extract.py`. Il nécessite `uv`, Python 3.14,
le dépôt `PyDofus/d3-ts-renderer` et l'installation Dofus 3 locale. Lors de ce
POC, le client a été détecté dans :

```text
C:\Users\Moufle\AppData\Local\Ankama\Dofus-dofus3
```

Depuis un clone de `d3-ts-renderer` :

```powershell
$env:game_path = 'C:\Users\Moufle\AppData\Local\Ankama\Dofus-dofus3'
$env:tpm_path = "$env:TEMP\buildplanner-dofus-live-extract-cache"
uv run uvicorn live_extract:app --host 127.0.0.1 --port 8000
```

Le Live Extract sert seulement au développement. La solution intégrable devra
extraire les catalogues `Bones`, `Skins` et `Data` vers un répertoire d'assets
contrôlé, puis utiliser la stratégie `url` du renderer.

## POC et limitations restantes

- l'extracteur amont actuel n'a pas généré automatiquement les premiers
  fichiers de datacenter sur Windows pendant ce test ; les trois fichiers
  requis pour le personnage de test ont été extraits dans son cache ;
- vérifier l’extracteur et le rendu avec la version actuelle du client Dofus ;
- traiter les variantes des objets vivants et rechercher une méthode séparée
  pour afficher les armes, absentes du Look serveur ;
- étendre les mappings aux familiers/montiliers et équipements encore absents ;
- mesurer mémoire, temps de première extraction et coût de plusieurs canvases ;
- inclure le sidecar dans les paquets de release après le paquet CI de test.
