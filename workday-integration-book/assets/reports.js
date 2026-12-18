(function () {
  var A = function (x) { return x || []; };
  function plan(r) {
    return [r.title, "Start from: " + r.from, "Row definition " + r.row, "Path: " + A(r.path).join(" → "), "", "Where to look (field | where | sample):"]
      .concat(A(r.columns).map(function (c) { return "- " + c[0] + " | " + c[1] + " | " + c[2]; }), ["", "Build steps:"],
        A(r.steps).map(function (s, i) { return (i + 1) + ". " + s; }), ["", "Filters:"], A(r.filters).map(function (s) { return "- " + s; }),
        ["", "Tests:"], A(r.tests).map(function (s) { return "- " + s; }), ["", "Confirm in your tenant: " + r.warning, "Source: " + r.source],
        r.fieldId ? ["Field: #" + r.fieldId] : [], r.other ? ["Alternative: #" + r.other] : []).join("\n");
  }
  var okCase = function (c) { return c && /^o-[a-z0-9-]+$/.test(c.id || "") && c.title; };
  /* Object walkthroughs whose next step is this report plan. */
  function cases(r) { return A(BOOK.objectCases).filter(function (c) { return okCase(c) && c.link === "#" + r.id; }).slice(0, 3); }
  /* A strong object intent first, then other ranked walkthroughs for the catalog search. */
  function objectHits(q, from) {
    q = String(q || "").trim(); if (!q) return [];
    var out = [], seen = {};
    function add(c, strong) { if (okCase(c) && !seen[c.id]) { seen[c.id] = 1; out.push({ c: c, strong: strong }); } }
    try {
      if (typeof BOOK.objectIntent === "function") {
        var intent = BOOK.objectIntent(q);
        if (intent && (!from || intent.from === from)) add(intent, true);
      }
    } catch (e) {}
    try {
      if (typeof BOOK.findObjectCases === "function") {
        var origins = A(BOOK.objectOrigins);
        A(BOOK.findObjectCases(q, origins.indexOf(from) > -1 ? from : "")).forEach(function (c) { add(c, false); });
      }
    } catch (e) {}
    return out.slice(0, 3);
  }
  function article(r, esc) {
    var li = function (a) { return A(a).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join(""); };
    var alt = r.other && BOOK.reports.find(function (x) { return x.id === r.other; });
    return '<article class="card" id="' + esc(r.id) + '" aria-labelledby="' + esc(r.id) + '-h"><p><a href="#reports">← All reports</a></p>' +
      '<h2 id="' + esc(r.id) + '-h" tabindex="-1">' + esc(r.title) + '</h2><p class="row"><strong>Start from:</strong> ' + esc(r.from) + ' · <strong>Row definition</strong> ' + esc(r.row) + '</p>' +
      (alt ? '<p class="note rp-alt">Need something different? Try <a href="#' + esc(alt.id) + '">' + esc(alt.title) + '</a>.</p>' : "") +
      '<section aria-labelledby="rs1"><h3 id="rs1">1. Sample results: where to look</h3><div class="rp-scroll"><table aria-labelledby="rs1"><thead><tr><th scope="col">Field</th><th scope="col">Where</th><th scope="col">Sample</th></tr></thead><tbody>' +
      A(r.columns).map(function (c) { return "<tr><th scope=\"row\">" + esc(c[0]) + "</th><td>" + esc(c[1]) + "</td><td>" + esc(c[2]) + "</td></tr>"; }).join("") + "</tbody></table></div></section>" +
      '<section aria-labelledby="rs2"><h3 id="rs2">2. Object path</h3><ol class="field-route">' + li(r.path) + "</ol></section>" +
      '<section aria-labelledby="rs3"><h3 id="rs3">3. Build steps</h3><ol>' + li(r.steps) + "</ol></section>" +
      '<section aria-labelledby="rs4"><h3 id="rs4">4. Filters</h3><ul>' + li(r.filters) + "</ul></section>" +
      '<section aria-labelledby="rs5"><h3 id="rs5">5. Tests</h3><ul>' + li(r.tests) + "</ul></section>" +
      '<section class="note rp-warn" aria-labelledby="rs6"><h3 id="rs6">6. Warning: confirm in your tenant</h3><p>' + esc(r.warning) + "</p></section>" +
      '<section aria-labelledby="rs7"><h3 id="rs7">7. References</h3><ul><li>' + esc(r.source) + "</li>" +
      (r.fieldId ? '<li>Field: <a href="#' + esc(r.fieldId) + '">' + 'Inspect the field path' + "</a></li>"  : "") + '<li><a href="#fields">Find which object holds a value</a></li>' +
      cases(r).map(function (c) { return '<li>Object walkthrough: <a href="#' + esc(c.id) + '">' + esc(c.title) + "</a></li>"; }).join("") +
      '<li><a href="#objects">Trace how the objects link in the Object map</a></li></ul></section>' +
      '<button type="button" id="copyPlan">Copy full plan</button></article>';
  }
  BOOK.showReports = function (focus, esc) {
    var v = document.getElementById("v-reports"); if (!v) return;
    var R = A(BOOK.reports), hit = R.find(function (r) { return r.id === focus; }) || null;
    var froms = Array.from(new Set(R.map(function (r) { return r.from; }))).sort();
    var cat = '<section class="card" aria-labelledby="rpH"><h2 id="rpH">Report catalog</h2><div class="rp-tools">' +
      '<label class="field">Search<input type="search" id="reportQuery" autocomplete="off" placeholder="Try termination or manager email"></label>' +
      '<label class="field">Starting object<select id="reportFrom"><option value="">Any starting object</option>' +
      froms.map(function (f) { return '<option value="' + esc(f) + '">' + esc(f) + "</option>"; }).join("") + "</select></label>" +
      '<button type="button" id="reportReset">Reset</button></div><p id="reportStatus" class="row" role="status" aria-live="polite"></p>' +
      '<div id="reportObjects" class="rp-objects" hidden></div>' +
      '<p class="note">Not sure which object to start from? <a href="#objects">Open the Object map</a> to see how one record links to the next.</p>' +
      '<nav id="reportList" aria-label="Report catalog"></nav><p id="reportEmpty" class="note" hidden>No report matches. Try fewer words or choose “Any starting object”.</p></section>';
    v.innerHTML = hit ? article(hit, esc) + '<details><summary>Browse all reports</summary>' + cat + "</details>" : cat;
    var q = v.querySelector("#reportQuery"), f = v.querySelector("#reportFrom"), list = v.querySelector("#reportList"),
      empty = v.querySelector("#reportEmpty"), st = v.querySelector("#reportStatus"), ob = v.querySelector("#reportObjects"), cp = v.querySelector("#copyPlan");
    function draw() {
      var s = R.filter(function (r) { return (!f.value || r.from === f.value) && BOOK.matchReport(r, q.value); });
      list.innerHTML = s.length ? "<ul>" + s.map(function (r) {
        return '<li><a href="#' + esc(r.id) + '"' + (r === hit ? ' aria-current="page"' : "") + "><strong>" + esc(r.title) + "</strong><span>" + esc(r.from) + " · " + esc(r.row) + "</span></a></li>";
      }).join("") + "</ul>" : "";
      var oh = objectHits(q.value, f.value);
      ob.innerHTML = oh.length ? "<p><strong>" + (oh[0].strong ? "Direct answer from the object map" : "Object walkthroughs") + "</strong></p><ul>" + oh.map(function (h) {
        return '<li><a href="#' + esc(h.c.id) + '">' + esc(h.c.title) + " →</a> <span class=\"note\">" + esc(A(h.c.path).join(" → ")) + (h.c.conditional ? " · Confirm this route" : "") + "</span></li>";
      }).join("") + "</ul>" : "";
      ob.hidden = !oh.length;
      empty.hidden = s.length > 0; st.textContent = s.length + " of " + R.length + " report" + (R.length === 1 ? "" : "s") + " shown";
    }
    q.oninput = draw; f.onchange = draw;
    v.querySelector("#reportReset").onclick = function () { q.value = ""; f.value = ""; draw(); q.focus(); };
    if (cp) cp.onclick = function () { window.copyText(plan(hit), cp); };
    if(hit)v.querySelector('details').addEventListener('toggle',draw,{once:true});
    else draw();
    if (hit) { var h = document.getElementById(hit.id + "-h"); if (h) { h.focus({ preventScroll: true }); h.scrollIntoView({ block: "start" }); } }
  };
})();
