# Local Workday Knowledge Base (`kb/docs/`)

This folder holds your deduplicated, content-organized Workday reference library (**28 files across 7 topic folders**) for **local AI-assisted authoring in Antigravity**.

> **Important:** `kb/docs/` is ignored in `.gitignore` so proprietary Workday documentation is never committed to your public GitHub repository.

## Folder Structure
- `01-integrations/` — Integrations Admin Guide, Workday Studio Admin Guide, Integration Fundamentals, Simple Integrations (EIB), Core Connectors & DT
- `02-reporting-and-calc-fields/` — Reporting & Analytics Admin Guide, Advanced Reporting & Analytics, Calculated Fields
- `03-core-hcm/` — Core HCM Admin Guide (Oct 2026), Core HCM Config, HCM Fundamentals, HCM Transactions, Functional Material, Study Guide
- `04-business-processes-and-admin/` — Manage Workday Admin Guide (OX, Customer Central), Business Process Fundamentals, Tenants/Refresh/Migration deck
- `05-security/` — Security Config Guide, Configurable Security Fundamentals
- `06-compensation-absence-talent/` — Advanced Compensation, Compensation Framework, Absence Management Config, Talent & Performance Config
- `07-finance-and-sessions/` — Finance EIB/Functional transcripts, Customer Invoice Event sample workbook, Education Training Catalog
- `08-control-m-and-sftp/` — BMC Control-M, Managed File Transfer (MFT/AFT), Job Statuses, Exit Codes (`OSCOMPSTAT`), and SFTP Troubleshooting Reference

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

See `.agent/skills/workday-integration-book-author/references/kb-index.md` for full metadata, page counts, and topic routing.
