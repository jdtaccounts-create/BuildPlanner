# Dofus Renderer POC

Laboratoire isolé pour valider `d3-ts-renderer` avec les données du client
Dofus 3. Il ne remplace ni ne modifie le rendu 2D actuel de BuildPlanner.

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

Cette passerelle ne doit pas être branchée telle quelle dans BuildPlanner. Le
client local contient les catalogues `Items`, `Bodies`, `Heads`,
`SkinMappings` et `SkinSlotsRules`; la suite consiste à identifier la table ou
la règle qui associe chaque équipement à ses skins, puis à générer un catalogue
versionné et local. Ainsi l’intégration produit sera hors ligne et ne dépendra
d’aucun site tiers.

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

## Limites connues et suite

- l'extracteur amont actuel n'a pas généré automatiquement les premiers
  fichiers de datacenter sur Windows pendant ce test ; les trois fichiers
  requis pour le personnage de test ont été extraits dans son cache ;
- le POC ne lit pas encore le build de BuildPlanner ;
- prochaine étape : générer localement le catalogue `ID d’objet → skins`,
  puis étendre ce catalogue aux familiers et montures avant de brancher un
  composant isolé sur les slots réellement équipés ;
- valider ensuite une animation de marche, puis estimer mémoire, temps de
  premier rendu et poids de l'extraction complète ;
- aucune intégration produit avant la reprise volontaire de la Phase 3 et la
  validation de la stratégie de distribution des assets. La permission écrite
  obtenue pour l’usage BuildPlanner dans
  https://github.com/PyDofus/d3-ts-renderer/issues/2 est suivie dans
  `LICENSE_REQUEST_DRAFT.md` ; elle ne constitue pas une licence générale du
  dépôt.
