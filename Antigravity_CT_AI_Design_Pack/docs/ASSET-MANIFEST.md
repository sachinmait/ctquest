# CT Quest — Asset & Attribution Manifest

All assets are locally bundled into `dist/` at build time. Zero remote CDNs, third-party image hosts, or external font endpoints are loaded at runtime.

| Asset Path | Category | Source / Author | License | Alt Text / Usage |
|---|---|---|---|---|
| `src/assets/brand/ct-quest-emblem.svg` | Brand icon | Original SVG authored for CT Quest | Project original | Decorative (`alt=""`, paired with text "CT Quest") |
| `src/assets/worlds/grade-3-world.svg` | Grade 3 cover illustration | Original editorial SVG authored for CT Quest (zero text baked in) | Project original | Illustrated school garden with stepping-stone arrow grid, terracotta sapling pot, butterfly, leaves, and monsoon cloud. |
| `src/assets/worlds/grade-4-world.svg` | Grade 4 cover illustration | Original editorial SVG authored for CT Quest (zero text baked in) | Project original | Illustrated courtyard with geometric rangoli, traffic crossing signal, 4-by-4 pixel mosaic lantern, and loop block tile. |
| `src/assets/worlds/grade-5-world.svg` | Grade 5 cover illustration | Original editorial SVG authored for CT Quest (zero text baked in) | Project original | Illustrated science station with bar chart board, drip-irrigation tank and potted plant, moisture dial, and fruit specimen tray. |
| `src/assets/worlds/grade-6-world.svg` | Grade 6 cover illustration | Original editorial SVG authored for CT Quest (zero text baked in) | Project original | Illustrated rooftop observatory with neural network layers diagram, ethical balance scale, pixel magnifying lens, and checklist shield. |
| `src/assets/companions/tara.svg` | Companion character | Original SVG authored for CT Quest (zero text baked in) | Project original | Tara the curious myna with a golden beak, indigo wing accents, and an explorer satchel. |
| `src/assets/companions/binni.svg` | Companion character | Original SVG authored for CT Quest (zero text baked in) | Project original | Binni the inventive lavender-blue elephant holding a green field notebook. |
| `src/assets/companions/kiko.svg` | Companion character | Original SVG authored for CT Quest (zero text baked in) | Project original | Kiko the clever turtle with a mint geometric shell and a coral scarf. |
| `src/assets/companions/nila.svg` | Companion character | Original SVG authored for CT Quest (zero text baked in) | Project original | Nila the observant dark-teal firefly with a warm yellow lantern glow and a tiny magnifying lens. |
| `@fontsource/atkinson-hyperlegible` (bundled `.woff2`) | Local body font | Braille Institute via Fontsource | SIL Open Font License 1.1 | Bundled locally into `dist/assets/` by Vite; zero remote font requests. |
| `@fontsource/fredoka` (bundled `.woff2`) | Local kid-friendly display heading font (Home & Grades 3–4) | Milena Brandão / Hafontia via Fontsource | SIL Open Font License 1.1 | Bundled locally into `dist/assets/` by Vite; warm rounded letterforms for ages 8–10; zero remote font requests. |
| `@fontsource/nunito-sans` (bundled `.woff2`) | Local heading font (Grades 5–6 & fallback) | Vernon Adams & contributors via Fontsource | SIL Open Font License 1.1 | Bundled locally into `dist/assets/` by Vite; crisp notebook headings for ages 10–12; zero remote font requests. |
| `lucide-react` (bundled inline SVG) | UI icons | Lucide contributors | ISC License | Decorative icons (`aria-hidden="true"`) paired with accessible labels. |
| `@fortawesome/free-solid-svg-icons` + `@fortawesome/react-fontawesome` (tree-shaken inline SVG) | Grade world & badge icons | Fonticons, Inc. (Font Awesome Free) | CC BY 4.0 (icons) / MIT (code) | Tree-shaken SVG medallions (`seedling`, `puzzle-piece`, `flask`, `scale-balanced`, `award`, `compass`) bundled locally with `aria-hidden="true"`. |

## Product refinement world illustrations

All four new files are original AI-generated illustrations commissioned for this project (OpenAI image generation, cropped from a 2×2 atlas and compressed locally to WebP). They are decorative alongside descriptive grade titles; no network access is required. Previous SVG world covers are retained as source assets but no longer imported as covers.

| File | Use |
|---|---|
| src/assets/worlds/world-0.webp | Grade 3 school garden |
| src/assets/worlds/world-1.webp | Grade 4 coding courtyard |
| src/assets/worlds/world-2.webp | Grade 5 science workspace |
| src/assets/worlds/world-3.webp | Grade 6 AI laboratory |

### Playful theme update
- Existing four local WebP world images and original companion SVGs retained. Theme uses CSS and installed local icon/font assets.
- Three.js v0.180.0 is bundled locally as an optional lazy chunk (MIT). License distributed as `public/licenses/three-MIT.txt` and copied into `dist/licenses/` at build time.
- Browser screenshots in `docs/theme-preview/` document actual local production preview; not requested from the learner-facing app and not runtime assets.

## Grades 3–4 game-first arcade
Reuses existing locally bundled original world art and mentor illustrations; game objects are served by the existing MIT-licensed lucide-react icon package and styled with CSS. The existing local Three.js MIT-licensed library renders the optional pixel view. No remote or new third-party assets are requested by the game boards.

## Second-wave arcade
32 new games reuse the original two world illustrations, original companion illustrations, local MIT-licensed lucide-react icons and fonts. Circuit, matrix, plot, clock, tile, paper redaction and other visual game boards are rendered from actual puzzle state via React and CSS. No new remotely fetched art, audio, data, or engine dependencies; no new third-party service.

## Make Lab polish
- Reused local grade world WebP covers and four original companion SVGs; original imagery and licensing unchanged.
- New semantic miniature CSS previews and editable diagrams in src/features/studio/StudioThumbnail.tsx and StudioBoard.tsx; local Lucide icons under existing dependency licence. No external visual resources.
- Six original short synthesized sound motifs in src/features/audio/gameSounds.ts, created by this project with Web Audio oscillator/gain nodes; no sampled music, external voices or downloaded assets.

## TWAU Adventure Lab
- New original semantic scene diagrams and local card previews: src/features/adventures/AdventureScene.tsx. Uses existing local Lucide icons through GameIcon. Original UI CSS in src/styles/adventure.css. Existing grade art reused for Explore banner; no copied textbook illustrations.
- Optional procedural pot and sky geometry: src/features/adventures/Adventure3D.tsx, existing locally bundled licensed Three.js; no additional package or model files.
- Companion and sound effects reused from existing Make Lab release. No remote assets or generated recordings.

## Adventure Edition hero

| Asset | Origin | Usage |
|---|---|---|
| `src/assets/worlds/quest-adventure-hero.webp` | Original AI-generated clay-style illustration commissioned for CT Quest, compressed locally to WebP (1440×810) | Decorative home hero; Tara, Binni, Kiko and Nila in an imaginary educational landscape. No copied characters or text. Self-hosted and included in the offline asset manifest by the existing build. |
| Maths grade cover compositions | Existing Lucide SVG icons within original CSS tiles | Decorative, grade titles and progress remain accessible HTML. |

## Adventure Universe (21 December 2026)

- `src/assets/worlds/adventure-island.webp`: original generated educational island illustration, a 2D visual navigation backdrop. Locally compressed to WebP for bundled static use.
- `src/assets/worlds/universe-hero.webp`: original generated four-mentor landscape, locally compressed to WebP. Decorative, with existing accessible companion profiles retained.
- `src/features/universe/Island3D.tsx`: original procedural Three.js landscape geometry, no downloaded models; existing bundled MIT dependency and license.
- `src/features/universe/GameArtwork.tsx`: locally rendered CSS/icon compositions derived from existing game definitions. No external images or fonts.

## Living Atlas original model assets (22 December 2026)
- `src/assets/atlas/world-{3,4,5}.glb`: original procedural authored scenes exported using Blender; no third-party artwork, textures, remote files or logos.
- `src/assets/atlas/poster-{3,4,5}.jpg`: original offline renders of these scenes from the matching default camera, generated in Blender Cycles. `poster-markers.json` records projected positions for the accessible equivalent.
- Authoring and validation source: `tools/worlds/build_atlas.py`, `render_atlas.py`, `validate-atlas.mjs`. All part of the CT Quest project.

## Explorer chapter (22 December 2026)
- `src/assets/explorer/{explorer,binni,tara,kiko,nila}.glb`: five original low-poly Blender models. Explorer includes separate hip/shoulder pivots, tintable outfit materials and local procedural animation; guide geometry is original, with names matching the established mentor cast.
- `src/assets/explorer/{maths,tech,twau,challenges}-{3,4,5}.jpg`: twelve original 768×512 local offline renders using matching grade-specific models; decorative card art.
- `src/assets/explorer/{binni,tara,kiko,nila}-portrait.jpg`: four original 384×384 portrait renders; `crew.jpg`: 1000×600 cast render. New images are standalone local assets, not copied from another game or textbook.
- `src/assets/explorer/walk-heights.json`: original route height measurements derived by raycasting the actual local atlas meshes. The three existing atlas GLBs, posters and marker positions were regenerated after clearing the nature entrance. See tools/worlds/build_explorers.py, render_explorer_art.py, validate-explorers.mjs and validate-walk.mjs.
