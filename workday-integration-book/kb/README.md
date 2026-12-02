# Local Workday Knowledge Base (`kb/docs/`)

This folder holds your deduplicated, cleanly renamed Workday reference guides for **local AI-assisted authoring in Antigravity**.

> **Important:** `kb/docs/*.pdf` and `kb/docs/*.pptx` must remain in `.gitignore` so proprietary Workday documentation is never committed to your public GitHub repository.

## How Antigravity Queries These Files
Instead of loading huge PDFs directly into context, Antigravity uses the helper script:
```bash
# List all available KB files and aliases
python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py --list

# Search across all KB files for a phrase
python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py "Lookup Related Value"

# Search inside one specific guide by short alias
python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py "Object Transporter" --doc manage-workday --max 8

# Read specific pages from a guide
python3 .agent/skills/workday-integration-book-author/scripts/search_kb.py --doc manage-workday --pages 778-785
```

## Expected Files in `kb/docs/` (10 Deduplicated Files)
See `.agent/skills/workday-integration-book-author/references/kb-index.md` for full metadata, page counts, and topic routing.
