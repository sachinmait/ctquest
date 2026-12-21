# Adventure Universe verification (21 December 2026, IST)

Baseline: previous CT Quest Learning Path source snapshot, preserved separately. No game content, evaluator, worksheet, curriculum map or storage schema was modified. No new package was installed.

| Check | Actual result |
|---|---|
| TypeScript / ESLint | PASS on final files, including new browser tests. |
| Unit/integration Vitest | 627/627, 22 test files (624 existing + 3 collection tests) on the initial implementation. Final visual-only 3D geometry/shadow refinements received a fresh typecheck, lint, production build and browser regression. |
| Curriculum & configuration | PASS; 4 archived/canonical grades, 16 units, 59 original mission IDs and lesson configs; 217 active game IDs exactly once, 651 levels. |
| Practice spelling | PASS, 364 text files before adding this test report. |
| Production build | PASS; Vite's pre-existing main chunk size warning remains (~735 kB minified). Three.js is locally bundled, lazy loaded by optional 3D routes. |
| Targeted Playwright browser regression | 10/10 on final build: desktop and mobile Chromium projects. Both loaded actual WebGL, rotated and selected 3D destinations; both verified the 2D equivalent and simulated WebGL denial. |
| Accessibility | Automated axe WCAG A/AA tags passed for home and path in desktop and mobile Chromium. Existing side navigation keyboard, mobile modal Escape/focus restoration and 320px overflow checks passed. |
| Data and network | Verified all 12 badge slots start unearned, grade filter returns four, actual grade/trail links and grade 5 saved progress resume correctly. In the new journey no page errors or outside network requests were observed; third-party network was blocked. |
| Offline | Existing opt-in offline path regression passed both projects and build manifest includes lazy 3D module and new bundled art. Actual 3D WebGL while offline was not separately exercised. |
| Visual evidence | Actual home, illustrated map, live 3D view and collection screenshots for desktop and mobile in docs/universe-preview. |

Commands:
```sh
npm run typecheck
npm run lint
npm run test
npm run validate:curriculum
node tools/check_practice_spelling.mjs
npm run build
CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/universe.spec.ts e2e/learning-path.spec.ts e2e/professional-theme.spec.ts --workers=4
```

Dependencies were reused in the sandbox, not reinstalled with npm ci. All targeted browser tests and the full unit suite passed; the complete historical Playwright suite was not repeated. Firefox, Safari, real school-device GPU performance, manual screen readers, full WCAG conformance, physical print and published GitHub Pages remain unverified. The 3D diorama is a selectable map, not a full 3D remake of all 217 games. No backend, new persistence fields or deployment; final roll-out needs user/educator acceptance.
