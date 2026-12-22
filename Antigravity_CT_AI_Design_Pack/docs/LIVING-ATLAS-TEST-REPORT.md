# Living Atlas verification (22 December 2026)

## Executed checks
| Check | Observed result |
|---|---|
| Blender 4.3.2 mesh authoring and GLB export | All 3 grade worlds exported; no external asset dependencies |
| Blender Cycles offline artwork | All 3 posters rendered and inspected; matching default camera |
| `node tools/worlds/validate-atlas.mjs` | All 3 GLBs successfully parsed by the actual Three.js glTF loader in Node; 12 destination raycasts and 12 poster-coordinate comparisons passed; verified animation nodes, embedded data and geometry budget |
| `npm run validate:curriculum` | Passed: 4 grades, 16 units, 59 IDs, 24 engines, exact week coverage and allocation, worksheet mappings and sample fixtures plus Ajv schemas |
| `npm run typecheck` | Passed after final renderer resize optimization |
| `npm run lint` | Passed after final renderer resize optimization |
| `npm run build` | Passed after final renderer resize optimization; Vite large-chunk warning (main index 738.17 kB, Three module 532.65 kB before gzip) |
| `npm run test` | 631/631 tests (23 files), including 4 new map/fallback tests; suite run before the final isolated buffer-resize optimization |
| `node tools/check_practice_spelling.mjs` | Passed (377 text files at execution) |
| Static offline manifest | All 3 local GLB and 3 poster assets included in final production manifest |
| Playwright test discovery | 8 tests in home-3d and living-atlas across desktop and mobile Chromium profiles discovered; not executed |

| Grade | Meshes | Triangles | Uncompressed model bytes |
|---|---:|---:|---:|
| 3 | 50 | 133005 | 2602500 |
| 4 | 45 | 117769 | 2312284 |
| 5 | 47 | 122973 | 2413064 |

New unit checks verify every grade's actual poster, keyboard activation of all four accessible map buttons, real grade-selection state and actual Grade 5 next-game link. Curriculum and assessment source files were not edited.

## Explicit limitations and local acceptance
The local Chromium launcher existed but its browser executable was missing; a Playwright capture attempt could not start. A cloud browser could not connect to the local Vite preview. As a result **the live WebGL render, shader compilation, real drag/zoom, touch behavior, accessibility audit, offline WebGL reload and hardware performance were not independently verified in a browser in this environment**. The supplied screenshots in `docs/living-world-preview/blender-grade-*.jpg` are offline renders of the exact models, not runtime browser screenshots. First run on the user's Mac with:
```sh
npm run build
npx playwright test e2e/living-atlas.spec.ts e2e/home-3d.spec.ts
```
Install Playwright Chromium using `npx playwright install chromium` if needed. Also manually open the homepage on Safari and a phone or tablet, test the animated scene, turn/zoom, each grade and route, motion pause, Map mode, WebGL failure and opt-in offline preparation. Inspect console/network and check content readability and responsiveness. Reused the previous installed lockfile dependencies; clean npm ci not run here. No production deployment performed.

Initial test-development errors were corrected (lazy route needed an awaited assertion, unsupported ARIA-description lint rule was replaced with an explicit accessible completion label). Final unit, typecheck, lint and build results are recorded above.
