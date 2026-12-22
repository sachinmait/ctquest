# Explorer chapter verification (22 December 2026)

| Executed check | Observed result |
|---|---|
| TypeScript typecheck | Passed |
| ESLint | Passed |
| Curriculum and configuration validation | Passed: 4 grades, 16 units, 59 mission IDs, 24 engines, week coverage, time allocation, worksheet mappings and fixtures; Ajv passed |
| Vitest | 639/639 tests in 25 files, including 6 route/terrain/state tests and 2 new mocked-renderer interface tests; original objective assessment regressions passed |
| Production build | Passed, with existing large chunk warning (Three.js module and main index) |
| Original atlas GLB validation | Passed for Grades 3, 4, 5; all 12 destination raycasts and poster alignment, animation nodes |
| Walking geometry | 936 ground samples against decoded grade GLBs (312 per grade); all valid; 0.21–0.61 world units above origin |
| Actors and placements | 5 actual GLB files decoded; explorer 4 limb pivots and 4 tintable materials verified; 12 mentor ground placements validated |
| Static precache manifest | Verified built paths exist and all 8 model assets, 12 grade-subject covers and lazy WalkWorld chunk present |
| Practice spelling | Passed |
| Baseline comparison | No source files removed; curriculum and existing gameplay/assessment/progress catalogs unchanged; package lock unchanged |
| Playwright discovery | 4 new test cases across desktop and mobile profiles discovered |
| Playwright execution | Desktop attempt blocked before the test started: Chromium headless executable not installed. Not a browser pass. |

The route tests verify all four grade-specific destinations, continuous incremental movement along graph edges, routing between every station, stop/resume, direction selection and immediate reduced-motion arrival. UI tests use a mocked renderer to verify the real React controls, dialogue, grade-specific links and failure fallback. The real meshes are decoded and raycast separately in Node. An initial parallel full-suite test timed out waiting for the existing lazy route; its assertion was kept intact with a larger wait, and the complete suite then passed.

Artwork was rendered locally in Blender from the bundled models. The preview contact sheet is an artwork review, not a screenshot of the website. Full-body collision, actual WebGL animation, shader and shadow behaviour, touch ergonomics, real keyboard/browser focus, real-device 320px layout, Safari, accessibility audit, local service worker offline reload and hardware performance require browser acceptance. The package uses installed lockfile dependencies; no fresh npm ci performed. No deployment performed.

## Acceptance on the user's Mac
```sh
npm run typecheck
npm run lint
npm run build
npx playwright install chromium
npx playwright test e2e/explorer-walk.spec.ts e2e/living-atlas.spec.ts e2e/home-3d.spec.ts
```
Also open the local development build on laptop and mobile. Walk manually on every grade's bridge, try directional controls, turn camera, follow/overview, outfits, stop and return, meet each guide, ask for a tip and start the next game. Check actual animation and layout. Test reduced motion, WebGL disabled, no external network and opt-in offline preparation before release. Existing normal Map and Explore in 3D modes must still work. Walking is optional and does not record a learning achievement.
