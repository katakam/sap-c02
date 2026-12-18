/* Core data model and search. Content files call BOOK.E, BOOK.PB, BOOK.PH and so on. */
(function(){
'use strict';
var B=window.BOOK={parts:[],entries:[],anims:[],playbooks:[],phrases:[],templates:[],checks:[],jd:[],quiz:[],labs:[],docs:[]};
var used={};
function slug(s){return String(s).toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')}
function uid(p,t){var b=p+slug(t).slice(0,56),i=b,n=2;while(used[i]){i=b+'-'+n++}used[i]=1;return i}
B.slug=slug;
B.LV={1:'Start here',2:'Core',3:'Deeper'};
B.KD={g:'General IT',w:'Workday',c:'Depends on company'};

B.part=function(id,name,blurb){B.parts.push({id:id,name:name,blurb:blurb})};
/* E(part, term, meaning, example, forMe, level 1-3, kind g|w|c, tags "a b c", aka "other names") */
B.E=function(part,term,m,x,f,lv,k,tags,aka){
  var o={id:uid('t-',term),part:part,term:term,m:m,x:x||'',f:f||'',lv:lv||2,k:k||'g',t:String(tags||'').split(/\s+/).filter(Boolean),aka:aka||''};
  B.entries.push(o);
  return {D:function(a){o.d=a;return this},R:function(r){if(r){o.why=r.why||'';o.alt=r.alt||'';o.risk=r.risk||'';o.scn=r.scn||''}return this}};
};
B._rmap={};
B.R=function(idOrTerm,r){B._rmap[idOrTerm]=r};
B.PB=function(o){o.id=uid('p-',o.title);B.playbooks.push(o)};
B.PH=function(o){o.id=uid('m-',o.say.slice(0,44));B.phrases.push(o)};
B.TP=function(o){o.id=uid('m-t-',o.title);B.templates.push(o)};
B.CK=function(o){o.id=uid('m-c-',o.title);B.checks.push(o)};
B.JD=function(o){o.id=uid('j-',o.item.slice(0,40));B.jd.push(o)};
B.Q=function(o){B.quiz.push(o)};
B.A=function(o){B.anims.push(o)};
B.L=function(o){B.labs.push(o)};

B.tokens=function(q){
  return String(q||'').toLowerCase().split(/[^a-z0-9_+#.\/\-]+/).map(function(t){return t.replace(/^[.\-\/]+|[.\-\/]+$/g,'')}).filter(Boolean);
};
function lc(s){return String(s||'').toLowerCase()}
function mk(type,ref,title,aka,tags,body,sn,tab){
  var tl=lc(title),al=lc(aka),tg=lc(tags),bd=lc(body);
  return {
    type:type,id:ref.id,ref:ref,title:title,tl:tl,al:al,tg:tg,bd:bd,
    tw:tl.split(/[^a-z0-9]+/).filter(Boolean),
    aw:al.split(/[^a-z0-9]+/).filter(Boolean),
    tgw:tg.split(/[^a-z0-9]+/).filter(Boolean),
    bw:bd.split(/[^a-z0-9]+/).filter(Boolean),
    sn:sn||'',tab:tab
  };
}
function enrichEntry(e){
  var r=B._rmap[e.id]||B._rmap[e.term];
  if(r){
    if(r.why)e.why=r.why;
    if(r.alt)e.alt=r.alt;
    if(r.risk)e.risk=r.risk;
    if(r.scn)e.scn=r.scn;
  }
  if(e.why&&e.alt&&e.risk&&e.scn)return;
  var tg=' '+e.t.join(' ')+' ';
  var p=e.part,ex=e.x?('For example: '+e.x):'';
  var P={
    pc:{
      why:'Gives you safe, repeatable computer habits before you ever touch employee or payroll files.',
      alt:'Relying on guesswork or Excel auto-formatting often silently corrupts IDs, dates, or file encodings.',
      risk:'Files break on upload, leading zeros vanish (00123 becomes 123), or sensitive data gets saved in the wrong place.',
      scn:'On Day 1, you receive a vendor CSV for Priya (E1001). Knowing '+e.term+' keeps you from accidentally corrupting or leaking the file.'
    },
    ac:{
      why:'Office and IT teams use this shorthand in almost every email and chat to move fast without writing full sentences.',
      alt:'Writing out long explanations works too, but recognizing '+e.term+' stops you from pausing or guessing what your lead meant.',
      risk:'Misreading a deadline, attachment, or action request—or staying silent in a meeting when an action was assigned to you.',
      scn:'Your lead sends a Teams message using "'+e.term+'". Knowing it lets you reply clearly and confirm exact dates or next steps.'
    },
    em:{
      why:'Work teams use this phrase to signal expectations, deadlines, or handoffs in meetings and email.',
      alt:'Plain, direct wording is even clearer—when you reply, confirm the exact action, owner, and date/time zone.',
      risk:'Everyone leaves the call thinking someone else owns the next step, causing silent delays before go-live.',
      scn:'In a status call about Priya\'s payroll feed, a stakeholder says "'+e.term+'". You know immediately what they expect next.'
    },
    if:{
      why:'Every integration—whether EIB, Core Connector, or Studio—relies on this core building block to move data reliably.',
      alt:'Manual copy-paste or ad-hoc spreadsheets do not scale, cannot run overnight, and leave no reliable audit trail.',
      risk:'Missing workers, duplicate rows, failed overnight runs, or files silently never reaching the vendor.',
      scn:'During a nightly worker feed from Workday to a vendor, '+e.term+' decides whether Priya (E1001) arrives cleanly and on time.'
    },
    fm:{
      why:'Computers cannot read human paragraphs—they require strict, agreed data shapes so both Workday and the vendor read the exact same value.',
      alt:'Sending an unagreed format (like raw Excel or ambiguous dates) forces manual rework or causes the receiver to reject the entire file.',
      risk:'Parser errors, shifted columns, garbled accented names, or off-by-one dates that break payroll or benefits.',
      scn:'When exporting Priya (E1001) out of Workday, '+e.term+' ensures the receiving system reads every field without rejecting the file.'
    },
    hr:{
      why:'Workday stores HR truth as linked cards and dated events—understanding '+e.term+' ensures your reports and integrations pull the real HR answer.',
      alt:'Treating Workday like a flat spreadsheet hides multiple jobs, org trees, and effective-dated history.',
      risk:'Pulling the wrong job, wrong manager, or an unapproved pending change instead of the real HR record.',
      scn:'HR asks why Priya (E1001) showed the wrong team on 1 October. Checking '+e.term+' reveals the exact HR record behind the report.'
    },
    rp:{
      why:'Reports and calculated fields turn raw Workday business objects into the exact rows and columns a business user or integration needs.',
      alt:'Downloading raw dumps and fixing them manually in Excel every week is slow, error-prone, and breaks automated schedules.',
      risk:'Blank columns, missing workers, slow timeouts, or wrong numbers sent downstream to payroll and vendors.',
      scn:'You are building a report for Priya (E1001) and her team; configuring '+e.term+' correctly ensures the right rows appear every run.'
    },
    tl:{
      why:'Workday provides '+e.term+' so integration teams can configure, run, monitor, or migrate integrations safely inside the Workday cloud.',
      alt:'Writing custom code from scratch (or using the wrong Workday tool) costs far more time to build, test, and maintain across releases.',
      risk:'Over-engineered builds, broken runs after Workday updates, or missed changes when troubleshooting an integration event.',
      scn:'On a real Workday project (such as INT_001_Worker_Export), you use '+e.term+' to keep the feed clean, auditable, and easy to support.'
    },
    py:{
      why:'Payroll has zero tolerance for wrong pay, missed cut-offs, or lost retroactive changes—'+e.term+' keeps employee pay accurate and auditable.',
      alt:'Sending a basic HR snapshot without payroll rules misses retro pay, mid-period changes, or pay-group cut-offs.',
      risk:'Employees get underpaid or overpaid, triggering urgent manual off-cycle checks and high-priority payroll incidents.',
      scn:'Priya (E1001) gets a back-dated pay raise right before payroll cut-off; '+e.term+' governs how payroll receives and reconciles it.'
    },
    sc:{
      why:'Employee data (salaries, bank accounts, national IDs) is strictly confidential—'+e.term+' enforces least-privilege access and safe transport.',
      alt:'Sharing human passwords, using wide admin access, or sending unencrypted files violates privacy laws and fails security audits.',
      risk:'401/403 integration failures, blank report columns for an ISU, expired keys breaking overnight runs, or a serious data breach.',
      scn:'Before going live with a vendor feed carrying Priya (E1001), security asks how '+e.term+' is set up so only authorized systems can read it.'
    },
    dl:{
      why:'Structured delivery and support practices keep changes tested in Sandbox, approved before Production, and calmly resolved when something breaks.',
      alt:'Making untracked fixes directly in Production or guessing during an incident creates repeat outages and audit findings.',
      risk:'Broken Production feeds, lost Sandbox work during a refresh, missed SLAs, or unresolved root causes that break again next week.',
      scn:'Right before a Friday release or during a morning support ticket, following '+e.term+' keeps the team aligned and Production safe.'
    }
  };
  var d=P[p]||P.if;
  if(!e.why)e.why=e.f?e.f+' '+d.why:d.why;
  if(!e.alt)e.alt=d.alt;
  if(!e.risk)e.risk=d.risk;
  if(!e.scn)e.scn=ex?(d.scn+' '+ex):d.scn;
}
B.buildIndex=function(){
  var D=[];
  B.entries.forEach(function(e){
    enrichEntry(e);
    D.push(mk('term',e,e.term,e.aka,e.t.join(' '),[e.m,e.x,e.f,e.why,e.alt,e.risk,e.scn].concat(e.d||[]).join(' '),e.m,'library'));
  });
  B.playbooks.forEach(function(p){D.push(mk('pb',p,p.title,p.area,p.tags||'',[p.sym].concat(p.may||[],p.check||[],p.evid||[],[p.who,p.dont]).join(' '),p.sym,'playbooks'))});
  B.phrases.forEach(function(p){D.push(mk('phrase',p,p.say,p.theme,'',[p.means,p.fits,p.expect,p.ask,p.reply].join(' '),p.means,'meetings'))});
  B.templates.forEach(function(t){D.push(mk('tpl',t,t.title,'','',t.when+' '+t.body,t.when,'meetings'))});
  B.checks.forEach(function(t){D.push(mk('tpl',t,t.title,'','',t.items.join(' '),'Checklist','meetings'))});
  B.anims.forEach(function(a){D.push(mk('anim',a,a.title,'',a.tags||'',a.sum+' '+a.steps.map(function(s){return s.t+' '+s.p+' '+(s.k||'')}).join(' '),a.sum,'animations'))});
  B.labs.forEach(function(l){D.push(mk('lab',l,l.title,'',l.tags||'',l.desc,l.desc,'labs'))});
  B.jd.forEach(function(j){D.push(mk('jd',j,j.item,'',j.tags||'',j.plain,j.plain,'jobmap'))});
  B.guides.forEach(function(g){
    g.lessons.forEach(function(l){
      D.push(mk('guide',l,l.title,g.title,g.role,l.steps.join(' ')+' '+(l.code||''),g.title,'guides'));
    });
  });
  B.fieldPaths.forEach(function(f){
    D.push(mk('field',f,f.title,f.aliases,f.from,f.check+' '+f.path.join(' '),f.path.join(' → '),'fields'));
  });
  B.reports.forEach(function(r){
    D.push(mk('report',r,r.title,r.aliases,r.from,[r.row,...r.path,...r.steps,...r.filters,...r.columns.flat()].join(' '),r.from+' · '+r.row,'reports'));
  });
  (B.objectCases||[]).forEach(function(c){
    D.push(mk('object',c,c.title,c.aliases||'',c.from||'',[c.goal||'',(c.path||[]).join(' '),(c.steps||[]).join(' '),c.check||''].join(' '),c.from+' · '+(c.path||[]).join(' → '),'objects'));
  });
  B.docs=D;
};
function hasPrefix(arr,t){for(var i=0;i<arr.length;i++){if(arr[i].indexOf(t)===0)return true}return false}
function sc(d,t){
  if(d.tl===t)return 80;
  if(d.aw.indexOf(t)>-1)return 65;
  if(d.tw.indexOf(t)>-1)return 55;
  if(d.tl.indexOf(t)===0)return 42;
  if(hasPrefix(d.tw,t))return 34;
  if(d.tgw.indexOf(t)>-1)return 26;
  if(hasPrefix(d.aw,t)||hasPrefix(d.tgw,t))return 20;
  if(d.bw.indexOf(t)>-1)return 14;
  if(t.length>=3&&hasPrefix(d.bw,t))return 8;
  if(t.length>=6&&d.tl.indexOf(t)>-1)return 12;
  if(t.length>=6&&d.bd.indexOf(t)>-1)return 2;
  return 0;
}
B.search=function(q,type){
  var toks=B.tokens(q);var out=[];out.partial=false;
  if(!type&&toks.length>2&&B.intent(q).length)toks=B.intent(q);
  if(!toks.length)return out;
  if(!B.docs.length)B.buildIndex();
  var i,j,d,s,tot,ok;
  for(i=0;i<B.docs.length;i++){
    d=B.docs[i];if(type&&d.type!==type)continue;
    tot=0;ok=true;
    for(j=0;j<toks.length;j++){s=sc(d,toks[j]);if(!s){ok=false;break}tot+=s}
    if(ok&&d.type==='report'){
      if(toks.includes('termination')&&d.id===(toks.includes('staffing')||toks.includes('event')?'r-termination':'r-worker-termination'))tot+=200;
      if(toks.length>1&&B.matchReport(d.ref,q))tot+=25;
    }
    if(ok)out.push({d:d,s:tot,n:toks.length});
  }
  if(!out.length&&toks.length>1){
    out.partial=true;
    for(i=0;i<B.docs.length;i++){
      d=B.docs[i];if(type&&d.type!==type)continue;
      tot=0;var n=0;
      for(j=0;j<toks.length;j++){s=sc(d,toks[j]);if(s){n++;tot+=s}}
      if(n)out.push({d:d,s:tot,n:n});
    }
  }
  out.sort(function(a,b){return (b.n-a.n)||(b.s-a.s)||(a.d.title.length-b.d.title.length)});
  var res=out.map(function(r){return r.d});
  res.partial=out.partial;
  if(!type&&typeof B.objectIntent==='function'){
    var oc=null;try{oc=B.objectIntent(q)}catch(e){oc=null}
    if(oc&&oc.id){
      var doc=B.docs.find(function(x){return x.id===oc.id});
      var top=res[0],ql=String(q||'').trim().toLowerCase();
      var keep=top&&(top.tl===ql||(top.id==='r-termination'&&B.intent(q).indexOf('termination')>-1));
      if(doc&&!keep){
        res=res.filter(function(x){return x.id!==doc.id});
        res.unshift(doc);
        res.partial=false;
      }
    }
  }
  return res;
};
})();
