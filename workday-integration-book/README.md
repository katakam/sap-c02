# Workday Integration Book

A plain-English, searchable, offline-friendly book for Workday integration work. It covers office and IT acronyms, email words, integration basics, data formats, Workday HR, reports, tools, payroll, security and delivery. It has step-by-step animations, playbooks, phrase decoders, email templates, labs, a job map and a quiz.

## Use it
- Online: open the GitHub Pages link of this repo.
- Offline: download `dist/workday-integration-book.html` and double-click it. One file, no install.
- Search: click the box at the top, or press `/`.

## Facts and limits
The new lessons cite the relevant Workday training or administration guide by edition and page. Access, available tasks and delivery settings vary by organization. Verify details in your own tenant. All names and data in the book are dummy.

## Host on GitHub Pages
Settings > Pages > Deploy from a branch > `main` / root. The `.nojekyll` file is included.

## Add content
Edit the files in `content/` and call the helpers from `assets/book.js`:
- `BOOK.E(part, term, meaning, example, forMe, level 1-3, kind g|w|c, tags, aka)` adds a term. Chain `.D([...bullets])` for details.
- `BOOK.A({id, title, sum, part, tags, nodes, edges, steps})` adds an animation.
- `BOOK.PB`, `BOOK.PH`, `BOOK.TP`, `BOOK.CK`, `BOOK.JD`, `BOOK.Q` add playbooks, phrases, templates, checklists, job-map lines and quiz questions.

Then run `python3 build.py` to rebuild `dist/`.

## Build a report

Open the [Report catalog](https://katakam.github.io/sap-c02/workday-integration-book/#reports) and search by result or starting object. Compare [one row per termination](https://katakam.github.io/sap-c02/workday-integration-book/#r-termination) with [the latest departure per worker](https://katakam.github.io/sap-c02/workday-integration-book/#r-worker-termination). Copy the plan for a test run. The catalog combines worked examples with instructions generated from documented and conditional field paths. File columns are labeled separately and require a verified destination.

To look beyond the examples, open **Field finder → Trace your own fields**. Paste approved metadata only, without headers or worker values. Use four tab-separated columns in this order — object, field, related object, type. Use `one`, `many` or `value`. Leave the third column blank for a value. The local search follows up to four steps, scans up to 10,000 links and shows up to 50 results. Clear the directory after use. It does not connect to Workday.

## Find a field

Open the [Field finder](https://katakam.github.io/sap-c02/workday-integration-book/#fields) and type “manager email” or “additional jobs”. Leave the starting object open to compare routes. For a list, choose whether to keep, filter, select, count or total the results. Conditional routes need verification in your own environment.

## Map business objects

Open the [Object map](https://katakam.github.io/sap-c02/workday-integration-book/#objects) when you know which business object each row starts from. Compare worked examples such as [additional jobs from a staffing event](https://katakam.github.io/sap-c02/workday-integration-book/#o-staffing-jobs), [additional jobs from a case](https://katakam.github.io/sap-c02/workday-integration-book/#o-case-jobs), [Worker History](https://katakam.github.io/sap-c02/workday-integration-book/#o-history-jobs) and [Payment History](https://katakam.github.io/sap-c02/workday-integration-book/#o-payment-history).

Links are directed (`from` → `via` → `to`) and marked `one`, `many` or `unknown` with their conditional status and source. Reverse links are never invented, screen or view labels are not assumed to be report objects, and each route includes cardinality and row-count checks to confirm in your own tenant before building.

## Learning paths

[Start with IT](https://katakam.github.io/sap-c02/workday-integration-book/#g-it) or choose [Workday foundations](https://katakam.github.io/sap-c02/workday-integration-book/#g-foundations), [reports and calculated fields](https://katakam.github.io/sap-c02/workday-integration-book/#g-reports), [integration delivery](https://katakam.github.io/sap-c02/workday-integration-book/#g-delivery) or [troubleshooting](https://katakam.github.io/sap-c02/workday-integration-book/#g-fixes). Each lesson has a shareable address. The Glossary includes the original Library.

## Check a release

Run `python3 build.py`, then `uv run --no-project --with playwright python verify.py` and `uv run --no-project --with playwright python verify_objects.py` with Chromium installed. Both verifiers check the source site and downloaded book without network access. The original Markdown reference links in the downloaded book require a connection.

The four offline diagrams are generated from the flow definitions in `render_diagrams.py`. To change them, download [Mermaid 11.12.2](https://cdn.jsdelivr.net/npm/mermaid@11.12.2/dist/mermaid.min.js) outside this repository. Run `uv run --no-project --with playwright python render_diagrams.py /path/to/mermaid.min.js` before rebuilding. The script verifies the renderer checksum.
