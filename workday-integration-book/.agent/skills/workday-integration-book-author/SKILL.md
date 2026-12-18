---
name: workday-integration-book-author
description: Author, update, and enhance the Workday Integration Book (katakam/sap-c02/workday-integration-book) with deep Workday quick-check KB content, beginner-friendly animations, non-programmer Calculated Fields decision guides, Object Transporter coverage, and UX fixes grounded in the local kb/docs/ Workday reference library.
---

# Workday Integration Book Author

Use this skill when updating, expanding, or polishing the **Workday Integration Book** (`workday-integration-book/`).

## Route the change

Follow the reader routes in [AGENTS.md](../../../AGENTS.md). For an unfamiliar word, update the existing glossary entry in `content/t-*.js`. Use `content/paths.js` for IT, foundations, reports and symptom checklists. Put integration procedures in `content/delivery.js`. Keep the detailed playbooks and lab error decoder consistent with each other.

For “which object has this value?”, add or correct a record in `content/field-paths.js`. Use a stable `f-` ID and include the title, starting object (`from`), ordered path, search aliases, `many`, practical check and source. For lists, `listIndex` is the zero-based position of the list in the path and defaults to 1. Only mark a route documented if the source verifies the actual links. Set `conditional:true` for an inferred route, name the uncertainty and give a way to check it. Test a synonym, a missing field and the direct link in both builds.

A guide has `id, role, title, summary, lessons`. Each lesson has `title, steps` and optional `input, code, diagram, source`. Steps are plain text. Put reusable snippets in code. Diagrams use data, fields, sftp or pgp. Verify each source against the page itself and include edition, pages and section in source. Cite a lesson as `#g-reports-1` plus its heading. Lesson numbers start at one, so append new lessons to preserve links.

Keep data before the renderer in `index.html`. The reader in `assets/guides.js` assigns lesson IDs before `assets/book.js` builds the search index. Use a unique title with words readers actually search for. Test an exact title and a symptom from the body.

## 1. Mandatory Pre-Flight Inspection
Before editing any code or content:
1. Read `build.py` and `content/parts.js` to confirm exact part/chapter IDs and how `content/*.js` files are bundled into `index.html` and `dist/workday-integration-book.html`.
2. Inspect at least one existing entry in each target file (`content/t-*.js`, `content/anims-*.js`, playbooks, labs, quiz) so every new item matches the exact property names, ID conventions, `origin`/`level` tags, and cross-reference syntax.
3. Audit existing term IDs and animation titles to avoid duplicates.

## 2. How to Use the Local Workday Knowledge Base (`kb/docs/`)
Never guess Workday behavior when an authoritative guide is available locally. Always ground technical details using the bundled search script:
- List files & aliases:
  `.venv/bin/python .agent/skills/workday-integration-book-author/scripts/search_kb.py --list`
- Search a topic:
  `.venv/bin/python .agent/skills/workday-integration-book-author/scripts/search_kb.py "<query>" --doc <alias>`
- Read exact pages:
  `.venv/bin/python .agent/skills/workday-integration-book-author/scripts/search_kb.py --doc <alias> --pages <start>-<end>`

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
- Check for regressions in the 4 UX areas in `references/animations-and-ux-roadmap.md`:
  1. Global search across `All parts` with word-boundary/title-priority ranking (fix substring noise like `PECI` matching `special`).
  2. Add Chapter 1 (*Computer confidence*) to Quiz filters + add questions for Chapter 1, OX, and Calculated Fields.
  3. Fix minor text overlap on the opening Movie storyboard frame.
  4. Add footer links to the GitHub repo and offline `dist/workday-integration-book.html` build.

## 4. Build, Safety & Verification Checklist
After making edits:
1. Run `python3 build.py` and confirm zero errors.
2. Verify `git status` confirms **no PDF/PPTX files from `kb/docs/`** are untracked or staged for commit.
3. Run `uv run --no-project --with playwright python verify.py` and `uv run --no-project --with playwright python verify_objects.py`, and check scripts with `node --check` to verify:
   - Zero JS syntax errors in `content/*.js` and built HTML.
   - Zero duplicate IDs across terms, animations, playbooks, and quiz items.
   - Every `See also` link resolves to an existing term ID.
4. Preview `index.html` on desktop and mobile widths to verify Search, Quiz, Animations, Movie layout, and Labs work cleanly.

## Report catalog

Search `#reports` for the requested outcome and confirm what one row represents. Link the exact plan and the field path. For termination, compare `#r-termination` (event history) and `#r-worker-termination` (latest qualifying event). Distinguish the employment end date, last day worked and pay-through date.

The catalog combines `content/field-paths.js`, `fields-people.js`, `fields-operations.js` and `terminations.js` through `assets/catalog.js`. A field normally maps to the same slug prefixed with `r-`. Use its explicit `reportId` for shared plans. Add detailed overrides in `content/report-examples.js`. Verify the source pages, preserve conditional flags and test search, copy and both links. A connector label or task input alone cannot establish a report field. For tenant-specific questions suggest the local field directory, using only approved metadata.

## Object map

Use `#objects` when the reader starts from a specific business object and needs to follow links to another record, such as `#o-staffing-jobs`, `#o-case-jobs`, `#o-history-jobs`, or `#o-payment-history`. Keep screen or view labels (like Worker History or Payment History) distinct from confirmed report objects.

Object edges and walkthroughs live in `content/objects-staffing.js`, `content/objects-case.js`, and `content/objects-pay.js`, traversed by `assets/object-engine.js` and rendered by `assets/objects.js`. Every edge is a directed `{from, via, to, kind, conditional, check, source}` entry with `kind` set to `one`, `many`, or `unknown` (`unknown` must stay `conditional: true`). Every walkthrough uses a stable `o-` ID with `from`, `path`, `steps`, `check`, `source`, `link`, and boolean `conditional`. Never invent reverse links from a one-way edge, include row-count and cardinality checks, preserve source citations and conditional status, and verify both builds with `verify_objects.py`.
