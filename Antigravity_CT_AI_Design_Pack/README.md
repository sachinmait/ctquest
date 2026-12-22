# CT Quest | Adventure Universe, Grades 3–5

**Current learner release:** 217 fixed-goal games and missions, 651 authored levels/stages, 12 creative experiences and 229 learning guides. All three learner grades now have Future Tech, Maths and TWAU. Grade 5 Future Tech adds 16 introductory AI games across four stations (48 levels); see [Grade 5 Future Tech Lab](docs/GRADE5-FUTURE-TECH.md). It is a gentle bridge inspired by CBSE Grade 6 introductory AI themes, not the original advanced Grade 5/6 modules. Earlier 86 Mathematics games, 42 TWAU adventures, nine interdisciplinary challenges, 64 Future Tech games and 59 original notebooks remain intact. Grade 6 stays archived. See [TWAU-5-CHALLENGE-WORLD.md](docs/TWAU-5-CHALLENGE-WORLD.md) and [CBSE-MATHS-ALIGNMENT.md](docs/CBSE-MATHS-ALIGNMENT.md).

- **Living Atlas:** original Blender/glTF adventure archipelago for Grades 3–5, environmental motion, orbit/zoom and rendered local fallback; see [LIVING-ATLAS.md](docs/LIVING-ATLAS.md).
- **Live 3D homepage:** interactive grade worlds, direct trail navigation, drag/arrow rotation and illustrated fallback. See [HOMEPAGE-3D-WORLD.md](docs/HOMEPAGE-3D-WORLD.md).
- **Adventure Universe:** original illustrated island, optional interactive 3D map, bento homepage, task-themed game art and a personal collection of earned badges and saved designs. See [QUEST-UNIVERSE.md](docs/QUEST-UNIVERSE.md).
- **My learning path:** twelve grade-specific trails cover the existing 217 fixed-goal games with chapter/station stops, genuine level progress, next-game suggestions and free navigation. Desktop collapsible sidebar and mobile menu link every learning world. See [LEARNING-PATH.md](docs/LEARNING-PATH.md).
- The Adventure Edition theme adds original 3D-style mentor artwork, clear grade cards, a consistent blue/yellow design system and product-wide Practice spelling. See [PROFESSIONAL-THEME.md](docs/PROFESSIONAL-THEME.md).
- Run `npm ci` then `npm run dev` from this application directory to preview.
- Run `npm run typecheck`, `npm run lint`, `npm run test`, `npm run validate:curriculum`, `npm run build`, and `npm run test:e2e` to verify.
- See [MAKE-LAB-POLISH.md](docs/MAKE-LAB-POLISH.md) for the creative studio, audio and gameplay polish.
- See [ARCADE-EXPANSION.md](docs/ARCADE-EXPANSION.md) for the 32 new games and [ARCADE-UPDATE.md](docs/ARCADE-UPDATE.md) for the first-wave catalog and [TEST-REPORT.md](docs/TEST-REPORT.md) for test evidence. The release still requires educator acceptance.

---

## Original design pack (historical scope and requirements)

# CT Quest | Antigravity build-ready design pack

**Working name:** CT Quest (changeable).  
**Scope:** Grades 3–6, 32 teaching weeks per grade, 128 grade-weeks, 16 units, 59 mission blocks.  
**Delivery:** A static, browser-only, gamified teaching companion for the supplied interdisciplinary CT/AI curriculum. This pack is a specification and implementation handoff, not an already-built or tested website.

## Start here

1. Extract this ZIP into a new project directory; open that directory in Google Antigravity. Preserve the source curriculum and `AGENTS.md` at the project root.
2. Read `docs/01-product-and-pedagogy.md`, `docs/02-experience-and-visual-design.md`, `docs/03-technical-architecture.md`, and `content/curriculum-map.json`.
3. Run the **Phase 0 prompt** in `prompts/BUILD-PROMPTS.md` before permitting code changes. Approve the proposed scope and milestone plan. Workspace rules are in `AGENTS.md`.
4. Run one prompt at a time, from phases 1 to 9. Do not start the next phase until its acceptance gate passes. The pilot grade is Grade 3, Unit 3.1; expand by reusable mechanics, not individually hand-coded pages.
5. Use `docs/04-activity-engine-spec.md` to implement games; `docs/05-assessment-teacher-research.md` for assessment and research; `docs/06-quality-release.md` for verification.
6. Validate the curriculum map: `python3 tools/validate_curriculum.py`. The Python script validates the supplied data contract; it is not required at website runtime.
7. Require clean, locally reproducible build/test output, a static `dist/` directory, browser screenshots of the actual site, and a deployment walkthrough. Deploy only after reviewing the full release checklist.

## File map

| File | Purpose |
|---|---|
| AGENTS.md | Persistent non-negotiable Antigravity project rules |
| content/source-curriculum.txt | Supplied curriculum, unchanged; source of educational scope |
| content/curriculum-map.json | Machine-readable grade, term, week, hours and mission-to-engine mapping |
| schemas/curriculum.schema.json | Structural design-time contract for curriculum content |
| content/sample-data.csv | Synthetic, intentionally messy classroom audit dataset (no real students) |
| content/sample-classifier.json | Synthetic feature data with separated training/test examples |
| content/mission-example.json | Fully worked sample mission content and answer-key contract |
| docs/01-product-and-pedagogy.md | Product brief, grade progression, scope and learning constraints |
| docs/02-experience-and-visual-design.md | UX, information architecture, wireframes, visual system and asset guidelines |
| docs/03-technical-architecture.md | Static architecture, React, optional 3D, ML, offline, persistence, data governance |
| docs/04-activity-engine-spec.md | Reusable interaction patterns, simulation rules, scoring/feedback and test cases |
| docs/05-assessment-teacher-research.md | Offline tasks, artifacts, evaluation, research and pilot plan |
| docs/06-quality-release.md | Test and accessibility matrix, rollout, acceptance, deployment and references |
| prompts/BUILD-PROMPTS.md | Copy/paste prompts and completion gates for Antigravity |
| tools/validate_curriculum.py | Standard-library structural and arithmetic validation for the curriculum map |

## User decisions needed before launch (not blockers for prototyping)

- Final platform name, logo, approved language(s), school branding and device/browser baseline.
- Teacher-approved textbook excerpts, answer keys, images, local examples and any adapted material.
- Whether optional device camera/microphone activities, optional external platform handoffs, downloadable student artifacts, and installable offline mode are approved.
- Deployment URL/base path and static hosting choice; no app server, account service or database.
- Pilot school arrangements, formal research approvals, consent and data-retention process if conducting a study.

Defaults are English, fictional Indian school/community contexts, no child-identifying data, no camera/mic required, no external API or embedded platform, all progress local, interactive 2D first, selective 3D only where instructionally justified. The platform deliberately complements rather than replaces unplugged teaching.

## Authority and precedence

Source curriculum controls weekly scope and required outcomes; this package provides proposed digital adaptations. Accessibility, privacy, child safety and static-only constraints take precedence over flashy presentation. Flag conflicts in a decision log instead of silently modifying curriculum. Do not claim external curricula accreditation, research impact or successful testing until evidence is available.

**Additional non-negotiable product goals:** every worksheet can be completed, reviewed and resumed inside the app (printing optional), including charts, diagrams, open-response reflection and capstone templates; original companion characters and a vibrant grade-world interface build intrinsic motivation. The learning passport, replay variants and skill stamps reward learning rather than time online. See guides 01, 02, 05 and phased prompts.

### TWAU Adventure Lab (Grades 3–4)
Open **Explore** for 22 chapter-linked adventures (66 levels) and four open studios. Existing 64 arcade games (192 levels), 8 Make Lab projects and the original notebooks remain accessible. Every new activity includes an in-app editable prediction/test/observation note and offline extension; tests use simplified teaching models, not real-world measurements. Saved records appear in My work and JSON backup. See [TWAU Adventure Lab](docs/TWAU-ADVENTURE-LAB.md) for content mapping, implementation and limitations.

### Explorer chapter
Choose **Walk with explorer** from the grade world's map on Play or My learning path. Explore safe connected paths, meet the four guides, get a thinking tip and enter the next real game. Original rendered covers and the new crew share the same local 3D artwork. Map and orbiting 3D remain available. No new server, dependency or progress schema. See [Explorer update](docs/EXPLORER-UPDATE.md) and [verification](docs/EXPLORER-TEST-REPORT.md).

## CT Quest 2.0
The current learner-first release places the 3D world on the homepage without a sidebar. Select a grade and guided/free journey; the navigation appears after you enter. See [CT Quest 2.0 update](docs/CT-QUEST-2-UPDATE.md) and [focused test report](docs/CT-QUEST-2-TEST-REPORT.md). The teacher UI and mandatory out-of-screen flow are retired; source curriculum and previous local records are retained.
