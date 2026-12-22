# CT Quest Living Atlas
## Design intent
This incremental release supersedes the primitive-generated homepage and learning-path diorama. The original game catalogue (217 games, 651 levels, 12 creative activities), worksheets, progress logic, grade routes, characters and local storage are unchanged.

Three individually authored, original Blender scenes share a navigable archipelago of four islands and a central compass hub. The structure connects the existing Maths, Future Tech, TWAU and Challenge World trails. The landmarks intentionally communicate the subject: tactile geometry and mosaic tiles, robot/observatory, forest and pond with waterfall, and a workshop with a windmill. Grade 3 has a storybook hot-air balloon; Grade 4 introduces engineering sculptures and a crane; Grade 5 has a satellite, rocket, crystal outcrops and solar panels. No content is locked or gated by the decorative world.

The homepage now places the full-width world under a compact mentor banner. Rotate continuously with pointer drag, by the keyboard-accessible turn buttons, or reset. Zoom in/out, tap the actual island or an accessible destination button, and pause/resume environmental motion. Grade switching resets the camera. The existing learning-path map remains 2D first with an optional interactive view. The original mentor artwork and all lower homepage cards remain.

## Technical architecture
- Original 3D assets authored in **Blender 4.3.2** with a reproducible Python asset generator, not run-time building blocks. The references are the glTF model assets, not copied game art.
- Exported glTF binary (.glb) with local PBR materials, batched geometry and named transform nodes. Each island pack is 2.3–2.6 MB before HTTP compression. No glTF decoder dependency, CDN, login, or external API. Only the chosen grade model is fetched when opening that view.
- Existing Three.js WebGL renderer is used as the viewer: directional lighting, static soft shadow map, a custom animated water shader, scoped ray casting, orbit camera and named-node animation. Animated props are excluded from the static shadow pass. The movement loop stops for hidden/off-screen canvases and reduced-motion preferences, is capped at about 25 frames/s, and has a visible pause control. Motion is decorative only.
- Matching 2D grade-specific artwork is rendered offline from the same models with Blender Cycles; posters and projected marker coordinates ship locally. The interactive fallback handles unsupported WebGL, lost context, shader/renderer errors, rejected model fetches and lazy import failures. No progress is stored by the map itself.
- Responsive CSS and native buttons keep every learning destination accessible without dragging or interacting with the canvas. The optional original PWA mechanism includes GLBs and posters in its generated static manifest, but offline runtime and physical-device performance still require device/browser verification.
- No new npm dependencies; the previous lockfile is retained. Blender is **only an optional authoring tool**, never needed by the child or for the Vite build.

## Modern work consulted
- Blender glTF export (https://docs.blender.org/manual/en/4.1/addons/import_export/scene_gltf2.html): standardized transport of geometry, PBR materials and animation.
- PlayCanvas engine (https://developer.playcanvas.com/user-manual/engine/): modern web-first game engine with WebGPU/WebGL 2. Worth evaluating for a future dedicated exploration game, not necessary for this scoped model-viewer upgrade.
- Babylon.js WebGPU support (https://doc.babylonjs.com/setup/support/webGPU): another viable engine path when the scene grows and requires more simulation. Avoid adding a second general renderer without demonstrated benefit.
- Spline interactive web design (https://spline.design/web): strong artist workflow; hosted embed approach is not used for this local/offline architecture.
- Rive state machines (https://rive.app/docs/editor/state-machine/state-machine): a useful direction for reactive illustrated companion animation. No dependency is added in this release.
- A future dedicated 3D game could use a WebGPU-first engine, glTF skeletal animation, and a local physics engine where pedagogically justified. The current map is an orbitable interactive world, not a free-roaming platform game.

## Recreate the artwork (optional, on a workstation with Blender)
From the application directory:
```bash
blender -b -t 4 --python tools/worlds/build_atlas.py -- src/assets/atlas
blender -b -t 6 --python tools/worlds/render_atlas.py -- src/assets/atlas
node tools/worlds/validate-atlas.mjs
```
Append one grade (3, 4 or 5) on either Blender command to regenerate a single model or poster. The scripts and generated artifacts are bundled. The regular npm build does not need Blender.

## Apply the release
The patch is based on **CT Quest Homepage 3D** with the previous macOS CollectionGallery filename fix already applied. From the parent repository containing the application folder, inspect and back up uncommitted changes:
```sh
git status
git branch --show-current
unzip -o ~/Downloads/CT_Quest_Living_Atlas_Patch.zip
cd Antigravity_CT_AI_Design_Pack
npm run typecheck
npm run build
npm run dev
```
Use the separate full source archive if a clean corrected source tree is needed. Do not overwrite your entire repository or lose local progress/changes. Run the acceptance tests on your Mac before publishing; check the actual branch before pushing. No deployment was performed here.
