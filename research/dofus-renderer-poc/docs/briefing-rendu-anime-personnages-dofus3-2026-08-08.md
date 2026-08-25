# Briefing pour Codex — rendu animé des personnages Dofus 3

> **Mise à jour : 8 août 2026**
>
> Ce document remplace le briefing précédent. Plusieurs hypothèses qui étaient encore ouvertes ont depuis été clarifiées par Charly / Toufloux (Barbofus) et par l'identification d'un renderer frontend public beaucoup plus pertinent : `PyDofus/d3-ts-renderer`.
>
> **Important : ne pas repartir de l'ancien plan en considérant AssetRipper, BepInEx ou la reconstruction complète des AssetBundles comme la piste principale.** Ces options restent des solutions de secours ou d'investigation avancée. La priorité est désormais de tester et intégrer le renderer frontend existant.

---

## 1. Contexte du projet

Le dépôt concerné est :

`Jodananas/QuestPlanner`

L'objectif est d'afficher dans l'application des personnages Dofus 3 animés avec leur apparence complète, notamment :

- classe ;
- sexe ;
- visage ;
- couleurs ;
- coiffe ;
- cape ;
- bouclier ;
- arme ;
- familier ;
- monture ;
- costumes et autres éléments cosmétiques ;
- animations ;
- différentes directions/orientations.

Le besoin concret est un rendu utilisable dans une application web, idéalement interactif et animé.

### Correction importante par rapport aux premières recherches

Le problème ne doit plus être formulé comme :

> « retrouver les modèles 3D Unity, les exporter puis reconstruire manuellement tout le personnage ».

Le renderer public identifié fonctionne avec les **assets de personnages Dofus (bones, skins, meshes, animations, textures et données de look)** et les restitue directement via **WebGL**.

Autrement dit, pour obtenir un rendu fidèle à Dofus, il n'est probablement **pas nécessaire de reconstruire un pipeline FBX/glTF/Unity 3D complet**.

La priorité est maintenant :

1. comprendre le format de données attendu par `d3-ts-renderer` ;
2. extraire les assets Dofus dans ce format ;
3. vérifier qu'un look complet avec équipements fonctionne ;
4. intégrer le renderer dans QuestPlanner.

---

# 2. Informations confirmées par Charly / Toufloux (Barbofus)

Charly a répondu directement au sujet du fonctionnement de Barbofus et DofusRoom.

## 2.1 Le rendu de DofusRoom

**Confirmé : DofusRoom utilise une API Barbofus.**

Cependant, cette API :

- effectue le rendu **côté backend** ;
- renvoie un **rendu fixe / une image** ;
- propose moins d'options de personnalisation que le Skinator.

Il ne faut donc plus supposer que DofusRoom embarque exactement le même renderer frontend que le Skinator.

### Conséquence

L'API Barbofus peut être intéressante pour :

- des miniatures ;
- des portraits ;
- des aperçus statiques ;
- les endroits de QuestPlanner où une animation n'est pas nécessaire.

Mais elle ne semble pas être la solution principale pour le besoin d'un personnage animé et interactif.

Charly a indiqué qu'il pouvait voir avec **Barbe et Gannon** pour fournir une **clé d'accès à l'API** si ce type de rendu est souhaité.

Cette API ne doit évidemment pas être appelée sans autorisation ni clé officielle.

---

## 2.2 Le Skinator Barbofus

Charly a précisé que la partie rendu du Skinator a surtout été réalisée par **Gannon**.

Il conseille de contacter Gannon sur Discord pour obtenir des indications si l'objectif est de développer ou intégrer un moteur de rendu plus complet.

Gannon a été contacté, mais **aucune réponse n'a encore été reçue au moment de cette mise à jour**.

### Conséquence

Une réponse de Gannon serait utile, mais **elle n'est plus bloquante** pour avancer : une piste frontend publique et directement exploitable a maintenant été identifiée.

---

## 2.3 Renderer frontend de Souff

Charly a également indiqué que **Souff avait partagé son renderer frontend sur GitHub**.

Il pense que DofusBook utilise ce renderer ou une solution très proche.

La partie « DofusBook utilise ce renderer » doit rester considérée comme une **information rapportée par Charly, non vérifiée directement**.

En revanche, un projet correspondant très clairement à la description a été identifié :

`PyDofus/d3-ts-renderer`

C'est désormais la piste prioritaire.

---

# 3. Piste principale : `PyDofus/d3-ts-renderer`

Dépôt :

`PyDofus/d3-ts-renderer`

Le README actuel le décrit comme un :

> TypeScript/WebGL renderer for Dofus game sprites.

Il précise qu'il s'agit d'une **réécriture TypeScript du renderer Python qui alimente `skin.souff.fr`**, avec :

- rendu natif dans le navigateur ;
- pas de génération d'image serveur nécessaire ;
- API réutilisable dans une application web ;
- possibilité d'exécution headless sous Node pour produire des images et animations.

C'est exactement le type de composant recherché pour QuestPlanner.

---

## 3.1 Capacités déjà présentes

Le renderer prend en charge notamment :

- parsing des **looks Dofus** ;
- création d'un sprite/personnage à partir d'un look ;
- chargement des bones ;
- chargement des skins ;
- assemblage des différentes parties du look ;
- animations ;
- directions ;
- couleurs ;
- rendu WebGL ;
- changement de look à chaud ;
- changement de direction ;
- changement d'échelle ;
- lecture d'animation dans le navigateur ;
- capture d'une frame ;
- export PNG ;
- export WebP animé ;
- export WebM ;
- rendu headless sous Node ;
- rendu d'assets de skin individuels ;
- animations de props de map.

Le projet contient déjà une architecture adaptée au problème, avec entre autres :

- loaders ;
- parser de look ;
- gestion des bodies ;
- breeds ;
- skin slots ;
- directions ;
- lecture des animations ;
- renderer WebGL ;
- playback ;
- shaders ;
- export navigateur ;
- export headless.

Il ne faut donc **pas réimplémenter ces couches dans QuestPlanner sans raison précise**.

---

## 3.2 API de base

Le README donne une utilisation proche de :

```ts
import {
  configure,
  Look,
  DofusSprite,
  SpritePlayback,
  Directions,
} from "d3-ts-renderer";

configure({
  strategy: "url",
  basePath: "/assets/dofus/",
});

const canvas = document.querySelector("canvas")!;

const look = Look.fromString(
  "{1|120,2195,3042,3069,3963|1=16777215,2=15335424|56}"
);

const sprite = await DofusSprite.create(look, canvas);

const playback = new SpritePlayback();

await playback.play(sprite, {
  animName: "AnimStatique",
  direction: Directions.DOWN_RIGHT,
  scale: 2,
});
```

Le format exact des looks utilisés par QuestPlanner devra être rapproché du format accepté par `Look.fromString()`.

---

## 3.3 `SpritePlayback`

Pour un rendu interactif, le README recommande d'utiliser `SpritePlayback` plutôt que de piloter directement les frames.

`SpritePlayback` gère notamment :

- la boucle `requestAnimationFrame` ;
- le framerate natif de l'animation ;
- le changement de direction ;
- le changement de scale ;
- le remplacement du look ;
- la reprise de l'animation ;
- la capture d'images ou de clips.

### Règle d'intégration

Dans QuestPlanner, **ne pas créer notre propre boucle de rendu avant d'avoir testé celle fournie par la bibliothèque**.

---

## 3.4 Rendu navigateur et rendu Node

Deux usages sont possibles.

### Navigateur

Utilisation normale :

- canvas HTML ;
- WebGL2 si disponible ;
- fallback WebGL1 ;
- assets chargés par URL.

C'est probablement le meilleur choix pour un personnage animé dans l'interface.

### Node / backend

Le renderer fournit aussi une entrée Node avec :

- contexte WebGL headless ;
- canvas shim ;
- décodage d'image ;
- export avec ffmpeg.

Cela peut servir à générer :

- PNG ;
- WebP ;
- WebM ;
- MP4 ;
- GIF.

Cette capacité pourrait éventuellement remplacer une partie du besoin de l'API Barbofus si QuestPlanner souhaite générer lui-même des images fixes ou des previews.

---

# 4. Extraction des assets : `pydofus3`

Le README de `d3-ts-renderer` indique explicitement que le renderer attend des assets disposés comme les produit :

`PyDofus/pydofus3`

C'est désormais l'outil d'extraction à tester **avant `doduda`** pour cette fonctionnalité.

## 4.1 Extraction minimale recommandée

Pour le rendu personnage, le README documente notamment :

### Bones et skins

```bash
pydofus3 data --no-big-int catalog Bones [DOFUS_PATH] --output [OUTPUT_PATH]
pydofus3 data --no-big-int catalog Skins [DOFUS_PATH] --output [OUTPUT_PATH]
```

### Données Datacenter

```bash
pydofus3 data --no-big-int --process-datacenter catalog Data [DOFUS_PATH] --output [OUTPUT_PATH]
```

Le Datacenter contient notamment les données nécessaires à l'assemblage :

- bodies ;
- skin slots ;
- autres métadonnées personnage.

### Audio

L'audio est optionnel et ne doit pas être une priorité pour le premier prototype.

---

## 4.2 Live Extract

`d3-ts-renderer` contient aussi un mode de développement nommé **Live Extract**.

Il s'appuie sur un petit serveur FastAPI qui extrait les bones, skins et données depuis une installation Dofus locale **à la demande**.

Configuration côté renderer :

```ts
configure({
  strategy: "LE",
  basePath: "http://127.0.0.1:8000",
});
```

### Intérêt

Pour un premier POC, cette piste peut éviter :

- une extraction complète très longue ;
- la mise en place immédiate d'un CDN ;
- la copie de milliers d'assets non nécessaires au test.

### Limite

Le README le présente explicitement comme un mode **dev only**.

Il ne faut donc pas en faire directement l'architecture de production.

---

# 5. Trois stratégies de chargement déjà prévues

`d3-ts-renderer` possède actuellement trois stratégies principales.

## `url`

Le navigateur récupère les assets depuis un `basePath`.

Usage probable en production :

```ts
configure({
  strategy: "url",
  basePath: "/dofus-assets/",
});
```

## `fs`

Pour Node uniquement, lecture des assets directement depuis le système de fichiers.

## `LE`

Live Extract via le serveur FastAPI local.

### Recommandation

Ordre de test :

1. `LE` pour obtenir rapidement une preuve de fonctionnement ;
2. extraction `pydofus3` ;
3. `url` pour reproduire l'architecture réelle de QuestPlanner.

---

# 6. Point juridique à vérifier avant une intégration définitive

Le dépôt `d3-ts-renderer` est public et son code source est consultable.

Cependant, **aucune licence explicite n'a été repérée lors de l'inspection actuelle du dépôt/package metadata**.

Ne pas confondre :

> code public sur GitHub

avec :

> autorisation juridique automatique de le réutiliser et redistribuer dans n'importe quel projet.

### Mission Codex

Avant une intégration destinée à être publiée :

1. vérifier s'il existe une licence dans le dépôt, ses branches, releases ou documentation ;
2. vérifier la licence de `pydofus3` ;
3. si aucune licence claire n'est disponible, noter qu'une autorisation de Souff / des mainteneurs peut être nécessaire ;
4. ne pas recopier massivement du code dans QuestPlanner sans avoir clarifié ce point.

Les assets Dofus restent par ailleurs des ressources appartenant à Ankama.

Éviter de publier ou redistribuer inutilement des dumps bruts complets du client.

---

# 7. Ancien projet utile pour comprendre l'historique : `AlpaGit/dofus-unity-rendering`

Un autre dépôt public avait été identifié :

`AlpaGit/dofus-unity-rendering`

Il s'agit d'un ancien prototype TypeScript/Nuxt de renderer d'assets Dofus Unity.

Il contenait déjà :

- `AnimationRenderer.ts` ;
- lecture d'animations ;
- `SkinAsset` ;
- meshes ;
- shaders GLSL ;
- canvas WebGL ;
- chargement distant d'assets ;
- textures ;
- définitions d'objets animés.

Exemple de logique utilisée :

- chargement d'un `AnimatedObjectDefinition.json` ;
- récupération d'un `SkinAsset.json` ;
- chargement d'un fichier d'animation `.dat` ;
- chargement de la texture ;
- rendu frame par frame dans WebGL.

### Importance actuelle

Ce dépôt est intéressant pour comprendre l'évolution du renderer et certains formats.

Mais **il ne doit plus être considéré comme la base prioritaire** puisque `PyDofus/d3-ts-renderer` est beaucoup plus complet et directement présenté comme une bibliothèque réutilisable.

---

# 8. Anciennes pistes : à conserver uniquement comme solutions de secours

Les recherches précédentes avaient identifié plusieurs outils utiles.

Ils ne sont pas faux, mais leur priorité a changé.

## 8.1 `dofusdude/doduda`

`doduda` permet notamment :

- téléchargement de données Dofus 3 ;
- parsing de bundles Unity ;
- désérialisation de certains `MonoBehaviour` ;
- extraction de textures et sprites ;
- génération de données structurées.

Il reste utile pour :

- inspection ;
- comparaison de formats ;
- récupération de certaines données ;
- recherche de ressources manquantes.

### Nouveau statut

**Fallback / outil d'investigation.**

Pour alimenter `d3-ts-renderer`, utiliser d'abord le pipeline explicitement prévu par celui-ci : `pydofus3`.

---

## 8.2 `Dofus-Batteries-Included/DDC`

DDC utilise notamment :

- Cytrus ;
- BepInEx ;
- le runtime Dofus ;
- des classes internes du client pour exporter des données.

La recherche initiale montrait qu'une approche par injection runtime est viable.

### Nouveau statut

**Fallback avancé.**

Ne pas démarrer un projet BepInEx pour le rendu personnage tant que `d3-ts-renderer` n'a pas été sérieusement testé.

---

## 8.3 AssetRipper / UABEA

Ces outils restent utiles pour inspecter :

- AssetBundles ;
- prefabs ;
- meshes ;
- textures ;
- références Unity ;
- matériaux ;
- animations.

### Nouveau statut

**Diagnostic uniquement dans un premier temps.**

Ne pas commencer par exporter les personnages en FBX/glTF.

---

## 8.4 Reconstruction complète des bundles

La piste consistant à reconstruire nous-mêmes :

- GameObjects ;
- Transforms ;
- SkinnedMeshRenderers ;
- rigs ;
- AnimatorControllers ;
- AnimationClips ;
- shaders ;
- dépendances ;
- points d'attache ;

n'est plus la voie recommandée.

Elle ne doit être envisagée que si :

1. `d3-ts-renderer` ne couvre réellement pas le cas d'usage ;
2. aucune extension raisonnable du renderer n'est possible ;
3. Gannon/Souff confirment qu'une fonctionnalité nécessaire utilise une autre architecture.

---

# 9. Architecture désormais recommandée pour QuestPlanner

## Option principale — rendu frontend

```text
Installation Dofus locale
        │
        ▼
     pydofus3
        │
        ▼
Assets structurés
Bones / Skins / Data
        │
        ▼
Stockage local / serveur / CDN
        │
        ▼
d3-ts-renderer
        │
        ▼
Canvas WebGL dans QuestPlanner
        │
        ▼
Personnage animé + look + équipements
```

C'est l'architecture à valider en premier.

---

## Option secondaire — rendu statique Barbofus

```text
QuestPlanner
    │
    ▼
API Barbofus
    │
    ▼
Image fixe
```

À utiliser uniquement avec autorisation et clé officielle.

Cas intéressants :

- thumbnails ;
- listings ;
- cartes ;
- partage ;
- SEO ;
- fallback si WebGL est indisponible.

---

## Option complémentaire — génération locale/headless

```text
Assets pydofus3
      │
      ▼
d3-ts-renderer/node
      │
      ▼
PNG / WebP / WebM / MP4 / GIF
```

À évaluer si QuestPlanner a besoin d'un backend de rendu contrôlé par le projet.

---

# 10. Mission prioritaire pour Codex

## Étape 1 — Auditer l'état actuel de QuestPlanner

Lire le dépôt `Jodananas/QuestPlanner` et identifier précisément :

- stack frontend ;
- stack backend ;
- emplacement de la fonctionnalité liée aux personnages ;
- prototypes déjà créés ;
- code de rendu déjà présent ;
- scripts d'extraction ;
- données Dofus déjà présentes ;
- tentatives AssetRipper / Unity / glTF déjà réalisées ;
- composants UI prévus pour afficher le personnage.

Produire un petit rapport avant de modifier l'architecture.

### Important

Ne pas supprimer immédiatement les anciens essais.

Identifier ce qui peut être réutilisé et ce qui devient inutile avec `d3-ts-renderer`.

---

# 11. Étape 2 — Auditer `PyDofus/d3-ts-renderer`

Lire réellement le dépôt et ne pas se limiter au README.

Examiner au minimum :

- `package.json` ;
- `src/index.ts` ;
- `src/look/` ;
- `src/data/` ;
- `src/rendering/` ;
- `src/browser/playback.ts` ;
- loaders ;
- `DofusSprite` ;
- `Look` ;
- `SpritePlayback` ;
- `skinSlots` ;
- `body` ;
- `breed` ;
- readers d'animation ;
- shaders ;
- `live_extract.py` ;
- dossier `example/`.

Répondre précisément à ces questions :

1. Comment un `Look` est-il décomposé ?
2. Comment les équipements sont-ils transformés en skin IDs / slots ?
3. Quelles données Datacenter sont réellement obligatoires ?
4. Quels fichiers sont chargés pour un personnage normal ?
5. Comment sont gérés familiers et montures ?
6. Comment sont gérées les variations classe/sexe/visage ?
7. Comment sont gérées les couleurs ?
8. Comment fonctionne le cache ?
9. Quelle quantité de données est chargée pour un changement de coiffe ?
10. Peut-on conserver un sprite en mémoire et changer uniquement son équipement ?
11. Quel comportement est prévu quand une animation ou une direction manque ?
12. Quelles fonctionnalités de DofusBook/Barbofus ne sont pas couvertes par la lib ?

---

# 12. Étape 3 — POC minimal isolé

Avant toute intégration complexe dans QuestPlanner, créer un prototype minimal.

Objectif :

> afficher un seul personnage Dofus animé dans un canvas avec `d3-ts-renderer`.

### Ordre

1. Installer la bibliothèque.
2. Localiser l'installation Dofus.
3. Tester le mode `Live Extract`.
4. Charger un look connu.
5. Afficher `AnimStatique`.
6. Vérifier plusieurs directions.
7. Changer les couleurs.
8. Ajouter/changer une coiffe.
9. Ajouter/changer une cape.
10. Tester un bouclier.
11. Tester un familier.
12. Tester une monture.
13. Vérifier qu'un changement de look ne recrée pas inutilement toute la page.

### Critère de réussite

Le prototype est validé uniquement lorsque :

- le personnage est animé ;
- plusieurs directions fonctionnent ;
- au moins plusieurs slots d'équipement fonctionnent ;
- les couleurs fonctionnent ;
- le résultat correspond visuellement à Dofus de manière acceptable.

---

# 13. Étape 4 — Tester `pydofus3`

Une fois le Live Extract validé :

1. effectuer une extraction minimale Bones + Skins + Data ;
2. servir ces données localement ;
3. passer le renderer de `strategy: "LE"` à `strategy: "url"` ;
4. vérifier que le même personnage fonctionne ;
5. mesurer :
   - taille des assets ;
   - temps d'extraction ;
   - temps de chargement ;
   - nombre de requêtes ;
   - cache navigateur ;
   - mémoire.

Ne pas extraire l'audio au premier passage.

---

# 14. Étape 5 — Mapping avec les données QuestPlanner

QuestPlanner devra probablement construire un **look Dofus** à partir de son propre état applicatif.

Identifier la correspondance entre :

```ts
{
  classId,
  sex,
  faceId,
  colors,
  hat,
  cape,
  shield,
  weapon,
  pet,
  mount,
  costume
}
```

et le format attendu par :

```ts
Look
```

Ne pas inventer un nouveau format interne si QuestPlanner possède déjà une représentation correcte des équipements.

Si nécessaire, créer une seule couche d'adaptation :

```text
QuestPlannerCharacter
        │
        ▼
DofusLookAdapter
        │
        ▼
Look
        │
        ▼
DofusSprite
```

Cette couche doit être testable indépendamment du canvas.

---

# 15. Étape 6 — Intégration dans l'UI

Une fois le POC validé, créer un composant isolé, par exemple :

```text
DofusCharacterRenderer
```

Responsabilités :

- créer/détruire proprement le renderer ;
- recevoir le look ;
- recevoir l'animation ;
- recevoir la direction ;
- recevoir le scale ;
- mettre à jour uniquement ce qui change ;
- arrêter proprement la boucle lors du démontage ;
- gérer le resize ;
- afficher un fallback si WebGL échoue.

Éviter que la logique d'extraction ou de parsing des assets se retrouve directement dans les composants UI.

---

# 16. Performance à vérifier

Avant de déployer plusieurs personnages simultanément, mesurer :

- coût d'un canvas WebGL ;
- coût mémoire d'un sprite ;
- nombre de textures chargées ;
- nombre de requêtes lors d'un changement d'équipement ;
- comportement du cache ;
- coût de plusieurs animations en parallèle ;
- comportement lorsque le composant n'est plus visible.

Pour les listes contenant beaucoup de personnages, une stratégie hybride peut être préférable :

- image statique pour les cartes non actives ;
- animation seulement pour le personnage sélectionné.

L'API Barbofus ou le renderer headless Node pourraient servir à générer ces previews statiques.

---

# 17. Questions à garder pour Gannon

Si Gannon répond, ne pas lui demander de réexpliquer tout le renderer.

Les questions utiles sont maintenant beaucoup plus ciblées :

1. Barbofus utilise-t-il `d3-ts-renderer`, son ancêtre, un fork ou un moteur totalement différent ?
2. Quelles fonctionnalités du Skinator ne sont pas couvertes par `d3-ts-renderer` ?
3. Comment Barbofus gère-t-il précisément :
   - montures ;
   - familiers ;
   - armes ;
   - costumes ;
   - épaulières ;
   - ailes ?
4. Y a-t-il des corrections/offsets spécifiques à certains looks ?
5. Existe-t-il des cas particuliers connus que le renderer public ne gère pas ?
6. Quel pipeline d'extraction utilisent-ils actuellement ?
7. Quelle stratégie conseillent-ils pour maintenir les assets à jour après les patchs Dofus ?

---

# 18. Questions à garder pour Charly

Charly a déjà proposé une piste API.

Questions utiles si le besoin apparaît :

- conditions d'accès ;
- limites de requêtes ;
- format de l'entrée ;
- format de la réponse ;
- cache ;
- disponibilité ;
- usage autorisé ;
- environnement de test ;
- renouvellement/rotation de la clé.

Ne pas demander de clé tant que QuestPlanner n'a pas déterminé si le rendu statique a réellement une utilité.

---

# 19. Ce qui est maintenant considéré comme obsolète dans l'ancien briefing

Les affirmations ou priorités suivantes ne doivent plus guider le travail :

### Obsolète

> DofusRoom utilise probablement le même renderer que le Skinator.

**Correction :** DofusRoom utilise bien une API Barbofus, mais Charly confirme qu'il s'agit d'un rendu backend différent du Skinator.

---

### Obsolète comme priorité

> Il faut commencer par inspecter Barbofus avec un HAR pour savoir s'il s'agit de WebGL, d'une API, de bundles ou d'un renderer distant.

**Correction :** cette investigation peut encore être intéressante, mais elle n'est plus nécessaire pour choisir la première piste de développement. Nous savons déjà qu'un renderer frontend public adapté existe.

---

### Obsolète comme diagnostic principal

> Le composant manquant est probablement une "character factory" interne au client Unity.

**Correction :** cela peut être vrai au niveau du client Dofus lui-même, mais ce n'est plus le problème à résoudre en premier. `d3-ts-renderer` contient déjà la logique nécessaire pour transformer un look en rendu.

---

### Obsolète comme première solution

> Utiliser BepInEx pour demander au client Dofus de rendre le personnage.

**Correction :** solution de secours seulement.

---

### Obsolète comme première solution

> Étendre `doduda` pour reconstruire GameObject, Transform, SkinnedMeshRenderer, AnimatorController, etc.

**Correction :** solution beaucoup plus lourde que l'utilisation du renderer frontend existant.

---

### Obsolète comme première solution

> Exporter les modèles vers FBX/glTF.

**Correction :** inutile tant que le renderer WebGL basé sur les assets Dofus répond au besoin.

---

# 20. Sources et projets à consulter en priorité

## Priorité 1

`PyDofus/d3-ts-renderer`

Renderer TypeScript/WebGL directement pertinent.

## Priorité 2

`PyDofus/pydofus3`

Pipeline d'extraction attendu par le renderer.

## Priorité 3

`AlpaGit/dofus-unity-rendering`

Ancien prototype utile pour comprendre les formats et l'historique.

## Références secondaires

- Barbofus / Skinator ;
- API Barbofus ;
- DofusRoom ;
- `dofusdude/doduda` ;
- `Dofus-Batteries-Included/DDC` ;
- BepInEx ;
- AssetRipper ;
- UABEA ;
- documentation Unity AssetBundles / Addressables.

---

# 21. Livrable demandé à Codex avant intégration définitive

Après analyse et POC, fournir :

1. état actuel de la fonctionnalité dans QuestPlanner ;
2. résumé de l'architecture de `d3-ts-renderer` ;
3. formats d'assets réellement nécessaires ;
4. résultat du test Live Extract ;
5. résultat du premier personnage animé ;
6. résultat des tests coiffe/cape/bouclier/familier/monture ;
7. stratégie recommandée pour les assets en production ;
8. taille approximative du dataset requis ;
9. stratégie de cache et de mise à jour ;
10. impact sur le frontend ;
11. éventuel besoin d'un backend ;
12. état de la licence et des permissions de réutilisation ;
13. limites fonctionnelles identifiées ;
14. liste des fichiers QuestPlanner à modifier ;
15. plan d'intégration par petites étapes.

---

# 22. Décision actuelle

## Voie recommandée

**`pydofus3` + `d3-ts-renderer` + canvas WebGL dans QuestPlanner**

C'est la voie à tester en premier.

## Voie complémentaire

**API Barbofus** pour des images statiques, uniquement avec autorisation.

## Voies de secours

- DDC / BepInEx ;
- doduda ;
- AssetRipper / UABEA ;
- reconstruction Unity complète.

---

# 23. Instruction courte à donner à Codex

Tu peux utiliser cette consigne après lui avoir fourni ce document :

> Lis entièrement ce briefing puis inspecte l'état actuel de `Jodananas/QuestPlanner`. Considère `PyDofus/d3-ts-renderer` comme la piste principale et les anciennes pistes Unity/BepInEx/doduda comme des fallbacks. Commence par auditer la compatibilité du renderer, son pipeline `pydofus3` et la licence, puis propose un POC minimal avec Live Extract. Ne modifie pas profondément l'application avant de m'avoir présenté ton diagnostic et le plan exact des fichiers à toucher.
