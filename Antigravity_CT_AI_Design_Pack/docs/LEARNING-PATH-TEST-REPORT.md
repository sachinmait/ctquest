# Learning path and sidebar verification (21 December 2026, IST)

Increment tested against the previous Adventure Edition professional theme ZIP. No new dependency, game content, data schema, server or API.

| Check | Observed result |
|---|---|
| TypeScript and ESLint | PASS. |
| Full Vitest suite | 624 passed across 21 files (620 prior tests plus four new path tests). |
| Catalog audit | All 217 fixed-goal game IDs exactly once, 651 levels, no archived Grade 6 or creative studios counted, correct chapter/station order. |
| Curriculum and 59 mission schemas | PASS, original canonical source unchanged. |
| Practice spelling check | PASS. |
| Vite production build | PASS, existing main-chunk warning remains. Lazy path chunk included in the static offline manifest. |
| Desktop and mobile Playwright navigation regression | 16 tests: 14 passed initially, including both new learning-path journeys, the theme, Maths, Grade 5 Future Tech and earlier mission navigation. Two desktop test races occurred (old home text selector resolved before grade route settled; subject filtering performed before prior query update settled). Tests changed to wait for the correct route-specific world banner and grade-result count, not to relax expected content. |
| Final targeted regression | 8/8 passed, including desktop and mobile corrected expansion/subject tests, new offline path route and blocked-storage Make Lab tests. Combined 20 distinct browser cases passed after rerun. |
| Learning path actual progress | Browser tests cleared the first real Grade 5 AI game level using its fixture; verified grade progress updated, resumed level 2, persisted on reload and retained grade/trail URL. |
| Menu and accessibility | Browser keyboard expand/collapse, modal Escape and return focus, route navigation, 320px viewport horizontal-overflow check, home/path axe checks passed in tested Chromium projects. |
| Offline | After opt-in preparation, Grade 4 TWAU path reload and next-game navigation passed offline in both projects. No outside network requests or page errors observed in the new navigation journey (third-party network blocked). |
| Screenshots | Expanded desktop menu, mobile drawer, desktop and mobile path captured in docs/learning-path-preview. |

Reproducible commands: `npm run typecheck`, `npm run lint`, `npm run test`, `npm run validate:curriculum`, `node tools/check_practice_spelling.mjs`, `npm run build`.

Browser tests use production preview and the existing Chromium executable:

```sh
CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/learning-path.spec.ts e2e/professional-theme.spec.ts e2e/playful-theme.spec.ts e2e/arcade.spec.ts e2e/expansion.spec.ts e2e/learning.spec.ts e2e/studio.spec.ts e2e/futuretech.spec.ts e2e/cbse-maths.spec.ts --grep 'learning path, all grade|adventure homepage|world trail, accessible|Future Tech covers|two grades show|Maths worlds, practice|Grade 5 world navigation|learning guide|subject|portfolio' --workers=4
CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/learning-path.spec.ts e2e/learning.spec.ts e2e/expansion.spec.ts e2e/studio.spec.ts --grep 'learning path is available|subject finder|two grades show|Make Lab works in guest mode' --workers=4
```

Reused the installed dependencies (not fresh npm ci). This is focused regression; not all historical end-to-end cases were repeated. Real school devices, Firefox/Safari, manual screen readers, physical print, complete WCAG conformance and published production URL are not verified. Track completion represents game levels only. All paths are open, and the path does not replace curriculum-mandated unplugged learning or teacher review. No deployment was performed in this turn.
