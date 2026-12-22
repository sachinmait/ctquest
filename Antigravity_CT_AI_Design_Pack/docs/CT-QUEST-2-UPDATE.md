# CT Quest 2.0 | Learner-first adventure release
22 December 2026

## Product
- First visit: one full-width island, grade selector, Guided journey / Free explore choice, and start action. Desktop navigation, mobile menu and duplicate learning-path header only render after leaving the homepage. Return home hides them again. Existing game navigation remains expandable.
- Guided journey offers the next unfinished activity; free exploration opens the walkable world and keeps every learning stop accessible. Choice persists in the existing device-only save envelope, including export/import (old saves default to guided).
- In a walking world, click a crystal (physical 3D game beacon) or choose Play here when meeting a mentor. The actual game player opens in a modal, not a fake or separate scoring system; completing levels writes the same progress IDs. Return to the island without leaving the current walk scene. All stations retain accessible buttons.
- The homepage intentionally uses the orbitable island overview, not the larger walking interface. Entering the free world activates walking on WebGL-capable devices.
- Each supported 3D board starts in 3D where WebGL exists. The actual response state feeds the original evaluator. The 2D board remains available with keyboard/touch controls; unavailable graphics return to the full 2D task. No new external dependency or runtime API has been added.
- First conversion wave: 36 games / 108 levels: 26 Maths games / 78 levels (path routing, painted transforms, cube stacks, fraction strips, pouring); 5 original CT games / 15 levels (maze, traffic, pixels, binary); 5 expansion games / 15 levels (coordinate sprite, image transformations, connectors, circuits). Existing pottery and sky models open by default when applicable. Not every game needs or has a 3D scene.
- Very short contextual mentor introduction, How to play disclosure containing the actual level instruction, optional browser-local English speech, immediate explanatory feedback, a short learning takeaway and subject connection. No new quiz or field-note requirement.
- Removed public teacher interface (old URLs redirect), student-facing field notes, pre/post reflection questionnaires and mandatory off-screen activity screens. Creative designs are saved after a real test. Existing source curriculum, all 59 mission JSON configurations, all game IDs/evaluators, old worksheets, historical human-review flags, saved work, and official unplugged allocation remain intact. Formal human review is not simulated; the optional original mission notebooks remain available. This digital product does not replace the curriculum's official unplugged hours.
- Grade 6 remains in source as previously archived. Active product remains Grades 3–5.

## Apply the patch
This patch is incremental relative to the immediately preceding CT Quest Explorer patch. Unzip in the parent of Antigravity_CT_AI_Design_Pack so files merge into the existing project. Do not delete the original directory. Back up or commit all your existing work before applying it; review git diff. No npm dependencies have changed.
```bash
cd Antigravity_CT_AI_Design_Pack
npm run typecheck
npm run lint
npm run test
npm run build
npm run dev
```
For the focused browser tests, use `npm run test:e2e -- e2e/quest2.spec.ts`. Legacy historical browser tests may need updates for intentional retired UX flows (teacher routes, field notes, old step numbers, old home selectors). Do not interpret them as current acceptance criteria without migrating them; they were not silently removed or marked passed.
The full-source archive is a recovery option, not a required replacement. No deployment or Git push was performed.

## Next milestone
1. Build more physical 3D challenges in the landscape itself (e.g., gates solved using a rule, patterned bridge construction, water-channel repair, physical classification stations). Current game beacons launch actual existing players in an in-world modal; they are not yet a new set of terrain-native puzzles.
2. Extend 3D-first conversion to TWAU, creative laboratories, and grade-5 AI where it aids comprehension. Preserve accurate diagrams and text-based tasks where 3D would distort the subject.
3. Tune touch targets and performance on real school laptops and tablets; audit accessibility with assistive technologies, local speech availability, storage denial, offline caching and imported historical data before broader pilot.
