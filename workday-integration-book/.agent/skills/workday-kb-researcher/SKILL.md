---
name: workday-kb-researcher
description: Dedicated Workday KB Research Agent backed by the local hybrid FTS5 + TF-IDF vector index (kb/kb_index.sqlite) covering all 28 Workday guides across Integrations, Reporting, Calculated Fields, Core HCM, Business Processes, Security, Compensation, Absence, and Talent.
---

# Workday KB Research Agent

Use this skill whenever you need fast, grounded answers from the local 28-document Workday Knowledge Base (`kb/docs/`) with exact document and page citations.

## Architecture
- **Source corpus:** `kb/docs/` (28 deduplicated Workday PDFs, PPTX, TXT, XLSX organized into 7 topic folders — gitignored).
- **Hybrid Index:** `kb/kb_index.sqlite` (SQLite FTS5 BM25 + sparse TF-IDF cosine vector re-ranking — zero external APIs, sub-50ms queries, gitignored).
- **Index builder:** `python3 .agent/skills/workday-integration-book-author/scripts/build_kb_index.py` (re-run whenever you drop new files into `kb/docs/`).
- **Query CLI:** `python3 .agent/skills/workday-integration-book-author/scripts/query_kb_agent.py`

## How to Research Any Workday Topic
1. **Broad semantic + keyword search across all 28 guides:**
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

## Output Rules
- Always ground Workday task names, report names, Calculated Field functions, and security domains in the returned citations.
- Never copy proprietary paragraphs verbatim into public files or GitHub—translate into plain English with dummy data (`Priya`, `E1001`).
