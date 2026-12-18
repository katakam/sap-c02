(function(B){
  const examples=new Map(B.reportExamples.map(r=>[r.id,r]));
  B.reports=B.reportExamples.filter(r=>r.other);
  for(const f of B.fieldPaths){
    if(f.reportId)continue;
    const plan=B.makeFieldReport(f);
    f.reportId=plan.id;
    const example=examples.get(plan.id);
    if(example)Object.assign(plan,example,{source:f.source+' Reporting and Analytics, June 2024, pp. 13–14, 112. Calculated Fields v28, pp. 98–114.'});
    B.reports.push(plan);
  }
  const ignore=new Set('how do i get find show the a an my me of from for to on data build create report what which where is are can in want need'.split(' '));
  B.intent=function(q){
    return q.toLowerCase().replace(/e-mail/g,'email').replace(/\bwokers?\b|\bworkers\b/g,'worker')
      .replace(/\b(terminations|terminated|terminate)\b/g,'termination')
      .split(/[^a-z0-9]+/).filter(w=>w&&!ignore.has(w));
  };
  const terms=new Map(B.reports.map(r=>[r,B.intent([r.title,r.aliases,r.from,...r.path,...r.columns.map(c=>c[0])].join(' '))]));
  B.matchReport=(r,q)=>B.intent(q).every(w=>terms.get(r).some(t=>t.startsWith(w)));
})(BOOK);
