# Experimental Geometry V4 — centrage horizontal du canvas V3

11 septembre 2026 — **EXPERIMENTAL / NON COVERED / HUMAN VALIDATION REQUIRED**.

## Autorité et périmètre

V3 est validée visuellement par l'humain à1920. Le mandat V4 autorise uniquement
le centrage de cette géométrie inchangée dans un canvas logique1920, pas sa
promotion. HEAD BuildPlanner/origin : `f528abd657a684c758480eb14650e0d2ef1b5b94`.
UI consommée/repo : `a15419b88cbf13ad20799514756ecdcae171be31`, inchangée.
Startup et gouvernance BuildPlanner, rapports V0/V1/V2/V3, DS/registry/catalogue/
playbook/statut UI et code réel chargés. Le working tree non commité préexistant
reste autoritaire. 0 sous-agent : delta local borné, aucune branche indépendante
utile à déléguer ; aucun Fast.

## Canvas et shell

Le parent existant `.build-workspace` contient les trois panneaux et Search
(deux branches de template suivant le mode). Il devient l'unique canvas :

```css
.bp-experimental-geometry-v4 { --bp-geo-canvas-width: 1920px; }
.bp-experimental-geometry-v4 .build-workspace {
  width: var(--bp-geo-canvas-width);
  margin-inline: auto;
  padding-inline: var(--bp-geo-margin);
}
```

Le box-sizing border-box existant inclut les deux insets12 dans1920.
Le calcul `--bp-geo-useful` référence désormais ce canvas, plus `100vw`.
Les insets horizontaux passent de `.app-shell` au parent commun ; ses insets
verticaux12 et toute la hauteur restent inchangés. Aucun nouveau nœud DOM,
offset individuel, translate, scale, breakpoint ou centrage du personnage.

Pourquoi ne pas réduire la racine : en Tauri, `#app > :first-child` peint le
fond `var(--window)` alors que body/#app sont transparents. La racine demeure
donc pleine largeur du viewport. Réduire cette racine aurait aussi rétréci le
fond natif. Le canvas ne crée aucune nouvelle surface ; Liquid et le renderer
conservent leur architecture. Aucun nouveau stacking context n'est ajouté.

## Mesures réelles — hauteur1040, pixels CSS

| Viewport | Canvas | Offset G/D attendu = mesuré | Panneau G x | Centre x | Panneau D x | Search x | Search w |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1920 | 1920 | 0 / 0 | 12 | 436 | 1492 | 12 | 1896 |
| 2560 | 1920 | 320 / 320 | 332 | 756 | 1812 | 332 | 1896 |
| 3840 | 1920 | 960 / 960 | 972 | 1396 | 2452 | 972 | 1896 |

Retour runtime3840→1920 vérifié également. Aucun écart attendu/mesuré.
La marge automatique produit naturellement `(viewport−1920)/2` ; aucune de ces
coordonnées n'est codée comme offset applicatif. Build et Search suivent le même
parent. Racine àx0, largeur viewport, hauteur1040 ; canvas y12/h1016.

Parité avec le JSON V3 à1920 : pour chaque surface mesurée Build équipé/Search/
détaillé, x/y/w/h/gap/padding/tracks/typo identiques. Seules les boîtes racine et
canvas changent leur propriété d'inset comme expliqué ci-dessus. Aux trois
largeurs, les enfants gardent leurs positions relatives au canvas et leur axe y.

## Invariants V3

- Shell interne : `12 | 416 | 8 | 1048 | 8 | 416 | 12`, résiduel0.
- Frost400, EXO128, actions32 ; aucune extension individuelle des panneaux.
- Centre1048 = `6×96 + 8×40 + 19×8` ; grille intérieure1032 ; cadre résultant
  408×512 inchangé. Aucun audit ni modification du contenu personnage.
- Slots96, minis40, gaps8 ; aucun scaling.
- Search1896 = `4×64 + 8×192 + 13×8`, résiduel0 ; huit cartes192 identiques.
- Quick64×32, pistes28/36,51 filtres, ordre11/11/15/14 conservés. Ancien
  détaillé52 et Arme de chasse detailed-only inchangés.
- Machine/accélération/arrêt zéro, none distinct de0, clic/reset, Entrée/Espace,
  Tab/Maj+Tab, contours expérimentaux, malus/fond/focus conservés.
- États et interopérabilité détaillé testés ; pagination72→144 et Renvoi chargés.
  `-9999` conserve sa capacité prototype ; aucune nouvelle règle iconographique.

## QA et limites

Script isolé : `bp-geometry-v4-runtime.cjs`.
Mesures complètes : `bp-geometry-v4-runtime.json`.
Témoins réels Daïgoro/Instable et équipement complet, puis Search et détaillé.
Captures inspectées : `bp-v4-1920-equipped.png`, `bp-v4-2560-equipped.png`,
`bp-v4-3840-search.png` dans le dossier de QA externe. Les captures grand écran peuvent être
réduites par l'outil d'affichage ; les valeurs rapportées sont les DOMRect natifs,
pas des mesures sur l'image réduite. Aucun scaling CSS n'est appliqué.

QA selon frontend-testing-debugging/Playwright, avec Playwright-core du projet
et Edge headless isolé : pas de browser plugin disponible, aucun contrôle du
bureau. Aucun import/sauvegarde ou accès au profil utilisateur pour ces témoins.
État Tauri simulé uniquement par les attributs CSS de shell dans le navigateur :
aux trois largeurs, fond natif calculé `rgb(8,9,11)` sur toute la racine, clip
maximisé `none`. Ce contrôle CSS ne remplace pas la validation optique WebView2.

0 pageerror, 0 erreur Vite affichée, aucune nouvelle URL d'asset en échec face
à V3 (93 réponses404 de probes sur ce parcours plus long, toutes préexistantes).
Tauri préexistant et Vite5175 conservés ouverts, garde DEV Sync/updater conservé,
sans deuxième instance ni prise de contrôle native. Inspection humaine requise.

## BREAKAGE_MAP — nouvelles cassures V4 uniquement

Aucune nouvelle cassure observée sur les témoins mesurés1920/2560/3840.
Les variations verticales propres au contenu demeurent intrinsèques ; aucune
règle verticale n'est changée. Viewports<1920 hors scope, aucun comportement
responsive inventé ni certifié. Renderer, iconographie, détaillé, -9999 et
autres dettes historiques ne sont pas rouverts.

## Validations et périmètre des fichiers

- Ciblés Geometry/filtres/Search :24/24 ; suite complète :233/233.
- Build/typecheck OK ; avertissements préexistants imports statiques/dynamiques
  et chunks volumineux laissés hors scope.
- `ui:validate` et `ui:validate:strict` :0 strict,693 legacy,14 dynamic.
  Delta V3 :+1 legacy, exactement `physical-constant-outside-token`,
  `src/dev/experimentalGeometryV4.css:6`, `--bp-geo-canvas-width:1920px`.
  C'est la référence physique expérimentale explicitement demandée, pas un token
  DS promu. La base locale8px préexiste. Aucun artifice pour réduire le compteur,
  aucune baseline/fingerprint/allowlist changée ;0 violation COVERED/0 stale.
- `ui:boundaries`, `governance:check`, `git diff --check` : OK.
- Runtime V3 remplacé : CSS et test Geometry renommés V4 ; App/main changent
  uniquement la sélection/nom du mode. Aucun changement des helpers/composants
  filtres, style.css, tests métier, package/lock ou audit Search.
- Docs actives mises à jour : PROJECT_STATE, FRONTEND_IMPLEMENTATION_STATUS,
  ce rapport. Rapports V0/V1/V2/V3 conservés byte-identical.
- Roadmap SHA256 inchangé :
  `49F055F4B7EAFBC64D07A4FA06D273A1EDE45401A0902ECD6230FC841B3B0D63`.
  DOCUMENTATION_DRIFT_PENDING OUI. UI propre et inchangée.
- Index vide ; aucun staging, commit ou push.

NEXT : validation humaine du centrage V4 ; **aucune promotion** dans cette passe.
