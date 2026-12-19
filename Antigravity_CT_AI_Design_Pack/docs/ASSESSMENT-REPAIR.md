# CT Quest | Content restoration and assessment repair (20 December 2026)

## Findings
Live deployed site https://sachinmait.github.io/ctquest/#/mission/G3-U1-M1 was inspected through a real browser. Selecting the wrong option "The drink magically mixes itself anyway" on the first prediction question displayed "Correct." The original prediction interface and revised interface both displayed the single positive note unconditionally after any selection. The earlier redesign retained this defect instead of detecting it. The stage also showed a completion mark after any selection.

The earlier visual redesign shortened the scenario, objective, concept and worked examples in 55 missions. This repair uses the supplied twau-main.zip as the reference for educational content. The original 59 lesson configurations retain exact original scenario, objective, Understand section, worked example, offline, teacher, and completion fields. Original connect question/options/note/story/priorLink are exactly preserved. 55 additional concrete worked examples are retained separately, accessible under "Another example". All original curriculum IDs, objectives, time allocations, content map, assessment requirements and activity engines remain.

The only original worksheet config differences are intentional:
- G5-U3-M1: add the required text property to each originally blank sequence card using its exact original label; original label remains intact.
- G6-U4-M3: retain the working prototype and clarify that the local kNN prototype uses one feature, plus instructions for running actual tests. Its original prompt and disclaimer are retained alongside current instructions; the old hint and inaccurately broad model-template description have been updated to match real functionality.

## Assessment changes
- Explicit, manually inspected prediction answer IDs and mission-specific hints for all 59 missions; the actual selected ID controls feedback, visual expression, and step completion.
- Stable option ordering varies the correct answer position; no position-based scoring.
- Incorrect selection: warning and useful clue, retry; no completion mark or "Correct" label.
- Correct selection: original explanation, success state, completed Connect step. Learners may request the explanation without answering correctly; they are not locked out of other learning.
- When an answer changes, the previous check and its dependent review state are invalidated; actual saved work and attempt metrics remain. Functional state updates ensure answer and check events apply in order.
- Existing local or imported standard choice records that are demonstrably inconsistent with the actual saved answer are invalidated, without deleting answers or unrelated results. Old non-choice records are not exhaustively revalidated.
- Build-time validation rejects missing prediction keys, missing hints, duplicate/invalid options, and invalid worksheet choice keys.

## Actual verification
- npm run typecheck: PASS.
- npm run lint: PASS.
- npm run validate:curriculum: PASS (4 grades, 16 units, 59 canonical IDs, 24 engines and schema).
- npm run test: PASS (66 tests, 12 files).
  - All 177 options of 59 opening predictions: 59 correct and 118 incorrect.
  - All 174 answer options of 58 standard choice questions: 58 correct and 116 incorrect.
  - React DOM checks verified old success disappears when an answer changes.
  - Existing legacy false success invalidated without removing saved answer.
  - Rendered all 354 stages across 59 missions.
- npm run build: PASS, static Vite output.
- Programmatic comparison against original: unchanged original scenario/objective/understand/workedExample/teacher/offline/completion and all existing connect fields; curriculum-map.json byte-identical. Additional fields are additive. Worksheet differences limited to two configs above.
- Real browser reproduced the prior live bug; the repaired production deployment hasn't been published or verified in a real browser. Local browser is unavailable as noted in the earlier report. Complex worksheet engines still need real browser interaction QA, mobile, print, offline, keyboard, accessibility, and educator sign-off before release.

## Apply patch
Work in the already cloned ctquest repository, not inside Antigravity_CT_AI_Design_Pack. Ensure git status is clean. Commit any work first. Create a separate branch, unzip the content/assessment repair ZIP into the repo root, review git diff, run checks from Antigravity_CT_AI_Design_Pack, then commit and push a pull request. Only merge after review; the existing deployment workflow runs on main. No live changes are made by this package itself.

Do not deploy any archived release files. The complete corrected source archive retains the original historical release bundles for reference, not for publishing.
