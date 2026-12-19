# CT Quest: playful theme and Three.js upgrade

## Product direction
This release is a presentation-layer upgrade of the previously corrected CT Quest source. The curriculum, question options and keys, examples, worksheets, evidence requirements, teacher content, grading logic, progress schema and storage implementation remain authoritative and unchanged. It is not a new curriculum or a replacement prototype.

- **Home:** purple and golden adventure portal, original guide characters, illustrated grade-world cards, clear progress and one destination per clickable card. The four locally bundled world illustrations are reused rather than replaced.
- **Grade worlds:** each has its own palette, large illustrated banner, progress meter, and four numbered landmark stations with topic-specific symbols. All units remain freely navigable.
- **Unit trails:** scannable mission cards, genuine saved status, same scenario and titles. No invented achievements or locked content.
- **Missions:** grade-coloured stage navigation, raised buttons, clearer guide dialogue, learning tools, keyboard focus and selected answer state. Existing character roles and all original stages remain intact.
- **3D:** Three.js 0.180.0 is pinned and loaded on demand, never in the initial page entry. Pixel matrix columns encode actual input brightness; irrigation compares actual moisture and threshold on equal scales with pump state; neural view shows weighted products, signed score and actual activation. These are conceptual visualisations, not a physical soil simulation or a full neural network. All original 2D tools and objective checks remain usable. Button-driven camera rotation, no continuous animation loop, accessible exact-value text and context failure / load failure fallback. Pixel grayscale now agrees with the existing lesson convention: dark = 0 and bright = 9. This does not change stored pixel values or calculations.
- **Accessibility:** visible focus, short control names, mobile navigation, reduced-motion rules, high-contrast styling, and existing full 2D controls remain. The route and assessment keys are unchanged. Teacher-controlled or external assessment remains explicitly separate.
- **Architecture:** entirely static same-origin build; no APIs, accounts, tracking, remote asset requests or new persisted data.

## Apply
Start from the corrected source (the edition with the assessment regression suite).
A full source ZIP is also provided for replacing the earlier reduced-content product source. Do not delete the repository's .git folder. Extract at the repository root, not inside Antigravity_CT_AI_Design_Pack. Inspect the Git diff. Keep existing GitHub Pages workflow.

```bash
cd Antigravity_CT_AI_Design_Pack
npm ci
npm run validate:curriculum
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```

For the production preview, stop the dev server if desired and run `npm run preview`. Open the URL printed by the terminal. The new 3D controls are in Grade 5 irrigation and Grade 6 pixel / neural missions under Play.

## Design rules for ongoing Copilot iterations
Use quest worlds, not school-management dashboards. Improve original illustrations or guides only when necessary; local package all assets. No decorative WebGL scene on the home screen. Only load Three.js when 3D adds conceptual value. Preserve all instructional data and independently tested answer checks; do not flatten activities into multiple-choice questions. Avoid excessive motion, timers, unrelated XP, compulsory streaks, or placeholder content. Keep teacher and research information out of learner navigation unless it is necessary for the task. Maintain mobile-first design, focus, text contrast and meaningful keyboard alternatives.

## Visual preview and test evidence
Open `docs/theme-preview/home.jpg`, `grade-world.jpg`, `mission.jpg`, `mobile.jpg` and the three 3D screenshots. They are actual production browser captures, not concept mock-ups. See the newest entry in TEST-REPORT.md for the full test outcomes and performance limitations. Older source/dist archives in release/ were retained for historical reference only; build this source to generate the current release.
