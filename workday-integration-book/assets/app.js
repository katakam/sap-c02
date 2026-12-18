/* App shell: router, search box, library, animations, playbooks, meetings, job map, quiz. */
(function(){
'use strict';
var B=window.BOOK;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var store={
  get:function(k,d){try{var v=localStorage.getItem('wib.'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},
  set:function(k,v){try{localStorage.setItem('wib.'+k,JSON.stringify(v))}catch(e){}}
};
function copy(text,btn){
  var done=function(){if(btn){var o=btn.getAttribute('data-l')||btn.textContent;btn.setAttribute('data-l',o);btn.textContent='Copied';setTimeout(function(){btn.textContent=o},1400)}};
  var fb=function(){var t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}catch(e){}document.body.removeChild(t)};
  try{navigator.clipboard.writeText(text).then(done,fb)}catch(e){fb()}
}
window.copyText=copy;
function hl(text,toks){
  var t=esc(text);
  if(!toks||!toks.length)return t;
  toks.forEach(function(k){
    if(k.length<2||/^(amp|lt|gt|quot)$/.test(k))return;
    t=t.replace(new RegExp('('+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'),'<mark>$1</mark>');
  });
  return t;
}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=a[i];a[i]=a[j];a[j]=t}return a}

var TABS=[['start','Start'],['reports','Report catalog'],['fields','Field finder'],['objects','Object map'],['guides','Guides'],['library','Glossary'],['movie','Movie'],['animations','Animations'],['playbooks','Playbooks'],['meetings','Meetings and email'],['labs','Labs'],['jobmap','Job map'],['quiz','Quiz']];
var cur='start',rendered={};
var S={q:'',part:'',lv:0,kd:'',hide:false,open:false,sort:'chapter',known:new Set(store.get('known',[]))};
var PN={},PI={};
B.parts.forEach(function(p,i){PN[p.id]=p.name;PI[p.id]=i});
B.entries.forEach(function(e,i){e._i=i});
var TAGS={};
B.entries.forEach(function(e){e.t.forEach(function(t){(TAGS[t]=TAGS[t]||[]).push(e)})});
function related(e){
  var seen={},out=[];
  e.t.slice().sort(function(a,b){return TAGS[a].length-TAGS[b].length}).forEach(function(t){
    TAGS[t].forEach(function(r){if(r!==e&&!seen[r.id]&&out.length<5){seen[r.id]=1;out.push(r)}});
  });
  return out;
}

/* theme & inline plain-English hints toggle */
var themeBtn=$('#theme'),themes=['auto','light','dark'];
function applyTheme(t){
  var r=document.documentElement;
  if(t==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',t);
  themeBtn.textContent=t==='auto'?'Auto':t==='light'?'Light':'Dark';
}
applyTheme(store.get('theme','auto'));
themeBtn.onclick=function(){var t=themes[(themes.indexOf(store.get('theme','auto'))+1)%3];store.set('theme',t);applyTheme(t)};

var hintsBtn=$('#hintsBtn'),hintsOn=store.get('hints',true);
function applyHints(on){
  hintsOn=!!on;
  document.documentElement.classList.toggle('hints-off',!hintsOn);
  if(hintsBtn){hintsBtn.textContent=hintsOn?'Hints: ON':'Hints: OFF';hintsBtn.classList.toggle('on',hintsOn)}
}
applyHints(hintsOn);
if(hintsBtn)hintsBtn.onclick=function(){store.set('hints',!hintsOn);applyHints(!hintsOn);if(hintsOn)annotateDOM($('#v-'+cur))};

/* ---------- inline plain-English term annotator ---------- */
var GLOSS={
  'PBO':['Primary Business Object — the main starting card of your report (1 row = 1 of these).','Think of it as the main folder tab you open first (like Worker or Case).','Primary Business Object'],
  'RBO':['Related Business Object — a linked card attached to your main card (like Manager or Dependents).','Like a sticky note clipped onto Priya\'s folder pointing to her Manager\'s folder.','Business Object Details'],
  'LRV':['Lookup Related Value — steps across a 1-to-1 link and brings back 1 field.','Walking next door to Priya\'s 1 Manager and grabbing their email.','Lookup Related Value'],
  'ESI':['Extract Single Instance — picks ONE single winner (latest, earliest, 1st) from a multi-row list.','Sorting Priya\'s pay stubs newest-first and pulling ONLY the top one.','Extract Single Instance'],
  'EMI':['Extract Multi-Instance — filters a multi-row list to keep only matching rows.','Keeping only Priya\'s ACTIVE extra jobs from her list of jobs.','Extract Multi-Instance'],
  'ARI':['Aggregate Related Instances collects distinct related records.','Use Count Related Instances for a number.','Aggregate Related Instances'],
  'RaaS':['Report as a Service — turns a Workday Custom Report into a live web link other apps can pull.','Like a live drive-through window serving fresh report data on demand.','RaaS'],
  'EIB':['Enterprise Interface Builder — Workday\'s no-code tool for simple 1-source exports or bulk Excel uploads.','Outbound EIB = simple export; Inbound EIB = safe bulk Excel uploader.','EIB'],
  'ISU':['Integration System User — a robot Workday login account used by integrations (never a human!).','So the nightly job doesn\'t break when an employee goes on leave or changes teams.','ISU'],
  'ISSG':['Integration System Security Group — the permission badge attached to an ISU robot account.','Blank column in your report? 9 times out of 10, the ISSG badge is missing access!','ISSG'],
  'SFTP':['SSH File Transfer Protocol — a locked courier tunnel (Port 22) that moves files between servers.','The armored truck moving your file safely across the internet.','SFTP From Zero'],
  'FTPS':['FTP over SSL/TLS (ports 21/990) — a DIFFERENT protocol from SFTP!','Mixing up FTPS and SFTP is a classic setup error—Workday usually uses SFTP on Port 22.','SFTP From Zero'],
  'PGP':['Pretty Good Privacy — locks the file ITSELF so nobody can read it while sitting on SFTP.','SFTP is the armored truck; PGP is the locked steel envelope inside it.','SFTP Encryption vs. PGP'],
  'SSH':['Secure Shell — the encrypted handshake technology that powers SFTP on Port 22.','Like a secret handshake + locked tunnel between two computers.','SFTP Host Key'],
  'Port 22':['The standard network "door number" used by SFTP/SSH servers.','If a firewall blocks Port 22, your transfer times out.','SFTP From Zero'],
  'Host Key':['The SFTP server\'s digital ID badge proving you are talking to the real server.','If the vendor rebuilds their server, this badge changes and your job blocks until re-approved.','SFTP Host Key'],
  'Control-M':['BMC Control-M — an enterprise job scheduler that watches for files, moves them, and runs batch jobs in order.','The air-traffic controller sitting between Workday, SFTP, and downstream bank/payroll apps.','BMC Control-M'],
  'MFT':['Managed File Transfer — Control-M\'s built-in plugin that sends/receives files over SFTP.','Handles SFTP connections, archiving, and File Watcher rules automatically.','BMC Control-M'],
  'OSCOMPSTAT':['The numeric exit code Control-M gets when a job finishes (0 = OK, 7 = File Watcher timeout, 137 = out of memory).','Think of it as the job\'s final report card number.','Control-M Job Statuses'],
  'Sysout':['The live text log ("Job Output") produced by a Control-M job.','ALWAYS read Sysout first before ever clicking Rerun!','Control-M Job Statuses'],
  'File Watcher':['A Control-M job (ctmfw) that waits for a file to arrive on SFTP and stop growing before triggering the next step.','Prevents picking up a half-written 0-byte file!','Control-M Job Statuses'],
  'Wait Condition':['Control-M status (blue) meaning the job is waiting for an earlier upstream job to finish OK first.','Right-click -> Pre-reqs to see which upstream job failed or is late.','Control-M Job Statuses'],
  'OX':['Object Transporter — Workday\'s safe tool in Customer Central to move tested config UP from Sandbox to Production.','Moves only your chosen package through 4 read-only safety gates.','OX 4-Stage'],
  'Customer Central':['A separate Workday management tenant where Object Transporter (OX) lives and runs.','You don\'t run OX inside Sandbox—you log into Customer Central to move changes up.','Customer Central'],
  'Sandbox':['Your practice copy of Workday where you build and test using fake people like Priya (E1001).','Practice kitchen—safe to learn and test without touching real paychecks!','Tenant refresh'],
  'Production':['Your live Workday tenant with real employees and real paychecks.','Real restaurant—never change or re-run without lead approval!','Tenant refresh'],
  'Core Connector':['Workday\'s ready-made integration bridge with built-in Change Detection, Eligibility, and Maps (no coding!).','Flip switches instead of writing custom code.','Core Connector'],
  'Document Transformation':['Reshapes a Core Connector\'s nested Workday XML into the exact CSV or fixed-width file a vendor wants (using XSLT).','The shape-shifter sitting right after a Core Connector.','Document Transformation'],
  'XSLT':['A rules file that transforms XML into CSV, pipe-delimited text, or another XML layout.','Like a recipe that turns Workday\'s nested data into a flat vendor table.','XSLT'],
  'XML':['Structured text using <tags> (like <EmployeeID>E1001</EmployeeID>) that preserves nested lists cleanly.','Workday\'s native file language behind the scenes.','XML'],
  'CSV':['Comma-Separated Values — a plain-text table where commas separate columns.','Careful: opening a CSV directly in Excel can strip leading zeros like 00123 -> 123!','CSV'],
  'JSON':['JavaScript Object Notation — lightweight key:value text format popular with modern web APIs.','Looks like {"id":"E1001","name":"Priya"}.','JSON'],
  'API':['Application Programming Interface — a structured menu letting two apps talk directly without manual files.','Like ordering from a restaurant menu instead of walking into the kitchen.','API'],
  'REST':['A modern, lightweight web API style using simple URLs and JSON.','Clean and fast for on-demand app-to-app calls.','REST'],
  'SOAP':['A strict XML-based web service style used by classic Workday Web Services (WWS).','Strict envelope format—very common inside Workday Studio and Inbound EIBs.','SOAP'],
  'Reference ID':['A human-readable unique code (like SG-HQ or CC-400) that identifies a Workday object across tenants.','OX matches objects between Sandbox and Production using Reference IDs!','Reference ID'],
  'WID':['Workday ID — a long 32-character internal code Workday auto-generates for every single object.','Unique per tenant—never hardcode a WID if a Reference ID exists!','WID'],
  'Process Monitor':['Workday\'s live dashboard showing every currently running, queued, and recent background process.','Great for spotting stuck jobs or checking Import Web Services.','Where to Find Integration Errors'],
  'Integration Events':['Your #1 daily Workday report to search past and failed integration runs, Messages, and Output Files.','Start here every morning when an integration fails!','Where to Find Integration Errors'],
  'Use Temp File':['A Workday SFTP checkbox that uploads a .tmp file first and renames it.','If you see SFTP "Write error" (Status 3), unchecking this often fixes it instantly!','SFTP Common Errors'],
  'Authorized Usage':['A Workday setting on every field showing where it is allowed to be used ("Default Areas" = everywhere).','Check this if a field mysteriously disappears from your Calculated Field picker!','Report Fields Report'],
  'UTF-8':['The universal text encoding that keeps accented and international names (like José) from turning into garbled symbols.','Always choose UTF-8 for integration text files.','UTF-8'],
  'PII':['Personally Identifiable Information — private employee data like national IDs, home addresses, and salaries.','Never paste real PII into chat or tickets—always use dummy Priya (E1001)!','PII'],
  'PECI':['Payroll Effective Change Interface — Workday\'s specialized connector that sends effective-dated payroll changes.','Tracks retro/backdated pay changes automatically for payroll vendors.','PECI']
};
var GLOSS_KEYS=Object.keys(GLOSS).sort(function(a,b){return b.length-a.length});
var GLOSS_RE=new RegExp('\\b('+GLOSS_KEYS.map(function(k){return k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')\\b','g');

var gtPop=document.createElement('div');
gtPop.className='gt-pop';gtPop.hidden=true;gtPop.setAttribute('role','dialog');gtPop.setAttribute('aria-label','Plain-English hint');
document.body.appendChild(gtPop);

function showHint(btn){
  var k=btn.dataset.gt,g=GLOSS[k];if(!g)return;
  gtPop.innerHTML='<div class="gt-h"><b>'+esc(k)+'</b><button type="button" class="gt-x" aria-label="Close">×</button></div>'+
    '<p>'+esc(g[0])+'</p>'+
    '<div class="gt-a"><b>Think of it like:</b> '+esc(g[1])+'</div>'+
    '<div class="gt-f"><span class="note">Tap outside to close</span><a href="#library" data-gtgo="'+esc(g[2]||k)+'">Open full note →</a></div>';
  gtPop.hidden=false;
  var r=btn.getBoundingClientRect(),pw=gtPop.offsetWidth||340,ph=gtPop.offsetHeight||150;
  var left=Math.max(12,Math.min(window.innerWidth-pw-12,r.left));
  var top=(r.bottom+8+ph<window.innerHeight)?(r.bottom+8):Math.max(12,r.top-ph-8);
  gtPop.style.left=left+'px';gtPop.style.top=top+'px';
}
document.addEventListener('click',function(ev){
  var b=ev.target.closest('button.gt');
  if(b){ev.stopPropagation();showHint(b);return}
  var go=ev.target.closest('[data-gtgo]');
  if(go){ev.preventDefault();gtPop.hidden=true;S.part='';S.lv=0;S.kd='';S.q=go.dataset.gtgo;$('#q').value=S.q;location.hash='#library';if(cur==='library')libUpdate();return}
  if(ev.target.closest('.gt-x')||!ev.target.closest('.gt-pop'))gtPop.hidden=true;
});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape')gtPop.hidden=true});

function annotateDOM(root){
  if(!root||!hintsOn)return;
  var SKIP=/^(A|BUTTON|CODE|PRE|INPUT|SELECT|TEXTAREA|SCRIPT|STYLE|H1|H2|H3|H4|SUMMARY|MARK|OPTION|SVG)$/;
  var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false);
  var nodes=[],n;
  while((n=walker.nextNode())){
    if(!n.nodeValue||n.nodeValue.length<2)continue;
    var p=n.parentNode,bad=false;
    while(p&&p!==root){
      if(SKIP.test(p.nodeName.toUpperCase())||(p.classList&&(p.classList.contains('gt')||p.classList.contains('gt-pop')||p.classList.contains('b')))){bad=true;break}
      p=p.parentNode;
    }
    if(!bad&&GLOSS_RE.test(n.nodeValue))nodes.push(n);
    GLOSS_RE.lastIndex=0;
  }
  var blockSeen=new WeakMap();
  nodes.forEach(function(tn){
    var blk=tn.parentElement?tn.parentElement.closest('p,li,td,div.card,article'):null;
    var seen=blk?(blockSeen.get(blk)||{}):{};
    if(blk&&!blockSeen.has(blk))blockSeen.set(blk,seen);
    var txt=tn.nodeValue,last=0,m,changed=false,frag=document.createDocumentFragment();
    GLOSS_RE.lastIndex=0;
    while((m=GLOSS_RE.exec(txt))){
      var word=m[0];
      if(!GLOSS[word]||seen[word])continue;
      seen[word]=1;changed=true;
      if(m.index>last)frag.appendChild(document.createTextNode(txt.slice(last,m.index)));
      var btn=document.createElement('button');
      btn.type='button';btn.className='gt';btn.dataset.gt=word;btn.textContent=word;
      btn.title=GLOSS[word][0];
      frag.appendChild(btn);
      last=m.index+word.length;
    }
    if(changed){
      if(last<txt.length)frag.appendChild(document.createTextNode(txt.slice(last)));
      tn.parentNode.replaceChild(frag,tn);
    }
  });
}

/* tabs */
$('#tabs').innerHTML=TABS.map(function(t){return '<a href="#'+t[0]+'" data-tab="'+t[0]+'">'+t[1]+'</a>'}).join('');

/* ---------- start ---------- */
var PATH=[
 ['Days 1 to 3','Get comfortable','Computers, browser, cloud, files, folders, office words and email words. Then see what an integration is.',['pc','ac','em'],['a-zero-to-workday','a-flow'],'l-csv','Lab: CSV file checker'],
 ['Days 4 to 7','How integrations work','Source and target, files, schedules, full and delta, errors.',['if'],['a-sftp','a-delta','a-reconcile'],'l-recon','Lab: reconcile two lists'],
 ['Week 2','Formats and the web','CSV, XML, XPath, XSLT, JSON, SOAP, REST, HTTP status codes.',['fm'],['a-xslt','a-api-types','a-http'],'l-xpath','Lab: XPath and XSLT playground'],
 ['Week 3','Workday HR from zero','Workers, organizations, jobs, positions, history, business processes.',['hr'],['a-org-tree','a-two-jobs','a-worker-history','a-bp'],'l-time','Lab: time travel'],
 ['Week 4','Reports and tools','Custom reports, calculated fields, RaaS, EIB, Core Connector, Studio, web services.',['rp','tl'],['a-cf-hops','a-cc-setup-ui','a-core-connector','a-eib-out','a-eib-in','a-doc-transform','a-studio'],'l-tool-picker','Lab: Which Workday tool do I pick?'],
 ['Week 5','Payroll','Business objects payroll needs, PECI, cut-off, retro, reconciliation.',['py'],['a-payroll-flow','a-payroll-objects','a-backdated'],'l-dates','Lab: dates and time zones'],
 ['Week 6','Security, delivery, support','Access, privacy, Object Transporter (OX), project stages, testing, incidents, root cause.',['sc','dl'],['a-security','a-ox-migration','a-ox-ui-walkthrough','a-int-events','a-lifecycle','a-environments','a-troubleshoot'],'','Then: Playbooks and Meetings']
];
var CURIOS=[
  ['Why can a completed report have blank columns?','Check a test record with a known value. Compare the report date, filters and running account. Ask the security owner to review access before considering any change.','#g-fixes-1','Check a blank column'],
  ['Why do teams use BOTH SFTP and PGP on the same payroll file?','SFTP is the armored truck protecting the file while it travels on Port 22. PGP is a locked steel envelope around the file itself so nobody can peek at Priya\'s salary while it sits in the SFTP folder!','#a-sftp-controlm-errors','Watch 60s Error Hunt'],
  ['Why can\'t LRV hop across a list like Payroll Results or Additional Jobs?','Because LRV only knows how to walk to ONE card (1-to-1). If a worker has 12 pay stubs, Workday doesn\'t know which one you want! Use ESI first to pick ONE winner, then LRV works like magic.','#l-report-hunter','Open Report Field Hunter'],
  ['What is the 60-second trick to stop hunting through 4,000 Workday fields?','Open ONE test person (like Priya E1001) -> Related Actions (...) -> Reporting -> Report Fields and Values -> press Ctrl+F and search the exact value you see on screen!','#a-report-hunting','Watch Field Hunting'],
  ['Why does opening a CSV in Excel secretly break employee IDs?','Excel tries to be "helpful" and turns 00123 into 123 and swaps day/month in dates! Always check CSVs in a plain text editor or our CSV Checker Lab first.','#l-csv','Try CSV Checker Lab'],
  ['What happens if you click Rerun on a "Completed with Errors" Inbound EIB?','Check which rows actually posted. If 197 succeeded and 3 failed, agree how to retry just those 3. Replaying everything could create duplicates.','#l-error-decoder','Open Error Decoder'],
  ['Why does Workday SFTP sometimes fail with "Write error" even when login works?','Because the "Use Temp File" checkbox tries to upload a .tmp file and rename it. Many vendor SFTP folders forbid renames! Ask the vendor to verify rename rights and how they avoid reading partial files before changing delivery settings.','#l-error-decoder','Decode SFTP Errors'],
  ['Can I add a related field without a calculation?','In an Advanced report, check whether the linked object and field appear in Columns. Test one row first. A list can change how many rows you see.','#fields','Find a field'],
  ['Is a worker on Leave of Absence (LOA) considered Terminated in Workday?','No! A worker on Leave of Absence STILL has Active Status = Yes (with On Leave = True)—and she stays On Leave until someone runs "Return Worker from Leave"!','#l-screen-finder','Open Screen Finder'],
  ['Why did granting View access to an ISSG still leave my integration column blank?','Compare the report owner and running account. Ask the security owner to check the field, domain and access needed for this operation before changing permissions.','#l-screen-finder','Open Screen Finder'],
  ['How can you prove whether a file actually landed on SFTP without leaving Workday?','Search intsys: <integration> -> Related Actions (...) -> Integration -> Test Transport -> List Files! It lists the remote SFTP folder directly from Workday in 5 seconds.','#l-error-decoder','Open Error Decoder']
];
var curioIdx=Math.floor(Math.random()*CURIOS.length);

var moreOpen=false;
function renderStart(qid){
  var root=$('#v-start'),tot=B.entries.length,kn=S.known.size,Qk=B.quick;
  var pr=B.parts.map(function(p){
    var all=B.entries.filter(function(e){return e.part===p.id}),k=all.filter(function(e){return S.known.has(e.id)}).length;
    return '<div><div class="row" style="justify-content:space-between"><a href="#library" data-gopart="'+p.id+'">'+esc(p.name)+'</a><span class="note">'+k+' of '+all.length+'</span></div><div class="bar2"><i style="width:'+(all.length?Math.round(100*k/all.length):0)+'%"></i></div></div>';
  }).join('');
  /* The calm question-first home comes first; the earlier home lives under More resources. */
  root.innerHTML=(Qk?Qk.home()+'<details class="fold qmore" id="moreResources"'+(moreOpen?' open':'')+'><summary>More resources: guides, glossary, learning path and progress</summary><div class="foldb">':'')+
   B.home(esc)+
   '<div class="row"><button id="goSearch">Search all notes</button><a href="#l-report-hunter">Build a report</a> · <a href="#objects">Trace object links</a> · <a href="#l-cf-picker">Choose a calculated field</a> · <a href="#l-error-decoder">Decode an error</a></div>'+
   '<div class="card curio" id="curioBox"></div>'+
   '<details class="fold"><summary>New to IT or computers? 4 everyday ideas (1-minute read)</summary><div class="foldb">'+
    '<div class="grid2">'+
     '<div class="card"><h3>A · Laptop, Browser &amp; Cloud</h3><p style="margin-top:6px">You open Chrome/Edge and log in to Workday—just like online banking. Workday runs in the <b>Cloud</b> (big locked computers owned by Workday).</p></div>'+
     '<div class="card"><h3>B · Files, Folders &amp; Databases</h3><p style="margin-top:6px">A <b>File</b> is one digital sheet (like a CSV). A <b>Database</b> (Workday) is a giant filing room where Priya (E1001) has linked index cards for her job, manager, and pay.</p></div>'+
     '<div class="card"><h3>C · Why Integrations exist</h3><p style="margin-top:6px">HR (Workday), Payroll, and IT are separate apps. An <b>Integration</b> is an automatic courier that copies data between them via SFTP or an API so nobody re-types Priya 5 times.</p></div>'+
     '<div class="card"><h3>D · Practice kitchen vs. Real restaurant</h3><p style="margin-top:6px">Test safely in Sandbox with dummy people (Priya / E1001). Never touch Production (real paychecks) without your lead\'s approval!</p></div>'+
    '</div>'+
    '<div class="row"><a href="#a-zero-to-workday" class="b lv1" style="padding:8px 12px;text-decoration:none">Watch A–D as a 60s animation</a><button type="button" id="goStartHere">Show beginner words only</button><a href="#movie" class="b lv3" style="padding:8px 12px;text-decoration:none">Watch the 2-min movie</a></div>'+
   '</div></details>'+
   '<details class="fold"><summary>The whole Workday picture in 6 bite-sized cards</summary><div class="foldb">'+
    '<div class="grid2">'+
     '<div class="card"><h3>1. Workday = linked index cards</h3><p style="margin-top:6px">Every worker, job, team, and pay record is a linked card (PBO and RBO). <a href="#a-object-map">Watch</a></p></div>'+
     '<div class="card"><h3>2. Integration = scheduled courier</h3><p style="margin-top:6px">Copies data Outbound or Inbound via SFTP (+ PGP envelope) and Control-M. <a href="#a-sftp-controlm-errors">Watch</a></p></div>'+
     '<div class="card"><h3>3. The 4 tools you hear daily</h3><p style="margin-top:6px">RaaS = live report. EIB = simple export/Excel load. Core Connector + Document Transformation = ready-made delta feed. Studio = custom code. <a href="#l-tool-picker">Tool picker</a></p></div>'+
     '<div class="card"><h3>4. Security = robot + badge</h3><p style="margin-top:6px">Integrations log in as an ISU robot with an ISSG permission badge. Blank column? Usually missing ISSG access! <a href="#a-security">Watch</a></p></div>'+
     '<div class="card"><h3>5. Refresh vs. OX</h3><p style="margin-top:6px">Refresh copies Production <i>down</i> to Sandbox. OX moves tested changes <i>up</i> via Customer Central. <a href="#a-ox-ui-walkthrough">Watch</a></p></div>'+
     '<div class="card"><h3>6. When something breaks</h3><p style="margin-top:6px">Stay calm! Check Integration Events, Process Monitor, SFTP, and Control-M Sysout left-to-right. <a href="#l-error-decoder">Error decoder</a></p></div>'+
    '</div>'+
   '</div></details>'+
   '<details class="fold"><summary>6-week learning path (optional—go at your own pace)</summary><div class="foldb">'+
    '<div class="grid2">'+PATH.map(function(s){
      return '<div class="card" style="display:flex;flex-direction:column;gap:8px"><span class="tag note">'+s[0]+'</span><h3>'+s[1]+'</h3><p class="muted">'+s[2]+'</p>'+
       '<div class="chips">'+s[3].map(function(p){return '<a class="b" href="#library" data-gopart="'+p+'">'+esc(PN[p]||p)+'</a>'}).join('')+'</div>'+
       '<div class="chips">'+s[4].map(function(a){var x=B.anims.filter(function(z){return z.id===a})[0];return x?'<a class="b lv3" href="#'+a+'">'+esc(x.title)+'</a>':''}).join('')+'</div>'+
       (s[5]?'<a href="#'+s[5]+'">'+esc(s[6])+'</a>':'<span class="note">'+esc(s[6])+'</span>')+'</div>';
    }).join('')+'</div>'+
   '</div></details>'+
   '<details class="fold"><summary>My progress ('+kn+' of '+tot+' notes ticked) &amp; quick stats</summary><div class="foldb">'+
    '<div class="grid3" style="grid-template-columns:repeat(2,minmax(0,1fr))">'+
     [[tot,'bite-sized notes (search, don\'t memorize!)'],[B.anims.length,'step-by-step animations'],[B.playbooks.length,'calm fix-it playbooks'],[B.quiz.length,'quick self-check quiz questions']].map(function(s){return '<div class="card stat"><b>'+s[0]+'</b><span class="muted">'+s[1]+'</span></div>'}).join('')+'</div>'+
    '<div class="bar2"><i style="width:'+Math.round(100*kn/Math.max(1,tot))+'%"></i></div><div class="grid2">'+pr+'</div>'+
    '<div class="row"><button id="cpProg">Copy my progress</button></div>'+
   '</div></details>'+(Qk?'</div></details>':'');
  var mr=$('#moreResources',root);
  if(mr)mr.addEventListener('toggle',function(){moreOpen=mr.open});

  function paintCurio(){
    var c=CURIOS[curioIdx%CURIOS.length],box=$('#curioBox',root);
    box.innerHTML='<span class="b k-w">30-Second Curiosity Spark ('+((curioIdx%CURIOS.length)+1)+' of '+CURIOS.length+')</span>'+
      '<div class="curio-q">'+esc(c[0])+'</div>'+
      '<p class="curio-a">'+esc(c[1])+'</p>'+
      '<div class="row"><button type="button" class="on" id="nextCurio">Spark another curiosity →</button><a class="b lv3" style="padding:7px 12px;text-decoration:none" href="'+c[2]+'">'+esc(c[3])+'</a></div>';
    $('#nextCurio',box).onclick=function(){curioIdx=(curioIdx+1)%CURIOS.length;paintCurio()};
    annotateDOM(box);
  }
  paintCurio();
  $('#goSearch').onclick=function(){$('#q').focus()};
  $('#goStartHere').onclick=function(){S.part='';S.q='';S.lv=1;S.kd='';$('#q').value='';location.hash='#library'};
  $('#cpProg').onclick=function(ev){
    var lines=['Workday Integration Notes: my progress','Notes ticked: '+kn+' of '+tot];
    B.parts.forEach(function(p){var all=B.entries.filter(function(e){return e.part===p.id});lines.push('- '+p.name+': '+all.filter(function(e){return S.known.has(e.id)}).length+' of '+all.length)});
    var jr=store.get('jd',{}),n=B.jd.length,s=0;B.jd.forEach(function(j){s+=(jr[j.id]||0)});
    lines.push('Job map self-rating: '+Math.round(100*s/Math.max(1,3*n))+'%');
    copy(lines.join('\n'),ev.target);
  };
  if(Qk)Qk.bind(root,{esc:esc,sel:qid||'',annotate:annotateDOM});
}

/* ---------- library ---------- */
function libSkeleton(){
  return '<div><h2>IT &amp; Workday glossary</h2><p class="muted" id="libBlurb"></p></div>'+
   '<div class="chips" id="libParts" role="group" aria-label="Choose a part"></div>'+
   '<div class="row" id="libFilters"></div>'+
   '<div id="libInfo" class="note"></div><div class="az" id="libAz"></div><div class="list" id="libList"></div>';
}
function chip(on,attr,label){return '<button type="button" class="chip'+(on?' on':'')+'" '+attr+'>'+label+'</button>'}
function filtered(){
  var toks=B.tokens(S.q),list;
  if(toks.length)list=B.search(S.q,'term').map(function(d){return d.ref});
  else list=B.entries.slice();
  list=list.filter(function(e){return (!S.part||e.part===S.part)&&(!S.lv||e.lv===S.lv)&&(!S.kd||e.k===S.kd)&&(!S.hide||!S.known.has(e.id))});
  if(!toks.length){
    if(S.sort==='az')list.sort(function(a,b){return a.term.localeCompare(b.term,'en',{sensitivity:'base'})});
    else list.sort(function(a,b){return (PI[a.part]-PI[b.part])||(a._i-b._i)});
  }
  return {list:list,toks:toks};
}
function entryHTML(e,toks){
  var kn=S.known.has(e.id),rel=related(e);
  return '<article class="e'+(kn?' known':'')+'" id="'+e.id+'">'+
   '<div class="eh"><h3>'+hl(e.term,toks)+'</h3><span class="b lv'+e.lv+'">'+B.LV[e.lv]+'</span><span class="b k-'+e.k+'">'+B.KD[e.k]+'</span></div>'+
   '<p class="m">'+hl(e.m,toks)+'</p>'+
   '<div class="more"'+(S.open?'':' hidden')+'>'+
    (e.x?'<p><b>Example</b> '+hl(e.x,toks)+'</p>':'')+
    (e.f?'<p><b>What this means for me</b> '+hl(e.f,toks)+'</p>':'')+
    '<div class="rsn">'+
      (e.why?'<p class="r-why"><b>Why use this</b> '+hl(e.why,toks)+'</p>':'')+
      (e.alt?'<p class="r-alt"><b>Why not another option</b> '+hl(e.alt,toks)+'</p>':'')+
      (e.risk?'<p class="r-risk"><b>What if we don\'t</b> '+hl(e.risk,toks)+'</p>':'')+
      (e.scn?'<p class="r-scn"><b>Real-world scenario</b> '+hl(e.scn,toks)+'</p>':'')+
    '</div>'+
    (e.d?'<ul>'+e.d.map(function(x){return '<li>'+hl(x,toks)+'</li>'}).join('')+'</ul>':'')+
    (e.aka?'<p class="note">Also called: '+esc(e.aka)+'</p>':'')+
    (rel.length?'<p class="note">See also: '+rel.map(function(r){return '<a href="#'+r.id+'">'+esc(r.term)+'</a>'}).join(', ')+'</p>':'')+
    '<div class="tags">'+e.t.map(function(t){return '<a href="#library" data-act="tag" data-tag="'+esc(t)+'">'+esc(t)+'</a>'}).join('')+'</div>'+
   '</div>'+
   '<div class="ef"><button type="button" class="tg" data-act="more">'+(S.open?'Hide details':'Explain simply (why, alternatives & story)')+'</button>'+
    '<label class="kn"><input type="checkbox" data-act="known"'+(kn?' checked':'')+'> I know this</label>'+
    '<a href="#'+e.id+'" data-act="link">Link</a><span class="note">'+esc(PN[e.part]||'')+'</span></div></article>';
}
var libBound=false;
function renderLibrary(){
  var root=$('#v-library');
  if(!libBound){root.innerHTML=libSkeleton();bindLibrary(root);libBound=true}
  libUpdate();
}
function libUpdate(){
  var root=$('#v-library'),F=filtered(),list=F.list,toks=F.toks;
  var cnt={};B.entries.forEach(function(e){cnt[e.part]=(cnt[e.part]||0)+1});
  $('#libParts').innerHTML=chip(!S.part,'data-part=""','All parts ('+B.entries.length+')')+B.parts.map(function(p){return chip(S.part===p.id,'data-part="'+p.id+'"',esc(p.name)+' ('+(cnt[p.id]||0)+')')}).join('');
  var bl=S.part?(B.parts[PI[S.part]]||{}).blurb:'Every word has a meaning, an example, and what it means for you. Type in the box at the top to search.';
  $('#libBlurb').textContent=bl||'';
  $('#libFilters').innerHTML=
    '<span class="note">Level</span>'+[[0,'All'],[1,'Start here'],[2,'Core'],[3,'Deeper']].map(function(x){return chip(S.lv===x[0],'data-lv="'+x[0]+'"',x[1])}).join('')+
    '<span class="note" style="margin-left:8px">Kind</span>'+[['','All'],['g','General IT'],['w','Workday'],['c','Depends on company']].map(function(x){return chip(S.kd===x[0],'data-kd="'+x[0]+'"',x[1])}).join('')+
    '<span style="flex:1"></span>'+
    chip(S.hide,'data-act="hide"','Hide ones I know')+chip(S.open,'data-act="open"','Show all details')+
    '<label class="note">Sort <select id="libSort"><option value="chapter"'+(S.sort==='chapter'?' selected':'')+'>By part</option><option value="az"'+(S.sort==='az'?' selected':'')+'>A to Z</option></select></label>';
  var info='Showing '+list.length+' of '+B.entries.length+' terms';
  if(toks.length)info+=' for "<b>'+esc(S.q)+'</b>" <button type="button" class="chip" data-act="clear">Clear search</button>';
  var extra='';
  if(toks.length){
    var others=B.search(S.q).filter(function(d){return d.type!=='term'}).slice(0,8);
    if(others.length)extra='<div style="margin-top:6px">Also found: '+others.map(function(d){return '<a href="#'+d.id+'">'+esc(d.title.length>48?d.title.slice(0,48)+'...':d.title)+'</a>'}).join(' · ')+'</div>';
  }
  $('#libInfo').innerHTML=info+extra;
  var az=$('#libAz'),html='',prev='';
  if(S.sort==='az'&&!toks.length&&list.length){
    var letters={};list.forEach(function(e){letters[e.term.charAt(0).toUpperCase()]=1});
    az.innerHTML=Object.keys(letters).sort().map(function(l){return '<a href="#library" data-letter="'+l+'">'+l+'</a>'}).join('');
  }else az.innerHTML='';
  list.forEach(function(e){
    if(S.sort==='az'&&!toks.length){var l=e.term.charAt(0).toUpperCase();if(l!==prev){html+='<h2 class="lt" id="L-'+(/[A-Z]/.test(l)?l:'0')+'">'+l+'</h2>';prev=l}}
    else if(!toks.length&&!S.part&&e.part!==prev){html+='<h2 class="lt">'+esc(PN[e.part])+'</h2>';prev=e.part}
    html+=entryHTML(e,toks);
  });
  if(!list.length)html='<div class="card"><p>No term matches. Try a shorter word, or clear the filters.</p></div>';
  $('#libList').innerHTML=html;
  annotateDOM($('#libList'));
}
function bindLibrary(root){
  root.addEventListener('click',function(ev){
    var t=ev.target.closest('button,a');
    if(!t||!root.contains(t))return;
    var d=t.dataset;
    if(d.part!==undefined){S.part=d.part;libUpdate();return}
    if(d.lv!==undefined){S.lv=+d.lv;libUpdate();return}
    if(d.kd!==undefined){S.kd=d.kd;libUpdate();return}
    if(d.letter){ev.preventDefault();var h=document.getElementById('L-'+d.letter);if(h)h.scrollIntoView();return}
    switch(d.act){
      case 'hide':S.hide=!S.hide;libUpdate();break;
      case 'open':S.open=!S.open;libUpdate();break;
      case 'clear':S.q='';$('#q').value='';libUpdate();break;
      case 'tag':ev.preventDefault();S.part='';S.q=d.tag;$('#q').value=d.tag;libUpdate();window.scrollTo(0,0);break;
      case 'more':
        var a=t.closest('.e'),m=$('.more',a);m.hidden=!m.hidden;t.textContent=m.hidden?'Explain simply (why, alternatives & story)':'Hide details';break;
      case 'link':ev.preventDefault();copy(location.href.split('#')[0]+'#'+t.closest('.e').id,t);break;
    }
  });
  root.addEventListener('change',function(ev){
    var t=ev.target;
    if(t.id==='libSort'){S.sort=t.value;libUpdate();return}
    if(t.dataset&&t.dataset.act==='known'){
      var a=t.closest('.e'),id=a.id;
      if(t.checked)S.known.add(id);else S.known.delete(id);
      store.set('known',Array.from(S.known));
      a.classList.toggle('known',t.checked);
      if(S.hide)libUpdate();
    }
  });
}

/* ---------- movie ---------- */
function renderMovie(){
  var root=$('#v-movie');
  root.innerHTML='<div><h2>The integration movie</h2><p class="muted">Short films that play by themselves. Stickers show the words to remember. Press Listen for the voice.</p></div><h3>1. One whole integration, data to delivery</h3><div id="mvHost"></div><h3 style="margin-top:22px">2. After a sandbox refresh: do not send test files to the real vendor</h3><div id="mvHost2"></div><h3 style="margin-top:22px">3. XSLT in plain English: turn Workday XML into CSV or another XML</h3><div id="mvHost3"></div><h3 style="margin-top:22px">4. XML objects inside objects, and 13 reasons an XSLT goes wrong</h3><div id="mvHost4"></div><p class="note">Try it yourself: <a href="#l-xslt">XSLT playground</a>, <a href="#l-xtree">XML tree explorer</a>.</p>';
  window.Movie.mount($('#mvHost',root),'integration');window.Movie.mount($('#mvHost2',root),'refresh');window.Movie.mount($('#mvHost3',root),'xslt');window.Movie.mount($('#mvHost4',root),'xmlobj');
}

/* ---------- animations ---------- */
var AN={part:''};
function renderAnims(){
  var root=$('#v-animations');
  var parts=[];B.anims.forEach(function(a){if(parts.indexOf(a.part)<0)parts.push(a.part)});
  parts.sort(function(a,b){return PI[a]-PI[b]});
  root.innerHTML='<div><h2>Animations</h2><p class="muted">Tap a title to open it. Press Next to move one step, or Play to run all steps. Each step shows what moves, with the real technical words under it.</p></div>'+
   '<div class="chips" id="anChips"></div><div class="list" id="anList"></div>';
  function paint(){
    $('#anChips').innerHTML=chip(!AN.part,'data-p=""','All ('+B.anims.length+')')+parts.map(function(p){return chip(AN.part===p,'data-p="'+p+'"',esc(PN[p]||p))}).join('');
    var list=B.anims.filter(function(a){return !AN.part||a.part===AN.part});
    $('#anList').innerHTML=list.map(function(a){
      return '<details class="an" id="'+a.id+'"><summary><span class="at">'+esc(a.title)+'</span><span class="as">'+esc(a.sum)+'</span><span><span class="b">'+esc(PN[a.part]||'')+'</span> <span class="b">'+a.steps.length+' steps</span></span></summary><div class="ab"></div></details>';
    }).join('');
    $$('#anList details').forEach(function(el){
      el.addEventListener('toggle',function(){
        if(el.open&&!el.dataset.m){
          el.dataset.m=1;
          var spec=B.anims.filter(function(a){return a.id===el.id})[0];
          window.Anim.mount($('.ab',el),spec);
        }
      });
    });
  }
  root.addEventListener('click',function(ev){var b=ev.target.closest('button[data-p]');if(b){AN.part=b.dataset.p;paint()}});
  paint();
}

/* ---------- playbooks ---------- */
var PB={area:''};
function renderPlaybooks(){
  var root=$('#v-playbooks'),areas=[];
  B.playbooks.forEach(function(p){if(areas.indexOf(p.area)<0)areas.push(p.area)});
  root.innerHTML='<div><h2>Fix-it playbooks</h2><p class="muted">When something breaks, start here. Each playbook starts with safe, read-only checks. It tells you what evidence to collect and who to contact. It never tells you to re-run or delete anything in production on your own.</p></div><div class="chips" id="pbChips"></div><div class="list" id="pbList"></div>';
  function li(a){return a.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')}
  function paint(){
    $('#pbChips').innerHTML=chip(!PB.area,'data-a=""','All ('+B.playbooks.length+')')+areas.map(function(a){return chip(PB.area===a,'data-a="'+esc(a)+'"',esc(a))}).join('');
    $('#pbList').innerHTML=B.playbooks.filter(function(p){return !PB.area||p.area===PB.area}).map(function(p){
      return '<details class="pb" id="'+p.id+'"><summary><span class="at">'+esc(p.title)+'</span><span><span class="b">'+esc(p.area)+'</span></span></summary><div class="pbb">'+
       '<p><b>What you see.</b> '+esc(p.sym)+'</p>'+
       '<div class="pbflow" data-pb="'+p.id+'"></div>'+
       '<h4>It might be (not sure yet)</h4><ul>'+li(p.may)+'</ul>'+
       '<h4>Safe checks first (read only)</h4><ol>'+li(p.check)+'</ol>'+
       '<h4>Evidence to collect</h4><ul>'+li(p.evid)+'</ul>'+
       '<p><b>Who to contact.</b> '+esc(p.who)+'</p>'+
       '<p class="dont"><b>Do not.</b> '+esc(p.dont)+'</p></div></details>';
    }).join('');
  }
  function cut(t,n){t=String(t);return t.length>n?t.slice(0,n-1).replace(/\s+\S*$/,'')+'...':t}
  function flowSpec(p){
    var nodes=[],edges=[],steps=[],y=16,W=280,H=62,G=20,i,prev=null;
    function add(k,t,sub,c){nodes.push([k,t,sub,c,40,y,W,H]);if(prev)edges.push(['e'+k,prev,k]);prev=k;y+=H+G}
    add('n0','What you see',cut(p.sym,70),'coral');
    steps.push({t:'What you see',p:p.sym,k:'Stay calm. Do not change anything yet.',d:'It might be:\n- '+(p.may||[]).join('\n- '),on:['n0']});
    (p.check||[]).forEach(function(c,j){
      var k='n'+(j+1);add(k,'Check '+(j+1),cut(c,70),'teal');
      steps.push({t:'Check '+(j+1),p:c,k:'Safe, read-only. If this explains it, stop here.',on:[k],ed:['e'+k]});
    });
    var ke='nE';add(ke,'Keep evidence',cut((p.evid||[]).join(', '),70),'amber');
    steps.push({t:'Keep evidence',p:'Collect: '+(p.evid||[]).join('; ')+'.',k:'Evidence helps the next person and the RCA.',on:[ke],ed:['e'+ke]});
    var kw='nW';add(kw,'Ask for help',cut(p.who,70),'gray');
    steps.push({t:'Ask for help',p:p.who,k:'Do not: '+p.dont,on:[kw],ed:['e'+kw]});
    return {title:p.title,sum:'Flow for: '+p.title,nodes:nodes,edges:edges,steps:steps};
  }
  root.addEventListener('toggle',function(ev){
    var d=ev.target;if(!d.open||!d.classList||!d.classList.contains('pb'))return;
    var h=d.querySelector('.pbflow');if(!h||h.dataset.done)return;h.dataset.done='1';
    var p=B.playbooks.filter(function(x){return x.id===d.id})[0];
    if(p&&window.Anim)window.Anim.mount(h,flowSpec(p));
  },true);
  root.addEventListener('click',function(ev){var b=ev.target.closest('button[data-a]');if(b){PB.area=b.dataset.a;paint()}});
  paint();
}

/* ---------- meetings and email ---------- */
var M={sub:'phrases',theme:''};
function renderMeetings(){
  var root=$('#v-meetings'),themes=[];
  B.phrases.forEach(function(p){if(themes.indexOf(p.theme)<0)themes.push(p.theme)});
  var ck=store.get('ck',{});
  root.innerHTML='<div><h2>Meetings and email</h2><p class="muted">Decode what people say. Reply without pretending to know. Copy a template and fill in the gaps. Remove names and confidential data before you share anything.</p></div>'+
   '<div class="chips" id="mSub"></div><div class="chips" id="mTheme"></div><div class="list" id="mList"></div>';
  function paint(){
    $('#mSub').innerHTML=[['phrases','Phrase decoder ('+B.phrases.length+')'],['templates','Email and chat templates ('+B.templates.length+')'],['checks','Checklists ('+B.checks.length+')']].map(function(x){return chip(M.sub===x[0],'data-s="'+x[0]+'"',x[1])}).join('');
    $('#mTheme').innerHTML=M.sub==='phrases'?chip(!M.theme,'data-t=""','All themes')+themes.map(function(t){return chip(M.theme===t,'data-t="'+esc(t)+'"',esc(t))}).join(''):'';
    var h='';
    if(M.sub==='phrases'){
      h=B.phrases.filter(function(p){return !M.theme||p.theme===M.theme}).map(function(p){
        return '<article class="ph" id="'+p.id+'"><div class="say">"'+esc(p.say)+'"</div><div><span class="b">'+esc(p.theme)+'</span></div><dl>'+
         '<dt>It means</dt><dd>'+esc(p.means)+'</dd><dt>Where it fits</dt><dd>'+esc(p.fits)+'</dd><dt>They may expect</dt><dd>'+esc(p.expect)+'</dd>'+
         '<dt>Ask this</dt><dd>'+esc(p.ask)+'</dd><dt>Safe reply</dt><dd>'+esc(p.reply)+'</dd></dl>'+
         '<div class="row"><button type="button" data-copy="'+esc(p.reply)+'">Copy reply</button><button type="button" data-copy="'+esc(p.ask)+'">Copy question</button></div></article>';
      }).join('');
    }else if(M.sub==='templates'){
      h=B.templates.map(function(t){
        return '<article class="tpl" id="'+t.id+'"><h3>'+esc(t.title)+'</h3><p class="muted">'+esc(t.when)+'</p><pre>'+esc(t.body)+'</pre><div class="row"><button type="button" data-copy="'+esc(t.body)+'">Copy template</button></div></article>';
      }).join('');
    }else{
      h=B.checks.map(function(c){
        return '<article class="tpl ck" id="'+c.id+'"><h3>'+esc(c.title)+'</h3>'+c.items.map(function(it,i){var k=c.id+'-'+i;return '<label><input type="checkbox" data-ck="'+k+'"'+(ck[k]?' checked':'')+'> <span>'+esc(it)+'</span></label>'}).join('')+'</article>';
      }).join('');
    }
    $('#mList').innerHTML=h;
  }
  root.addEventListener('click',function(ev){
    var b=ev.target.closest('button');if(!b)return;
    if(b.dataset.s){M.sub=b.dataset.s;paint()}
    else if(b.dataset.t!==undefined){M.theme=b.dataset.t;paint()}
    else if(b.dataset.copy)copy(b.dataset.copy,b);
  });
  root.addEventListener('change',function(ev){var t=ev.target;if(t.dataset&&t.dataset.ck){ck[t.dataset.ck]=t.checked;store.set('ck',ck)}});
  paint();
}

/* ---------- labs ---------- */
function renderLabs(){window.Labs.render($('#v-labs'))}

/* ---------- job map ---------- */
function renderJobmap(){
  var root=$('#v-jobmap'),jr=store.get('jd',{});
  var lv=['Not yet','Learning','Can do with help','Can do alone'];
  root.innerHTML='<div><h2>Job map</h2><p class="muted">Each line comes from a Senior Workday Integration Developer job post. The book turns each line into plain words and points to where you can learn it. Rate yourself honestly. Only you see this.</p></div>'+
   '<div class="card"><div class="row" style="justify-content:space-between"><b id="jdTxt"></b></div><div class="bar2" style="margin-top:8px"><i id="jdBar"></i></div></div><div class="list" id="jdList"></div>';
  function sum(){var n=B.jd.length,s=0;B.jd.forEach(function(j){s+=(jr[j.id]||0)});var p=Math.round(100*s/Math.max(1,3*n));$('#jdBar').style.width=p+'%';$('#jdTxt').textContent='Ready for these lines: '+p+'%'}
  var areas=[];B.jd.forEach(function(j){if(areas.indexOf(j.area)<0)areas.push(j.area)});
  $('#jdList').innerHTML=areas.map(function(a){
    return '<h3 style="margin-top:8px">'+esc(a)+'</h3>'+B.jd.filter(function(j){return j.area===a}).map(function(j){
      return '<article class="jd" id="'+j.id+'"><div style="display:flex;flex-direction:column;gap:6px"><h3 style="font-size:17px">'+esc(j.item)+'</h3><p class="muted">In plain words: '+esc(j.plain)+'</p><div class="links">'+
       (j.go||[]).map(function(g){return g[1].indexOf('q:')===0?'<button type="button" data-q="'+esc(g[1].slice(2))+'">'+esc(g[0])+'</button>':'<a href="'+esc(g[1])+'">'+esc(g[0])+'</a>'}).join('')+'</div></div>'+
       '<label class="note">My level<br><select data-jd="'+j.id+'">'+lv.map(function(l,i){return '<option value="'+i+'"'+((jr[j.id]||0)===i?' selected':'')+'>'+l+'</option>'}).join('')+'</select></label></article>';
    }).join('');
  }).join('');
  root.addEventListener('change',function(ev){var t=ev.target;if(t.dataset&&t.dataset.jd){jr[t.dataset.jd]=+t.value;store.set('jd',jr);sum()}});
  root.addEventListener('click',function(ev){var b=ev.target.closest('button[data-q]');if(b){S.part='';S.q=b.dataset.q;$('#q').value=S.q;location.hash='#library';if(cur==='library')libUpdate()}});
  sum();
}

/* ---------- quiz ---------- */
var Q={list:[],i:0,score:0,wrong:{},part:'',done:false};
function renderQuiz(){
  var root=$('#v-quiz'),parts=B.parts.filter(function(p){return B.quiz.some(function(q){return q.part===p.id})});
  root.innerHTML='<div><h2>Quiz</h2><p class="muted">Ten quick questions. Pick one part or mix them all. Wrong answers show why.</p></div><div class="chips" id="qzChips"></div><div class="row"><button type="button" class="on" id="qzStart">Start quiz</button></div><div id="qzBody" class="quiz"></div>';
  function chips(){$('#qzChips').innerHTML=chip(!Q.part,'data-qp=""','All parts')+parts.map(function(p){return chip(Q.part===p.id,'data-qp="'+p.id+'"',esc(p.name))}).join('')}
  chips();
  function show(){
    var body=$('#qzBody');
    if(Q.i>=Q.list.length){
      var weak=Object.keys(Q.wrong);
      body.innerHTML='<div class="card"><h3>You scored '+Q.score+' of '+Q.list.length+'</h3><p class="muted" style="margin-top:6px">'+(weak.length?'Review these parts:':'Nothing to review. Try another part.')+'</p><div class="chips" style="margin-top:8px">'+weak.map(function(p){return '<a class="b" href="#library" data-gopart="'+p+'">'+esc(PN[p]||p)+'</a>'}).join('')+'</div></div>';
      return;
    }
    var q=Q.list[Q.i],opts=shuffle(q.o.map(function(t,i){return {t:t,r:i===q.a}}));
    body.innerHTML='<div class="card"><p class="note">Question '+(Q.i+1)+' of '+Q.list.length+' · '+esc(PN[q.part]||'')+'</p><h3 style="margin-top:4px">'+esc(q.q)+'</h3>'+
      opts.map(function(o,i){return '<button type="button" class="opt" data-r="'+(o.r?1:0)+'">'+esc(o.t)+'</button>'}).join('')+'<div id="qzFb" style="margin-top:12px"></div></div>';
  }
  root.addEventListener('click',function(ev){
    var b=ev.target.closest('button');if(!b)return;
    if(b.dataset.qp!==undefined){Q.part=b.dataset.qp;chips();return}
    if(b.id==='qzStart'){
      var pool=B.quiz.filter(function(q){return !Q.part||q.part===Q.part});
      Q.list=shuffle(pool).slice(0,10);Q.i=0;Q.score=0;Q.wrong={};show();return;
    }
    if(b.classList.contains('opt')&&!Q.answered){
      var q=Q.list[Q.i],right=b.dataset.r==='1';
      $$('.opt',root).forEach(function(x){x.disabled=true;if(x.dataset.r==='1')x.classList.add('right')});
      if(!right){b.classList.add('wrong');Q.wrong[q.part]=1}else Q.score++;
      $('#qzFb').innerHTML='<p><b>'+(right?'Right. ':'Not quite. ')+'</b>'+esc(q.w)+'</p><div class="row" style="margin-top:8px"><button type="button" class="on" id="qzNext">'+(Q.i+1>=Q.list.length?'See score':'Next question')+'</button></div>';
      return;
    }
    if(b.id==='qzNext'){Q.i++;show()}
  });
}

/* ---------- search box ---------- */
var qEl=$('#q'),sr=$('#sr'),timer=null;
var LBL={object:'Object map',report:'Report build guides',field:'Field paths',guide:'Guides',term:'Glossary',pb:'Playbooks',phrase:'Meeting phrases',tpl:'Templates and checklists',anim:'Animations',lab:'Labs',jd:'Job map'};
/* Quick answers rank first only for a natural question with a confident match.
   An exact title or a matching report plan keeps its existing first place. */
function quickGroup(q,res){
  var qm=B.quick?B.quick.match(q).slice(0,3):[];
  if(!qm.length)return {html:'',first:false};
  var top=res[0],oc=typeof B.objectIntent==='function'?B.objectIntent(q):null;
  var keep=top&&(top.tl===q.toLowerCase()||(top.type==='report'&&B.matchReport(top.ref,q))||(oc&&top.id===oc.id));
  return {first:B.quick.natural(q)&&qm[0].strong&&!keep,
    html:'<div class="g">Quick answers ('+qm.length+')</div>'+qm.map(function(m){
      return '<a class="qa" href="#'+esc(m.item.id)+'"><span class="t">'+esc(m.item.question)+'</span><span class="s">'+esc(m.item.answer.slice(0,100))+'</span></a>';
    }).join('')};
}
/* A hand-crafted object walkthrough becomes the first result only on a strong, specific intent.
   An exact title or the staffing-event termination plan keeps first place. */
function objectGroup(q,res){
  if(typeof B.objectIntent!=='function')return {html:'',id:''};
  var c=null;try{c=B.objectIntent(q)}catch(e){c=null}
  if(!c||!/^o-[a-z0-9-]+$/.test(c.id||''))return {html:'',id:''};
  var top=res[0];
  if(top&&(top.tl===q.toLowerCase()||(top.id==='r-termination'&&B.intent(q).indexOf('termination')>-1)))return {html:'',id:''};
  return {id:c.id,html:'<div class="g">Object walkthrough</div><a class="r" href="#'+esc(c.id)+'"><span class="t">'+esc(c.title)+'</span><span class="s">'+
    esc((c.path||[]).join(' → ').slice(0,100))+(c.conditional?' · Confirm this route':'')+'</span></a>'};
}
function dropdown(q){
  var res=B.search(q),qg=quickGroup(q,res),og=objectGroup(q,res);
  if(!res.length&&!qg.html&&!og.html){sr.innerHTML='<div class="none">No match. Try a shorter word.</div>';sr.hidden=false;return}
  var g={};res.forEach(function(d){if(og.id&&d.id===og.id)return;(g[d.type]=g[d.type]||[]).push(d)});
  var qFirst=qg.first&&!og.html;
  var h=og.html+(qFirst?qg.html:'');
  if(res.partial)h+='<div class="none">No exact match. Showing results for some of your words.</div>';
  Object.keys(g).forEach(function(k){
    if(!g[k])return;
    h+='<div class="g">'+LBL[k]+' ('+g[k].length+')</div>'+g[k].slice(0,5).map(function(d){
      return '<a class="r" href="#'+d.id+'"><span class="t">'+esc(d.title.length>70?d.title.slice(0,70)+'...':d.title)+'</span><span class="s">'+esc((d.sn||'').slice(0,100))+'</span></a>';
    }).join('');
  });
  if(!qFirst)h+=qg.html;
  if(g.term&&g.term.length>5)h+='<button type="button" class="all" data-all="1">See all '+g.term.length+' terms in the glossary</button>';
  sr.innerHTML=h;sr.hidden=false;sr.scrollTop=0;
}
qEl.addEventListener('input',function(){
  clearTimeout(timer);
  var v=qEl.value.trim();
  timer=setTimeout(function(){
    if(cur==='library'){if(v)S.part='';S.q=v;libUpdate()}
    if(v)dropdown(v);else sr.hidden=true;
  },90);
});
qEl.addEventListener('keydown',function(ev){
  if(ev.key==='Escape'){clearTimeout(timer);qEl.value='';sr.hidden=true;if(cur==='library'){S.q='';libUpdate()}qEl.blur()}
  else if(ev.key==='Enter'){
    var v=qEl.value.trim();if(!v)return;
    clearTimeout(timer);dropdown(v);var first=$('a.r,a.qa',sr);
    if(first){first.click()}
    else{S.part='';S.q=v;location.hash='#library';if(cur==='library')libUpdate()}
  }else if(ev.key==='ArrowDown'&&!sr.hidden){var f=$('a.r,a.qa',sr);if(f){ev.preventDefault();f.focus()}}
});
sr.addEventListener('click',function(ev){
  var b=ev.target.closest('[data-all]');
  if(b){S.part='';S.lv=0;S.kd='';S.hide=false;S.q=qEl.value.trim();sr.hidden=true;location.hash='#library';if(cur==='library')libUpdate();return}
  var link=ev.target.closest('a.r,a.qa');
  if(link){
    sr.hidden=true;
    if(link.hash===location.hash){ev.preventDefault();route()}
  }
});
sr.addEventListener('keydown',function(ev){
  var a=$$('a.r,a.qa',sr),i=a.indexOf(document.activeElement);
  if(ev.key==='ArrowDown'&&i<a.length-1){ev.preventDefault();a[i+1].focus()}
  else if(ev.key==='ArrowUp'){ev.preventDefault();if(i>0)a[i-1].focus();else qEl.focus()}
  else if(ev.key==='Escape'){sr.hidden=true;qEl.focus()}
});
document.addEventListener('click',function(ev){if(!ev.target.closest('.sw')){clearTimeout(timer);sr.hidden=true}});
document.addEventListener('keydown',function(ev){
  if(ev.key==='/'&&!/^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement||{}).tagName)){ev.preventDefault();qEl.focus();qEl.select()}
});
/* part links from anywhere */
document.addEventListener('click',function(ev){
  var a=ev.target.closest('[data-gopart]');
  if(a){ev.preventDefault();S.part=a.dataset.gopart;S.q='';S.lv=0;S.kd='';qEl.value='';if(location.hash==='#library'){show('library')}else location.hash='#library'}
});

/* ---------- router ---------- */
var R={start:renderStart,library:renderLibrary,movie:renderMovie,animations:renderAnims,playbooks:renderPlaybooks,meetings:renderMeetings,labs:renderLabs,jobmap:renderJobmap,quiz:renderQuiz};
function show(tab,focus){
  cur=tab;
  clearTimeout(timer);sr.hidden=true;
  var crumb=$('#crumb');
  crumb.hidden=tab==='start';
  crumb.innerHTML='<a href="#start">Start</a> / '+TABS.find(t=>t[0]===tab)[1];
  if(tab==='guides'){
    B.showGuide(focus,esc);
    crumb.innerHTML+=' / '+esc($('#v-guides h1').textContent);
    focus=null;
  }
  TABS.forEach(function(t){$('#v-'+t[0]).hidden=t[0]!==tab});
  $$('#tabs a').forEach(function(a){if(a.dataset.tab===tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(tab==='library'){
    if(focus){S.q='';S.part='';S.lv=0;S.kd='';S.hide=false;qEl.value=''}
    renderLibrary();
  }else if(tab==='reports'){B.showReports(focus,esc);focus=null}
  else if(tab==='fields'){B.showFields(esc)}
  else if(tab==='objects'){
    if(typeof B.showObjects==='function')B.showObjects(focus,esc);
    else $('#v-objects').innerHTML='<div class="card"><h1>Object map</h1><p>The object map is not loaded. Use the <a href="#fields">field finder</a> or the <a href="#reports">report catalog</a>.</p></div>';
    var oc=focus&&(B.objectCases||[]).filter(function(c){return c.id===focus})[0];
    if(oc)crumb.innerHTML='<a href="#start">Start</a> / <a href="#objects">Object map</a> / '+esc(oc.title);
  }
  else if(tab==='start'){renderStart(focus);focus=null}
  else if(tab!=='guides'&&!rendered[tab]){R[tab]();rendered[tab]=1}
  if(tab==='guides'){
    var step=$('#v-guides [aria-current="step"]');
    step.parentElement.scrollLeft=step.offsetLeft;
  }
  if(focus&&!document.getElementById(focus)){
    if(tab==='animations')$('#anChips button').click();
    if(tab==='playbooks')$('#pbChips button').click();
  }
  gtPop.hidden=true;
  if(tab!=='fields')annotateDOM($('#v-'+tab));
  if(focus){
    var el=document.getElementById(focus);
    if(el){
      if(el.tagName==='DETAILS')el.open=true;
      if(el.classList.contains('e')){var mo=$('.more',el);if(mo){mo.hidden=false;var tg=$('.tg',el);if(tg)tg.textContent='Hide details'}}
      el.scrollIntoView({block:'start'});
      el.classList.add('flash');setTimeout(function(){el.classList.remove('flash')},2200);
    }
  }else window.scrollTo(0,0);
  if(tab==='start'&&B.quick)B.quick.afterShow();
}
function route(){
  var h=(location.hash||'#start').slice(1)||'start',tab='start',focus=null;
  if(TABS.some(function(t){return t[0]===h}))tab=h;
  else if(/^r-/.test(h)){tab='reports';focus=h}
  else if(/^f-/.test(h)){tab='fields';focus=h}
  else if(/^o-/.test(h)){tab='objects';focus=h}
  else if(/^g-/.test(h)){tab='guides';focus=h}
  else if(/^t-/.test(h)){tab='library';focus=h}
  else if(/^a-/.test(h)){tab='animations';focus=h}
  else if(/^p-/.test(h)){tab='playbooks';focus=h}
  else if(/^m-/.test(h)){tab='meetings';focus=h;
    var isT=/^m-t-/.test(h),isC=/^m-c-/.test(h);M.sub=isT?'templates':isC?'checks':'phrases';M.theme='';rendered.meetings=0}
  else if(/^l-/.test(h)){tab='labs';focus=h}
  else if(/^j-/.test(h)){tab='jobmap';focus=h}
  else if(/^q-/.test(h)){tab='start';focus=h}
  show(tab,focus);
}
$('.skip').onclick=function(ev){
  ev.preventDefault();
  $('#main').focus({preventScroll:true});
  window.scrollTo(0,0);
};
B.buildIndex();
document.addEventListener('toggle',function(ev){
  if(ev.target&&ev.target.open)setTimeout(function(){annotateDOM(ev.target)},0);
},true);
window.addEventListener('hashchange',route);
route();
})();
