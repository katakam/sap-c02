"""Release acceptance tests for the Object map (#objects) and its engine.

Run after build.py with:
    uv run --no-project --with playwright python verify_objects.py

Uses system Chromium, file:// URLs only, and blocks network requests.
It checks index.html (online source) and dist/workday-integration-book.html
(offline single file) at 1280px and 360px.
"""
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
QUESTION = "to get additional jobs of a worker from bo stafffing evnet"
CASE_QUESTION = "additional jobs from case"
TERMINATION = "how to get termination data for a wokers from staffing event"
NAMED = ["o-staffing-jobs", "o-case-jobs", "o-history-jobs",
         "o-payment-history", "o-worker-payment-history"]
JOB_CASES = {"o-staffing-jobs": "Staffing Event", "o-case-jobs": "Case",
             "o-history-jobs": "Worker History"}

# Shared page helpers: hash navigation, overflow and visible object references.
HELPERS = r"""
window.__ov = {
  frames: () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))),
  async go(id) {
    if (location.hash !== '#' + id) {
      await new Promise(r => { addEventListener('hashchange', r, {once: true}); location.hash = id })
    }
    await this.frames()
    return document.querySelector('main .view:not([hidden])')
  },
  overflow() {
    if (document.documentElement.scrollWidth <= innerWidth + 1) return ''
    const bad = Array.from(document.querySelectorAll('body *')).filter(el => {
      if (el.getBoundingClientRect().right <= innerWidth) return false
      for (let p = el.parentElement; p && p !== document.body; p = p.parentElement)
        if (getComputedStyle(p).overflowX !== 'visible') return false
      return true
    })
    return 'Overflow at ' + innerWidth + 'px to ' + document.documentElement.scrollWidth + 'px: ' +
      bad.slice(0, 5).map(e => e.tagName + '#' + e.id + '.' + e.className).join(', ')
  },
  dupes() {
    const seen = new Set(), out = []
    for (const e of document.querySelectorAll('[id]')) { if (seen.has(e.id)) out.push(e.id); seen.add(e.id) }
    return out
  },
  visible: el => !!el && el.getClientRects().length > 0 &&
    (el.checkVisibility ? el.checkVisibility({visibilityProperty: true}) : true),
  refs(scope) {
    const root = typeof scope === 'string' ? document.querySelector(scope) : scope
    if (!root || !this.visible(root)) return []
    const out = []
    for (const el of root.querySelectorAll('[href^="#o-"], [id^="o-"]')) {
      if (!this.visible(el)) continue
      const ref = el.hasAttribute('href') ? el.getAttribute('href').slice(1) : el.id
      if (!out.includes(ref)) out.push(ref)
    }
    return out
  }
}
"""

# Data contract and engine behaviour. Returns a list of error strings.
ENGINE = r"""async ([QUESTION, CASE_QUESTION, TERMINATION, NAMED, JOB_CASES]) => {
  const B = window.BOOK, E = []
  const str = v => typeof v === 'string' && v.trim().length > 0
  for (const fn of ['findObjectCases', 'findObjectPaths', 'objectIntent', 'showObjects'])
    if (typeof B[fn] !== 'function') E.push('Missing BOOK.' + fn)
  if (!Array.isArray(B.objectEdges) || !B.objectEdges.length) E.push('No BOOK.objectEdges')
  if (!Array.isArray(B.objectCases) || !B.objectCases.length) E.push('No BOOK.objectCases')
  if (!Array.isArray(B.objectOrigins)) E.push('No BOOK.objectOrigins')
  if (E.length) return E
  const edges = B.objectEdges, cases = B.objectCases, origins = B.objectOrigins
  const byId = Object.fromEntries(cases.map(c => [c.id, c]))

  // Edges: canonical names, honest cardinality, evidence present.
  edges.forEach((e, i) => {
    const tag = 'Edge ' + i + ' ' + e.from + ' -> ' + e.to
    if (!str(e.from) || !str(e.to) || !str(e.via)) E.push(tag + ': missing from/via/to')
    if (!['one', 'many', 'unknown'].includes(e.kind)) E.push(tag + ': bad kind ' + e.kind)
    if (typeof e.conditional !== 'boolean') E.push(tag + ': conditional not boolean')
    if (e.kind === 'unknown' && e.conditional !== true) E.push(tag + ': unknown link marked definite')
    if (!str(e.check)) E.push(tag + ': empty check')
    if (!str(e.source)) E.push(tag + ': empty source')
    if (e.from === e.to && e.via.trim().toLowerCase() === e.from.trim().toLowerCase()) E.push(tag + ': trivial self loop')
  })
  const sig = edges.map(e => e.from + '|' + e.via + '|' + e.to)
  sig.forEach((s, i) => { if (sig.indexOf(s) !== i) E.push('Duplicate edge ' + s) })

  // Cases: hand-crafted walkthroughs with complete evidence.
  const ids = new Set()
  for (const c of cases) {
    const tag = 'Case ' + c.id
    if (!/^o-[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id || '')) E.push(tag + ': bad id')
    if (ids.has(c.id)) E.push(tag + ': duplicate id'); ids.add(c.id)
    for (const k of ['title', 'from', 'goal', 'check', 'source', 'link'])
      if (!str(c[k])) E.push(tag + ': empty ' + k)
    if (typeof c.aliases !== 'string') E.push(tag + ': aliases not a string')
    if (typeof c.conditional !== 'boolean') E.push(tag + ': conditional not boolean')
    if (!Array.isArray(c.path) || c.path.length < 2 || c.path[0] !== c.from || !c.path.every(str))
      E.push(tag + ': path must start with from and have 2+ steps')
    if (!Array.isArray(c.steps) || !c.steps.length || !c.steps.every(str)) E.push(tag + ': empty steps')
    if (!/^#[a-z]/.test(c.link || '') || c.link.startsWith('#o-')) E.push(tag + ': link must be an existing route ' + c.link)
    if (!origins.includes(c.from)) E.push(tag + ': from missing in objectOrigins')
    // Every case must be findable by its own title and starting object.
    const own = B.findObjectCases(c.title, c.from)
    if (!own.length || own[0].id !== c.id) E.push(tag + ': not top for own title, got ' + (own[0] && own[0].id))
  }
  for (const id of NAMED) if (!byId[id]) E.push('Missing required case ' + id)
  for (const [id, from] of Object.entries(JOB_CASES))
    if (byId[id] && byId[id].from !== from) E.push(id + ' should start from ' + from + ', not ' + byId[id].from)
  const wph = byId['o-worker-payment-history'], ph = byId['o-payment-history']
  if (wph && wph.from !== 'Worker') E.push('o-worker-payment-history should start from Worker')
  if (ph && wph && ph.from === wph.from) E.push('Payment history cases share a starting object')

  // Origins: union of edge endpoints, case starts and field starts, no duplicates.
  const want = new Set([...edges.flatMap(e => [e.from, e.to]), ...cases.map(c => c.from),
                        ...B.fieldPaths.map(f => f.from)])
  for (const o of want) if (!origins.includes(o)) E.push('objectOrigins missing ' + o)
  if (new Set(origins).size !== origins.length) E.push('objectOrigins has duplicates')
  if (!origins.every(str)) E.push('objectOrigins has an empty name')
  for (const o of ['Worker', 'Staffing Event', 'Case', 'Worker History', 'Payment History'])
    if (!origins.includes(o)) E.push('objectOrigins missing ' + o)

  // Exact misspelled question and case question rank their object cases first.
  const top = B.findObjectCases(QUESTION)
  if (!top.length || top[0].id !== 'o-staffing-jobs') E.push('Exact question top is ' + (top[0] && top[0].id))
  if (!top.every(c => byId[c.id] === c || (c && byId[c.id]))) E.push('findObjectCases returned a non-case')
  const intent = B.objectIntent(QUESTION)
  if (!intent || intent.id !== 'o-staffing-jobs') E.push('objectIntent(question) is ' + (intent && intent.id))
  const ctop = B.findObjectCases(CASE_QUESTION)
  if (!ctop.length || ctop[0].id !== 'o-case-jobs') E.push('Case question top is ' + (ctop[0] && ctop[0].id))
  const cintent = B.objectIntent(CASE_QUESTION)
  if (!cintent || cintent.id !== 'o-case-jobs') E.push('objectIntent(case question) is ' + (cintent && cintent.id))

  // No nonsense matches.
  for (const q of ['qzx-nonexistent-attribute', 'zzqq wobble', ''])
    if (B.findObjectCases(q).length) E.push('Nonsense query matched: "' + q + '"')
  if (B.objectIntent('qzx-nonexistent-attribute')) E.push('objectIntent matched nonsense')

  // Ambiguity: "additional jobs" alone lists several starts but asserts no single answer.
  const amb = B.findObjectCases('additional jobs').map(c => c.id)
  for (const id of Object.keys(JOB_CASES)) if (!amb.includes(id)) E.push('additional jobs misses ' + id)
  if (B.objectIntent('additional jobs')) E.push('objectIntent picked one answer for ambiguous "additional jobs"')

  // Selected origin is respected and distinguishes similar cases.
  for (const [id, from] of Object.entries(JOB_CASES)) {
    const r = B.findObjectCases('additional jobs', from)
    if (!r.length || r[0].id !== id) E.push('additional jobs from ' + from + ' top is ' + (r[0] && r[0].id))
    if (r.some(c => c.from !== from)) E.push('findObjectCases ignored origin ' + from)
  }
  const pw = B.findObjectCases('payment history', 'Worker')
  if (!pw.length || pw[0].id !== 'o-worker-payment-history') E.push('payment history from Worker top is ' + (pw[0] && pw[0].id))
  if (ph) {
    const pp = B.findObjectCases('payment history', ph.from)
    if (!pp.length || pp[0].id !== 'o-payment-history') E.push('payment history from ' + ph.from + ' top is ' + (pp[0] && pp[0].id))
  }
  for (const id of ['o-case-jobs', 'o-history-jobs'])
    if (B.findObjectCases(QUESTION, byId[id] && byId[id].from).some(c => c.id === 'o-staffing-jobs'))
      E.push('Staffing case leaked into origin of ' + id)

  // Unclear questions do not get a specific object answer.
  for (const q of ['salary', 'how do I get salary', 'worker ending date', 'end date of a worker', 'data'])
    if (B.objectIntent(q)) E.push('objectIntent asserted an answer for unclear "' + q + '": ' + B.objectIntent(q).id)
  // Termination keeps the existing report first.
  const ti = B.objectIntent(TERMINATION)
  if (ti && ti.link !== '#r-termination') E.push('objectIntent hijacked termination question: ' + ti.id)
  const ts = B.search(TERMINATION)
  if (!ts.length || ts[0].id !== 'r-termination') E.push('Global termination top is ' + (ts[0] && ts[0].id))
  const gs = B.search(QUESTION)
  if (!gs.length || gs[0].id !== 'o-staffing-jobs') E.push('Global search top for question is ' + (gs[0] && gs[0].id))
  const cgs = B.search(CASE_QUESTION)
  if (!cgs.length || cgs[0].id !== 'o-case-jobs') E.push('Global search top for case question is ' + (cgs[0] && cgs[0].id))

  // Paths: directed chains that end at the original field entry, respecting origin.
  const fieldIds = new Set(B.fieldPaths.map(f => f.id))
  const checkPaths = (from, q, label) => {
    const t0 = performance.now(), res = B.findObjectPaths(from, q)
    if (performance.now() - t0 > 1500) E.push(label + ': path search too slow')
    if (!Array.isArray(res)) { E.push(label + ': not an array'); return [] }
    for (const p of res) {
      if (!p || !Array.isArray(p.edges) || !p.field || typeof p.conditional !== 'boolean') { E.push(label + ': bad path shape'); continue }
      if (!B.fieldPaths.includes(p.field) || !fieldIds.has(p.field.id)) E.push(label + ': field is not an original BOOK.fieldPaths entry')
      let at = from
      const seen = new Set([from])
      for (const e of p.edges) {
        if (!edges.includes(e)) E.push(label + ': path uses an unknown edge')
        if (e.from !== at) E.push(label + ': undirected or broken chain at ' + e.from)
        at = e.to
        if (seen.has(at)) E.push(label + ': path revisits ' + at)
        seen.add(at)
      }
      if (at !== p.field.from) E.push(label + ': path ends at ' + at + ' but field starts at ' + p.field.from)
      if (p.edges.length > 8) E.push(label + ': path longer than 8 hops')
      const cond = p.edges.some(e => e.conditional || e.kind === 'unknown') || !!p.field.conditional
      if (cond && !p.conditional) E.push(label + ': conditional path marked definite ' + p.field.id)
    }
    return res
  }
  const jobFields = ['f-additional-jobs', 'f-case-additional-jobs']
  for (const from of ['Staffing Event', 'Case']) {
    const res = checkPaths(from, 'additional jobs', 'Paths from ' + from)
    if (!res.some(p => jobFields.includes(p.field.id))) E.push('No additional jobs path from ' + from)
  }
  const zero = checkPaths('Worker', 'additional jobs', 'Paths from Worker')
  if (!zero.some(p => p.edges.length === 0 && p.field.id === 'f-additional-jobs')) E.push('Missing zero-edge Worker path')
  const caseZero = checkPaths('Case', 'additional jobs', 'Paths from Case')
  if (!caseZero.some(p => p.edges.length === 0 && p.field.id === 'f-case-additional-jobs')) E.push('Missing zero-edge Case path')
  if (checkPaths('Case', 'qzx-nonexistent-attribute', 'Nonsense paths').length) E.push('Nonsense field produced a path')
  for (const o of origins) checkPaths(o, 'additional jobs', 'Paths from ' + o)

  // Cycle bound: temporary cyclic edges must not hang or recurse forever.
  const saved = B.objectEdges
  try {
    B.objectEdges = saved.concat([
      {from: 'Zz Loop A', via: 'Loop', to: 'Zz Loop B', kind: 'one', conditional: true, check: 'test', source: 'test'},
      {from: 'Zz Loop B', via: 'Loop', to: 'Zz Loop A', kind: 'one', conditional: true, check: 'test', source: 'test'},
      {from: 'Zz Loop B', via: 'Loop', to: 'Worker', kind: 'one', conditional: true, check: 'test', source: 'test'},
      {from: 'Worker', via: 'Loop', to: 'Zz Loop A', kind: 'one', conditional: true, check: 'test', source: 'test'}])
    const t0 = performance.now(), r = B.findObjectPaths('Zz Loop A', 'additional jobs')
    if (performance.now() - t0 > 1500) E.push('Cycle search too slow')
    if (!Array.isArray(r)) E.push('Cycle search did not return an array')
    else for (const p of r) {
      const names = [p.edges[0] && p.edges[0].from, ...p.edges.map(e => e.to)]
      if (new Set(names).size !== names.length) E.push('Cycle path revisits an object')
    }
  } catch (err) { E.push('Cycle search threw ' + err) }
  finally { B.objectEdges = saved }
  return E
}"""

# DOM: every case route, its article, links and evidence.
DOM = r"""async (NAMED) => {
  const B = window.BOOK, O = window.__ov, E = []
  const tabs = Array.from(document.querySelectorAll('#tabs a'), a => a.hash.slice(1))
  if (!tabs.includes('objects')) E.push('No #objects tab')
  let view = await O.go('objects')
  if (!view || view.id !== 'v-objects' || !view.textContent.trim()) E.push('#objects did not open v-objects')
  for (const s of ['#objectQuery', '#objectFrom', '#objectResults'])
    if (!O.visible(document.querySelector(s))) E.push('Missing or hidden ' + s)
  const opts = Array.from(document.querySelectorAll('#objectFrom option'), o => o.value || o.textContent)
  for (const o of B.objectOrigins) if (!opts.includes(o)) E.push('#objectFrom missing ' + o)
  const allHeading = document.getElementById('omAllH')
  if (!allHeading || allHeading.textContent.trim() !== 'All examples') E.push('Expected #omAllH to be "All examples", got ' + (allHeading && allHeading.textContent))
  if (view.textContent.includes('All known examples')) E.push('#v-objects still shows "All known examples"')
  const ov = O.overflow(); if (ov) E.push('objects: ' + ov)
  const d = O.dupes(); if (d.length) E.push('objects duplicate ids ' + d.slice(0, 5))
  for (const c of B.objectCases) {
    view = await O.go(c.id)
    const art = document.getElementById(c.id)
    if (!view || view.id !== 'v-objects') { E.push(c.id + ': wrong view ' + (view && view.id)); continue }
    if (!art || art.tagName !== 'ARTICLE' || !view.contains(art) || !O.visible(art)) { E.push(c.id + ': article not shown'); continue }
    const text = art.textContent
    if (!text.includes(c.title)) E.push(c.id + ': title missing in article')
    if (!text.includes(c.source)) E.push(c.id + ': source missing in article')
    if (!text.includes(c.check)) E.push(c.id + ': check missing in article')
    if (!art.querySelector('a[href="' + c.link + '"]')) E.push(c.id + ': link ' + c.link + ' not rendered')
    if (c.conditional && !/conditional|depend|check|confirm|may/i.test(text)) E.push(c.id + ': conditional not explained')
    const ov = O.overflow(); if (ov) E.push(c.id + ': ' + ov)
    const d = O.dupes(); if (d.length) E.push(c.id + ': duplicate ids ' + d.slice(0, 5))
    // Every in-page link in the article resolves.
    for (const a of art.querySelectorAll('a[href^="#"]')) {
      const h = a.getAttribute('href').slice(1)
      if (!h) continue
      const v = await O.go(h)
      if (!v || !v.textContent.trim()) E.push(c.id + ': empty destination #' + h)
      else if (B.guides.some(g => g.id === h)) {
        if (v.id !== 'v-guides' || v.querySelector('.track-picker select')?.value !== h)
          E.push(c.id + ': broken guide link #' + h)
      } else if (!tabs.includes(h) && !document.getElementById(h)) E.push(c.id + ': broken link #' + h)
      await O.go(c.id)
    }
  }
  return E
}"""


def refs(page, scope):
    return page.evaluate("s => window.__ov.refs(s)", scope)


def wait_refs(page, scope, predicate, timeout=3000):
    """Poll visible #o- references until predicate holds; return the last list."""
    got = []
    for _ in range(timeout // 100):
        got = refs(page, scope)
        if predicate(got):
            return got
        page.wait_for_timeout(100)
    return got


def check_object_ui(page, errors):
    page.locator('#tabs a[href="#objects"]').click()
    query, origin = page.locator("#objectQuery"), page.locator("#objectFrom")
    query.wait_for(timeout=3000)
    results = "#objectResults"
    # Exact question and case question with no origin.
    origin.select_option(index=0)
    query.fill(QUESTION)
    got = wait_refs(page, results, lambda r: r[:1] == ["o-staffing-jobs"])
    if got[:1] != ["o-staffing-jobs"]:
        errors.append(f"#objectQuery question first result {got[:3]}")
    query.fill(CASE_QUESTION)
    got = wait_refs(page, results, lambda r: r[:1] == ["o-case-jobs"])
    if got[:1] != ["o-case-jobs"]:
        errors.append(f"#objectQuery case question first result {got[:3]}")
    # Origins narrow results and replace stale ones.
    for case_id, start in JOB_CASES.items():
        origin.select_option(label=start)
        query.fill("additional jobs")
        others = set(JOB_CASES) - {case_id}
        got = wait_refs(page, results, lambda r: case_id in r and not others & set(r))
        if case_id not in got or others & set(got):
            errors.append(f"#objectFrom {start}: shows {got}")
    origin.select_option(label="Worker")
    query.fill("payment history")
    got = wait_refs(page, results, lambda r: r[:1] == ["o-worker-payment-history"])
    if got[:1] != ["o-worker-payment-history"] or "o-payment-history" in got:
        errors.append(f"#objectFrom Worker payment history: {got}")
    # Nonsense clears every visible case.
    query.fill("qzx-nonexistent-attribute")
    got = wait_refs(page, results, lambda r: not r)
    if got:
        errors.append(f"Nonsense #objectQuery still shows {got}")
    origin.select_option(index=0)
    query.fill("")


def check_quick_and_global(page, path, errors):
    # Quick answer box on Start and global search for both staffing and case queries.
    for qtext, case_id in [(QUESTION, "o-staffing-jobs"), (CASE_QUESTION, "o-case-jobs")]:
        page.goto(path.as_uri() + "#start")
        page.locator("#quickQuery").fill(qtext)
        page.locator("#quickQuery").press("Enter")
        nxt = page.locator("#quickNext")
        try:
            nxt.wait_for(timeout=3000)
            if nxt.get_attribute("href") != "#" + case_id:
                errors.append(f"#quickNext for {qtext!r} points to {nxt.get_attribute('href')}")
            else:
                nxt.click()
                page.locator(f"#v-objects article#{case_id}").wait_for(timeout=3000)
        except Exception as exc:  # noqa: BLE001 - report, keep testing
            errors.append(f"Quick flow for {case_id} failed: {exc}")
        page.fill("#q", qtext)
        first = page.locator("#sr a.r, #sr a.qa").first
        try:
            first.wait_for(timeout=3000)
            if first.get_attribute("href") != "#" + case_id:
                errors.append(f"#q for {qtext!r} first result {first.get_attribute('href')}")
            else:
                first.click()
                page.locator(f"#v-objects article#{case_id}").wait_for(timeout=3000)
        except Exception as exc:  # noqa: BLE001
            errors.append(f"Global search flow for {case_id} failed: {exc}")
    page.fill("#q", TERMINATION)
    first = page.locator("#sr a.r, #sr a.qa").first
    first.wait_for(timeout=3000)
    if first.get_attribute("href") != "#r-termination":
        errors.append(f"Termination #q first result {first.get_attribute('href')}")
    page.keyboard.press("Escape")


def check_field_finder(page, errors):
    page.locator('#tabs a[href="#fields"]').click()
    query, origin = page.locator("#fieldQuery"), page.locator("#fieldFrom")
    query.wait_for(timeout=3000)
    labels = origin.evaluate("s=>Array.from(s.options,o=>o.textContent)")
    for start, case_id, other in [("Case", "o-case-jobs", "o-staffing-jobs"),
                                  ("Staffing Event", "o-staffing-jobs", "o-case-jobs"),
                                  ("Case", "o-case-jobs", "o-staffing-jobs")]:
        if start not in labels:
            errors.append(f"#fieldFrom has no {start}")
            continue
        origin.select_option(label=start)
        query.fill("additional jobs")
        got = wait_refs(page, "#v-fields", lambda r: case_id in r and other not in r)
        if case_id not in got or other in got:
            errors.append(f"#fieldFrom {start} additional jobs: visible object links {got}")
    origin.select_option(index=0)
    for qtext, case_id, other in [(QUESTION, "o-staffing-jobs", "o-case-jobs"),
                                  (CASE_QUESTION, "o-case-jobs", "o-staffing-jobs")]:
        query.fill(qtext)
        got = wait_refs(page, "#v-fields", lambda r: case_id in r and other not in r)
        if case_id not in got or other in got:
            errors.append(f"#fieldQuery {qtext!r}: visible object links {got}")
    page.locator("#fieldReset").click()


def check_report_catalog(page, errors):
    page.locator('#tabs a[href="#reports"]').click()
    query, origin = page.locator("#reportQuery"), page.locator("#reportFrom")
    query.wait_for(timeout=3000)
    labels = origin.evaluate("s=>Array.from(s.options,o=>o.textContent)")
    for start, case_id, other in [("Case", "o-case-jobs", "o-staffing-jobs"),
                                  ("Staffing Event", "o-staffing-jobs", "o-case-jobs")]:
        if start not in labels:
            errors.append(f"#reportFrom has no {start}")
            continue
        origin.select_option(label=start)
        query.fill("additional jobs")
        got = wait_refs(page, "#reportObjects", lambda r: case_id in r and other not in r)
        if case_id not in got or other in got:
            errors.append(f"#reportFrom {start} additional jobs: visible object links {got}")
    origin.select_option(index=0)
    for qtext, case_id, other in [(QUESTION, "o-staffing-jobs", "o-case-jobs"),
                                  (CASE_QUESTION, "o-case-jobs", "o-staffing-jobs")]:
        query.fill(qtext)
        got = wait_refs(page, "#reportObjects", lambda r: case_id in r and other not in r)
        if case_id not in got or other in got:
            errors.append(f"#reportQuery {qtext!r}: visible object links {got}")
    page.locator("#reportReset").click()


def check(browser, path, width):
    page = browser.new_page(viewport={"width": width, "height": 850},
                            color_scheme="dark" if width < 600 else "light")
    errors = []
    page.on("pageerror", lambda exc: errors.append(f"pageerror {exc}"))
    page.on("console", lambda m: m.type == "error" and "Failed to load resource" not in m.text
            and "net::ERR" not in m.text and errors.append(f"console {m.text}"))
    page.route("https://**", lambda route: route.abort())
    page.add_init_script(HELPERS)
    page.goto(path.as_uri())
    errors += page.evaluate(ENGINE, [QUESTION, CASE_QUESTION, TERMINATION, NAMED, JOB_CASES])
    errors += page.evaluate(DOM, NAMED)
    # Fresh-load deep links for the named cases.
    for case_id in NAMED:
        page.goto(path.as_uri() + "#" + case_id)
        try:
            art = page.locator(f"#v-objects article#{case_id}")
            art.wait_for(timeout=3000)
            if not page.locator("#v-objects").is_visible():
                errors.append(f"Deep link {case_id}: objects view hidden")
            ov = page.evaluate("window.__ov.overflow()")
            if ov:
                errors.append(f"Deep link {case_id}: {ov}")
        except Exception as exc:  # noqa: BLE001
            errors.append(f"Deep link {case_id} failed: {exc}")
    page.goto(path.as_uri())
    for step in (check_object_ui, check_field_finder, check_report_catalog):
        try:
            step(page, errors)
        except Exception as exc:  # noqa: BLE001
            errors.append(f"{step.__name__} failed: {exc}")
    check_quick_and_global(page, path, errors)
    dupes = page.evaluate("window.__ov.dupes()")
    if dupes:
        errors.append(f"Duplicate ids {dupes[:5]}")
    page.close()
    print(path.name, width, "object errors:", len(errors))
    return [f"{path.name} {width}px: {e}" for e in errors]


if __name__ == "__main__":
    failures = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        for path in [ROOT / "index.html", ROOT / "dist/workday-integration-book.html"]:
            for width in [1280, 360]:
                failures.extend(check(browser, path, width))
        browser.close()
    if failures:
        raise SystemExit("\n".join(sorted(set(failures))))
    print("Object map acceptance tests passed")
