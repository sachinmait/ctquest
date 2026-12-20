# CT Quest | Grades 3–4 Game-first release

## Learner experience
The active release contains Grade 3 Nature & Logic Explorers and Grade 4 Code & Pattern Builders only. A child chooses a world, a trail and a game. Every game offers Discover, Practise and Challenge: three authored variants, not three copies of a question. The game room presents a short companion instruction, visual board, hint, reset, check/run, constructive feedback and navigation to the next level/game. No timer, leaderboard, paid rewards or streaks.

All 32 original Grade 3–4 notebooks are still reachable from the matching game. All original instructional material, worksheets, artifacts, teacher guidance and offline tasks are preserved; game completion does not constitute a worksheet pass or teacher review. Use the full original notebook for curriculum coverage and evidence. Retain the original 80/20 unplugged/plugged allocation; the game-first interface does not change curriculum hours. Proposed new game content needs educator review before release.

Grades 5–6 are temporarily removed from ordinary learner selection, grade/unit trails and learner portfolio. The original source, local progress and direct legacy notebook links are intentionally preserved. Teachers can opt into the archived grades in Teacher Guide; this is convenience, not secure access control. No migration deletes any stored work.

## Game catalog
| ID | Game | Learning focus | Levels |
|---|---|---|---:|
| G3-U1-M1 | Lemonade Kitchen | Put everyday steps in order. | 3 |
| G3-U1-M2 | Butterfly Adventure | Explore the stages of nature. | 3 |
| G3-U1-M3 | Garden Robot Maze | Program a robot to reach a flag. | 3 |
| G3-U1-M4 | Fix the Recipe | Debug scrambled instructions. | 3 |
| G3-U2-M1 | Treasure Sorting | Find and change a sorting rule. | 3 |
| G3-U2-M2 | Rangoli Builder | Discover repeating tiles and numbers. | 3 |
| G3-U2-M3 | Animal Detective | Build a yes/no decision tree. | 3 |
| G3-U2-M4 | Recycling Hero | Build and test waste sorting rules. | 3 |
| G3-U3-M1 | Machine Match | Discover inputs, processes and outputs. | 3 |
| G3-U3-M2 | Sensor Safari | Match sensors to what they detect. | 3 |
| G3-U3-M3 | Character Coding Playground | Give a character event blocks. | 3 |
| G3-U3-M4 | Invent a Smart Gadget | Assemble a sensor, rule and action. | 3 |
| G3-U4-M1 | Privacy Shield | Choose what is safe to share. | 3 |
| G3-U4-M2 | Robot or Human? | Explore what machines can and cannot feel. | 3 |
| G3-U4-M3 | Build My Day | Create a balanced routine. | 3 |
| G3-U4-M4 | Tech and Nature Fair | Make a mini exhibit board. | 3 |
| G4-U1-M1 | Loop Factory | Create shorter programs with repeats. | 3 |
| G4-U1-M2 | Weather Adventure | Make if-then-else rules. | 3 |
| G4-U1-M3 | Code Your Character | Choose event and conditional blocks. | 3 |
| G4-U1-M4 | Traffic Controller | Program a safe crossing. | 3 |
| G4-U2-M1 | Binary Vault | Switch five lights to encode numbers. | 3 |
| G4-U2-M2 | Pixel Painter | Draw pictures with 64 little pixels. | 3 |
| G4-U2-M3 | Data Detective | Count objects and build charts. | 3 |
| G4-U2-M4 | Secret Pixel Postcard | Decode and encode a picture message. | 3 |
| G4-U3-M1 | Robot Classifier | Test and improve rules. | 3 |
| G4-U3-M2 | Train Your Robot | Learn using separate training and test examples. | 3 |
| G4-U3-M3 | Mystery Image Lab | Judge clear and uncertain inputs. | 3 |
| G4-U3-M4 | AI Training Workshop | Build a varied dataset. | 3 |
| G4-U4-M1 | Spot the Fake | Separate clues from guesses. | 3 |
| G4-U4-M2 | Evidence Hunter | Stop, look and ask. | 3 |
| G4-U4-M3 | Digital Kindness Quest | Choose kind actions and trace copies. | 3 |
| G4-U4-M4 | Detective Exhibition | Build a responsible-technology exhibit. | 3 |


## Implementation
- 32 games, 96 authored levels, 13 reusable mechanics (sequence, sorting, pattern, maze, component assembly, loop, conditional branch, traffic, binary switches, pixel art, chart, nearest-example classification, decision tree).
- React/TypeScript, CSS and locally bundled original world/companion art and icons. No new packages; no external runtime services. The optional, existing lazy Three.js module now displays the live 8×8 pixel grid. The 2D grid, row codes and row/column controls remain usable without WebGL. No claim of 32 distinct graphics engines.
- Deterministic pure evaluators check actual state and accept alternative valid solutions where modelled. Training/testing is a small two-feature nearest-example teaching model with synthetic held-out data; not a production AI or image recognizer.
- Incomplete attempts can be reset and replayed. Completed levels persist on the device through the existing versioned storage envelope and JSON backup; in-progress game board state resets when leaving a level. The original notebook draft/resume remains unchanged.
- New routes use the existing hash routing. The same GitHub Pages workflow can deploy the static build. No deployment made as part of this update.

## Verification
See the appended entry in TEST-REPORT.md for exact commands, results and remaining checks. The docs/arcade-preview folder contains actual production-browser screenshots, not design mockups.
