# Apply the CBSE Maths enhancement to CT Quest

Use the incremental archive only if the earlier Learning Enrichment patch is already applied. Otherwise start from the full-source archive, or compare before merging. Do not unzip a source archive over unsaved changes. No deployment is performed by the assistant.

From the repository root (the directory containing Antigravity_CT_AI_Design_Pack):

~~~sh
git status --short
git branch --show-current
~~~

If your repository is clean, switch to the deployment branch agreed with your team and fast-forward it. For the usual main branch:

~~~sh
git switch main
git pull --ff-only origin main
unzip -o ~/Downloads/CT_Quest_CBSE_Maths_Patch.zip -d .
cd Antigravity_CT_AI_Design_Pack
npm ci
npm run typecheck
npm run lint
npm run test
npm run validate:curriculum
npm run build
npm run dev
~~~

Preview before pushing. Stop Vite with Ctrl+C. Review git changes to ensure only the intended patch was applied, and commit/push from the repo root:

~~~sh
cd ..
git status --short
git add Antigravity_CT_AI_Design_Pack
git commit -m "Add CBSE-aligned Grade 3–5 Mathematics Quest"
git push origin main
~~~

If fast-forward pull or push is rejected, do not force-push. Resolve divergent branches or create a PR from your local branch; preserve remote changes. Existing GitHub Pages actions should deploy static dist automatically when configured. Confirm the workflow completes, then test the actual site paths and browser cache.

New paths: `#/maths`, `#/maths/grade/3`, `#/maths/grade/4`, `#/maths/grade/5`, `#/maths/teacher`, and `#/subjects?grade=5&subject=Maths`. The prior Grade 3/4 Explore, game and notebook paths are unchanged.
