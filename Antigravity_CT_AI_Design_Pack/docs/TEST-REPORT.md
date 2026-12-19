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
