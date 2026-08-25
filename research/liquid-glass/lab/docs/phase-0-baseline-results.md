# Résultats — Phase 0 : baseline liquidGL

Date : 2026-08-09\
Moteur : liquidGL 2.0.1\
Scène : deux lenses (recherche et toolbar), `snapshot: body`, sans faux liseré CSS

## Observations validées visuellement

| Scène | Résultat | Lecture |
| --- | --- | --- |
| Grille | La déformation est visible, mais les contours montrent des pixels parasites et des cassures. | La réfraction actuelle n'est pas suffisamment stable sur les détails réguliers et les coins. |
| Lignes | Même défaut, particulièrement facile à repérer sur les lignes continues. | Le décalage UV et/ou le profil de bevel ne sont pas assez cohérents. |
| Texte dense | Pas de pixels parasites aussi évidents, mais le matériau n'apporte pas encore une lecture optique fiable. | Le contenu textuel cache une partie des défauts que la grille révèle. |
| Gradient saturé | Très convaincant ; contours presque propres et mélange de couleur naturel. | Le moteur est performant sur les sources lisses à basse fréquence. |
| Blanc uniforme | Contour propre, mais texte dans la lens insuffisamment lisible. | Il manque une policy de contraste, teinte et ombre adaptatives. |
| Noir uniforme | La lens ne se distingue presque plus et le texte reste insuffisamment lisible. | Même manque d'adaptivité clair/sombre et de dynamique locale. |

## Verdict

liquidGL prouve qu'une vraie réfraction WebGL produit un résultat très supérieur
au glassmorphism CSS sur un fond visuellement riche et lisse. En revanche, son
shader actuel n'est pas assez robuste pour devenir le matériau final de nos apps
Dofus : il échoue sur les scènes qui exposent la géométrie et il ne gère pas la
lisibilité de façon adaptative.

Le moteur reste une référence utile pour son canvas partagé, son cycle de
snapshot DOM et ses mécanismes de contenu dynamique. Il ne doit pas être diffusé
tel quel dans une app ni servir de base visuelle définitive.

## Décision de phase

- Ne pas appliquer liquidGL aux apps Dofus ou aux cartes de contenu.
- Ne pas corriger ces défauts par des bordures, gradients ou halos CSS.
- Conserver la baseline comme référence de comparaison.
- Préparer ensuite un test optique isolé : une seule forme, une scène contrôlée,
  SDF et réfraction sans tint, shadow, glare ou interaction.
