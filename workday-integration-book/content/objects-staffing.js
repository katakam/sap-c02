// Staffing, worker history, position, job, supervisory organization and recruiting
// relationships. Loaded after BOOK.fieldPaths and BOOK.reports.
// Edge: {from, via, to, kind:'one'|'many'|'unknown', conditional, check, source}.
// "via" is a candidate field or relationship label. conditional:true means the link
// is a route to investigate in Business Object Details, not a confirmed field.
// Worker History is a screen (a view on the worker profile), not a guaranteed
// report object. Case, payroll and payment relationships live in other files.
(function(B){
  const reporting='Reporting and Analytics, June 2024, ';
  const objects=reporting+'pp. 13–14, Business Objects, Data Sources, and Fields.';
  const advanced=reporting+'p. 112, Set Up Columns for Advanced Reports.';
  const history=reporting+'pp. 36–37, Set Up Sort Options for Custom Reports, Job History example.';
  const calc='Calculated Fields v28, ';
  const tf=calc+'p. 59, True/False Condition.';
  const lrv=calc+'p. 98, Lookup Related Value.';
  const esi=calc+'pp. 100–105, Extract Single Instance and Activity 5.1.';
  const emi=calc+'pp. 109–110, Extract Multi-Instance and Operation Types.';
  const hcm='HCM Admin Guide, October 2026, ';
  const jobs=hcm+'pp. 930–932, Multiple Positions, and p. 997, Job History.';
  const term=hcm+'pp. 735–737, Terminate Employee, and pp. 754–755, data sources for terminated workers.';
  const overlap=hcm+'p. 964, Job Overlap Routing Exclusion Rules.';
  const integrations='Integrations Admin Guide, January 2026, ';
  const isf='Integration System Fundamentals v30, pp. 26, 38–39, Activities 2.1–2.2, All Positions report.';
  const vacant=reporting+'pp. 301–302, Positions Vacant example, Companies data source and Columns.';
  const conn=(page,section)=>integrations+'p. '+page+', '+section+'. Connector output label only. Confirm the report field and its number of values in Business Object Details.';
  const noLink=' The source does not confirm this link as a report field. Verify it locally.';
  const ALL='Position and Job - All Staffing Models';

  B.objectEdges=(B.objectEdges||[]).concat([
    {from:'Staffing Event',via:'Affected worker',to:'Worker',kind:'one',conditional:true,
      check:'Open Business Object Details for your event object and look in Related Business Objects for the affected worker, not the submitter. Run it for an event about Priya (E1001) that HR or a manager submitted; it must return E1001. On a termination event, the effective date also helps check whether a final payment is expected.',
      source:term+' '+objects+noLink},
    {from:'Staffing Event',via:'Initiator or submitted by',to:'Worker',kind:'unknown',conditional:true,
      check:'Keep this separate from the affected worker. If a manager (E2002) entered Priya’s change, this link should return the manager or an account, never Priya. Do not use it for job details.',
      source:term+noLink},
    {from:'Staffing Event',via:'Job or position changed by the event',to:'Job',kind:'unknown',conditional:true,
      check:'Look for a link from the event to the job it created, changed or ended. For an Add Additional Job event, expect the new extra job only. For a Terminate event, check whether it returns one job or every job that ended.',
      source:jobs+noLink},
    {from:'Staffing Event',via:'Position',to:'Position',kind:'unknown',conditional:true,
      check:'Compare the position on a test hire with Priya’s position ID P-201. A worker with two jobs may have two positions, so confirm which one the event touched.',
      source:jobs+noLink},
    {from:'Staffing Event',via:'Termination details',to:'Staffing Event',kind:'one',conditional:true,
      check:'Termination values such as Primary Reason, Termination Date, Last Day of Work, Pay Through Date and Close Position may sit on the event or one link deeper. Check a completed departure and a rescinded one.',
      source:term},
    {from:'Worker',via:'Additional Jobs',to:'Job',kind:'many',conditional:true,
      check:'Confirm the list in Business Object Details for Worker. Priya has a primary job and two current extra jobs, so expect two items. Check whether the primary job, ended jobs or future jobs appear.',
      source:jobs+' Verify the list field locally.'},
    {from:'Worker',via:'Job History',to:'Job History',kind:'many',conditional:true,
      check:'Job History is documented as a list on Worker with Effective Date, Entry Date, Process and Job Title. Put Process and Effective Date beside each row before sorting or picking one. The related business object behind each row is not named in the source, so confirm its object name in Business Object Details before building calculations on it.',
      source:history},
    {from:'Worker',via:'Staffing events list',to:'Staffing Event',kind:'many',conditional:true,
      check:'Search Related Business Objects on Worker for an accessible list of staffing or business process events. A worker can have hires, job changes and several terminations (Priya left in 2023 and again in 2026), so filter to completed events of the intended type before picking one. If no list appears, use an event-based data source instead.',
      source:term+' '+esi+' '+objects+noLink},
    {from:'Worker',via:'Worker History (profile view)',to:'Worker History',kind:'many',conditional:true,
      check:'Worker History is a screen on the worker profile (Job, then Worker History). Use it to read events for E1001 — such as job changes or a pay rise and its effective date explaining retro pay — then find the matching report list. Do not assume a report object with this name.',
      source:jobs+' The screen route is taught in #a-functional-nav and is not a report field.'},
    {from:'Worker History',via:'Each history row (an event)',to:'Staffing Event',kind:'one',conditional:true,
      check:'Click one row, such as End Additional Job, and compare its effective date, entry date and status with the report row you built.',
      source:history+' '+jobs},
    {from:'Worker',via:'Position',to:'Position',kind:'one',conditional:true,
      check:'The Position column on Worker is documented. Compare it with Priya’s primary job (P-201). Check whether a link to the position record is available, and how additional positions appear.',
      source:reporting+'pp. 198–199, Export Workers Using a Search Report, Columns.'},
    {from:'Worker',via:'Supervisory Organization',to:'Supervisory Organization',kind:'one',conditional:false,
      check:'This is the team Priya’s manager oversees. Compare the result with her team on the report date. If she has two jobs in different teams, check which job this column follows.',
      source:reporting+'pp. 297–298, Create a Report Design with Multiple Data Sets, Columns.'},
    {from:'Worker',via:'Worker’s Manager',to:'Worker',kind:'one',conditional:true,
      check:'Check the manager for Priya’s intended job. With two jobs and two managers, agree which job the report describes before trusting a single value.',
      source:lrv+' '+hcm+'p. 932, Multiple Positions, Security.'},
    {from:ALL,via:'Worker',to:'Worker',kind:'unknown',conditional:true,
      check:'Check an occupied seat, a vacant seat and a handover. A vacancy has no worker. During a handover the link might return two people.',
      source:isf},
    {from:ALL,via:'Supervisory Organization',to:'Supervisory Organization',kind:'one',conditional:false,
      check:'Use the team as a filter. Test two positions in different teams and confirm each appears under the expected team.',
      source:isf},
    {from:ALL,via:'Job Profile',to:'Job Profile',kind:'one',conditional:false,
      check:'Follow Job Profile, then read its fields. Two positions can share one profile but must have different position IDs.',
      source:integrations+'p. 1639, Global Payroll Connect, Job Classifications solution.'},
    {from:'Job Profile',via:'Job Classifications',to:'Job Classification',kind:'many',conditional:false,
      check:'If the test profile has two classification codes, expect two values. Ask whether the receiver needs both or one category.',
      source:integrations+'p. 1639, Global Payroll Connect, Job Classifications solution.'},
    {from:'Position',via:'Job Profile',to:'Job Profile',kind:'one',conditional:true,
      check:'The documented example starts from Position and Job - All Staffing Models. Confirm the Position object you are using also exposes Job Profile.',
      source:integrations+'p. 1639. Verify the Position link locally.'},
    {from:'Position',via:'Filled By Worker',to:'Worker',kind:'unknown',conditional:true,
      check:'Compare a vacancy, Priya’s seat P-201 and a handover with overlapping workers. Confirm whether the field returns one person or a list.',
      source:conn(1134,'Core Connector: Positions, Position Data')},
    {from:'Position',via:'Job Family',to:'Job Family',kind:'unknown',conditional:true,
      check:'Check whether the value is a family of similar jobs or a specific profile. Confirm how a position with two families would appear.',
      source:conn(1134,'Core Connector: Positions, Position Data')},
    {from:'Job',via:'Position',to:'Position',kind:'one',conditional:true,
      check:'For each of Priya’s jobs, compare the position ID. Her primary job is P-201. Her extra jobs should show different positions.',
      source:jobs+noLink},
    {from:'Job',via:'Supervisory Organization',to:'Supervisory Organization',kind:'one',conditional:true,
      check:'Priya’s extra job can sit in a different team from her primary job. Read the team from the job record, not from Worker, when describing an extra job.',
      source:jobs+noLink},
    {from:'Supervisory Organization',via:'Superior Organization',to:'Supervisory Organization',kind:'one',conditional:true,
      check:'Trace one team upward on the organization chart. At the top, a missing parent can be correct.',
      source:conn(1129,'Core Connector: Organization, Organization Data')},
    {from:'Supervisory Organization',via:'Manager',to:'Worker',kind:'unknown',conditional:true,
      check:'Compare the team manager with Priya’s own manager. A team can have no manager, or more than one manager assignment.',
      source:conn(1129,'Core Connector: Organization, Organization Data')},
    {from:'Job Requisition',via:'Positions Allocated',to:'Position',kind:'many',conditional:true,
      check:'The documented label may be a count rather than a list of positions. Inspect it on JR-101 before treating it as a link.',
      source:conn(1104,'Core Connector: Job Requisitions, Job Requisition Data')},
    {from:'Job Requisition',via:'Primary Location',to:'Location',kind:'one',conditional:true,
      check:'Test a request with two sites. The main site should appear here. Other sites should appear in Additional Location.',
      source:conn(1104,'Core Connector: Job Requisitions, Job Requisition Data')},
    {from:'Job Requisition',via:'Additional Location',to:'Location',kind:'many',conditional:true,
      check:'Expect one value per extra site and check that the primary site is not repeated.',
      source:conn(1104,'Core Connector: Job Requisitions, Job Requisition Data')},
    {from:'Candidate',via:'Job applications',to:'Job Application',kind:'many',conditional:true,
      check:'One person can apply for two jobs. Check whether Candidate exposes a list of applications before joining recruiting data to a worker.',
      source:hcm+'pp. 332–333, Duplicate Management Framework Report Fields for Recruiting.'+noLink},
    {from:'Candidate',via:'Duplicates for Candidate',to:'Candidate',kind:'many',conditional:false,
      check:'Treat each result as a possible match for the recruiting team to review. A similar name alone does not prove a duplicate.',
      source:hcm+'pp. 332–333, Duplicate Management Framework Report Fields for Recruiting.'}
  ]);

  B.objectCases=(B.objectCases||[]).concat([
    {id:'o-staffing-jobs',title:'Additional jobs for the worker on a staffing event',from:'Staffing Event',
      aliases:'workers additional jobs staffing event extra job second job other jobs multiple jobs concurrent jobs event worker additional job secondary position job change hire transfer',
      goal:'Additional jobs',
      path:['Staffing Event','Worker','Additional Jobs','Job'],conditional:true,
      steps:[
        'Agree what one row means. Here it is one staffing event, such as a job change. Priya (E1001) has a primary job, Data Analyst, plus two extra jobs. If she had three events this year she appears on three rows. Never count workers from this report.',
        'Agree which date matters. Current means the extra jobs she holds on the report date. As of the event means the jobs she held on the event’s effective date. These can differ, so ask the owner before building.',
        'BO check. In Data Sources, search for staffing event sources. Open the one you plan to use and note its primary business object (BO), the record type each row starts from. Confirm it holds events, not workers.',
        'RBO check, first hop. Run Business Object Details for that BO. On Fields, note the event type, status and effective date. On Related Business Objects (RBO), find the worker the event is about. Write down whether it returns one instance or many. Ignore initiator or submitter links.',
        'RBO check, second hop. Run Business Object Details for Worker. Find a jobs list such as Additional Jobs and note its related object and that it is multi-instance. If you find no such list, stop and switch to a Worker report.',
        'On Priya’s worker record use Related Actions, Reporting, Report Fields and Values. Confirm the list shows her two extra jobs and not her primary job.',
        'TF on the job object. Create a True/False Condition, for example CF Job Active On Report Date, using the job’s start and end dates. Field names vary, so pick the real ones. Test an ended job and a future job.',
        'EMI on Worker. Create Extract Multi-Instance with Subset. Source is the Additional Jobs list. Condition is CF Job Active On Report Date. Name it CF Active Additional Jobs. This keeps every current extra job and drops ended ones.',
        'Optional ESI on Worker if one job is wanted, for example the newest extra job. Use Extract Single Instance on the same list with the same condition, sort by job start date newest first and take the first. Agree a tie rule first.',
        'LRV on the event. Create Lookup Related Value on the event object. Lookup is the affected worker link. Return is CF Active Additional Jobs or the ESI result. If LRV will not return a list, add the worker link in Columns and pick the EMI field there instead.',
        'Build the report. Search Create Custom Report, choose Advanced and your verified event source. In Columns add event ID, Effective Date, event type and status. Use the Business Object column to pick the affected worker and add Employee ID and Name. Then add the jobs field from the LRV or the worker link.',
        'Filters. Keep completed events only. Exclude rescinded and canceled events. Limit the effective date to the agreed window. While testing, add Employee ID equals E1001.',
        'As of the event. The jobs list is normally read as of the report date, not the event date. If you need history, test whether your tenant offers a date-based lookup function. That function is not verified in the public sources here.',
        'Test 0, 1 and 2. A worker with no extra job shows a blank, not a dropped row. One extra job shows one value. Priya with two extra jobs shows both values. A job that ended last month must not appear. The primary job must never appear.'
      ],
      check:'Run for Priya’s three test events. Expect three rows, each with the same two current extra jobs. Then filter for one event type and confirm the row count drops without changing the job list.',
      source:objects+' '+advanced+' '+tf+' '+emi+' '+esi+' '+lrv+' '+jobs+' The event-to-worker link is not confirmed by these sources.',
      link:'#r-additional-jobs'},

    {id:'o-worker-jobs',title:'Additional jobs for each worker',from:'Worker',
      aliases:'worker additional jobs second job other jobs multiple jobs concurrent positions extra assignments list workers with more than one job',
      goal:'Additional jobs',
      path:['Worker','Additional Jobs','Job'],conditional:true,
      steps:[
        'Agree what one row means. Option A is one row per worker with extra jobs joined in one cell. Option B is one row per worker per extra job. Start with A.',
        'BO check. Choose a data source whose primary business object is Worker and that includes the workers you need, for example active and terminated if past jobs matter.',
        'RBO check. In Business Object Details for Worker, find the Additional Jobs list. Note that it is multi-instance and note its related object.',
        'Compare with Priya’s profile. Open Job, then Job Details. Her primary job is Data Analyst. Her extra jobs are Training Coordinator and Mentor Coordinator.',
        'TF on the job object for active on the report date, using the real start and end date fields.',
        'EMI on Worker with Subset, source Additional Jobs, condition the TF. Name it CF Active Additional Jobs.',
        'Create Custom Report, Advanced, Worker source. In Columns add Employee ID, Name, Job Title for the primary job, then CF Active Additional Jobs.',
        'Test 0, 1 and 2. Expect blank, one value and two values. Check that a worker with two extra jobs still appears once in Option A.'
      ],
      check:'Priya returns one row with two extra jobs. Her primary job title appears only in the primary column.',
      source:objects+' '+advanced+' '+tf+' '+emi+' '+jobs,
      link:'#r-additional-jobs'},

    {id:'o-history-jobs',title:'Additional jobs added or ended, from Worker History',from:'Worker History',
      aliases:'worker history add additional job end additional job job history past jobs ended jobs historical extra jobs timeline',
      goal:'Additional jobs',
      path:['Worker History','Staffing Event','Job'],conditional:true,
      steps:[
        'Remember that Worker History is a screen on the worker profile, not a report object. Use it to see the truth for one person, then find the matching report list.',
        'Open Priya (E1001), then Job, then Worker History. Note each Add Additional Job and End Additional Job row with its effective date and entry date.',
        'Click one event. Check the status. Ignore rescinded events. Record the reason for an ended job.',
        'In a report, the closest documented list is Job History on Worker, with Effective Date, Entry Date, Process and Job Title. Inspect its related object in Business Object Details.',
        'To list ended extra jobs, build a TF on the history item: Process is End Additional Job and status is completed. Then use EMI on Worker with Subset to keep only those.',
        'For the latest ended extra job, use ESI on Worker with the same condition, sort by Effective Date newest first, take the first. Then LRV reads its date and reason.',
        'Compare each report row with the Worker History screen for the same person and the same dates.'
      ],
      check:'Priya added Training Coordinator in March and ended it in September. Expect one ended job dated September. Her status stays Active.',
      source:history+' '+jobs+' '+emi+' '+esi+' '+lrv+' The Worker History screen route is not a report field.',
      link:'#r-people-change-process'},

    {id:'o-staffing-termination',title:'Termination details from each staffing event',from:'Staffing Event',
      aliases:'termination event leaver exit separation termination reason termination date last day of work staffing event',
      goal:'Termination details',
      path:['Staffing Event','Termination details'],conditional:true,
      steps:[
        'One row is one completed departure. A rehired person can appear twice.',
        'In Data Sources inspect Terminations and other staffing event sources. Confirm the primary business object.',
        'In Business Object Details find event type, status and effective date, then the affected worker and termination details.',
        'Build an Advanced report with event ID, Employee ID, Name, Termination Date, Primary Reason, Last Day of Work and Pay Through Date.',
        'Filter to the termination process, completed events only, inside the agreed date window. Exclude End Additional Job events.'
      ],
      check:'Priya left in 2023, returned in 2024 and left again in 2026. Across both years expect two rows. Limiting to 2026 leaves one.',
      source:term+' '+objects+' '+advanced,
      link:'#r-termination'},

    {id:'o-worker-termination',title:'Latest termination for each worker',from:'Worker',
      aliases:'latest termination per worker most recent leaver rehire previous termination worker exit date',
      goal:'Latest termination',
      path:['Worker','Staffing events list','Staffing Event','Termination details'],conditional:true,
      steps:[
        'One row is one worker. Choose a source that includes terminated workers.',
        'Find an accessible list of events on Worker in Business Object Details. If none exists, use the event report instead.',
        'TF on the event: termination process, completed, not rescinded.',
        'ESI on Worker: the event list, the TF, sort by termination effective date newest first, first occurrence.',
        'LRV on Worker: lookup the ESI result, return Termination Date. Add a second LRV for Primary Reason.'
      ],
      check:'Priya returns one row dated 31 Dec 2026, even though she has an earlier departure in 2023.',
      source:term+' '+esi+' '+lrv,
      link:'#r-worker-termination'},

    {id:'o-ended-vs-terminated',title:'Ended additional job versus full termination',from:'Staffing Event',
      aliases:'end additional job terminate difference ended job still active worker status terminated jobs feed',
      goal:'Separate ended jobs from departures',
      path:['Staffing Event','Worker'],conditional:true,
      steps:[
        'Ask the owner which case they mean. A, only an extra job ended and the worker stays. B, the worker left. C, both.',
        'Filter by event type, not by worker status. An ended extra job leaves Priya Active.',
        'Check the business process definition for Terminate in your tenant to see whether it ends extra jobs as a subprocess. That would create extra event rows.',
        'Add event type as a column so each row explains itself.',
        'Test: Priya ends Training Coordinator (A), then a test worker E1003 leaves completely (B). Expect one row for each case.'
      ],
      check:'Filtering Worker Status equals Terminated must not be used to find ended extra jobs. Priya’s ended job appears even though she is Active.',
      source:jobs+' '+term,
      link:'#r-termination'},

    {id:'o-latest-promotion',title:'Latest promotion date from job history',from:'Worker',
      aliases:'last promotion date job change history previous title promotion effective date',
      goal:'Latest promotion',
      path:['Worker','Job History','Effective Date'],conditional:true,
      steps:[
        'Add Job History Process and Effective Date on a Worker report for Priya to see every change.',
        'In Business Object Details for Worker, confirm the related business object behind Job History — the guide documents the list columns, not the target object name.',
        'TF on that history item object: Process is the promotion process used in your tenant.',
        'ESI on Worker: Job History, the TF, sort by Effective Date newest first, first occurrence.',
        'LRV on Worker: return Effective Date and Job Title from the ESI result.',
        'Compare Entry Date with Effective Date. A June promotion may be entered in May.'
      ],
      check:'Priya was promoted from Analyst to Senior Analyst on 1 June 2026 and transferred later. Expect 1 June, not the transfer date. Confirm the Job History related object and promotion process label in your tenant.',
      source:history+' '+esi+' '+lrv+' The related business object behind Job History is not named in these sources; confirm it in Business Object Details.',
      link:'#r-people-change-effective'},

    {id:'o-asof-team',title:'Team and job as of a past date versus today',from:'Worker',
      aliases:'as of date effective date historical team past supervisory organization job on date point in time',
      goal:'Job and team on a chosen date',
      path:['Worker','Supervisory Organization'],conditional:false,
      steps:[
        'Agree the date. The report effective date controls which version of a dated value you see.',
        'Build an Advanced Worker report with Employee ID, Job Title and Supervisory Organization.',
        'Run it as of today, then as of a date before Priya moved from Sales to Support.',
        'If the request needs both dates in one row, ask whether two runs are acceptable before adding calculations.'
      ],
      check:'As of today Priya shows Support. As of last year she shows Sales. If both runs show Support, check the effective date prompt.',
      source:reporting+'pp. 297–298, Columns. '+objects,
      link:'#g-foundations-2'},

    {id:'o-position-holder',title:'Who holds a position, and vacancies',from:ALL,
      aliases:'position holder incumbent vacancy vacant position filled by worker seat occupied open positions',
      goal:'Position holder or vacancy',
      path:[ALL,'Worker'],conditional:true,
      steps:[
        'One row is one position. Use the All Positions style source.',
        'Add Position ID, Position Text, Supervisory Organization and Available for Hire.',
        'Use the Business Object column to add the worker’s Location and Worker Type.',
        'Test a vacancy, Priya’s P-201 and a handover. A vacancy shows a blank worker. A handover may show two workers.'
      ],
      check:'P-201 shows Priya. A vacant seat keeps its ID with no worker. Position counts and people counts can differ.',
      source:isf+' '+vacant,
      link:'#r-people-post-id'},

    {id:'o-position-profile',title:'Job profile and classifications for a position',from:ALL,
      aliases:'position job profile job classification job family job code',
      goal:'Job profile details',
      path:[ALL,'Job Profile','Job Classifications'],conditional:false,
      steps:[
        'Start from Position and Job - All Staffing Models.',
        'Follow Job Profile, then read Job Classifications.',
        'If the profile has two codes, decide whether you need both or one category. Use EMI with a TF on category for a subset.'
      ],
      check:'P-201 uses profile JP-101 Data Analyst. If JP-101 has two classifications, expect two values for one position.',
      source:integrations+'p. 1639, Global Payroll Connect, Job Classifications solution. '+emi,
      link:'#r-job-classifications'},

    {id:'o-extra-job-team',title:'Team and manager for each extra job',from:'Worker',
      aliases:'additional job supervisory organization extra job manager second job team other job manager',
      goal:'Team for each additional job',
      path:['Worker','Additional Jobs','Job','Supervisory Organization'],conditional:true,
      steps:[
        'Worker Supervisory Organization normally describes one job. An extra job may sit in another team.',
        'Use Option B, one row per extra job, or EMI to keep active extra jobs first.',
        'Through the Additional Jobs list, look for the team on each job record in Business Object Details.',
        'Compare with the Job Details screen for Priya.'
      ],
      check:'Priya’s primary job is in People Operations. Her Training Coordinator job is in Learning. Expect Learning beside that job.',
      source:jobs+' '+hcm+'p. 932, Multiple Positions, Security. The job-to-team link is not confirmed.',
      link:'#r-additional-jobs'},

    {id:'o-org-manager',title:'Team manager versus the worker’s manager',from:'Supervisory Organization',
      aliases:'organization manager team manager superior organization worker manager hierarchy',
      goal:'Manager of a team',
      path:['Supervisory Organization','Manager','Worker'],conditional:true,
      steps:[
        'Decide whether the request is about the team manager or a specific worker’s manager.',
        'For the team, inspect Manager and Superior Organization on the organization record.',
        'For a worker, use Worker’s Manager and confirm which job it follows.'
      ],
      check:'People Operations is managed by E2002, so Priya’s manager should also be E2002. If Priya managed a team herself, check in your tenant which manager the worker field returns. Do not assume it.',
      source:conn(1129,'Core Connector: Organization, Organization Data')+' '+lrv,
      link:'#r-people-org-manager'},

    {id:'o-requisition-positions',title:'Positions and sites on a job requisition',from:'Job Requisition',
      aliases:'job requisition positions allocated recruiting request to hire openings location vacancy',
      goal:'Positions and locations for a hiring request',
      path:['Job Requisition','Positions Allocated','Position'],conditional:true,
      steps:[
        'A requisition is a request to hire. One request can cover several openings.',
        'Check whether Positions Allocated is a count or a list in your tenant.',
        'Add Primary Location and Additional Location. Expect a list for the extra sites.',
        'Compare positions allocated with positions available before and after one seat fills.'
      ],
      check:'JR-101 has three openings and two still available.',
      source:conn(1104,'Core Connector: Job Requisitions, Job Requisition Data'),
      link:'#r-people-req-allocated'},

    {id:'o-candidate-duplicates',title:'Possible duplicate candidates and applications',from:'Candidate',
      aliases:'candidate duplicate applicant job application prospect duplicate recruiting',
      goal:'Possible duplicate candidates',
      path:['Candidate','Duplicates for Candidate'],conditional:false,
      steps:[
        'Add Duplicates Found for Candidate as a quick flag.',
        'Add Duplicates for Candidate to list possible matches. It is a list.',
        'Keep application identifiers separate. One person can legitimately apply for two jobs.'
      ],
      check:'A fictional candidate with two possible matches shows two values. A recruiter reviews them.',
      source:hcm+'pp. 332–333, Duplicate Management Framework Report Fields for Recruiting.',
      link:'#r-people-candidate-duplicates'},

    {id:'o-handover-routing',title:'Position overlap during a handover',from:'Position - Position Management',
      aliases:'job overlap handover routing exclusion two workers one position approval routing',
      goal:'Routing during job overlap',
      path:['Position - Position Management','Is Excluded from Routing'],conditional:false,
      steps:[
        'During a handover, two workers can share one position for a short time.',
        'Add Is Excluded from Routing and compare both workers’ jobs.',
        'Ask the owner who should receive the next approval task.'
      ],
      check:'P-201 has Priya and her successor for one week. Only one should receive approvals.',
      source:overlap,
      link:'#r-people-routing'}
  ]);
})(BOOK);
