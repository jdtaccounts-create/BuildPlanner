# Request for an explicit license — `d3-ts-renderer`

> **Statut : HISTORIQUE / RÉPONSE OBTENUE.** La demande a reçu une réponse
> positive du mainteneur `souff` dans
> [l’issue #2](https://github.com/PyDofus/d3-ts-renderer/issues/2) :
> « Yes you can use it. »
>
> Cette permission écrite couvre l’usage BuildPlanner décrit ci-dessous. Le
> dépôt ne possède toutefois pas encore de licence générale explicite : cette
> réponse ne doit pas être présentée comme une licence SPDX ni étendue à des
> usages non décrits dans l’issue. Le corps restant est conservé comme brouillon
> historique de la demande publiée.

**Suggested GitHub issue title:**

`License request for a local desktop Dofus build planner integration`

**Suggested issue body:**

Hello,

I am working on BuildPlanner, a small non-commercial desktop build planner for
Dofus. We evaluated `d3-ts-renderer` in an isolated local proof of concept and
it works very well for rendering a character, equipped items, mounts and the
eight directions.

Before going any further, I would like to make sure that using the renderer is
permitted. The repository and its `package.json` currently do not appear to
include an explicit license.

Would you be willing to either:

1. add an explicit license to `d3-ts-renderer`, or
2. grant written permission for BuildPlanner to bundle and use the library in
   its desktop application, with attribution?

The planned integration would remain local-only:

- BuildPlanner would not redistribute Dofus client assets;
- sprites would be rendered from a user's own local Dofus installation;
- no runtime call would be made to skin.souff.fr or another character-rendering
  service;
- we would retain the appropriate notice and attribution in the application.

If there are conditions you would like us to follow, I would be happy to do
so. Thank you for building and sharing this renderer.
