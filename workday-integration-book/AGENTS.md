# Workday Integration Book — Agent Instructions

This repository (`katakam/sap-c02`, folder `workday-integration-book/`) hosts the **Workday Integration Book**, an introductory, interactive web book for learners with **zero IT or programming background** who are learning Workday Integrations from scratch.

Live site: `https://katakam.github.io/sap-c02/workday-integration-book/`

## Core Principles
1. **Plain English First:** Short sentences, everyday analogies, and consistent dummy data (`E1001`, `Priya`). Never introduce a Workday term or acronym without explaining what it means, why it matters, and what a beginner should check or ask.
2. **Match Existing Architecture:** The site is pure HTML, CSS, and vanilla JavaScript with `.nojekyll` enabled. Modular content lives in `content/*.js` (`parts.js`, `t-*.js`, `anims-1.js`–`anims-6.js`, `basics.js`, `comms.js`, `consultant.js`, `jd-quiz.js`, `refresh.js`, `support.js`). Never introduce npm/React/heavy frameworks. Always inspect existing files before editing so every new object matches the exact schema, ID format, tags (`origin`, `level`), and `See also` cross-references.
3. **Ground Deep Workday Facts in Local KB:** Before writing or updating technical Workday content (Object Transporter, Calculated Fields, EIBs, Core Connectors, Security, HCM, Absence, Talent), query the local knowledge base in `kb/docs/` using:
   ```bash
   python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py "<query>"
   ```
   Do **not** try to read multi-thousand-page PDFs directly into context. Use `search_kb.py` to locate exact pages and read only the relevant snippets.
4. **Never Commit Proprietary KB Docs to Git:** The repository is **public**. Ensure `kb/docs/*.pdf` and `kb/docs/*.pptx` are ignored in `.gitignore` and never staged or pushed.
5. **Always Rebuild & Verify:** After every content or UI change, run:
   ```bash
   python3 build.py
   ```
   Confirm both `index.html` and `dist/workday-integration-book.html` regenerate cleanly with zero JS syntax errors, zero duplicate IDs, and valid `See also` links.

## Active Project Skill
Use the skill at `.agent/skills/workday-integration-book-author/SKILL.md` whenever asked to:
- Add or expand Workday Library terms, quick-check cards, or fix-it playbooks
- Create beginner-friendly Workday integration animations
- Build or update the **Calculated Fields for Non-Programmers** decision guide and worked scenarios
- Add **Object Transporter (OX)**, **Customer Central**, and **Tenant Refresh** coverage
- Fix UX issues (global search ranking, Chapter 1 quiz coverage, Movie layout overlap, footer links)
