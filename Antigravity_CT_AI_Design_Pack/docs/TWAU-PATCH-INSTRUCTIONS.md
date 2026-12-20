# Apply the TWAU update
The incremental CT_Quest_TWAU_Adventure_Patch.zip assumes the preceding CT_Quest_Make_Lab_Full_Source.zip release. It includes only added or changed files; original notebooks, source curriculum, game mechanics and Make Lab files are preserved.
1. Ensure your current local repository has the latest Make Lab update. Use a clean working tree, protect your hand edits with a commit, and integrate upstream changes first. If you have other unmerged work, resolve that before applying the ZIP.
2. At the REPO ROOT (the folder containing Antigravity_CT_AI_Design_Pack), unzip -o ~/Downloads/CT_Quest_TWAU_Adventure_Patch.zip -d .
3. cd Antigravity_CT_AI_Design_Pack; npm ci; npm run typecheck; npm run lint; npm run test; npm run validate:curriculum; npm run build. Use npm run preview for local review.
4. Return to repo root, git status, git diff --stat; git add Antigravity_CT_AI_Design_Pack; git commit -m "Add Grade 3 and 4 TWAU Adventure Lab"
5. Push to the intended deployment branch only once your branch includes origin/main. git push origin HEAD:main is valid if your current committed branch is intended for main; do not force-push over remote work. Follow your GitHub Pages workflow and review the deployed site.
If you skipped earlier updates, use the full source in a separate directory, compare with your existing repo and selectively merge rather than overwrite unrelated custom edits. No publish was performed from this workspace.
