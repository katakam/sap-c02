/* BOOK.traceFields: finds field paths in a local Workday field directory.
   This runs offline: no network, DOM or storage. The input is untrusted, so the caller must escape any text it displays. */
(function (root) {
  'use strict';
  var BOOK = root.BOOK = root.BOOK || {};
  var MAX_CHARS = 2000000, MAX_ERRORS = 50, MAX_DEPTH = 4, MAX_PATHS = 50, BUDGET = 10000;

  function words(s) {
    return String(s).replace(/(\p{Ll}|\p{N})(\p{Lu})/gu, '$1 $2').toLowerCase()
      .split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  }
  function clip(s) { return s.length > 60 ? s.slice(0, 57) + '...' : s; }

  BOOK.traceFields = function (text, start, query) {
    var errors = [], paths = [], truncated = false, extra = 0;
    function err(msg) { if (errors.length < MAX_ERRORS) errors.push(msg); else extra++; }
    text = typeof text === 'string' ? text.replace(/^\uFEFF/, '') : '';
    start = typeof start === 'string' ? start.trim() : '';
    query = typeof query === 'string' ? query.slice(0, 200) : '';
    if (!text.trim()) {
      return { errors: ['The field directory is empty. Add one line per field: Object, Field, Related Object, Type, separated by tabs.'], paths: [], truncated: false };
    }
    if (text.length > MAX_CHARS) {
      err('The directory is very large, so only the first 2 million characters were read.');
      text = text.slice(0, Math.max(0, text.lastIndexOf('\n', MAX_CHARS)));
    }

    var graph = new Map(), firstLine = new Map();
    text.split(/\r\n|\r|\n/).forEach(function (raw, i) {
      var n = i + 1;
      if (!raw.trim()) return;
      var c = raw.split('\t');
      if (c.length !== 4) return err('Line ' + n + ': expected 4 columns separated by tabs (Object, Field, Related Object, Type), but found ' + c.length + '.');
      var o = c[0].trim(), f = c[1].trim(), r = c[2].trim(), t = c[3].trim().toLowerCase();
      if (!o || !f) return err('Line ' + n + ': the Object and Field columns cannot be blank.');
      if (!/^(one|many|value)$/.test(t)) return err('Line ' + n + ': the Type must be one, many or value, not "' + clip(c[3].trim()) + '".');
      if (t === 'value' && r) return err('Line ' + n + ': "' + clip(f) + '" is a value, so its Related Object column must be empty.');
      if (t !== 'value' && !r) return err('Line ' + n + ': "' + clip(f) + '" is type ' + t + ', so it needs a Related Object.');
      var key = o + '\t' + f;
      if (firstLine.has(key)) return err('Line ' + n + ': ' + clip(o) + ' > ' + clip(f) + ' is listed twice (first on line ' + firstLine.get(key) + '). The first line was kept.');
      firstLine.set(key, n);
      if (!graph.has(o)) graph.set(o, []);
      graph.get(o).push({ object: o, field: f, related: r, type: t, words: words(f) });
    });

    var q = words(query), maxDepth = (q.length && start) ? MAX_DEPTH : 1;
    function hit(e) {
      return q.every(function (w) { return e.words.some(function (x) { return x.indexOf(w) === 0; }); });
    }
    var queue = [], head = 0, scanned = 0;
    if (start) {
      if (graph.has(start)) queue.push({ obj: start, steps: [], seen: [start] });
      else err('The start object "' + clip(start) + '" is not in the directory. Check the spelling and capital letters, or leave it blank to search every object.');
    } else {
      graph.forEach(function (_, o) { queue.push({ obj: o, steps: [], seen: [o] }); });
    }

    outer: while (head < queue.length) {
      var cur = queue[head++], edges = graph.get(cur.obj) || [];
      for (var k = 0; k < edges.length; k++) {
        if (++scanned > BUDGET) { truncated = true; break outer; }
        var e = edges[k];
        var steps = cur.steps.concat([{ object: e.object, field: e.field, related: e.related, type: e.type }]);
        if (hit(e)) {
          if (paths.length >= MAX_PATHS) { truncated = true; break outer; }
          paths.push({ from: cur.seen[0], steps: steps });
        }
        if (e.type !== 'value' && steps.length < maxDepth && graph.has(e.related) && cur.seen.indexOf(e.related) < 0) {
          queue.push({ obj: e.related, steps: steps, seen: cur.seen.concat([e.related]) });
        }
      }
    }
    if (extra) errors.push('...and ' + extra + ' more problem' + (extra === 1 ? '' : 's') + '.');
    return { errors: errors, paths: paths, truncated: truncated };
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);


BOOK.mountDirectory=function(root,esc){
  const sample='Worker\tDependents\tDependent\tmany\nDependent\tRelationship\t\tvalue\nWorker\tJob Title\t\tvalue';
  const box=document.createElement('details');
  box.className='card';
  box.id='directory';
  box.innerHTML='<summary>Trace your own fields from a spreadsheet</summary>'+
    '<p>Copy only field definitions you are allowed to use. Leave out worker records, IDs and secrets. This lookup runs in this tab and does not upload or save the directory.</p>'+
    '<p>In Business Object Details, check each link. Arrange four spreadsheet columns in this order, then paste the rows without a header.</p>'+
    '<p><b>Starting object · Field · Related object · Type</b></p>'+
    '<p>Use <b>one</b> for a link to one record, <b>many</b> for a list, or <b>value</b> for a field such as a date. Leave the third cell empty for a value.</p>'+
    '<textarea rows="5" autocomplete="off" spellcheck="false" aria-label="Tab-separated field definitions"></textarea>'+
    '<div class="field-controls"><label>Start from<input placeholder="Worker"></label><label>Find a field<input placeholder="Relationship"></label></div>'+
    '<div class="row"><button>Trace paths</button><button>Try sample</button><button>Clear directory</button></div><div role="status"></div>';
  root.append(box);
  const text=box.querySelector('textarea'),[start,query]=box.querySelectorAll('input');
  const [go,example,clear]=box.querySelectorAll('button'),out=box.querySelector('[role=status]');
  function run(){
    const result=BOOK.traceFields(text.value,start.value,query.value);
    out.innerHTML=result.errors.map(e=>'<p>'+esc(e)+'</p>').join('')+
      result.paths.map(p=>'<p><b>'+esc(p.from)+'</b> → '+p.steps.map(s=>esc(s.field)+(s.related?' ('+esc(s.related)+', '+s.type+')':'')).join(' → ')+'</p>').join('')+
      (!result.paths.length?'<p>No path found. Check spelling and add any missing links. The search follows up to four steps.</p>':'')+
      (result.truncated?'<p>Search limit reached. Narrow the starting object or field.</p>':'');
  }
  go.onclick=run;
  example.onclick=()=>{text.value=sample;start.value='Worker';query.value='Relationship';run()};
  clear.onclick=()=>{text.value=start.value=query.value=out.textContent=''};
  box.oninput=()=>out.textContent='';
};
