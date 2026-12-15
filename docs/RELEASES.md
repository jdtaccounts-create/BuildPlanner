# Releases Windows BuildPlanner

## Contrôle continu

`.github/workflows/windows-ci.yml` construit l'application sur chaque push,
chaque pull request et lancement manuel. Il conserve son installateur comme
artefact Actions pendant 30 jours pour les contrôles du dépôt. Cet artefact
n'est pas une Release GitHub et n'est pas proposé comme mise à jour aux
utilisateurs. Il vérifie aussi la cohérence des versions via
`scripts/validate-release-version.mjs` avant le build.

Chaque workflow construit aussi l'extracteur UnityPy en exécutable autonome et
lance `character-renderer-extractor.exe --help` avant de continuer. Ce contrôle
force le chargement de ses imports, DLL et données nécessaires depuis le paquet
PyInstaller sans exiger une installation locale de Dofus. L'extracteur charge
uniquement le convertisseur de textures UnityPy; le fallback Unity Dofus
`6000.3.16f1` et les données `archspec` sont embarqués, tandis que
l'initialisation audio et FMOD sont exclues. Dofus omet la version Unity dans
certains bundles; ce fallback est aligné sur la version du catalogue
d'apparences généré.
Le contrôle valide le démarrage du sidecar, pas l'extraction de ressources d'un
client Dofus réel. L'extracteur écrit du JSON strict : les flottants non finis
(`NaN`, `Infinity`, `-Infinity`) présents dans les assets Unity sont normalisés
en `null`, et la version de schéma du cache est augmentée afin qu'une mise à
jour régénère les assets déjà extraits.

## Publication utilisable par le launcher

`.github/workflows/release.yml` publie une Release GitHub stable quand un tag
`v*` est poussé. Avant chaque publication, les versions de `package.json`,
`package-lock.json`, `src-tauri/Cargo.toml`, `src-tauri/Cargo.lock` et
`src-tauri/tauri.conf.json` doivent correspondre au tag, par exemple `v0.1.2`
pour la version `0.1.2`. Le workflow relance la même validation Node et vérifie
que le tag correspond à la version.

Le workflow construit les installateurs Windows NSIS et MSI, signe l'installateur
NSIS, génère `latest.json`, puis publie les fichiers dans une Release stable.
Le launcher lit ce manifeste à l'adresse configurée dans son registre
d'applications et vérifie la signature avec la clé publique BuildPlanner.

BuildPlanner ne recherche ni n'installe ses mises à jour lui-même. Le code
frontend de l'updater et ses permissions Tauri sont absents. Le plugin Rust
updater reste enregistré avec sa configuration afin que Tauri puisse produire
les signatures d'artefacts; l'application ne l'appelle pas et aucune permission
ne permet au frontend d'accéder à ses commandes. Le script de release inclut
la signature dans `latest.json`, que le launcher consomme. Les préférences de
téléchargement, d'installation et de fermeture du processus appartiennent au
launcher DofusCompanion.

Le dépôt BuildPlanner doit contenir le secret Actions
`TAURI_SIGNING_PRIVATE_KEY`, avec la clé privée BuildPlanner correspondante à la
clé publique BuildPlanner configurée dans le registre d'applications du
launcher. BuildPlanner ne conserve plus de clé publique de vérification runtime
dans sa configuration.
`TAURI_SIGNING_PRIVATE_KEY_PASSWORD` est facultatif pour une clé chiffrée.
Ne jamais commiter ni afficher la clé privée, et ne pas réutiliser celle d'une
autre application. Le workflow s'arrête avant le build si le secret principal
est absent.

Pour publier un changement prêt à être essayé, aligner la version dans les
cinq fichiers indiqués ci-dessus, créer le tag correspondant, puis le pousser.
Le workflow produit alors la Release stable complète; les pushes sans tag ne
créent aucune Release.

## Limites

La génération de la Release et du manifeste est automatisée, mais l'acceptation
fonctionnelle finale exige encore un essai sur Windows avec Dofus installé.
L'extracteur local, les ressources du renderer et le parcours de mise à jour
piloté par le launcher doivent être vérifiés sur ce poste; une CI réussie ne
certifie pas ces parcours.

Le job de release utilise le `GITHUB_TOKEN` fourni par GitHub Actions avec
`contents: write`. `DOFUSCOMPANION_UI_READ_TOKEN` ne sert qu'à télécharger le
package UI privé pendant le build.
