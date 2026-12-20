# CBSE Maths Quest release verification

Test date: 21 December 2026 (user's date). Source-only update. The previous reports remain historical.

## Actual commands and evidence

| Command or check | Actual result |
|---|---|
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npm run test` | PASS: 18 files, 419 tests, including 261 Maths tests and original 59-notebook assessment tests |
| `npm run validate:curriculum` | PASS: unchanged 59 original mission configurations, source time arithmetic and fixtures; schema validation passed |
| `npm run build` | PASS: static dist; new lazy MathsPage chunk 23.64 kB (7.66 kB gzip). Existing main chunk is now 652.17 kB (186.77 kB gzip); Vite warns about the 500 kB threshold. |
| `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/cbse-maths.spec.ts e2e/learning.spec.ts e2e/learning-resilience.spec.ts e2e/arcade.spec.ts e2e/playful-theme.spec.ts --workers=4` | PASS: 43 browser cases; 3 intentional skips (exhaustive mobile repeats; representative mobile tests passed). |
| `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/cbse-maths.spec.ts --grep 'offline reload\|storage is denied' --workers=2` | PASS: 4 browser tests, desktop and mobile |
| Package CRC and original file preservation | Independently checked by packaging script; no prior files removed; original curriculum, engines, configs, existing game and adventure catalogues and package files unchanged. |

Reused installed lockfile-compatible dependencies in this environment; no fresh npm ci performed for this patch. Test environment was local production preview with Chromium desktop and mobile emulation, not a live deployed URL. Previous historical test runs do not represent this release.

## What the new browser tests actually did

- Opened all three grade galleries with 43 chapter groups; drove every one of the 86 new games' 258 challenges from the actual learner controls on desktop. For every challenge first pressed Check with empty state and confirmed rejection, then completed a known valid solution and asserted success; confirmed persisted level arrays. Blocked all external runtime requests and asserted no page errors.
- Repeated representative boards for slot/number, cubes, fraction, pixel, route, pouring, factor-pair and cipher on desktop and 320px mobile, ran axe WCAG A/AA checks (automated, not full WCAG conformance), verified no horizontal document overflow. Initial audit exposed a heading contrast problem; corrected before rerun.
- Grade 5 landing and chapter selection, incorrect/correct learning question, reload, portfolio, subject filtering.
- Prepared opt-in offline cache, disconnected and reloaded a Maths route, keyboard-opened the guide, solved and persisted a level. Storage-denied runs played in-session and correctly lost the score on reload.
- Rechecked representative legacy game, learner guides, original arcade and 3D fallback tests. Original worksheet prediction and MCQ correctness remains tested across 59 source missions in Vitest.

## Screenshots

Actual production-preview JPGs: [home](cbse-maths-preview/home.jpg), [Grade 5](cbse-maths-preview/grade5.jpg), [cube model](cbse-maths-preview/cube.jpg), [fractions](cbse-maths-preview/fractions.jpg), [symmetry](cbse-maths-preview/symmetry.jpg), [mobile](cbse-maths-preview/mobile.jpg), [teacher map](cbse-maths-preview/teacher.jpg).

## Known limits and decisions

- Grade 5 Mathematics only in this release; Grade 5 TWAU needs its own source review. Not CBSE-approved or a full verification of official learning outcomes. Teacher pilot and review pending.
- Game progress records cleared levels, not unfinished Maths board state. Prior worksheets, drafts, open studios and game IDs retain their original behaviour.
- Shared mechanics but different authored tasks; existing art and sounds retained, new local vector diagrams and isometric model. No new dependency or server.
- Real iOS/Android devices, screen reader manual usability, and a complete fresh rerun of all legacy Playwright specs were not tested for this update. Extensive mobile emulation and automated checks are not a substitute. All original mission DOM and assessment unit checks passed. GitHub Pages deployment not attempted.
- Arithmetic and shapes are original supplementary puzzles, not copies of the CBSE handbooks. Local practice does not establish independent mastery, nor replace unplugged tasks.
