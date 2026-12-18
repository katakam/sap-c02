/* One address per lesson. Keep all guide navigation usable without a network. */
(function(B){
  const order = ['g-it','g-foundations','g-reports','g-delivery','g-fixes'];
  B.guides.sort((a,b)=>order.indexOf(a.id)-order.indexOf(b.id));
  B.guides.forEach(g=>g.lessons.forEach((lesson,i)=>lesson.id=g.id+'-'+(i+1)));

  B.home = function(esc){
    return '<div class="intro"><h1>Learn Workday integrations</h1><p>Choose a starting point or search for a word, task or error.</p></div>'+
      '<div class="grid2"><a class="card path" href="#reports"><strong>How do I build this report? →</strong>Explore '+B.reports.length+' plans with sample columns, filters and tests. Try termination data from a staffing event.</a>'+
      '<a class="card path" href="#fields"><strong>Which object has the information I need? →</strong>Find a field by name or start with your report’s primary object. Try manager email or additional jobs.</a></div>'+
      '<div class="paths">'+B.guides.map((g,i)=>
        '<a class="path card" href="#'+g.id+'"><span>'+esc(i===4?'Troubleshooting':g.role)+'</span>'+
        '<strong>'+esc(g.title)+' →</strong>'+esc(g.summary)+'</a>').join('')+
      '<a class="path card" href="#library"><span>All levels</span><strong>IT &amp; Workday glossary →</strong>Look up a term, see an example and find related words.</a></div>';
  };

  B.showGuide = function(hash,esc){
    const g=B.guides.find(g=>g.id===hash||g.lessons.some(l=>l.id===hash))||B.guides[0];
    const i=Math.max(0,g.lessons.findIndex(l=>l.id===hash)), l=g.lessons[i];
    const fig=B.figures[l.diagram];
    const next=g.lessons[i+1]||B.guides[B.guides.indexOf(g)+1];
    document.querySelector('#v-guides').innerHTML=
      '<label class="track-picker">Switch guide <select>'+B.guides.map(item=>
        '<option value="'+item.id+'" '+(item===g?'selected':'')+'>'+esc(item.title)+'</option>').join('')+'</select></label>'+
      '<div><h1>'+esc(g.title)+'</h1><p class="muted">'+esc(g.summary)+'</p></div>'+
      '<div class="reader"><nav aria-label="Lessons">'+g.lessons.map((s,j)=>
        '<a href="#'+s.id+'" '+(i===j?'aria-current="step"':'')+'>'+(j+1)+'. '+esc(s.title)+'</a>').join('')+
      '</nav><article class="card" id="'+l.id+'"><div class="note">Lesson '+(i+1)+' of '+g.lessons.length+'</div><h2>'+esc(l.title)+'</h2>'+
      (fig?'<figure class="guide-diagram" role="img" aria-label="'+esc(fig.description)+'">'+fig.svg+'</figure>':'')+
      '<ol>'+l.steps.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>'+
      (l.input?'<h3>Sample XML input</h3><pre class="sample-input"><code>'+esc(l.input)+'</code></pre><h3>XSLT recipe</h3>':'')+
      (l.code?'<pre class="recipe"><code>'+esc(l.code)+'</code></pre>':'')+
      (l.source?'<p class="note">Reference · '+esc(l.source)+'</p>':'')+
      '<div class="row">'+(i?'<a href="#'+g.lessons[i-1].id+'">← Previous</a>':'')+
      (next?'<a href="#'+next.id+'">'+esc(next.title)+' →</a>':'<a href="#playbooks">More playbooks →</a>')+'</div></article></div>';
    document.querySelector('.track-picker select').onchange=event=>location.hash=event.target.value;
  };

  // Labs and animation examples appear on demand. Copy the current value, including edits.
  function addCopy(el){
    if(el.dataset.copyReady||el.closest('.tpl,#directory')||el.id==='xsO')return;
    el.dataset.copyReady='1';
    const button=document.createElement('button');
    button.type='button';
    button.className='copy-example';
    button.textContent='Copy example';
    button.onclick=()=>window.copyText(el.value===undefined?el.textContent:el.value,button);
    el.after(button);
  }
  new MutationObserver(records=>{
    for(const record of records) for(const node of record.addedNodes){
      if(node.nodeType!==1)continue;
      if(node.matches('pre,textarea'))addCopy(node);
      node.querySelectorAll('pre,textarea').forEach(addCopy);
    }
  }).observe(document.querySelector('main'),{subtree:true,childList:true});
})(BOOK);
