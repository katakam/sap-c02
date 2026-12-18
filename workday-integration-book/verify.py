"""Run after build.py with 'uv run --no-project --with playwright python verify.py'.

Uses system Chromium. No HTTP server or network dependencies during the tests.
"""
from pathlib import Path
import shutil
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent

# Check all indexed destinations against the actual DOM. One visit per section
# suffices for collections such as the glossary that render all entries at once.
CHECK = r"""async () => {
  const B = window.BOOK
  const errors = [], seen = new Set(), links = new Set(Array.from(document.querySelectorAll('a[href]'),a=>a.href))
  const all = s => Array.from(document.querySelectorAll(s))
  const tabs = all('#tabs a').map(a => a.hash.slice(1))
  const lessons = B.guides.flatMap(g => g.lessons.map((lesson,i) =>
    ({...lesson, id:g.id+'-'+(i+1)})))
  const indexed = new Set(B.docs.map(d => d.id))
  const unique = (ids, kind) => {
    const used = new Set()
    for (const id of ids) {
      if (!id || used.has(id)) errors.push(kind+' duplicate or missing ID '+id)
      used.add(id)
    }
  }
  unique(B.docs.map(d=>d.id), 'index')
  unique(B.quiz.map(q=>q.id || q.q), 'quiz')
  unique(B.guides.map(g=>g.id), 'guides')
  unique(B.fieldPaths.map(f=>f.id), 'field paths')
  unique(B.reports.map(r=>r.id), 'reports')
  unique((B.objectCases||[]).map(c=>c.id), 'object cases')
  for (const item of [...B.entries,...B.anims,...B.playbooks,...B.templates,
                      ...B.checks,...B.phrases,...B.jd,...B.labs,...lessons,
                      ...B.fieldPaths,...B.reports,...(B.objectCases||[])]) {
    if (!indexed.has(item.id)) errors.push('Missing search result '+item.id)
  }
  for (const l of lessons) {
    if (!B.search(l.title).some(d=>d.id===l.id)) errors.push('Not searchable '+l.id)
  }
  const visit = async id => {
    if (location.hash !== '#'+id) {
      await new Promise(resolve => {
        window.addEventListener('hashchange',resolve,{once:true})
        location.hash=id
      })
    }
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const view = document.querySelector('main .view:not([hidden])')
    if (!view || !view.textContent.trim()) throw Error('Empty view '+id)
    if (tabs.includes(id) && view.id!=='v-'+id) errors.push('Wrong tab '+id)
    if (document.documentElement.scrollWidth>innerWidth+1) {
      const offenders = all('body *').filter(el=>{
        if (el.getBoundingClientRect().right<=innerWidth) return false
        for (let p=el.parentElement; p && p!==document.body; p=p.parentElement)
          if (getComputedStyle(p).overflowX!=='visible') return false
        return true
      })
      errors.push('Overflow '+id+' at '+innerWidth+'px to '+document.documentElement.scrollWidth+'px: ' + offenders.slice(0,6).map(el=>
        el.tagName+'.'+el.className+'#'+el.id+' '+el.textContent.trim().slice(0,28)).join(', '))
    }
    unique(all('[id]').map(e=>e.id),id)
    for (const e of view.querySelectorAll('[id]')) seen.add(e.id)
    for (const a of view.querySelectorAll('a[href]')) links.add(a.href)
    return view
  }
  let seeAlso=0
  for (const id of tabs) {
    const view = await visit(id)
    if (id==='library') {
      const terms=new Set(B.entries.map(x=>x.id))
      for (const a of view.querySelectorAll('.more a[href^="#t-"]')) {
        seeAlso++
        if (!terms.has(a.hash.slice(1))) errors.push('Missing term '+a.hash)
      }
    }
    if (id==='meetings') {
      for (const items of [B.templates,B.checks]) if (items.length) await visit(items[0].id)
    }
    if (['labs','animations','playbooks'].includes(id)) {
      for (const details of view.querySelectorAll('details')) details.open=true
      await new Promise(resolve=>setTimeout(resolve,100))
      await visit(id)
    }
  }
  if (!seeAlso) errors.push('No See also links rendered')
  for (const field of B.fieldPaths) {
    const view=await visit(field.id)
    const detail=document.getElementById(field.id)
    if (!view.contains(detail) || !detail.matches('details[open]') || !detail.offsetWidth)
      errors.push('Field route did not open '+field.id)
    if (field.path[0]!==field.from || field.path.length<2 ||
        typeof field.many!=='boolean' || !field.source || !field.check ||
        !B.search(field.title).some(d=>d.id===field.id))
      errors.push('Incomplete or unsearchable field '+field.id)
  }
  for (const g of B.guides) {
    const view=await visit(g.id)
    if (view.querySelector('h1')?.textContent!==g.title ||
        view.querySelector('.track-picker select')?.value!==g.id) errors.push('Wrong guide '+g.id)
    const sideLinks=Array.from(view.querySelectorAll('nav a'), a=>a.hash)
    if (sideLinks.join()!==g.lessons.map(l=>'#'+l.id).join()) errors.push('Bad sidebar '+g.id)
  }
  const diagrams = new Set()
  // Intercept clipboard writes so tests never replace the user's clipboard.
  let copied
  Object.defineProperty(navigator, 'clipboard', {value:{
    writeText: async text=>{copied=text}
  }})
  for (const report of B.reports) {
    const view=await visit(report.id)
    const article=view.querySelector('article#'+report.id)
    if (view.id!=='v-reports' || !article?.offsetWidth ||
        !article.textContent.includes(report.title))
      errors.push('Wrong report '+report.id)
    if (!B.search(report.title).some(d=>d.id===report.id))
      errors.push('Unsearchable report '+report.id)
    copied=null
    view.querySelector('#copyPlan')?.click()
    if (!copied?.includes(report.title) || !copied.includes(report.from))
      errors.push('Incomplete copied report plan '+report.id)
  }
  for (const oc of (B.objectCases||[])) {
    const view=await visit(oc.id)
    const article=view.querySelector('article#'+oc.id)
    if (view.id!=='v-objects' || !article?.offsetWidth ||
        !article.textContent.includes(oc.title))
      errors.push('Wrong object case '+oc.id)
    if (!B.search(oc.title).some(d=>d.id===oc.id))
      errors.push('Unsearchable object case '+oc.id)
  }
  for (const lesson of lessons) {
    const view=await visit(lesson.id)
    if (view.querySelector('article')?.id!==lesson.id ||
        view.querySelector('article h2')?.textContent!==lesson.title ||
        view.querySelector('[aria-current="step"]')?.hash!=='#'+lesson.id)
      errors.push('Wrong lesson '+lesson.id)
    const step=view.querySelector('[aria-current="step"]')?.getBoundingClientRect()
    if (step && (step.left<0 || step.right>innerWidth+1))
      errors.push('Current step outside viewport '+lesson.id)
    if (lesson.input) {
      copied=null
      view.querySelector('.sample-input + .copy-example')?.click()
      if (copied!==lesson.input) errors.push('Missing copyable input '+lesson.id)
    }
    if (lesson.code) {
      copied=null
      view.querySelector('.recipe + .copy-example')?.click()
      if (copied!==lesson.code || view.querySelector('.recipe code')?.textContent!==lesson.code)
        errors.push('Missing copyable code '+lesson.id)
    }
    if (lesson.diagram) {
      const svg=view.querySelector('.guide-diagram svg')
      if (!svg || !svg.getBoundingClientRect().width || !svg.getBBox().height)
        errors.push('Missing diagram '+lesson.diagram)
      else diagrams.add(lesson.diagram)
    }
  }
  for (const [selector,items] of [['#anChips',B.anims],['#pbChips',B.playbooks]]) {
    document.querySelector(selector+' button:nth-child(2)').click()
    const outside=items.find(item=>!document.getElementById(item.id))
    if (!outside) continue
    await visit(outside.id)
    if (!document.getElementById(outside.id)?.open) errors.push('Filtered out '+outside.id)
  }
  for (const name of ['sftp','pgp','fields','data'])
    if (!diagrams.has(name)) errors.push('Unchecked diagram '+name)
  for (const id of indexed) if (!seen.has(id)) errors.push('Missing destination '+id)
  const allowed = new Set([...seen,...tabs,...B.guides.map(g=>g.id),'main'])
  for (const link of links) {
    const u=new URL(link)
    if (u.pathname===location.pathname && u.hash && !allowed.has(u.hash.slice(1)))
      errors.push('Broken link '+u.hash)
  }
  await visit('start')
  return {errors, links:[...links], docs:indexed.size, lessons:lessons.length,
          diagrams:diagrams.size, fields:B.fieldPaths.length, reports:B.reports.length,
          objects:(B.objectCases||[]).length, seeAlso}
}"""


def check_reports(page):
    """Filter by starting object, then open the other route via global search."""
    page.locator('#tabs a[href="#reports"]').click()
    query = page.locator("#reportQuery")
    query.wait_for(timeout=3000)
    origin = page.locator("#reportFrom")
    initial = origin.input_value()
    links = page.locator("#reportList a:visible")
    report_ids = page.evaluate("BOOK.reports.map(r=>'#'+r.id)")
    assert sorted(links.evaluate_all("els=>els.map(e=>e.hash)")) == sorted(report_ids)
    origin.select_option(label="Worker")
    query.fill("termination")
    shown = links.evaluate_all("els=>els.map(e=>e.hash)")
    assert "#r-worker-termination" in shown and "#r-termination" not in shown
    query.fill("qzx-nonexistent-attribute")
    page.locator("#reportEmpty").wait_for(timeout=3000)
    assert links.count() == 0
    page.locator("#reportReset").click()
    assert not query.input_value() and origin.input_value() == initial
    assert links.count() == len(report_ids)
    origin.select_option(label="Worker")
    query.fill("qzx-nonexistent-attribute")
    page.fill("#q", "how to get termination data for a wokers from staffing event")
    first = page.locator("#sr a.r").first
    first.wait_for(timeout=3000)
    assert first.get_attribute("href") == "#r-termination", first.inner_text()
    first.click()
    for current, other in [("r-termination", "r-worker-termination"),
                           ("r-worker-termination", "r-termination")]:
        article = page.locator("article#" + current)
        article.wait_for(timeout=3000)
        assert not page.locator("#reportEmpty").is_visible()
        article.locator(f'a[href="#{other}"]').first.click(timeout=3000)
    page.locator("article#r-termination").wait_for(timeout=3000)


def check_field_finder(page):
    """Exercise local filtering and global search from an empty result set."""
    page.locator('#tabs a[href="#fields"]').click()
    query = page.locator("#fieldQuery")
    query.wait_for(timeout=3000)
    origin = page.locator("#fieldFrom")
    results = page.locator('#v-fields details[id^="f-"]:visible')
    count = page.evaluate("BOOK.fieldPaths.length")
    assert results.count() == count > 0
    initial = origin.input_value()
    origin.select_option(label="Case")
    query.fill("additional jobs")
    page.locator("#f-case-additional-jobs").wait_for(timeout=3000)
    assert results.evaluate_all("els=>els.map(e=>e.id)") == ["f-case-additional-jobs"]
    case = page.locator("#f-case-additional-jobs")
    case.locator("summary").click()
    for option, phrase in [("one", "Extract Single Instance"),
                           ("filter", "Extract Multi-Instance"),
                           ("count", "Count Related Instances")]:
        case.locator("select").select_option(option)
        assert phrase in case.locator(".answer").inner_text()
    query.fill("qzx-nonexistent-attribute")
    page.locator("#fieldEmpty").wait_for(timeout=3000)
    assert results.count() == 0
    page.locator("#fieldReset").click()
    assert not query.input_value() and origin.input_value() == initial
    assert results.count() == count
    query.fill("supervisor e-mail")
    page.locator("#f-manager-email").wait_for(timeout=3000)
    origin.select_option(label="Case")
    query.fill("qzx-nonexistent-attribute")
    page.locator("#fieldEmpty").wait_for(timeout=3000)
    page.fill("#q", "manager email")
    target = page.locator('#sr a.r[href="#f-manager-email"]')
    target.wait_for(timeout=3000)
    href = target.get_attribute("href")
    target.click()
    page.locator(href + "[open]").wait_for(timeout=3000)
    assert not query.input_value() and origin.input_value() == initial
    assert results.count() == count
    assert not page.locator("#fieldEmpty").is_visible()


def check(browser, path, width):
    page = browser.new_page(viewport={"width": width, "height": 850},
                            color_scheme="dark" if width < 600 else "light")
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.route("https://**", lambda route: route.abort())
    page.goto(path.as_uri())
    stats = page.evaluate(CHECK)
    errors.extend(stats.pop("errors"))
    for href in stats.pop("links"):
        url = urlsplit(href)
        if url.scheme == "file" and not Path(unquote(url.path)).is_file():
            errors.append(f"Missing file {href}")
    check_reports(page)
    check_field_finder(page)
    page.locator("#directory summary").click()
    page.locator("#directory").get_by_role("button", name="Try sample").click()
    assert "Relationship" in page.locator("#directory [role=status]").inner_text()
    page.locator("#directory").get_by_role("button", name="Clear directory").click()
    assert not page.locator("#directory textarea").input_value()
    page.goto(path.as_uri() + "#g-delivery-11")
    page.wait_for_selector("#g-delivery-11")
    page.locator(".skip").evaluate("a => a.click()")
    assert page.url.endswith("#g-delivery-11") and page.evaluate("document.activeElement.id") == "main"
    page.fill("#q", "SFTP")
    for prefix in ["g-", "t-", "p-"]:
        page.wait_for_selector(f'#sr a.r[href^="#{prefix}"]', timeout=3000)
    page.locator('#sr a.r[href^="#t-"]').first.click()
    page.wait_for_selector(".e.flash .more:visible")
    target = page.evaluate("location.hash")
    page.locator(target + " .tg").click()
    page.fill("#q", "SFTP")
    page.locator(f'#sr a.r[href="{target}"]').click()
    page.wait_for_selector(target + " .more:visible", timeout=3000)
    page.keyboard.press("Escape")
    page.close()
    print(path.name, width, stats)
    return sorted(set(errors))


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
