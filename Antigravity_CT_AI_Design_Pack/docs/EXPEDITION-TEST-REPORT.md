# Grade 5 TWAU and interdisciplinary Challenge World — release verification

21 December 2026 (IST). This report applies to the incremental expansion on top of the CBSE Maths release; earlier reports describe their own releases.

| Verification | Actual result |
|---|---|
| TypeScript / ESLint | PASS: `npm run typecheck`, `npm run lint` |
| Vitest | PASS: 569 tests, 19 files. Includes all new stage fixtures, valid alternative solutions, original assessment regressions and original curriculum coverage. |
| Curriculum validators | PASS: original 59 canonical IDs, 4 grades, 16 units, 24 engines, time/worksheet mapping, schema and fixtures. The 29 new adventures use their own typed content and unit validation. |
| Production Vite build | PASS; local static chunks and local assets. Existing large-chunk warning: main JS approximately 695 kB minified / 202 kB gzip. |
| Targeted combined Playwright regression against real production preview | PASS: 72 passed, 6 intentionally skipped (desktop-only exhaustive tests excluded from mobile). |
| Additional teacher guide and print Playwright run | PASS: 2 passed (desktop and emulated mobile). |
| All 87 new levels, every new adventure (desktop) | PASS: rejected untouched incorrect setups, accepted authored valid setups, verified three-stage completion and tested snapshots; no page errors or third-party requests observed. |
| Representative mobile, including 320px layout and reduced motion | PASS: all six new model families tested without horizontal overflow. |
| Automated accessibility | PASS: axe checks for representative models on desktop and emulated mobile against WCAG 2/2.1/2.2 AA tag sets; keyboard activation of pattern tiles tested. Not a manual accessibility certification. |
| Grade/chapter navigation; learning question; saving; portfolio | PASS on desktop and emulated mobile: chapter filter, retry after wrong transfer response, saved field notes after reload, grade and subject filters, profile progress. |
| Offline and storage denial | PASS on desktop and emulated mobile: after explicit offline preparation, reload and test a Grade 5 route; storage-denied session can play but does not falsely claim persistent saves. |
| Teacher guide and print artifact | PASS on desktop and emulated mobile: grade filtering, actual chapter connections, tested field-note record and model visible in print media, interactive controls hidden. Physical printer / printed PDF pagination not checked. |
| Existing content | Prior source files and original game data preserved. Original Maths, learning guidance and TWAU targeted suites included in combined regression (see command below). |

Commands executed in the existing dependency environment:

```sh
npm run typecheck
npm run lint
npm run test
npm run validate:curriculum
npm run build
CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/expedition.spec.ts e2e/cbse-maths.spec.ts e2e/learning.spec.ts e2e/learning-resilience.spec.ts e2e/adventures.spec.ts --workers=4
CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/expedition.spec.ts --grep "teacher chapter guide" --workers=2
```

Initial strict-locator ambiguity and an ARIA role issue on the budget graphic were corrected before the successful combined regression. The final two teacher tests were added afterwards. Eight actual browser previews are included in `docs/expedition-preview/`; these show the implemented UI, not mock-ups.

## Boundaries

- Existing installed dependencies reused; no fresh npm ci run for this increment. No dependency changes. Run npm ci on the target repository.
- Full legacy Playwright suite was not repeated in this increment. Representative mobile checks, not all 87 levels on actual mobile hardware. Firefox, Safari, physical touch devices, manual screen reader checks, physical print, child pilot, teacher signoff and published GitHub Pages deployment are not verified.
- New adventures are thematic supplementary chapter mappings, not official CBSE or NCERT material and not a pagewise audit. The six model types are reusable, with 87 authored stages and context-specific goals; scenarios are discrete rather than persistent interconnected simulations. Fictional data are identified as teaching models. No new external assets or services.
