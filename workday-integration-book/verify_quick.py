"""Browser tests for the quick-answer home. Run after build.py with
'uv run --no-project --with playwright python verify_quick.py'. Uses system Chromium, no network.
"""
from pathlib import Path
import shutil

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
COUNT = 28
# Real beginner questions (typed as asked) and the lesson each must open.
TYPED = {
    "Why did our employees who left last month leave?": "#r-termination",
    "Is there anything missing from this report?": "#g-fixes-1",
    "Can I have your manager’s email address?": "#r-manager-email",
    "Where is that expected file I was supposed to receive?": "#g-fixes-3",
    "who left last month": "#r-termination",
    "my report is blank": "#g-fixes-1",
}
# Vague or unrelated questions must never get a confident answer card.
VAGUE = ["why is there a delay", "Why is there a delay?", "what is the weather today?",
         "is something wrong?", "can you help me?", "qzx plorf"]

RECORDS = r"""() => {
  const B = window.BOOK, errors = []
  const raw = B.quickAnswers || [], items = B.quick.items()
  const ids = new Set(raw.map(x => x.id))
  if (raw.length !== %d || ids.size !== raw.length || items.length !== raw.length)
    errors.push('Expected %d unique quick answers, got '+raw.length+'/'+ids.size+'/'+items.length)
  const docs = new Set([...B.docs.map(d => d.id), ...B.guides.map(g => g.id)]), tabs = Array.from(document.querySelectorAll('#tabs a'), a => a.hash.slice(1))
  for (const x of items) {
    const t = x.link.slice(1)
    if (!x.link || !(docs.has(t) || tabs.includes(t))) errors.push('Answer link not a BOOK record '+x.id+' '+x.link)
    if (!x.answer || !x.action || !x.group || !x.steps.length) errors.push('Incomplete '+x.id)
    if (B.docs.some(d => d.id === x.id)) errors.push('Quick answer leaked into BOOK.docs '+x.id)
  }
  return {errors, items: items.map(x => ({id:x.id, link:x.link, question:x.question, group:x.group}))}
}""" % (COUNT, COUNT)


def overflow(page, where, errors):
    w = page.evaluate("[document.documentElement.scrollWidth, innerWidth]")
    if w[0] > w[1] + 1:
        errors.append(f"Overflow {where} {w}")


def settle(page):
    """Wait for pending hashchange rendering, not just the new hash."""
    page.evaluate("new Promise(r => setTimeout(() => requestAnimationFrame(() => r()), 0))")


def go(page, hash_):
    page.evaluate("h => { if (location.hash !== h) location.hash = h }", hash_)
    page.wait_for_function("h => location.hash === h", arg=hash_)
    settle(page)


START = ("location.hash === '#start' && !document.getElementById('quickCard')"
         " && document.querySelector('#quickList .qitem')")


def check(browser, path, width):
    page = browser.new_page(viewport={"width": width, "height": 850})
    errors, label = [], f"{path.name}@{width}"
    page.on("pageerror", lambda exc: errors.append(f"{label} JS {exc}"))
    page.route("https://**", lambda route: route.abort())
    page.goto(path.as_uri() + "#start")
    page.locator("#quickQuery").wait_for()
    data = page.evaluate(RECORDS)
    errors.extend(f"{label} {e}" for e in data["errors"])
    items = data["items"]

    # Every answer link resolves to a rendered destination.
    for link in sorted({x["link"] for x in items}):
        go(page, link)
        try:
            page.wait_for_function(
                "id => { const v = document.querySelector('main .view:not([hidden])');"
                " if (BOOK.guides.some(g => g.id === id)) return v && v.id === 'v-guides'"
                " && v.querySelector('.track-picker select')?.value === id;"
                " const el = document.getElementById(id) || document.getElementById('v-'+id);"
                " return v && el && (v.contains(el) || v === el) && el.getClientRects().length }",
                arg=link[1:], timeout=3000)
        except Exception:
            errors.append(f"{label} dead link {link}")

    # Direct #q- links render the card with the right next step.
    for x in items:
        go(page, "#" + x["id"])
        card = page.locator(f'#quickCard[data-qid="{x["id"]}"]')
        card.wait_for(timeout=3000)
        if page.locator("#quickTitle").inner_text() != x["question"] or \
                page.locator("#quickNext").get_attribute("href") != x["link"]:
            errors.append(f"{label} bad card {x['id']}")
        if page.evaluate("document.activeElement.id") != "quickTitle":
            errors.append(f"{label} focus not on title {x['id']}")
        overflow(page, x["id"], errors)
    page.locator("#quickNext").click()
    page.wait_for_function("h => location.hash === h", arg=items[-1]["link"])

    # Back and reset from a direct link.
    go(page, "#" + items[0]["id"])
    page.locator("#quickBack").click()
    try:
        page.wait_for_function(START + " && document.activeElement.classList.contains('qitem')", timeout=3000)
    except Exception:
        errors.append(f"{label} back did not return to the list")
    go(page, "#" + items[0]["id"])
    page.locator("#quickReset").click()
    try:
        page.wait_for_function(START + " && document.activeElement.id === 'quickQuery' && !quickQuery.value",
                               timeout=3000)
    except Exception:
        errors.append(f"{label} reset left state behind")

    # Intent filters list exactly their group, show all, then toggle off.
    for group in ["learn", "find", "fix", "build"]:
        want = sorted(x["id"] for x in items if x["group"] == group)
        btn = page.locator(f'.qi[data-intent="{group}"]')
        btn.click()
        if page.locator("#quickMore").count():
            page.locator("#quickMore").click()
        got = sorted(page.locator("#quickList .qitem").evaluate_all("e => e.map(b => b.dataset.qid)"))
        if got != want or btn.get_attribute("aria-pressed") != "true":
            errors.append(f"{label} intent {group} {got} != {want}")
        overflow(page, "intent " + group, errors)
        first = page.locator("#quickList .qitem").first
        qid = first.get_attribute("data-qid")
        first.click()
        page.wait_for_function("h => location.hash === h", arg="#" + qid)
        page.locator("#quickBack").click()
        page.wait_for_function("location.hash === '#start' && !document.getElementById('quickCard')")
        btn = page.locator(f'.qi[data-intent="{group}"]')
        if btn.get_attribute("aria-pressed") != "true":
            errors.append(f"{label} intent {group} lost after back")
        btn.click()
        if btn.get_attribute("aria-pressed") != "false":
            errors.append(f"{label} intent {group} did not toggle off")

    # Typed questions open the right answer and next step.
    for q, link in TYPED.items():
        go(page, "#start")
        page.fill("#quickQuery", q)
        page.press("#quickQuery", "Enter")
        try:
            page.wait_for_function("location.hash.startsWith('#q-') && document.getElementById('quickCard')"
                                   "?.dataset.qid === location.hash.slice(1)", timeout=3000)
            nxt = page.locator("#quickNext").get_attribute("href")
        except Exception:
            nxt = None
        if nxt != link:
            ranked = page.evaluate("q => BOOK.quick.match(q).slice(0,3).map(m => m.item.id+':'+m.score.toFixed(2)+(m.strong?'*':''))", q)
            errors.append(f"{label} typed {q!r} -> {nxt} want {link} {ranked}")
        overflow(page, "typed " + q, errors)
        if nxt:
            page.locator("#quickReset").click()
            page.wait_for_function(START + " && !quickQuery.value")
        else:
            page.locator("#quickQuery").press("Escape")

    # Vague questions get no confident card; they get suggestions or the fallback.
    for q in VAGUE:
        page.fill("#quickQuery", q)
        page.press("#quickQuery", "Enter")
        page.wait_for_timeout(250)
        settle(page)
        hash_ = page.evaluate("location.hash")
        if page.locator("#quickCard").count() or hash_ != "#start":
            errors.append(f"{label} vague {q!r} gave a confident answer {hash_}")
        if not (page.locator("#quickFallback:visible").count() or page.locator("#quickList .qitem:visible").count()):
            errors.append(f"{label} vague {q!r} shows nothing")
        overflow(page, "vague " + q, errors)
        page.locator("#quickQuery").press("Escape")
    page.fill("#quickQuery", "qzx plorf")
    page.press("#quickQuery", "Enter")
    if not page.locator("#quickFallback:visible").count():
        errors.append(f"{label} unknown fallback missing")
    page.locator("#quickQuery").press("Escape")
    if page.input_value("#quickQuery") or page.locator("#quickFallback:visible").count():
        errors.append(f"{label} Escape did not reset")
    go(page, "#q-does-not-exist")
    page.wait_for_function("document.getElementById('quickStatus').textContent.includes('not available')")
    page.close()
    print(label, len(items), "quick answers checked")
    return errors


if __name__ == "__main__":
    failures = []
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=shutil.which("chromium"))
        for path in [ROOT / "index.html", ROOT / "dist/workday-integration-book.html"]:
            for width in [1280, 360]:
                failures.extend(check(browser, path, width))
        browser.close()
    if failures:
        raise SystemExit("\n".join(failures))
    print("quick answers OK")
