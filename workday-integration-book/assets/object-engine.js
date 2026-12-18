/* Object explorer engine.
   Reads BOOK.objectEdges, BOOK.objectCases and BOOK.fieldPaths. Loaded after the data files
   and before assets/objects.js.
   Routes follow only explicit, directed edges. Nothing is inferred from similar words.
   Views, screens and file labels may end a route but never carry it further. */
(function(B){
  'use strict';
  const MAX_HOPS=3, MAX_ROUTES=400;
  const arr=x=>Array.isArray(x)?x:[];
  const key=s=>String(s||'').toLowerCase().replace(/[’‘`]/g,"'").replace(/\s+/g,' ').trim();

  /* ---------- words ---------- */
  // Plain filler. Removed from topics but kept while reading starting-object phrases.
  const STOP=new Set(('a an the of to for in on at by with and or is are was be been my me i we you your our it its this that these those '+
    'how do does did can could would should will get got getting find finding show showing give pull fetch bring want wanted need needs '+
    'from into via what which where who whom when there their as all any some please use using data value values field fields info information '+
    'detail details report reports build building create make each per like about also just only then than so if way ways bo pbo rbo business object objects '+
    'tenant workday custom calculated cf').split(' '));
  // Topic words too general to prove a specific intent on their own.
  const GENERIC=new Set('list lists record records row rows column columns thing things one two many latest current all every'.split(' '));
  // A compact synonym table. Applied to the query and the index in the same way.
  const SYN={extra:'additional',secondary:'additional',concurrent:'additional',multiple:'additional',addl:'additional',
    terminate:'termination',terminated:'termination',terminating:'termination',leaver:'termination',separation:'termination',
    departure:'termination',offboarding:'termination',employee:'worker',emp:'worker',ee:'worker',wrkr:'worker',
    mail:'email',boss:'manager',supervisor:'manager',salary:'pay',paycheck:'pay',payslip:'pay',
    dependant:'dependent',kid:'child',children:'child',reimbursement:'reimburse',reimbursed:'reimburse'};
  // Object names and short aliases. Single generic words only count after a starting phrase.
  const ALIAS={
    'Worker':['worker','employee'],
    'Staffing Event':['staffing event','staffing transaction','staffing process','staffing bp'],
    'Case':['case','hr case','help case'],
    'Payroll Result':['payroll result','pay result','payroll run result'],
    'Payment History':['payment history'],
    'Worker History':['worker history','employee history'],
    'Expense Report':['expense report'],
    'Position':['position'],
    'Job':['job']
  };
  const ANYWHERE=new Set(['worker','case']); // distinctive single words that name an object without a cue
  const NOT_CASE=new Set(['use','test','in','edge','worst','best','upper','lower','camel','just','any','each','this','that','which']);
  const HEAD=new Set(['history','event','result','report','line','plan','profile','entry','block','election','assignment','organization','requisition','application','family','classification']);
  // Starting-object phrases. 3 = stated as the business object, 2 = plain "from".
  const CUES=[
    [['primary','business','object','is'],3],[['primary','business','object'],3],[['from','business','object'],3],
    [['my','pbo','is'],3],[['my','bo','is'],3],[['pbo','is'],3],[['bo','is'],3],[['from','pbo'],3],[['from','bo'],3],[['on','bo'],3],[['on','pbo'],3],
    [['starting','on'],3],[['starting','from'],3],[['starting','at'],3],[['start','on'],3],[['start','from'],3],[['start','at'],3],
    [['standing','on'],3],[['pbo'],3],[['from'],2]
  ];
  const FILL=new Set(['the','a','an','my','is','bo','pbo','business','object','primary','of','as','called','named','with','this','that','our','your','each']);
  const CUEWORDS=new Set(['from','bo','pbo','rbo','starting','start','standing','primary','business','object','is','my','on','at']);

  function stem(w){
    if(w.length>4&&/ies$/.test(w))return w.slice(0,-3)+'y';
    if(w.length>4&&/(ss|x|ch|sh)es$/.test(w))return w.slice(0,-2);
    if(w.length>3&&/s$/.test(w)&&!/(ss|us|is)$/.test(w))return w.slice(0,-1);
    return w;
  }
  function words(s){
    return key(s).replace(/e-mail/g,'email').replace(/'s\b/g,'').replace(/([a-z])\1{2,}/g,'$1$1')
      .split(/[^a-z0-9]+/).filter(Boolean);
  }
  const norm=w=>{const s=stem(w);return SYN[w]||SYN[s]||s};
  const toks=s=>words(s).map(norm);

  // Optimal string alignment distance with an early cut-off.
  function dist(a,b,max){
    if(Math.abs(a.length-b.length)>max)return max+1;
    const m=a.length,n=b.length;let p2=null,p=[],c;
    for(let j=0;j<=n;j++)p[j]=j;
    for(let i=1;i<=m;i++){
      c=[i];let low=i;
      for(let j=1;j<=n;j++){
        const cost=a[i-1]===b[j-1]?0:1;
        let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+cost);
        if(p2&&i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);
        c[j]=v;if(v<low)low=v;
      }
      if(low>max)return max+1;
      p2=p;p=c;
    }
    return p[n];
  }

  // Deduplicate exact (from, via, to) edges contributed by separate object data files.
  if(Array.isArray(B.objectEdges)){
    const seen=new Set();
    B.objectEdges=B.objectEdges.filter(e=>{
      if(!e||!e.from||!e.to||!e.via)return true;
      const s=e.from+'|'+e.via+'|'+e.to;
      if(seen.has(s))return false;
      seen.add(s);return true;
    });
  }

  /* ---------- index (rebuilt only when the data changes) ---------- */
  let IX=null, SIG='';
  const ORIGINS=[];
  B.objectOrigins=ORIGINS;

  const labelName=s=>/\((file|view|screen)\)|\bview\b|\bscreen\b|\bfile\b/i.test(String(s||''));
  const labelEdge=e=>labelName(e.to)||/\bview\b|\bscreen\b|\(file\)|\bfile\b/i.test(String(e.via||''));

  function weigh(map,text,w){
    for(const t of toks(text)){if(t.length<2||STOP.has(t))continue;if((map.get(t)||0)<w)map.set(t,w)}
  }
  function index(){
    const edges=arr(B.objectEdges).filter(e=>e&&e.from&&e.to);
    const cases=arr(B.objectCases).filter(c=>c&&c.id&&c.from);
    const fields=arr(B.fieldPaths).filter(f=>f&&f.id&&f.from&&Array.isArray(f.path));
    const sig=edges.length+'|'+cases.length+'|'+fields.length;
    if(IX&&sig===SIG)return IX;
    SIG=sig;
    // Canonical names: every edge end, case start and field start.
    const canon=new Map();
    const add=n=>{const k=key(n);if(k&&!canon.has(k))canon.set(k,String(n).trim())};
    edges.forEach(e=>{add(e.from);add(e.to)});cases.forEach(c=>add(c.from));fields.forEach(f=>add(f.from));
    ORIGINS.length=0;
    ORIGINS.push(...[...canon.values()].sort((a,b)=>a==='Worker'?-1:b==='Worker'?1:a.localeCompare(b)));
    // Object aliases as token sequences.
    const aliases=[];
    const alias=(name,phrase)=>{
      const t=toks(phrase);if(!t.length)return;
      aliases.push({name,t,anywhere:t.length>1||ANYWHERE.has(t[0])});
    };
    for(const name of ORIGINS){alias(name,name);for(const a of ALIAS[name]||[])alias(name,a)}
    for(const name in ALIAS)if(!canon.has(key(name)))for(const a of ALIAS[name])alias(name,a);
    aliases.sort((a,b)=>b.t.length-a.t.length);
    // Outgoing edges by origin.
    const out=new Map();
    edges.forEach(e=>{const k=key(e.from);if(!out.has(k))out.set(k,[]);out.get(k).push(e)});
    // Fields by origin.
    const byFrom=new Map();
    fields.forEach(f=>{const k=key(f.from);if(!byFrom.has(k))byFrom.set(k,[]);byFrom.get(k).push(f)});
    // Weighted words for cases and fields.
    const caseIx=new Map(cases.map(c=>{
      const m=new Map();
      weigh(m,String(c.id).replace(/^o-/,''),3);weigh(m,c.title,3);weigh(m,c.aliases,3);weigh(m,c.goal,2);
      weigh(m,arr(c.path).slice(1).join(' '),2);weigh(m,c.from,2);
      return [c,m];
    }));
    const fieldIx=new Map(fields.map(f=>{
      const m=new Map();
      weigh(m,String(f.id).replace(/^f-(people-|ops-)?/,''),2);weigh(m,f.title,3);weigh(m,f.aliases,2);weigh(m,f.path.slice(1).join(' '),3);
      return [f,m];
    }));
    // Vocabulary for typo repair.
    const vocab=new Set([...STOP,...CUEWORDS,...Object.keys(SYN),...Object.values(SYN)]);
    const learn=s=>toks(s).forEach(t=>vocab.add(t));
    aliases.forEach(a=>a.t.forEach(t=>vocab.add(t)));
    caseIx.forEach(m=>m.forEach((_,t)=>vocab.add(t)));
    fieldIx.forEach(m=>m.forEach((_,t)=>vocab.add(t)));
    edges.forEach(e=>learn(e.via));
    arr(B.reports).forEach(r=>{if(r){learn(r.title);learn(r.aliases)}});
    // Title words per case, used to prefer the case the question describes most closely.
    const titleIx=new Map(cases.map(c=>[c,[...new Set(toks(c.title).filter(t=>t.length>1&&!STOP.has(t)))]]));
    const caseOrigins=new Set(cases.map(c=>key(c.from)));
    const aliasWords=new Set();aliases.forEach(a=>a.t.forEach(t=>aliasWords.add(t)));
    IX={edges,cases,fields,canon,aliases,out,byFrom,caseIx,fieldIx,titleIx,caseOrigins,aliasWords,vocab:[...vocab],vset:vocab,fix:new Map()};
    return IX;
  }

  function repair(t,ix){
    if(t.length<5||/\d/.test(t)||ix.vset.has(t))return t; // short words such as "cash" stay as typed
    if(ix.fix.has(t))return ix.fix.get(t);
    // Closest word wins. On equal distance an object-name word wins; any other tie leaves the word alone.
    const max=t.length>=7?2:1;let best=t,bd=max+1,bp=2,tie=false;
    for(const v of ix.vocab){
      if(v.length<3)continue;
      const d=dist(t,v,max);
      if(d>max)continue;
      const p=ix.aliasWords.has(v)?0:1;
      if(d<bd||(d===bd&&p<bp)){bd=d;bp=p;best=v;tie=false}
      else if(d===bd&&p===bp&&v!==best)tie=true;
    }
    const r=bd<=max&&!tie?best:t;
    ix.fix.set(t,r);return r;
  }

  /* ---------- query reading ---------- */
  function canonical(name,ix){
    if(!name)return '';
    const k=key(name);
    if(ix.canon.has(k))return ix.canon.get(k);
    for(const a of ix.aliases)if(a.t.join(' ')===toks(name).join(' '))return a.name;
    return '';
  }
  function aliasAt(t,i,ix,cued){
    for(const a of ix.aliases){
      if(!cued&&!a.anywhere)continue;
      let ok=true;for(let j=0;j<a.t.length;j++)if(t[i+j]!==a.t[j]){ok=false;break}
      if(!ok)continue;
      if(a.t.length===1&&a.t[0]==='case'&&!cued&&i>0&&NOT_CASE.has(t[i-1]))continue;
      if(a.t.length===1&&a.t[0]==='job'&&i>0&&t[i-1]==='additional')continue;
      return a;
    }
    return null;
  }
  function parse(query){
    const ix=index();
    const raw=words(query);
    const t=raw.map(w=>norm(repair(norm(w),ix)));
    const used=new Array(t.length).fill(false);
    const mentions=[];let unknown=false;
    // 1. Starting-object phrases.
    for(let i=0;i<t.length;i++){
      if(used[i])continue;
      const cue=CUES.find(([c])=>c.every((w,j)=>t[i+j]===w));
      if(!cue)continue;
      let j=i+cue[0].length;
      while(j<t.length&&FILL.has(t[j]))j++;
      if(j>=t.length)continue;
      const a=aliasAt(t,j,ix,true);
      if(a&&!(a.t.length===1&&HEAD.has(t[j+1])&&!ix.canon.has(key(a.t[0]+' '+t[j+1])))){
        for(let k=i;k<j+a.t.length;k++)used[k]=true;
        mentions.push({name:a.name,strength:cue[1],at:i});
        i=j+a.t.length-1;
      }else if(cue[0].some(w=>w==='bo'||w==='pbo'||w==='object')){
        // "from bo <something unknown>": remember it so no other object is silently chosen.
        unknown=true;for(let k=i;k<j;k++)used[k]=true;
      }
    }
    // 2. Bare object names.
    for(let i=0;i<t.length;i++){
      if(used[i])continue;
      const a=aliasAt(t,i,ix,false);
      if(!a)continue;
      for(let k=i;k<i+a.t.length;k++)used[k]=true;
      mentions.push({name:a.name,strength:1,at:i});
      i+=a.t.length-1;
    }
    // 3. Decide the starting object. Ties between different objects stay ambiguous.
    let origin='',strength=0,ambiguous=false;
    const top=Math.max(0,...mentions.map(m=>m.strength));
    if(top>=2){
      const names=[...new Set(mentions.filter(m=>m.strength===top).map(m=>m.name))];
      if(names.length===1){origin=names[0];strength=top}else ambiguous=true;
    }else if(top===1){
      const names=[...new Set(mentions.map(m=>m.name))];
      const other=names.filter(n=>n!=='Worker');
      if(names.length===1){origin=names[0];strength=1}
      else if(other.length===1){origin=other[0];strength=1}
      else ambiguous=true;
    }
    if(unknown&&strength<3){origin='';strength=0;ambiguous=true}
    const topic=[...new Set(t.filter((w,i)=>!used[i]&&w.length>1&&!STOP.has(w)&&!mentions.some(m=>m.at===i)))];
    const objectWords=new Set();
    mentions.forEach(m=>toks(m.name).forEach(w=>objectWords.add(w)));
    const topicOnly=topic.filter(w=>!objectWords.has(w));
    return {tokens:t,origin,strength,ambiguous,unknownOrigin:unknown,mentions:[...new Set(mentions.map(m=>m.name))],
      topic:topicOnly,specific:topicOnly.filter(w=>!GENERIC.has(w))};
  }
  B.parseObjectQuery=q=>{const p=parse(q||'');return Object.assign({},p,{tokens:p.tokens.slice(),mentions:p.mentions.slice(),topic:p.topic.slice()})};

  function hit(m,w){
    if(m.has(w))return m.get(w);
    if(w.length<4)return 0;
    let best=0;
    m.forEach((v,k)=>{if(k.length>=4&&(k.startsWith(w)||w.startsWith(k))&&v*0.6>best)best=v*0.6});
    return best;
  }
  function score(m,words){
    let s=0,n=0;
    for(const w of words){const h=hit(m,w);if(h){s+=h;n++}}
    return {s,n};
  }

  /* ---------- cases ---------- */
  function rankCases(query,from){
    const ix=index();
    const q=parse(query||'');
    const pick=canonical(from,ix)||(from?String(from).trim():'');
    let list=ix.cases;
    if(q.unknownOrigin)return {q,list:[]}; // "from bo <unknown>" never falls back to another object
    // Plain "from <sub-object>" where no case starts from that object (e.g. "from job history")
    // is a topic phrase rather than a conflicting starting-object filter.
    const hasCasesForOrigin=!!(q.origin&&ix.caseOrigins.has(key(q.origin)));
    const hardOrigin=!!(q.origin&&(q.strength>=3||(q.strength===2&&hasCasesForOrigin)));
    if(pick){
      if(hardOrigin&&key(q.origin)!==key(pick))return {q,list:[]};
      list=list.filter(c=>key(c.from)===key(pick));
    }else if(hardOrigin){
      list=list.filter(c=>key(c.from)===key(q.origin));
    }
    const activeOrigin=pick||(hardOrigin?q.origin:'');
    let words=q.topic.slice();
    // Non-case-origin mentions (e.g. "job history") and mentions when no topic words remain
    // (e.g. "payment history" from Worker) belong to the search topic.
    if(q.mentions.length){
      const extra=q.mentions.filter(n=>!ix.caseOrigins.has(key(n))||(!words.length&&(!activeOrigin||key(n)!==key(activeOrigin))))
        .flatMap(n=>toks(n)).filter(w=>w.length>1&&!STOP.has(w));
      for(const w of extra)if(!words.includes(w))words.push(w);
    }
    // A bare object name such as "payment history" is itself the topic.
    if(!words.length&&q.mentions.length&&(!hardOrigin||pick)){
      words=[...new Set(q.mentions.flatMap(n=>toks(n)).filter(w=>w.length>1&&!STOP.has(w)))];
    }
    if(!words.length){
      if(!String(query||'').trim())return {q,list:pick?list.map(c=>({c,s:0,n:0})):[]};
      if(pick||hardOrigin||q.origin)return {q,list:list.filter(c=>pick||key(c.from)===key(q.origin)).map(c=>({c,s:0,n:0}))};
      if(q.mentions.length)return {q,list:list.filter(c=>q.mentions.some(n=>key(n)===key(c.from))).map(c=>({c,s:0,n:0}))};
      return {q,list:[]};
    }
    const need=Math.max(1,Math.ceil(words.length/2));
    const qset=new Set(q.tokens);
    const out=[];
    list.forEach((c,i)=>{
      const m=ix.caseIx.get(c);
      const r=score(m,words);
      if(r.n<need)return;
      let s=r.s+r.n*2;
      if(r.n===words.length)s+=4;
      const tw=ix.titleIx.get(c)||[];
      if(tw.length)s+=4*tw.filter(w=>qset.has(w)).length/tw.length;
      if(!pick&&q.origin&&key(c.from)===key(q.origin))s+=q.strength===1?(q.origin==='Worker'?2:4):0;
      if(!pick&&!q.origin&&q.mentions.some(n=>key(n)===key(c.from)))s+=2;
      out.push({c,s,n:r.n,i});
    });
    out.sort((a,b)=>b.s-a.s||a.i-b.i);
    return {q,list:out};
  }
  B.findObjectCases=function(query,from){
    return rankCases(query||'',from||'').list.map(x=>x.c);
  };

  /* ---------- routes to fields ---------- */
  function routes(from,ix){
    const start=key(from);
    const done=[{node:start,edges:[]}];
    let level=[{node:start,edges:[],seen:new Set([start])}];
    for(let hop=0;hop<MAX_HOPS&&level.length&&done.length<MAX_ROUTES;hop++){
      const next=[];
      for(const r of level){
        if(r.edges.length&&labelEdge(r.edges[r.edges.length-1]))continue; // a view or file ends the route
        for(const e of ix.out.get(r.node)||[]){
          const to=key(e.to);
          if(r.seen.has(to))continue; // no cycles, including self links
          const nr={node:to,edges:r.edges.concat([e]),seen:new Set(r.seen).add(to)};
          done.push(nr);next.push(nr);
          if(done.length>=MAX_ROUTES)break;
        }
        if(done.length>=MAX_ROUTES)break;
      }
      level=next;
    }
    return done;
  }
  B.findObjectPaths=function(from,query){
    const ix=index();
    const q=parse(query||'');
    let start=canonical(from,ix)||(from?String(from).trim():'');
    // A stated starting object never gets silently swapped for another one.
    if(start&&q.strength>=2&&q.origin&&key(q.origin)!==key(start))return [];
    if(start&&q.unknownOrigin)return [];
    if(!start&&q.origin&&q.strength>=2)start=q.origin;
    const words=q.topic.length?q.topic:[];
    const extra=q.mentions.filter(n=>!start||key(n)!==key(start)).flatMap(n=>toks(n));
    const res=[];
    const consider=(edges,f,hops)=>{
      const unknown=edges.some(e=>e.kind==='unknown');
      const conditional=!!f.conditional||unknown||edges.some(e=>e.conditional||labelEdge(e));
      if(!words.length){
        if(!String(query||'').trim()&&hops===0)res.push({edges,field:f,conditional,unknown,s:0,n:0,hops});
        return;
      }
      const m=ix.fieldIx.get(f);const r=score(m,words);
      const need=Math.max(1,Math.ceil(words.length/2));
      if(r.n<need)return;
      const b=score(m,extra).s;
      res.push({edges,field:f,conditional,unknown,s:r.s+b*0.5+(r.n===words.length?4:0),n:r.n,hops});
    };
    if(!start){
      if(!words.length||q.unknownOrigin||q.ambiguous)return [];
      ix.fields.forEach(f=>consider([],f,0));
    }else{
      for(const r of routes(start,ix))
        for(const f of ix.byFrom.get(r.node)||[])consider(r.edges,f,r.edges.length);
      if(!words.length&&String(query||'').trim()&&q.origin&&key(q.origin)===key(start))
        for(const f of ix.byFrom.get(key(start))||[])res.push({edges:[],field:f,conditional:!!f.conditional,unknown:false,s:0,n:0,hops:0});
    }
    res.sort((a,b)=>b.n-a.n||b.s-a.s||a.hops-b.hops||(a.conditional-b.conditional));
    return res.map(x=>({edges:x.edges,field:x.field,conditional:x.conditional,unknown:x.unknown}));
  };

  /* ---------- confident intent ---------- */
  B.objectIntent=function(query){
    if(!String(query||'').trim())return null;
    const ix=index();
    const {q,list}=rankCases(query,'');
    if(!q.origin||q.ambiguous||q.unknownOrigin||!q.specific.length||!list.length)return null;
    const top=list[0];
    if(key(top.c.from)!==key(q.origin))return null;
    if(top.n<q.topic.length)return null; // every topic word must be explained by the case
    if(list[1]&&list[1].s===top.s&&key(list[1].c.from)===key(top.c.from))return null;
    // Every object the reader named must sit on the case's path.
    const onPath=new Set(arr(top.c.path).map(key));
    if(q.mentions.some(n=>key(n)!==key(q.origin)&&!onPath.has(key(n))&&!arr(top.c.path).some(p=>key(p).includes(key(n)))))return null;
    // A bare mention without a starting phrase is only enough when nothing else competes.
    if(q.strength===1&&list.some(x=>x!==top&&x.s>=top.s-1))return null;
    // Paired termination report plans keep first place over object walkthroughs,
    // while generic field-catalog reports must not override hand-crafted object walkthroughs.
    if(typeof B.matchReport==='function'){
      for(const r of arr(B.reports)){
        if(!r||!r.other||key(r.from)!==key(q.origin))continue;
        let ok=false;try{ok=B.matchReport(r,query)}catch(e){ok=false}
        if(ok)return null;
      }
    }
    return top.c;
  };

  index();
})(BOOK);
