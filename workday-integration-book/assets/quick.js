/* Quick answers: plain-language question matching and the calm beginner home.
   Reads BOOK.quickAnswers (content/quick-answers.js) lazily, so the home still works without it.
   Never adds quick answers to BOOK.docs. All text is escaped; no HTML from content is trusted. */
(function(B){
'use strict';
var GROUPS=[
  ['learn','Learn something','Understand a word or an idea','#g-it','Open the beginner guide'],
  ['find','Find information','Find a worker detail or field','#fields','Open the field finder'],
  ['fix','Fix a problem','Something failed or looks wrong','#g-fixes','Open the troubleshooting guide'],
  ['build','Build a report','Choose rows, columns and filters','#reports','Open the report catalog']
];
var GL={};GROUPS.forEach(function(g){GL[g[0]]=g});
var FALLBACK_SAMPLES=['Why is my report column empty?','Termination data from a staffing event','Where is a manager’s email?','A file did not arrive'];
var FEW=5;

/* ---------- plain-language matching ---------- */
var STOP={};
('a an the i im me my mine we us our you your to of for in on at by is are was were be been am do does did doing done how what whats where wheres which who whom why when can could should would will shall may might must '+
 'get gets got getting find finding found show shows see tell need needs want wants please help with from and or it its this that these those there their them they '+
 'about into some any just so if then than as also very really know way out up workday data thing things one someone something not no dont doesnt didnt cant cannot isnt wont im ive')
 .split(' ').forEach(function(w){STOP[w]=1});
var SYN={};
function syn(to,list){list.split(' ').forEach(function(w){SYN[w]=to})}
syn('worker','employee employees person people emp workers woker wokers wroker wrokers');
syn('termination','terminated terminate terminations terminating fired firing quit quits resign resigned resignation leaver leavers offboard offboarding separation separated');
syn('manager','boss bosses supervisor supervisors managers');
syn('email','mail emails');
syn('error','errors failed fail fails failing failure broken broke crash crashed issue issues problem problems bug bugs');
syn('blank','empty missing blanks');
syn('access','permission permissions security rights allowed');
syn('pay','salary salaries payroll wage wages compensation paycheck paychecks');
syn('hire','hired hires joiner joiners onboarding newhire');
syn('report','reports reporting');
syn('field','column columns fields');
syn('file','files');
syn('mean','meaning means meant define definition explain explained');
syn('integration','integrations interface interfaces feed feeds');
function stem(w){
  if(w.length>5&&/ies$/.test(w))return w.slice(0,-3)+'y';
  if(w.length>5&&/ing$/.test(w))return w.slice(0,-3);
  if(w.length>4&&/ed$/.test(w))return w.slice(0,-2);
  if(w.length>3&&/[^su]s$/.test(w))return w.slice(0,-1);
  return w;
}
function words(s){
  return String(s||'').toLowerCase().replace(/e-mail/g,'email').replace(/['’]s\b/g,'').replace(/['’]/g,'')
    .split(/[^a-z0-9]+/).filter(Boolean);
}
function canon(w){if(SYN[w])return SYN[w];var s=stem(w);return SYN[s]||s}
function toks(s){
  var out=[];
  words(s).forEach(function(w){if(STOP[w])return;var c=canon(w);if(!STOP[c]&&out.indexOf(c)<0)out.push(c)});
  return out;
}
/* Optimal string alignment distance, stops early beyond max. */
function dist(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  var d=[],i,j;
  for(i=0;i<=a.length;i++){d[i]=[i];for(j=1;j<=b.length;j++)d[i][j]=i?0:j}
  for(i=1;i<=a.length;i++){
    var low=max+1;
    for(j=1;j<=b.length;j++){
      var c=a[i-1]===b[j-1]?0:1;
      d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+c);
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])d[i][j]=Math.min(d[i][j],d[i-2][j-2]+1);
      if(d[i][j]<low)low=d[i][j];
    }
    if(low>max)return max+1;
  }
  return d[a.length][b.length];
}

var cache={src:null,len:-1,list:[],byId:{},vocab:[],df:{},idf:{},max:1};
function str(x){return typeof x==='string'?x.trim():''}
function items(){
  var a=Array.isArray(B.quickAnswers)?B.quickAnswers:[];
  if(a===cache.src&&a.length===cache.len)return cache;
  var list=[],byId={},df={};
  a.forEach(function(x){
    if(!x||typeof x.id!=='string'||!/^q-[a-z0-9][a-z0-9-]*$/.test(x.id)||byId[x.id]||!str(x.question))return;
    var it={id:x.id,question:str(x.question),answer:str(x.answer),
      phrases:(Array.isArray(x.phrases)?x.phrases:[]).map(str).filter(Boolean),
      steps:(Array.isArray(x.steps)?x.steps:[]).map(str).filter(Boolean),
      link:/^#[A-Za-z0-9_-]+$/.test(str(x.link))?str(x.link):'',
      action:str(x.action),group:GL[x.group]?x.group:''};
    it.ph=[it.question].concat(it.phrases).map(function(p){return {t:toks(p),s:toks(p).join(' ')}}).filter(function(p){return p.t.length});
    it.bag={};it.ph.forEach(function(p){p.t.forEach(function(t){it.bag[t]=1})});
    toks(it.answer).forEach(function(t){it.weak=it.weak||{};it.weak[t]=1});
    Object.keys(it.bag).forEach(function(t){df[t]=(df[t]||0)+1});
    byId[it.id]=it;list.push(it);
  });
  var n=list.length,idf={},max=Math.log(1+Math.max(1,n));
  Object.keys(df).forEach(function(t){idf[t]=Math.log(1+n/df[t])});
  cache={src:a,len:a.length,list:list,byId:byId,vocab:Object.keys(df),df:df,idf:idf,max:max};
  return cache;
}
function resolve(t,C){
  if(C.df[t])return t;
  var best=null,bd=9,i,v;
  if(t.length>=4)for(i=0;i<C.vocab.length;i++){
    v=C.vocab[i];
    if(v.length>=4&&Math.abs(v.length-t.length)<=3&&(v.indexOf(t)===0||t.indexOf(v)===0)){var dd=Math.abs(v.length-t.length);if(dd<bd){bd=dd;best=v}}
  }
  if(best)return best;
  if(t.length<4)return null;
  var max=t.length>=7?2:1;bd=max+1;
  for(i=0;i<C.vocab.length;i++){v=C.vocab[i];if(v.length<4)continue;var d=dist(t,v,max);if(d<bd){bd=d;best=v}}
  if(best)return best;
  /* A misspelled synonym, such as "employe" or "supervisr". */
  Object.keys(SYN).forEach(function(k){if(k.length>=5&&C.df[SYN[k]]){var d=dist(t,k,max);if(d<bd){bd=d;best=SYN[k]}}});
  return best;
}
function natural(q){return /\?\s*$/.test(String(q))||words(q).length>=4}
/* A hand-crafted object walkthrough (BOOK.objectIntent) shown with the quick card schema. */
function objectCard(q){
  if(typeof B.objectIntent!=='function')return null;
  var c=null;try{c=B.objectIntent(q)}catch(e){c=null}
  if(!c||typeof c.id!=='string'||!/^o-[a-z0-9-]+$/.test(c.id)||!str(c.title))return null;
  var path=(Array.isArray(c.path)?c.path:[]).map(str).filter(Boolean);
  var steps=(Array.isArray(c.steps)?c.steps:[]).map(str).filter(Boolean);
  if(str(c.check))steps.push('Check: '+str(c.check));
  var also=/^#[A-Za-z0-9_-]+$/.test(str(c.link))&&str(c.link)!=='#'+c.id?str(c.link):'';
  return {id:c.id,question:str(c.title),group:'find',object:true,conditional:!!c.conditional,
    answer:[str(c.goal),path.length?'Path: '+path.join(' → ')+'.':'',c.conditional?'Confirm each link in your Workday environment before using it.':''].filter(Boolean).join(' '),
    steps:steps,link:'#'+c.id,action:'Open the object walkthrough',also:also,source:str(c.source)};
}
/* A specific object walkthrough wins unless the reader typed an exact quick-answer question. */
function choose(q){
  var m=match(q),oc=objectCard(q),lead=m.length&&m[0].strong?m[0]:null;
  var exact=lead&&lead.item.question.toLowerCase()===String(q||'').trim().toLowerCase();
  if(oc&&!exact)return {top:oc,legacy:false,rest:m};
  if(lead)return {top:lead.item,legacy:true,rest:m.slice(1)};
  return {top:null,legacy:false,rest:m};
}
function match(q){
  var C=items(),qt=toks(q);
  if(!qt.length||!C.list.length)return [];
  var res=qt.map(function(t){return resolve(t,C)}),qs=String(res.filter(Boolean).join(' '));
  var known={},qW=0,half=Math.max(1,C.list.length/2);
  res.forEach(function(v){if(v)known[v]=1;qW+=v?C.idf[v]:C.max});
  var out=[];
  C.list.forEach(function(it){
    var mq=res.filter(function(v){return v&&it.bag[v]});
    if(!mq.length)return;
    if(!mq.some(function(v){return C.df[v]<=half}))return;
    var qc=mq.reduce(function(s,v){return s+C.idf[v]},0)/qW,best=0,pc=0;
    it.ph.forEach(function(p){
      var tot=0,hit=0;p.t.forEach(function(t){tot+=C.idf[t];if(known[t])hit+=C.idf[t]});
      var c=tot?hit/tot:0,s=0.5*c+0.5*qc;
      if(p.s===qs){s=1;c=1}
      if(s>best){best=s;pc=c}
    });
    /* Confident only when most of the question and most of one known phrase agree. */
    if(best>=0.34)out.push({item:it,score:best,strong:best>=0.6&&pc>=0.5&&qc>=0.35});
  });
  out.sort(function(a,b){return b.score-a.score||a.item.question.length-b.item.question.length});
  return out;
}

/* ---------- home ---------- */
var QS={q:'',group:'',sel:'',all:false,hideTop:false,focus:'',status:''};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var annotate=function(){};
function $(s,r){return (r||document).querySelector(s)}

function home(){
  return '<section class="qhome" aria-labelledby="quickHeading">'+
    '<h1 id="quickHeading">What do you need help with?</h1>'+
    '<p class="qlead">Ask in your own words. You do not need to know any Workday terms.</p>'+
    '<form id="quickForm" class="qform" role="search" novalidate>'+
      '<label for="quickQuery" class="vh">Your question</label>'+
      '<input id="quickQuery" type="search" autocomplete="off" spellcheck="true" enterkeyhint="search" placeholder="For example: why is my report column empty?" aria-describedby="quickStatus">'+
      '<button type="submit" class="on" id="quickAsk">Ask</button>'+
    '</form>'+
    '<div class="qsamples" id="quickSampleBox"><span class="note" id="quickSamplesLbl">Try:</span><div id="quickSamples" class="chips" role="group" aria-labelledby="quickSamplesLbl"></div></div>'+
    '<div id="quickIntents" class="qintents" role="group" aria-label="Or choose what you want to do">'+
      GROUPS.map(function(g){return '<button type="button" class="qi" data-intent="'+g[0]+'" aria-pressed="false"><b>'+esc(g[1])+'</b><span>'+esc(g[2])+'</span></button>'}).join('')+
    '</div>'+
    '<p class="note qmap"><a href="#objects"><b>Object map</b></a>: see how one record leads to another, for example from a staffing event to Priya (E1001) and her additional jobs.</p>'+
    '<p id="quickStatus" class="note qstatus" role="status" aria-live="polite"></p>'+
    '<div id="quickResults">'+
      '<div id="quickAnswer" hidden></div>'+
      '<div id="quickListBox" hidden><h2 class="qh" id="quickListHead"></h2><ul id="quickList" class="qlist"></ul><div class="row" id="quickListMore"></div></div>'+
      '<div id="quickFallback" class="qfb" hidden></div>'+
    '</div>'+
  '</section>';
}
function samples(C){
  if(!C.list.length)return FALLBACK_SAMPLES;
  var out=[];
  GROUPS.forEach(function(g){
    var it=C.list.filter(function(x){return x.group===g[0]}).sort(function(a,b){return a.question.length-b.question.length})[0];
    if(it&&it.question.length<=60)out.push(it.question);
  });
  return out.length?out:C.list.slice(0,4).map(function(x){return x.question});
}
function popular(C){
  /* Interleave groups so the first few questions cover every need. */
  var lists=GROUPS.map(function(g){return C.list.filter(function(x){return x.group===g[0]})}),out=[],i=0,more=true;
  while(more){more=false;lists.forEach(function(l){if(l[i]){out.push(l[i]);more=true}});i++}
  C.list.forEach(function(x){if(!x.group)out.push(x)});
  return out;
}
function itemBtn(it){
  return '<li><button type="button" class="qitem" data-qid="'+esc(it.id)+'"><span>'+esc(it.question)+'</span>'+
    (it.group?'<span class="b">'+esc(GL[it.group][1])+'</span>':'')+'</button></li>';
}
function card(it,kicker){
  var g=GL[it.group],link=it.link||(g?g[3]:'#library'),action=it.action||(g?g[4]:'Search all notes');
  return '<article class="qcard" id="quickCard" data-qid="'+esc(it.id)+'" aria-labelledby="quickTitle">'+
    '<p class="qkick">'+esc(kicker)+'</p>'+
    '<h2 id="quickTitle" tabindex="-1">'+esc(it.question)+'</h2>'+
    (it.answer?'<p class="qans">'+esc(it.answer)+'</p>':'')+
    '<div class="qnext"><span class="qnl">Your next step</span><a id="quickNext" class="qbtn" href="'+esc(link)+'">'+esc(action)+' <span aria-hidden="true">→</span></a></div>'+
    (it.also?'<p class="note">Then build it: <a href="'+esc(it.also)+'">open the matching lesson</a>.</p>':'')+
    (it.object&&it.source?'<p class="note">Source: '+esc(it.source)+'</p>':'')+
    (it.steps.length?'<details id="quickSteps" class="qsteps"><summary>Show the steps ('+it.steps.length+')</summary><ol>'+it.steps.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol></details>':'')+
    '<div class="row qctl"><button type="button" id="quickBack">← Back to questions</button><button type="button" id="quickCopy">Copy link</button><button type="button" id="quickReset">Start over</button></div>'+
  '</article>';
}
function fallback(q){
  var res=q&&B.search?B.search(q).slice(0,3):[];
  return '<p><b>No quick answer fits “'+esc(q)+'” yet.</b> We would rather not guess.</p>'+
    (res.length?'<p class="note">'+(res.partial?'Notes that match some of your words:':'Closest notes:')+'</p><ul class="qfbl">'+res.map(function(d){
      return '<li><a href="#'+esc(d.id)+'">'+esc(d.title)+'</a></li>'}).join('')+'</ul>':'<p class="note">Try fewer or simpler words, or choose one of the four options above.</p>')+
    '<div class="row"><button type="button" id="quickSearchAll">Search all notes for “'+esc(q.length>40?q.slice(0,40)+'…':q)+'”</button></div>';
}
function paint(root){
  var C=items(),ans=$('#quickAnswer',root),box=$('#quickListBox',root),head=$('#quickListHead',root),ul=$('#quickList',root),
      more=$('#quickListMore',root),fb=$('#quickFallback',root),st=$('#quickStatus',root);
  root.querySelectorAll('.qi').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.intent===QS.group))});
  $('#quickSampleBox',root).hidden=!!(QS.q||QS.sel||QS.group);
  $('#quickSamples',root).innerHTML=samples(C).map(function(s){return '<button type="button" class="chip" data-sample="'+esc(s)+'">'+esc(s)+'</button>'}).join('');
  ans.hidden=true;ans.innerHTML='';box.hidden=true;ul.innerHTML='';more.innerHTML='';fb.hidden=true;fb.innerHTML='';
  var status=QS.status;QS.status='';
  var list=[],top=null,kicker='',heading='';
  if(QS.sel){
    var it=C.byId[QS.sel];
    if(it){top=it;kicker='Quick answer'}
    else status='That quick answer is not available here yet. Ask in your own words or choose an option below.';
  }else if(QS.q){
    var ch=choose(QS.q),m=ch.rest;
    if(ch.top&&!QS.hideTop){top=ch.top;kicker=ch.legacy?'Best match for your question':'Best match: object walkthrough'}
    else m=match(QS.q);
    list=m.map(function(x){return x.item});
    heading=top?'Other close questions':'Did you mean one of these?';
    if(!top&&!list.length){fb.innerHTML=fallback(QS.q);fb.hidden=false;status=status||'No close quick answer. Showing other ways to search.'}
    else status=status||(top?'Best match: '+top.question:list.length+(list.length===1?' question matches.':' questions match.'));
  }else if(QS.group){
    list=C.list.filter(function(x){return x.group===QS.group});
    heading=GL[QS.group][1]+': pick a question';
    status=status||list.length+' questions about '+GL[QS.group][1].toLowerCase()+'.';
  }else{
    list=popular(C);heading='Common questions';
    if(!C.list.length)status=status||'Quick answers are not loaded. Use the four choices above or the search box at the top.';
  }
  if(top){ans.innerHTML=card(top,kicker);ans.hidden=false;annotate(ans)}
  if(list.length&&!QS.sel){
    var lim=QS.all?list.length:Math.min(list.length,QS.q?4:FEW);
    head.textContent=heading;
    ul.innerHTML=list.slice(0,lim).map(itemBtn).join('');
    if(list.length>FEW)more.innerHTML='<button type="button" id="quickMore" aria-expanded="'+QS.all+'">'+(QS.all?'Show fewer questions':'Show all '+list.length+' questions')+'</button>';
    if(QS.group)more.innerHTML+='<a href="'+GL[QS.group][3]+'">'+esc(GL[QS.group][4])+' →</a>';
    if(QS.q&&!top)more.innerHTML+='<button type="button" id="quickSearchAll">Not these? Search all notes</button>';
    box.hidden=false;
  }else if(QS.group&&!QS.sel){
    head.textContent=GL[QS.group][1];
    more.innerHTML='<a class="qbtn" href="'+GL[QS.group][3]+'">'+esc(GL[QS.group][4])+' →</a>';
    box.hidden=false;
  }
  st.textContent=status;
}
function setHash(h){if(location.hash!==h)location.hash=h;else window.dispatchEvent(new HashChangeEvent('hashchange'))}
function bind(root,opts){
  opts=opts||{};
  if(opts.esc)esc=opts.esc;
  if(opts.annotate)annotate=opts.annotate;
  QS.sel=opts.sel||'';
  if(QS.sel)QS.focus='title';
  var input=$('#quickQuery',root);
  input.value=QS.q;
  paint(root);
  if(root.dataset.qbound)return;
  root.dataset.qbound='1';
  var timer=null;
  root.addEventListener('input',function(ev){
    if(ev.target.id!=='quickQuery')return;
    clearTimeout(timer);
    timer=setTimeout(function(){
      QS.q=ev.target.value.trim();QS.hideTop=false;QS.all=false;
      if(QS.q)QS.group='';
      if(QS.sel){QS.sel='';if(/^#q-/.test(location.hash))history.replaceState(null,'','#start')}
      paint(root);
    },120);
  });
  root.addEventListener('submit',function(ev){
    if(ev.target.id!=='quickForm')return;
    ev.preventDefault();clearTimeout(timer);
    var v=$('#quickQuery',root).value.trim();QS.q=v;QS.hideTop=false;
    if(!v){$('#quickQuery',root).focus();return}
    var ch=choose(v);
    if(ch.top&&ch.legacy){setHash('#'+ch.top.id);return}
    if(QS.sel&&/^#q-/.test(location.hash))history.replaceState(null,'','#start');
    QS.sel='';paint(root);
    if(ch.top){var tt=$('#quickTitle',root);if(tt){tt.focus();return}}
    var f=$('#quickList .qitem',root)||$('#quickFallback a,#quickSearchAll',root);
    if(f)f.focus();
  });
  root.addEventListener('keydown',function(ev){
    if(ev.key==='Escape'&&ev.target.id==='quickQuery'){ev.preventDefault();reset(root,false)}
  });
  root.addEventListener('click',function(ev){
    var t=ev.target.closest('button');
    if(!t||!$('.qhome',root)||!$('.qhome',root).contains(t))return;
    var d=t.dataset;
    if(d.sample){QS.q=d.sample;QS.group='';QS.sel='';QS.hideTop=false;QS.all=false;$('#quickQuery',root).value=d.sample;paint(root);
      var c=$('#quickTitle',root)||$('#quickList .qitem',root)||$('#quickQuery',root);c.focus();return}
    if(d.intent){
      var on=QS.group!==d.intent;
      QS.group=on?d.intent:'';QS.q='';QS.all=false;$('#quickQuery',root).value='';
      if(on&&!items().list.some(function(x){return x.group===d.intent})){location.hash=GL[d.intent][3];return}
      if(QS.sel){QS.sel='';QS.focus='';setHash('#start');return}
      paint(root);return;
    }
    if(d.qid){QS.from=d.qid;setHash('#'+d.qid);return}
    switch(t.id){
      case 'quickMore':QS.all=!QS.all;paint(root);var mb=$('#quickMore',root);if(mb)mb.focus();break;
      case 'quickBack':
        QS.focus='list';QS.hideTop=true;
        if(QS.sel){QS.sel='';setHash('#start')}else{paint(root);focusAfter(root)}
        break;
      case 'quickReset':reset(root,true);break;
      case 'quickCopy':
        var id=($('#quickCard',root)||{}).dataset.qid;
        if(id&&window.copyText)window.copyText(location.href.split('#')[0]+'#'+id,t);break;
      case 'quickSearchAll':
        /* Defer until the page-wide click handler has closed the old dropdown. */
        var g=document.getElementById('q'),v=QS.q;
        if(g)setTimeout(function(){g.value=v;g.focus();g.dispatchEvent(new Event('input',{bubbles:true}))},0);
        break;
    }
  });
}
function reset(root,hash){
  QS.q='';QS.group='';QS.all=false;QS.hideTop=false;QS.from='';QS.focus='input';
  var i=$('#quickQuery',root);if(i)i.value='';
  if(QS.sel||/^#q-/.test(location.hash)){QS.sel='';setHash('#start');return}
  if(hash&&location.hash&&location.hash!=='#start'){setHash('#start');return}
  paint(root);focusAfter(root);
}
function focusAfter(root){
  root=root||document.getElementById('v-start');
  var f=QS.focus;QS.focus='';
  if(!root||!f)return;
  var el=null;
  if(f==='title')el=$('#quickTitle',root);
  else if(f==='list')el=(QS.from&&root.querySelector('.qitem[data-qid="'+QS.from+'"]'))||$('#quickList .qitem',root)||$('#quickQuery',root);
  else if(f==='input')el=$('#quickQuery',root);
  if(el){el.focus({preventScroll:f!=='title'});if(f==='title')el.scrollIntoView({block:'start'})}
}

B.quick={groups:GROUPS,items:function(){return items().list},match:match,natural:natural,choose:choose,tokens:toks,home:home,bind:bind,afterShow:function(){focusAfter()}};
})(BOOK);
