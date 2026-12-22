# CT Quest 2.3 — Spatial Workshops

## What this release delivers
A static, source-only enhancement to the CT Quest 2.2 reading-first release. No additional dependency, external runtime service, login, voice narration or teacher interface. Written mentor introductions, concept examples, level goals, assessment criteria, local records, optional sound and learning takeaways remain. This is a spatial-workshop upgrade, not a claim of a new physics engine or a completed walkable world for every activity.

### Cube Net Workshop
The six actual labelled net faces are connected using hierarchical edge hinges. Fold with a slider or smooth animation; turn the model to inspect the opposite faces; zoom or select the overhead view. The authored net coordinates alone produce the shape. The three authored challenges still use their original answer checks. Reduce-motion preference disables the folding animation. The original labelled 2D net and all answer controls remain usable when WebGL fails or the learner selects 2D.

### New and retained spatial teaching experiences
- Mathematics: cube nets, clocks, direction compasses, quantity/measurement trays, existing cube stacks, fraction models, pour puzzles and spatial paths/designs.
- Future Tech: connected islands and bridges, clock hands, floor layouts, robot grip controls, received packet repair, growth diary, snack assembly; retained traffic, binary, pixel and route workbenches and existing expansion models.
- Explore TWAU and interdisciplinary challenges: plant parts, habitats and pollination, water allocation, cargo boats, solar panels, landforms, town and garden layouts, ramp/gear models, spatial budget/route/pattern activities. Spatial scenes adapt to the same game setup used by the existing evaluation. Water/cargo/mechanical models are educational visualisations, not physical fluid or dynamics simulations. Older dedicated pottery and orbit models are retained.
- Make Lab: route playback, pixel editing and gadget stimulus/output model continue to use saved creative state.

### Per-activity audit
See [SPATIAL-ACTIVITY-AUDIT.csv](SPATIAL-ACTIVITY-AUDIT.csv) for all 229 currently active learning experiences. The rows are generated from the actual experience catalogues and level model availability. “Full” means all authored levels (or a single creative activity) have a spatial scene; “Partial” means at least one. “Direct” is a fold control, an actionable object or label within the spatial model, as opposed to a view-only model with existing accessible setup controls.

| World | Activities | Full | Partial | Spatial levels / activity instances | Direct |
|---|---:|---:|---:|---:|---:|
| Maths | 86 | 46 | 0 | 138 / 258 | 102 |
| Future Tech arcade | 32 | 5 | 0 | 15 / 96 | 15 |
| Future Tech expansion | 32 | 12 | 0 | 36 / 96 | 27 |
| TWAU | 42 | 17 | 8 | 62 / 126 | 40 |
| TWAU Sandbox | 4 | 4 | 0 | 4 / 4 | 4 |
| Challenge World | 9 | 0 | 9 | 14 / 27 | 11 |
| Grade 5 Future Tech | 16 | 1 | 0 | 3 / 48 | 3 |
| Make Lab | 8 | 3 | 0 | 3 / 8 | 2 |
| Total | 229 | 88 | 17 | 275 / 663 | 204 |

105 experiences have at least one meaningful 3D scene, including existing scenes; 124 are intentionally 2D. The 275 spatial instances include inspection-only scenes, 204 direct actions, and the existing standalone pottery/orbit scenes. Geometry, movement, physical objects, spatial systems and manipulatives benefit from a spatial representation. A chart, cipher, truth-checking card, word puzzle or exact data comparison can be best in a flat interface. These numbers are implementation coverage, not usability test results.

The model's scene descriptions and state are not a substitute for evaluating the pedagogy with learners. Retain the current 2D mode wherever enabled. The cameras use click/tap actions and horizontal drag, with turn/overhead/zoom controls accessible independently of drag. Existing DOM controls remain the accessible input path. No requirement to complete the game in 3D.

## Apply from the repository root
After saving your current changes, run:
```sh
cd "$(git rev-parse --show-toplevel)"
unzip -l ~/Downloads/CT_Quest_Spatial_Workshops_Patch.zip
unzip -o ~/Downloads/CT_Quest_Spatial_Workshops_Patch.zip
cd Antigravity_CT_AI_Design_Pack
npm run typecheck
npm run lint
npm run validate:curriculum
npm run test
npm run build
npx playwright install chromium
npm run test:e2e -- e2e/spatial-next.spec.ts e2e/quest2.spec.ts e2e/visual-teaching.spec.ts
```
Archive paths contain the project folder exactly once. Do not unzip the archive from inside that folder. Inspect the patch diff before committing, and use your normal Git branch and PR workflow. On a Mac, the Playwright installation step requires internet access (development only). Once installed, the build and runtime remain static and self-contained.

## Next steps, not part of this patch
Real tablet and desktop learner checks, especially control labels, camera framing and text in crowded spatial scenes. A later engine-based pilot could stage one coherent walkable learning world, with real character animation, object interactions, collision and authored environments, while retaining data-driven mastery and teaching panels. No platform migration has been made.
