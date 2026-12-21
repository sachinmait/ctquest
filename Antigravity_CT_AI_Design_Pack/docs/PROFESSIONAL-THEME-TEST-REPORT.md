# Adventure Edition theme verification

21 December 2026 (IST), tested against the cumulative Grade 5 Future Tech source package, not against the deployed GitHub Pages site.

| Check | Actual observed result |
|---|---|
| Final TypeScript and ESLint | PASS. |
| Vitest full existing suite | PASS: 620 tests across 20 files. Run before final spacing and grade-chooser focus adjustment; final browser tests and typecheck/lint repeated. |
| Original curriculum and mission schemas | PASS: 4 source grades, 16 units, 59 IDs, 24 engines, allocation, mappings and fixtures. Canonical curriculum content unchanged. |
| Practice spelling | PASS: current text sources, content, documentation and tools scanned; all word forms standardised, including archived mission configuration copy. Historical binary releases and screenshots not rewritten. |
| Vite production build | PASS. Main chunk remains approximately 721 kB minified / 211 kB gzip with a pre-existing chunk size warning; original generated hero is approximately 149 KiB WebP and listed in the offline manifest. |
| Desktop and emulated mobile browser regression | 70 cases across Maths, TWAU Grade 5, Challenge World, Future Tech and professional theme: initially 58 passed, 10 intentional desktop-only exhaustive test skips, 2 failed solely on stale expected Grade 5 Maths subject-card count (53 vs actual 58, after five Future Tech experiences were added). Corrected the expectation to 58 without changing educational content. |
| Final targeted desktop/mobile rerun | PASS: 10/10 cases, including both corrected Maths subject tests, both updated homepage/Practice-label tests, and six older arcade, expansion and mission navigation tests. No outstanding failures in the tested scope. |
| Representative accessibility | Automated axe checks passed on homepage and representative tested game boards, plus keyboard mentor selection, 320px viewport overflow checks, reduced-motion emulation and keyboard game activation. |
| Local-only/learning checks | External requests blocked during relevant scenarios; no observed page errors or outside requests. All 258 Maths levels, 48 Future Tech levels, 42 Grade 5 TWAU levels and 27 challenge levels were exercised in the browser, including correct/incorrect responses as implemented in their test fixtures. Offline and denied-storage checks passed for covered games. |
| Visual evidence | Nine running-browser desktop and emulated mobile screenshots in `docs/professional-preview/`, including 320px home. Home, Grade 5 Maths, Grade 5 Future Tech and Teach the Robot reviewed. |

Exact commands:

```sh
npm run typecheck
npm run lint
npm run test
npm run validate:curriculum
node tools/check_practice_spelling.mjs
npm run build
CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/professional-theme.spec.ts e2e/futuretech.spec.ts e2e/cbse-maths.spec.ts e2e/expedition.spec.ts --workers=4
CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/cbse-maths.spec.ts e2e/professional-theme.spec.ts e2e/arcade.spec.ts e2e/expansion.spec.ts e2e/playful-theme.spec.ts --grep 'Maths worlds, practice|adventure homepage|Future Tech covers|two grades show|world trail, accessible' --workers=4
```

No dependencies changed; reused installed dependencies (no fresh npm ci in this increment). Source and patch archives are byte-checked against the baseline; curriculum source and game engine logic unchanged except the requested spelling in user-facing text. No deletion of existing files. Hero uses 3D-style original imagery, not a live 3D scene. All existing Three.js mechanics remain. Firefox/Safari, real phones, assistive technology, physical printing, all-screen WCAG compliance and published page verification not repeated; educator acceptance and child usability pilot remain recommended. No deployment performed.
