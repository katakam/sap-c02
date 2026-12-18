# Workday Integration Book — Agent Instructions

This repository (`katakam/sap-c02`, folder `workday-integration-book/`) hosts the **Workday Integration Book**, an introductory, interactive web book for learners with **zero IT or programming background** who are learning Workday Integrations from scratch.

Live site: `https://katakam.github.io/sap-c02/workday-integration-book/`

## Core Principles
1. **Plain English First:** Short sentences, everyday analogies, and consistent dummy data (`E1001`, `Priya`). Never introduce a Workday term or acronym without explaining what it means, why it matters, and what a beginner should check or ask.
2. **Match Existing Architecture:** The site is pure HTML, CSS, and vanilla JavaScript with `.nojekyll` enabled. Modular content lives in `content/*.js` (`parts.js`, `t-*.js`, `anims-1.js`–`anims-7.js`, `basics.js`, `comms.js`, `consultant.js`, `jd-quiz.js`, `refresh.js`, `support.js`). Never introduce npm/React/heavy frameworks. Always inspect existing files before editing so every new object matches the exact schema, ID format, tags (`origin`, `level`), and `See also` cross-references.
3. **Ground Deep Workday Facts in Local KB:** Before writing or updating technical Workday content (Object Transporter, Calculated Fields, EIBs, Core Connectors, Workday Studio, Workday Orchestrate, Prism Analytics, Reporting, Security, HCM, Absence, Talent, Control-M/SFTP, and Interview Q&A guides), query the local knowledge base in `kb/docs/` using:
   ```bash
   .venv/bin/python .agent/skills/workday-integration-book-author/scripts/search_kb.py "<query>"
   ```
   Do **not** try to read multi-thousand-page PDFs directly into context. Use `search_kb.py` to locate exact pages and read only the relevant snippets.
4. **Never Commit Proprietary KB Docs to Git:** The repository is **public**. Ensure `kb/docs/*.pdf` and `kb/docs/*.pptx` are ignored in `.gitignore` and never staged or pushed.
5. **Always Rebuild & Verify:** After every content or UI change, run:
   ```bash
   python3 build.py
   ```
   Treat `index.html` as the source. Verify it and both generated files in `dist/` with zero JS syntax errors, zero duplicate IDs, and valid `See also` links.

## Choose the reader’s next step

| Request | Start with | Then check |
| --- | --- | --- |
| Explain a word or file | `#library` and `#g-it` | Show one example and ask what the reader sees. |
| Find a worker, field, approval or permission | `#g-foundations` | Which record, account and effective date? |
| Find which object holds a value | `#fields` and `content/field-paths.js` | Confirm each link, the list step, and the intended row. |
| Trace links from a starting business object | `#objects` and `#o-…` (`#o-staffing-jobs`, `#o-case-jobs`, `#o-history-jobs`, `#o-payment-history`) | Check directed `from` → `via` → `to` links, conditional status, `one`/`many`/`unknown` cardinality and row counts. Never invent reverse links; preserve sources. |
| Build a specific report | `#reports` and the matching `#r-…` plan | Compare row definitions before recommending a field or filter. |
| Build a report or calculated field | `#g-reports` | What should one row represent? Is the answer one value or a list? |
| Configure a feed or rotate a key | `#g-delivery` | Confirm direction, test environment, recipient and recovery plan. |
| Diagnose an incident | `#g-fixes`, then `#playbooks` | Identify the last successful step. Confirm what posted before considering a retry. |

Use the [research skill](.agent/skills/workday-kb-researcher/SKILL.md) for evidence and the [author skill](.agent/skills/workday-integration-book-author/SKILL.md) for public edits. For mixed requests, explain the unfamiliar term first, then give the checks in order. Keep local documents and real employee data out of external agent prompts.

Cite the exact public lesson link and heading. For Workday behavior, also give the verified guide, edition, page or slide and section. Separate tenant-specific assumptions from documented behavior. If the local guide is missing, say which detail remains unverified. Never invent a page.

After building, run `uv run --no-project --with playwright python verify.py` and `uv run --no-project --with playwright python verify_objects.py` with Chromium installed. Inspect staged paths for confidential files. Never edit generated bundles directly.
