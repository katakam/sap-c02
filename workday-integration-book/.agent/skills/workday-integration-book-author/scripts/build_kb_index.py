#!/usr/bin/env python3
"""
Digests all local Workday KB documents in kb/docs/ (PDF, PPTX, TXT) into a fast,
offline hybrid search database (SQLite FTS5 BM25 + sparse TF-IDF cosine vectors)
at kb/kb_index.sqlite. Zero external network calls required.
"""
import collections
import json
import math
import os
import re
import sqlite3
import subprocess
import sys
import time
import zipfile
import xml.etree.ElementTree as ET

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
KB_DOCS = os.path.join(ROOT, "kb", "docs")
DB_PATH = os.path.join(ROOT, "kb", "kb_index.sqlite")

STOPWORDS = {
    "the", "and", "for", "that", "this", "with", "from", "are", "was", "were",
    "you", "your", "can", "will", "have", "has", "had", "not", "but", "all",
    "any", "use", "using", "used", "into", "when", "then", "than", "also",
    "only", "more", "most", "such", "each", "other", "which", "their", "them",
    "they", "what", "where", "how", "who", "may", "must", "should", "would",
    "could", "about", "after", "before", "between", "under", "over", "page",
    "workday", "proprietary", "confidential", "rights", "reserved", "contents",
}

TOKEN_RE = re.compile(r"[a-z0-9][a-z0-9_/-]{1,}")


def tokenize(text):
    return [t for t in TOKEN_RE.findall(text.lower()) if t not in STOPWORDS and len(t) > 1]


def extract_pdf_pages(filepath):
    """Fast page-by-page extraction via poppler pdftotext (form-feed separated)."""
    proc = subprocess.run(
        ["pdftotext", "-enc", "UTF-8", filepath, "-"],
        capture_output=True,
        text=True,
        errors="ignore",
    )
    if proc.returncode != 0:
        return []
    raw_pages = proc.stdout.split("\x0c")
    # Drop trailing empty split after final form-feed
    if raw_pages and not raw_pages[-1].strip():
        raw_pages.pop()
    return [(i + 1, re.sub(r"\s+", " ", p).strip()) for i, p in enumerate(raw_pages)]


def extract_pptx_slides(filepath):
    """Extract slide text directly from PPTX XML without needing python-pptx."""
    slides = []
    with zipfile.ZipFile(filepath, "r") as zf:
        slide_names = sorted(
            [n for n in zf.namelist() if re.match(r"ppt/slides/slide\d+\.xml$", n)],
            key=lambda s: int(re.search(r"slide(\d+)\.xml", s).group(1)),
        )
        for idx, name in enumerate(slide_names, 1):
            root = ET.fromstring(zf.read(name))
            texts = [el.text.strip() for el in root.iter() if el.tag.endswith("}t") and el.text and el.text.strip()]
            slides.append((idx, " ".join(texts)))
    return slides


def extract_txt_chunks(filepath, chunk_size=2400):
    with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
        text = re.sub(r"\s+", " ", f.read()).strip()
    if not text:
        return []
    return [(i // chunk_size + 1, text[i : i + chunk_size]) for i in range(0, len(text), chunk_size)]


def build_index():
    t0 = time.time()
    if os.path.exists(DB_PATH):
        os.remove(DB_PATH)

    conn = sqlite3.connect(DB_PATH)
    cur = conn.cursor()
    cur.executescript("""
        PRAGMA journal_mode = OFF;
        PRAGMA synchronous = OFF;
        CREATE TABLE docs (
            id INTEGER PRIMARY KEY,
            rel_path TEXT UNIQUE NOT NULL,
            category TEXT NOT NULL,
            filename TEXT NOT NULL,
            ext TEXT NOT NULL,
            pages INTEGER NOT NULL,
            size_bytes INTEGER NOT NULL
        );
        CREATE TABLE chunks (
            id INTEGER PRIMARY KEY,
            doc_id INTEGER NOT NULL REFERENCES docs(id),
            page_num INTEGER NOT NULL,
            content TEXT NOT NULL,
            tfidf_vec TEXT
        );
        CREATE VIRTUAL TABLE chunks_fts USING fts5(
            content,
            content='chunks',
            content_rowid='id',
            tokenize='porter unicode61'
        );
        CREATE TABLE vocab (
            term TEXT PRIMARY KEY,
            df INTEGER NOT NULL,
            idf REAL NOT NULL
        );
    """)

    files = []
    for root, _, fnames in os.walk(KB_DOCS):
        for fn in sorted(fnames):
            ext = os.path.splitext(fn)[1].lower()
            if ext in (".pdf", ".pptx", ".txt"):
                full = os.path.join(root, fn)
                rel = os.path.relpath(full, KB_DOCS)
                cat = rel.split(os.sep)[0] if os.sep in rel else "root"
                files.append((rel, cat, fn, ext, full))

    df_counter = collections.Counter()
    chunk_tokens = []  # (chunk_id, Counter)
    total_chunks = 0

    for rel, cat, fn, ext, full in sorted(files):
        if ext == ".pdf":
            pages = extract_pdf_pages(full)
        elif ext == ".pptx":
            pages = extract_pptx_slides(full)
        else:
            pages = extract_txt_chunks(full)

        cur.execute(
            "INSERT INTO docs(rel_path, category, filename, ext, pages, size_bytes) VALUES (?, ?, ?, ?, ?, ?)",
            (rel, cat, fn, ext, len(pages), os.path.getsize(full)),
        )
        doc_id = cur.lastrowid

        for page_num, text in pages:
            if len(text) < 25:
                continue
            cur.execute(
                "INSERT INTO chunks(doc_id, page_num, content) VALUES (?, ?, ?)",
                (doc_id, page_num, text),
            )
            cid = cur.lastrowid
            toks = tokenize(text)
            tf = collections.Counter(toks)
            for term in tf:
                df_counter[term] += 1
            chunk_tokens.append((cid, tf))
            total_chunks += 1

        print(f"  digested {rel:72s} ({len(pages):4d} pages)")

    # Populate FTS5 index
    cur.execute("INSERT INTO chunks_fts(chunks_fts) VALUES('rebuild')")

    # Compute IDF and store top-40 sparse TF-IDF normalized vectors per chunk
    n_docs = max(1, total_chunks)
    idf_map = {}
    for term, df in df_counter.items():
        if df >= 2:  # skip hapax legomena noise
            idf = math.log((n_docs + 1) / (df + 1)) + 1.0
            idf_map[term] = idf
            cur.execute("INSERT INTO vocab(term, df, idf) VALUES (?, ?, ?)", (term, df, idf))

    vec_updates = []
    for cid, tf in chunk_tokens:
        weights = {}
        for term, cnt in tf.items():
            idf = idf_map.get(term)
            if idf is not None:
                weights[term] = (1.0 + math.log(cnt)) * idf
        # Keep top 40 highest-weight terms for compact, high-signal sparse vector
        top = sorted(weights.items(), key=lambda x: x[1], reverse=True)[:40]
        norm = math.sqrt(sum(v * v for _, v in top)) or 1.0
        vec = {k: round(v / norm, 4) for k, v in top}
        vec_updates.append((json.dumps(vec, separators=(",", ":")), cid))

    cur.executemany("UPDATE chunks SET tfidf_vec = ? WHERE id = ?", vec_updates)
    cur.execute("CREATE INDEX idx_chunks_doc ON chunks(doc_id, page_num)")
    conn.commit()
    conn.close()

    elapsed = time.time() - t0
    size_mb = os.path.getsize(DB_PATH) / (1024 * 1024)
    print(f"\nBuilt hybrid KB index at {DB_PATH}")
    print(f"  Documents: {len(files)} | Indexed pages/chunks: {total_chunks} | Vocab: {len(idf_map)} terms")
    print(f"  Size: {size_mb:.1f} MB | Time: {elapsed:.1f}s")


if __name__ == "__main__":
    build_index()
