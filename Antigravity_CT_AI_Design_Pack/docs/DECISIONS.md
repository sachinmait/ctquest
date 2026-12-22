# CT Quest — Architecture & Curriculum Decisions Log

This living log documents agreed implementation decisions, resolved ambiguities between `content/source-curriculum.txt` and the design guides, provisional prototyping defaults, and unresolved stakeholder choices required before production launch.

---

## 1. Confirmed Project & Architectural Decisions

| ID | Topic | Decision | Rationale & Authority | Status |
|---|---|---|---|---|
| **D-01** | Application root directory | Use `Antigravity_CT_AI_Design_Pack/` as the application root for `package.json`, `src/`, `e2e/`, and `dist/`. Keep all source pack files (`AGENTS.md`, `content/`, `schemas/`, `docs/`, `prompts/`, `tools/`) intact in place. | Confirmed by user; aligns directly with `prompts/BUILD-PROMPTS.md` paths (`content/`, `schemas/`, `tools/validate_curriculum.py`). | Confirmed |
| **D-02** | Static-only SPA & Hash routing | Use Vite + React + TypeScript (strict) with React Router `HashRouter` (`/#/…`) and relative/base-aware local asset imports (`import.meta.env.BASE_URL` / Vite module imports). Zero backend, SSR, API routes, DB, auth, cloud AI, telemetry, or remote CDNs. | Required by `AGENTS.md` and `docs/03-technical-architecture.md` so `dist/` runs cleanly on any static file host (root or subpath) with third-party internet blocked. | Confirmed |
| **D-03** | Reconciling mission `teacherReviewRequired` vs. worksheet task `reviewRequired` | Preserve `curriculum-map.json` `teacherReviewRequired` untouched (canonical authority). Treat mission-level `teacherReviewRequired: true` as indicating missions whose *core* outcome requires human judgment (projects, ethics, open audits, capstone). Treat individual worksheet reflection/artifact tasks (`reviewRequired: true`, e.g., `q4`/`q5` in `content/mission-example.json` for `G3-U1-M1`) as separating `digital-complete` / `artifact-pending` (stars 1–2 earned objectively) from `reviewed` (star 3 after local teacher review or explicitly labeled self-check). | Resolves the apparent discrepancy between `curriculum-map.json` (`G3-U1-M1.teacherReviewRequired = false`) and `content/mission-example.json` (`completion.humanReviewRequired = true`) without altering canonical files or conflating self-check with teacher verification. | Proposed (Phase 0) |
| **D-04** | Annual hours vs. weekly summary text | Treat exact annual hours (`50h` G3–4; `75h` G5–6), exact term splits (`25/25`, `38/37`), exact unit hours, and exact 80/20 and 50/50 minute splits in `content/curriculum-map.json` as authoritative. Explain in Teacher Cards that `~1.5h/wk` and `~2h/wk` in `source-curriculum.txt` are rounded approximations of `50/32 = 1.56h/wk` and `75/32 = 2.34h/wk`. | Matches `docs/01-product-and-pedagogy.md` and `tools/validate_curriculum.py`. | Confirmed |
| **D-05** | Safe floor-grid offline adaptation (`G3-U1-M3`) | Replace unsupervised blindfolded navigation from `source-curriculum.txt` with a teacher-supervised clear-space option or an eyes-open "partner robot" activity, matching `docs/01` and `curriculum-map.json`. | Child physical safety takes precedence while keeping the exact spatial-direction learning objective intact. | Confirmed |
| **D-06** | 5-bit binary range (`G4-U2-M1`) | Support exact `0–31` in the `binary` engine (`16/8/4/2/1` left-to-right), focus core exercises on `1–31` per `source-curriculum.txt`, and explicitly teach `00000 = 0` so learners understand all 32 states of 5 bits. | Matches `docs/04-activity-engine-spec.md`. | Confirmed |
| **D-07** | External tools (ScratchJr, Scratch, Code.org, Teachable Machine, ML for Kids) | Implement 100% self-contained browser-native pedagogical equivalents (`blocks`, `traffic`, `ecosystem`, `irrigation`, local kNN `classifier`, `fairness`, BoW text classifier). Preserve source tool names in Teacher Cards as optional offline/classroom alternatives; never embed, clone proprietary UIs, or require external accounts/network. | Required by `AGENTS.md`, `docs/01`, and `docs/03`. | Confirmed |
| **D-08** | Grade 5 authentic local ML assets vs. synthetic fixture | Keep `content/sample-classifier.json` as the deterministic regression fixture (`2/4 = 50%` expected accuracy) and intro anatomy exercise (`G5-U3-M1`). For authentic classroom modules (`G5-U3-M2/M3`, `G5-U4-M1/M3`), bundle curated, original/licensed non-personal local object images (paper vs. plastic waste; fruit varieties across lighting/background/angle conditions) and optional generated synthetic waveforms, extracting real numeric features in-browser via Canvas/Web Audio buffers without requiring camera or microphone. | Required by `prompts/BUILD-PROMPTS.md` Phase 4 gate: *"The sample fixture is not a substitute for authentic material-image tasks."* | Proposed (Phase 0) |
| **D-09** | Grade 6 Capstone `≥50` real observations (`G6-U4-M2`) | Provide two clearly separated tabs in the Capstone Data Gathering workbench: (1) **Practice Mode** with a clearly labeled synthetic dataset for learning the workflow, and (2) **My Team's Real Observations** requiring ≥50 non-identifying manually entered or safely imported CSV rows (validating count `<50` vs `≥50` without fabricating rows), with a teacher-reviewed provenance/consent checkbox. | Enforces `docs/04`, `docs/05`, and `docs/06` fixture (`49 vs 50 observations`) without claiming software can verify real-world provenance automatically. | Proposed (Phase 0) |
| **D-10** | Local font bundling | Bundle SIL OFL-licensed `Atkinson Hyperlegible` (body/UI) and `Nunito Sans` (headings) as local `.woff2` files in `src/assets/fonts/` (documented in `docs/ASSET-MANIFEST.md`), with accessible system UI sans-serif fallbacks. Zero remote Google Fonts/CDN requests. | Meets `docs/02` legibility & zero-external-network invariants. | Proposed (Phase 0) |
| **D-11** | Storage architecture & conflict handling | Primary persistence in `localStorage` under a versioned `ProgressEnvelope` key (with migration helper and `storage` event multi-tab conflict warning). Automatic in-memory Guest Mode fallback if storage is denied, unavailable, or full. Optional `IndexedDB` only if local portfolio/capstone tables exceed safe `localStorage` size. Strict JSON (`≤2 MB`) and CSV (`≤500 rows`, formula-injection escaping) validation with preview + Merge/Replace choice. | Meets `docs/03` data lifecycle & privacy requirements. | Proposed (Phase 0) |
| **D-12** | Teacher Mode disclosure | Teacher Corner is an openly accessible local UI view/toggle on the browser, explicitly labeled *"Local classroom guide & review tool — not password-protected authentication or institutional gradebook."* | Prevents false security expectations per `AGENTS.md` and `docs/02`. | Confirmed |
| **D-13** | Character-led 8-stage self-paced architecture & browser-local adaptation | Upgraded Tara, Binni, Kiko and Nila to stage-matched virtual mentors with 6 expressions, an 8-stage mission flow (`Discover` through `Progress`), client-side rule-based adaptive remediation (`adaptiveEngine.ts`), 5-level progressive `Need Help?`, and optional browser-local Web Speech read-aloud (`en-IN`/`en-GB`). Zero remote AI or speech services. | Requested in Phase 6 expansion; codified permanently in `AGENTS.md`. | Implemented (Phase 6) |
| **D-14** | Lightweight lazy-loaded WebGL/2D Selective 3D | Implemented `Selective3DView.tsx` (`1.81 kB` gzip lazy chunk) using native WebGL / isometric 2D canvas parity rather than heavy 3D runtime dependencies, providing keyboard rotation, reduced-motion freeze, and automatic 2D fallback when WebGL is disabled or blocked. | Keeps bundle lightweight and guarantees zero default 3D on Home and verified non-WebGL fallback (`e2e/phase6.spec.ts`). | Implemented (Phase 6) |
| **D-15** | Opt-in same-origin PWA caching (`public/sw.js`) | Implemented a minimal audited same-origin Service Worker + build-time `offline-manifest.json` plugin (`vite.config.ts`) activated only when the user clicks **Prepare Offline Mode** in Settings. Never caches cross-origin requests and preserves `localStorage` across cache clears and versioned cache upgrades. | Matches `AGENTS.md` rule that offline mode must be verified before being advertised; verified offline in `e2e/phase7.spec.ts` on Chromium (`desktop` & `mobile`) with honest disclosure of untested Safari/Firefox platforms. | Implemented (Phase 7) |
| **D-16** | Versioned JSON backup cap (`512 KiB`) & formula-safe CSV | Tightened JSON backup import cap to `512 KiB` with mandatory preview, prototype-pollution key rejection, executable script/HTML rejection, and CSV spreadsheet formula-trigger escaping (`=`, `+`, `-`, `@`, `\t`, `\r`). | Prevents browser memory exhaustion and spreadsheet formula injection on school devices. | Implemented (Phase 7) |
| **D-17** | Revised Phase 8 Independent QA Scope & Deliverables | Expanded Phase 8 into an independent 5-discipline QA pass (curriculum, child usability, frontend architecture, accessibility, software testing) without adding major new features, producing `RELEASE_QA_REPORT.md`, `PEDAGOGICAL_AUDIT_REPORT.md`, `MISSION_TEST_MATRIX.md`, `KNOWN_LIMITATIONS.md`, `TEST-REPORT.md` (pointer/summary), and `CHANGELOG.md`, plus real 5-viewport (`320/390/768/1024/1440px`) and subdirectory `/ct-quest/` verification. | Explicitly requested by user in revised Phase 8 instructions; keeps `AGENTS.md` `TEST-REPORT.md` continuity alongside the new deliverables. | Confirmed (Phase 8) |
| **D-18** | Kid-friendly display typography & tree-shaken Font Awesome icons | Bundled SIL OFL `@fontsource/fredoka` locally for Home & Grades 3–4 display headings (retaining `Nunito Sans` for Grades 5–6 headings and `Atkinson Hyperlegible` for all body copy) plus tree-shaken Font Awesome Free Solid SVG icons (`@fortawesome/free-solid-svg-icons`) via `KidIcon.tsx`. | Requested in revised Phase 9 to elevate kid-friendly look & feel while staying 100% same-origin, zero-CDN, and well inside bundle budgets. | Implemented (Phase 9) |
| **D-19** | Revised Phase 9 Handover, Research Pilot & GitHub Push | Prepared complete release package (`dist/` + source/dist `.tar.gz` archives), deployment guides for GitHub Pages, Cloudflare Pages, institutional servers & basic static hosts, content authoring guide with worked example, non-tracking Research Pilot Protocol & 10 instruments (strictly requiring ethics/consent approvals prior to any pilot), all 8 handover reports, and pushed final repository to `https://github.com/sachinmait/twau` without enabling live hosting until explicitly approved. | Requested explicitly in revised Phase 9 prompt. | Confirmed (Phase 9) |

---

## 2. Provisional Prototyping Defaults & Unresolved Stakeholder Choices

The following items from `README.md` are **not blockers for Phases 1–5 prototyping** using the safe defaults below, but require explicit user/stakeholder decisions before production launch (Phases 6–9):

| ID | Unresolved Choice | Provisional Default for Prototyping | Needed By |
|---|---|---|---|
| **U-01** | Final platform name, logo, and school branding | Working name **CT Quest**, original field-notebook emblem, neutral Indian school/neighbourhood contexts | Before Phase 8/9 release |
| **U-02** | Approved languages & reviewed translations | English (`en-IN` / neutral English) with structured i18n keys so reviewed Hindi/regional packs can be added later without mixed-language UI | Before launch / P2 |
| **U-03** | Optional selective 3D modules (e.g., Grade 5 irrigation soil-moisture cutaway, Grade 6 neural layer explorer) | **Planned as optional lazy-loaded enhancement in Phase 6** with strict 2D parity, DPR cap, and non-WebGL fallback—confirm whether to include or defer 3D | Before Phase 6 |
| **U-04** | Optional installable PWA offline caching | **Disabled through Phases 1–6** (external-internet-blocked static serving verified from Phase 1). Enable opt-in *"Prepare offline"* Service Worker in Phase 7 only if approved for HTTPS/localhost deployment | Before Phase 7 |
| **U-05** | Optional camera/microphone activities (Grade 5 classifier) | **Omitted (OFF)** — safest child-privacy default; all tasks complete via locally bundled non-personal object images and generated synthetic waveforms | Before Phase 4/7 |
| **U-06** | Teacher review of lesson content, answer keys, fictional media/fact-check source cards, and G5 object datasets | Author high-quality, pedagogically accurate draft content in Phases 2–5 and mark every mission for teacher review checklist in Phase 8 | Before launch (mandatory gate) |
| **U-07** | Target static host, deployment URL, and Vite `base` path | Default `base: './'` (relative/hash-safe) for local build/preview and subpath compatibility; confirm exact target host (e.g., GitHub Pages, school LAN server, Netlify static) before Phase 9 | Before Phase 9 |
| **U-08** | Baseline school device/browser matrix & pilot research ethics/consent approvals | Test desktop + mobile viewports in available Playwright browsers (Chromium, Firefox, WebKit if installed) and honestly report untested physical devices; no child study data collection without formal school/guardian approval | Before Phase 8/9 |

## Product refinement decisions (20 December 2026)
- Child-facing routes show actions and everyday concepts; adult-facing guide retains curricula, evidence requirements and planning budgets. Removed term filter from Grade Hub; all four unit landmarks remain visible.
- Original AI-generated world illustration atlas, existing companions, grade-specific colour tokens. No third-party runtime assets.
- Capstone executable workbench deliberately small (one numerical feature for kNN, two-split decision tree, adjustable cutoff); custom or sample measurements, not fabricated community data.
- Do not release until actual browser verification and educator signoff.

## Playful presentation upgrade
- Chose a purple/gold home palette and distinct Grade 3 green, Grade 4 blue, Grade 5 violet and Grade 6 teal accents. Existing four illustrated worlds and four established mentor identities are retained.
- Replaced the earlier Canvas projection pretending to require WebGL with an actual on-demand Three.js renderer. Scenes use the real worksheet values and have no continuous render loop. Pixel colour and height represent the same brightness value; original evaluator unchanged.
- Preserved all 59 mission configurations and all evaluator files byte for byte. No curriculum or assessment refactoring is authorised by the theme work.
- Updated directly impacted 3D e2e control names to match the child-facing wording. Full test status is recorded separately; automated accessibility scans are not a substitute for real-device and assistive-technology evaluation.

## Grades 3–4 game-first release (20 December 2026)
- User approved focusing the learner release on Grade 3 and 4. Keep Grade 5 and 6 curriculum, notebooks and stored records archived, not deleted; retain explicit teacher archive access and direct legacy notebook routes.
- Use 13 reusable interaction mechanics to create 32 games and 96 authored levels. Keep all canonical content and assessment keys untouched. Game completion and notebook mastery are separate.
- Reuse existing art, local icons and Three.js. Avoid new graphic engines and runtime network dependencies.

## Arcade second wave
User asked to double the games without duplication. Preserve 32 original game rules/levels and author 32 distinct second-game mechanics with different scenarios and three variants each. Familiar controls and world art are deliberately reused; curriculum overlap is necessary for alignment. Append -B to new game IDs, retain original storage identifiers and notebook links. Do not change source curriculum, core assessment engines or archived grades.

## 20 December 2026: Gameplay polish and Make Lab
The owner accepted the next phase of gameplay polish, animations, character interactions, sound and creative challenges. Implemented eight optional unit-level reusable project editors, not another fixed-answer game count. Preserve all canonical content and original game mechanics. Numeric design choices extend existing schema-version-1 envelope through an optional whitelisted field, allowing older backups to load without migration. Use finite, non-blocking feedback, opt-in low-volume local synthesis and local-only installed speech voices; no new external assets or dependencies. New designs are saved/drafts and explicitly not auto-graded. One design per unit is a deliberate first-release scope. No deployment.

## TWAU extension decisions
- Keep the four existing grade units/mission sequence and curriculum intact; TWAU chapter activities are optional supplementary Explore mode. Grade 3 has 12 and Grade 4 ten chapter links, while Grade 5–6 remain archived.
- Choose original deterministic state models and scenarios, not copied textbook exercises; NCERT chapter-level mapping only. Model assumptions and real-world differences are stated.
- Latest test and previous passing test are distinct bounded snapshots. Clearing a level = one valid model goal achieved, not independent mastery; open-studio work = human review. No free-text names/address, no live sensor, no dietary scores. Existing JSON backup/guest/privacy paths remain.
- Retain 2D-first diagrams and lazy optional 3D only for pot shape and Earth/Moon positions. Illustrations use existing commissioned-style world artwork and authored semantic diagrams. No new remote dependency.

### Grade 3/4 learning-enrichment decisions
- To keep the game board playful and light, each experience has one optional worked-example panel, one post-play applied question and concise visible takeaways rather than textbook paragraphs. The demonstrations are shared across the twelve thinking skills; all experience guides, transfer questions and takeaways are individually authored. Existing level-specific instructions remain.
- Subject links are suggested integrations; only existing TWAU chapter labels are chapter-specific. Added questions are formative practice, not a replacement for worksheet assessments or evidence of mastery. Existing field-note selection indices are preserved and not reinterpreted.
- New progress is a backward-compatible optional v1 field. No personal data, attempt telemetry or external services.

### CBSE primary Mathematics Quest
- Treat official CBSE 2026–27 primary handbook chapter sequence as the Mathematics mapping reference; retain the earlier project curriculum verbatim and distinguish its Future Tech material from this new supplementary strand. This is not official endorsement or evidence of full framework compliance.
- Add Grade 5 Mathematics only; Grade 5 TWAU is out of this incremental release. No Grade 6 learner landing link. Retain original direct notebook routes.
- Original challenges and playful visual models; reusable mechanics rather than 86 separate software engines. Correct solutions and alternatives evaluated against objective rules or exact fixtures. Wrong/empty attempts cannot clear levels. Learning checks are practice, not teacher-reviewed evidence.
- Compact optional how-to panel, actual companion-led goal, hint, editable workbench and transfer question. Existing world art, original companion artwork and installed local speech reused; new diagrams are authored in HTML/CSS/SVG, including a rotatable isometric cube model (not a new WebGL dependency).
- Save cleared levels only, not the unfinished state of a newly opened Maths challenge. Existing mission drafts, creative drafts and notebooks retain their prior behaviour. Separate game progress and old version-1 backup compatibility.

### Grade 5 TWAU and interdisciplinary Challenge World
- Use NCERT's ten chapter names, corroborated by the annual teaching plan and indexed book content. Some direct chapter PDFs could not be retrieved; alignment is thematic/chapter-level and subject to educator validation. No copied exercises or textbook artwork.
- Add two original activities per chapter plus three interdisciplinary missions per active grade. Each challenge connects three themed tasks with independent state, not a shared evolving simulator. All stage tabs freely accessible; no forced progression, no timer, no penalty. Valid alternative orders, routes and allocations accepted by pure predicates.
- Keep old adventure record keys and storage version; new models store editable current values, tested snapshot, passing snapshot, and prediction/reflection notes. Import only whitelisted catalogue keys and recompute passed state. Existing Maths progress unchanged.
- Reuse companion characters and world covers with local semantic illustrations for new models; no WebGL-only requirement or new dependencies. Show simplified fictional model values and avoid presenting them as real observations. Include no unsupervised physical exposure to waste, unsafe water, electricity or dietary assessment.


## Grade 5 Future Tech learner scope (21 December 2026)
The user requests a Grade 5 lab and explicitly considers the current advanced level too difficult. Keep all original canonical Grade 5/6 materials unchanged, but provide 16 original supplementary games informed by the four CBSE Grade 6 early AI themes. Remove advanced technical prerequisites from the learner path; use short visual tasks and model examples. New activities do not replace official Grade 5 CT or constitute official Grade 6 AI coverage. Reuse local progress records and existing world art.

## Adventure Edition (21 December 2026)

Use original mascot artwork and a strong blue/yellow hero, white navigation, a cool neutral canvas and existing grade colour accents. Do not copy any referenced commercial product. The decorative hero is a WebP rather than an interactive WebGL scene to stay fast and readable; existing purposeful Three.js experiences are unchanged. Grade cards retain their actual progress, links and subject labels. The Practice word family is a product-wide exception to the inherited Indian/British editorial standard.

## Guided learning journey (21 December 2026)

The learning path is an additional presentation of the released digital catalog, not a new CBSE syllabus or mandatory timetable. Maths and TWAU stops follow chapter order; Grade 3/4 Future Tech follows source units and Grade 5 follows the introductory AI stations; challenges are suggested after foundational trails but may be opened at any time. Existing saved level state is the sole progress source; no marks, new data fields, unlock rules or telemetry. The desktop menu begins compact on reload to maximise room for gameplay; within the tab it can be expanded. Mobile uses a native dialog and retains quick navigation. Grade and trail are encoded in hash-route query parameters.


## Adventure Universe (21 December 2026)

User-approved visual direction: immersive original adventure island inspired by spatial educational games, bento presentation and local mastery collection. Implement on the existing Grade 3–5 learning-path catalog. Keep the illustrated 2D map as default and lazy-load actual 3D only on request; retain all routes, curriculum, evaluators and persistence. Derive badges and creations from validated current records, never from decorative progress. See QUEST-UNIVERSE.md and QUEST-UNIVERSE-TEST-REPORT.md.


## Homepage Live 3D World (21 December 2026)

User requested live 3D on the homepage. The homepage map now defaults to 3D on supported browsers; the separate learning path remains illustrated-first. Retain the fallback, grade progress, native control keyboard access, no continuous animation, and direct route navigation. The original mentor artwork, source curriculum, objective game mechanics, worksheets and progress storage are unchanged. See HOMEPAGE-3D-WORLD.md.

## Living Atlas (22 December 2026)
The learner requested higher-quality 3D worlds and modern tooling. Author original Blender/glTF assets and matching rendered poster maps rather than changing renderer or introducing a remote editor or service. Current scope is a modelled interactive navigation world, not a fully navigable third-person game. Maintain existing curriculum, route and storage schema. The previously requested 3D homepage remains the explicit exception to the historic 2D-first homepage guideline. Performance and real browser checks are reported separately from asset validation.

## Explorer chapter
Walk on safe pre-authored links joining the hub, four bridges and four arrival points instead of adding a physics engine or free-roam collision map. User-initiated routing, individual direction buttons and a whole-map camera complement a close follow camera. Keep 2D and ordinary 3D navigation; no progress credit for movement. New dialogue is deterministic and grade appropriate. Existing user progress schema, package lock, learner games, curriculum and all assessment rules are unchanged. Outfit and position are transient. See EXPLORER-UPDATE.md.

## CT Quest 2.0 — 22 December 2026
User-approved grades 3–5, laptop/desktop/tablet equally, child-selected guided/free modes, optional local narration only for instructions, teacher interface retired, away-from-screen tasks and field notes removed from learner interface. The source curriculum and historical data are retained. We chose shared state model conversion instead of recreating or replacing the existing games; no new dependencies. Physical beacons launch existing games in a dialog with merged normal progress. Broad terrain-native puzzles remain a later milestone.

## CT Quest 2.1 Teaching first (22 December 2026)

See [Teaching first update](CT-QUEST-TEACHING-FIRST.md) for the scoped learner experience, changes, tests, and limitations.

## CT Quest 2.2 reading-first guidance (22 December 2026)

See [Visual teaching update](CT-QUEST-VISUAL-TEACHING.md) for implementation, checks and scope. This update replaces optional learner voice narration with visible written guidance.
