// The task documents these values. Exact report relationships depend on the tenant.
(function(B){
  const reference='HCM Admin Guide, October 2026, pp. 735–737, Terminate Employee, and pp. 754–755, data sources for terminated workers. Reporting and Analytics, June 2024, pp. 13–14 and 112, Business Objects and Advanced Report Columns.';
  const fields=[
    ['date','Termination Date','31 Dec 2026','Use the effective departure date. Compare it with the event date and keep the date the process finished separate.'],
    ['reason','Primary Reason','Resignation','Use the reason on this departure. Do not substitute an earlier resignation request or a reason from another job.'],
    ['last-day','Last Day of Work','28 Dec 2026','Compare the last day worked with the termination date. They may differ.'],
    ['pay-through','Pay Through Date','15 Jan 2027','Check whether severance extends pay beyond termination. This is not necessarily a payday.'],
    ['notice','Notification Date','1 Dec 2026','Confirm when notice was given. Availability depends on country settings.'],
    ['notice-start','Notice Period Start Date','2 Dec 2026','Compare with Notification Date and check the work country settings.'],
    ['notice-length','Notice Period','30 days','Verify units and whose notice period applies. Do not calculate it from the last day worked.'],
    ['recommended','Recommended Termination Date','1 Jan 2027','A proposed date can differ from the date actually selected. Verify the final effective date.'],
    ['resignation','Resignation Date','1 Dec 2026','Check whether an employee resignation initiated this process. An employer-initiated termination can be blank.'],
    ['agreement','Agreement Signature Date','15 Dec 2026','Confirm the optional field is enabled and the agreement was signed.'],
    ['secondary','Secondary Reasons','Relocation','Check whether several reasons are recorded. Keep the primary reason separate.',true],
    ['local','Local Termination Reasons','Local category A','Verify the country configuration and whether more than one reason is available.',true],
    ['close','Close Position','No','Check the position decision separately from the worker departure. A position can remain open.'],
    ['status','Event status','Successfully Completed','Check the process status, not the current employment status. Exclude rescinded transactions.'],
    ['employee','Employee ID','E1001','Verify the worker affected by the transaction. The person who submitted it may be different.']
  ];
  const warning='These are labels to look for. The guide describes the termination task. It does not guarantee a Staffing Event link or a particular status label in your environment.';
  for(const worker of [false,true]){
    const from=worker?'Worker':'Staffing Event';
    const id=worker?'r-worker-termination':'r-termination';
    const path=worker?['Worker','Staffing events · list','Latest valid termination']:['Staffing Event','Termination details'];
    const steps=worker?[
      'Decide whether you want the latest departure in a period or the latest through a cutoff. A rehired worker may be active today and still have a valid earlier termination.',
      'In Create Custom Report, choose Advanced. Check a source such as All Active and Terminated Workers. Confirm Worker is the primary object, the kind of record each row starts from.',
      'Try a delivered field first. For history, open Business Object Details for Worker. Find an accessible list of staffing events and inspect its related object. If there is no list, use the event report instead.',
      'On the event object create a True/False Condition for an eligible termination using the filters below. Test it on a hire, an ended extra job and a real departure in your test environment.',
      'On Worker create Extract Single Instance. Choose the confirmed event list, apply your condition, sort by termination effective date descending and take the first match. Resolve same-day ties with the report owner first.',
      'Use Lookup Related Value on Worker with the selected event as the lookup. Return one available field at a time. If the reason is one link deeper, verify that link and build the lookup there first. Add the results in Columns.'
    ]:[
      'In Data Sources, inspect Terminations and available staffing event sources. Check the description, included workers and primary business object. Use this route only if one row represents a relevant event. Confirm the object name before continuing.',
      'Open Business Object Details for the starting object. Look for the event type, status and effective date. Check Related Business Objects for the affected worker and termination details. Record which links return lists.',
      'In a test environment, open Create Custom Report, choose Advanced and select your verified source. In Columns add an event identifier and the fields below. Use the Business Object column to select an eligible related link, then pick its field.',
      'For a missing field, compare Report Fields and Values for an authorized test event with a known result. Check field usage and the running account’s access. If no link exists, try another verified event source.',
      'Apply the conditions below. Run for E1001 first and compare each row with Worker History. Only add extra reasons after checking whether they multiply the event rows.'
    ];
    B.reportExamples.push({
      id,from,other:worker?'r-termination':'r-worker-termination',fieldId:worker?'f-worker-termination-date':'f-termination-date',
      title:worker?'Latest termination for each worker':'Termination data from a Staffing Event',
      aliases:'termination terminated employee worker workers staffing event resignation leaver exit separation last day of work primary reason termination date',
      row:worker?'One row per worker with their latest qualifying departure.':'One row per completed departure. A rehired worker can appear more than once.',
      path,steps,warning,source:reference+(worker?' Calculated Fields v28, pp. 98–105, Lookup Related Value and Extract Single Instance.':''),
      columns:[['Employee ID','Affected worker','E1001'],['Name','Affected worker','Priya'],['Event status','Selected event','Successfully Completed'],...fields.slice(0,4).map(a=>[a[1],'Termination details',a[2]])],
      filters:['Event type is the employee termination process. Exclude End Additional Job and resignation requests that did not lead to termination.','Include completed, valid events only. Exclude pending, canceled and rescinded events. Use the corrected record once.','Use the termination effective date for the agreed window, for example 1 Jan through 31 Dec 2026 inclusive. Decide whether future dates belong.'],
      tests:['Priya left in 2023, returned in 2024 and left again in 2026. Across both departures expect '+(worker?'one result dated 31 Dec 2026.':'two events. Restricting to 2026 should leave one.'),'Check the sample dates separately. Last day worked is 28 Dec, employment ends on 31 Dec and pay continues through 15 Jan.',worker?'With no match, agree whether to keep a blank worker row or exclude it. A missing date must not select a hire.':'A rescinded departure and a closed additional job should add no rows.']
    });
    for(const [slug,label,example,check,multi] of fields){
      if(worker&&slug==='employee')continue;
      B.fieldPaths.push({id:'f-'+(worker?'worker-':'')+'termination-'+slug,from,
        title:(worker?'Latest worker termination · ':'Termination event · ')+label,
        path:[...path,label],many:worker||!!multi,listIndex:worker?1:path.length,conditional:true,
        aliases:'termination employee exit departure staffing event leaver '+label,example,check,source:reference,
        reportId:id});
    }
  }
})(BOOK);
