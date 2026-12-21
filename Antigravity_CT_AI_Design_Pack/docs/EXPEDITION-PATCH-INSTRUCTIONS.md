# Apply the Grade 5 TWAU and Challenge World patch

This single cumulative incremental archive contains both additions, based on CT_Quest_CBSE_Maths_Full_Source.zip (the previous Maths patch applied). It preserves the existing source and workflows. If the local repository contains uncommitted changes, stop and commit/stash them before applying. Do not force-push.

From repo root:

~~~sh
git status --short
git switch main
git pull --ff-only origin main
unzip -o ~/Downloads/CT_Quest_TWAU5_Challenge_World_Patch.zip -d .
cd Antigravity_CT_AI_Design_Pack
npm ci
npm run typecheck
npm run lint
npm run test
npm run validate:curriculum
npm run build
npm run dev
~~~

Review the local build before committing. Stop Vite using Ctrl+C and return to the repository root:

~~~sh
cd ..
git status
git add Antigravity_CT_AI_Design_Pack
git commit -m "Add Grade 5 TWAU and interdisciplinary Challenge World"
git push origin main
~~~

If pull or push is rejected, do not overwrite remote history. Resolve the branch divergence or open a pull request. After your GitHub Pages action completes, verify the actual site on the selected branch and host.

New routes: `#/explore/grade/5`, `#/explore/challenges`, `#/explore/challenges?grade=5`, `#/explore/teacher`, `#/subjects?grade=5&subject=TWAU`. Original paths remain unchanged. The source archive includes the prior source and workflow. No publishing has been performed here.
