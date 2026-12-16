/* Labs: small tools that run in the browser with dummy data. */
(function(){
'use strict';
var B=window.BOOK;
function $(s,r){return (r||document).querySelector(s)}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}

B.L({id:'l-csv',title:'CSV file checker',desc:'Paste a CSV file. The tool finds the usual problems: wrong column counts, duplicate keys, bad dates, empty cells, hidden spaces.',tags:'csv file check excel header duplicate date encoding bom'});
B.L({id:'l-recon',title:'Reconcile two lists',desc:'Paste the IDs Workday sent and the IDs the vendor loaded. See what is missing, extra or duplicated.',tags:'reconciliation count missing duplicate compare'});
B.L({id:'l-xpath',title:'XPath and XSLT playground',desc:'Try XPath and XSLT on a small dummy report. Use the same ideas that Workday transformations use.',tags:'xml xpath xslt namespace transform csv raas'});
B.L({id:'l-time',title:'Time travel: effective date and entry date',desc:'Move two dates and watch one worker change. See why a change entered late causes retro pay.',tags:'effective date entry moment as-of history backdated retro worker history'});
B.L({id:'l-map',title:'Mapping table builder',desc:'Build the mapping table every integration needs. Copy it as CSV for Excel or a ticket.',tags:'mapping document template transformation field'});
B.L({id:'l-dates',title:'Dates and time zones',desc:'See why 01/12/2026 is unsafe, and why a midnight date can move to the day before in another time zone.',tags:'date format iso 8601 time zone utc offset'});

B.L({id:'l-division',title:'Division finder and test-data generator',desc:'Pick a scenario. See the dummy workers and events to create, the Workday steps, and the answer a correct report must give for any date.',tags:'division test data dummy future dated pending transfer level 1 2 3 as of query sql'});

B.L({id:'l-xslt',title:'XSLT playground',desc:'19 examples plus 6 broken ones: flat and nested Workday-style XML in, CSV or new XML out. Change a rule and run it.',tags:'xslt xml csv transform stylesheet for-each value-of template namespace convert pipe sort filter'});

B.L({id:'l-xtree',title:'XML tree and XPath explorer',desc:'See objects inside objects. Click a line to get its XPath and what kind of thing it is.',tags:'xml tree xpath objects hierarchy related business object descriptor id wid reference nested repeating'});

B.L({id:'l-xmljson',title:'XML and JSON basics: check and convert',desc:'Type or paste XML or JSON. Check it, get plain-English errors, and convert both ways. Seven examples including broken ones.',tags:'xml json basics convert validate well-formed attribute array repeating namespace error trailing comma'});

B.L({id:'l-cf-picker',title:'Which Calculated Field do I need?',desc:'Answer 3 plain-English questions (no programming). Get the exact Workday Calculated Field, why it fits, and a step-by-step dummy-data recipe.',tags:'calculated field lrv emi esi ari evaluate expression true false format date concatenate substring pbo rbo case worker additional jobs'});

B.L({id:'l-report-hunter',title:'Report Field Hunter & RBO Hop Planner',desc:'Building a Workday report and lost in PBO -> RBO -> RBO? Pick your report type and hop shape to get the exact X-ray shortcut, whether you even need a CF, and the inside-out build order.',tags:'report building field hunting pbo rbo multi-hop business object details report fields and values lrv esi emi ari advanced matrix simple'});

B.L({id:'l-error-decoder',title:'SFTP, Control-M & Workday Error Decoder',desc:'Pick an SFTP, Control-M, or Workday Integration Event error to see what it indicates in plain English, where to check first, how to resolve it, and a ready-to-copy escalation note.',tags:'sftp control-m controlm mft workday integration events error decoder timeout auth fail host key temp file oscompstat wait condition completed with errors blank columns'});

B.L({id:'l-screen-finder',title:'Which Workday Screen Do I Go To? (Functional Navigator)',desc:'Given ANY piece of info HR/Payroll asks for (Additional Jobs, Terminations, Pay, Orgs, Security, IDs), get the exact Workday click path, what to check, functional gotchas, and how to pull it into a report.',tags:'workday screen functional navigator worker profile worker history additional jobs end additional job terminate compensation pay benefits time off security view ids report fields and values'});

B.L({id:'l-tool-picker',title:'Which Workday integration tool do I pick?',desc:'EIB, Core Connector, Document Transformation, RaaS, or Studio? Answer 3 plain-English questions and get the exact tool plus what to say in a meeting.',tags:'eib core connector document transformation studio raas api pick tool which tool outbound inbound delta'});

var BUILD={};

/* ---------- csv ---------- */
function parseCSV(text,d){
  var rows=[],row=[],cur='',q=false,i=0,n=text.length,c;
  while(i<n){
    c=text.charAt(i);
    if(q){
      if(c==='"'){if(text.charAt(i+1)==='"'){cur+='"';i+=2;continue}q=false;i++;continue}
      cur+=c;i++;continue;
    }
    if(c==='"'){q=true;i++;continue}
    if(c===d){row.push(cur);cur='';i++;continue}
    if(c==='\r'){i++;continue}
    if(c==='\n'){row.push(cur);rows.push(row);row=[];cur='';i++;continue}
    cur+=c;i++;
  }
  if(cur!==''||row.length){row.push(cur);rows.push(row)}
  return {rows:rows,openQuote:q};
}
BUILD['l-csv']=function(el){
  var SAMPLE='EmployeeID,FirstName,LastName,StartDate,Organization\nE1001,Priya,Sharma,2026-12-01,Data Team\nE1002,Sam ,Lee,01/10/2026,Finance\nE1003,Ana,"Costa, Jr",2025-06-15,Payroll Team\nE1003,Ravi,Iyer,2027-01-10,Data Team\nE1005,Mei,Tan,2026-11-15\nE1006,José,Cruz,2026-11-20,';
  el.innerHTML='<p class="muted">Paste dummy data only. The check runs in your browser. Nothing is sent anywhere.</p>'+
   '<textarea id="csvIn" spellcheck="false" aria-label="CSV text"></textarea>'+
   '<div class="row"><button type="button" class="on" id="csvRun">Check file</button><button type="button" id="csvSample">Load sample with problems</button><label class="note">Key column <select id="csvKey"></select></label></div>'+
   '<div id="csvOut" class="list"></div>';
  var ta=$('#csvIn',el);ta.value=SAMPLE;
  function keySel(){
    var text=ta.value.replace(/^﻿/,''),first=text.split('\n')[0]||'',d=detect(first),h=parseCSV(first,d).rows[0]||[];
    $('#csvKey',el).innerHTML=h.map(function(x,i){return '<option value="'+i+'">'+esc(x||('Column '+(i+1)))+'</option>'}).join('');
  }
  function detect(line){
    var best=',',bc=-1;[',',';','|','\t'].forEach(function(d){var c=line.split(d).length;if(c>bc){bc=c;best=d}});return best;
  }
  function run(){
    var raw=ta.value,out=[],bom=raw.charCodeAt(0)===0xFEFF,text=bom?raw.slice(1):raw;
    if(!text.trim()){$('#csvOut',el).innerHTML='<p class="note">Paste some CSV first.</p>';return}
    var d=detect(text.split('\n')[0]),P=parseCSV(text,d),rows=P.rows;
    while(rows.length&&rows[rows.length-1].join('')==='')rows.pop();
    var head=rows[0]||[],n=head.length;
    function add(l,m){out.push({l:l,m:m})}
    add('ok','Delimiter looks like "'+(d==='\t'?'tab':d)+'". '+rows.length+' rows including the header. '+n+' columns.');
    if(bom)add('chk','The file starts with a hidden BOM mark. Some systems read it as part of the first column name. Ask the receiver if they accept it.');
    var crlf=/\r\n/.test(raw),lf=/[^\r]\n/.test(raw);
    add(crlf&&lf?'chk':'ok','Line endings: '+(crlf&&lf?'mixed (Windows and Unix). Pick one.':crlf?'Windows (CRLF).':'Unix (LF).'));
    if(P.openQuote)add('bad','A quote mark is never closed. Everything after it may be read as one cell.');
    var badCount=[];rows.forEach(function(r,i){if(i>0&&r.length!==n)badCount.push((i+1)+' ('+r.length+' columns)')});
    add(badCount.length?'bad':'ok',badCount.length?'Rows with the wrong number of columns (expected '+n+'): row '+badCount.slice(0,8).join(', row ')+'.':'Every row has '+n+' columns.');
    var ki=+($('#csvKey',el).value||0),seen={},dup=[];
    rows.slice(1).forEach(function(r,i){var k=(r[ki]||'').trim();if(!k)return;if(seen[k]){dup.push(k+' (rows '+seen[k]+' and '+(i+2)+')')}else seen[k]=i+2});
    add(dup.length?'bad':'ok',dup.length?'Duplicate values in key column "'+(head[ki]||ki+1)+'": '+dup.slice(0,8).join(', ')+'.':'No duplicates in key column "'+(head[ki]||ki+1)+'".');
    var empt=[];head.forEach(function(h,c){var k=0;rows.slice(1).forEach(function(r){if(r.length>c&&(r[c]||'').trim()==='')k++});if(k)empt.push(h+': '+k)});
    add(empt.length?'chk':'ok',empt.length?'Empty cells in: '+empt.join('; ')+'. Is each one allowed?':'No empty cells.');
    var sp=0;rows.forEach(function(r){r.forEach(function(c){if(c!==c.trim())sp++})});
    add(sp?'chk':'ok',sp?sp+' cell(s) have a space at the start or end. Many systems treat "Sam " and "Sam" as different.':'No hidden spaces at the start or end of cells.');
    head.forEach(function(h,c){
      if(!/date/i.test(h))return;
      var bad=[];rows.slice(1).forEach(function(r,i){var v=(r[c]||'').trim();if(v&&!/^\d{4}-\d{2}-\d{2}$/.test(v))bad.push('row '+(i+2)+' "'+v+'"')});
      add(bad.length?'bad':'ok',bad.length?'Column "'+h+'" is not all yyyy-mm-dd: '+bad.slice(0,6).join(', ')+'. Is 01/10/2026 the 1st of October or the 10th of January?':'Column "'+h+'" is all yyyy-mm-dd.');
    });
    var na=0;rows.forEach(function(r){if(/[^\x00-\x7f]/.test(r.join('')))na++});
    if(na)add('chk',na+' row(s) have non-English letters (like é). Check the file is saved as UTF-8 and the receiver accepts UTF-8.');
    var lbl={ok:'OK',chk:'Check',bad:'Problem'},cls={ok:'ok',chk:'chk',bad:'bad'};
    var tbl='<div class="wide"><table class="tbl"><tr>'+head.map(function(h){return '<th>'+esc(h)+'</th>'}).join('')+'</tr>'+rows.slice(1,7).map(function(r){return '<tr>'+head.map(function(h,i){return '<td>'+esc(r[i]==null?'(missing)':r[i])+'</td>'}).join('')+'</tr>'}).join('')+'</table></div>';
    $('#csvOut',el).innerHTML='<div class="card">'+out.map(function(o){return '<p><span class="'+cls[o.l]+'">'+lbl[o.l]+'</span> '+esc(o.m)+'</p>'}).join('')+'</div><div class="card"><h4>First rows as a table</h4>'+tbl+'</div>';
  }
  $('#csvRun',el).onclick=run;
  $('#csvSample',el).onclick=function(){ta.value=SAMPLE;keySel();run()};
  ta.addEventListener('input',keySel);
  keySel();run();
};

/* ---------- reconcile ---------- */
BUILD['l-recon']=function(el){
  el.innerHTML='<p class="muted">One ID per line, or separated by commas. Dummy IDs only.</p><div class="two"><div><label class="note">A: Sent by Workday</label><textarea id="rA" spellcheck="false"></textarea></div><div><label class="note">B: Loaded by the vendor</label><textarea id="rB" spellcheck="false"></textarea></div></div>'+
   '<div class="row"><button type="button" class="on" id="rRun">Compare</button><button type="button" id="rSample">Load sample</button><label class="note"><input type="checkbox" id="rCase" checked> Ignore upper and lower case</label></div><div id="rOut" class="list"></div>';
  var A=$('#rA',el),Bx=$('#rB',el);
  function items(s,ic){return s.split(/[\n,;\t]+/).map(function(x){x=x.trim();return ic?x.toLowerCase():x}).filter(Boolean)}
  function count(a){var m={};a.forEach(function(x){m[x]=(m[x]||0)+1});return m}
  function run(){
    var ic=$('#rCase',el).checked,a=items(A.value,ic),b=items(Bx.value,ic),ca=count(a),cb=count(b);
    var ua=Object.keys(ca),ub=Object.keys(cb);
    var miss=ua.filter(function(x){return !cb[x]}),extra=ub.filter(function(x){return !ca[x]});
    var da=ua.filter(function(x){return ca[x]>1}),db=ub.filter(function(x){return cb[x]>1});
    var match=ua.filter(function(x){return cb[x]}).length;
    function row(l,v,cls){return '<tr><td>'+l+'</td><td class="'+(cls||'')+'">'+v+'</td></tr>'}
    function lst(x){return x.length?esc(x.join(', ')):'none'}
    $('#rOut',el).innerHTML='<div class="card wide"><table class="tbl">'+
      row('A total rows',a.length)+row('B total rows',b.length)+row('A unique IDs',ua.length)+row('B unique IDs',ub.length)+row('Matched',match,'ok')+
      row('In A but not in B (missing)',lst(miss),miss.length?'bad':'ok')+row('In B but not in A (extra)',lst(extra),extra.length?'bad':'ok')+
      row('Duplicates inside A',lst(da),da.length?'chk':'ok')+row('Duplicates inside B',lst(db),db.length?'chk':'ok')+'</table></div>'+
      '<p class="note">Counts alone can lie. 118 sent and 118 loaded can still hide two missing and two extra. Always compare the IDs.</p>';
  }
  $('#rRun',el).onclick=run;
  $('#rSample',el).onclick=function(){A.value='E1001\nE1002\nE1003\nE1004\nE1005\nE1006';Bx.value='E1001\nE1002\nE1002\nE1004\nE1006\nE1009';run()};
  A.value='E1001\nE1002\nE1003\nE1004\nE1005\nE1006';Bx.value='E1001\nE1002\nE1002\nE1004\nE1006\nE1009';run();
};

/* ---------- xpath and xslt ---------- */
BUILD['l-xpath']=function(el){
  var XML='<?xml version="1.0" encoding="UTF-8"?>\n<wd:Report_Data xmlns:wd="urn:com.workday.report/Payroll_Worker_Report">\n  <wd:Report_Entry>\n    <wd:Employee_ID>E1001</wd:Employee_ID>\n    <wd:First_Name>Priya</wd:First_Name>\n    <wd:Last_Name>Sharma</wd:Last_Name>\n    <wd:Organization>Data Team</wd:Organization>\n    <wd:Hire_Date>2026-12-01</wd:Hire_Date>\n    <wd:Monthly_Pay>5400</wd:Monthly_Pay>\n  </wd:Report_Entry>\n  <wd:Report_Entry>\n    <wd:Employee_ID>E1002</wd:Employee_ID>\n    <wd:First_Name>Sam</wd:First_Name>\n    <wd:Last_Name>Lee</wd:Last_Name>\n    <wd:Organization>Finance</wd:Organization>\n    <wd:Hire_Date>2026-10-01</wd:Hire_Date>\n    <wd:Monthly_Pay>4800</wd:Monthly_Pay>\n  </wd:Report_Entry>\n  <wd:Report_Entry>\n    <wd:Employee_ID>E1003</wd:Employee_ID>\n    <wd:First_Name>Ana</wd:First_Name>\n    <wd:Last_Name>Costa</wd:Last_Name>\n    <wd:Organization>Payroll Team</wd:Organization>\n    <wd:Hire_Date>2025-06-15</wd:Hire_Date>\n    <wd:Monthly_Pay>6100</wd:Monthly_Pay>\n  </wd:Report_Entry>\n  <wd:Report_Entry>\n    <wd:Employee_ID>E1004</wd:Employee_ID>\n    <wd:First_Name>Ravi</wd:First_Name>\n    <wd:Last_Name>Iyer</wd:Last_Name>\n    <wd:Organization>Data Team</wd:Organization>\n    <wd:Hire_Date>2027-01-10</wd:Hire_Date>\n    <wd:Monthly_Pay>5000</wd:Monthly_Pay>\n  </wd:Report_Entry>\n</wd:Report_Data>';
  var NSX='xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:wd="urn:com.workday.report/Payroll_Worker_Report"';
  var XP=[
   ['Count the workers','count(//wd:Report_Entry)'],
   ['IDs in Data Team','//wd:Report_Entry[wd:Organization=\'Data Team\']/wd:Employee_ID'],
   ['Last names with pay over 5000','//wd:Report_Entry[wd:Monthly_Pay>5000]/wd:Last_Name'],
   ['Total monthly pay','sum(//wd:Monthly_Pay)']
  ];
  var XS=[
   ['XML to CSV','<xsl:stylesheet version="1.0" '+NSX+'>\n  <xsl:output method="text"/>\n  <xsl:template match="/">\n    <xsl:text>EmployeeID,FirstName,LastName,StartDate&#10;</xsl:text>\n    <xsl:for-each select="wd:Report_Data/wd:Report_Entry">\n      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>\n      <xsl:value-of select="wd:First_Name"/><xsl:text>,</xsl:text>\n      <xsl:value-of select="wd:Last_Name"/><xsl:text>,</xsl:text>\n      <xsl:value-of select="wd:Hire_Date"/><xsl:text>&#10;</xsl:text>\n    </xsl:for-each>\n  </xsl:template>\n</xsl:stylesheet>','EmployeeID,FirstName,LastName,StartDate\nE1001,Priya,Sharma,2026-12-01\nE1002,Sam,Lee,2026-10-01\nE1003,Ana,Costa,2025-06-15\nE1004,Ravi,Iyer,2027-01-10\n'],
   ['XML to new XML (Data Team only)','<xsl:stylesheet version="1.0" '+NSX+'>\n  <xsl:output method="xml" indent="yes"/>\n  <xsl:template match="/">\n    <Workers>\n      <xsl:for-each select="wd:Report_Data/wd:Report_Entry[wd:Organization=\'Data Team\']">\n        <Worker id="{wd:Employee_ID}">\n          <Name><xsl:value-of select="concat(wd:First_Name,\' \',wd:Last_Name)"/></Name>\n          <Pay><xsl:value-of select="wd:Monthly_Pay"/></Pay>\n        </Worker>\n      </xsl:for-each>\n    </Workers>\n  </xsl:template>\n</xsl:stylesheet>','<Workers>\n  <Worker id="E1001">\n    <Name>Priya Sharma</Name>\n    <Pay>5400</Pay>\n  </Worker>\n  <Worker id="E1004">\n    <Name>Ravi Iyer</Name>\n    <Pay>5000</Pay>\n  </Worker>\n</Workers>']
  ];
  el.innerHTML='<p class="muted">The dummy XML below looks like a Workday report (RaaS) output. Notice the <code>wd:</code> prefix. You must use it in every XPath step.</p>'+
   '<label class="note">1. The XML</label><textarea id="xX" spellcheck="false" style="min-height:220px"></textarea>'+
   '<h4>XPath: pick values out of the XML</h4><div class="chips" id="xPre"></div><input type="text" id="xP" style="width:100%;font-family:var(--f-mono)" aria-label="XPath expression"><div class="row"><button type="button" class="on" id="xRun">Run XPath</button></div><pre class="out" id="xO"></pre>'+
   '<h4>XSLT: rebuild the XML into another shape</h4><div class="chips" id="xsPre"></div><textarea id="xS" spellcheck="false" style="min-height:260px" aria-label="XSLT stylesheet"></textarea><div class="row"><button type="button" class="on" id="xsRun">Run XSLT</button></div><pre class="out" id="xsO"></pre><p class="note" id="xsNote"></p>';
  var xX=$('#xX',el),xP=$('#xP',el),xS=$('#xS',el),xO=$('#xO',el),xsO=$('#xsO',el),curXS=0;
  xX.value=XML;xP.value=XP[1][1];xS.value=XS[0][1];
  $('#xPre',el).innerHTML=XP.map(function(p,i){return '<button type="button" class="chip" data-i="'+i+'">'+esc(p[0])+'</button>'}).join('');
  $('#xsPre',el).innerHTML=XS.map(function(p,i){return '<button type="button" class="chip" data-i="'+i+'">'+esc(p[0])+'</button>'}).join('');
  function parse(){var d=new DOMParser().parseFromString(xX.value,'application/xml');var e=d.querySelector('parsererror');return e?{err:e.textContent.slice(0,300)}:{doc:d}}
  function runX(){
    var p=parse();if(p.err){xO.textContent='The XML is not well-formed. Fix it first.\n'+p.err;return}
    var doc=p.doc,ns=doc.documentElement.namespaceURI;
    try{
      var r=doc.evaluate(xP.value,doc,function(x){return x==='wd'?ns:null},XPathResult.ANY_TYPE,null),t=r.resultType,lines=[];
      if(t===1)lines.push('Number: '+r.numberValue);
      else if(t===2)lines.push('Text: '+r.stringValue);
      else if(t===3)lines.push('True or false: '+r.booleanValue);
      else{var n,k=0;while((n=r.iterateNext())&&k<60){k++;lines.push(n.nodeType===1?(n.children.length?new XMLSerializer().serializeToString(n):n.nodeName+' = '+n.textContent):n.textContent)}lines.unshift(k+' node(s) found'+(k?':':'. Check the wd: prefix and the spelling.'))}
      xO.textContent=lines.join('\n');
    }catch(e){xO.textContent='XPath problem: '+e.message}
  }
  function runS(){
    var p=parse();if(p.err){xsO.textContent='The XML is not well-formed. Fix it first.\n'+p.err;return}
    if(typeof XSLTProcessor==='undefined'){xsO.textContent='This browser has no built-in XSLT. XPath still works. Try Firefox or Safari. The expected output for the sample is shown below the box.\n\nExpected:\n'+XS[curXS][2];return}
    try{
      var sd=new DOMParser().parseFromString(xS.value,'application/xml'),se=sd.querySelector('parsererror');
      if(se){xsO.textContent='The XSLT is not well-formed XML:\n'+se.textContent.slice(0,300);return}
      var pr=new XSLTProcessor();pr.importStylesheet(sd);
      var res=pr.transformToDocument(p.doc),txt;
      if(/method\s*=\s*["']text["']/.test(xS.value))txt=res.documentElement?res.documentElement.textContent:'';
      else txt=new XMLSerializer().serializeToString(res);
      xsO.textContent=txt||'(empty output)';
    }catch(e){xsO.textContent='XSLT problem: '+e.message}
  }
  $('#xRun',el).onclick=runX;$('#xsRun',el).onclick=runS;
  $('#xPre',el).onclick=function(ev){var b=ev.target.closest('button');if(b){xP.value=XP[+b.dataset.i][1];runX()}};
  $('#xsPre',el).onclick=function(ev){var b=ev.target.closest('button');if(b){curXS=+b.dataset.i;xS.value=XS[curXS][1];runS()}};
  $('#xsNote',el).textContent='XSLT here is version 1.0, built into most browsers. Workday supports XSLT in its tools. Check which version your tenant uses.';
  runX();runS();
};

/* ---------- time travel ---------- */
BUILD['l-time']=function(el){
  var EV=[
   {k:'Hire',eff:'2026-12-01',ent:'2026-11-10',set:{status:'Active',org:'Data Team',job:'Data Analyst',pay:5000}},
   {k:'Pay change',eff:'2027-01-01',ent:'2026-12-15',set:{pay:5300}},
   {k:'Transfer',eff:'2027-03-01',ent:'2027-02-10',set:{org:'Payroll Team',job:'Payroll Analyst'}},
   {k:'Pay correction (late fix)',eff:'2027-01-01',ent:'2027-04-10',set:{pay:5400}},
   {k:'Terminate',eff:'2027-09-30',ent:'2027-09-01',set:{status:'Terminated'}}
  ];
  el.innerHTML='<p class="muted">Priya Sharma, dummy worker. Every change has two dates. <b>Effective date</b>: when it counts. <b>Entry date</b>: when someone typed it in. Pick one date for each, or tap a preset.</p>'+
   '<div class="chips" id="tP"></div><div class="two"><label class="note">As of effective date<br><input type="date" id="tE" value="2027-03-15"></label><label class="note">What was known on (entry date)<br><input type="date" id="tN" value="2027-03-15"></label></div>'+
   '<div class="res" id="tR"></div><ul class="ev" id="tL"></ul><p class="tech" id="tT"></p>';
  var PRE=[['Mar 2027, asked on 15 Mar','2027-03-15','2027-03-15'],['Same Mar date, asked on 1 May','2027-03-15','2027-05-01'],['Before the hire','2026-11-15','2026-11-20'],['After leaving','2027-10-15','2027-10-15']];
  $('#tP',el).innerHTML=PRE.map(function(p,i){return '<button type="button" class="chip" data-i="'+i+'">'+esc(p[0])+'</button>'}).join('');
  var tE=$('#tE',el),tN=$('#tN',el);
  function run(){
    var e=tE.value,n=tN.value;if(!e||!n)return;
    var st={status:'Not hired yet',org:'None',job:'None',pay:'None'};
    var live=EV.filter(function(x){return x.ent<=n&&x.eff<=e}).sort(function(a,b){return a.eff<b.eff?-1:a.eff>b.eff?1:(a.ent<b.ent?-1:1)});
    live.forEach(function(x){for(var k in x.set)st[k]=x.set[k]});
    if(st.status==='Terminated'){st.org='None';st.job='None';st.pay='None'}
    $('#tR',el).innerHTML=[['Status',st.status],['Organization',st.org],['Job',st.job],['Monthly pay',st.pay==='None'?'None':'$'+st.pay]].map(function(x){return '<div><small>'+x[0]+'</small><b>'+esc(x[1])+'</b></div>'}).join('');
    $('#tL',el).innerHTML=EV.map(function(x){
      var on=x.ent<=n&&x.eff<=e,why=on?'counts':(x.eff>e?'not effective yet':'not entered yet');
      return '<li class="'+(on?'live':'off')+'"><b>'+esc(x.k)+'</b> · effective '+x.eff+' · entered '+x.ent+' · <i>'+why+'</i></li>';
    }).join('');
    var late=live.filter(function(x){return x.ent>x.eff&&x.ent>e&&false});
    var back=live.filter(function(x){return x.ent>e});
    $('#tT',el).textContent=back.length?'Some changes that count for '+e+' were typed in after '+e+'. Anyone who asked on '+e+' got an older answer. If payroll already ran, it must now fix the past. This is called retro pay.':'Everything that counts for this date was already entered on this date. No retro surprise.';
  }
  tE.onchange=run;tN.onchange=run;tE.oninput=run;tN.oninput=run;
  $('#tP',el).onclick=function(ev){var b=ev.target.closest('button');if(!b)return;var p=PRE[+b.dataset.i];tE.value=p[1];tN.value=p[2];run()};
  run();
};

/* ---------- mapping builder ---------- */
BUILD['l-map']=function(el){
  var EX=[
   ['EmployeeID','Worker ID','Copy as is','Yes','E1001','Key for payroll'],
   ['FirstName','Legal first name','Trim spaces','Yes','Priya',''],
   ['StartDate','Hire date','Format as yyyy-mm-dd','Yes','2026-12-01','Vendor rejects other formats'],
   ['OrgCode','Supervisory organization ID','Value map: ORG_021 to D21','Yes','D21','Vendor uses short codes'],
   ['PrimaryJob','Primary job flag','true to Y, false to N','Yes','Y','Needed when a worker has two jobs']
  ];
  var H=['Target field','Source field','Rule','Required','Example','Notes'],rows=[];
  el.innerHTML='<p class="muted">A mapping table says: this source field becomes that target field, with this rule. Keep it with your test evidence. Dummy values only.</p><div class="wide" id="mT"></div><div class="row"><button type="button" id="mAdd">Add row</button><button type="button" id="mDel">Remove last row</button><button type="button" id="mEx">Load example</button><button type="button" class="on" id="mCsv">Copy as CSV</button></div>';
  function draw(){
    $('#mT',el).innerHTML='<table class="tbl"><tr>'+H.map(function(h){return '<th>'+h+'</th>'}).join('')+'</tr>'+rows.map(function(r,i){return '<tr>'+r.map(function(c,j){return '<td><input type="text" data-r="'+i+'" data-c="'+j+'" value="'+esc(c)+'" aria-label="'+H[j]+' row '+(i+1)+'" style="min-width:120px;width:100%"></td>'}).join('')+'</tr>'}).join('')+'</table>';
  }
  rows=EX.map(function(r){return r.slice()});draw();
  $('#mT',el).addEventListener('input',function(ev){var t=ev.target;if(t.dataset&&t.dataset.r!==undefined)rows[+t.dataset.r][+t.dataset.c]=t.value});
  $('#mAdd',el).onclick=function(){rows.push(['','','','','','']);draw()};
  $('#mDel',el).onclick=function(){rows.pop();draw()};
  $('#mEx',el).onclick=function(){rows=EX.map(function(r){return r.slice()});draw()};
  $('#mCsv',el).onclick=function(ev){
    var q=function(s){return /[",\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s};
    window.copyText([H].concat(rows).map(function(r){return r.map(q).join(',')}).join('\n'),ev.target);
  };
};

/* ---------- dates and time zones ---------- */
BUILD['l-dates']=function(el){
  var ZONES=['Asia/Singapore','UTC','Asia/Kolkata','Europe/London','America/Los_Angeles'];
  el.innerHTML='<h4>1. The same text, two dates</h4><p class="muted">Type a date written as two numbers and a year.</p><input type="text" id="dIn" value="01/12/2026" style="font-family:var(--f-mono)" aria-label="Date text"><div class="res" id="dR"></div><p class="tech" id="dT"></p>'+
   '<h4 style="margin-top:12px">2. Midnight in one zone is another day elsewhere</h4><div class="two"><label class="note">Effective date and time<br><input type="text" id="zIn" value="2026-12-01 00:00" style="font-family:var(--f-mono)"></label><label class="note">Written in this time zone<br><select id="zZ">'+ZONES.map(function(z){return '<option>'+z+'</option>'}).join('')+'</select></label></div><div class="res" id="zR"></div><p class="tech" id="zT"></p>';
  var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function d1(){
    var m=/^\s*(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})\s*$/.exec($('#dIn',el).value);
    if(!m){$('#dR',el).innerHTML='<div><small>Format</small><b>Use dd/mm/yyyy</b></div>';$('#dT').textContent='';return}
    var a=+m[1],b=+m[2],y=+m[3],dmy=(b>=1&&b<=12&&a>=1&&a<=31)?a+' '+MON[b-1]+' '+y:'not a real date',mdy=(a>=1&&a<=12&&b>=1&&b<=31)?b+' '+MON[a-1]+' '+y:'not a real date';
    $('#dR',el).innerHTML='<div><small>Day first (dd/mm)</small><b>'+dmy+'</b></div><div><small>Month first (mm/dd)</small><b>'+mdy+'</b></div><div><small>Safe way (ISO 8601)</small><b>'+(dmy!=='not a real date'?y+'-'+('0'+b).slice(-2)+'-'+('0'+a).slice(-2):'-')+'</b></div>';
    $('#dT',el).textContent=(dmy!=='not a real date'&&mdy!=='not a real date'&&dmy!==mdy)?'Both readings are real dates. A receiver can guess wrong and nobody sees an error. Always send yyyy-mm-dd.':'Only one reading works here, but the next row in the file may not. Use yyyy-mm-dd always.';
  }
  function parts(ms,z){var f=new Intl.DateTimeFormat('en-CA',{timeZone:z,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(new Date(ms)),o={};f.forEach(function(p){o[p.type]=p.value});return o}
  function off(ms,z){var o=parts(ms,z);return Date.UTC(+o.year,+o.month-1,+o.day,+o.hour,+o.minute,+o.second)-ms}
  function d2(){
    var m=/^\s*(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})\s*$/.exec($('#zIn',el).value),z=$('#zZ',el).value;
    if(!m){$('#zR',el).innerHTML='<div><small>Format</small><b>yyyy-mm-dd hh:mm</b></div>';$('#zT').textContent='';return}
    var g=Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5]),ms=g-off(g,z),o0=off(ms,z),sg=o0>=0?'+':'-',ab=Math.abs(o0)/60000,iso=m[1]+'-'+m[2]+'-'+m[3]+'T'+m[4]+':'+m[5]+':00'+sg+('0'+Math.floor(ab/60)).slice(-2)+':'+('0'+(ab%60)).slice(-2);
    var h='<div><small>Written as (ISO)</small><b style="font-size:14px">'+esc(iso)+'</b></div>',diff=false,day=m[1]+'-'+m[2]+'-'+m[3];
    ZONES.forEach(function(zz){var p=parts(ms,zz),dd=p.year+'-'+p.month+'-'+p.day;if(dd!==day)diff=true;h+='<div><small>'+zz+'</small><b style="font-size:15px">'+dd+' '+p.hour+':'+p.minute+'</b></div>'});
    $('#zR',el).innerHTML=h;
    $('#zT',el).textContent=diff?'The calendar date is different in some zones. A system that reads the time in UTC or Pacific time may treat this effective date as the day before. Send plain dates (yyyy-mm-dd) for effective dates, and ask each side which time zone it uses for timestamps.':'The date is the same in every zone shown. Midday times are safer than midnight, but plain dates are safest.';
  }
  $('#dIn',el).oninput=d1;$('#zIn',el).oninput=d2;$('#zZ',el).onchange=d2;d1();d2();
};


/* ---------- division finder + test data ---------- */
BUILD['l-division']=function(el){
  var TREE={'Acme Group':null,'Technology':'Acme Group','Finance':'Acme Group','Data Team':'Technology','Platform Team':'Technology','Payroll Team':'Finance'};
  function path(o){var a=[];while(o){a.unshift(o);o=TREE[o]}return a}
  var SC={
   future:{n:'Move approved, starts next month',ev:[['Hire Employee','2024-01-15','2024-01-10','Completed','Data Team'],['Transfer','2026-12-01','2026-10-20','Completed','Payroll Team']],asof:'2026-11-07',note:'Future-dated: completed, effective later.'},
   pending:{n:'Move still waiting for approval',ev:[['Hire Employee','2024-01-15','2024-01-10','Completed','Data Team'],['Transfer','2026-12-01','2026-11-05','In progress','Payroll Team']],asof:'2026-12-02',note:'Pending: has not changed any data.'},
   back:{n:'Back-dated move plus a future change',ev:[['Hire Employee','2024-01-15','2024-01-10','Completed','Data Team'],['Transfer','2026-09-01','2026-11-05','Completed','Platform Team'],['Change Job','2027-01-01','2026-11-05','Completed','Platform Team']],asof:'2026-10-01',note:'Back-dated: effective date is before the entry date.'},
   two:{n:'Two moves in a row',ev:[['Hire Employee','2024-01-15','2024-01-10','Completed','Data Team'],['Transfer','2026-06-01','2026-05-20','Completed','Platform Team'],['Transfer','2026-12-01','2026-11-01','Completed','Payroll Team']],asof:'2026-07-01',note:'Pick the latest completed event on or before the date.'}
  };
  var STEP={'Hire Employee':'Start Hire Employee for a dummy worker. Choose the org, job profile and the hire date. Complete every step.','Transfer':'Start Transfer (or Move Worker). Choose the new org and the effective date. For completed: finish all approvals. For pending: stop before the last approval.','Change Job':'Start Change Job. Choose the effective date and the new org or job. Complete all steps.'};
  el.innerHTML='<p class="muted">Dummy data only. Organization levels here are an example tree: Acme Group (1) > Technology or Finance (2) > team (3). Which level is your division? Decide with your lead.</p>'+
   '<div class="row"><label class="note">Scenario <select id="dvS"></select></label><label class="note">As-of date <input type="text" id="dvD" size="11" style="font-family:var(--f-mono)"></label><button type="button" id="dvCp">Copy test data (CSV)</button></div>'+
   '<h4>1. Dummy events to create</h4><div id="dvT"></div>'+
   '<h4 style="margin-top:12px">2. Steps in the sandbox (in this order)</h4><ol id="dvSt" class="note"></ol>'+
   '<h4 style="margin-top:12px">3. The query, in English</h4><pre id="dvQ" class="note" style="white-space:pre-wrap"></pre>'+
   '<h4 style="margin-top:12px">4. What a correct report must show</h4><div id="dvR" class="list"></div>';
  var sel=$('#dvS',el);sel.innerHTML=Object.keys(SC).map(function(k){return '<option value="'+k+'">'+esc(SC[k].n)+'</option>'}).join('');
  function evs(){return SC[sel.value].ev.map(function(e){return {t:e[0],eff:e[1],ent:e[2],st:e[3],org:e[4]}})}
  function run(){
    var sc=SC[sel.value],E=evs(),d=$('#dvD',el).value.trim();
    var h='<table class="tbl"><tr><th>#</th><th>Event type</th><th>Effective</th><th>Entered</th><th>Status</th><th>Org</th><th>Note</th></tr>';
    E.forEach(function(e,i){var nt=[];if(e.eff>e.ent)nt.push('future-dated');if(e.eff<e.ent&&e.t!=='Hire Employee')nt.push('back-dated');if(e.st!=='Completed')nt.push('pending');h+='<tr><td>'+(i+1)+'</td><td>'+esc(e.t)+'</td><td>'+e.eff+'</td><td>'+e.ent+'</td><td>'+e.st+'</td><td>'+esc(e.org)+'</td><td>'+nt.join(', ')+'</td></tr>'});
    $('#dvT',el).innerHTML=h+'</table><p class="note">'+esc(sc.note)+'</p>';
    $('#dvSt',el).innerHTML='<li>Reuse or create: company, cost center, the orgs above, a job profile.</li>'+E.map(function(e){return '<li>'+esc(STEP[e.t])+' Effective '+e.eff+', org '+esc(e.org)+', status '+(e.st==='Completed'?'complete':'leave pending')+'.</li>'}).join('')+'<li>Write down the worker ID, the dates and the expected answers below.</li>';
    $('#dvQ',el).textContent='SELECT organization, level 1, level 2, level 3\nFROM worker history events\nWHERE worker = the dummy worker\n  AND business process type IN (Hire Employee, Transfer, Change Job, Move Worker)\n  AND status = Completed\n  AND effective date <= as-of date\nORDER BY effective date DESC, entry moment DESC\nTAKE the first row; then climb the org tree.';
    if(!/^\d{4}-\d{2}-\d{2}$/.test(d)){$('#dvR',el).innerHTML='<div><small>Date</small><b>Use yyyy-mm-dd</b></div>';return}
    var ok=E.filter(function(e){return e.st==='Completed'&&e.eff<=d}).sort(function(a,b){return a.eff<b.eff?1:a.eff>b.eff?-1:(a.ent<b.ent?1:-1)})[0];
    var r='';
    if(!ok)r+='<div><small>As of '+d+'</small><b>No completed event yet: worker not hired</b></div>';
    else{var p=path(ok.org);r+='<div><small>As of '+d+' (from '+esc(ok.t)+' effective '+ok.eff+')</small><b>'+esc(ok.org)+'</b><small>Level 1: '+esc(p[0])+' | Level 2: '+esc(p[1]||'-')+' | Level 3: '+esc(p[2]||'-')+'</small></div>'}
    var fut=E.filter(function(e){return e.st==='Completed'&&e.eff>d}),pen=E.filter(function(e){return e.st!=='Completed'});
    fut.forEach(function(e){var p=path(e.org);r+='<div><small>Future-dated (approved)</small><b>'+esc(e.org)+' from '+e.eff+'</b><small>Levels: '+p.map(esc).join(' > ')+'</small></div>'});
    pen.forEach(function(e){var p=path(e.org);r+='<div><small>Pending (not approved, no data change)</small><b>'+esc(e.org)+' if approved, effective '+e.eff+'</b><small>Levels: '+p.map(esc).join(' > ')+'</small></div>'});
    $('#dvR',el).innerHTML=r;
  }
  sel.onchange=function(){$('#dvD',el).value=SC[sel.value].asof;run()};
  $('#dvD',el).oninput=run;
  $('#dvCp',el).onclick=function(){var t='worker,event_type,effective,entered,status,organization,level1,level2,level3\n'+evs().map(function(e){var p=path(e.org);return ['E9001',e.t,e.eff,e.ent,e.st,e.org,p[0],p[1]||'',p[2]||''].join(',')}).join('\n');
    try{navigator.clipboard.writeText(t)}catch(x){} this.textContent='Copied';var b=this;setTimeout(function(){b.textContent='Copy test data (CSV)'},1500)};
  $('#dvD',el).value=SC.future.asof;run();
};


/* ---------- XSLT playground (simple + rich Workday-style XML) ---------- */
var NSURI='urn:com.workday.report/Demo_Workers_Report';
function xWid(n){var h='0123456789abcdef',s='',i;for(i=0;i<32;i++)s+=h.charAt((n*7+i*5+(i>>1)*n)%16);return s}
function xRef(tag,desc,type,val,n,inner){return '<wd:'+tag+' wd:Descriptor="'+desc+'"><wd:ID wd:type="WID">'+xWid(n)+'</wd:ID><wd:ID wd:type="'+type+'">'+val+'</wd:ID>'+(inner||'')+'</wd:'+tag+'>'}
function xPretty(x){var pad=0,out=[];x.replace(/>\s*</g,'>\n<').split('\n').forEach(function(l){if(/^<\/[^>]+>$/.test(l))pad--;out.push(new Array(Math.max(pad,0)+1).join('  ')+l);if(/^<[^\/!?][^>]*[^\/]>$/.test(l))pad++});return out.join('\n')}
function xJob(primary,pos,posId,loc,locId,org,orgId,parent,parentId,pay,n){return '<wd:Worker_Job><wd:Primary_Job>'+primary+'</wd:Primary_Job>'+xRef('Position',pos,'Position_ID',posId,n)+xRef('Location',loc,'Location_ID',locId,n+1)+xRef('Supervisory_Organization',org,'Organization_Reference_ID',orgId,n+2,xRef('Superior_Organization',parent,'Organization_Reference_ID',parentId,n+3))+(pay===''?'<wd:Pay/>':'<wd:Pay>'+pay+'</wd:Pay>')+'</wd:Worker_Job>'}
var XML_SIMPLE=xPretty('<wd:Report_Data xmlns:wd="'+NSURI+'">'+[['E9001','Priya Nair','2024-01-15','Data Team'],['E9002','Arun Menon','2023-06-01','Payroll Team'],['E9003','Meera Iyer','2025-03-10','Platform Team']].map(function(r){return '<wd:Report_Entry><wd:Employee_ID>'+r[0]+'</wd:Employee_ID><wd:Legal_Name>'+r[1]+'</wd:Legal_Name><wd:Hire_Date>'+r[2]+'</wd:Hire_Date><wd:Org>'+r[3]+'</wd:Org></wd:Report_Entry>'}).join('')+'</wd:Report_Data>');
var XML_RICH=xPretty('<wd:Report_Data xmlns:wd="'+NSURI+'">'+
 '<wd:Report_Entry><wd:Employee_ID>E9001</wd:Employee_ID><wd:Legal_Name>Priya Nair</wd:Legal_Name><wd:Hire_Date>2024-01-15-08:00</wd:Hire_Date>'+xRef('Gender','Female','Gender_Code','Female',11)+'<wd:Email>priya@example.com</wd:Email><wd:Email>priya.n@example.org</wd:Email>'+xJob(1,'Data Analyst (P-0012)','P-0012','Dallas','DALLAS','Data Team','DATA_TEAM','Technology','TECHNOLOGY','77500',20)+'</wd:Report_Entry>'+
 '<wd:Report_Entry><wd:Employee_ID>E9002</wd:Employee_ID><wd:Legal_Name>Arun Menon</wd:Legal_Name><wd:Hire_Date>2023-06-01-08:00</wd:Hire_Date>'+xRef('Gender','Male','Gender_Code','Male',12)+'<wd:Email>arun@example.com</wd:Email>'+xJob(1,'Payroll Analyst (P-0044)','P-0044','Singapore','SINGAPORE','Payroll Team','PAYROLL_TEAM','Finance','FINANCE','64000',30)+xJob(0,'Data Mentor (P-0090)','P-0090','Dallas','DALLAS','Data Team','DATA_TEAM','Technology','TECHNOLOGY','8000',40)+'</wd:Report_Entry>'+
 '<wd:Report_Entry><wd:Employee_ID>E9003</wd:Employee_ID><wd:Legal_Name>Iyer, Meera</wd:Legal_Name><wd:Hire_Date>2025-03-10-08:00</wd:Hire_Date>'+xJob(1,'Platform Engineer (P-0101)','P-0101','Singapore','SINGAPORE','Platform Team','PLATFORM_TEAM','Technology','TECHNOLOGY','',50)+'</wd:Report_Entry>'+
 '</wd:Report_Data>');

function xOrg(chain,n){var c=chain[0];return xRef('Supervisory_Organization',c[0],'Organization_Reference_ID',c[1],n,chain.length>1?xOrgUp(chain.slice(1),n+1):'')}
function xOrgUp(chain,n){var c=chain[0];return xRef('Superior_Organization',c[0],'Organization_Reference_ID',c[1],n,chain.length>1?xOrgUp(chain.slice(1),n+1):'')}
function xStep(name,by,st){return '<wd:Step><wd:Step_Name>'+name+'</wd:Step_Name><wd:Completed_By>'+by+'</wd:Completed_By><wd:Step_Status>'+st+'</wd:Step_Status></wd:Step>'}
function xBP(type,tid,reason,rid,status,date,init,initId,pos,posId,org,steps,n){return '<wd:Business_Process>'+xRef('Event_Type',type,'Business_Process_Type_ID',tid,n)+xRef('Reason',reason,'General_Event_Subcategory_ID',rid,n+1)+'<wd:Status>'+status+'</wd:Status><wd:Effective_Date>'+date+'</wd:Effective_Date>'+xRef('Initiator',init,'Employee_ID',initId,n+2)+'<wd:Proposed_Job>'+xRef('Position',pos,'Position_ID',posId,n+3)+xOrg(org,n+4)+'</wd:Proposed_Job>'+steps+'</wd:Business_Process>'}
var XML_EVENT=xPretty('<wd:Report_Data xmlns:wd="'+NSURI+'">'+
 '<wd:Report_Entry><wd:Employee_ID>E9001</wd:Employee_ID><wd:Legal_Name>Priya Nair</wd:Legal_Name>'+
  xBP('Hire','HIRE','Hire > New Hire','HIRE_NEW','Successfully Completed','2024-01-15-08:00','Anita Rao','E7001','Data Analyst (P-0012)','P-0012',[['Data Team','DATA_TEAM'],['Technology','TECHNOLOGY']],xStep('Manager approval','Anita Rao','Approved')+xStep('HR partner review','Sam Lee','Approved'),60)+
  xBP('Transfer','TRANSFER','Transfer > Lateral','TRANSFER_LATERAL','Successfully Completed','2025-07-01-08:00','Anita Rao','E7001','Senior Data Analyst (P-0013)','P-0013',[['Analytics Pod','ANALYTICS_POD'],['Data Team','DATA_TEAM'],['Technology','TECHNOLOGY']],xStep('Manager approval','Anita Rao','Approved'),70)+'</wd:Report_Entry>'+
 '<wd:Report_Entry><wd:Employee_ID>E9002</wd:Employee_ID><wd:Legal_Name>Arun Menon</wd:Legal_Name>'+
  xBP('Hire','HIRE','Hire > New Hire','HIRE_NEW','Successfully Completed','2023-06-01-08:00','Sam Lee','E7002','Payroll Analyst (P-0044)','P-0044',[['Payroll Team','PAYROLL_TEAM'],['Finance','FINANCE']],xStep('Manager approval','Sam Lee','Approved'),80)+
  xBP('Transfer','TRANSFER','Transfer > Reorganization','TRANSFER_REORG','In Progress','2027-01-01-08:00','Anita Rao','E7001','Data Mentor (P-0090)','P-0090',[['Analytics Pod','ANALYTICS_POD'],['Data Team','DATA_TEAM'],['Technology','TECHNOLOGY']],xStep('Manager approval','Anita Rao','Approved')+xStep('Finance review','(waiting)','Pending'),90)+'</wd:Report_Entry>'+
 '<wd:Report_Entry><wd:Employee_ID>E9003</wd:Employee_ID><wd:Legal_Name>Meera Iyer</wd:Legal_Name>'+
  xBP('Hire','HIRE','Hire > New Hire','HIRE_NEW','Successfully Completed','2025-03-10-08:00','Sam Lee','E7002','Platform Engineer (P-0101)','P-0101',[['Platform Team','PLATFORM_TEAM'],['Technology','TECHNOLOGY']],xStep('Manager approval','Sam Lee','Approved'),100)+'</wd:Report_Entry>'+
 '</wd:Report_Data>');
var XH='<xsl:stylesheet version="1.0"\n  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"\n  xmlns:wd="'+NSURI+'">\n';
var XT='</xsl:stylesheet>';
var XP=[
 {g:'Basics',n:'1. XML to CSV',d:'s',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:text>Employee ID,Name,Hire Date,Org&#10;</xsl:text>
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:value-of select="wd:Legal_Name"/><xsl:text>,</xsl:text>
      <xsl:value-of select="wd:Hire_Date"/><xsl:text>,</xsl:text>
      <xsl:value-of select="wd:Org"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['output method="text": the result is plain text, no tags.','template match: start at the root, Report_Data.','The first xsl:text writes the header line. &#10; means new line.','for-each: run the next lines once for every Report_Entry.','value-of picks one field. xsl:text writes the comma.','The last xsl:text on each pass ends the line.']},
 {g:'Basics',n:'2. Pipe file, capital letters, date as DD-MM-YYYY',d:'s',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>|</xsl:text>
      <xsl:value-of select="translate(wd:Legal_Name,'abcdefghijklmnopqrstuvwxyz','ABCDEFGHIJKLMNOPQRSTUVWXYZ')"/><xsl:text>|</xsl:text>
      <xsl:value-of select="concat(substring(wd:Hire_Date,9,2),'-',substring(wd:Hire_Date,6,2),'-',substring(wd:Hire_Date,1,4))"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['The separator is | now, so only the xsl:text changes.','translate swaps each lower-case letter for its capital.','substring(text, start, length) cuts a piece of the date.','concat joins the pieces: day, dash, month, dash, year.','Workday also has ETV and XTT helpers for this kind of formatting.']},
 {g:'Basics',n:'3. XML to another XML (rename + filter)',d:'s',x:XH.replace('version="1.0"','version="1.0" exclude-result-prefixes="wd"')+`  <xsl:output method="xml" indent="yes"/>
  <xsl:template match="/wd:Report_Data">
    <Workers>
      <xsl:for-each select="wd:Report_Entry[wd:Org != 'Payroll Team']">
        <Worker id="{wd:Employee_ID}">
          <Name><xsl:value-of select="wd:Legal_Name"/></Name>
          <Start><xsl:value-of select="wd:Hire_Date"/></Start>
        </Worker>
      </xsl:for-each>
    </Workers>
  </xsl:template>
`+XT,e:['output method="xml": the result is XML.','Plain tags in the stylesheet (Workers, Worker, Name) are copied to the output as they are.','The square brackets [ ] are a filter: skip Payroll Team.','id="{...}" puts a value inside an attribute.','exclude-result-prefixes="wd" keeps the wd: label out of the new XML.']},
 {g:'Basics',n:'4. Sort by hire date and number the rows',d:'s',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:sort select="wd:Hire_Date"/>
      <xsl:value-of select="position()"/><xsl:text>. </xsl:text>
      <xsl:value-of select="wd:Legal_Name"/><xsl:text> (</xsl:text>
      <xsl:value-of select="wd:Hire_Date"/><xsl:text>)&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['xsl:sort goes first inside for-each. Oldest hire date first.','position() is the row number after sorting.','Break it: change the sort field to wd:Legal_Name.','Numbers sort as text unless you add data-type="number". Try it on Pay later.']},
 {g:'Objects inside objects',n:'5. One row per job (loop inside a loop)',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:text>Employee,Position,Location,Org,Parent org&#10;</xsl:text>
    <xsl:for-each select="wd:Report_Entry">
      <xsl:variable name="emp" select="wd:Employee_ID"/>
      <xsl:for-each select="wd:Worker_Job">
        <xsl:value-of select="$emp"/><xsl:text>,</xsl:text>
        <xsl:value-of select="wd:Position/@wd:Descriptor"/><xsl:text>,</xsl:text>
        <xsl:value-of select="wd:Location/@wd:Descriptor"/><xsl:text>,</xsl:text>
        <xsl:value-of select="wd:Supervisory_Organization/@wd:Descriptor"/><xsl:text>,</xsl:text>
        <xsl:value-of select="wd:Supervisory_Organization/wd:Superior_Organization/@wd:Descriptor"/><xsl:text>&#10;</xsl:text>
      </xsl:for-each>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['Each worker has a repeating group, Worker_Job. Arun has two, so he gets two lines.','The outer loop is the worker. The inner loop is the job.','Inside the inner loop the current item is the job, so the worker ID must be saved first in a variable ($emp).','@wd:Descriptor is an attribute: the readable name of a related object.','Org > Superior_Organization is an object inside an object. Follow the path with slashes.']},
 {g:'Objects inside objects',n:'6. Descriptor vs ID types (which one to send?)',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:text>Employee|Descriptor|Location_ID|WID&#10;</xsl:text>
    <xsl:for-each select="wd:Report_Entry">
      <xsl:for-each select="wd:Worker_Job[wd:Primary_Job='1']/wd:Location">
        <xsl:value-of select="../../wd:Employee_ID"/><xsl:text>|</xsl:text>
        <xsl:value-of select="@wd:Descriptor"/><xsl:text>|</xsl:text>
        <xsl:value-of select="wd:ID[@wd:type='Location_ID']"/><xsl:text>|</xsl:text>
        <xsl:value-of select="wd:ID[@wd:type='WID']"/><xsl:text>&#10;</xsl:text>
      </xsl:for-each>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['One related object, Location, carries three things: a readable Descriptor and several IDs.','The IDs are all elements named wd:ID. What tells them apart is the attribute wd:type.','wd:ID[@wd:type=\'Location_ID\'] means: the ID whose type is Location_ID.','Vendors usually want a stable ID like Location_ID. Descriptors can be renamed by an admin. The WID is different in some tenants.','../.. means go up two levels (job, then worker).']},
 {g:'Objects inside objects',n:'7. Primary job only',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:value-of select="wd:Worker_Job[wd:Primary_Job='1']/wd:Position/@wd:Descriptor"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['The filter [wd:Primary_Job=\'1\'] keeps only the primary job.','Without it, value-of shows only the first job it finds, which may not be the primary one.','The filter depends on how your report names the flag. Check your own report.']},
 {g:'Objects inside objects',n:'8. Join many values (emails) with ;',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:for-each select="wd:Email">
        <xsl:if test="position() &gt; 1"><xsl:text>;</xsl:text></xsl:if>
        <xsl:value-of select="."/>
      </xsl:for-each>
      <xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['A field can repeat: Priya has two Email elements, Meera has none.','The inner for-each loops over the emails.','position() > 1 means: put a semicolon before every email except the first.','Meera has none, so her line ends right after the comma. Decide with the business what an empty value should look like.','Workday\'s Simple XML does a similar collapse with semicolons.']},
 {g:'Decisions and lookups',n:'9. Map codes with choose / when / otherwise',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:choose>
        <xsl:when test="wd:Gender/@wd:Descriptor='Female'">F</xsl:when>
        <xsl:when test="wd:Gender/@wd:Descriptor='Male'">M</xsl:when>
        <xsl:otherwise>U</xsl:otherwise>
      </xsl:choose>
      <xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['choose is an if / else-if / else.','Each when tests one value and writes the vendor code.','otherwise is the safety net. Meera has no Gender element at all, so she gets U.','Without otherwise, a missing or new value gives an empty column. This is how unmapped values slip into files.','Core Connectors have integration maps for this, so you may not need it in the XSLT.']},
 {g:'Decisions and lookups',n:'10. Group and count (xsl:key)',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:key name="byOrg" match="wd:Worker_Job" use="wd:Supervisory_Organization/@wd:Descriptor"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:text>Org,Headcount&#10;</xsl:text>
    <xsl:for-each select="wd:Report_Entry/wd:Worker_Job[generate-id() = generate-id(key('byOrg', wd:Supervisory_Organization/@wd:Descriptor)[1])]">
      <xsl:sort select="wd:Supervisory_Organization/@wd:Descriptor"/>
      <xsl:value-of select="wd:Supervisory_Organization/@wd:Descriptor"/><xsl:text>,</xsl:text>
      <xsl:value-of select="count(key('byOrg', wd:Supervisory_Organization/@wd:Descriptor))"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['xsl:key builds an index: jobs grouped by organization name.','The long select keeps only the first job of each organization, so each org appears once.','count(key(...)) counts all the jobs in that organization. Data Team has 2 jobs (Priya, and Arun\'s second job).','This pattern is called Muenchian grouping. You rarely write it, but you will see it in real stylesheets.']},
 {g:'Decisions and lookups',n:'11. Trailer with count and total (spot the NaN)',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>|</xsl:text>
      <xsl:value-of select="wd:Worker_Job/wd:Pay"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
    <xsl:text>T|</xsl:text>
    <xsl:value-of select="count(wd:Report_Entry)"/><xsl:text>|</xsl:text>
    <xsl:value-of select="sum(wd:Report_Entry/wd:Worker_Job/wd:Pay)"/>
  </xsl:template>
`+XT,e:['A trailer (control total) lets the receiver check they got everything: how many rows, and the sum.','count() counts the workers.','sum() adds the numbers. But Meera\'s Pay is empty, so the total is NaN: not a number.','Fix: only add non-empty values: sum(wd:Report_Entry/wd:Worker_Job/wd:Pay[normalize-space(.) != \'\'])','Also note that Arun\'s first Pay is shown, but his total includes both jobs. Decide what the receiver expects.']},
 {g:'Formatting',n:'12. Fixed-length file (pad, truncate, default)',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:variable name="pad" select="'                              '"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="substring(concat(wd:Employee_ID, $pad), 1, 8)"/>
      <xsl:value-of select="substring(concat(wd:Legal_Name, $pad), 1, 12)"/>
      <xsl:choose>
        <xsl:when test="normalize-space(wd:Worker_Job[1]/wd:Pay) != ''">
          <xsl:value-of select="format-number(wd:Worker_Job[1]/wd:Pay, '0000000')"/>
        </xsl:when>
        <xsl:otherwise>0000000</xsl:otherwise>
      </xsl:choose>
      <xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['Fixed length: every field has an exact width, with spaces or zeros as filler.','concat(value, spaces) then substring(…, 1, N): pads short values and cuts long ones. "Iyer, Meera" is 11 characters; a longer name would be cut to 12.','format-number(value, \'0000000\') pads a number with leading zeros.','The choose gives a default 0000000 when Pay is empty. Without it you get NaN.','Workday XTT does padding and truncation with attributes, which is easier. Understand the idea here.']},
 {g:'Formatting',n:'13. Quote values that contain commas (named template)',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template name="q">
    <xsl:param name="v"/>
    <xsl:choose>
      <xsl:when test="contains($v, ',')"><xsl:text>"</xsl:text><xsl:value-of select="$v"/><xsl:text>"</xsl:text></xsl:when>
      <xsl:otherwise><xsl:value-of select="$v"/></xsl:otherwise>
    </xsl:choose>
  </xsl:template>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:call-template name="q"><xsl:with-param name="v" select="wd:Legal_Name"/></xsl:call-template>
      <xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['Meera is stored as "Iyer, Meera". A comma inside a CSV value would split it into two columns.','A named template is a small reusable function. call-template runs it, with-param passes the value.','If the value contains a comma, wrap it in double quotes.','A value that contains a double quote also needs care (the quote is doubled). Real files have more edge cases like this.']},
 {g:'Formatting',n:'14. Dates: remove the time zone part',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>|</xsl:text>
      <xsl:value-of select="wd:Hire_Date"/><xsl:text>|</xsl:text>
      <xsl:value-of select="substring(wd:Hire_Date, 1, 10)"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['Workday XML dates can end with a time zone offset such as -08:00.','Column 2 is the raw value. Column 3 keeps only the first 10 characters: yyyy-mm-dd.','Simple XML removes the offset for you, as the course notes. Workday XML does not.','If a receiver rejects the date, check for this first.']},
 {g:'Copy and change',n:'15. Copy everything, change one thing (identity)',d:'r',x:XH+`  <xsl:output method="xml" indent="yes"/>
  <xsl:template match="@*|node()">
    <xsl:copy><xsl:apply-templates select="@*|node()"/></xsl:copy>
  </xsl:template>
  <xsl:template match="wd:Pay"><wd:Pay>***</wd:Pay></xsl:template>
`+XT,e:['The first template is the identity transform: copy every element, attribute and text as it is.','The second template is more specific, so it wins for wd:Pay and masks the value.','This is the safest way to change one thing in a big XML without rebuilding the whole structure.','apply-templates (instead of for-each) lets the most specific rule decide for each part.']},

 {g:'Complex objects (a process inside a worker)',n:'16. One row per business process (child of the worker)',d:'e',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:text>Employee,Event,Reason,Status,Effective,Initiator ID&#10;</xsl:text>
    <xsl:for-each select="wd:Report_Entry">
      <xsl:variable name="emp" select="wd:Employee_ID"/>
      <xsl:for-each select="wd:Business_Process">
        <xsl:value-of select="$emp"/><xsl:text>,</xsl:text>
        <xsl:value-of select="wd:Event_Type/@wd:Descriptor"/><xsl:text>,</xsl:text>
        <xsl:value-of select="wd:Reason/@wd:Descriptor"/><xsl:text>,</xsl:text>
        <xsl:value-of select="wd:Status"/><xsl:text>,</xsl:text>
        <xsl:value-of select="substring(wd:Effective_Date,1,10)"/><xsl:text>,</xsl:text>
        <xsl:value-of select="wd:Initiator/wd:ID[@wd:type='Employee_ID']"/><xsl:text>&#10;</xsl:text>
      </xsl:for-each>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['A worker holds business processes (events). Each event is a complex object with its own children: type, reason, status, date, initiator, proposed job, steps.','Event_Type and Reason are related objects: read the name with @wd:Descriptor.','Status and Effective_Date are plain values inside the event.','Initiator is a related object too (a worker). Its Employee_ID is picked by type.','One line per event, so Arun gets two lines and Priya two.']},
 {g:'Complex objects (a process inside a worker)',n:'17. Three levels: worker > event > steps',d:'e',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:text>Employee,Event,Step,By,Result&#10;</xsl:text>
    <xsl:for-each select="wd:Report_Entry">
      <xsl:variable name="emp" select="wd:Employee_ID"/>
      <xsl:for-each select="wd:Business_Process">
        <xsl:variable name="evt" select="wd:Event_Type/@wd:Descriptor"/>
        <xsl:for-each select="wd:Step">
          <xsl:value-of select="$emp"/><xsl:text>,</xsl:text>
          <xsl:value-of select="$evt"/><xsl:text>,</xsl:text>
          <xsl:value-of select="wd:Step_Name"/><xsl:text>,</xsl:text>
          <xsl:value-of select="wd:Completed_By"/><xsl:text>,</xsl:text>
          <xsl:value-of select="wd:Step_Status"/><xsl:text>&#10;</xsl:text>
        </xsl:for-each>
      </xsl:for-each>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['Children can have children. Steps repeat inside an event, and events repeat inside a worker.','Three loops, one per level.','Inside the step loop you are standing in the step. Anything from the parents must be saved earlier in variables ($emp, $evt).','Rule of thumb: one loop for each repeating level you want on the line.']},
 {g:'Complex objects (a process inside a worker)',n:'18. Latest completed event per worker',d:'e',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:variable name="emp" select="wd:Employee_ID"/>
      <xsl:for-each select="wd:Business_Process[wd:Status='Successfully Completed']">
        <xsl:sort select="wd:Effective_Date" order="descending"/>
        <xsl:if test="position()=1">
          <xsl:value-of select="$emp"/><xsl:text>,</xsl:text>
          <xsl:value-of select="wd:Event_Type/@wd:Descriptor"/><xsl:text>,</xsl:text>
          <xsl:value-of select="wd:Proposed_Job/wd:Position/@wd:Descriptor"/><xsl:text>&#10;</xsl:text>
        </xsl:if>
      </xsl:for-each>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['Filter: only completed events (the text must match exactly, including capitals).','Sort newest first, then keep position()=1: the latest one.','Priya has Hire and Transfer: only the Transfer shows. Arun\'s In Progress event is ignored, so his Hire shows.','Dates in yyyy-mm-dd sort correctly as text. Other date formats do not.']},
 {g:'Complex objects (a process inside a worker)',n:'19. Pending future transfer: the proposed division and its parents',d:'e',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:text>Employee,Effective,Level 3,Level 2,Level 1&#10;</xsl:text>
    <xsl:for-each select="wd:Report_Entry/wd:Business_Process[wd:Status='In Progress'][wd:Event_Type/@wd:Descriptor='Transfer']">
      <xsl:variable name="o" select="wd:Proposed_Job/wd:Supervisory_Organization"/>
      <xsl:value-of select="../wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:value-of select="substring(wd:Effective_Date,1,10)"/><xsl:text>,</xsl:text>
      <xsl:value-of select="$o/@wd:Descriptor"/><xsl:text>,</xsl:text>
      <xsl:value-of select="$o/wd:Superior_Organization/@wd:Descriptor"/><xsl:text>,</xsl:text>
      <xsl:value-of select="$o/wd:Superior_Organization/wd:Superior_Organization/@wd:Descriptor"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['This is the proposed-division question from the book, in XSLT: find the pending transfer, then read the org and its parents.','Two filters in a row: status In Progress, and event type Transfer.','The variable $o points at the proposed org object. Each parent is a nested object inside the previous one.','Only Arun matches. His proposed team is level 3, with Data Team and Technology above it.','../wd:Employee_ID goes up one level from the event to the worker.']},
 {g:'Break it',n:'B1. Wrong namespace address (no error, wrong output)',d:'s',x:XH.replace('Demo_Workers_Report','Wrong_Report')+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:text>Employee ID,Name&#10;</xsl:text>
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:value-of select="wd:Legal_Name"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['The wd: address here does not match the XML, so the rule never matches.','Result: the values run together as plain text with no commas, because no rule matched. No error is shown.','The prefix (wd) can be anything. The address after it must match exactly.','Fix: copy the namespace address from the XML.']},
 {g:'Break it',n:'B2. Missed a level in the path (blank column)',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:value-of select="wd:Position/@wd:Descriptor"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['Position is not directly under Report_Entry. It is inside Worker_Job.','Result: the second column is blank. No error.','Fix: wd:Worker_Job/wd:Position/@wd:Descriptor. Use the XML Tree lab to find the right path.']},
 {g:'Break it',n:'B3. Attribute used like an element (blank)',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:value-of select="wd:Worker_Job/wd:Location/wd:Descriptor"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['Descriptor is an attribute, written @wd:Descriptor. Here it was written as an element.','Result: blank column, no error.','Elements use plain names. Attributes use @.']},
 {g:'Break it',n:'B4. Many jobs, only the first appears',d:'r',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry">
      <xsl:value-of select="wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:value-of select="wd:Worker_Job/wd:Position/@wd:Descriptor"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['Arun has two jobs. value-of on a list of items shows only the first one.','Result: Arun appears with one position and the second job silently disappears.','Fix: loop over the jobs (example 5), or filter to the one you want (example 7).','This is one of the most common real-life defects, because test data usually has one job per person.']},
 {g:'Break it',n:'B5. Status text differs by one letter (nothing matches)',d:'e',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:text>Employee,Effective&#10;</xsl:text>
    <xsl:for-each select="wd:Report_Entry/wd:Business_Process[wd:Status='In progress']">
      <xsl:value-of select="../wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:value-of select="substring(wd:Effective_Date,1,10)"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['The XML says In Progress. The stylesheet says In progress. Text comparison is case-sensitive.','Result: only the header. A filter that removes every row looks like a working but empty file.','Fix: copy the exact value from the XML.']},
 {g:'Break it',n:'B6. Proposed org read from the wrong level (blank)',d:'e',x:XH+`  <xsl:output method="text"/>
  <xsl:template match="/wd:Report_Data">
    <xsl:for-each select="wd:Report_Entry/wd:Business_Process">
      <xsl:value-of select="../wd:Employee_ID"/><xsl:text>,</xsl:text>
      <xsl:value-of select="wd:Supervisory_Organization/@wd:Descriptor"/><xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
`+XT,e:['The org is not a direct child of the event. It sits inside Proposed_Job.','Result: blank column, no error.','Fix: wd:Proposed_Job/wd:Supervisory_Organization/@wd:Descriptor. Use the XML tree explorer to find the path.']}
];
BUILD['l-xslt']=function(el){
  el.innerHTML='<p class="muted">Dummy data only. Runs in your browser with plain XSLT 1.0. The XML has two sets: a simple flat one, and a Workday-style one with objects inside objects. Workday ETV and XTT are Workday-only, so they are not run here. Element names in the rich XML are illustrative: your report\'s XML aliases decide the real names.</p>'+
   '<div class="row"><label class="note">Example <select id="xsP"></select></label><button type="button" id="xsR">Run</button><button type="button" id="xsC">Copy output</button><a href="#l-xtree" class="note">Open the XML tree</a></div>'+
   '<div class="row" style="align-items:stretch"><label class="note" style="flex:1 1 280px">1. XML in<textarea id="xsX" rows="14" spellcheck="false" style="width:100%;font:13px var(--f-mono)"></textarea></label><label class="note" style="flex:1 1 280px">2. Stylesheet (the rules)<textarea id="xsS" rows="14" spellcheck="false" style="width:100%;font:13px var(--f-mono)"></textarea></label></div>'+
   '<h4>3. Output</h4><pre id="xsO" class="note" style="white-space:pre-wrap;min-height:70px;border:1px solid var(--line);border-radius:10px;padding:10px"></pre><p id="xsM" class="note"></p>'+
   '<h4>How this example works</h4><ol id="xsE" class="note"></ol>';
  var sel=$('#xsP',el),gs=[];XP.forEach(function(p,i){if(gs.indexOf(p.g)<0)gs.push(p.g)});
  sel.innerHTML=gs.map(function(g){return '<optgroup label="'+esc(g)+'">'+XP.map(function(p,i){return p.g===g?'<option value="'+i+'">'+esc(p.n)+'</option>':''}).join('')+'</optgroup>'}).join('');
  function load(){var p=XP[+sel.value];$('#xsX',el).value=p.d==='r'?XML_RICH:p.d==='e'?XML_EVENT:XML_SIMPLE;$('#xsS',el).value=p.x;$('#xsE',el).innerHTML=p.e.map(function(t){return '<li>'+esc(t)+'</li>'}).join('');run()}
  function run(){
    var out=$('#xsO',el),msg=$('#xsM',el);msg.textContent='';
    try{
      var dp=new DOMParser(),xd=dp.parseFromString($('#xsX',el).value,'application/xml'),sd=dp.parseFromString($('#xsS',el).value,'application/xml');
      if(xd.getElementsByTagName('parsererror').length){out.textContent='';msg.textContent='The XML is not well-formed: a tag is not closed or a character is wrong.';return}
      if(sd.getElementsByTagName('parsererror').length){out.textContent='';msg.textContent='The stylesheet is not well-formed XML: check closing tags and quotes.';return}
      var pr=new XSLTProcessor();pr.importStylesheet(sd);var fr=pr.transformToFragment(xd,document),txt=/method\s*=\s*["']text["']/.test($('#xsS',el).value);
      out.textContent=txt?fr.textContent:new XMLSerializer().serializeToString(fr);
      if(!out.textContent.trim())msg.textContent='Empty output. Common causes: wrong namespace address, wrong path, or a filter that removes every row.';
    }catch(e){out.textContent='';msg.textContent='Could not run: '+e.message}
  }
  sel.onchange=load;$('#xsR',el).onclick=run;
  $('#xsC',el).onclick=function(){try{navigator.clipboard.writeText($('#xsO',el).textContent)}catch(x){}this.textContent='Copied';var b=this;setTimeout(function(){b.textContent='Copy output'},1400)};
  load();
};

/* ---------- XML tree explorer ---------- */
BUILD['l-xtree']=function(el){
  el.innerHTML='<p class="muted">Click any line to see its XPath, its value, and what kind of thing it is. Dummy data. Element names are illustrative.</p><div class="row"><label class="note">Data <select id="xtD"><option value="r">Workday-style XML with objects inside objects</option><option value="e">Worker with business processes inside (events, steps, proposed job)</option><option value="s">Simple flat XML</option></select></label></div><div class="row" style="align-items:flex-start"><div id="xtT" style="flex:1 1 320px;max-height:420px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:8px;font:13px var(--f-mono)"></div><div id="xtI" class="note" style="flex:1 1 260px"><p>Click a line on the left.</p></div></div>';
  var doc,tree=$('#xtT',el),info=$('#xtI',el);
  function ln(n){return n.localName}
  function pfx(n){return n.prefix?n.prefix+':':''}
  function path(n){var p=[];while(n&&n.nodeType===1){var s=pfx(n)+ln(n),sib=[],c=n.parentNode?n.parentNode.children:[],i;for(i=0;i<c.length;i++)if(c[i].localName===n.localName&&c[i].namespaceURI===n.namespaceURI)sib.push(c[i]);
      if(ln(n)==='ID'&&n.getAttributeNS(NSURI,'type'))s+="[@wd:type='"+n.getAttributeNS(NSURI,'type')+"']";else if(sib.length>1)s+='['+(sib.indexOf(n)+1)+']';p.unshift(s);n=n.parentNode}return '/'+p.join('/')}
  function kind(n){var k=[],i,hasID=false,c=n.children;for(i=0;i<c.length;i++)if(ln(c[i])==='ID')hasID=true;
    if(hasID)k.push('Related business object (has IDs and a Descriptor)');else if(ln(n)==='ID')k.push('An ID of the object above. The type attribute says which kind.');else if(c.length)k.push('Group (contains other elements)');else k.push('Simple value');
    var sib=n.parentNode?Array.prototype.filter.call(n.parentNode.children,function(x){return x.localName===n.localName}):[n];if(sib.length>1&&ln(n)!=='ID')k.push('Repeats here: '+sib.length+' instances. Use a loop or a filter.');return k}
  function draw(nd,box,depth){var c=nd.children,txt=c.length?'':nd.textContent,d=document.createElement('div');d.style.paddingLeft=(depth?14:0)+'px';var h=document.createElement('div');h.style.cursor='pointer';h.style.padding='1px 3px';h.style.borderRadius='4px';
    var at='';Array.prototype.forEach.call(nd.attributes,function(a){if(a.name.indexOf('xmlns')!==0)at+=' '+a.name+'="'+a.value+'"'});
    h.textContent=(c.length?'▾ ':'  ')+'<'+pfx(nd)+ln(nd)+at+'>'+(txt?txt:'');h.onclick=function(e){e.stopPropagation();Array.prototype.forEach.call(tree.querySelectorAll('[data-sel]'),function(x){x.removeAttribute('data-sel');x.style.background=''});h.setAttribute('data-sel',1);h.style.background='var(--accent-soft)';
      info.innerHTML='<p><b>XPath</b></p><pre style="white-space:pre-wrap;word-break:break-all">'+esc(path(nd))+'</pre><p><b>Value</b></p><pre style="white-space:pre-wrap">'+esc(c.length?'(group)':nd.textContent||'(empty)')+'</pre><p><b>What is it?</b></p><ul>'+kind(nd).map(function(k){return '<li>'+esc(k)+'</li>'}).join('')+'</ul>'+(nd.getAttributeNS(NSURI,'Descriptor')?'<p><b>Descriptor</b>: '+esc(nd.getAttributeNS(NSURI,'Descriptor'))+' (read it with @wd:Descriptor)</p>':'')};
    d.appendChild(h);box.appendChild(d);Array.prototype.forEach.call(c,function(x){draw(x,d,depth+1)})}
  function load(){doc=new DOMParser().parseFromString(({r:XML_RICH,e:XML_EVENT,s:XML_SIMPLE})[$('#xtD',el).value],'application/xml');tree.innerHTML='';draw(doc.documentElement,tree,0);info.innerHTML='<p>Click a line on the left.</p>'}
  $('#xtD',el).onchange=load;load();
};

/* ---------- XML and JSON basics lab ---------- */
BUILD['l-xmljson']=function(el){
  var PS=[
   {n:'1. A worker, flat',x:'<Worker>\n  <Employee_ID>E9001</Employee_ID>\n  <Name>Priya Nair</Name>\n  <Active>true</Active>\n</Worker>',t:['XML: every value sits between a start tag and an end tag.','JSON: the same data is name and value pairs in { }.','JSON has no tags, so it is shorter. Both are a tree.','Everything becomes text in this converter. Real APIs may use true, false and numbers without quotes.']},
   {n:'2. Repeating things (emails, jobs)',x:'<Worker>\n  <Employee_ID>E9002</Employee_ID>\n  <Email>arun@example.com</Email>\n  <Email>arun.m@example.org</Email>\n  <Job><Position>Payroll Analyst</Position></Job>\n  <Job><Position>Data Mentor</Position></Job>\n</Worker>',t:['In XML, a repeating thing is the same tag written again.','In JSON, a repeating thing is a list: [ ... ].','Click XML to JSON and look at Email and Job: they became lists.']},
   {n:'3. Attributes (Descriptor and ID types)',x:'<Location Descriptor="Dallas">\n  <ID type="WID">9e27ab12</ID>\n  <ID type="Location_ID">DALLAS</ID>\n</Location>',t:['An attribute is a label inside the start tag: Descriptor="Dallas".','JSON has no attributes. This tool writes them with an @ in front: "@Descriptor".','The two ID elements repeat, so they become a list. The type attribute still tells them apart.']},
   {n:'4. The one-versus-many trap',x:'<Report_Data>\n  <Report_Entry>\n    <Employee_ID>E9003</Employee_ID>\n    <Email>meera@example.com</Email>\n  </Report_Entry>\n</Report_Data>',t:['This worker has ONE email. In the result, Email is a plain value, not a list.','Add a second <Email> line, click XML to JSON again, and it becomes a list.','Code that expects a list breaks on the one-item day. This is a famous real-life defect, in XML to JSON conversion.']},
   {n:'5. Workday-style with a namespace',x:'<wd:Report_Data xmlns:wd="urn:com.workday.report/Demo">\n  <wd:Report_Entry>\n    <wd:Employee_ID>E9001</wd:Employee_ID>\n    <wd:Supervisory_Organization wd:Descriptor="Data Team">\n      <wd:ID wd:type="Organization_Reference_ID">DATA_TEAM</wd:ID>\n    </wd:Supervisory_Organization>\n  </wd:Report_Entry>\n</wd:Report_Data>',t:['The wd: prefix is a short name for the long address in xmlns:wd.','JSON has no namespaces, so the prefix stays glued to the names and xmlns:wd appears as a key.','XML fans: prefix and address must match what your XSLT or reader expects.']},
   {n:'B1. Broken XML',x:'<Worker>\n  <Name>Priya & Co</Name>\n  <Email>priya@example.com</Mail>\n</Worker>',t:['Two mistakes: a & that is not written as &amp;, and a tag closed with a different name.','The checker tells you in plain English. Fix one at a time: an XML parser stops at the first error.']},
   {n:'B2. Broken JSON',j:"{\n  'name': 'Priya',\n  \"id\": \"E9001\",\n  \"emails\": [\"a@example.com\", \"b@example.com\",],\n}",t:["Three mistakes: single quotes, a comma after the last item, and one more after the last key.",'JSON allows only double quotes, and no comma after the last item.','JSON also allows no comments.']}
  ];
  el.innerHTML='<p class="muted">Dummy data only. Type or paste on either side. The rules used: attributes become keys with @, repeated tags become a list, a tag with only text becomes a plain value.</p>'+
   '<div class="row"><label class="note">Example <select id="xjP"></select></label><a href="#l-xtree" class="note">XML tree explorer</a></div>'+
   '<div class="row" style="align-items:stretch"><label class="note" style="flex:1 1 280px">XML<textarea id="xjX" rows="13" spellcheck="false" style="width:100%;font:13px var(--f-mono)"></textarea><span class="row"><button type="button" id="xjCX">Check XML</button><button type="button" id="xjX2J">XML to JSON &rarr;</button></span></label>'+
   '<label class="note" style="flex:1 1 280px">JSON<textarea id="xjJ" rows="13" spellcheck="false" style="width:100%;font:13px var(--f-mono)"></textarea><span class="row"><button type="button" id="xjCJ">Check JSON</button><button type="button" id="xjJ2X">&larr; JSON to XML</button></span></label></div>'+
   '<p id="xjM" class="note" style="min-height:1.4em"></p><h4>What to notice</h4><ul id="xjT" class="note"></ul>';
  var sel=$('#xjP',el);sel.innerHTML=PS.map(function(p,i){return '<option value="'+i+'">'+esc(p.n)+'</option>'}).join('');
  function msg(t,ok){var m=$('#xjM',el);m.textContent=t;m.style.color=ok?'var(--green,#0a7)':'var(--coral,#c33)'}
  function lc(txt,pos){var l=1,c=1,i;for(i=0;i<pos&&i<txt.length;i++){if(txt.charAt(i)==='\n'){l++;c=1}else c++}return 'line '+l+', column '+c}
  function xmlErr(t){var d=new DOMParser().parseFromString(t,'application/xml'),pe=d.getElementsByTagName('parsererror');if(!pe.length)return {doc:d};
    var raw=(pe[0].textContent||'').replace(/\s+/g,' ').trim(),pos=(raw.match(/line (\d+)(?: at)? column (\d+)/i)||[]),w='';
    if(/mismatch|expected '?<\/|expected end tag|ending tag/i.test(raw))w='A tag is not closed, or it is closed with a different name or in the wrong order.';
    else if(/entity|EntityRef|xmlParseEntityRef|not well-formed.*&/i.test(raw))w='A & or < inside a value must be written as &amp; or &lt;.';
    else if(/extra content|multiple|junk after/i.test(raw))w='There is more than one top-level element. XML needs exactly one root.';
    else if(/prefix|namespace/i.test(raw))w='A prefix such as wd: is used without being declared with xmlns:wd="...".';
    else if(/attribute|quote|equal/i.test(raw))w='An attribute value must be inside quotes, like type="WID".';
    else if(/start tag expected|document is empty|premature end/i.test(raw))w=t.trim()?'The XML ends too early or does not start with a tag.':'Nothing to check: the XML box is empty.';
    else w='The XML is not well-formed.';
    return {err:w+(pos[1]?' Near line '+pos[1]+', column '+pos[2]+'.':'')}}
  function x2j(n){var o={},i,a,k,kids=[],txt='';
    if(n.attributes)for(i=0;i<n.attributes.length;i++){a=n.attributes[i];o['@'+a.name]=a.value}
    for(i=0;i<n.childNodes.length;i++){var c=n.childNodes[i];if(c.nodeType===1)kids.push(c);else if(c.nodeType===3||c.nodeType===4)txt+=c.nodeValue}
    txt=txt.trim();var has=Object.keys(o).length>0;
    if(!kids.length&&!has)return txt;
    var seen={};kids.forEach(function(c){k=c.nodeName;var v=x2j(c);if(k in o){if(!seen[k]){o[k]=[o[k]];seen[k]=1}o[k].push(v)}else o[k]=v});
    if(txt)o['#text']=txt;return o}
  function xesc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  function qesc(s){return xesc(s).replace(/"/g,'&quot;')}
  function j2x(name,v,ind){var pad=new Array(ind+1).join('  '),out='',a,k;
    if(Array.isArray(v)){v.forEach(function(i){out+=j2x(name,i,ind)});return out}
    if(v===null||typeof v!=='object')return pad+'<'+name+(v===null||v===''?'/>':'>'+xesc(v)+'</'+name+'>')+'\n';
    var at='',kids='',tx='';
    for(k in v){if(k.charAt(0)==='@')at+=' '+k.slice(1)+'="'+qesc(v[k])+'"';else if(k==='#text')tx=xesc(v[k]);else kids+=j2x(k,v[k],ind+1)}
    if(!kids&&!tx)return pad+'<'+name+at+'/>\n';
    if(!kids)return pad+'<'+name+at+'>'+tx+'</'+name+'>\n';
    return pad+'<'+name+at+'>\n'+(tx?pad+'  '+tx+'\n':'')+kids+pad+'</'+name+'>\n'}
  function jerr(t){try{return {val:JSON.parse(t)}}catch(e){
    var w=[];if(/'/.test(t.replace(/"(?:[^"\\]|\\.)*"/g,'')))w.push('single quotes are not allowed, use double quotes');
    if(/,\s*[}\]]/.test(t.replace(/"(?:[^"\\]|\\.)*"/g,'""')))w.push('a comma after the last item is not allowed');
    if(/\/\/|\/\*/.test(t.replace(/"(?:[^"\\]|\\.)*"/g,'""')))w.push('comments are not allowed');
    if(/Unexpected end|end of JSON|unterminated/i.test(e.message))w.push('the file ends early: a } or ] or a closing quote is missing');
    if(!w.length)w.push('something is not valid JSON (check quotes, commas and brackets)');
    var m=e.message.match(/position (\d+)/);return {err:'Not valid JSON: '+w.join('; ')+'.'+(m?' First problem near '+lc(t,+m[1])+'.':'')}}}
  function load(){var p=PS[+sel.value];$('#xjX',el).value=p.x||'';$('#xjJ',el).value=p.j||'';$('#xjT',el).innerHTML=p.t.map(function(t){return '<li>'+esc(t)+'</li>'}).join('');
    if(p.x&&p.n.charAt(0)!=='B')conv1();else if(p.x)chkX();else chkJ()}
  function chkX(){var r=xmlErr($('#xjX',el).value);if(r.err){msg(r.err,0);return null}msg('XML is well-formed.',1);return r.doc}
  function chkJ(){var r=jerr($('#xjJ',el).value);if(r.err){msg(r.err,0);return undefined}msg('JSON is valid.',1);return {v:r.val}}
  function conv1(){var d=chkX();if(!d)return;var root=d.documentElement,o={};o[root.nodeName]=x2j(root);$('#xjJ',el).value=JSON.stringify(o,null,2);msg('XML is well-formed and converted to JSON.',1)}
  $('#xjCX',el).onclick=chkX;$('#xjCJ',el).onclick=chkJ;$('#xjX2J',el).onclick=conv1;
  $('#xjJ2X',el).onclick=function(){var r=chkJ();if(!r)return;var v=r.v,keys=v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v):[],x;
    if(keys.length===1&&keys[0].charAt(0)!=='@'&&keys[0]!=='#text')x=j2x(keys[0],v[keys[0]],0);else x=j2x('root',v,0);
    $('#xjX',el).value='<?xml version="1.0" encoding="UTF-8"?>\n'+x.trim();msg('JSON is valid and converted to XML.',1)};
  sel.onchange=load;load();
};

/* ---------- calculated field decision helper ---------- */
BUILD['l-cf-picker']=function(el){
  var GOALS={
    same:[
      ['tf','Check a Yes/No rule (True or False)','True/False Condition (T/F)','#t-true-false-condition',
       'The value is already on your card—you just need a clean Yes/No test.',
       'On Worker: Country = Singapore -> True (used to filter a report or feed Evaluate Expression).'],
      ['ee','Pick different outputs based on If / Else rules','True/False Condition + Evaluate Expression (EE)','#t-evaluate-expression',
       'True/False checks the condition; Evaluate Expression returns the matching value (or a default if false).',
       'If Country = Singapore -> return NRIC, else -> return National ID for Priya (E1001).'],
      ['fmt_d','Change how a date looks for a vendor (e.g. YYYYMMDD)','Format Date','#t-format-date-calculated-field',
       'The date is already on your card; Format Date turns it into the text pattern the vendor expects.',
       'Hire Date 2024-01-15 -> "20240115". Do this last because the output is text, not a date.'],
      ['fmt_t','Join or slice text (prefix, combine, first 4 chars)','Concatenate Text / Substring Text','#t-concatenate-text-and-substring-text',
       'Use Concatenate Text to glue fields together or Substring Text to cut out part of a code.',
       'Concatenate "E1001" + "-" + "Priya" -> "E1001-Priya". Substring first 4 chars of Cost Center.'],
      ['lvd','Read an effective-dated value on another date','Lookup Value as of Date (LVD)','#t-lookup-value-as-of-date',
       'Lets one report column read a field as of a past or future date (such as 1 Jan).',
       'Read Priya (E1001) Base Pay as of 2026-01-01 alongside today\'s Base Pay.']
    ],
    one:[
      ['lrv','Grab one field from that linked card as-is','Lookup Related Value (LRV)','#t-lookup-related-value-lrv',
       'Because the link is 1-to-1 (each Worker has 1 direct Manager), LRV steps onto the related card and returns one field.',
       'PBO = Worker. Create LRV: Lookup Field = Manager, Return Value = Work Email -> returns Priya\'s manager\'s email.']
    ],
    many:[
      ['emi','Filter the list and keep matching rows (still a list)','Extract Multi-Instance (EMI)','#t-extract-multi-instance-emi',
       'A worker can have multiple rows (e.g. 2 Additional Jobs). EMI filters that list using a True/False rule.',
       'Step 1: T/F Active Job = True. Step 2: EMI on Worker (Source = Additional Jobs, Condition = Active Job).'],
      ['esi','Pick ONE single winner from the list (latest, earliest, first)','Extract Single Instance (ESI)','#t-extract-single-instance-esi',
       'When your column only has room for 1 value, ESI filters, sorts, and picks the first or last occurrence.',
       'On Worker: Source = Job History, Condition = Promotion, Sort = Effective Date descending, Occurrence = First.'],
      ['ari','Turn the list into one number (Count, Sum, Min, Max)','Aggregate Related Instances (ARI)','#t-aggregate-related-instances-ari',
       'ARI collapses many related rows into a single number.',
       'On Worker: Source = Dependents, Condition = Active, Operation = Count -> returns number of active dependents.']
    ],
    twohop:[
      ['case_aj','Hop 1-to-1 first, then pull a filtered 1-to-many list (e.g. Case -> Worker -> Additional Jobs)','Build inside-out: EMI (on Worker) + LRV (on Case)','#t-calculated-field-3-question-method',
       'LRV cannot filter a 1-to-many list by itself. Always build on the target card (Worker) first, then hop back to your PBO (Case) with LRV.',
       '1) On Job/Position: T/F Active = True.\n2) On Worker: EMI (or ESI for 1 winner) on Additional Jobs using that T/F.\n3) On Case (#C-401): LRV with Lookup Field = Worker, Return Value = your Worker EMI/ESI field.']
    ]
  };
  var PRESETS=[
    ['Manager\'s Email on a Worker report','Worker','one','lrv'],
    ['Only active Additional Jobs for a Worker','Worker','many','emi'],
    ['Most recent promotion date from Job History','Worker','many','esi'],
    ['Count how many active Dependents a Worker has','Worker','many','ari'],
    ['If Country = Singapore show NRIC, else National ID','Worker','same','ee'],
    ['Format Hire Date as YYYYMMDD for a vendor','Worker','same','fmt_d'],
    ['Multi-hop: Case -> Worker -> active Additional Jobs','Case','twohop','case_aj']
  ];
  el.innerHTML=
    '<p class="muted">Ignore technical jargon first. Pick a real-world example or answer the 3 questions below.</p>'+
    '<div class="row"><label class="note">Try a real-world scenario <select id="cfPre">'+PRESETS.map(function(p,i){return '<option value="'+i+'">'+esc(p[0])+'</option>'}).join('')+'</select></label></div>'+
    '<div class="card" style="display:grid;gap:10px">'+
      '<div><b>1. Where am I standing right now? (Primary Business Object)</b><div class="row" style="margin-top:6px"><select id="cfPbo"><option>Worker</option><option>Case</option><option>Job Requisition</option><option>Other PBO</option></select></div></div>'+
      '<div><b>2. Where does the answer live, and how many answers could exist?</b><div class="row" style="margin-top:6px"><select id="cfShape">'+
        '<option value="same">Right here on the same card (no hop needed)</option>'+
        '<option value="one">1 hop away — exactly 1 matching record (1-to-1)</option>'+
        '<option value="many">1 hop away — a list of many records (1-to-many)</option>'+
        '<option value="twohop">2 hops away (e.g. Case -> Worker -> Additional Jobs)</option>'+
      '</select></div></div>'+
      '<div><b>3. What do I need to do with it?</b><div class="row" style="margin-top:6px"><select id="cfGoal"></select></div></div>'+
    '</div>'+
    '<div id="cfAns" class="card"></div>'+
    '<div class="card wide"><h4>Quick cheat sheet: why choose which Calculated Field?</h4><table class="tbl">'+
      '<tr><th>Question</th><th>Relationship</th><th>Pick</th></tr>'+
      '<tr><td>Manager\'s Email on Worker report</td><td>1-to-1</td><td><b>LRV</b></td></tr>'+
      '<tr><td>Only active Additional Jobs</td><td>1-to-many (keep list)</td><td><b>EMI</b></td></tr>'+
      '<tr><td>Most recent promotion date</td><td>1-to-many (1 winner)</td><td><b>ESI</b></td></tr>'+
      '<tr><td>Count active dependents</td><td>1-to-many (number)</td><td><b>ARI</b></td></tr>'+
      '<tr><td>If Singapore NRIC else National ID</td><td>Same card (If/Else)</td><td><b>T/F + EE</b></td></tr>'+
      '<tr><td>Vendor needs YYYYMMDD</td><td>Same card (format)</td><td><b>Format Date</b></td></tr>'+
      '<tr><td>Case -> Worker -> Additional Jobs</td><td>2 hops (inside-out)</td><td><b>EMI/ESI on Worker + LRV on Case</b></td></tr>'+
    '</table><p class="note" style="margin-top:8px">Watch it move: <a href="#a-cf-hops">Calculated Fields hop-by-hop animation</a>.</p></div>';
  var pre=$('#cfPre',el),pbo=$('#cfPbo',el),shp=$('#cfShape',el),gol=$('#cfGoal',el),ans=$('#cfAns',el);
  function fillGoals(keep){
    var list=GOALS[shp.value]||GOALS.same;
    gol.innerHTML=list.map(function(g){return '<option value="'+g[0]+'">'+esc(g[1])+'</option>'}).join('');
    if(keep&&list.some(function(g){return g[0]===keep}))gol.value=keep;
  }
  function paint(){
    var list=GOALS[shp.value]||GOALS.same;
    var g=list.filter(function(x){return x[0]===gol.value})[0]||list[0];
    ans.innerHTML='<p class="note">Recommended for PBO: <b>'+esc(pbo.value)+'</b></p>'+
      '<h3 style="margin-top:4px">'+esc(g[2])+'</h3>'+
      '<p style="margin-top:6px"><b>Why:</b> '+esc(g[4])+'</p>'+
      '<p style="margin-top:6px"><b>Dummy-data recipe (E1001, Priya):</b></p>'+
      '<pre style="white-space:pre-wrap;margin:4px 0 8px">'+esc(g[5])+'</pre>'+
      '<div class="row"><a class="b lv1" href="'+g[3]+'">Read Library card</a><a class="b lv3" href="#a-cf-hops">Watch multi-hop animation</a></div>';
  }
  pre.onchange=function(){var p=PRESETS[+pre.value];pbo.value=p[1];shp.value=p[2];fillGoals(p[3]);paint()};
  shp.onchange=function(){fillGoals();paint()};
  pbo.onchange=paint;gol.onchange=paint;
  pre.value='0';pre.onchange();
};

/* ---------- workday integration tool picker ---------- */
BUILD['l-tool-picker']=function(el){
  el.innerHTML=
    '<p class="muted">Not sure whether to say EIB, Core Connector, or Studio in a meeting? Answer 3 plain-English questions below.</p>'+
    '<div class="card" style="display:grid;gap:10px">'+
      '<div><b>1. Which direction is the data moving?</b><div class="row" style="margin-top:6px"><select id="tpDir">'+
        '<option value="out">Outbound (Workday sends data OUT to a vendor)</option>'+
        '<option value="in">Inbound (Load a spreadsheet or vendor file INTO Workday)</option>'+
        '<option value="api">Real-time / on-demand lookup (another app calls Workday)</option>'+
      '</select></div></div>'+
      '<div><b>2. How complex is the job?</b><div class="row" style="margin-top:6px"><select id="tpCpx">'+
        '<option value="simple">Simple: 1 report or 1 Excel upload, full file or one-time load</option>'+
        '<option value="delta">Standard ongoing HR/Payroll feed needing Change Detection (deltas)</option>'+
        '<option value="complex">Complex: multiple data sources, heavy branching logic, or multiple API calls</option>'+
      '</select></div></div>'+
      '<div><b>3. Does the vendor require a custom file shape (CSV, pipe, fixed-width)?</b><div class="row" style="margin-top:6px"><select id="tpFmt">'+
        '<option value="no">No — standard CSV/XML/JSON or Excel template is fine</option>'+
        '<option value="yes">Yes — strict vendor CSV, pipe-delimited, or fixed-width layout</option>'+
      '</select></div></div>'+
    '</div>'+
    '<div id="tpAns" class="card"></div>'+
    '<div class="card wide"><h4>At-a-glance comparison (zero jargon)</h4><table class="tbl">'+
      '<tr><th>Tool</th><th>Everyday analogy</th><th>Best for</th></tr>'+
      '<tr><td><b>Outbound EIB</b></td><td>Simple lunch box (1 source)</td><td>Simple scheduled report export to SFTP</td></tr>'+
      '<tr><td><b>Inbound EIB</b></td><td>Bulk Excel uploader</td><td>Mass-updating salaries, cost centers, or hires from Excel</td></tr>'+
      '<tr><td><b>Core Connector</b></td><td>Ready-made bridge with switches</td><td>Ongoing Worker/Payroll/Benefits feeds with Change Detection</td></tr>'+
      '<tr><td><b>Core Connector + DT</b></td><td>Bridge + shape-shifter (XSLT)</td><td>Core Connector XML reshaped into vendor CSV/fixed-width</td></tr>'+
      '<tr><td><b>RaaS / WWS API</b></td><td>Live drive-through window</td><td>Another app pulls a custom report or calls REST/SOAP on demand</td></tr>'+
      '<tr><td><b>Workday Studio</b></td><td>Custom-built kitchen (code)</td><td>Complex multi-source, multi-step logic no template can handle</td></tr>'+
    '</table></div>';
  var d=$('#tpDir',el),c=$('#tpCpx',el),f=$('#tpFmt',el),ans=$('#tpAns',el);
  function paint(){
    var dir=d.value,cpx=c.value,fmt=f.value,tool='',why='',say='',link='#a-eib-out',linkTxt='Watch Outbound EIB';
    if(cpx==='complex'){
      tool='Workday Studio';
      why='When you need multiple data sources, complex error handling, or chained web service calls, EIB and Core Connectors hit their limits—Studio handles custom assemblies in the Workday cloud.';
      say='Because this needs multi-source logic that a single EIB or Core Connector cannot cover, Workday Studio is the right fit. Let\'s confirm the exact spec and error-handling rules first.';
      link='#a-studio';linkTxt='Watch Workday Studio';
    }else if(dir==='in'){
      tool='Inbound EIB';
      why='Inbound EIB uses Workday\'s Web Service Spreadsheet Template so you can bulk-load data safely after testing in Sandbox (with Validate Only and a low Load Error Limit).';
      say='Since this is a spreadsheet load into Workday, an Inbound EIB is the cleanest option. We\'ll test it in Sandbox with Validate Only first and confirm Reference IDs before touching Production.';
      link='#a-eib-in';linkTxt='Watch Inbound EIB';
    }else if(dir==='api'){
      tool='Report as a Service (RaaS) or Workday Web Services (REST / SOAP)';
      why='Another system can pull a web-service-enabled Custom Report directly via URL (RaaS, up to 2 GB) or call Workday SOAP/REST operations on demand.';
      say='For on-demand pulls, we can expose a Custom Report as RaaS (or use Workday Web Services) with a dedicated ISU and least-privilege ISSG.';
      link='#a-api-types';linkTxt='Watch SOAP and REST';
    }else if(cpx==='delta'){
      if(fmt==='yes'){
        tool='Core Connector + Document Transformation (DT / XSLT)';
        why='Core Connector gives you built-in Change Detection (Transaction Log), Eligibility, Integration Maps, and Field Overrides—then Document Transformation converts Workday XML into the vendor\'s exact CSV or fixed-width layout.';
        say='Since we need delta change detection and a strict vendor file format, let\'s use Core Connector: Worker with Field Overrides and Integration Maps, paired with Document Transformation (XSLT) for the final CSV.';
        link='#a-cc-setup-ui';linkTxt='Watch Core Connector setup';
      }else{
        tool='Core Connector (e.g., Core Connector: Worker)';
        why='Core Connector is Workday-maintained, needs zero coding, and includes built-in Change Detection, Eligibility, Maps, and Field Overrides.';
        say='A Core Connector is ideal here—we get built-in Change Detection, Eligibility, and Integration Maps without writing custom code.';
        link='#a-cc-setup-ui';linkTxt='Watch Core Connector setup';
      }
    }else{
      tool=fmt==='yes'?'Outbound EIB (with Custom Report + XSLT transform)':'Outbound EIB (with Custom Report)';
      why='For a simple 1-source outbound export without delta change detection, an Outbound EIB reading a web-service-enabled Custom Report is the fastest tool to build and support.';
      say='Since this is a straightforward 1-source export, an Outbound EIB on a web-service-enabled Custom Report is the simplest and fastest choice.';
      link='#a-eib-out';linkTxt='Watch Outbound EIB';
    }
    ans.innerHTML='<p class="note">Recommended Workday tool</p><h3 style="margin-top:4px">'+esc(tool)+'</h3>'+
      '<p style="margin-top:6px"><b>Why:</b> '+esc(why)+'</p>'+
      '<p style="margin-top:6px"><b>What to say in the meeting:</b></p>'+
      '<p class="card" style="margin:6px 0;font-style:italic">"'+esc(say)+'"</p>'+
      '<div class="row"><button type="button" id="tpCopy">Copy reply</button><a class="b lv3" href="'+link+'">'+esc(linkTxt)+'</a></div>';
    $('#tpCopy',ans).onclick=function(ev){window.copyText(say,ev.target)};
  }
  d.onchange=c.onchange=f.onchange=paint;
  paint();
};

/* ---------- report field hunter & rbo hop planner ---------- */
BUILD['l-report-hunter']=function(el){
  el.innerHTML=
    '<p class="muted">Stop clicking through endless RBOs! Pick your report type, where your field lives, and what you need to do with it.</p>'+
    '<div class="card" style="display:grid;gap:10px">'+
      '<div><b>1. What kind of Custom Report are you building?</b><div class="row" style="margin-top:6px"><select id="rhRpt">'+
        '<option value="adv">Advanced Report (reaches 1 hop directly!)</option>'+
        '<option value="mat">Matrix or Simple Report (0 hops — PBO only)</option>'+
      '</select></div></div>'+
      '<div><b>2. Where does the field live? (Check Business Object Details)</b><div class="row" style="margin-top:6px"><select id="rhHop">'+
        '<option value="0">0 hops — Already on my Primary Business Object (PBO)</option>'+
        '<option value="1_11">1 hop — On a 1:1 Single Instance RBO (e.g., Worker -> Manager)</option>'+
        '<option value="1_1m">1 hop — On a 1:M Multi-Instance RBO (e.g., Worker -> Payroll Results / Dependents)</option>'+
        '<option value="2_11_11">2 hops — PBO -> 1:1 RBO -> 1:1 RBO (e.g., Case -> Worker -> Manager -> Email)</option>'+
        '<option value="2_11_1m">2 hops — PBO -> 1:1 RBO -> 1:M RBO (e.g., Case -> Worker -> Additional Jobs)</option>'+
        '<option value="2_1m_11">2 hops — PBO -> 1:M RBO -> field/1:1 RBO (e.g., Worker -> Last Payroll Result -> Gross Pay)</option>'+
      '</select></div></div>'+
      '<div><b>3. What do you want to do with the value?</b><div class="row" style="margin-top:6px"><select id="rhAct">'+
        '<option value="show">Just show it as a column as-is</option>'+
        '<option value="one">Pick 1 single winner (latest, earliest, first, last)</option>'+
        '<option value="list">Keep a filtered list of matching rows</option>'+
        '<option value="num">Count, Sum, Average, Min, or Max it</option>'+
        '<option value="cond">If / Else-If / Else label or Yes/No check</option>'+
        '<option value="fmt">Reformat date, text, or math (YYYYMMDD, concat, divide)</option>'+
      '</select></div></div>'+
    '</div>'+
    '<div id="rhOut" class="card"></div>'+
    '<div class="card wide"><h4>The 4 Built-In Workday X-Ray Tools (Use Before Guessing!)</h4><table class="tbl">'+
      '<tr><th>Tool</th><th>How to open</th><th>What it solves</th></tr>'+
      '<tr><td><b>Data Sources</b></td><td>Search bar -> Data Sources</td><td>Pick PBO closest to your columns + check Indexed & Security</td></tr>'+
      '<tr><td><b>Report Fields and Values</b></td><td>Priya (E1001) -> Related Actions -> Reporting -> Report Fields and Values</td><td>Ctrl+F the value you see on screen -> get exact field name in 30s!</td></tr>'+
      '<tr><td><b>Business Object Details</b></td><td>Search bar -> Business Object Details</td><td>See Fields + Related Business Objects + whether link is 1:1 or 1:M</td></tr>'+
      '<tr><td><b>Report Fields</b></td><td>Search bar -> Report Fields</td><td>Search all BOs + check Authorized Usage (Default Areas)</td></tr>'+
    '</table></div>';

  var rpt=$('#rhRpt',el),hop=$('#rhHop',el),act=$('#rhAct',el),out=$('#rhOut',el);
  function paint(){
    var r=rpt.value,h=hop.value,a=act.value;
    var needCF='YES',badge='chk',headline='',steps=[],tip='';
    if(h==='0'&&a==='show'){
      needCF='NO — Zero Calculated Fields needed!';badge='ok';
      headline='Add the field directly from your Primary Business Object (PBO).';
      steps=[
        'Open one dummy record (Priya E1001) -> Related Actions -> Reporting -> Report Fields and Values -> Ctrl+F the value to confirm the exact field name.',
        'In Edit Custom Report -> Columns tab -> leave Business Object = your PBO -> pick the field.'
      ];
      tip='Always check Report Fields and Values first so you do not pick a similarly named blank field.';
    }else if(h==='0'){
      headline='Same card (0 hops) — build 1 simple Calculated Field on your PBO.';
      if(a==='cond'){
        steps=['Build a True/False Condition (CF_TF_...) on your PBO.','If you only need Yes/No, stop there! If you need custom labels (If/Else), create Global Text Constants and wrap with Evaluate Expression (or Lookup Range Band for numeric ranges).'];
      }else if(a==='fmt'){
        steps=['Build Format Date (YYYYMMDD), Concatenate Text, Substring Text, Date Difference, or Arithmetic Calculation directly on your PBO.','Remember: Format Date and Format Number output Text—always format LAST, never before sorting or math.'];
      }else{
        steps=['Since the field is already on your PBO (not a 1:M list), just use it directly—or check Business Object Details to verify if it is actually a Multi-Instance (1:M) field.'];
      }
      tip='No LRV hop needed when the field already lives on your PBO.';
    }else if(h==='1_11'&&r==='adv'&&a==='show'){
      needCF='NO — Advanced Report reaches 1 hop directly!';badge='ok';
      headline='Skip LRV! Pick the 1:1 RBO directly in the report\'s Business Object column.';
      steps=[
        'Confirm in Business Object Details that the RBO link is Single Instance (1:1).',
        'In your Advanced Report Columns tab, change the row\'s Business Object column to that RBO (e.g., Manager) and pick the field (e.g., Work Email).',
        'Only build an LRV if you later need to Group, Sort, Total, or combine this field with a PBO field.'
      ];
      tip='Avoiding unnecessary 1-hop LRV fields keeps your Advanced Report fast!';
    }else if(h==='1_11'){
      headline='1-hop (1:1) -> Promote to PBO with Lookup Related Value (LRV).';
      steps=[
        'Confirm the link is Single Instance (1:1) in Business Object Details.',
        'On your PBO, create LRV (CF_LRV_...): Lookup Field = the 1:1 RBO link, Return Value = target field.'
      ];
      if(a==='cond') steps.push('Then wrap your LRV in True/False Condition + Evaluate Expression on your PBO.');
      if(a==='fmt') steps.push('Then wrap your LRV in Format Date / Concatenate / Arithmetic on your PBO (or format on the RBO first, then LRV).');
      tip='Simple and Matrix reports cannot read RBO columns directly—LRV promotes the field onto your PBO.';
    }else if(h==='1_1m'){
      headline='1-hop (1:M list) -> Tame the list with ESI, EMI, or ARI.';
      if(a==='one'){
        steps=[
          'Step 1 (on the RBO): Build a True/False Condition if you only want certain rows (e.g., Status = Completed).',
          'Step 2 (on your PBO): Build Extract Single Instance (ESI) -> Source = 1:M field, Condition = your T/F, Sort = Date Descending, Occurrence = 1st.',
          'Step 3 (optional, on your PBO): If you need a specific field off that winner (like Gross Pay), build an LRV with Lookup Field = your ESI!'
        ];
      }else if(a==='num'){
        steps=[
          'Step 1 (on the RBO): Build a True/False Condition (e.g., Active = True) so you don\'t count/sum inactive rows.',
          'Step 2 (on your PBO): Build Aggregate Related Instances (ARI) -> Source = 1:M field, Condition = your T/F, Operation = Count / Sum / Min / Max / Avg.'
        ];
      }else if(a==='list'||a==='show'){
        steps=[
          'Step 1 (on the RBO): Build a True/False Condition for the rows you want to keep.',
          'Step 2 (on your PBO): Build Extract Multi-Instance (EMI) -> Source = 1:M field, Condition = your T/F.',
          'Warning: If your report or vendor CSV only has room for ONE value per row, switch to Extract Single Instance (ESI) instead of EMI!'
        ];
      }else{
        steps=[
          'First collapse the 1:M list on your PBO using ESI (1 winner) or ARI (count/sum).',
          'Then apply True/False + Evaluate Expression or Format Date/Text on the resulting single value.'
        ];
      }
      tip='Never try to LRV directly across a 1:M list—Workday hides 1:M links in the LRV Lookup dropdown!';
    }else if(h==='2_11_11'){
      headline='2 hops (1:1 -> 1:1) -> Chain TWO LRVs inside-out!';
      steps=[
        'Draw the chain: PBO (e.g., Case) --1:1--> Middle RBO (Worker) --1:1--> Target RBO (Manager) -> Field (Work Email).',
        'Step 1 (on Middle RBO = Worker): Build LRV #1 -> Lookup Field = Manager, Return Value = Work Email.',
        'Step 2 (on PBO = Case): Build LRV #2 -> Lookup Field = Worker, Return Value = LRV #1.'
      ];
      tip='Always build RIGHT to LEFT (inside-out): Middle RBO first, then hop back to your PBO.';
    }else if(h==='2_11_1m'){
      headline='2 hops (1:1 -> 1:M) -> Tame 1:M on Middle RBO first, then LRV back to PBO!';
      steps=[
        'Draw the chain: PBO (Case) --1:1--> Middle RBO (Worker) --1:M--> Target List (Additional Jobs).',
        'Step 1 (on Target RBO = Position/Job): Build True/False Condition (e.g., Active = True).',
        'Step 2 (on Middle RBO = Worker): Build '+(a==='one'?'ESI (1 winner)':a==='num'?'ARI (count/sum)':'EMI (filtered list)')+' on Worker.',
        'Step 3 (on PBO = Case): Build LRV on Case -> Lookup Field = Worker, Return Value = your Step 2 field.'
      ];
      tip='Build inside-out! Once your EMI/ESI/ARI lives on Worker, a single LRV on Case pulls it straight onto your report.';
    }else{
      headline='2 hops (1:M -> field / 1:1) -> ESI converts 1:M into 1:1, then LRV grabs the field!';
      steps=[
        'Draw the chain: PBO (Worker) --1:M--> Middle RBO (Payroll Results) -> Field (Gross Pay) or 1:1 RBO.',
        'Step 1 (on Middle RBO = Payroll Result): Build True/False Condition (Status = Completed).',
        'Step 2 (on PBO = Worker): Build Extract Single Instance (ESI) -> Source = Payroll Results, Condition = Completed, Sort = Pay Period End Date Desc, Occurrence = 1st. (Now it is a 1:1 bridge!)',
        'Step 3 (on PBO = Worker): Build LRV -> Lookup Field = your ESI field, Return Value = Gross Pay.'
      ];
      tip='ESI is the magic adapter that turns any 1:M list into a 1:1 link so LRV can pull any field off the winner!';
    }
    out.innerHTML=
      '<p><span class="'+badge+'">Need Calculated Field? '+esc(needCF)+'</span></p>'+
      '<h3 style="margin-top:6px">'+esc(headline)+'</h3>'+
      '<ol style="margin:8px 0 8px 20px;line-height:1.55">'+steps.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol>'+
      '<p class="note"><b>Pro tip:</b> '+esc(tip)+'</p>'+
      '<div class="row" style="margin-top:8px"><a class="b lv3" href="#a-report-hunting">Watch 7-Step Field Hunting Animation</a><a class="b lv2" href="#l-cf-picker">Open 3-Question CF Picker</a></div>';
  }
  rpt.onchange=hop.onchange=act.onchange=paint;
  paint();
};

/* ---------- sftp, control-m & workday error decoder ---------- */
BUILD['l-error-decoder']=function(el){
  var DATA={
    sftp:[
      {k:'timeout',l:'Connection timed out / Connection reset / Closed by foreign host',
        ind:'Firewall is blocking Port 22 (Workday or Control-M IP is not allowlisted), the SFTP server is down, or target SSH hit its MaxStartups limit.',
        where:'Workday: Integration Event -> Sub-Processes -> Delivery -> Messages. Control-M: Monitoring -> Output (Sysout) & ctmaft.log.',
        fix:['Confirm exact hostname and Port 22 (not FTPS port 21/990).','Verify Workday or Control-M egress IPs are allowlisted on the firewall.','Ask server/vendor admin to check sshd status and MaxStartups limit.'],
        who:'Network/Firewall team or Vendor SFTP admin',
        msg:'Hi team, our SFTP transfer to <host>:22 failed with Connection Timed Out / Reset at <timestamp>. Could you verify our egress IP is allowlisted on port 22 and that the SFTP service is up?'},
      {k:'auth',l:'Auth fail / Permission denied (publickey) / Login failed',
        ind:'Wrong username, expired password, locked SFTP account, wrong SSH Private Key, or unsupported key format (e.g., PuTTY .ppk instead of SSH2/PEM).',
        where:'Workday: Delivery/Retrieval Transport settings. Control-M: Connection Profile in CCM + Agent host sftp -i key -vvv user@host.',
        fix:['Confirm with vendor that the SFTP account is not locked or expired.','For SSH keys: convert to PEM/SSH2 (ssh-keygen -p -m PEM -f key) and set chmod 600 owned by the Control-M Agent user.','Verify Sandbox refresh did not overwrite test credentials with Production ones.'],
        who:'Vendor SFTP admin or Control-M / Integration admin',
        msg:'Hi team, SFTP login for user <user> on <host> failed with Auth Fail at <timestamp>. Could you check if the account is locked/expired or if the SSH public key on file matches ours?'},
      {k:'hostkey',l:'Host key verification failed / Mismatched RSA fingerprint',
        ind:'The remote SFTP server was rebuilt or rotated its SSH Host Key—your client blocked the connection to prevent spoofing.',
        where:'Control-M: CCM -> Agent -> MFT Settings -> Authorize SSH Host. Workday: SFTP Transport SSH Host Key.',
        fix:['FIRST confirm with the vendor that they intentionally rotated/rebuilt the server key.','Get their official new fingerprint.','Re-authorize the SSH host in Control-M CCM (or update in Workday) and retest.'],
        who:'Vendor SFTP admin (to confirm key change) + Control-M / Workday admin',
        msg:'Hi team, we hit Host Key Verification Failed connecting to <host> at <timestamp>. Did you recently rotate the SFTP server host key? Please confirm the new SHA256 fingerprint so we can re-authorize it.'},
      {k:'algo',l:'Algorithm negotiation fail (jschProposal vs serverProposal)',
        ind:'Target SFTP server disabled older ssh-rsa ciphers and requires modern algorithms (like rsa-sha2-512) not enabled in your MFT/client config.',
        where:'Control-M Agent: $CONTROLM/cm/AFT/data/aft_configurable.properties & ctmaft.log (debug level 4/5).',
        fix:['Check Control-M MFT version (9.0.21+ / Java 17 recommended).','Back up and update com.bmc.aft.configurable.sftp.Signatures in aft_configurable.properties to include rsa-sha2-512, rsa-sha2-256, ssh-ed25519.','Restart MFT container and retest.'],
        who:'Control-M Admin / Infrastructure team',
        msg:'Hi team, Control-M MFT failed with Algorithm Negotiation Fail connecting to <host> (server requires modern rsa-sha2-512/256). Could we align the allowed SFTP signatures in aft_configurable.properties?'},
      {k:'nofile',l:'No such file (SFTP Status 2)',
        ind:'File has not arrived yet, wrong directory path (relative vs full path), capitalization mismatch, or bad wildcard.',
        where:'Check upstream Workday Integration Events first, then verify the exact path on SFTP.',
        fix:['Use the FULL directory path starting with / (and trailing / if needed).','Check exact uppercase/lowercase filename (Linux SFTP is case-sensitive).','In Workday retrieval, use only * and ? wildcards and NEVER start a pattern with *.'],
        who:'Upstream sender team (Workday or Vendor)',
        msg:'Hi team, our job failed with SFTP No Such File (Status 2) looking for <pattern> in <full_path> at <timestamp>. Could you confirm if the file was delivered and verify the exact folder path and filename?'},
      {k:'perm',l:'Permission denied (SFTP Status 3) / Write error',
        ind:'SFTP user is read-only or lacks rename/delete permission—very commonly triggered by Workday\'s "Use Temp File" writing .tmp and trying to rename it!',
        where:'Workday: Delivery/Retrieval Integration Service -> "Use Temp File" checkbox. SFTP server folder permissions.',
        fix:['In Workday Delivery/Retrieval settings, UNCHECK "Use Temp File" if the server forbids renames or immediately moves uploaded files.','Ask the SFTP admin to grant write, rename, and delete permissions on the target folder.'],
        who:'Workday Integration admin (Use Temp File) or SFTP server admin',
        msg:'Hi team, SFTP upload to <full_path> failed with Permission Denied / Write Error (Status 3). Could you confirm user <user> has write and rename permissions on this folder (or if temp-file rename is blocked)?'},
      {k:'partial',l:'0-Byte or Half-Written (Truncated) File / PGP Decryption Failed',
        ind:'File was grabbed while still being written, remote disk is full (Status 4), or wrong/expired PGP key was used.',
        where:'SFTP file size & timestamp; Control-M File Watcher stability settings; Workday PGP Public/Private Key expiry.',
        fix:['In Control-M File Watcher, enable Minimum File Size + File Stable wait (15-30 seconds).','For PGP errors: confirm Vendor Public Key (Outbound) or Workday Private Key (Inbound) is active and not expired.'],
        who:'Sender team + Integration/Security admin',
        msg:'Hi team, the file <filename> at <timestamp> arrived 0-byte/truncated (or failed PGP decryption). Could you verify the file finished writing before pickup and confirm the active PGP key fingerprint?'}
    ],
    controlm:[
      {k:'fw7',l:'File Watcher Ended Not OK (OSCOMPSTAT = 7)',
        ind:'Control-M File Watcher (ctmfw) waited until its absolute stop time and the expected file NEVER arrived (or never stopped growing).',
        where:'1. Control-M Output (Sysout) for expected path/pattern. 2. Workday Integration Events (did Workday fail or run late?).',
        fix:['Check Workday Integration Events to see if the outbound job failed, is still running, or produced 0 rows.','Check if the file landed in the wrong folder or with a different date/case format.','Once file lands, rerun the File Watcher (or confirm with lead before Set to OK).'],
        who:'Workday Integration Support (if Workday missed delivery) or Vendor (if inbound)',
        msg:'Hi team, Control-M File Watcher <job_name> timed out (OSCOMPSTAT 7) waiting for <filename> at <timestamp>. Could you check the upstream Workday/vendor delivery status?'},
      {k:'waitc',l:'Job stuck Blue in "Wait Condition"',
        ind:'A prerequisite upstream job has not finished OK yet, so its Out-Condition was never posted.',
        where:'Control-M Monitoring Domain -> Right-click job -> Pre-reqs (Waiting Info).',
        fix:['Trace the missing In-Condition back to the predecessor job.','Fix and complete the predecessor job first.','Never manually Add Condition unless your lead confirms the predecessor work is complete.'],
        who:'Owner of the failed/delayed predecessor job',
        msg:'Hi team, Control-M job <job_name> is stuck in Wait Condition waiting for <condition_name> from predecessor <pred_job>. Could you check the predecessor status?'},
      {k:'waitr',l:'Job stuck Blue in "Wait Resource"',
        ind:'Another running/hung job is holding a Quantitative Resource slot or exclusive Control Resource lock.',
        where:'Control-M Monitoring -> Right-click -> Waiting Info -> see which job currently holds the resource.',
        fix:['Check if an earlier run is legitimately still running or hung.','Wait for it to finish, or escalate to Control-M Ops if the lock is stale.'],
        who:'Control-M Operations / Batch Support',
        msg:'Hi team, Control-M job <job_name> has been stuck in Wait Resource for <resource_name> since <timestamp>. Could you check if an earlier job is holding a stale lock?'},
      {k:'sig',l:'Ended Not OK with OSCOMPSTAT 137 or 143',
        ind:'OSCOMPSTAT 137 (SIGKILL) = force-killed by OS (often Out-Of-Memory OOM). OSCOMPSTAT 143 (SIGTERM) = manually killed or hit timeout.',
        where:'Control-M Log (who stopped it?) and Agent OS logs (/var/log/messages or dmesg for OOM).',
        fix:['Check if the input file unexpectedly spiked in size (e.g., Full File instead of Delta).','Escalate to Server/Infra or Control-M Ops for memory/timeout tuning before rerunning.'],
        who:'Control-M Operations & Server/Infra team',
        msg:'Hi team, Control-M job <job_name> failed with OSCOMPSTAT <137/143> at <timestamp>. Could you check Agent logs for OOM/timeout and confirm file size before we rerun?'}
    ],
    workday:[
      {k:'blank',l:'Event is "Completed" (Green), but columns are BLANK or 0 rows',
        ind:'The #1 silent Workday trap! Usually missing ISU/ISSG domain security on a report/Calculated Field, forgotten Activate Pending Security Policy Changes, or an over-strict filter.',
        where:'View Security for Securable Item (on the report/field) + Integration Event -> Output Files tab.',
        fix:['Run the underlying Custom Report standalone as your user vs check ISSG domain access.','Grant Get/View on missing domains to the ISSG.','Run "Activate Pending Security Policy Changes" (forgetting this keeps the fix inactive!).'],
        who:'Workday Security Admin',
        msg:'Hi team, Workday event <event_name> finished Completed at <timestamp>, but <column_names> are blank (or 0 rows). Could we verify ISSG domain security on the report/calculated fields and confirm Pending Security Policy Changes are activated?'},
      {k:'err_in',l:'Inbound EIB: "Completed with Errors" (e.g., Invalid ID / Reference ID)',
        ind:'Workday LOADED all valid rows and SKIPPED the bad rows! Usually a typo, trailing space, or missing Reference ID in the Excel template.',
        where:'Integration Events -> open event -> Messages tab (read Context, Condition, Requirement, Response).',
        fix:['DO NOT reload the whole file (valid rows already loaded!).','Look up the exact valid ID in Workday\'s "Integration IDs" report.','Put ONLY the failed rows in a small correction spreadsheet, test in Sandbox with "Validate Only" + Load Error Limit = 10, then load.'],
        who:'HR/Finance data owner (to confirm correct ID) + Integration Support',
        msg:'Hi team, Inbound EIB <event_name> finished Completed with Errors (<X> rows skipped; valid rows loaded). Could you verify the correct Reference IDs for the skipped rows listed in the event Messages tab?'},
      {k:'err_out',l:'Outbound EIB / Connector: "Completed with Errors" or "Failed"',
        ind:'On Outbound errors, Workday transmits ZERO data! Common causes: missing Integration Map value, broken XSLT in Document Transformation, or SFTP Delivery error.',
        where:'Integration Events -> Messages tab AND drill into child Sub-Processes (DT / Delivery)!',
        fix:['Open child Sub-Processes to find the exact failing step (Get Data vs Transform vs Deliver).','If "No mapping found": open Configure Integration Maps and add the new Workday code.','If XSLT error: test the .xsl on dummy XML; if SFTP error: use the SFTP tab above.'],
        who:'Workday Integration Support (or HR/Payroll for new Integration Map codes)',
        msg:'Hi team, Outbound integration <event_name> failed at <timestamp> (no file transmitted). Sub-process <step> reports: <error_summary>. Please advise on the fix so we can re-run cleanly.'},
      {k:'warn',l:'"Completed with Warnings" (e.g., Field Truncation)',
        ind:'Data WAS still sent/loaded, with 1+ non-fatal warnings (capped at 500)—often a field value longer than the vendor\'s max length (Field Truncation) or optional map warning.',
        where:'Integration Events -> Messages tab (filter Severity = Warning).',
        fix:['Inspect the Warning Context & Condition in Messages tab.','Confirm with the business/vendor whether the truncated value is acceptable or needs a Substring/mapping fix.'],
        who:'Business/Vendor contact (to confirm if warning is acceptable)',
        msg:'Hi team, <event_name> finished Completed with Warnings at <timestamp> (file was delivered). Warnings indicate <field_truncation/map_warning>. Could you confirm if downstream processing looks good?'},
      {k:'notrun',l:'"Not Run due to Exceptions on Future Process"',
        ind:'Scheduled integration could not even start because of a critical security/setup exception—most often the schedule owner or ISU was locked, terminated, or lost domain access.',
        where:'View Integration System -> Schedules tab (check Schedule Owner / ISU) & Integration Notifications.',
        fix:['Verify the schedule runs under a dedicated ISU (never a human employee who might leave!).','Check if the ISU is locked/disabled or missing Integration Event / Launch security.','Fix ownership/security and reschedule.'],
        who:'Workday Security / Integration Admin',
        msg:'Hi team, scheduled integration <name> showed "Not Run due to Exceptions on Future Process" at <timestamp>. Could we check the Schedule Owner / ISU account status and domain permissions?'}
    ]
  };
  el.innerHTML=
    '<p class="muted">Pick where the error happened and the symptom you see. Get the plain-English meaning, exact check location, fix steps, and a copyable ticket message.</p>'+
    '<div class="card" style="display:grid;gap:10px">'+
      '<div><b>1. Where did the error happen?</b><div class="row" style="margin-top:6px"><select id="edSys">'+
        '<option value="sftp">SFTP (Workday Delivery/Retrieval or Control-M MFT)</option>'+
        '<option value="controlm">BMC Control-M (Monitoring Domain / File Watcher)</option>'+
        '<option value="workday">Workday (Integration Events / Process Monitor)</option>'+
      '</select></div></div>'+
      '<div><b>2. Which error or status do you see?</b><div class="row" style="margin-top:6px"><select id="edErr"></select></div></div>'+
    '</div>'+
    '<div id="edOut" class="card"></div>';

  var sys=$('#edSys',el),err=$('#edErr',el),out=$('#edOut',el);
  function fillErr(){
    var list=DATA[sys.value];
    err.innerHTML=list.map(function(x,i){return '<option value="'+i+'">'+esc(x.l)+'</option>'}).join('');
    paint();
  }
  function paint(){
    var item=DATA[sys.value][+err.value||0];
    out.innerHTML=
      '<p class="note">What this error indicates</p><h3 style="margin-top:4px">'+esc(item.ind)+'</h3>'+
      '<p style="margin-top:8px"><b>Where to check first:</b> '+esc(item.where)+'</p>'+
      '<p style="margin-top:8px"><b>How to resolve:</b></p>'+
      '<ol style="margin:6px 0 8px 20px;line-height:1.55">'+item.fix.map(function(s){return '<li>'+esc(s)+'</li>'}).join('')+'</ol>'+
      '<p><b>Who to escalate to if stuck:</b> '+esc(item.who)+'</p>'+
      '<p style="margin-top:8px"><b>Ready-to-send ticket / chat note (replace &lt;placeholders&gt;, never paste PII):</b></p>'+
      '<p class="card" style="margin:6px 0;font-style:italic">"'+esc(item.msg)+'"</p>'+
      '<div class="row"><button type="button" id="edCopy">Copy ticket note</button><a class="b lv3" href="#a-sftp-controlm-errors">Watch Error Hunt Animation</a></div>';
    $('#edCopy',out).onclick=function(ev){window.copyText(item.msg,ev.target)};
  }
  sys.onchange=fillErr;
  err.onchange=paint;
  fillErr();
};

/* ---------- which workday screen do i go to? (all 4 domains, 26 scenarios) ---------- */
BUILD['l-screen-finder']=function(el){
  var SCR=[
    /* Domain 1: Core HCM & Staffing */
    {d:'hcm',l:'Pre-Hire vs Employee vs Contingent Worker (CW)',
      path:'Pre-Hire: View Pre-Hire. Employee / CW: Search Worker (Priya E1001) -> Job -> Job Details (Worker Type)',
      see:'Pre-Hire has name/contact only (no Employee ID). Employee has Employee ID + payroll/benefits. Contingent Worker has CW ID + contract end date.',
      gotcha:'Converting a CW to an Employee can reuse her CW ID OR issue a new Employee ID (controlled by "Reuse Employee ID" in Edit Tenant Setup - HCM)—watch downstream ID matching!',
      rep:'PBO Worker covers Employees + CWs (All Active and Terminated Workers — filter Worker Type). Pre-Hire is a separate object.'},
    {d:'hcm',l:'Position Management vs Job Management (Staffing Models)',
      path:'Search org: <Supervisory Org> -> Details / Staffing tab (Staffing Model)',
      see:'Position Management shows numbered seats (like P-1042) even when vacant; Job Management has no numbered seats (jobs exist only while filled).',
      gotcha:'Position Management requires an existing open Position Reference ID in Inbound Hire Employee EIBs; Job Management creates jobs on the fly! You cannot switch models once staffing events exist.',
      rep:'Supervisory Org -> Positions is 1:M. Use Open Positions / All Positions to report on vacant seats.'},
    {d:'hcm',l:'Change Job (Promotion, Transfer, Demotion, Location/Manager)',
      path:'Current: Worker -> Job -> Job Details. Past: Job -> Worker History (Summary of Changes)',
      see:'Live title/location/manager on Job Details; every past Change Job event in Worker History labeled by Reason Type (Promotion, Transfer, Demotion).',
      gotcha:'Workday uses ONE BP (Change Job) for promotions, transfers, and demotions—Reason Type tells them apart! Also check Move Position = True/False (did her Position ID move with her?).',
      rep:'On Worker report, use ESI on Staffing Events (filtered to Change Job / Promotion, sort Effective Date Desc) for latest promotion date.'},
    {d:'hcm',l:'Additional Jobs, Switch Primary, End Additional Job vs Terminate',
      path:'Worker -> Job -> Additional Jobs (current) AND Job -> Worker History (past events)',
      see:'All current Primary + Additional Jobs, plus every Add Additional Job, Switch Primary Job, End Additional Job, and Terminate event.',
      gotcha:'HUGE GOTCHA: "End Additional Job" ends ONLY the extra job—Priya stays ACTIVE on her Primary Job! Full termination runs "Terminate" (with End Additional Job as a subprocess).',
      rep:'Worker -> All Active Positions is 1:M -> use EMI (active list) or ESI (latest ended) + LRV, or switch PBO to a Staffing Events Data Source!'},
    {d:'hcm',l:'Rescind vs Correct on Worker History',
      path:'Worker -> Related Actions (...) -> Worker History -> View Worker History -> click event (Status)',
      see:'Corrected events stay Successfully Completed with updated values; Rescinded events show Status = Rescinded as if they never happened.',
      gotcha:'Rescind undoes the completed event AND every subprocess inside it (e.g., rescinding a Termination also rescinds its One-Time Payment!). Always filter out Rescinded events in reports.',
      rep:'Use Find Events / Action Events (filter Transaction Status). Use Cancel (not Rescind) for In-Progress events.'},
    {d:'hcm',l:'Supervisory Org, Cost Center, Company, Location & Org Hierarchy',
      path:'Worker -> Job -> Organizations -> click Supervisory Org -> Members, Hierarchy, Roles, Details tabs',
      see:'All organizations Priya belongs to, her team Members, approver Roles, and the full org tree up to Division/Company.',
      gotcha:'Uneven hierarchy depth! Priya\'s team might be 5 levels deep while another is 2—never hardcode "Level 4 = Department". Also, a Manager is a member of the Superior org above their team!',
      rep:'Use ESI on Supervisory Org Hierarchy filtered by Organization Subtype = Department (safer than fixed level numbers!).'},
    {d:'hcm',l:'Future-Dated & In-Progress Staffing Events',
      path:'Worker -> View Worker History; OR tenant-wide: Find Events report (Status = In Progress or Effective Date > Today)',
      see:'Approved future transfers/hires (invisible on today\'s Job Details!) and pending In-Progress approvals.',
      gotcha:'Standard reports run AS OF TODAY and ignore In-Progress events! Future terminations keep Priya active until 11:59 PM on her Termination Date.',
      rep:'Use Find Events for In-Progress; adjust Effective Date prompt on Worker reports; set Core Connector Future-Dated Lookahead (+14/+30 days).'},

    /* Domain 2: Compensation, Payroll & Finance */
    {d:'pay',l:'Comp Package, Grade, Grade Profile & Total Base Pay',
      path:'Worker -> Compensation -> Compensation (or Related Actions -> Compensation -> View Compensation)',
      see:'Active Compensation Package, Grade & Grade Profile (pay range, compa-ratio), Total Base Pay, and Salary/Hourly plan.',
      gotcha:'Changing a Compensation Grade only changes the PAY RANGE—not Priya\'s actual paycheck! Use Request Compensation Change for actual pay. Grade Profiles override base Grade ranges.',
      rep:'1:1 fields on Worker (Total Base Pay Annualized, Compensation Grade); 1:M for Compensation Plans.'},
    {d:'pay',l:'Allowances, Bonus Plans, One-Time Payments & Stock',
      path:'Active targets: Compensation -> Compensation. Actual payouts: Related Actions -> Compensation -> View Compensation History (Bonus Payments / Stock Grant History)',
      see:'Current eligible targets/plans on Compensation vs actual paid bonuses, one-time payments, and stock grants in Compensation History.',
      gotcha:'The main Compensation tab shows TARGETS, not actual payouts! Also, an Allowance\'s Expected End Date is only an estimate—it keeps paying until an Actual End Date is entered!',
      rep:'Worker is 1:M to Allowances, Bonuses, One-Time Payments, Stock -> use ESI + LRV (latest payout) or ARI/SRI (sum).'},
    {d:'pay',l:'Pay Change History & As-of-Date Salary Comparisons',
      path:'Worker -> Compensation -> Pay Change History (or Employee Timeline report)',
      see:'Chronological log of every pay event (Hire -> Merit -> Promotion) with Effective Date, Reason, and old vs new amounts.',
      gotcha:'If an Employee Visibility Date is set later than the Effective Date, Priya cannot see her new raise in the UI even though HR, reports, and integrations already see it!',
      rep:'Use Lookup Value As Of Date (LVD) on Worker (Total Base Pay Annualized as of Prompt Date) + Arithmetic Calculation for % diff.'},
    {d:'pay',l:'Pay Group, Payroll Results (Gross/Net), Payslips & Off-Cycle',
      path:'Worker -> Pay -> Payslips; Admin: Pay Calculation Results for Pay Group / Pay Groups report',
      see:'Assigned Pay Group, Payslips by pay period (Gross, Deductions, Taxes, Net Pay), and Off-Cycle runs.',
      gotcha:'Worker -> Payroll Results is 1:M (dozens of paychecks)—dropping it directly on a Worker report duplicates Priya\'s row! Third-party payslips require External Payroll Documents upload.',
      rep:'Build inside-out: T/F (Completed) -> ESI on Worker (sort Payment Date Desc, 1st) -> LRV (Gross Pay / Net Pay).'},
    {d:'pay',l:'Retro Pay / Backdated Changes & PECI',
      path:'Search PECI -> Related Actions -> Launch / Schedule (check LSRD) & View Integration Event -> Output Files',
      see:'Backdated changes (Entry Date > LSRD) caught by PECI\'s Effective Stack and sent to the payroll vendor (audit files kept 90 days).',
      gotcha:'Entry Date != Effective Date! Same-day edits collapse unless Expanded Effective Changes is on; Pay Group transfers before a retro payment need an ad-hoc PECI on the prior pay group; PECI excludes Contingent Workers (use WECI).',
      rep:'Always test PECI field-override Calculated Fields in a standalone Custom Report first to catch slow fields.'},
    {d:'pay',l:'Payment Elections (Bank Accounts & Direct Deposit)',
      path:'Pay worklet -> Payment Elections (or Related Actions -> Personal Data -> Maintain My Payment Elections)',
      see:'Direct deposit bank accounts (masked), payment method, and split rules ($500 Savings + Balance to Checking).',
      gotcha:'One split election MUST be set to Balance! Loading Payment Elections via Inbound EIB is FULL-REPLACE—omitting an account can wipe it! Locked behind strict Payroll PII domains.',
      rep:'Worker -> Payment Elections is 1:M; auto-included in PECI\'s Payment Elections section.'},
    {d:'pay',l:'Finance Accounting Journals & Supplier/Customer Invoices (EIB)',
      path:'Find Journals, Find Supplier Invoices, Find Customer Invoices (grab IDs via Related Actions -> Integration IDs -> View)',
      see:'Journal Header (Company, Accounting Date, Draft/Posted Status, Reference ID) + Debit/Credit Journal Lines; Invoice Status & Lines.',
      gotcha:'EIB with Submit = false leaves journals in Draft! Blank Account Set causes Invalid Ledger Account ID. You CANNOT delete/rescind an EIB Supplier Invoice, and updates replace all lines!',
      rep:'Accounting Journal is 1:M to Journal Lines (Accounting Date is on Header!). Prefer Core Connector: Accounting Journal Inbound (outputs errors-only file).'},

    /* Domain 3: Absence, Time, Benefits & Talent */
    {d:'abs',l:'Time Off Plans, Accruals, Balances & Requests',
      path:'Worker -> Time Off -> Time Off Balance / Time Off; Admin: Worker Time Off Balance Details / All Worker Time Off',
      see:'Available balance as of today, Accruals, Time Off Taken, and individual requests (Approved vs Submitted/Pending vs Canceled).',
      gotcha:'Balances shift based on As Of Date and Approved vs Pending requests! Always filter Status = Approved so unapproved requests are never sent to payroll.',
      rep:'Worker -> Time Off Plan Balances / Time Off Entries is 1:M -> use ESI or SRI filtered by Plan + Approved status.'},
    {d:'abs',l:'Leave of Absence (LOA — Paid/Unpaid & Return Dates)',
      path:'Worker -> Time Off -> Leave of Absence; Admin: Workers on Leave / Leave Results for Worker',
      see:'On Leave indicator, Leave Type (Paid vs Unpaid), First Day of Leave, Estimated Last Day, Actual Last Day, and First Day Back.',
      gotcha:'A worker on Leave of Absence is STILL ACTIVE—not Terminated! And she stays On Leave forever until someone runs "Return Worker from Leave" (passing Estimated Return Date does not auto-return her!).',
      rep:'Check boolean On Leave alongside Active Status on Worker. Use ESI on Leave of Absence Events (open/latest) + LRV for dates.'},
    {d:'abs',l:'Work Schedules, Holiday Calendars & Time Blocks',
      path:'Worker -> Actions -> Time and Leave -> My Schedule; Time: Enter My Time / Enter Time for Worker',
      see:'Work shifts overlaid with Holiday Calendar, plus daily Time Blocks (In/Out or Hours, Time Entry Code, Worktags, Submitted/Approved).',
      gotcha:'Import Reported Time Blocks EIB saying "Completed" only means accepted—check Process Monitor for background calculation failures! EIB edits overwrite the entire block (wiping omitted worktags)!',
      rep:'Report outbound payroll from Calculated Time Blocks (post-overtime rules), NOT raw Reported Time Blocks.'},
    {d:'abs',l:'Dependents & Benefit Elections (Active vs Waived vs Ended)',
      path:'Worker -> Benefits -> Benefit Elections & Dependents; Admin: Benefit Census / Benefit Changes',
      see:'Medical/Dental/401k plans, Coverage tier, Election Status (Elected/Active vs Waived vs Ended), and family Dependents.',
      gotcha:'Waived and Ended elections are STILL rows in Workday! And a dependent on the Dependents tab is NOT automatically enrolled in Medical—check dependents linked to the active Benefit Election.',
      rep:'Use EMI / ESI on Benefit Elections filtered to Election Status = Elected/Active. Prefer Cloud Connect for Benefits (CCB) for carriers.'},
    {d:'abs',l:'Performance Reviews, Goals & Talent Pools',
      path:'Worker -> Performance -> Reviews / Goals; Search: Talent Pools report',
      see:'Review cycles (Complete vs In Progress), Overall Rating, individual Goals, and Static vs Dynamic Talent Pools.',
      gotcha:'Pulling Overall Rating without filtering by Review Template AND Status = Completed returns old or blank In-Progress reviews! Only Static Talent Pools can link to Succession Plans.',
      rep:'On Worker, build ESI on Employee Reviews (Template + Completed, sort Period End Desc, 1st) + LRV (Overall Rating).'},
    {d:'abs',l:'Job Profiles, Job Families & Job Family Groups',
      path:'Worker -> Job -> Job Details -> click Job Profile -> click Job Family -> Job Family Group',
      see:'Position -> Job Profile (Job Code, Management Level) -> Job Families -> parent Job Family Group.',
      gotcha:'One Job Profile can belong to MULTIPLE Job Families (1:M)! Editing a Job Profile globally changes defaults for everyone sharing it (editing a Position only affects Priya).',
      rep:'Worker -> Primary Position -> Job Profile is 1:1 (LRV); Job Profile -> Job Families is 1:M (ESI for a single column).'},

    /* Domain 4: Security, Reporting, Integrations & Ops */
    {d:'sec',l:'Security Groups (User/Role/ISSG) & Domain/BP Policies',
      path:'Worker -> Related Actions -> Security Profile -> View Security Groups; Policies: View Domain Security Policy / View Business Process Security Policy',
      see:'User-Based vs Role-Based groups on Priya, ISUs on an ISSG, and View/Modify (UI) vs Get/Put (Integration) permissions.',
      gotcha:'Giving an ISSG UI View/Modify does NOTHING for an integration—integrations use Get/Put! Constrained ISSGs only see specific orgs; Unconstrained ISSGs see all workers.',
      rep:'Run Security Groups for User and Domain Security Policies for Functional Area to audit access.'},
    {d:'sec',l:'"Why Is This Field Blank or Missing?" (Security & Authorized Usage)',
      path:'Run "View Security for Securable Item" -> type exact field/report/task -> check Domains -> run "Activate Pending Security Policy Changes"',
      see:'Every Domain or BP Security Policy protecting that field/report, plus field Related Actions -> Authorized Usage (Default Areas).',
      gotcha:'Editing a security policy only saves a DRAFT until you run "Activate Pending Security Policy Changes" and tick Confirm!',
      rep:'Also check View Pending Security Policy Changes and Report Fields and Values before assuming Priya\'s record is empty.'},
    {d:'sec',l:'Custom Reports, Data Sources, BO Details & RaaS URLs',
      path:'View Custom Report, Data Sources, Business Object Details, and Related Actions -> Web Services -> View URLs',
      see:'PBO, RBOs (1:1 vs 1:M), Filters, Prompts, Indexed status, and live RaaS JSON/XML/CSV URLs.',
      gotcha:'RaaS URLs enforce the calling ISU\'s exact security—and RaaS REST times out after 1 hour (SOAP 6 hours, API Gateway 5 min)! Prefer Indexed Data Sources.',
      rep:'Always test Web Services -> View URLs using the integration\'s ISU (not your own admin login).'},
    {d:'sec',l:'Integration Systems (Maps, Field Overrides, DT/XSLT)',
      path:'Search intsys: <name> -> Related Actions -> Integration System -> Configure Services / Attributes / Maps / Field Overrides + BP -> View Definition',
      see:'Static blueprint of enabled services, filename patterns, value mappings (Female -> F), custom CF overrides, and chained DT/XSLT steps.',
      gotcha:'Never confuse the static blueprint (View Integration System) with a live run (Integration Event). Unmapped values in Integration Maps can output silent blanks without crashing!',
      rep:'Verify ISSG security on every Field Override Calculated Field and inspect chained DT steps.'},
    {d:'sec',l:'Integration Events, Process Monitor, Sub-Processes & Messages',
      path:'Integration Events or Process Monitor -> open Event -> Overview, Messages, Output Files, Process Info / Sub-Processes',
      see:'Status, Launch Parameters, Severity messages (Context/Condition/Requirement/Response), Deliverable files, and child DT/Delivery sub-processes.',
      gotcha:'A parent event can look fine while a child Sub-Process failed! On Inbound EIB, Completed with Errors ALREADY loaded valid rows—never reload the whole file!',
      rep:'Always inspect Messages AND child Sub-Processes before relaunching; check Output Files size (>0 bytes).'},
    {d:'sec',l:'Tenants, Customer Central, OX, SFTP & Control-M Monitoring',
      path:'OX: Instance -> Migrate with Object Transporter (Customer Central). SFTP: intsys: -> Related Actions -> Integration -> Test Transport (List Files). Control-M: Monitoring -> View Output (Sysout)',
      see:'OX package diff & migration reports; live SFTP directory listing right inside Workday; Control-M Sysout, Log & OSCOMPSTAT.',
      gotcha:'Never import .dat files into Production (use OX via Customer Central + activate security!). Run Test Transport (List Files) in Workday before blaming Control-M or the vendor!',
      rep:'Check Object Transporter Supported Objects (OX) before packaging; prevent 0-byte files with Use Temp File or Control-M File Watcher stability wait.'}
  ];
  el.innerHTML=
    '<p class="muted">When complexity hits, ALWAYS inspect 1 real test person (Priya E1001) on the right Workday screen BEFORE building a report or integration. Covers all 4 domains (26 scenarios).</p>'+
    '<div class="card" style="display:grid;gap:10px">'+
      '<div><b>1. Pick a Workday Domain</b><div class="row" style="margin-top:6px"><select id="sfDom">'+
        '<option value="all">All Domains (26 scenarios)</option>'+
        '<option value="hcm">Domain 1: Core HCM, Staffing &amp; Organizations (7)</option>'+
        '<option value="pay">Domain 2: Compensation, Payroll, Retro &amp; Finance (7)</option>'+
        '<option value="abs">Domain 3: Absence, Leave, Time, Benefits &amp; Talent (6)</option>'+
        '<option value="sec">Domain 4: Security, Reports, Integrations, OX, SFTP &amp; Control-M (6)</option>'+
      '</select></div></div>'+
      '<div><b>2. What information do you need to find?</b><div class="row" style="margin-top:6px"><select id="sfPick" style="width:100%"></select></div></div>'+
    '</div>'+
    '<div id="sfOut" class="card"></div>';
  var dom=$('#sfDom',el),pick=$('#sfPick',el),out=$('#sfOut',el),curList=[];
  function fillPick(){
    curList=dom.value==='all'?SCR:SCR.filter(function(s){return s.d===dom.value});
    pick.innerHTML=curList.map(function(s,i){return '<option value="'+i+'">'+esc(s.l)+'</option>'}).join('');
    paint();
  }
  function paint(){
    var s=curList[+pick.value||0];if(!s)return;
    out.innerHTML=
      '<p class="note">Exact Workday Screen / Click Path</p><h3 style="margin-top:4px;color:var(--accent)">'+esc(s.path)+'</h3>'+
      '<p style="margin-top:8px"><b>What you will see (Priya E1001):</b> '+esc(s.see)+'</p>'+
      '<div class="dont" style="margin-top:8px"><b>#1 Functional Gotcha:</b> '+esc(s.gotcha)+'</div>'+
      '<p style="margin-top:8px"><b>Report / Calculated Field / Integration Mapping:</b> '+esc(s.rep)+'</p>'+
      '<div class="row" style="margin-top:10px"><a class="b lv3" href="#a-functional-nav">Watch Functional Navigation</a><a class="b lv1" href="#l-report-hunter">Open Report Field Hunter</a><a class="b k-c" href="#l-error-decoder">Open Error Decoder</a></div>';
  }
  dom.onchange=fillPick;
  pick.onchange=paint;
  fillPick();
};

/* ---------- shell ---------- */
window.Labs={render:function(root){
  root.innerHTML='<div><h2>Labs</h2><p class="muted">Small tools with dummy data. They run in your browser. Nothing is uploaded. Never paste real employee data.</p></div><div class="list" id="labList"></div>';
  $('#labList',root).innerHTML=B.labs.map(function(l){
    return '<details class="lab" id="'+l.id+'"><summary><span class="at">'+esc(l.title)+'</span><span class="as">'+esc(l.desc)+'</span></summary><div class="labb"></div></details>';
  }).join('');
  Array.prototype.forEach.call(root.querySelectorAll('details.lab'),function(d){
    d.addEventListener('toggle',function(){
      if(d.open&&!d.dataset.m){d.dataset.m=1;BUILD[d.id](d.querySelector('.labb'))}
    });
  });
}};
})();
