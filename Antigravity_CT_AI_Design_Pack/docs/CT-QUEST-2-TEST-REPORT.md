# CT Quest 2.0 | focused release checks

## Executed
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run test`: 26 suites, 723 passing tests, including 59 mission configurations rendered across 295 on-screen stages, action validation and in-world player integration. Existing tests for explicitly retired UI have been updated to the new expected behavior.
- `npm run validate:curriculum`: passed Python and Ajv; all four archived/source grades, 16 units, 59 IDs, 24 engines, week/time allocation and mappings preserved.
- `npm run build`: passed configuration validation and Vite static build. Existing warning: index and Three.js chunks exceed 500 kB (minified). No new dependencies. 
- `CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/quest2.spec.ts --workers=1`: 6/6 passed in 23 seconds, desktop and mobile browser contexts. Confirmed homepage/sidebar lifecycle, selected mode persistence, real binary puzzle completion with WebGL disabled, retired teacher route.
- Separate manual Playwright production preview, Chromium with software WebGL: real homepage island canvas, no sidebar, learning path after entering with sidebar, walk to Puzzle Plaza, open the real Cipher Carousel in-world game and return to the mentor, Shape Turntable 3D scene opens and switches to 2D, actual raycast click on Binary Vault toggles position 4 and retains state when switched to 2D. Desktop (1440×900), tablet viewport (1024×768), mobile viewport (390×844); no horizontal overflow on tested tablet and mobile home; no page errors during this smoke run.
- Browser screenshots in docs/quest2-preview, captured from the preceding production preview of the same implementation before very minor final spacing and takeaway-label edits. No mock screenshots.
- Spatial coverage audit: 36 games with all 3 levels supported, 108 levels (26 Maths/78, 5 original arcade/15, 5 expansion/15). Existing 3D pottery/sky scenes are not included in these conversion counts.

## Limitations / not claimed
- Existing historical e2e files remain; their old teacher, notes, step count, and homepage selectors require migration. The full historic browser suite was not rerun. Dedicated 2.0 focused spec executed as stated.
- Chromium desktop and emulated viewports are not physical tablets; Safari, Firefox, actual touch devices, WebGL performance on school hardware, screen readers, WCAG conformance, new offline-cache behavior, full export/import abuse suite and local voice output were not reverified in this milestone. No full device/accessibility or offline signoff is claimed.
- Full 3D rendering was exercised on representative boards, not all 108 levels; each supported math model/action is tested in the unit suite and coverage calculated from actual catalog. New creative/sandbox and game progress still relies on original validated logic.
- Physical beacons are game launch objects; direct raycast on the crystals themselves was not independently browser tested. Walking to a mentor and opening the real game was verified.
- Original worksheet content and official curriculum time ratios are retained even though teacher tools, mandatory off-screen interfaces and field-note collection are not part of the 2.0 learner experience. Existing human-review history is not fabricated or auto-approved.
- No repository push or production deployment. 
