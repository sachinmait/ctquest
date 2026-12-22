> Latest release: [FUTURE-TECH-TEST-REPORT.md](FUTURE-TECH-TEST-REPORT.md). Earlier reports are historical.

> Latest release: [EXPEDITION-TEST-REPORT.md](EXPEDITION-TEST-REPORT.md) covers Grade 5 TWAU and Challenge World. Earlier reports are historical.

> Latest CBSE Mathematics release: [CBSE-MATHS-TEST-REPORT.md](CBSE-MATHS-TEST-REPORT.md) for current results. Earlier reports below are historical.

> Latest assessment repair: 66/66 automated tests, 177 prediction options and 174 worksheet choice options explicitly tested. See [ASSESSMENT-REPAIR.md](ASSESSMENT-REPAIR.md). Browser verification of repaired deployment is pending.

# CT Quest — Product refinement test report

**20 December 2026 | Release candidate.** Prior release results are historical, not evidence for this redesign.

| Check | Status |
|---|---|
| npm ci | PASS |
| npm run typecheck | PASS |
| npm run lint | PASS |
| npm run validate:curriculum | PASS: 4 grades, 16 units, 59 IDs, 24 engines, canonical time allocation, configuration schema + sequence semantic checks |
| npm run test | PASS: 63 tests / 11 files, including 59 mission routes × 6 stage React DOM audit |
| npm run build | PASS: Vite static build |
| Real Chromium / browser e2e | BLOCKED: system Chromium binary missing; download denied HTTP 403 |
| Mobile/desktop rendering, automated axe, manual screen reader, 200% zoom, touch, print, real offline reload | NOT VERIFIED in this redesign |
| End-to-end completion of every worksheet | NOT VERIFIED; all mission stages rendered in jsdom |
| Child usability pilot and curriculum teacher signoff | NOT CONDUCTED |
| Deployment | NOT DONE |

See PRODUCT-REFINEMENT.md for scope, assumptions, testing instructions and outstanding gates.

## Playful theme and on-demand Three.js update (20 December 2026, IST)

### Actual validation results
| Test | Result |
|---|---|
| npm ci (pinned lockfile, including Three.js 0.180.0) | Passed |
| npm run validate:curriculum | Passed: 4 grades, 16 units, 59 IDs, 24 engines, week coverage, time allocation, JSON schemas and sample fixtures |
| npm run typecheck / npm run lint | Passed |
| npm run test | 66/66 passed, 12 files. All 177 opening choices; all 174 standard worksheet choice options; correct-to-incorrect edits; 354 rendered mission stages; capstone fixtures. |
| npm run build | Passed, static output with bundled fonts, local art, same-origin lazy 3D chunk and MIT license. |
| Full Playwright suite on actual headless Chromium 131 desktop and emulated mobile | Latest complete run: 32 passed, 1 failed, 3 skipped. The lone failure was two HTTP 404 console errors during an overlapping rebuild; stable-build isolated rerun passed 1/1. All 33 non-skipped tests have passed across the run and rerun; no single uninterrupted all-green run is claimed. The three desktop-specific coverage cases are intentionally skipped on the mobile project. |
| New playful-theme browser tests | 6/6 passed across desktop and emulated mobile, including grade trail, axe scans of home and world, wrong/correct feedback, resume, lazy load, real 3D controls or fallback, pixel toggle, WebGL denial, irrigation and neural views. |
| Browser smoke coverage | All 59 mission routes passed in desktop Chromium, no broken graphics or unexpected external requests or page errors. Existing responsive checks at 320, 390, 768, 1024 and 1440px plus 200% equivalent viewport/high contrast/reduced motion passed. |
| Offline first-load 3D | Separate real Chromium production-preview check passed: opt in, go offline, reload settings, open G6-U1-M1, first lazy-load the Three.js scene and rotate it. Both standard offline E2E tests also passed. |
| Curriculum preservation | 59 lesson JSONs and registry (60 files), 5 source curriculum files, 26 engine files byte-identical to prior corrected source. No existing dependency versions changed. |

### Legacy test repair
First full suite run before reconciling the older selectors: 25 passed, 8 failed, 3 skipped. The four desktop failing checks were reproduced on the previous corrected baseline. The earlier suite was still asserting outdated labels (saved on browser, old settings and portfolio headings), ambiguous mentor text, and a first-option-is-correct shortcut. Updated assertions to the actual visible labels, the explicit correct prediction by text, exact saved artifact count/titles and zero falsely credited mission mastery when only one task is passed. No answer or evaluator was altered to fit a test. The two phase 6 3D selectors now use the shorter learner-facing labels.

### Visual verification
Actual production screenshots in `docs/theme-preview/`: home, grade world, mission, mobile home, pixel, irrigation and neural 3D scenes. All three real WebGL scenes were rendered with local software WebGL in Chromium: rotation buttons work; blocking WebGL retains the complete 2D workspace. No continuous render loop is used.

### Remaining limits and gate
- Real Android/iOS hardware, Safari/Firefox, physical low-end performance, full manual screen-reader testing, independent teacher review and the child usability pilot remain untested. Do not claim full WCAG certification.
- Local build size about 2.7 MiB; lazy 3D chunk about 117.5 KiB gzip. Current eager JS about 359.9 KiB gzip across entry/vendor/mission chunks, above original proposed 300 KiB budget; inherited eager registry architecture retained to avoid a content-risking refactor. Representative low-end transfer/startup/FPS measurements remain open.
- Production browser tests use a local preview, not the live GitHub Pages URL. The existing static workflow is retained; publication requires repository owner review.
- Historical release archives in release/ were retained unchanged; use the newly built dist/ from this source, not old archived builds.

Gate: theme and assessment QA pass across the executed stable-build tests; performance target, independent review and real-device pilot remain open. Not a claim of full release certification.

## Grades 3–4 game-first arcade — 20 December 2026

### Executed
- `npm run typecheck`, `npm run lint`: passed.
- `npm run validate:curriculum`: passed all 4 grades, 16 units, 59 mission configs, weekly hours, ratios, schema and fixture checks.
- `npm run test`: 70/70 tests, 13 test files. Includes actual evaluators for all 96 level solutions and all blank failures; assessment regression for 177 original prediction options and 174 worksheet options; original mission/engine checks.
- `npm run build`: passed. Vite static dist approximately 3.0 MiB uncompressed on disk; new game page chunk separate, Three.js lazy, same-origin precache includes each chunk. Existing lockfile and dependencies reused, fresh npm ci not repeated in this sandbox.
- `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/arcade.spec.ts --workers=4`: final 6/6 passing (47.5 s). For each of 32 games, every level was completed through real buttons/selects at 1280×800 desktop and 390×844 mobile emulation, with blank failure, real success, saved stars, no horizontal overflow, page errors or external resources. Axe passed on initial game; Grade 5/6 absent from learner home. First pass found an ARIA label-without-role issue; corrected and reran all six tests.
- `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/phase*.spec.ts e2e/playful-theme.spec.ts e2e/arcade-resilience.spec.ts --workers=4`: 33 passed, 3 existing desktop-only QA tests skipped on mobile, 2 new resilience runs timed out at an exact label locator. Accessibility snapshot showed the correct combobox name; updated the locator to role+name, then reran both tests below. Original 33 executed regression tests passed including original all-59 route smoke test, assessment, print, storage denial, import/export, keyboard, subpath, opt-in offline and theme.
- `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/arcade-resilience.spec.ts --workers=2`: corrected test 2/2 passed. At 320px, clicked alternative pixel row/column controls, used keyboard Enter to paint, exercised lazy 3D fallback with WebGL deliberately blocked, no overflow, axe pass, prepared offline cache, loaded/reloaded the new Binary Vault while offline and confirmed empty answer rejected.
- Manual scripted production-browser 3D inspection: 8×8 pixel board edited; actual WebGL canvas present (software-rendered), displayed correct 0/1 height explanation. Screenshot docs/arcade-preview/pixel-3d.png. Gallery and world screenshots in same folder.
- Byte comparison to previous playful theme archive: all files under content/ (5), schemas/ (2), src/data/missions/ (60 including registry), src/features/engines/ (26) unchanged. Source contains all 59 original mission configs.
- Overall executed distinct Playwright cases: 41 passes, 3 pre-existing intentional mobile skips across suites; two selector failures resolved and rerun. No outstanding observed blocking test failures. Test reports refer to Chromium emulation, not physical devices.

### Limits and release gate
Educator review of new game variants and actual child usability/pilot are still required. No claim of WCAG certification, validated pedagogical impact, measured play-to-text ratio or real-world engagement. Full screen reader, real touch-device, Safari/Firefox, and physical GPU/low-end device testing were not carried out. Original educator guidance remains authoritative. Art is reused from the prior theme; game pieces use symbolic local icons with labels, not newly commissioned or game-specific full illustrations. In-game attempts reset on leaving a level; completed game levels persist separately from original resumable worksheets. Grades 5–6 are archived, not removed from source; old direct mission links continue to resolve. No live deployment/push or GitHub reconciliation performed.

## 64-game expansion — 20 December 2026

- Scope: 32 new games (16 per active grade), 96 authored new levels, 64 games and 192 levels total. Existing 32 game definitions, their evaluator and game-board implementation, all 59 original mission JSON/registry files, all content and schema files, and all 26 original notebook engine files remain byte-identical to the previous arcade release.
- `npm run validate:curriculum`: passed all 59 mission configurations, source curriculum and schema checks.
- `npm run typecheck`, `npm run lint`, `npm run build`: passed. Existing dependencies and lockfile reused; fresh dependency installation not rerun in this environment.
- `npm run test`: **74 tests passed across 14 files**. All 96 new authored solutions accepted and all 96 untouched boards rejected. Includes original 96 game levels, exhaustive original prediction (177 options), and standard worksheet (174 options) accuracy regression, local backup and progress isolation checks.
- First combined production-preview browser suite: `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/expansion.spec.ts e2e/arcade.spec.ts --workers=4` **14 passed**, 1.7 minutes. Initial fixture import error fixed by using the original persisted JSON envelope in the browser test.
- Full regression on polished build: `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/expansion.spec.ts e2e/arcade.spec.ts e2e/arcade-resilience.spec.ts e2e/phase*.spec.ts e2e/playful-theme.spec.ts --workers=4`: **52 passed, 4 intentionally skipped**, 2.2 minutes. Three legacy desktop-only release checks not duplicated on mobile; one additional 320px evidence check not duplicated on mobile. All 192 levels played through real learner controls on both 1280×800 and 390×844 Chromium emulations, including untouched-board rejection, solution acceptance, no unexpected horizontal overflow, no external resource requests, and no page errors in the all-games sweeps.
- Browser verification also exercises old and new game progress on reload, separate notebook completion, old notebook links, local teacher workflows, guest/blocked-storage behaviour, export/import guards, subpath routes, opt-in offline play and reload, WebGL fallback, representative axe checks, keyboard and 320px layouts. The full original 59-route desktop smoke test still passes; Grades 5–6 remain archived rather than erased.
- Actual screenshots of seven representative production views are stored in `docs/expansion-preview/`; inspection prompted correction of the feature plot axis alignment, calibrated chart scaling and connector elbow artwork before final full regression.
- No external runtime resources, new libraries, server/backend, or remote AI services introduced. Existing optional Three.js experience is retained; new simulations operate locally on authored toy data.
- Limits: new material awaits independent teacher review, age-appropriate child usability observation and actual device testing. Safari/Firefox, physical Android/iOS, full manual screen-reader review and low-end performance are not independently tested. Existing assets and shared visual control primitives are reused; no promise of 64 individually illustrated 3D games or of 192 unique engines. Prior performance/accessibility limitations remain applicable. Completed levels persist; an in-progress new board resets when leaving it. No live GitHub publish, merge or push. Use the updated source, not historical release ZIPs within the project.

- Final wording-only sensor change labels the sample readings as simulated. Rebuilt successfully (dist 3.1 MiB on disk) and reran the desktop Grade 3 expansion sweep: 1/1 passed (30.6 s), all 48 new Grade 3 levels. No evaluator changed.

## Gameplay polish and Make Lab – 20 December 2026

### Verified scope
64 original games / 192 original levels and 8 optional creative projects. Byte comparison against the preceding full source archive: content (5 files), schemas (2), original mission registry and 59 lesson JSONs (60), original notebook engines (26), both arcade catalogs, baseline arcade GameBoard, types and engine, entire 5-file expansion feature and both dependency manifests unchanged. No source deletions or new dependencies. All new project state is separate from original progress/correctness.

### Executed initial and stable-build checks
- `npm run validate:curriculum`: passed all 4 grades / 16 units / 59 mission configurations, schema, original weekly coverage, time allocation and fixtures.
- `npm run typecheck`, `npm run lint`, `npm run build`: passed. Reused lockfile and installed dependencies, fresh npm ci not repeated in the restricted execution environment.
- `npm run test`: 82 tests across 15 files passed, including 8 new studio tests, all 192 game solutions/blank rejection, 177 original prediction choices and 174 original worksheet choices.
- Initial browser execution with system /usr/bin/chromium failed to launch (wrapper present but executable absent). Restored the already installed local Chromium binary (131.0.6778.0) from the previously used test dependency; this was an environment failure, not a test pass.
- Subsequent new-studio trial uncovered ambiguous selectOption string matching (numeric option value vs visible label), a transient animation-frame expectation and two accessible-label mismatch violations (one inherited profile link and one new sound button). Replaced selectors with role and explicit value, asserted pause/step/resume instead of an ephemeral frame, and corrected accessible labels. No assessment answer key was altered.
- Production screenshot evidence in `docs/polish-preview/`: real gallery, game coach, garden route, theatre, poster and 320px/mobile views. Inspected screenshot readability; improved thumbnail spacing and optional print summary. No new commissioned character art.
- Full production-preview regression: `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- --workers=4` **64 passed, 4 intentionally skipped (2.5 minutes)**. Three legacy desktop-only mobile duplicate tests and one desktop-only 320px duplicate. All 192 game levels played with real controls in both Chromium 1280×800 and 390×844 emulations. Eight studio projects edited, saved and reopened on both sizes; new project progress remains independent. Actual oscillator starts verified only after audio opt-in; mute verified; tests exercise both game families, normal-motion route pause/resume/rewind, reduced-motion state, 320px keyboard editing, representative axe WCAG 2.2 AA-tagged check with zero reported violations, local reset, blocked-storage guest session, opt-in offline preparation and offline reload. Original 59-route desktop smoke, import abuse, privacy, subpath navigation, worksheet and WebGL fallback checks passed. 
- Final delivery refinements: reject gapped arrow programs on import, reset preview state with the design, improve miniature thumbnail spacing and compact A4 print. `npm run typecheck`, `npm run lint`, `npm run build` passed again; `npm run test -- --run src/tests/studio.test.ts`: **8 passed**; `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/studio.spec.ts --workers=3`: **12 passed (18.7 seconds)** on final delivery build. Final gallery thumbnails recaptured; optional pixel postcard print to actual single-page A4 PDF in docs/polish-preview, eight binary codes verified against rendered design. 
- Static dist roughly 3.1 MiB on disk, lazy StudioPage chunk ~6.6 KiB gzip. Existing eager bundle architecture remains above proposed initial 300 KiB gzip budget; Vite warns about ~503 KiB uncompressed entry chunk. No new runtime packages or network services; no low-end physical transfer/FPS measurement claimed. Physical devices, Safari/Firefox, actual speaker listening, complete manual screen reader review and independent educator/child usability pilot remain untested. Sound cue scheduling (not audible quality) verified in muted headless browser. 
- No outstanding observed blocking test failures. All creative content proposed for educator approval; one saved editable design per project, no auto-grading. Source only, no live publishing. Prior limitations remain applicable.

## TWAU Adventure Lab | 20 December 2026
### Evidence and results
- Scope preservation: byte comparison with Make Lab Full Source confirms 5 content files, 2 schemas, 60 mission registry/config files, 26 original notebook-engine files, 4 Make Lab files, both arcade catalogues/engines, 5 expansion-module files, and dependency manifests unchanged. No file deletions; patch only adds or changes extension and integration paths.
- `npm run validate:curriculum`: 59 mission lesson/config schemas, all 4 archived/active grades, 16 units, weekly coverage and original screen-time budget passed.
- `npm run typecheck`, `npm run lint`, `npm run test -- --reporter=dot`: passed **155 tests across 16 files**. New unit cases include each of 66 objective level examples and starter failures, four open model changes, bounds/invalid import, preservation of previous passing test, old backup compatibility and JSON restoration. Prior assessment regression still checks all original choice options. Initial test found a starter terrain layout already passed the middle scenario; changed the starter to a genuine unfinished layout and reran successfully.
- `npm run build`: passed. Existing installed lockfile dependencies reused (fresh `npm ci` not performed here). Static dist ~3.2 MiB on disk, no new runtime dependency, optional Three.js chunk still lazy. Existing Vite 500 kB warning now applies to ~538 kB minified entry; initial transfer budget remains above target. No fresh device performance measurement.
- First production browser pass exposed ambiguous label matching in note selects; supplied explicit unique accessible names, moved prediction before test, and reran. Reviewed actual screenshots and corrected the family diagram to match evaluator graph. New card previews show real model states.
- Full production regression `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- --workers=4`: **80 passed, 4 intentional desktop-only duplicate skips, 3.2 minutes**. All 258 objective levels exercised through real controls in desktop Chromium 1280×800 and mobile 390×844 emulation; 12 open projects edited and tested/saved; original 59 mission route smoke and worksheet assessment checks. No external requests/page errors in all adventure runs. Keyboard interaction, 320px overflow, reduced motion, representative axe WCAG AA-tagged checks (zero violations on waterworks), 3D denied fallback, local save/reload, blocked-storage guest session and opt-in offline preparation/reload verified. Four sandbox saves and portfolio exact-level return verified separately.
- Print refinement: added distinct last-tested print snapshot and full non-clipped reflection text; final typecheck/lint/build passed; final delivery browser suite `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/adventures.spec.ts --workers=4`: **16 passed in 30.7s**. Final A4 PDF directly rendered from saved Pottery Studio note: one page, complete prediction, reflection, height 2, width 4, opening 1, dots; text extraction checked. Both optional 3D canvases actually mounted and screenshot in headless WebGL; forced no-WebGL equivalent passed too. Screenshots and actual PDF in docs/twau-preview. 3D pot visual is a geometry preview; full decoration choices are shown in 2D. 
- No known blocking automated defects; new models are limited classroom simulations, not accurate hydraulic, aerodynamic, agricultural, food-safety, solar or clinical predictions. Chapter-level alignment only, not exhaustive competency certification. Teacher review and child usability pilot, actual speaker listening, full manual assistive-technology audit, physical devices/Safari/Firefox and low-end GPU performance still untested. No new dependency or deployment made. Original opt-in service worker remains. 
- Final small integration refinement: both grade hubs now link directly to their correct Explore gallery. Final typecheck, lint and static build passed; actual production-browser click from each Grade 3 and Grade 4 hub opened its matching gallery, and Grade 3 at 320px showed no horizontal overflow. Full 80-test regression above predates final print and link-only changes; new 16-test regression predates only the two grade-hub links.

## Learning enrichment update
See [LEARNING-TEST-REPORT.md](LEARNING-TEST-REPORT.md) for the actual 20 December 2026 build and regression results, including 158 unit tests, 90 browser passes across two final runs, 4 deliberate skips, screenshots and limitations.

## Learning path and sidebar increment (21 December 2026)

See [LEARNING-PATH-TEST-REPORT.md](LEARNING-PATH-TEST-REPORT.md) for the actual new catalog, navigation, persistence, offline and accessibility regression results. Prior phase reports are historical.

## Adventure Universe visual update (21 December 2026)
See QUEST-UNIVERSE-TEST-REPORT.md for 627 passing unit/integration tests, final 10/10 focused Playwright cases, desktop/mobile 3D and forced fallback evidence, and remaining limitations. Production build passed with the pre-existing main-chunk size warning.

## Live homepage 3D world
See [HOMEPAGE-3D-TEST-REPORT.md](HOMEPAGE-3D-TEST-REPORT.md) for observed release checks and limitations. Typecheck, lint, build, 627 unit tests, 14 focused browser regression cases, and 6 final post-CSS focused browser cases passed.

## Living Atlas
See [LIVING-ATLAS-TEST-REPORT.md](LIVING-ATLAS-TEST-REPORT.md) for model decode, raycast, projected poster alignment, 631 unit/regression tests, typecheck, lint, static build, actual asset sizes and limitations. Live browser acceptance remains outstanding.

## Explorer chapter follow-up (22 December 2026)
639/639 Vitest checks passed, TypeScript, lint, curriculum, static build, atlas/actor decoding and 936 walking ground intersections passed. All prior content paths preserved. Playwright execution blocked by missing Chromium executable; real browser acceptance has not passed and remains necessary. See EXPLORER-TEST-REPORT.md for precise scope and local test instructions.

## CT Quest 2.0 continuation
New milestone test evidence and precise scope limitations: see [CT-QUEST-2-TEST-REPORT.md](CT-QUEST-2-TEST-REPORT.md). Historic test results above describe earlier releases.

## CT Quest 2.1 Teaching first (22 December 2026)

See [Teaching first update](CT-QUEST-TEACHING-FIRST.md) for the scoped learner experience, changes, tests, and limitations.

## CT Quest 2.2 reading-first guidance (22 December 2026)

See [Visual teaching update](CT-QUEST-VISUAL-TEACHING.md) for implementation, checks and scope. This update replaces optional learner voice narration with visible written guidance.
