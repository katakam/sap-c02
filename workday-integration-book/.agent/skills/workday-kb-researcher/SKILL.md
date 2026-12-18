---
name: workday-kb-researcher
description: Dedicated Workday KB Research Agent backed by the local hybrid FTS5 + TF-IDF vector index (kb/kb_index.sqlite) covering all 32 Workday guides across Integrations (including Studio & Orchestrate), Reporting (including Prism Analytics & Reporting Q&A), Calculated Fields, Core HCM, Business Processes, Security, Compensation, Absence, Talent, and Control-M/SFTP.
---

# Workday KB Research Agent

Use this skill whenever you need fast, grounded answers from the local 32-document Workday Knowledge Base (`kb/docs/`) with exact document and page citations.

## Decide what evidence is needed

Use the [reader routes](../../../AGENTS.md). Answer a basic IT question with an everyday analogy, one dummy example and a link to the exact lesson or glossary entry. For command syntax, check the tool manual. Avoid assigning a Workday source to general IT advice.

For field-location questions, search `content/field-paths.js` by title and alias. Give the exact `#f-…` link, the assumed starting record, each relationship and which step returns a list. State which links need tenant confirmation. If the path is unknown, use the checklist at `#fields` and verify each relationship in Business Object Details. A matching screen label alone cannot establish an object path.

For reporting issues, check the row definition, linked objects, date and running account. For delivery, separate extraction, transformation, transfer, decryption and import. Ask for a redacted event ID, time zone and last confirmed step. Start with read-only checks. Treat a changed host fingerprint as a reason to stop and verify through a known contact.

## Architecture
- **Source corpus:** `kb/docs/` (32 deduplicated Workday PDFs, PPTX, TXT, XLSX organized into 8 topic folders — gitignored).
- **Hybrid Index:** `kb/kb_index.sqlite` (SQLite FTS5 BM25 + sparse TF-IDF cosine vector re-ranking — zero external APIs, sub-50ms queries, gitignored).
- **Index builder:** `python3 .agent/skills/workday-integration-book-author/scripts/build_kb_index.py` (re-run whenever you drop new files into `kb/docs/`).
- **Query CLI:** `python3 .agent/skills/workday-integration-book-author/scripts/query_kb_agent.py`

## How to Research Any Workday Topic
1. **Broad semantic + keyword search across all indexed guides:**
   ```bash
   python3 .agent/skills/workday-integration-book-author/scripts/query_kb_agent.py "Business Object Details Report Fields and Values" --top 8
   ```
2. **Filter to a specific domain folder (`--cat`) or guide (`--doc`):**
   ```bash
   python3 .agent/skills/workday-integration-book-author/scripts/query_kb_agent.py "Extract Single Instance Lookup Related Value" --cat 02-reporting --top 8
   ```
3. **Read exact pages once located:**
   ```bash
   python3 .agent/skills/workday-integration-book-author/scripts/query_kb_agent.py --doc Calculated-Fields --pages 30-35
   ```
4. **Check index health:**
   ```bash
   python3 .agent/skills/workday-integration-book-author/scripts/query_kb_agent.py --stats
   ```

## Verify and cite

Search hits locate evidence. Open the relevant page and check the section heading and surrounding conditions. For example, use the alias from the [catalog](../workday-integration-book-author/references/kb-index.md) with the direct reader. The indexed CLI instead takes a filename substring.

```sh
.venv/bin/python .agent/skills/workday-integration-book-author/scripts/search_kb.py --doc integrations-admin --pages 1962-1962
```

Use this citation pattern after the supported claim. “Integrations Admin Guide, January 2026, p. 1962, Set Up Integration Delivery, Directory.” For public navigation, link [SFTP and SSH keys](https://katakam.github.io/sap-c02/workday-integration-book/#g-delivery-7). For slides use slide numbers. For spreadsheets give the sheet and cell range. State any gaps or edition conflicts. A search score alone cannot establish a fact.

## Output Rules
- Always ground Workday task names, report names, Calculated Field functions, and security domains in the returned citations.
- Never copy proprietary paragraphs verbatim into public files or GitHub—translate into plain English with dummy data (`Priya`, `E1001`).

## Report catalog

Search `#reports` for the requested outcome and confirm what one row represents. Link the exact plan and the field path. For termination, compare `#r-termination` (event history) and `#r-worker-termination` (latest qualifying event). Distinguish the employment end date, last day worked and pay-through date.

The catalog combines `content/field-paths.js`, `fields-people.js`, `fields-operations.js` and `terminations.js` through `assets/catalog.js`. A field normally maps to the same slug prefixed with `r-`. Use its explicit `reportId` for shared plans. Add detailed overrides in `content/report-examples.js`. Verify the source pages, preserve conditional flags and test search, copy and both links. A connector label or task input alone cannot establish a report field. For tenant-specific questions suggest the local field directory, using only approved metadata.

## Object map

For starting-object traversal questions, check `#objects` and the `content/objects-*.js` entries—such as `#o-staffing-jobs`, `#o-case-jobs`, `#o-history-jobs`, and `#o-payment-history`.

Report only directed `from` → `via` → `to` relationships supported by the cited source or marked `conditional` for tenant confirmation. State whether each hop is `one`, `many`, or `unknown` (`unknown` stays conditional) and include row-count checks before recommending a report design. Never invent reverse links from a one-way reference, never treat a screen or view name (like Worker History or Payment History) as a confirmed business object without checking Business Object Details, and always preserve exact source citations or state when no guide page confirms the link.
