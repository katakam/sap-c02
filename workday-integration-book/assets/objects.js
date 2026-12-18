/* Object map: walk from one Workday business object to another.
   Data comes from BOOK.objectEdges, BOOK.objectCases and BOOK.fieldPaths through the engine in assets/object-engine.js.
   Never show a link as definite unless the data says it is. Every piece of text passes through esc(). */
(function(B){
  const FEATURED=['o-staffing-jobs','o-case-jobs','o-history-jobs','o-payment-history','o-worker-jobs'];
  const COMMON=['Worker','Staffing Event','Case','Worker History','Payroll Result','Payment History','Position','Job','Expense Report'];
  const FIRST=5;
  const state={q:'',from:''};
  const arr=x=>Array.isArray(x)?x:[];
  const cases=()=>arr(B.objectCases);
  const edges=()=>arr(B.objectEdges);
  const fieldsData=()=>arr(B.fieldPaths);
  function origins(){
    if(arr(B.objectOrigins).length)return B.objectOrigins.slice();
    const s=new Set();
    edges().forEach(e=>{s.add(e.from);s.add(e.to)});
    cases().forEach(c=>s.add(c.from));
    fieldsData().forEach(f=>s.add(f.from));
    return [...s].filter(Boolean).sort();
  }
  function safe(fn,fallback){try{const r=fn();return r==null?fallback:r}catch(e){return fallback}}
  function findCases(q,from){
    if(typeof B.findObjectCases==='function')return arr(safe(()=>B.findObjectCases(q,from),[]));
    return [];
  }
  function findPaths(from,q){
    if(typeof B.findObjectPaths==='function')return arr(safe(()=>B.findObjectPaths(from,q),[]));
    return [];
  }
  const KIND={one:'One record',many:'List · zero or more'};
  function badge(kind){
    return KIND[kind]?'<span class="om-b om-'+(kind==='many'?'many':'one')+'">'+KIND[kind]+'</span>':'';
  }
  const confirmTag='<span class="om-b om-cond">Confirm in your tenant</span>';
  function edgeFor(a,b){
    return edges().find(e=>e.from===a&&(e.to===b||e.via===b));
  }
  function nextLabel(link){
    if(/^#r-/.test(link))return 'Open the report plan';
    if(/^#f-/.test(link))return 'Open the field path';
    if(/^#g-/.test(link))return 'Open the lesson';
    if(/^#l-/.test(link))return 'Open the lab';
    if(/^#p-/.test(link))return 'Open the playbook';
    return 'Go to the next step';
  }
  function safeLink(link){
    return typeof link==='string'&&/^#[A-Za-z0-9_-]+$/.test(link)?link:'';
  }

  /* A route is an ordered list. Each step may carry a "via" label and a one/list badge, only when known. */
  function route(nodes,esc){
    return '<ol class="om-route">'+nodes.map((n,i)=>
      '<li'+(n.field?' class="om-field"':'')+'>'+
      (i&&n.via?'<span class="om-via">via '+esc(n.via)+'</span>':'')+
      '<strong>'+esc(n.label)+'</strong>'+
      '<span class="om-tags">'+(i?'':'<span class="om-b om-start">Start here</span>')+(n.badge||'')+(n.cond?confirmTag:'')+(n.field?'<span class="om-b om-val">Field</span>':'')+'</span></li>'
    ).join('')+'</ol>';
  }
  /* A case path mixes records and link labels, e.g. Staffing Event, Worker, Additional Jobs, Job.
     Track the current record so a link label (via) and the record it leads to are matched to one edge. */
  function caseNodes(c){
    const p=arr(c.path);let obj=p[0],pending=null;
    return p.map((label,i)=>{
      if(!i)return {label};
      if(pending&&pending.to===label){obj=label;pending=null;return {label}}
      pending=null;
      const e=edgeFor(obj,label);
      if(!e)return {label};
      if(e.to===label)obj=label;else{obj=e.to;pending=e}
      return {label,badge:badge(e.kind),cond:!!e.conditional};
    });
  }
  function shortAnswer(c){
    const p=arr(c.path);
    return 'Start from '+c.from+(p.length>1?'. Follow '+p.slice(1).join(' → ')+'.':'.')+
      (c.conditional?' At least one link is not confirmed in the guides, so check each one in Business Object Details before you build.':' The guides document this route. Still test it with Priya (E1001).');
  }
  function pathNodes(p){
    const es=arr(p.edges),f=p.field||{};
    const nodes=[{label:es.length?es[0].from:f.from}];
    es.forEach(e=>nodes.push({label:e.to,via:e.via,badge:badge(e.kind),cond:!!e.conditional}));
    const fp=arr(f.path),li=f.listIndex||1;
    fp.slice(1).forEach((label,k)=>{
      const i=k+1,last=i===fp.length-1;
      let b='';
      if(f.many&&i===li)b=badge('many');
      else if(!f.many)b=last?'<span class="om-b om-one">Single value</span>':badge('one');
      nodes.push({label,badge:b,field:last,cond:last&&!!f.conditional});
    });
    return nodes;
  }

  function article(c,esc){
    const link=safeLink(c.link),steps=arr(c.steps);
    return '<article class="card om-case" id="'+esc(c.id)+'" aria-labelledby="'+esc(c.id)+'-h">'+
      '<p class="om-back"><a href="#objects">← All object examples</a></p>'+
      '<p class="om-kick'+(c.conditional?' om-kick-cond':'')+'">'+(c.conditional?'Possible route · confirm each link':'Known example')+' · starts from '+esc(c.from)+'</p>'+
      '<h2 id="'+esc(c.id)+'-h" tabindex="-1">'+esc(c.title)+'</h2>'+
      (c.goal?'<p class="om-goal"><span>You want</span> '+esc(c.goal)+'</p>':'')+
      '<p class="om-answer">'+esc(shortAnswer(c))+'</p>'+
      (link?'<p><a class="om-go" href="'+esc(link)+'">'+nextLabel(link)+' →</a></p>':'')+
      '<details class="om-more" open><summary>The path, link by link</summary>'+route(caseNodes(c),esc)+
      '<p class="note">“One record” means the link returns a single record. “List” means it can return none, one or several. No badge means the guides do not settle it, so check it yourself.</p></details>'+
      (steps.length?'<details class="om-more"><summary>Short steps ('+steps.length+')</summary><ol class="om-steps">'+steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol></details>':'')+
      (c.check?'<div class="om-check'+(c.conditional?' om-check-cond':'')+'"><strong>Check before you rely on it</strong><p>'+esc(c.check)+'</p></div>':'')+
      (c.source?'<details class="om-more"><summary>Source</summary><p class="note">'+esc(c.source)+'</p></details>':'')+
      '<div class="row om-actions">'+(link?'<a href="'+esc(link)+'">'+nextLabel(link)+'</a>':'')+
      '<button type="button" class="om-change">Change the starting object</button>'+
      '<a href="#fields">Find a field instead</a></div></article>';
  }

  function caseItem(c,esc,best){
    return '<li><a class="om-item'+(best?' om-best':'')+'" href="#'+esc(c.id)+'">'+
      (best?'<span class="om-b om-one">Best match</span>':'')+
      '<strong>'+esc(c.title)+'</strong><span>Starts from '+esc(c.from)+' · '+(c.conditional?'Possible route, confirm each link':'Known example')+'</span></a></li>';
  }
  function edgeItem(e,esc,dir){
    const other=dir==='out'?e.to:e.from;
    return '<li class="om-edge"><div><strong>'+esc(dir==='out'?e.via+' → '+e.to:e.from+' → '+e.via)+'</strong>'+
      '<span class="om-tags">'+badge(e.kind)+(e.conditional?confirmTag:'<span class="om-b om-ok">Documented link</span>')+'</span></div>'+
      (e.check?'<details><summary>What to check</summary><p>'+esc(e.check)+'</p>'+(e.source?'<p class="note">'+esc(e.source)+'</p>':'')+'</details>':'')+
      '<button type="button" class="om-walk" data-from="'+esc(other)+'">Start from '+esc(other)+'</button></li>';
  }
  function pathItem(p,esc){
    const f=p.field||{},cond=!!(p.conditional||f.conditional);
    const id=typeof f.id==='string'&&/^[A-Za-z0-9_-]+$/.test(f.id)?f.id:'';
    const rep=typeof f.reportId==='string'&&/^[A-Za-z0-9_-]+$/.test(f.reportId)?f.reportId:'';
    return '<li class="card om-path'+(cond?' om-path-cond':'')+'"><p class="om-kick'+(cond?' om-kick-cond':'')+'">'+(cond?'Possible path · confirm each link':'Path from the guides')+'</p>'+
      '<h3>'+esc(f.title)+'</h3>'+route(pathNodes(p),esc)+
      (f.check?'<details><summary>What to check</summary><p>'+esc(f.check)+'</p>'+(f.source?'<p class="note">'+esc(f.source)+'</p>':'')+'</details>':'')+
      '<div class="row">'+(id?'<a href="#'+esc(id)+'">Field details</a>':'')+(rep?'<a href="#'+esc(rep)+'">Build this report →</a>':'')+'</div></li>';
  }
  function capped(items,render,key,label){
    if(!items.length)return '';
    const more=items.length-FIRST;
    return '<ul class="om-list" data-key="'+key+'">'+items.map((x,i)=>render(x).replace(/^<li/,'<li'+(i>=FIRST?' hidden':''))).join('')+'</ul>'+
      (more>0?'<button type="button" class="om-showmore" data-key="'+key+'">Show '+more+' more '+label+'</button>':'');
  }
  function dedupe(paths){
    const seen=new Set();
    return paths.filter(p=>{
      const k=(p.field&&p.field.id)+'|'+arr(p.edges).map(e=>e.from+'>'+e.via+'>'+e.to).join(',');
      if(seen.has(k))return false;seen.add(k);return true;
    }).sort((a,b)=>(!!a.conditional-!!b.conditional)||(arr(a.edges).length-arr(b.edges).length));
  }

  function results(esc){
    const q=state.q.trim().slice(0,200),from=state.from;
    let html='',status='';
    if(!q&&!from){
      const list=cases();
      status=list.length+' example'+(list.length===1?'':'s')+'. Type a question or choose a starting object.';
      html=list.length?'<section aria-labelledby="omAllH"><h2 id="omAllH">All examples</h2>'+capped(list,c=>caseItem(c,esc),'all','examples')+'</section>':'';
      return {html,status,empty:!list.length};
    }
    const found=findCases(q,from);
    const rawBest=q&&typeof B.objectIntent==='function'?safe(()=>B.objectIntent(q),null):null;
    const best=rawBest&&(!from||rawBest.from===from)?rawBest:null;
    const shownCases=best&&found.indexOf(best)<0?[best].concat(found):found;
    let paths=[];
    if(from)paths=findPaths(from,q);
    else if(q)origins().forEach(o=>{paths=paths.concat(findPaths(o,q))});
    paths=dedupe(paths);
    const out=from?edges().filter(e=>e.from===from):[],inn=from?edges().filter(e=>e.to===from):[];
    if(shownCases.length)html+='<section aria-labelledby="omCaseH"><h2 id="omCaseH">Examples</h2><p class="note">Walkthroughs with steps, checks and sources.</p>'+
      capped(shownCases,c=>caseItem(c,esc,c===best),'cases','examples')+'</section>';
    if(paths.length)html+='<section aria-labelledby="omPathH"><h2 id="omPathH">'+(q?'Paths to matching fields':'Fields you can reach from '+esc(from))+'</h2>'+
      '<p class="note">Built from the field paths in this book. A path marked “confirm” is a route to investigate, not a confirmed field.</p>'+
      capped(paths,p=>pathItem(p,esc),'paths','paths')+'</section>';
    if(out.length||inn.length)html+='<section aria-labelledby="omEdgeH"><h2 id="omEdgeH">Records linked to '+esc(from)+'</h2>'+
      (out.length?'<h3>Where you can go next</h3>'+capped(out,e=>edgeItem(e,esc,'out'),'out','links'):'')+
      (inn.length?'<h3>Where you can come from</h3>'+capped(inn,e=>edgeItem(e,esc,'in'),'in','links'):'')+'</section>';
    const n=shownCases.length,m=paths.length,k=out.length+inn.length;
    status=n+' example'+(n===1?'':'s')+', '+m+' field path'+(m===1?'':'s')+(from?', '+k+' linked record'+(k===1?'':'s')+' from '+from:'')+(q?' for “'+q+'”.':'.');
    return {html,status,empty:!(n||m||k)};
  }

  function recovery(esc){
    const q=state.q.trim(),from=state.from;
    return '<section class="card om-empty" aria-labelledby="omNoH"><h2 id="omNoH">No example matches yet</h2>'+
      '<p>That does not mean Workday lacks the data. It means this book has not checked that route.</p><ol>'+
      (q?'<li>Try fewer or simpler words, such as “jobs” or “manager”.</li>':'')+
      (from?'<li><button type="button" class="om-clearfrom">Search every starting object</button> instead of only '+esc(from)+'.</li>':'')+
      '<li>Try a nearby record. A Staffing Event or a Case usually leads to a Worker first.</li>'+
      '<li><a href="#fields">Find which object holds a value</a> or <a href="#g-foundations-1">learn how business objects link</a>.</li>'+
      '<li>In your test tenant, open Business Object Details on the starting object and follow one link at a time.</li></ol></section>';
  }

  B.showObjects=function(focus,esc){
    const root=document.getElementById('v-objects');if(!root)return;
    const all=cases(),hit=focus?all.find(c=>c.id===focus):null;
    if(hit){state.q='';state.from=hit.from||''}
    const og=origins();
    if(state.from&&og.indexOf(state.from)<0)state.from='';
    const common=COMMON.filter(o=>og.indexOf(o)>=0);
    const feat=FEATURED.map(id=>all.find(c=>c.id===id)).filter(Boolean);
    root.innerHTML='<div class="om">'+
      '<header class="om-head"><h1>Object map</h1><p class="om-lead">A business object is a kind of record, such as a Worker or a Staffing Event. To reach a value, you start on one record and follow links to others. Pick an example, or type what you need. We use Priya (E1001) as the test worker.</p></header>'+
      (focus&&!hit?'<p class="card om-empty" role="alert">That example is not in the map. Choose one below.</p>':'')+
      (hit?article(hit,esc):'')+
      (feat.length?'<section class="om-feat" aria-labelledby="omFeatH"><h2 id="omFeatH">'+(hit?'Other common questions':'Common questions')+'</h2><ul>'+
        feat.map(c=>'<li><a href="#'+esc(c.id)+'"'+(c===hit?' aria-current="page"':'')+'><span class="om-from">'+esc(c.from)+'</span><strong>'+esc(c.title)+'</strong></a></li>').join('')+'</ul></section>':'')+
      '<form class="card om-controls" role="search" aria-label="Search the object map">'+
        '<label for="objectQuery">What do you need?</label>'+
        '<input type="search" id="objectQuery" autocomplete="off" maxlength="200" placeholder="Additional jobs, payment history…">'+
        '<label for="objectFrom">Starting object (optional)</label>'+
        '<select id="objectFrom"><option value="">Any starting object</option>'+og.map(o=>'<option value="'+esc(o)+'">'+esc(o)+'</option>').join('')+'</select>'+
        '<button type="button" id="objectReset">Clear</button></form>'+
      (common.length?'<section class="om-browse" aria-labelledby="omBrowseH"><h2 id="omBrowseH">Or browse by where you start</h2>'+
        '<p class="note">Pick a record to see what links to it and which fields you can reach. More starting objects are in the list above.</p><div class="chips">'+
        common.map(o=>'<button type="button" class="chip om-origin" data-from="'+esc(o)+'">'+esc(o)+'</button>').join('')+'</div></section>':'')+
      '<p id="objectStatus" class="om-status" role="status" aria-live="polite"></p>'+
      '<div id="objectResults"></div></div>';
    const q=root.querySelector('#objectQuery'),f=root.querySelector('#objectFrom'),res=root.querySelector('#objectResults'),st=root.querySelector('#objectStatus');
    q.value=state.q;f.value=state.from;
    function draw(){
      state.q=q.value;state.from=f.value;
      const r=results(esc);
      res.innerHTML=r.html+(r.empty?recovery(esc):'');
      st.textContent=r.empty?'No match. Suggestions below.':r.status;
      root.querySelectorAll('.om-origin').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.from===state.from)));
    }
    function setFrom(v){if(v&&![...f.options].some(o=>o.value===v)){const o=document.createElement('option');o.value=o.textContent=v;f.appendChild(o)}f.value=v;draw();const h=res.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'start'})}}
    q.oninput=draw;f.onchange=draw;
    root.querySelector('form').onsubmit=ev=>{ev.preventDefault();draw();const h=res.querySelector('h2');if(h)h.scrollIntoView({block:'start'})};
    root.querySelector('#objectReset').onclick=()=>{q.value='';f.value='';draw();q.focus()};
    root.onclick=ev=>{
      const t=ev.target.closest('button');if(!t||!root.contains(t))return;
      if(t.classList.contains('om-origin'))setFrom(t.dataset.from===state.from?'':t.dataset.from);
      else if(t.classList.contains('om-walk')){q.value='';setFrom(t.dataset.from)}
      else if(t.classList.contains('om-clearfrom')){f.value='';draw();f.focus()}
      else if(t.classList.contains('om-change')){f.focus();f.scrollIntoView({block:'center'})}
      else if(t.classList.contains('om-showmore')){
        const ul=root.querySelector('.om-list[data-key="'+t.dataset.key+'"]');
        if(ul){const first=ul.querySelector('li[hidden]');ul.querySelectorAll('li[hidden]').forEach(li=>li.hidden=false);t.remove();
          const a=first&&first.querySelector('a,button,summary');if(a)a.focus()}
      }
    };
    draw();
    if(hit){
      const h=document.getElementById(hit.id+'-h');
      if(h){h.focus({preventScroll:true});h.scrollIntoView({block:'start'})}
    }else window.scrollTo(0,0);
  };
})(BOOK);
