# CT Quest 2.1: Teaching first

## Navigation
- Home remains a clean entry page, without a side menu.
- Guided Journey: single selected grade and world trail. Only the next recommended chapter starts expanded. Select another chapter or change the grade/world. The optional 3D world map is one button away.
- Free Explore: the walkable world is primary, and the game trail can be opened on demand. Existing inline play and mentor interactions remain.
- Remove four repeated illustrated destination cards from the learning path, redundant hero and large summaries, and the repeated header path link on the path itself. Maths, Tech, Explore and Challenge shortcuts now link to their respective selected trail. Legacy gallery routes remain available.
- Game return buttons link to the relevant trail. No game, worksheet, scoring rule, ID or saved progress data is deleted by this patch.

## Teaching
- All 229 catalogued playable experiences (including creative studios) have individually written, short introductions in src/features/learning/concepts.ts.
- Visible Before you play introduces the idea in age-appropriate language; many have a worked example separate from the actual task.
- How to play is a separate disclosure containing specific mechanics, with optional instruction narration. The task remains visible in the coach above the board. Many maths mechanics are selected from the visual type, rather than a generic form instruction.
- Successful current rounds show a concise takeaway and subject connections. Creative studios show the takeaway after saving and creative adventures after testing. Retry and level feedback remain independent of the past saved progress.
- No new field notes, off-screen assignments, teacher interface, external runtime service or dependencies.

## Verification
- npm run typecheck: passed.
- npm run lint: passed.
- npm run test: 726 passed in 27 files; includes all 229 concept IDs, distinct copy and concise length, preserved evaluator tests, new focused UI tests.
- npm run build: passed, including schema validation of 59 missions. Existing chunk-size warning remains.
- python3 tools/validate_curriculum.py: passed, four grades in source, 59 IDs and source time allocations unchanged.
- CHROMIUM_PATH=/tmp/chromium npm run test:e2e -- e2e/quest2.spec.ts e2e/teaching-first.spec.ts --workers=1: eight passed (desktop and mobile Chromium), including actual production preview, no-WebGL grading, grade selection, optional map, free mode, concept and instructions.
- Actual browser screenshots in docs/teaching-first-preview.

Scope: no full historical E2E rerun; older specs refer to earlier UI and need updating as the product evolves. Real tablets, Safari, screen readers, offline cache and individual human approval of each introduction were not tested in this milestone. No new gameplay conversions; existing 3D experiences are unchanged. Build-only warning about large chunks remains. No deployment performed.
