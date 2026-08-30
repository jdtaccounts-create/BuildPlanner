# BuildPlanner Character Model QA

## Repository status

- Ownership: BuildPlanner research. This corpus is diagnostic material, not a runtime dependency or a stable UI/API contract.
- The captured Barbofus HTML originally contained session-bound metadata. Its values were replaced with explicit redaction markers before the corpus was first committed; the research structure and renderer evidence were preserved.
- Historical pre-redaction aggregate fingerprint: `19BD2D3A6075F8CBDB11CC752410690D4D9CDFB46038283C8B7CD11B08961973`.
- Sanitized payload fingerprint before this documentation note: `50D3DD1351264A0A793AF8A318C6604EE6AA4DBEC24EC0969D52BFB9611BFE2C`.
- The canonical versioned state is the Git commit containing this corpus. Its final aggregate audit fingerprint is reported externally because embedding that self-referential value in this file would change the fingerprint itself.

## 2026-07-16

Current generated portraits:

- Source output: `D:\GitHub\BuildPlanner\public\character-renderer\classes`
- 19 classes x 2 genders x 5 orientations = 190 PNG files
- Size: 840 x 1240

Checks performed:

- Generated and inspected contact sheets for male/female orientations `0`, `1`, `2`, `5`, `6`.
- Verified Barbofus `breedInfos` against local `character_mappings.json`.
- Local default `headSkinId`, `bodySkinId`, and default head IDs match Barbofus for all 19 classes and both genders.
- Targeted the two user-reported examples:
  - Zobal male: eyes exist in `Tete_2` as `ColorGray_2_Yeux1_2`; local front render shows small white eyes, but they remain visually subtle.
  - Sacrieur male: both `CeintureUL_2` and `Ceinture_2` are selected by the native RenderState path; this may be normal outfit layering, not necessarily a duplicate.
- Compared local `orientation 1` and `orientation 2` against Barbofus public body icons.
  - Barbofus/Dofusbook-style presentation uses a 3/4 view closer to our `orientation 1`.
  - BuildPlanner default orientation was changed from `2` to `1` so the first displayed pose is less flat and closer to the common build-planner convention.

Important limitation:

- The local renderer is still an approximation of Ankama/Barbofus WebGL rendering.
- It reproduces the selected skin parts well enough for static class portraits, but it does not fully reproduce native ordering, masking, color blending, and WebGL shader behavior.
- Subtle details such as eyes, belts, tiny overlays, and face accessories require reference comparison rather than manual visual guessing.

Useful extracted reference data:

- Barbofus page snapshot: `buildplanner_model_qa\barbofus_skinator.html`
- Extracted `breedInfos`: `buildplanner_model_qa\barbofus_breedInfos.json`

Next robust QA path:

- Capture reference canvases from the real Barbofus/Skinator renderer, or finish a faithful oracle renderer that applies exact part order, colors, masks, alpha, and shader rules.
- Compare local generated portraits against those references per class, gender, and orientation before treating the model set as final.
