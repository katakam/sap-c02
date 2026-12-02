---
name: workday-integration-book-author
description: Author, update, and enhance the Workday Integration Book (katakam/sap-c02/workday-integration-book) with deep Workday quick-check KB content, beginner-friendly animations, non-programmer Calculated Fields decision guides, Object Transporter coverage, and UX fixes grounded in the local kb/docs/ Workday reference library.
---

# Workday Integration Book Author

Use this skill when updating, expanding, or polishing the **Workday Integration Book** (`workday-integration-book/`).

## 1. Mandatory Pre-Flight Inspection
Before editing any code or content:
1. Read `build.py` and `content/parts.js` to confirm exact part/chapter IDs and how `content/*.js` files are bundled into `index.html` and `dist/workday-integration-book.html`.
2. Inspect at least one existing entry in each target file (`content/t-*.js`, `content/anims-*.js`, playbooks, labs, quiz) so every new item matches the exact property names, ID conventions, `origin`/`level` tags, and cross-reference syntax.
3. Audit existing term IDs and animation titles to avoid duplicates.

## 2. How to Use the Local Workday Knowledge Base (`kb/docs/`)
Never guess Workday behavior when an authoritative guide is available locally. Always ground technical details using the bundled search script:
- List files & aliases:
  `python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py --list`
- Search a topic:
  `python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py "<query>" --doc <alias>`
- Read exact pages:
  `python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py --doc <alias> --pages <start>-<end>`

Consult `references/kb-index.md` first to pick the right guide alias for your topic. Translate dense official Workday wording into **short, plain-English sentences** for someone with zero IT background—never paste proprietary verbatim paragraphs from the PDFs into the public site.

## 3. Core Content & Enhancement Workflows

### Workflow A: Deep Quick-Check Workday KB
- Expand `content/t-*.js` and Playbooks so learners can quickly look up real-world Workday terms on the job.
- Every new Library term should include: plain-English definition, `origin` (`General IT` / `Workday` / `Depends on company`), `level` (`Start here` / `Core` / `Deeper`), concrete dummy-data **Example** (`E1001`, `Priya`), practical **"For me"** takeaway, safe read-only checks, and valid `See also` links.
- Use `references/object-transporter-and-tenants.md` for Object Transporter (OX), Customer Central, Reference IDs, Configuration Change Tracker vs. Configuration Extracts, and Refresh safety.

### Workflow B: Workday Integration Basics Animations
- Follow `references/animations-and-ux-roadmap.md` to add step-by-step interactive flow animations matching the exact `content/anims-*.js` schema.
- Keep each animation to clear, visual, bite-sized steps with dummy data snippets and key-term callouts.
- Register any newly created `content/anims-*.js` file in `build.py` (and `index.html` template if applicable).

### Workflow C: Calculated Fields for Non-Programmers
- Follow `references/calculated-fields-guide.md` to build:
  1. The **3-question mental model** (Where am I standing? → Where does the answer live & is it 1-to-1 or 1-to-many? → What do I need to do with it?).
  2. Scenario-based explanations of **why** you choose LRV vs. EMI vs. ESI vs. ARI vs. T/F + Evaluate Expression vs. text/date formatters.
  3. Worked multi-hop walkthroughs (including *Primary BO = Case → get Worker's Additional Jobs*).
  4. Optional lightweight vanilla-JS **"Which Calculated Field Do I Need?"** interactive decision helper in the Labs tab.

### Workflow D: UX & Quality Fixes
- Apply the 4 prioritized UX fixes in `references/animations-and-ux-roadmap.md`:
  1. Global search across `All parts` with word-boundary/title-priority ranking (fix substring noise like `PECI` matching `special`).
  2. Add Chapter 1 (*Computer confidence*) to Quiz filters + add questions for Chapter 1, OX, and Calculated Fields.
  3. Fix minor text overlap on the opening Movie storyboard frame.
  4. Add footer links to the GitHub repo and offline `dist/workday-integration-book.html` build.

## 4. Build, Safety & Verification Checklist
After making edits:
1. Run `python3 build.py` and confirm zero errors.
2. Verify `git status` confirms **no PDF/PPTX files from `kb/docs/`** are untracked or staged for commit.
3. Run automated checks (quick Python validation script) to verify:
   - Zero JS syntax errors in `content/*.js` and built HTML.
   - Zero duplicate IDs across terms, animations, playbooks, and quiz items.
   - Every `See also` link resolves to an existing term ID.
4. Preview `index.html` on desktop and mobile widths to verify Search, Quiz, Animations, Movie layout, and Labs work cleanly.
