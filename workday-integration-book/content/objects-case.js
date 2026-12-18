// Case-centred object relationships and walkthroughs.
// Loaded after BOOK.fieldPaths and BOOK.reports. Every Case link below is a candidate:
// the public sources teach how links work, but none confirms a Case field name.
// Shared Worker, Staffing Event, Job History and Payroll Result edges live in objects-staffing.js and objects-pay.js.
(function(B){
  const reporting='Reporting and Analytics, June 2024, ';
  const calc='Calculated Fields v28, ';
  const hcm='HCM Admin Guide, October 2026, ';
  const objects=reporting+'pp. 13–14, Business Objects, Data Sources, and Fields.';
  const noCase=' These sources explain links in general. They do not confirm a Case field or relationship name.';
  const lrv=calc+'p. 98, Lookup Related Value.';
  const esi=calc+'pp. 98–105, Lookup Related Value and Extract Single Instance.';
  const emi=calc+'pp. 112–114, Activity 5.2, Extract Multi-Instance.';
  const jobs=hcm+'pp. 930–932, Multiple Positions, and p. 997, Job History.';
  const managerEmail=calc+'pp. 98, 163, Lookup Related Value and manager email example.';
  const provisioning='Integrations Admin Guide, January 2026, pp. 1056–1057, Set Up Account Provisioning Integration Fields, report field mappings.';
  const searchColumns=reporting+'pp. 198–199, Export Workers Using a Search Report, Columns.';
  const termination=hcm+'pp. 735–737, Terminate Employee, and pp. 754–755, data sources for terminated workers.';
  const jobHistory=reporting+'pp. 36–37, Set Up Sort Options for Custom Reports, Job History example.';
  const benefits=reporting+'pp. 297–299, Create a Report Design with Multiple Data Sets and Employee Benefit Enrollment Letter, Columns.';
  const timeOff=hcm+'pp. 2588–2590, Identify Primary Position for Time Off Approval.';

  B.objectEdges=(B.objectEdges||[]).concat([
    {from:'Case',via:'Subject worker (candidate)',to:'Worker',kind:'one',conditional:true,
      check:'Open test case C-401 in Business Object Details. Find a single link to the worker the case is about (the subject). It must return Priya (E1001), even when someone else opened the case.',
      source:objects+noCase},
    {from:'Case',via:'Opened by or initiator (candidate)',to:'Worker',kind:'one',conditional:true,
      check:'Use this link only to show who raised the case. On a case Daniel (E0420) opened about Priya, it must return Daniel. Never follow it to read Priya’s jobs or contacts.',
      source:objects+noCase},
    {from:'Case',via:'Assigned to or case owner (candidate)',to:'Worker',kind:'unknown',conditional:true,
      check:'The person working the case may be one person, a team or empty. Confirm what the field returns before using it. Do not confuse it with the subject worker.',
      source:objects+noCase},
    {from:'Case',via:'Business process event (candidate)',to:'Business Process Event',kind:'unknown',conditional:true,
      check:'Ask whether your cases run through a business process at all. If a link exists, check whether it returns one event or a list of events, and which one holds the current status.',
      source:objects+noCase},
    {from:'Business Process Event',via:'Approval steps or awaiting persons (candidate)',to:'Worker',kind:'many',conditional:true,
      check:'An approval can involve several people over several steps. List every step for one test event before choosing a single approver. Check who is allowed to see approval details.',
      source:objects+' Approval step labels are unverified in the public sources.'},
    {from:'Worker',via:'Dependents',to:'Dependent',kind:'many',conditional:false,
      check:'With one spouse and two children on a fictional record, expect three dependents. Keep the worker ID beside each one.',
      source:emi},
    {from:'Worker',via:'Benefit Elections',to:'Benefit Election',kind:'many',conditional:false,
      check:'One election per coverage choice. If Priya has medical and dental, expect at least two. Show Benefit Type beside every value.',
      source:benefits},
    {from:'Benefit Election',via:'Dependents (covered on this plan)',to:'Dependent',kind:'many',conditional:true,
      check:'A worker may list three dependents but cover only two on one plan. Start from the election, not the worker, when the question is who is covered.',
      source:benefits+' Confirm the link name in Business Object Details.'},
    {from:'Time Off Event',via:'Worker',to:'Worker',kind:'one',conditional:false,
      check:'This is the person taking time off. A manager can enter the request for someone else, so compare it with the person who submitted it.',
      source:timeOff},
    {from:'Time Off Event',via:'Time Off Entry',to:'Time Off Entry',kind:'many',conditional:true,
      check:'One request can hold several entries, for example one per day. Check each entry’s position before assuming the primary job.',
      source:timeOff}
  ]);

  const subjectStep='From Case, find the link to the worker the case is about (the subject). Do not use opened by, initiator or assignee.';
  const subjectCheck='Test case C-401 was opened by Daniel (E0420) about Priya (E1001). Every walkthrough must return Priya’s data, not Daniel’s.';

  B.objectCases=(B.objectCases||[]).concat([
    {id:'o-case-worker-id',title:'Employee ID of the worker a case is about',from:'Case',conditional:true,
      aliases:'case subject employee id case worker number who is this case about case employee identifier',
      goal:'Show the employee ID of the person each case concerns.',
      path:['Case','Subject worker (candidate)','Employee ID'],
      steps:[
        'Start a report whose primary business object is Case. That means each row starts from one case.',
        subjectStep,
        'Check that the link returns one worker. If it returns a list, stop and ask the report owner which person counts.',
        'Pick Employee ID from that worker. If the column list does not offer it, build Lookup Related Value (LRV) on Case: Lookup Field is the subject worker link, Return Value is Employee ID.',
        'Add Opened By as a separate column while testing, so you can see the two people side by side.'
      ],
      check:subjectCheck+' The ID column must show E1001. A case Priya raised about herself shows E1001 in both columns.',
      source:lrv+' '+objects+noCase,link:'#f-employee-id'},

    {id:'o-case-jobs',title:'Additional jobs for the worker on a case',from:'Case',conditional:true,
      aliases:'case additional jobs case extra jobs case secondary positions case subject other jobs concurrent jobs on a case help ticket jobs',
      goal:'Additional jobs',
      path:['Case','Subject worker (candidate)','Additional Jobs','Job Title'],
      steps:[
        'Decide what one row means. Option A: one row per case with every extra job joined in one cell. Option B: one row per case per extra job. Use B when someone must act on each job.',
        'Agree which date matters. Current means extra jobs active on the report date. As of the case means extra jobs held when the case was created or closed. The Worker jobs list normally reads as of the report date, not the case date; if you need jobs as of the case date, check whether your tenant offers a date-based lookup (not verified in the public sources here).',
        subjectStep,
        'Additional Jobs is a list. Priya may have zero, one or several. Never take the first item just to fill one column. Check Business Object Details and Report Fields and Values on Priya’s record to confirm the chosen list holds only extra jobs and not her primary job; if your tenant’s list includes all jobs, add a condition to exclude the primary job.',
        'Build inside-out, starting at the far end. First, on the job record, create a True/False condition for “active on the report date”: started on or before that date and not ended (plus a non-primary check if the list includes all jobs).',
        'Second, on Worker, create Extract Multi-Instance (EMI) over the verified additional jobs list with that condition as the subset to keep only the matching active extra jobs.',
        'Third, on Case, create Lookup Related Value (LRV): Lookup Field is the subject worker link, Return Value is the Worker EMI. If LRV will not accept a list, report from Worker instead and add the case details there.',
        'For Option A, show the job titles from the EMI in one cell. For Option B, check whether your data source can return one row per job before promising it.',
        'Practical filters: case status (for example Open or In Progress), case created within an agreed date range, and Case ID equals C-401 while testing only. Do not filter to active workers by default — that silently hides cases about terminated workers; add an active-worker filter only if the case owner asks for current employees only. Remove the test filter before handing over.'
      ],
      check:subjectCheck+' Priya has a primary job and two active extra jobs (Weekend Trainer and Mentor Coordinator). Option A shows both in one cell; Option B gives two rows. Confirm her primary job does not appear in the extra-jobs output, and that an extra job ended last month disappears. Test a case about a terminated worker if such cases are in scope. A worker with no extra jobs shows a blank in A and no row in B, so agree which is acceptable. Compare with View All Jobs if you are allowed to see it.',
      source:jobs+' '+emi+' '+lrv+noCase,link:'#r-case-additional-jobs'},

    {id:'o-case-manager-email',title:'Manager’s work email for the worker on a case',from:'Case',conditional:true,
      aliases:'case manager email case supervisor email notify manager of case boss contact on ticket line manager address',
      goal:'Show the work email of the manager of the person each case concerns.',
      path:['Case','Subject worker (candidate)','Worker’s Manager','Work email'],
      steps:[
        subjectStep,
        'Look on Worker for a ready-made manager email field first. If one exists, a single LRV from Case can return it.',
        'If not, build inside-out. On Worker, create LRV with Lookup Field Worker’s Manager and Return Value the manager’s primary work email. Then on Case, create LRV with the subject worker link that returns the Worker field you just built.',
        'If Priya has two jobs with different managers, agree which job’s manager the case needs before building anything.'
      ],
      check:subjectCheck+' The result must be the address of Priya’s manager, not Priya’s own address and not Daniel’s manager. Test a worker with no manager: a blank is correct, not an error.',
      source:managerEmail+noCase,link:'#r-manager-email'},

    {id:'o-case-position',title:'Position held by the worker on a case',from:'Case',conditional:true,
      aliases:'case position case position id case job seat case primary position case worker post',
      goal:'Show the position ID and primary job of the person each case concerns.',
      path:['Case','Subject worker (candidate)','Position ID'],
      steps:[
        subjectStep,
        'Pick Position or Position ID from Worker. These normally describe the primary job only.',
        'If the case is about a second job, the primary position is the wrong answer. Ask the case owner which job the case concerns, and use the additional jobs walkthrough instead.',
        'Keep Employee ID in its own column so the two codes can be checked separately.'
      ],
      check:subjectCheck+' Expect P-201 for Priya’s primary job. If the case is about her weekend trainer role, P-201 is the wrong answer.',
      source:provisioning+' '+searchColumns+' '+jobs+noCase,link:'#f-people-worker-position-id'},

    {id:'o-case-termination',title:'Latest termination of the worker on a case',from:'Case',conditional:true,
      aliases:'case termination case leaver case exit date case departed worker terminated employee case reason last day of work',
      goal:'Show the latest valid termination date and reason for the person each case concerns.',
      path:['Case','Subject worker (candidate)','Staffing events list','Latest valid termination','Termination Date'],
      steps:[
        subjectStep,
        'Staffing events are a list. On the event, create a True/False condition: event is a termination, status is Successfully Completed, not rescinded or canceled. End Additional Job does not count.',
        'On Worker, create Extract Single Instance (ESI) over that list with the condition, sorted by termination date newest first. This picks one event.',
        'On Worker, create LRV from the ESI to return Termination Date, then another for Primary Reason.',
        'On Case, create LRV with the subject worker link to return each Worker field.',
        'Check the case’s data source includes terminated workers. Some sources show active workers only.'
      ],
      check:subjectCheck+' Priya left in 2023, returned in 2024 and left again on 31 Dec 2026. Expect 31 Dec 2026 with reason Resignation. Last day of work (28 Dec) and pay through date (15 Jan 2027) are different fields.',
      source:termination+' '+esi+noCase,link:'#r-worker-termination'},

    {id:'o-case-contacts',title:'Work contact details for the worker on a case',from:'Case',conditional:true,
      aliases:'case contact case worker email case phone number reach employee on a case work phone work email contact details',
      goal:'Show the primary work email and work phone of the person each case concerns.',
      path:['Case','Subject worker (candidate)','Email - Primary Work'],
      steps:[
        subjectStep,
        'Pick Email - Primary Work and Phone - Primary Work from Worker. Through LRV if the case columns do not offer them.',
        'Home address, personal email and emergency contacts are not covered by the public sources here. Treat them as unverified and ask the data owner before adding them; they are often more restricted.',
        'Check who can see the report. Contact details are personal data.'
      ],
      check:subjectCheck+' Expect priya@example.invalid and a dummy work number. If Priya has no primary work address, leave it blank until the owner agrees on a fallback.',
      source:provisioning+noCase,link:'#f-people-work-email'},

    {id:'o-case-opener-vs-subject',title:'Opener, subject and assignee on one case',from:'Case',conditional:true,
      aliases:'case opened by vs about case initiator case assignee who raised case who is case for wrong person on case report',
      goal:'Tell apart the person who opened the case, the person it is about and the person working on it.',
      path:['Case','Opened by or initiator (candidate)'],
      steps:[
        'In Business Object Details for Case, list every link that returns a person.',
        'For each link, write one line: what it means and whether it returns one person, a team or a list.',
        'Build a test report with three columns: opened by, subject worker, assigned to.',
        'Run it for a case someone else opened about Priya and for one she opened herself.'
      ],
      check:'On C-401 expect opened by Daniel (E0420), subject Priya (E1001) and an assignee who may be blank or a team. If two columns always match, you may have picked the same link twice.',
      source:objects+noCase,link:'#r-case-additional-jobs'},

    {id:'o-case-bp-approval',title:'Business process status and approvals on a case',from:'Case',conditional:true,
      aliases:'case business process case approval case event status awaiting approval approver case workflow step',
      goal:'Show where a case is in its approval process and who it is waiting for.',
      path:['Case','Business process event (candidate)','Approval steps or awaiting persons (candidate)'],
      steps:[
        'First ask whether cases in your setup run through a business process (a set of steps such as submit, review and approve). Not every case does.',
        'If Case has an event link, check whether it returns one event or several. Pick the current one with an agreed rule.',
        'Approval steps are a list. List all steps for one test case before choosing one approver.',
        'If no event link exists, stop. Report case status from Case itself instead.'
      ],
      check:'For a test case awaiting approval, expect one open step and the person named in the inbox. A completed case should show no open step. Every link here is unverified until you see it in your tenant.',
      source:objects+' Business process and approval links on Case are unverified in the public sources.',link:'#g-foundations'},

    {id:'o-case-job-history',title:'Recent job changes for the worker on a case',from:'Case',conditional:true,
      aliases:'case job history case promotion case transfer recent change case worker history what changed',
      goal:'Show the most recent job change for the person each case concerns.',
      path:['Case','Subject worker (candidate)','Job History','Process'],
      steps:[
        subjectStep,
        'Job History is a list of changes. Show Process and Effective Date for every row first.',
        'To keep one change, on Worker create ESI over Job History sorted by Effective Date newest first, then LRV to read Process. Then LRV from Case.',
        'Compare Effective Date (when it took effect) with Entry Date (when someone typed it in).'
      ],
      check:subjectCheck+' If Priya was promoted on 1 June 2026, entered on 20 May, expect Promotion with 1 June. A same-day team move must not be counted as a second promotion.',
      source:jobHistory+' '+esi+noCase,link:'#f-people-change-process'},

    {id:'o-case-dependents',title:'Dependents of the worker on a case',from:'Case',conditional:true,
      aliases:'case dependents case family case children spouse on a case case worker kids',
      goal:'List the dependents of the person each case concerns, for example on a family leave case.',
      path:['Case','Subject worker (candidate)','Dependents','Relationship'],
      steps:[
        subjectStep,
        'Dependents are a list. On Worker, create EMI over Dependents. Add a condition on Relationship if only children are needed.',
        'On Case, create LRV with the subject worker link to return that EMI.',
        'Check the exact relationship values in your tenant, such as Child, Stepchild or Foster Child.'
      ],
      check:subjectCheck+' With a fictional spouse and two children, expect three with no filter and two with Child. Use made-up names only.',
      source:emi+' '+lrv+noCase,link:'#r-child-names'},

    {id:'o-case-benefits',title:'Benefit elections and covered dependents for the worker on a case',from:'Case',conditional:true,
      aliases:'case benefits case insurance case coverage benefit provider covered dependents case enrollment',
      goal:'Show the benefit plans and covered family members for the person each case concerns.',
      path:['Case','Subject worker (candidate)','Benefit Elections','Benefit Provider'],
      steps:[
        subjectStep,
        'Benefit Elections are a list, one per coverage choice. Show Benefit Type beside every provider.',
        'For “who is covered”, start at each election and follow its Dependents, not the worker’s full dependent list.',
        'On Worker, use EMI to keep the elections you need, then LRV from Case.'
      ],
      check:subjectCheck+' If Priya has medical and dental, expect two elections. If she lists three dependents but covers two on medical, the medical election shows two.',
      source:benefits+' '+emi+noCase,link:'#f-benefit-provider'},

    {id:'o-case-active',title:'Is the worker on a case still active?',from:'Case',conditional:true,
      aliases:'case active status case worker employed case terminated worker still working',
      goal:'Show whether the person each case concerns is active on the report date.',
      path:['Case','Subject worker (candidate)','Active Status'],
      steps:[
        subjectStep,
        'Read Active Status from Worker, through LRV if needed.',
        'Use this as a filter when the case team only works with current employees.'
      ],
      check:subjectCheck+' Expect Active for Priya today. A worker on leave can still be active. A terminated test worker should show not active.',
      source:provisioning+noCase,link:'#f-people-active'},

    {id:'o-staffing-event-worker',title:'Worker affected by a termination event',from:'Staffing Event',conditional:true,
      aliases:'staffing event worker termination employee id affected worker who left event subject',
      goal:'Show the employee ID of the worker each termination event affects.',
      path:['Staffing Event','Affected worker','Employee ID'],
      steps:[
        'Start from a data source where one row is one staffing event.',
        'Follow the affected worker link, not the person who submitted the event.',
        'Filter to completed terminations. A rehired worker can appear once per departure.'
      ],
      check:'An HR partner entered Priya’s termination. Expect E1001. Priya left twice, so expect two rows across all years.',
      source:termination,link:'#r-termination'},

    {id:'o-time-off-position',title:'Position on a time off request',from:'Time Off Event',conditional:true,
      aliases:'time off position absence request job leave approval primary position second job',
      goal:'Show which of the worker’s jobs each time off entry belongs to.',
      path:['Time Off Event','Time Off Entry','Position'],
      steps:[
        'Start from the time off request. Its Worker link is the person taking time off, which can differ from who entered it.',
        'Entries are a list. Check the position on each entry.',
        'Do not assume the primary position. Approval may route by the entry’s position.'
      ],
      check:'Priya requests two days off on her second job, P-204. Both entries should show P-204, not her primary P-201.',
      source:timeOff,link:'#f-ops-absence-job'}
  ]);
})(BOOK);
