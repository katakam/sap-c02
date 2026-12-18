/* The catalog is illustrative. Never infer an unverified link between objects. */
(function(B){
  const goals={
    all:['Show every match','Keep the list. Decide whether the receiver wants separate rows or one cell with several values. Test a worker with no matches and one with two.'],
    filter:['Keep some matches','Create a True/False Condition on the listed object, such as “Is this job active?” On the object holding the list, use Extract Multi-Instance to keep each matching record. Check whether a report filter would also remove workers with no matches.'],
    one:['Pick one match','Use Extract Single Instance on the object holding the list. Set a condition, a sort order and which occurrence to take. Agree how to handle ties. Use Lookup Related Value to read a field from the chosen record.'],
    count:['Count matches','Use Count Related Instances on the object holding the list. Apply a condition if needed. Check the count for zero, one and two matches.'],
    sum:['Add amounts','Use Sum Related Instances for an eligible numeric field. Agree on currency and units before adding values. A list of names or codes cannot be added.']
  };
  const words=s=>s.toLowerCase().replace(/e-mail/g,'email').replace(/[’']s\b/g,'').split(/[^a-z0-9]+/).filter(Boolean);
  const records=B.fieldPaths.map(f=>({f,terms:words([f.title,f.aliases,...f.path].join(' '))}));
  const fieldOrigins=new Set(records.map(r=>r.f.from));
  /* Starting objects also include object-map origins, such as Staffing Event, when loaded. */
  const origins=()=>[...new Set([...fieldOrigins,...(Array.isArray(B.objectOrigins)?B.objectOrigins:[]).filter(o=>typeof o==='string'&&o.trim())])].sort();
  const safe=fn=>{try{return fn()||[]}catch(e){return []}};
  /* Hand-crafted object walkthroughs and object routes for the current query and starting object. */
  function objectAnswers(q,o,esc){
    let cases=[],paths=[];
    if(q&&typeof B.findObjectCases==='function')cases=safe(()=>B.findObjectCases(q,o));
    else if(!q&&o&&!fieldOrigins.has(o))cases=(B.objectCases||[]).filter(c=>c&&c.from===o);
    cases=cases.filter(c=>c&&/^o-[a-z0-9-]+$/.test(c.id||'')).slice(0,3);
    if(q&&o&&typeof B.findObjectPaths==='function')
      paths=safe(()=>B.findObjectPaths(o,q)).filter(p=>p&&p.field&&p.field.id&&Array.isArray(p.edges)&&p.edges.length).slice(0,4);
    if(!cases.length&&!paths.length)return '';
    const route=p=>{
      const hops=[esc(p.edges[0].from)];
      p.edges.forEach(e=>hops.push(esc(e.to)+'<small>'+(e.via&&e.via!==e.to?'via '+esc(e.via)+' · ':'')+
        (e.kind==='many'?'list':e.kind==='one'?'one record':'confirm one or many')+'</small>'));
      p.field.path.slice(1).forEach(x=>hops.push(esc(x)));
      return hops.join(' → ');
    };
    return (cases.length?'<h2>Direct answer'+(cases.length>1?'s':'')+' from the object map</h2><ul>'+cases.map(c=>
      '<li><a href="#'+esc(c.id)+'"><strong>'+esc(c.title)+' →</strong></a><br><span class="note">'+
      esc((c.path||[]).join(' → '))+(c.conditional?' · Confirm this route':'')+'</span></li>').join('')+'</ul>':'')+
      (paths.length?'<h2>Routes from '+esc(o)+'</h2><ul>'+paths.map(p=>
      '<li><a href="#'+esc(p.field.id)+'">'+esc(p.field.title)+'</a><br><span class="note">'+route(p)+
      (p.conditional?' · Possible route. Confirm each link in your Workday environment.':'')+'</span></li>').join('')+'</ul>':'')+
      '<p class="note">Object routes are learning examples. Test each link with Priya (E1001) in a test tenant before you build.</p>';
  }
  function card(f,esc){
    const listIndex=f.listIndex||1;
    const path=f.path.map((label,i)=>'<span>'+esc(label)+'<small>'+
      (!i?'Start here':f.many&&i===listIndex?'List · zero or more':i===f.path.length-1?'Field to check':'One linked record')+
      '</small></span>').join('<b aria-hidden="true">→</b>');
    const extra=f.id==='f-case-additional-jobs'?
      'Verify one subject worker per case. Build the list or selection on Worker first. Then use Lookup Related Value on Case through that worker if the result type is available. If you need one row per job, consider starting from a job data source.':
      f.id==='f-manager-email'?'In an Advanced report, check whether the manager link and email are available together in Columns. If so, select them directly. Otherwise, verify a single manager before using Lookup Related Value. Confirm the running account can see work contact details.':'';
    return '<details class="card field-card" id="'+f.id+'"><summary><strong>'+esc(f.title)+'</strong>'+
      '<span class="note">'+esc(f.from)+' · '+(f.many?'Includes a list':'Single value')+(f.conditional?' · Confirm this route':'')+'</span></summary>'+
      '<div class="field-route">'+path+'</div>'+
      (f.conditional?'<p><strong>Possible route.</strong> Confirm each link in your Workday environment before using it.</p>':'')+
      '<p>'+esc(f.check)+'</p>'+(extra?'<p>'+esc(extra)+'</p>':'')+
      (f.many?'<label>What should the report show? <select>'+Object.entries(goals).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')+'</select></label><p class="answer" aria-live="polite">'+goals.all[1]+'</p>':'')+
      '<div class="row"><a href="#'+f.reportId+'"><strong>Build this report →</strong></a><a href="#'+f.id+'">Link to this path</a><a href="#g-reports-1">Advanced custom report</a>'+
      (f.many?'<a href="#g-reports-5">Filter a list</a><a href="#g-reports-6">Choose one record</a>':'')+
      '<a href="#l-report-hunter">Plan the report</a></div><p class="note">'+esc(f.source)+'</p></details>';
  }
  B.showFields=function(esc){
    const root=document.getElementById('v-fields');
    if(root.querySelector('#fieldReset')){
      root.querySelectorAll('.field-card[open]').forEach(card=>card.open=false);
      root.querySelector('#fieldQuery').value='';
      root.querySelector('#fieldFrom').value='';
      root.querySelector('#fieldFrom').onchange();
      return;
    }
    root.innerHTML='<div><h1>Find a Workday field</h1><p>What do you need to show? A business object is a kind of record. Your report’s primary business object is where you start. Leave it blank to compare starting points.</p></div>'+
      '<div class="card field-controls"><label>Information you need<input type="search" id="fieldQuery" placeholder="Manager email, hire date, additional jobs…"></label>'+
      '<label>Starting object (optional)<select id="fieldFrom"><option value="">All starting points</option>'+origins().map(o=>'<option>'+esc(o)+'</option>').join('')+'</select></label><button id="fieldReset">Clear</button></div>'+
      '<div class="row"><span id="fieldCount" role="status"></span><a href="#g-foundations-1">Business objects and data sources</a><a href="#objects">Object map: how records link</a></div>'+
      '<section class="card" id="fieldObjects" aria-live="polite" hidden></section>'+
      '<section class="card" id="fieldEmpty" hidden><h2>No matching example</h2><p>Try fewer words or clear the starting object. Use “Trace your own fields” below to search your own directory. A missing example does not mean the field is unavailable.</p></section>'+
      '<div class="field-results">'+records.map(r=>card(r.f,esc)).join('')+'</div>'+
      '<section class="card"><h2>How to trace any field</h2><ol>'+
      '<li>Decide what one row means. In Data Sources, check the primary object and which records the source includes.</li>'+
      '<li>With permission, open Report Fields and Values on a test record. Find a known value and note its field name.</li>'+
      '<li>In Business Object Details, check fields on the starting object. Follow one related object at a time. Write down whether each link gives one record or a list.</li>'+
      '<li>Use Report Fields to check allowed uses. If a value is blank, confirm the effective date, filters and running account’s access with the report owner.</li></ol>'+
      '<a href="#l-report-hunter">Plan your next step</a> · <a href="#g-fixes-1">Investigate a blank column</a></section>';
    const query=root.querySelector('#fieldQuery'),from=root.querySelector('#fieldFrom');
    function filter(){
      const tokens=words(query.value).filter(t=>!['from','how','do','i','find','the','of','for','a','to','get','show'].includes(t));
      let count=0;
      records.forEach(({f,terms})=>{
        const match=(!from.value||from.value===f.from)&&tokens.every(t=>terms.some(w=>w.startsWith(t)));
        const el=document.getElementById(f.id);
        el.hidden=!match;
        if(match)count++;
      });
      const box=root.querySelector('#fieldObjects'),html=objectAnswers(query.value.trim(),from.value,esc);
      box.innerHTML=html;box.hidden=!html;
      root.querySelector('#fieldCount').textContent=count+' of '+records.length+' paths';
      root.querySelector('#fieldEmpty').hidden=count!==0||!!html;
    }
    query.oninput=from.onchange=filter;
    root.querySelector('#fieldReset').onclick=()=>{query.value=from.value='';filter();query.focus()};
    root.querySelectorAll('details select').forEach(el=>el.onchange=()=>{
      el.closest('details').querySelector('.answer').textContent=goals[el.value][1];
    });
    filter();
    B.mountDirectory(root,esc);
  };
})(BOOK);
