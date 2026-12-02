#!/usr/bin/env python3
"""
Lightweight local Knowledge Base search tool for Antigravity.
Searches deduplicated Workday PDFs and PPTX slides inside kb/docs/ without loading entire books into context.
"""
import argparse
import os
import re
import sys

ALIASES = {
    "manage-workday": "Workday-Admin-Guide-Manage-Workday-2026-01.pdf",
    "integrations-admin": "Workday-Admin-Guide-Integrations-2026-01.pdf",
    "hcm-admin": "Workday-Admin-Guide-HCM-2026-07.pdf",
    "wd-integrations-v30": "Workday-Integration-System-Fundamentals-v30.pdf",
    "core-connectors-v31": "Workday-Core-Connectors-and-DT-v31.pdf",
    "tenants-pptx": "Workday-Tenants-Refresh-and-Migration-v3.pptx",
    "core-hcm-config": "Workday-Core-HCM-Config-v2.0.pdf",
    "security-config": "Workday-Security-Config-v1.9.pdf",
    "absence-config": "Workday-Absence-Management-Config-v1.4.pdf",
    "talent-config": "Workday-Talent-and-Performance-Config-v1.2.pdf",
}

def find_kb_dir(explicit=None):
    if explicit and os.path.isdir(explicit):
        return explicit
    here = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        os.path.join(os.getcwd(), "kb", "docs"),
        os.path.abspath(os.path.join(here, "..", "..", "..", "..", "kb", "docs")),
        os.path.join(os.getcwd(), "workday-integration-book", "kb", "docs"),
    ]
    for c in candidates:
        if os.path.isdir(c):
            return c
    return candidates[0]

def extract_pages(filepath, page_range=None):
    ext = os.path.splitext(filepath)[1].lower()
    if ext == ".pdf":
        from pypdf import PdfReader
        reader = PdfReader(filepath)
        total = len(reader.pages)
        if page_range:
            start, end = page_range
            indices = range(max(0, start - 1), min(total, end))
        else:
            indices = range(total)
        for i in indices:
            yield i + 1, (reader.pages[i].extract_text() or "")
    elif ext == ".pptx":
        from pptx import Presentation
        prs = Presentation(filepath)
        total = len(prs.slides)
        if page_range:
            start, end = page_range
            indices = range(max(0, start - 1), min(total, end))
        else:
            indices = range(total)
        for i in indices:
            slide = prs.slides[i]
            text = "\n".join(
                sh.text.strip() for sh in slide.shapes if sh.has_text_frame and sh.text.strip()
            )
            yield i + 1, text

def parse_range(spec):
    if "-" in spec:
        a, b = spec.split("-", 1)
        return int(a), int(b)
    n = int(spec)
    return n, n

def main():
    p = argparse.ArgumentParser(description="Search local Workday KB documents in kb/docs/")
    p.add_argument("query", nargs="?", help="Search phrase or regex")
    p.add_argument("--doc", help="Short alias (e.g. manage-workday) or filename substring")
    p.add_argument("--pages", help="Page/slide range to read directly (e.g. 778-785 or 12)")
    p.add_argument("--max", type=int, default=6, help="Max matching pages per file (default: 6)")
    p.add_argument("--kb-dir", help="Override path to kb/docs/")
    p.add_argument("--list", action="store_true", help="List available KB files and aliases")
    args = p.parse_args()

    kb_dir = find_kb_dir(args.kb_dir)
    if args.list:
        print(f"KB directory: {kb_dir}")
        for alias, fname in ALIASES.items():
            full = os.path.join(kb_dir, fname)
            status = f"OK ({os.path.getsize(full)/1024/1024:.1f} MB)" if os.path.exists(full) else "MISSING"
            print(f"  {alias:22s} -> {fname:52s} [{status}]")
        return

    if not os.path.isdir(kb_dir):
        print(f"ERROR: KB directory not found: {kb_dir}", file=sys.stderr)
        sys.exit(1)

    targets = []
    if args.doc:
        if args.doc in ALIASES:
            targets = [os.path.join(kb_dir, ALIASES[args.doc])]
        else:
            for f in sorted(os.listdir(kb_dir)):
                if args.doc.lower() in f.lower() and f.lower().endswith((".pdf", ".pptx")):
                    targets.append(os.path.join(kb_dir, f))
    else:
        for alias, fname in ALIASES.items():
            full = os.path.join(kb_dir, fname)
            if os.path.exists(full):
                targets.append(full)

    if not targets:
        print("No matching KB files found. Run with --list to check available files.", file=sys.stderr)
        sys.exit(1)

    if args.pages:
        pr = parse_range(args.pages)
        for fp in targets:
            if not os.path.exists(fp):
                print(f"MISSING: {fp}")
                continue
            print(f"=== {os.path.basename(fp)} (pages/slides {pr[0]}-{pr[1]}) ===")
            for num, text in extract_pages(fp, pr):
                print(f"\n--- Page/Slide {num} ---")
                print(text[:2500])
        return

    if not args.query:
        p.print_help()
        return

    pattern = re.compile(args.query, re.IGNORECASE)
    for fp in targets:
        if not os.path.exists(fp):
            continue
        hits = 0
        for num, text in extract_pages(fp):
            m = pattern.search(text)
            if m:
                hits += 1
                start = max(0, m.start() - 180)
                end = min(len(text), m.end() + 320)
                snippet = re.sub(r"\s+", " ", text[start:end]).strip()
                print(f"[{os.path.basename(fp)} | p.{num}] ...{snippet}...")
                if hits >= args.max:
                    break

if __name__ == "__main__":
    main()
