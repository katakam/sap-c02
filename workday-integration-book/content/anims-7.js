/* Beginner Workday Integration Animations: Absolute Zero, Calculated Fields Hops, OX & Refresh, Document Transformation, Effective vs Entry Date, Integration Events, Change Detection. */
(function(){
var A=BOOK.A;

A({id:"a-zero-to-workday",title:"Start from absolute zero: Laptop -> Cloud -> Workday -> Integration",sum:"Zero computer or IT background? Watch this 60-second picture of what a browser, server, database, Workday, and an integration actually are.",part:"pc",tags:"absolute zero dummy computer basics laptop browser cloud server database workday integration sandbox production start here",
nodes:[
  ["lp","1 Your Laptop","Browser (Chrome)","gray",15,16,155,50],
  ["wd","2 Workday Cloud","HR filing room","teal",190,16,155,50],
  ["in","3 Integration","Auto courier","indigo",190,102,155,50],
  ["vn","4 Other Apps","Payroll / IT / Bank","amber",15,102,155,50],
  ["sb","5 Sandbox","Practice kitchen","teal",15,190,155,50],
  ["pr","6 Production","Real restaurant","coral",190,190,155,50]
],
edges:[
  ["e1","lp","wd",{from:"r",to:"l"}],
  ["e2","wd","in",{from:"b",to:"t"}],
  ["e3","in","vn",{from:"l",to:"r"}],
  ["e4","pr","sb",{from:"l",to:"r",dash:1}]
],
steps:[
  {t:"1. Your laptop just opens a Browser",p:"You do not install Workday on your laptop. You open a web browser (Chrome or Edge) and visit a secure website—just like checking your bank online.",k:"Browser = Chrome/Edge. Website = the address (URL) you open.",on:["lp"]},
  {t:"2. Workday lives in the Cloud (Database)",p:"Workday runs on giant locked computers called Servers ('the Cloud'). Inside is a Database—think of a huge digital filing room where Priya (E1001) has linked cards for her name, job, team, and pay.",k:"Cloud = Workday's secure computers running 24/7.",d:"Priya (E1001) -> Job: Data Analyst -> Team: Data Team",on:["lp","wd"],ed:["e1"]},
  {t:"3. Why other apps don't know about Priya",p:"Your company uses separate software for Payroll, Benefits, and IT email accounts. Those websites cannot see inside Workday by themselves.",k:"Different companies/departments use different software systems.",on:["wd","vn"]},
  {t:"4. Integration = the automatic courier",p:"Instead of a human re-typing Priya's info into 5 websites every day, an Integration automatically packs Priya's data into a file (like CSV or XML) and delivers it on a schedule to the other system—or loads an Excel sheet INTO Workday.",k:"Outbound = leaves Workday. Inbound = goes into Workday.",d:"Nightly 02:10 -> Workday packs Priya (E1001) -> Payroll server",on:["wd","in","vn"],ed:["e2","e3"]},
  {t:"5. Practice safely in Sandbox first",p:"Scared of breaking live payroll? That is why Sandbox exists! Sandbox is a practice copy of Workday where you build and test using fake people (Priya / E1001).",k:"Never test on real employees. Always test in Sandbox first.",on:["sb"]},
  {t:"6. Production is the real restaurant",p:"Production holds real employees and real paychecks. Never change or re-run Production without approval. Once tested in Sandbox, changes move up safely with Object Transporter (OX).",k:"Refresh flows DOWN (Prod -> Sandbox). Migration (OX) flows UP.",on:["sb","pr"],ed:["e4"]}
]});

A({id:"a-cf-hops",title:"Calculated Fields hop-by-hop: Case to Worker to Additional Jobs",sum:"How to build a multi-hop calculated field inside-out without coding: answer 3 questions, build on Worker first, then hop from Case.",part:"rp",tags:"calculated fields lrv emi esi ari pbo rbo case worker additional jobs multi-hop inside out non programmer",
nodes:[
  ["cs","Case (PBO)","Case #C-401","teal",15,16,155,50],
  ["wk","Worker (1-to-1)","Priya (E1001)","indigo",190,16,155,50],
  ["aj","Additional Jobs","1-to-many (2 jobs)","amber",190,104,155,50],
  ["tf","1. T/F Filter","Active job = True","gray",15,104,155,50],
  ["em","2. EMI / ESI","Built on Worker","amber",190,192,155,50],
  ["lv","3. LRV","Built on Case","teal",15,192,155,50],
  ["rp","Report Column","Case #C-401: 2 jobs","indigo",90,280,180,50]
],
edges:[
  ["e1","cs","wk",{from:"r",to:"l"}],
  ["e2","wk","aj",{from:"b",to:"t"}],
  ["e3","tf","em",{from:"r",to:"l"}],
  ["e4","aj","em",{from:"b",to:"t"}],
  ["e5","em","lv",{from:"l",to:"r"}],
  ["e6","cs","lv",{from:"b",to:"t",dash:1}],
  ["e7","lv","rp",{from:"b",to:"t"}]
],
steps:[
  {t:"Question 1: Where am I standing?",p:"Your report's Primary Business Object (PBO) is Case. Each row is one Case, such as Case #C-401.",k:"Primary Business Object (PBO) = Case.",d:"Case: #C-401\nSubject: Tuition reimbursement\nLinked Worker: Priya (E1001)",on:["cs"]},
  {t:"Question 2: Where does the answer live?",p:"Additional Jobs do not live on the Case card. They live two hops away: Case -> Worker (1-to-1) -> Additional Jobs (1-to-many).",k:"1-to-1 link (Case to Worker), then 1-to-many list (Worker to Additional Jobs).",on:["cs","wk","aj"],ed:["e1","e2"]},
  {t:"Why one LRV cannot do it alone",p:"Lookup Related Value (LRV) can only cross a 1-to-1 link. It cannot filter a 1-to-many list on its own.",k:"Rule: build multi-hop calculated fields inside-out (target card first).",on:["wk","aj"],ed:["e2"]},
  {t:"Step 1: Build a True/False filter (optional)",p:"If you only want active additional jobs, create a True/False Condition on the job/position card: Status = Active.",k:"True/False Condition (T/F).",d:"CF_TF_Active_Job:\nJob Status = Active -> True",on:["tf"]},
  {t:"Step 2: Build EMI (or ESI) on Worker",p:"On the Worker card, use Extract Multi-Instance (EMI) to filter Priya's Additional Jobs list—or Extract Single Instance (ESI) if you want just 1 winner (like newest).",k:"EMI = filtered list; ESI = 1 single winner.",d:"CF_EMI_Active_Addl_Jobs (on Worker):\nSource: Additional Jobs\nCondition: CF_TF_Active_Job",on:["aj","tf","em"],ed:["e3","e4"]},
  {t:"Step 3: Hop from Case to Worker with LRV",p:"Now step back to Case and build a Lookup Related Value (LRV): Lookup Field = Worker, Return Value = CF_EMI_Active_Addl_Jobs.",k:"Lookup Related Value (LRV) bridges Case -> Worker.",d:"CF_LRV_Case_Addl_Jobs (on Case):\nLookup Field: Worker\nReturn Value: CF_EMI_Active_Addl_Jobs",on:["cs","em","lv"],ed:["e5","e6"]},
  {t:"Add to your Case report and test",p:"Drop the LRV field onto your Case report. Test with 3 dummy cases: a worker with 0, 1, and 2 additional jobs.",k:"Always test 0 rows, 1 row, and 2+ rows.",d:"Case #C-401 | Priya (E1001) | 2 active additional jobs",on:["lv","rp"],ed:["e7"]}
]});

A({id:"a-ox-migration",title:"Tenants, Refresh and Object Transporter (OX)",sum:"Refresh flows DOWN and overwrites Sandbox. Object Transporter (OX) moves chosen packages UP through Customer Central's 4 gates.",part:"dl",tags:"object transporter ox customer central tenant refresh migration sandbox production gates diff reference id",
nodes:[
  ["pr","Production","live data & payroll","coral",90,16,180,50],
  ["sb","Sandbox","test & stage","teal",15,102,155,50],
  ["im","Implementation","build projects","gray",190,102,155,50],
  ["cc","Customer Central","runs OX tool","indigo",15,188,155,50],
  ["g1","Gates 1 & 2","Error + Prereqs","amber",190,188,155,50],
  ["g3","Gate 3: Diff","New / Mod / Same","amber",190,274,155,50],
  ["g4","Gate 4: Migrate","Post Report check","teal",15,274,155,50]
],
edges:[
  ["e1","pr","sb",{from:"b",to:"t"}],
  ["e2","im","sb",{from:"l",to:"r"}],
  ["e3","sb","cc",{from:"b",to:"t"}],
  ["e4","cc","g1",{from:"r",to:"l"}],
  ["e5","g1","g3",{from:"b",to:"t"}],
  ["e6","g3","g4",{from:"l",to:"r"}],
  ["e7","g4","pr",{from:"l",to:"l",dash:1}]
],
steps:[
  {t:"Refresh flows DOWN",p:"During a tenant refresh, Workday copies Production down onto Sandbox. Any unsaved work sitting only in Sandbox is overwritten.",k:"Save in-progress Sandbox work as a Configuration Extract (.dat) before refresh.",d:"After refresh: check endpoints, Edit Environment Restrictions, and email redirects!",on:["pr","sb"],ed:["e1"]},
  {t:"Supported migration paths flow UP",p:"Implementation moves to Sandbox, and Sandbox moves to Production. You can NEVER migrate Implementation directly to Production.",k:"Impl -> Sandbox -> Production.",on:["im","sb","pr"],ed:["e2"]},
  {t:"Open Customer Central and build a package",p:"Log in to Customer Central (with matching username) and create a configuration package of up to 300 instances plus dependencies.",k:"Add Custom Reports & BP Definitions separately. Create ISU/ISSG & PGP keys in target first.",d:"Package: PKG_Payroll_Feed\nItems: Integration, Custom Report, 4 Calc Fields",on:["sb","cc"],ed:["e3"]},
  {t:"Gates 1 & 2: Error Check & Prerequisites",p:"OX checks for blocking errors first, then flags missing target instances or mismatched Reference IDs on Pre-Check Migration.",k:"Align Reference IDs beforehand with Integration IDs + Maintain Reference IDs.",on:["cc","g1"],ed:["e4"]},
  {t:"Gate 3: Pre-Migration Diff",p:"OX labels every item: New (blue), Modified (orange), or No Change (gray). Inspect orange items with View Attribute Diff so you do not wipe out a Production hotfix.",k:"Use Manage Modified Instances to exclude unwanted overwrites.",d:"Report_Workers: MODIFIED (orange)\nCheck View Attribute Diff before continuing!",on:["g1","g3"],ed:["e5"]},
  {t:"Gate 4: Migrate and Validate",p:"OX copies current versions to Production. Modified objects overwrite target—except security policies, which merge by default. Run Post Migration / Tenant Compare.",k:"Production migration requires a 30-day Production Tenant Session (My Tenant Session).",on:["g3","g4","pr"],ed:["e6","e7"]}
]});

A({id:"a-doc-transform",title:"Document Transformation (DT) and XSLT: XML to Vendor CSV",sum:"How a Core Connector's Workday XML passes through Document Transformation (XSLT + ETV/XTT) to become a vendor-ready flat file.",part:"tl",tags:"document transformation dt xslt etv xtt xml csv fixed width core connector sftp",
nodes:[
  ["cc","Core Connector","extracts worker XML","teal",85,16,190,48],
  ["xm","Workday XML","nested wd: tags","gray",85,92,190,52],
  ["dt","Document Transform","applies attached XSLT","indigo",85,172,190,52],
  ["et","ETV & XTT","dates, padding, layout","amber",85,252,190,48],
  ["cv","Vendor CSV / Fixed","delivered via SFTP","teal",85,328,190,48]
],
edges:[
  ["e1","cc","xm"],["e2","xm","dt"],["e3","dt","et"],["e4","et","cv"]
],
steps:[
  {t:"Core Connector creates Workday XML",p:"Core Connector: Worker detects changes and outputs Workday's standard XML document.",k:"Document Transformation pairs with Connectors (not EIBs in the same way).",on:["cc","xm"],ed:["e1"]},
  {t:"Inspect the XML structure",p:"Workday XML uses nested elements and namespaces (like ws:Worker and ws:Personal). Vendors rarely accept raw Workday XML.",k:"Raw connector XML is the input to DT.",d:"<ws:Worker>\n  <ws:ID>E1001</ws:ID>\n  <ws:Name>Priya</ws:Name>\n</ws:Worker>",on:["xm"]},
  {t:"Document Transformation runs your XSLT",p:"The DT integration reads the XML using a Document Tag and applies your uploaded XSLT stylesheet attachment.",k:"Workday does NOT validate your XSLT logic—always test with messy dummy data.",on:["dt"],ed:["e2"]},
  {t:"ETV and XTT shape vendor rules",p:"Element Transformation and Validation (ETV) checks or defaults values; XML Transformation to Text (XTT) formats CSV, pipe-delimited, or fixed-width columns.",k:"Large XML files can use up to 10x their size in memory during transformation.",on:["et"],ed:["e3"]},
  {t:"Deliver the final vendor file",p:"The transformed CSV or flat file is named by a Sequence Generator and sent via Document Delivery (such as SFTP).",k:"Check both Transformation status and Delivery status.",d:"EmployeeID,Name,HireDate\nE1001,PRIYA,20240115",on:["cv"],ed:["e4"]}
]});

A({id:"a-eff-vs-entry",title:"Effective Date vs. Entry Moment in integrations",sum:"Why a retroactive or future-dated HR change looks completely different to a point-in-time report versus a Core Connector.",part:"hr",tags:"effective date entry moment retroactive future dated core connector transaction log report as of",
nodes:[
  ["ev","HR Change Entered","Entered on 10 Nov","amber",85,16,190,50],
  ["bk","Retroactive","Eff 01 Oct (past)","coral",15,100,155,50],
  ["ft","Future-Dated","Eff 01 Dec (future)","indigo",190,100,155,50],
  ["rp","As-of Report","Runs as of 10 Nov","gray",15,188,155,50],
  ["cc","Core Connector","Watches Entry Date","teal",190,188,155,50],
  ["rs","What Each Sends","Compare both outputs","amber",85,276,190,50]
],
edges:[
  ["e1","ev","bk",{from:"b",to:"t"}],
  ["e2","ev","ft",{from:"b",to:"t"}],
  ["e3","bk","rp",{from:"b",to:"t"}],
  ["e4","bk","cc",{from:"r",to:"l",dash:1}],
  ["e5","ft","cc",{from:"b",to:"t"}],
  ["e6","rp","rs",{from:"b",to:"t"}],
  ["e7","cc","rs",{from:"b",to:"t"}]
],
steps:[
  {t:"Two dates on every HR change",p:"Effective Date is when the change takes effect in real life. Entry Moment is the timestamp when HR actually typed and approved it.",k:"Never confuse Effective Date with Entry Moment.",on:["ev"]},
  {t:"Case A: Retroactive (back-dated) change",p:"On 10 Nov, HR enters a pay raise for Priya (E1001) back-dated to 01 Oct. Effective Date is in the past; Entry Moment is today.",k:"Payroll needs retro pay for October.",d:"Worker: Priya (E1001)\nEffective Date: 2026-10-01\nEntry Moment: 2026-11-10 09:15",on:["ev","bk"],ed:["e1"]},
  {t:"Case B: Future-dated change",p:"On 10 Nov, HR approves Priya's transfer starting 01 Dec. Effective Date is in the future; Entry Moment is today.",k:"Approved future change is real, just not active yet.",d:"Worker: Priya (E1001)\nEffective Date: 2026-12-01\nEntry Moment: 2026-11-10 09:20",on:["ev","ft"],ed:["e2"]},
  {t:"What a point-in-time report sees on 10 Nov",p:"A standard report run as of 10 Nov shows the retro pay raise (01 Oct <= 10 Nov), but does NOT show the 01 Dec transfer yet.",k:"Point-in-time reports filter by Effective Date.",on:["bk","rp"],ed:["e3"]},
  {t:"What a Core Connector sees on 10 Nov",p:"Core Connector uses the Transaction Log and Entry Moment window (since Last Successful Run), so it spots BOTH changes entered today—unless its launch parameters exclude future dates.",k:"Entry Moment catches late-entered back-dated changes that Effective Date filters would miss.",on:["bk","ft","cc"],ed:["e4","e5"]},
  {t:"Takeaway for debugging missing changes",p:"When a vendor says 'Priya's change was missing', always check BOTH the Effective Date and the Entry Moment against the integration's launch parameters.",k:"Check Effective Date, Entry Moment, and Last Successful Run.",on:["rp","cc","rs"],ed:["e6","e7"]}
]});

A({id:"a-int-events",title:"Integration Events: Process Monitor to Audit Trail",sum:"Where to click when an integration runs: check Process Monitor, read the status, inspect Messages, Output Files, and Delivery.",part:"tl",tags:"integration events process monitor completed with errors failed audit trail output files delivery troubleshooting",
nodes:[
  ["pm","1 Process Monitor","See active & past runs","teal",85,16,190,50],
  ["st","2 Event Status","OK / Errors / Failed","amber",85,90,190,50],
  ["ms","3 Messages Tab","WARN / ERROR / CRIT","coral",15,166,155,50],
  ["of","4 Output Files","XML / CSV / Audits","indigo",190,166,155,50],
  ["dl","5 Delivery Step","Did SFTP succeed?","amber",15,244,155,50],
  ["at","6 Audit Trail","Who launched & when","gray",190,244,155,50]
],
edges:[
  ["e1","pm","st"],["e2","st","ms",{from:"b",to:"t"}],["e3","st","of",{from:"b",to:"t"}],["e4","ms","dl"],["e5","of","at"]
],
steps:[
  {t:"Start at Process Monitor or Integration Events",p:"Open Process Monitor (or View Integration Events on the integration system) to find your exact run.",k:"Always note the Integration Event ID and timestamp.",on:["pm"]},
  {t:"Read the Event Status carefully",p:"Completed = ran cleanly. Completed with Errors = some rows failed. Failed = stopped with a CRITICAL error. Processing = still running.",k:"'Completed' does NOT prove the vendor received the file.",d:"Event #44891\nStatus: Completed with Errors\nRun time: 02:10 UTC",on:["st"],ed:["e1"]},
  {t:"Open the Messages tab",p:"Filter by ERROR or CRITICAL first. Inbound EIBs often skip bad rows and log each row number here.",k:"CRITICAL fails the whole run; WARNING is informational.",d:"ERROR: Row 14 (E1004) - Invalid Cost Center Reference ID",on:["ms"],ed:["e2"]},
  {t:"Check Output Files",p:"Verify that an output file was actually generated and check its size (0 KB usually means empty filter or missing ISU security).",k:"Never download and share real employee files in chat.",on:["of"],ed:["e3"]},
  {t:"Verify the Delivery step separately",p:"Open the Document Delivery child event to confirm SFTP/HTTPS transfer succeeded—an integration can show Completed while delivery failed.",k:"Delivery can be retried for a limited retention window.",on:["dl"],ed:["e4"]},
  {t:"Check Audit Trail for evidence",p:"The Audit Trail shows who launched the run, which launch parameters were used, and every step's start/end time.",k:"Collect Event ID, status, error text, and timestamp before escalating.",on:["at"],ed:["e5"]}
]});

A({id:"a-change-detection",title:"Core Connector Change Detection and Field Overrides",sum:"How Core Connector: Worker uses Transaction Log, Last Successful Run, Eligibility, and Field Overrides to build a clean delta file.",part:"tl",tags:"core connector change detection transaction log last successful run eligibility field override delta full file",
nodes:[
  ["tl","Transaction Log","Hire, Change Job, Term","gray",85,16,190,48],
  ["el","Eligibility (T/F)","Is worker in scope?","amber",85,92,190,48],
  ["cd","Change Detection","Compare vs Last Good Run","indigo",85,168,190,52],
  ["fo","Field Overrides","Swap in Calculated Fields","teal",85,248,190,50],
  ["out","Delta XML Output","Only changed workers","teal",85,326,190,48]
],
edges:[
  ["e1","tl","el"],["e2","el","cd"],["e3","cd","fo"],["e4","fo","out"]
],
steps:[
  {t:"Step 1: Subscribe to Transaction Log events",p:"The connector watches selected business process events (like Hire, Change Job, Terminate) in the Transaction Log to spot who changed.",k:"If the Transaction Log service is off, the connector may have to scan everyone.",on:["tl"]},
  {t:"Step 2: Check Eligibility (True/False)",p:"An Eligibility calculated field decides if a worker belongs in this vendor's scope (e.g., Country = Singapore and Employee Type = Regular).",k:"A wrong Eligibility rule is a top cause of 'missing worker' tickets.",d:"Priya (E1001): Country = SG -> Eligible = True",on:["el"],ed:["e1"]},
  {t:"Step 3: Compare against Last Successful Run",p:"Change Detection compares Priya's data now against the Last Successful Run timestamp and emits only fields that changed (unless Full File is checked).",k:"Never casually re-run with wrong dates—it shifts the Last Successful Run marker.",on:["cd"],ed:["e2"]},
  {t:"Step 4: Apply Integration Field Overrides",p:"Need a custom value that the standard connector does not deliver? Attach a report field or Calculated Field as an Integration Field Override.",k:"Document every Field Override in your mapping spec.",d:"Override: Department_Code -> CF_LRV_Dept_Code",on:["fo"],ed:["e3"]},
  {t:"Step 5: Output clean delta XML",p:"The connector writes a compact XML file containing only eligible workers with changes, ready for Document Transformation or delivery.",k:"Check Include Multiple Positions if workers can hold Additional Jobs.",on:["out"],ed:["e4"]}
]});

A({id:"a-ox-ui-walkthrough",title:"Object Transporter (OX) click-by-click UI walkthrough",sum:"Eight screens from Create Configuration Package to Start Migration and Post Migration Report—nothing changes in Target until the final button.",part:"tl",tags:"object transporter ox ui click by click customer central create configuration package my tenant session tailored loading map instance view diff report manage modified instances start migration post migration report",
nodes:[
  ["dir","1 Two Directions","Refresh DOWN, OX UP","gray",15,16,155,50],
  ["pkg","2 Pack Source","Create Config Package","teal",190,16,155,50],
  ["cc","3 Cust. Central","My Tenant Session","indigo",190,94,155,50],
  ["g1","4 Gate 1: Errors","View Errors (RO)","teal",15,94,155,50],
  ["g2","5 Gate 2: Prereq","Map Instance + Rescan","amber",15,172,155,50],
  ["g3","6 Gate 3: Diff","Blue / Orange / Gray","amber",190,172,155,50],
  ["go","7 Start Migrate","Target updates now","coral",190,250,155,50],
  ["ok","8 Verify (2 yrs)","Post Migration Report","teal",15,250,155,50]
],
edges:[
  ["e1","dir","pkg",{from:"r",to:"l"}],
  ["e2","pkg","cc",{from:"b",to:"t"}],
  ["e3","cc","g1",{from:"l",to:"r"}],
  ["e4","g1","g2",{from:"b",to:"t"}],
  ["e5","g2","g3",{from:"r",to:"l"}],
  ["e6","g3","go",{from:"b",to:"t"}],
  ["e7","go","ok",{from:"l",to:"r"}]
],
steps:[
  {t:"Frame 1 — Two directions (read-only until the end)",p:"Refresh flows DOWN (Production to Sandbox, wiping unsaved work). OX Migration flows UP (Sandbox to Production) through Customer Central. Nothing changes in Target until the final Start Migration button.",k:"Never migrate Implementation directly to Production—go through Sandbox first.",on:["dir"]},
  {t:"Frame 2 — Pack in Source (Sandbox)",p:"In Sandbox, run Create Configuration Package (up to 300 instances) or use Related Actions -> Instance -> Migrate with Object Transporter for 1 item. Bundle INT_001_Worker_Export, CR_Active_Workers, and its calculated field dependency.",k:"Add Custom Reports and Business Process Definitions as separate Implementation Types; add optional External Change Request ID.",d:"Package: PKG_INT_001\nItems:\n- INT_001_Worker_Export\n- CR_Active_Workers\n- CF_Worker_Email (dependency)",on:["pkg"],ed:["e1"]},
  {t:"Frame 3 — Launch in Customer Central",p:"If targeting Production, first run My Tenant Session -> select Production -> Open Session -> sign in -> Allow (stays active 30 days). Then open Migrate with Object Transporter, confirm Source = Sandbox and Target = Production, and click Migrate.",k:"Customer Central username must match Source and Target usernames.",on:["cc"],ed:["e2"]},
  {t:"Frame 4 — Gate 1: Error Check (read-only)",p:"Workday scans the package without touching Target. Click Refresh until complete. Blocking source errors stop on View Errors; when clean, OX moves forward.",k:"All pre-migration screens are 100% read-only.",d:"View Errors: 0 blocking errors -> PASS",on:["g1"],ed:["e3"]},
  {t:"Frame 5 — Gate 2: Prerequisites Check & Tailored Loading",p:"If View Pre-Migration Check Report appears, resolve missing target prerequisites either by creating/aligning them in Target or using Tailored Loading: click Map Instance -> enter target Reference ID -> Search -> Apply Mapping -> Rescan Target.",k:"Tailored Loading maps a missing prerequisite right inside OX.",d:"Alert: Location: Singapore-HQ missing Reference ID match\nAction: Map Instance -> SG_HQ_PROD -> Apply Mapping -> Rescan Target",on:["g2"],ed:["e4"]},
  {t:"Frame 6 — Gate 3: Pre-Migration Diff Report",p:"Click View Diff Report. Review Blue (New: INT_001_Worker_Export), Orange (Modified: CR_Active_Workers), and Gray (No Change: CF_Worker_Email). Click View Dependencies and View Attribute Diff on orange rows—if Production has a hotfix filter, click Manage Modified Instances to uncheck it and Save Changes, or reconcile first.",k:"Set Effective Date Strategy if prompted (no future dates). Security policies Merge by default (vs Override or Manual Selection).",d:"NEW (Blue): INT_001_Worker_Export\nMODIFIED (Orange): CR_Active_Workers -> check View Attribute Diff!\nNO CHANGE (Gray): CF_Worker_Email (skipped)",on:["g3"],ed:["e5"]},
  {t:"Frame 7 — Proceed and Start Migration",p:"Once every New and Modified row is verified, click Proceed with Migration, review the final summary, and click Start Migration. This is the first and only moment the Target Tenant changes.",k:"Excluded items saved in Manage Modified Instances cannot be re-checked in the same run.",on:["go"],ed:["e6"]},
  {t:"Frame 8 — Post-Migration Check",p:"Click View Post Migration Report (Workday keeps it for 2 years), optionally click Run Tenant Compare, then sign in to Production and spot-check INT_001_Worker_Export and CR_Active_Workers (for dummy worker Priya / E1001 in test, or safe read-only check in Prod).",k:"Save the Post Migration Report in your change ticket as deployment evidence.",d:"Post Migration Report: All objects succeeded (retained 2 years)\nOptional: Run Tenant Compare",on:["ok"],ed:["e7"]}
]});

A({id:"a-cc-setup-ui",title:"Core Connector: Worker click-by-click setup (no coding)",sum:"See how a Core Connector is built purely with clicks: Template -> Services -> Field Attributes -> Overrides & Eligibility -> Maps -> Transaction Log -> Audit Files.",part:"tl",tags:"core connector worker click by click setup create integration system services field attributes overrides eligibility maps transaction log audit files intsys no code",
nodes:[
  ["cr","1 Create System","CC: Worker template","teal",15,16,155,50],
  ["sv","2 Services","Data sections + Log","teal",190,16,155,50],
  ["fa","3 Field Attrs","Pick exact fields","indigo",190,94,155,50],
  ["ov","4 Overrides","Calc fields + Elig","amber",15,94,155,50],
  ["mp","5 Maps","Workday -> Vendor","amber",15,172,155,50],
  ["tl","6 Trans. Log","Events for delta","indigo",190,172,155,50],
  ["au","7 Run & Audits","4 built-in audit files","teal",90,250,180,50]
],
edges:[
  ["e1","cr","sv",{from:"r",to:"l"}],
  ["e2","sv","fa",{from:"b",to:"t"}],
  ["e3","fa","ov",{from:"l",to:"r"}],
  ["e4","ov","mp",{from:"b",to:"t"}],
  ["e5","mp","tl",{from:"r",to:"l"}],
  ["e6","tl","au",{from:"b",to:"t"}]
],
steps:[
  {t:"Step 1 — Create Integration System",p:"Run Create Integration System, name it (e.g. INT_001_Worker_Export), and pick Cloud Connect for HCM > Core Connector: Worker. Later, jump straight back to it by typing intsys:INT_001 in the search bar.",k:"Core Connectors are Workday-maintained templates—you flip switches instead of coding.",on:["cr"]},
  {t:"Step 2 — Configure Integration Services",p:"Check the data sections you need (Personal, Status, Position, Compensation, Transaction Log). Need a custom field? Click + under Custom Integration Services -> Create Integration Field Override Service.",k:"Only enabled data sections appear on the next screen.",on:["sv"],ed:["e1"]},
  {t:"Step 3 — Configure Integration Field Attributes",p:"Open Related Actions -> Integration System -> Configure Integration Field Attributes and enable only the exact fields the vendor asked for.",k:"Keep the output lean so the integration runs fast.",on:["fa"],ed:["e2"]},
  {t:"Step 4 — Field Overrides & Eligibility",p:"Open Configure Integration Field Overrides. Plug a Worker True/False Calculated Field into Eligibility (who is in scope) and attach any custom Calculated Fields.",k:"Eligibility = True includes Priya (E1001); False skips the worker.",d:"Eligibility: CF_TF_Singapore_Employee\nDept_Code: CF_LRV_Dept_Code",on:["ov"],ed:["e3"]},
  {t:"Step 5 — Maintain Integration Maps",p:"Open Maintain Integration Maps to translate Workday values into vendor codes right inside Workday—faster and cleaner than putting mappings in XSLT.",k:"You can also add custom maps for your Field Overrides.",d:"Gender Map:\nMale -> M\nFemale -> F\nNot Declared -> Other",on:["mp"],ed:["e4"]},
  {t:"Step 6 — Configure Integration Transaction Log",p:"Choose which Business Processes or Transaction Types trigger delta change detection. If unsure, leave events included! Watch out: indirect changes (like Job Classification or Manager org roles) are NOT picked up by Transaction Log.",k:"Indirect changes need a full diff extract.",on:["tl"],ed:["e5"]},
  {t:"Step 7 — Launch, check 4 Audit Files, and add DT if needed",p:"Run Launch/Schedule Integration in Sandbox. Open Output Files: check DATA CHANGES AUDIT (readable output) and DIAGNOSTIC AUDIT (errors). If the vendor wants CSV instead of XML, pair with Document Transformation (DT).",k:"4 Audit Files: DATA CHANGES AUDIT, DIAGNOSTIC AUDIT, SCHEMA XSD, MESSAGES AUDIT.",on:["au"],ed:["e6"]}
]});
})();
