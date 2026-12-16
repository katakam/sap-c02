#!/usr/bin/env python3
"""
Hybrid Workday KB Research Agent CLI.
Queries kb/kb_index.sqlite using two-stage retrieval:
  1. SQLite FTS5 BM25 candidate retrieval (with automatic OR-fallback for natural questions)
  2. Sparse TF-IDF cosine similarity re-ranking + exact phrase boost
Returns concise, grounded snippets with exact category, document filename, and page number.
"""
import argparse
import collections
import json
import math
import os
import re
import sqlite3
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "..", ".."))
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


def query_vector(conn, tokens):
    if not tokens:
        return {}
    tf = collections.Counter(tokens)
    placeholders = ",".join("?" for _ in tf)
    rows = conn.execute(f"SELECT term, idf FROM vocab WHERE term IN ({placeholders})", list(tf.keys())).fetchall()
    idf_map = dict(rows)
    weights = {}
    for t, c in tf.items():
        if t in idf_map:
            weights[t] = (1.0 + math.log(c)) * idf_map[t]
    norm = math.sqrt(sum(v * v for v in weights.values())) or 1.0
    return {k: v / norm for k, v in weights.items()}


def cosine(qvec, dvec_json):
    if not qvec or not dvec_json:
        return 0.0
    dvec = json.loads(dvec_json)
    return sum(qvec[k] * dvec[k] for k in qvec if k in dvec)


def search(query, category=None, doc_filter=None, top_k=8):
    if not os.path.exists(DB_PATH):
        print(f"ERROR: KB index not found at {DB_PATH}. Run build_kb_index.py first.", file=sys.stderr)
        sys.exit(1)

    conn = sqlite3.connect(DB_PATH)
    tokens = tokenize(query)
    if not tokens:
        tokens = [w.lower() for w in re.findall(r"[a-z0-9]+", query) if len(w) > 1]

    qvec = query_vector(conn, tokens)

    # Build FTS5 match query: try AND first for precision, fall back to OR for recall
    fts_terms = [f'"{t}"' for t in dict.fromkeys(tokens)][:10]
    and_q = " AND ".join(fts_terms)
    or_q = " OR ".join(fts_terms)

    where_extra = []
    params_extra = []
    if category:
        where_extra.append("d.category LIKE ?")
        params_extra.append(f"%{category}%")
    if doc_filter:
        where_extra.append("d.filename LIKE ?")
        params_extra.append(f"%{doc_filter}%")
    extra_sql = (" AND " + " AND ".join(where_extra)) if where_extra else ""

    sql = f"""
        SELECT c.id, d.category, d.filename, c.page_num, c.content, c.tfidf_vec, bm25(chunks_fts) AS bm
        FROM chunks_fts
        JOIN chunks c ON c.id = chunks_fts.rowid
        JOIN docs d ON d.id = c.doc_id
        WHERE chunks_fts MATCH ? {extra_sql}
        ORDER BY bm
        LIMIT 120
    """

    rows = conn.execute(sql, [and_q] + params_extra).fetchall()
    if len(rows) < top_k and len(fts_terms) > 1:
        seen_ids = {r[0] for r in rows}
        or_rows = conn.execute(sql, [or_q] + params_extra).fetchall()
        for r in or_rows:
            if r[0] not in seen_ids:
                rows.append(r)
                seen_ids.add(r[0])

    phrase_l = query.lower().strip()
    scored = []
    for cid, cat, fname, pnum, content, vec_json, bm in rows:
        cos = cosine(qvec, vec_json)
        bm_score = 1.0 / (1.0 + max(0.0, -bm) * 0.1) if bm < 0 else 0.5
        bm_norm = min(1.0, max(0.0, -bm) / 15.0) if bm < 0 else 0.1
        phrase_boost = 0.35 if phrase_l in content.lower() else 0.0
        final = 0.50 * cos + 0.35 * bm_norm + phrase_boost
        scored.append((final, cos, cat, fname, pnum, content))

    scored.sort(key=lambda x: x[0], reverse=True)
    conn.close()
    return scored[:top_k]


def read_pages(doc_filter, start_page, end_page):
    conn = sqlite3.connect(DB_PATH)
    rows = conn.execute(
        """
        SELECT d.category, d.filename, c.page_num, c.content
        FROM chunks c JOIN docs d ON d.id = c.doc_id
        WHERE d.filename LIKE ? AND c.page_num BETWEEN ? AND ?
        ORDER BY d.filename, c.page_num
        """,
        (f"%{doc_filter}%", start_page, end_page),
    ).fetchall()
    conn.close()
    return rows


def main():
    p = argparse.ArgumentParser(description="Hybrid Vector+FTS5 Workday KB Research Agent")
    p.add_argument("query", nargs="?", help="Natural language question or Workday term")
    p.add_argument("--cat", help="Filter by KB category folder (e.g. 02-reporting, 01-integrations)")
    p.add_argument("--doc", help="Filter by filename substring")
    p.add_argument("--top", type=int, default=8, help="Number of ranked results (default: 8)")
    p.add_argument("--pages", help="Read specific page range (e.g. 42-46) from --doc")
    p.add_argument("--stats", action="store_true", help="Show indexed KB statistics")
    args = p.parse_args()

    if args.stats:
        conn = sqlite3.connect(DB_PATH)
        docs = conn.execute("SELECT category, filename, pages FROM docs ORDER BY category, filename").fetchall()
        chunks = conn.execute("SELECT COUNT(*) FROM chunks").fetchone()[0]
        vocab = conn.execute("SELECT COUNT(*) FROM vocab").fetchone()[0]
        print(f"Indexed DB: {DB_PATH}")
        print(f"Total docs: {len(docs)} | Indexed pages/chunks: {chunks} | Vector vocab: {vocab} terms\n")
        for cat, fn, pg in docs:
            print(f"  {cat:34s} | {pg:4d} pp | {fn}")
        conn.close()
        return

    if args.pages and args.doc:
        a, b = (args.pages.split("-", 1) if "-" in args.pages else (args.pages, args.pages))
        for cat, fn, pnum, content in read_pages(args.doc, int(a), int(b)):
            print(f"\n=== [{cat}/{fn} | p.{pnum}] ===")
            print(content[:2500])
        return

    if not args.query:
        p.print_help()
        return

    results = search(args.query, category=args.cat, doc_filter=args.doc, top_k=args.top)
    if not results:
        print("No matching chunks found.")
        return

    toks = tokenize(args.query)
    for rank, (score, cos, cat, fn, pnum, content) in enumerate(results, 1):
        # Find best snippet window around first matching token
        low = content.lower()
        pos = -1
        for t in toks:
            idx = low.find(t)
            if idx != -1:
                pos = idx
                break
        if pos == -1:
            snippet = content[:420]
        else:
            start = max(0, pos - 140)
            end = min(len(content), pos + 360)
            snippet = content[start:end]
        print(f"{rank}. [{cat}/{fn} | p.{pnum}] (score={score:.3f}, vec={cos:.3f})")
        print(f"   ...{snippet}...\n")


if __name__ == "__main__":
    main()
