/* Workday Functional Navigation ("Which Screen Do I Go To?"), Additional Jobs vs End Additional Job vs Terminate, and the 4-Step Functional Investigation Method. */
(function(){
var E=BOOK.E,P=BOOK.PB,Q=BOOK.Q,A=BOOK.A,R=BOOK.R;

/* ---------- Functional Navigation Terms (hr / rp) ---------- */
E("hr","Worker Profile Navigation Map (Which Tab Holds What)",
  "The left-hand tabs on any Worker Profile in Workday that organize everything about a person: Overview, Job, Personal, Contact, Compensation, Pay, Benefits, Time Off, and Security.",
  "Search Priya (E1001) -> click Job -> Job Details (current role & Additional Jobs) -> click Job -> Worker History (every past hire, transfer, ended job, or termination).",
  "Whenever a requirement feels complex, ALWAYS open ONE real test worker in Sandbox and find the exact tab first—seeing the real data on screen beats guessing in reports every single time!",
  1,"w","functional navigation worker profile tabs job compensation pay benefits security","Worker Profile tabs, which screen").D([
  "Job -> Job Details: Primary Job, Additional Jobs / Other Jobs, Manager, Location, FTE, Hire Date.",
  "Job -> Worker History: Full timeline of every Hire, Change Job, Add/End Additional Job, and Termination event.",
  "Job -> Organizations: Supervisory Org, Cost Center, Company, Location (click any Org to see its Hierarchy!).",
  "Compensation / Pay / Benefits / Time Off / Security: Salary plans, Payroll Results, Dependents, Leave of Absence, and Security Groups."
]);

E("hr","Worker History & Event Process History",
  "The complete chronological diary of every Business Process event that ever happened to a worker—showing Effective Date, Entry Date, Reason, Status, and who approved it.",
  "Open Priya (E1001) -> Job -> Worker History -> click 'End Additional Job' -> check Overview (Effective Date & Reason) and Process History (Entry Date & Status: Completed vs Rescinded).",
  "Current screens (like Job Details) only show TODAY's snapshot. Whenever a question asks 'when did this change?', 'why did it end?', or 'was it terminated/rescinded?', ALWAYS go to Worker History!",
  1,"w","worker history business process event effective date entry date rescind terminated additional job","View Worker History, Process History").D([
  "Always check Event Status: a Rescinded event was undone and should not be counted as an active change.",
  "You can also reach it from anywhere via Related Actions (...) -> Worker History -> View Worker History."
]);

E("hr","Additional Jobs vs. End Additional Job vs. Terminate",
  "Three distinct functional events when a worker holds multiple jobs: Add Additional Job adds a second hat; End Additional Job removes ONLY that extra job (worker stays Active); Terminate ends the entire worker (and triggers End Additional Job as a subprocess).",
  "Priya (E1001) has Primary Job = Data Analyst and Additional Job = Training Coordinator. 'End Additional Job' removes Training Coordinator while keeping her Active as Data Analyst. 'Terminate' ends both.",
  "Before building any report on 'terminated additional jobs', ask HR which case they mean: (A) only the extra job ended (End Additional Job), (B) the whole worker left (Terminate), or (C) Primary and Additional swapped (Switch Primary Job)!",
  1,"w","additional jobs end additional job terminate switch primary job staffing multiple jobs","End Additional Job, Switch Primary Job").D([
  "Where to inspect: Worker Profile -> Job -> Job Details (current Primary + Other/Additional Jobs) AND Job -> Worker History (past End Additional Job or Terminate events).",
  "In Core Connector: Worker, remember to check 'Include Multiple Positions' if downstream systems need Priya's Additional Jobs!",
  "In Custom Reports on Worker, Additional Jobs is a 1:M list—use EMI (active list) or ESI + LRV (latest ended job's date/reason)."
]);

E("hr","The 2 Magic Related Actions (View IDs & Report Fields and Values)",
  "Two built-in X-ray buttons hidden behind the Related Actions (...) menu on almost any Workday object: (1) Integration IDs -> View IDs (shows Reference ID & WID), and (2) Reporting -> Report Fields and Values (shows exact report field names & live values).",
  "Click (...) next to Priya's Cost Center -> Integration IDs -> View IDs to copy 'CC-400' for an EIB. Click (...) next to Priya -> Reporting -> Report Fields and Values -> Ctrl+F 'CC-400' to find the exact report field name!",
  "These two clicks bridge the gap between what HR sees on screen and what you need to build a Report, Calculated Field, or EIB—memorize these two clicks and you will look like a Workday pro!",
  1,"w","related actions view ids reference id wid report fields and values shortcut","View IDs, Related Actions").D([
  "Works on Workers, Positions, Organizations, Locations, Cost Centers, Plans, and Business Process Events.",
  "For bulk ID lookups across many objects at once, run the 'Integration IDs' or 'View Reference IDs' report."
]);

E("hr","Supervisory Organization & Org Hierarchy Screen",
  "The Workday screen for any team/department (opened by clicking a worker's Supervisory Org link), showing its Members, Roles (Manager, HR Partner), Organizations, and full Hierarchy up to the top Division/Company.",
  "Open Priya (E1001) -> Job -> Organizations -> click 'Finance Operations' -> open the Hierarchy tab to see Level 1 Company -> Level 2 Division -> Level 3 Department.",
  "Whenever a report asks for 'Division' or 'Level 2 Org', open the Supervisory Org -> Hierarchy tab first to see how many levels deep your company's org tree actually is!",
  2,"w","supervisory organization hierarchy division department cost center members roles","Org Hierarchy").D([
  "Remember: different branches of a company can have uneven org tree depth—verify in Hierarchy before configuring Lookup Hierarchy!"
]);

E("hr","View Business Process Definition (Seeing How Workday Flows)",
  "The read-only Workday task that displays every step, approval, condition rule, and automatic subprocess inside any Workday Business Process (like Hire, Change Job, Add Additional Job, End Additional Job, or Terminate).",
  "Search 'View Business Process Definition' -> pick 'Terminate' -> see that 'End Additional Job' runs automatically as a required subprocess step before Completion!",
  "When you wonder 'why did Workday trigger X automatically?' or 'who has to approve this before it shows up in my integration?', open View Business Process Definition!",
  2,"w","business process definition bp steps subprocess approval condition rule","View Business Process Definition");

E("hr","Pre-Hire vs. Employee vs. Contingent Worker (CW)",
  "Three distinct person stages/types in Workday: Pre-Hire (before Day 1, no Employee ID), Employee (hired onto company payroll/benefits via Hire Employee), and Contingent Worker (contractor onboarded via Contract Contingent Worker).",
  "Before Day 1, Priya is a Pre-Hire (View Pre-Hire). Once hired, she becomes Employee E1001. If converted from a contractor, check whether 'Reuse Employee ID' in Edit Tenant Setup - HCM keeps her old CW ID or issues a new one!",
  "Always filter 'All Active and Terminated Workers' by Worker Type if a vendor only wants Employees (not Contingent Workers)—and remember PECI excludes Contingent Workers (use WECI instead).",
  1,"w","pre-hire employee contingent worker cw worker type hire","Pre-Hire, Contingent Worker, CW");

E("hr","Position Management vs. Job Management (Staffing Models)",
  "The two ways a Supervisory Organization tracks seats in Workday: Position Management gives every seat its own numbered Position ID (like P-1042) even when vacant; Job Management creates jobs on the fly with no seat numbers.",
  "Check org: Finance Team -> Staffing tab. If it uses Position Management, your Inbound Hire Employee EIB MUST include an existing open Position Reference ID!",
  "Never guess why an Inbound Hire EIB fails on Position ID—check the Supervisory Org's Staffing Model first! You also cannot switch Staffing Models once staffing events exist.",
  2,"w","position management job management staffing model supervisory org eib","Position Management, Job Management");

E("hr","Rescind vs. Correct (Undoing vs. Editing Completed Events)",
  "Two actions on a Successfully Completed event in Worker History: Rescind completely undoes the event (and every subprocess inside it!) as if it never happened; Correct edits the event in place.",
  "Rescinding Priya's (E1001) Termination also automatically rescinds its One-Time Payment subprocess. Correcting her Transfer updates the location in place while keeping Status = Successfully Completed.",
  "Always check Event Status in Worker History (and filter out Rescinded rows in reports!). For In-Progress events, use Cancel instead of Rescind.",
  1,"w","rescind correct cancel worker history business process event delta","Rescind, Correct");

E("hr","Leave of Absence (On Leave = Still Active!)",
  "A worker status where an employee is temporarily away on Paid or Unpaid Leave (Worker Profile -> Time Off -> Leave of Absence), with First Day of Leave, Estimated Last Day, and Actual Return Date.",
  "Priya (E1001) goes on Paid Leave starting April 1. Her Active Status is STILL Yes (not Terminated!), with On Leave = True—and she stays On Leave until someone runs 'Return Worker from Leave'.",
  "A huge beginner trap: filtering Active Status = Yes STILL includes everyone on Leave of Absence! Always check the On Leave boolean flag separately for payroll and IT feeds.",
  1,"w","leave of absence loa on leave active status return from leave absence","Leave of Absence, LOA, On Leave");

E("py","Payment Elections (Balance Rule & Full-Replace EIB Danger)",
  "A worker's direct deposit / bank account instructions (Pay worklet -> Payment Elections) defining how net pay splits across bank accounts or check.",
  "Priya (E1001) sends $500 fixed to Savings and the remaining 'Balance' to Checking. Without one account set to Balance, Workday blocks submission!",
  "Warning: Loading Payment Elections via Inbound EIB is FULL-REPLACE—omitting an existing bank account can wipe it! Always treat Payment Elections as strict Payroll PII.",
  2,"w","payment elections direct deposit bank balance eib payroll pii","Payment Elections, Direct Deposit");

E("tl","Integration > Test Transport (Verify SFTP Inside Workday)",
  "A built-in Workday diagnostic action (search intsys: <name> -> Related Actions -> Integration -> Test Transport) that lets you run 'List Files' or send a 10KB test file directly to SFTP.",
  "Vendor says 'We never got the file!' -> run Integration -> Test Transport -> List Files in Workday to prove whether the file actually landed in the SFTP folder before opening a ticket.",
  "Saves hours of back-and-forth! Always test SFTP connectivity and list the remote directory right from Workday before blaming Control-M or the vendor.",
  1,"w","test transport list files sftp delivery verify integration system","Test Transport, List Files");

E("sc","Constrained vs. Unconstrained ISSG & Get/Put Permissions",
  "Two crucial rules for Integration System Security Groups (ISSGs): integrations use Get/Put permissions (NOT UI View/Modify!), and a Constrained ISSG only sees specific organizations while an Unconstrained ISSG sees all workers.",
  "You granted View access on Gender to an ISSG, yet Priya's (E1001) Gender column is still blank! Switch it to Integration Permission = Get, then run Activate Pending Security Policy Changes.",
  "Whenever an integration returns blank columns or misses an entire country/org, check: (1) Get/Put vs View/Modify, (2) Constrained vs Unconstrained ISSG, and (3) Activate Pending Security Policy Changes!",
  1,"w","issg constrained unconstrained get put view modify domain security blank column","Constrained ISSG, Get/Put");

/* ---------- Deep Reasoning ---------- */
R("Additional Jobs vs. End Additional Job vs. Terminate",{
  why:"Distinguishing End Additional Job from Terminate prevents huge reporting and payroll bugs—a worker whose Additional Job ended is STILL an Active employee!",
  alt:"Why not just filter Status = Terminated to find ended Additional Jobs? Because 'End Additional Job' leaves the Worker status = Active, so filtering Worker Status = Terminated misses every single ended Additional Job!",
  risk:"Sending an 'End Additional Job' as a full Termination revokes Priya's laptop, email, and paycheck while she is still working her Primary Job!",
  scn:"IT asks for a daily feed of terminated jobs. You inspect Priya (E1001) in Worker History, spot the difference between End Additional Job and Terminate, and handle both cleanly."
});
R("The 2 Magic Related Actions (View IDs & Report Fields and Values)",{
  why:"Turns any visual Workday screen directly into the exact technical field name or Reference ID you need for Reports, Calculated Fields, and EIBs.",
  alt:"Why not guess field names or ask a developer every time you need a Cost Center ID? Two clicks on Related Actions (...) give you the verified answer in 15 seconds.",
  risk:"Guessing Reference IDs or field names causes Inbound EIB 'Invalid ID' errors and blank report columns.",
  scn:"You need Priya's (E1001) Job Profile ID for an Inbound EIB and its report field name for an audit report. View IDs + Report Fields and Values give both in 30 seconds."
});

/* ---------- Playbooks ---------- */
P({area:"How do I...",
  title:"When Complexity Hits: The 4-Step Functional Investigation Method",
  sym:"You get a complex Workday request (e.g., Additional Jobs + Terminations + Org levels + Pay history) and don't know where to start or which screen holds the truth.",
  may:["You jumped straight into Create Custom Report before seeing a real example on screen","You are looking at a current snapshot screen (Job Details) when the answer lives in Worker History","You don't know which Workday Business Process created the data"],
  check:[
    "Step 1 — Pick 1 real test person in Sandbox who actually has that scenario (ask HR or run 'Find Workers'). Never design blind!",
    "Step 2 — Open the right Workday Screen first: Worker Profile -> Job (Job Details / Organizations / Worker History), Compensation, Pay, Benefits, Time Off, or Security. See the exact dates, statuses, and values with your own eyes.",
    "Step 3 — Peek behind the screen with the 2 Magic Related Actions (...): (a) Reporting -> Report Fields and Values -> Ctrl+F the value for the exact field name; (b) Integration IDs -> View IDs for the exact Reference ID / WID.",
    "Step 4 — If it's about a change, end date, or reason: open Job -> Worker History -> click the Business Process Event (e.g., End Additional Job or Terminate) -> check Effective Date, Entry Date, Reason, and Status (Completed vs Rescinded). Then use the Report Field Hunter Lab to plan your 0/1/2-hop Calculated Fields!"
  ],
  evid:["1 Sandbox test worker ID (e.g., dummy Priya E1001)","Exact Workday screen/tab where the value is visible","Exact field name (from Report Fields and Values) or Event type (from Worker History)"],
  who:"Your HR/Functional partner (to confirm the business rule and give 1 test example in Sandbox).",
  dont:"Never start building Calculated Fields or integrations before verifying what the data looks like on 1 real record in Sandbox!",
  tags:"functional navigation which screen worker profile worker history additional jobs terminated view ids report fields and values"
});

P({area:"How do I...",
  title:"How to Trace Additional Jobs & Ended/Terminated Jobs in Workday",
  sym:"You need to find workers with Additional Jobs and check whether an Additional Job was ended or the worker was terminated, along with the end date and reason.",
  may:["Confusing 'End Additional Job' (worker stays Active!) with 'Terminate' (whole worker leaves)","Looking only at Job Details (which hides ended jobs) instead of Worker History","Using LRV directly across the 1:M Additional Jobs / Worker History list"],
  check:[
    "Step 1 — Clarify the functional case with HR: Do they want (A) only ended Additional Jobs (End Additional Job — worker still Active), (B) full Terminations (Terminate), or (C) both?",
    "Step 2 — Open 1 example worker in Sandbox -> Job -> Job Details to see current Primary Job and active Additional Jobs (Other Jobs / All Jobs).",
    "Step 3 — Open Job -> Worker History to see every Add Additional Job, Switch Primary Job, End Additional Job, and Terminate event. Click the event to verify Effective Date, Entry Date, Reason, and Status (ignore Rescinded events!).",
    "Step 4 — Check View Business Process Definition -> Terminate to confirm whether End Additional Job fires automatically as a subprocess in your tenant.",
    "Step 5 — Translate to your Report: If 1 row = 1 Worker (PBO = Worker), Additional Jobs is 1:M—use EMI for active extra jobs, or ESI (filter Ended, sort End Date Desc, 1st) + LRV for the latest ended job's date/reason. If 1 row = 1 Event, consider a Staffing Events Data Source so the event IS your PBO!"
  ],
  evid:["Test worker with active Additional Job + test worker with ended Additional Job","Exact Event type in Worker History (End Additional Job vs Terminate)","Chosen Data Source / PBO (Worker vs Staffing Event)"],
  who:"Your Core HCM Functional Consultant (to confirm Termination subprocess & End Additional Job reasons).",
  dont:"Never assume an ended Additional Job means the worker is Terminated—check Worker Status separately!",
  tags:"additional jobs end additional job terminate switch primary job worker history staffing events emi esi lrv"
});

/* ---------- Visual Animation ---------- */
A({id:"a-functional-nav",title:"When Complexity Hits: Navigate Workday Screens First (Additional Jobs -> Ended)",sum:"Before building any report, watch how to find 1 test person, inspect Job Details + Worker History, use the 2 Magic Related Actions, and map straight to your report.",part:"hr",tags:"functional navigation which screen additional jobs end additional job terminate worker history view ids report fields and values",
nodes:[
  ["ex","1 Pick 1 Example","Priya (E1001) Sandbox","gray",15,16,155,50],
  ["jd","2 Job Details","Primary + Addl Jobs","teal",190,16,155,50],
  ["wh","3 Worker History","End Addl Job / Term","amber",190,104,155,50],
  ["ev","4 Click BP Event","Eff Date + Reason","indigo",15,104,155,50],
  ["ra","5 Magic (...) Menu","View IDs / Field Name","teal",15,192,155,50],
  ["rp","6 Build Report","PBO -> ESI/EMI -> LRV","indigo",190,192,155,50]
],
edges:[
  ["e1","ex","jd",{from:"r",to:"l"}],
  ["e2","jd","wh",{from:"b",to:"t"}],
  ["e3","wh","ev",{from:"l",to:"r"}],
  ["e4","ev","ra",{from:"b",to:"t"}],
  ["e5","ra","rp",{from:"r",to:"l"}]
],
steps:[
  {t:"1. Never build blind — pick 1 real test person",p:"HR asks for 'ended Additional Jobs with end date and reason.' First, open ONE test worker in Sandbox (Priya E1001) who actually had an Additional Job.",k:"Seeing 1 real record beats guessing for 2 hours!",d:"Search bar -> Priya Sharma (E1001)",on:["ex"]},
  {t:"2. Check Job -> Job Details (Today's snapshot)",p:"Open Priya's Worker Profile -> Job -> Job Details. Here you see her current Primary Job (Data Analyst) and any active Additional Jobs (Other Jobs).",k:"Job Details shows what is active TODAY.",on:["ex","jd"],ed:["e1"]},
  {t:"3. Check Job -> Worker History (What ended/changed)",p:"Ended jobs disappear from active Job Details! Click Job -> Worker History to see Priya's full timeline: Hire, Add Additional Job, End Additional Job, or Terminate.",k:"End Additional Job leaves Priya ACTIVE! Terminate ends the whole worker.",d:"Worker History:\n- 2026-06-01: End Additional Job (Completed)\n- 2025-01-15: Add Additional Job (Completed)",on:["jd","wh"],ed:["e2"]},
  {t:"4. Click the Event to see Date, Reason & Status",p:"Click 'End Additional Job' to open the event. Check Overview (Effective Date, Reason, Position) and Process History (Entry Date, Approver, and confirm it was NOT Rescinded!).",k:"Always verify Effective Date vs Entry Date and ignore Rescinded events.",on:["wh","ev"],ed:["e3"]},
  {t:"5. Use the 2 Magic Related Actions (...)",p:"Hover over Priya or the Event -> click (...): choose Reporting -> Report Fields and Values (Ctrl+F the value for the exact field name) OR Integration IDs -> View IDs (for Reference ID / WID).",k:"Bridges the UI screen straight to your Report or EIB!",on:["ev","ra"],ed:["e4"]},
  {t:"6. Now build your Report / Calculated Field cleanly!",p:"Now you know the exact truth: Additional Jobs is a 1:M list on Worker -> use ESI (latest ended) + LRV (End Date & Reason), OR pick a Staffing Events Data Source if 1 row = 1 event!",k:"Try the 'Which Workday Screen Do I Go To?' Lab to look up ANY other topic!",on:["ra","rp"],ed:["e5"]}
]});

/* ---------- Quiz Questions ---------- */
Q({part:"hr",q:"Priya (E1001) holds a Primary Job and an Additional Job. HR runs 'End Additional Job' on her extra job. What is Priya's Worker Status now?",o:["Terminated","Still Active (on her Primary Job)—only the Additional Job ended","Deleted from Workday","On Leave of Absence"],a:1,w:"End Additional Job only removes the extra job while keeping Priya Active on her Primary Job. Full termination uses the Terminate Business Process."});
Q({part:"hr",q:"Where in Workday do you go to see a worker's full timeline of Hires, Additional Jobs, Ended Jobs, Terminations, Effective Dates, and whether an event was Rescinded?",o:["Worker Profile -> Contact tab","Worker Profile -> Job -> Worker History","Control-M Monitoring Domain","Data Sources report"],a:1,w:"Job -> Worker History (or Related Actions -> Worker History -> View Worker History) shows every staffing event, date, reason, and status."});
Q({part:"hr",q:"You are looking at a Cost Center on Priya's profile and need its exact Reference ID for an Inbound EIB. What is the fastest 2-click shortcut?",o:["Guess the spelling","Click Related Actions (...) on the Cost Center -> Integration IDs -> View IDs","Open Excel","Restart your browser"],a:1,w:"Related Actions (...) -> Integration IDs -> View IDs shows the exact Reference ID, Reference ID Type, and WID for any Workday object."});
Q({part:"hr",q:"Where in Workday can you check whether the Terminate Business Process automatically triggers 'End Additional Job' as a subprocess in your company's tenant?",o:["View Business Process Definition (for Terminate)","Report Fields and Values","Process Monitor","Format Date"],a:0,w:"View Business Process Definition shows every step, approval, condition rule, and subprocess configured on a Business Process."});
Q({part:"hr",q:"Whenever a complex Workday reporting requirement lands on your desk, what should you ALWAYS do BEFORE opening Create Custom Report?",o:["Create 10 Calculated Fields immediately","Open 1 real example record in Sandbox on the right Workday screen to see the actual data, dates, and field names first","Email the vendor to cancel","Delete the Data Source"],a:1,w:"Inspecting 1 real test record on screen (plus Report Fields and Values / Worker History) removes guesswork and shows you the exact Business Object structure."});
})();
