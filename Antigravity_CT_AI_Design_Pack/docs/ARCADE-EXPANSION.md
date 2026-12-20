# CT Quest second-wave game expansion | Grades 3 and 4

The prior Grades 3–4 arcade release offered 32 games and 96 levels. This release adds 32 independently authored games with 96 new levels, for **64 games and 192 levels**. Each active mission has two separate games. The 32 original games, original level definitions and evaluators remain unchanged. All 59 original curriculum missions, lesson notebooks, activities, worksheets, artifacts, and teacher guidance remain in the source. Grades 5–6 remain archived, not deleted.

## New games and distinctive learning mechanic

| Original mission | New second game | What the player actually does | Distinct mechanic |
|---|---|---|---|
| G3-U1-M1 | Picnic Planner | Plan jobs done together. | Parallel task scheduling |
| G3-U1-M2 | Seedling Keeper | Run a tiny growth simulation. | Resource simulation |
| G3-U1-M3 | Island Bridge Builder | Connect islands with a plank budget. | Weighted network connectivity |
| G3-U1-M4 | Number Machine Repair | Debug a machine by running tests. | Function composition debugging |
| G3-U2-M1 | Mystery Backpack | Use clues to find one treasure. | Intersection of attribute filters |
| G3-U2-M2 | Connector Turntable | Turn elbow connectors to match edges. | Spatial rotation |
| G3-U2-M3 | Clue Grid Cafe | Seat visitors with logic clues. | All-different spatial constraints |
| G3-U2-M4 | Zero Waste Picnic | Pack just enough reusable trays. | Exact capacity optimisation |
| G3-U3-M1 | Lamp Switchboard | Light the right connected lamps. | Live circuit switching |
| G3-U3-M2 | Sensor Tuning Lab | Tune a sensor with sample readings. | Interval detection calibration |
| G3-U3-M3 | Sprite Stage Director | Move a sprite by coordinates. | Coordinate and scale control |
| G3-U3-M4 | Battery Buddy | Power a helpful gadget efficiently. | Conditional resource budgeting |
| G3-U4-M1 | Secret Ink Editor | Redact private information. | Selective data redaction |
| G3-U4-M2 | Robot Gripper Rescue | Control strength and speed. | Physical set-point constraints |
| G3-U4-M3 | Clock Captain | Work out the end of a healthy activity. | Elapsed-time clock arithmetic |
| G3-U4-M4 | Exhibition Floor Planner | Fit exhibits into a room. | Spatial rectangle packing |
| G4-U1-M1 | Compression Station | Pack repeated messages into counts. | Run-length encoding |
| G4-U1-M2 | Logic Gate Lab | Build a rule that passes every input pair. | Truth-table gate synthesis |
| G4-U1-M3 | Broadcast Band | Tune listeners to a shared signal. | Parallel event broadcasting |
| G4-U1-M4 | Drawbridge Dispatcher | Allocate safe time windows. | Interval collision and coverage |
| G4-U2-M1 | Packet Repair Squad | Find the damaged bit with parity. | Two-dimensional parity correction |
| G4-U2-M2 | Image Shifter | Rotate and mirror complete images. | Matrix transformation |
| G4-U2-M3 | Market Chart Engineer | Build an honest usable chart scale. | Axis scale calibration |
| G4-U2-M4 | Codebook Courier | Encode a symbol message reversibly. | Dictionary encoding |
| G4-U3-M1 | Boundary Builder | Move a dividing line through feature space. | Geometric decision boundary |
| G4-U3-M2 | Label Rescue | Correct training data before testing. | Label correction with nearest-example testing |
| G4-U3-M3 | Focus Lens Lab | Filter dim background noise. | Image threshold filtering |
| G4-U3-M4 | Model Test Track | Compare models on one fair benchmark. | Balanced comparative model evaluation |
| G4-U4-M1 | Source Trail Explorer | Trace evidence to the original record. | Directed citation provenance |
| G4-U4-M2 | Notice Time Machine | Verify the latest official update. | Temporal source reconciliation |
| G4-U4-M3 | Rumour Ripple Stopper | Pause sharing across a message network. | Directed diffusion intervention |
| G4-U4-M4 | Exhibit Safety Inspector | Repair a pretend interactive exhibition. | Interactive safety audit |


## Design choices
- Game mechanics deliberately differ from the original 13 mechanic families: schedule parallel work; simulate resources; weighted connectivity; function repair; filter intersection; rotations; constraint satisfaction; exact resource packing; circuit switching; threshold calibration; coordinate placement; energy budgeting; redaction; control parameter constraints; time arithmetic; rectangle packing; compression; gate synthesis; broadcast; interval safety; parity; matrix transform; axis calibration; codebook; geometric boundary; training-label repair; image threshold; fair model comparison; citation provenance; date-aware source reconciliation; diffusion intervention; exhibit safety audit.
- The same curriculum concepts recur where required. The second games are not renamed versions of earlier games; common interaction primitives (large buttons, toggles, steppers, visual panels, hints, reset, progress) intentionally provide a familiar interface. Three levels per game share the learning mechanic but contain different authored inputs/scenarios. This is not a claim that every level uses a separate game engine.
- New game IDs append `-B` to the original mission ID, so existing saved original game IDs and notebook work persist. Homepage and grade/world counters count the full 64 games and portfolio counts 192 levels. Each unit has 8 games. A child can choose either game and open the same full original notebook.
- Each new game has local editable state and deterministic rule checks, no timers, accounts or network calls. Toy sensor, growth, classification and message-network scenarios are clearly modelled; not actual measurements or real messages.
- Existing world art, local icon objects and new CSS visual boards. Direct interactions in bridge network, rotation board, redaction notice, packet grid, training label repair, fair benchmark, energy gadgets and diffusion network. No new external assets or dependencies. Existing 3D pixel view remains optional.
- Existing notebook objective checks and teacher-review evidence remain separate from both games' progress. The digital/unplugged time budgets have not changed. New game content is proposed material pending educator review.
- Incomplete new game-board state resets on departure; cleared levels persist locally through the existing backup format. Static deployment via existing GitHub Pages workflow. No deployment performed.

## Verification
See TEST-REPORT.md for actual test results and unresolved limitations. Use `npm run test` and `npm run test:e2e -- e2e/arcade.spec.ts e2e/expansion.spec.ts` in the application directory.
