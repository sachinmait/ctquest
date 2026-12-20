# Learning enrichment verification

Build: latest TWAU Adventure source plus this incremental update. No publication. Tests ran against the real static Vite production preview on desktop Chromium and emulated Pixel 5 Chromium. The unit suite also uses Vitest/jsdom and pure engine tests.

| Command | Observed result |
|---|---|
| npm run typecheck | Passed |
| npm run lint | Passed |
| npm run validate:curriculum | Passed: 4 source grades, 16 units, 59 IDs, 24 engines, all weeks/hours/worksheet mappings and fixtures; all schemas validated |
| npm run test | 158 passed, 17 files |
| npm run build | Passed; static dist about 3.3 MB |
| CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- --workers=4 | 86 passed, 4 deliberate skips (duplicate desktop-only audit cases), 0 failed, 3.2 minutes |
| CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/learning-resilience.spec.ts --workers=2 | 4 passed, 0 failed, 7.9 seconds (added after full run) |

**Total browser checks across the two final runs:** 90 passes, 4 skips. The 4 skipped mobile-project duplicate audits cover the exhaustive 320px expansion scan, 59-route verification, multi-viewport audit and subpath audit; desktop equivalents ran. The first targeted browser run found two subject-filter exact accessible-name test failures. Explicit select labels corrected the issue, and the entire final suite passed.

New checks:
- All 98 stable IDs match the existing experience catalogue; unique discover/how/takeaway/application/question fields; correct options appear in each position; 22 chapter links; bounded learning answers; old schema-v1 backups accepted and original progress preserved.
- Desktop/mobile real game controls: incorrect attempt and helpful feedback, optional demo wrong and right, actual successful game check, incorrect/valid learning check, save/reload and passport distinction from curriculum completion.
- Subject and skill filters return actual experiences; correct TWAU chapter link.
- Open sandbox test and Make Lab save expose ungraded transfer checks, without changing completion rules.
- Narrow 320px layout, keyboard focus/action and automated WCAG 2.0/2.1 A/AA scans of filter screen and open teaching/recap; no reported violations in these scanned states.
- Storage blocked: answers available in session and absent after reload as expected.
- Regression tests retained: all 192 arcade levels and 66 TWAU levels through real controls on desktop and mobile; all 8 creative Make Lab projects and 4 sandboxes; real original worksheet checks, separate teacher review, offline opt-in, subpath, local-storage fallback, no external requests in tested flows, 2D fallback, print and accessibility scans.
- Actual production-preview screenshots in docs/learning-preview.

Limitations:
- No clean npm ci in the restricted environment; reused already installed dependencies matching the unchanged lockfile. GitHub workflow independently runs npm ci.
- Vite emits an existing >500kB entry-chunk warning; current main JS is 583.44kB minified (161.68kB gzip). No new runtime packages. No claim that a performance target passes.
- Browser testing is Chromium desktop/mobile emulation, not all browsers or physical devices. No real child usability pilot or manual screen-reader-device verification. Content needs educator review and formal classroom pilot if used as research. Automated accessibility checks are not WCAG certification. Shared worked examples are authored per thinking-skill family; new transfer checks are per experience, not one per level. New subject tags are proposed curriculum connections except the existing chapter-specific TWAU labels.
- The published GitHub Pages URL is unchanged until the owner applies and deploys the patch.
