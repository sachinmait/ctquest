# Spatial Workshops verification

Source baseline: previous CT Quest 2.2 visual teaching package, with the corrected teaching-first test. This did not modify the user's local Git checkout or deploy.

- TypeScript, ESLint, curriculum validator, Ajv schema validator and production Vite build: passed in local source verification.
- Full Vitest suite: 790 tests across 28 test files passed (including authored progress and assessment cases, 3 new spatial audit tests and the existing spatial tests). The audit was rerun after updating level descriptions; all 3 tests passed.
- New geometry tests check the three authored cube nets: six distinct faces, opposite normals and correct authored opposite pairs. All 229 active experience identifiers match the experience catalogue exactly. Geometry and actionable environment / expansion control indices checked.
- Browser test command: `CHROMIUM_PATH=/usr/bin/chromium npm run test:e2e -- e2e/spatial-next.spec.ts e2e/quest2.spec.ts e2e/visual-teaching.spec.ts --workers=2`. 14 launch attempts were blocked before page execution, because the installed Chromium wrapper refers to a missing `/usr/lib/chromium/chromium` binary. These are not passing browser tests and do not establish a product-level failure. Consequently no screenshot or real-device performance claim is made.
- Added focused Playwright tests for net folding/rotation, incorrect/correct assessment, 2D mode and explicit WebGL initialization failure, plus waterworks pass/fail on desktop and mobile emulation. Run these with installed Chromium on a development machine before publishing.
- Existing non-blocking Vite large chunk warning retained. WebGL performance, actual touch interactions, tablet and older hardware rendering, complete production accessibility tests, cache/offline behaviour and complete legacy end-to-end suite remain unverified for this patch.

No account, analytics, remote assets, additional runtime packages or new APIs were introduced. Existing curriculum mappings, original assessment evaluators and saved IDs remain.
