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
