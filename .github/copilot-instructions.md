# CT Quest: product release rules
Read root AGENTS.md and nested AGENTS.md, then docs/PRODUCT-REFINEMENT.md. The source application is in Antigravity_CT_AI_Design_Pack.
- Learner experience first. No implementation status, internal identifiers, curriculum hours, schema/version labels or research terminology on children's screens. Keep adult details in Teacher Guide or Settings.
- Retain all 59 canonical missions and 16 units, original hours and outcomes. Use original, locally bundled art and age-appropriate explanations. No stock placeholder cards or generic worked examples.
- No servers, accounts, analytics, runtime external assets or AI calls. Keep local backups and opt-in offline functionality. Never introduce engagement pressure.
- Every objective check must reflect actual computation or task completion. Open responses and community evidence need human review; no fictitious observations or training.
- Run full browser QA and update docs/PRODUCT-REFINEMENT.md with actual results before deployment. Do not claim passing where tests were unavailable. Add screenshots for desktop, 390px, 320px, 200% zoom and real device when available.
- Do not deploy from an automated coding session unless explicitly authorised.

## Content and assessment preservation (mandatory)
- Treat the original instructional fields in all 59 mission configs as canonical. Do not shorten, replace or remove original scenarios, learning goals, concept explanations, worked examples, teacher/offline guidance, questions, answer keys, artifacts or evidence. New child-friendly examples and summaries must be additive, never destructive.
- Read docs/ASSESSMENT-REPAIR.md. Always run the assessment regression tests. Verify both correct and incorrect options, and correct-to-incorrect edits. Never show a success banner or mark a step complete merely because an option was selected. Do not award automated mastery for human-review tasks.
- Before release run actual browser-based tests of complex engines and confirm assessment feedback independently. Do not claim real-browser results from jsdom.

## Playful theme and 3D
- Read docs/THEME-UPDATE.md before UI work. Preserve the grade-specific visual worlds, original mentor roles, responsive quest trail, and all working worksheet controls. Keep original curriculum files and assessment evaluators unchanged during styling.
- Three.js is on-demand only. Optional scenes must visualise actual task state, preserve exact 2D/text equivalents, support keyboard controls and fail gracefully. Never load a decorative WebGL backdrop on home or require GPU availability.
- After theme edits run e2e/playful-theme.spec.ts in both desktop and mobile projects, curriculum and assessment regression checks. Fix actual failures rather than weakening assertions.

## Active Grades 3–4 game-first release
- Read docs/ARCADE-UPDATE.md. The learner menu is intentionally limited to Grade 3 and 4; preserve Grade 5–6 source, notebook routes and teacher archive access. Never delete content or backups to hide an inactive grade.
- Preserve all 32 games and 96 levels; a new task must be an actual interaction with a pure evaluator and checks for valid/invalid attempts. Do not award notebook assessment or teacher review from a game win. Reuse the 13 game engines and existing local art; avoid replacing gameplay with a quiz or reading page.
- Run src/tests/arcade.test.ts and e2e/arcade.spec.ts as well as the original assessment checks. Report actual results. Do not deploy without explicit authorization.

## Arcade second wave (64 games / 192 levels)
Read docs/ARCADE-EXPANSION.md. Preserve original 32 games and the 32 new separate -B game IDs. Each game must have real, distinctive puzzle rules and three functioning variants, not reskins or placeholder success. Preserve qualified notebook/worksheet completion separately. Use shared accessible controls, locally bundled assets and static-only deployment. Update game counts, tests and backup sanitisation whenever adding games. Run both arcade.spec.ts and expansion.spec.ts on desktop/mobile. Do not deploy without approval.

Make Lab (optional Grade 3–4 projects) is separate from learning notebook and arcade scoring. Preserve studioDrafts backup/import validation, one bounded numeric design per unit, default-off local WebAudio sound, reduced-motion and no network fallback. Preserve original 64 games / 192 levels and all original mission content. Run e2e/studio.spec.ts plus existing suites before release.
