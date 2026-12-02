# Antigravity Setup Guide — Workday Integration Book

Follow these 4 steps to install the Agent Skill, `AGENTS.md`, and local Workday Knowledge Base into your repo:

1. **Extract this setup kit** into your `workday-integration-book/` folder (or repo root). You will get:
   - `AGENTS.md` — repo-level instructions Antigravity reads automatically
   - `.agent/skills/workday-integration-book-author/` — the skill, reference blueprints, and `search_kb.py` script
   - `kb/README.md` and an empty `kb/docs/` folder
   - `.gitignore-snippet.txt` — lines to protect your public repo from accidental PDF uploads
2. **Update `.gitignore`:** Copy the lines from `.gitignore-snippet.txt` into your repo's `.gitignore` **before** adding any PDFs so confidential Workday guides are never pushed to GitHub.
3. **Unzip the two KB document archives** (`workday-kb-official-guides.zip` and `workday-kb-config-guides.zip`) directly into `kb/docs/`.
4. **Test the KB search script in Antigravity's terminal:**
   ```bash
   python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py --list
   python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py "Object Transporter" --doc manage-workday
   ```
   (Requires `pypdf` and `python-pptx` in your local Python environment: `pip install pypdf python-pptx`.)

Once installed, simply tell Antigravity:
> *"Use the `workday-integration-book-author` skill to inspect the repo, add the Workday integration basics animations, build the non-programmer Calculated Fields guide, add Object Transporter quick-check references from `kb/docs/`, and fix the listed UX issues."*
