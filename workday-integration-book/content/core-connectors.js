/* Core Connectors from zero (plain English) + "Sound Confident in Meetings" phrases, EIB/RaaS playbooks, Live Call scripts, and quiz. */
(function(){
var E=BOOK.E,P=BOOK.PB,PH=BOOK.PH,TP=BOOK.TP,CK=BOOK.CK,Q=BOOK.Q;

/* ---------- Plain-English Core Connector Terms (tl) ---------- */
E("tl","Core Connector 5 Building Blocks",
  "Every Core Connector is built from 5 simple pieces you configure with clicks instead of code: Template, Services, Attributes, Maps, and Field Overrides.",
  "Start with Core Connector: Worker template -> turn on Personal & Position Services -> pick fields -> map Gender (Male -> M) -> add a Field Override for Department Code.",
  "When someone asks how a Core Connector is configured, name these 5 pieces and you will sound like a seasoned integration consultant.",
  1,"w","tools connector core connector template services attributes maps overrides","Core Connector building blocks").D([
  "1. Template: the ready-made blueprint from Workday (e.g., Core Connector: Worker).",
  "2. Services: checkboxes for which data sections to include (Personal, Status, Position, Compensation, Transaction Log).",
  "3. Attributes: on/off switches and settings (address types, name types, include prior values).",
  "4. Maps: translation tables swapping Workday words for vendor codes (Male -> M).",
  "5. Field Overrides: plug in a Report Field or Calculated Field when the built-in field is not enough."
]);

E("tl","Integration Field Attributes",
  "The screen where you pick exactly which individual fields inside each enabled data section should appear in the Core Connector's XML output.",
  "Related Actions -> Integration System -> Configure Integration Field Attributes -> enable Legal Name and Hire Date inside Personal Data.",
  "You must enable a Data Section under Configure Integration Services first—only enabled sections show up in Configure Integration Field Attributes.",
  2,"w","tools connector fields attributes","Configure Integration Field Attributes");

E("tl","Integration Field Override Service",
  "A custom service you add to a Core Connector so you can attach extra Report Fields or Calculated Fields that Workday does not include by default.",
  "Under Custom Integration Services, click + -> Create Integration Field Override Service -> then open Configure Integration Field Overrides to plug in CF_LRV_Dept_Code.",
  "This is the #1 way teams customize a Core Connector without writing Workday Studio code.",
  2,"w","tools connector override calculated field","Configure Integration Field Overrides, Create Integration Field Override Service");

E("tl","Core Connector Eligibility Rule",
  "A True/False (Boolean) field on Worker plugged into the Core Connector's Eligibility field override that acts like a bouncer deciding who enters the file.",
  "Eligibility = True if Country = Singapore and Worker Type = Employee. Priya (E1001) gets True (included); contractors get False (skipped).",
  "Whenever a vendor says 'Priya is missing from the file', check the Eligibility rule first.",
  1,"w","tools connector eligibility missing worker","Define Eligibility, Eligibility criterion");

E("tl","Maintain Integration Maps",
  "The task on a Core Connector that translates Workday values into the exact short codes a vendor expects—without needing XSLT code.",
  "Related Actions -> Integration System -> Maintain Integration Maps: map Workday Gender 'Male / Female / Not Declared' to vendor codes 'M / F / Other'.",
  "Doing simple code translations in Integration Maps is faster and easier to maintain than burying them inside XSLT.",
  2,"w","tools connector map mapping","Integration Maps");

E("tl","Configure Integration Transaction Log",
  "The setting that tells a Core Connector which HR events (Business Processes or Transaction Types) to watch so it only sends changed workers.",
  "Subscribe to Hire and Contact Change events so only workers with those changes since Last Successful Run are extracted.",
  "Big watchout: indirect changes (like editing a Job Classification or a Manager assignable role on an org) happen outside the Worker card, so Transaction Log will NOT pick them up—you need a full diff extract.",
  2,"w","tools connector transaction log change detection","Transaction Log Service, indirect changes").D([
  "Options: Subscribe to all Business Processes, all except..., all Transaction Types (default), all except..., or specific Transaction Types.",
  "Workday recommends: if you are not sure whether to exclude an event, leave it included so you do not miss worker changes.",
  "Disabling the Transaction Log forces Workday to extract and compare every worker, which is slower but catches indirect changes."
]);

E("tl","Integration Audit Files (4 files)",
  "Four helpful diagnostic files Workday automatically creates inside Reports and Other Output Files every time a Core Connector runs.",
  "Open DATA CHANGES AUDIT to read what actually changed in plain text; open DIAGNOSTIC AUDIT to see why a row failed.",
  "Do not try to squint at raw XML first—check DATA CHANGES AUDIT and DIAGNOSTIC AUDIT to look like an expert in seconds.",
  2,"w","tools connector audit monitoring troubleshooting","DATA CHANGES AUDIT, DIAGNOSTIC AUDIT, SCHEMA XSD, MESSAGES AUDIT").D([
  "DATA CHANGES AUDIT: human-readable version of the integration output.",
  "DIAGNOSTIC AUDIT: error and troubleshooting details.",
  "SCHEMA XSD: exact XML structure of the fields you enabled.",
  "MESSAGES AUDIT (.zip): web service requests and responses sent during the run."
]);

E("tl","intsys: Search Prefix",
  "A handy Workday search shortcut: type intsys: followed by part of an integration name in the top search bar to jump straight to that Integration System.",
  "Type intsys:INT_001 or intsys:Payroll in the Workday search bar instead of hunting through menus.",
  "Using search prefixes like intsys: in front of colleagues makes navigating Workday fast and effortless.",
  1,"w","tools connector search shortcut","intsys");

E("tl","Cloud Connect vs. Core Connector",
  "Both are Workday-maintained connector templates: End-to-end Cloud Connect templates target one named vendor, while Core Connectors are flexible templates for any third-party system.",
  "Core Connector: Worker sends worker XML to any identity, learning, or time-tracking vendor; Cloud Connect for Benefits targets a specific benefits carrier.",
  "All Workday Connectors output Workday-defined XML; pair them with Document Transformation (DT) when the vendor wants CSV or fixed-width text.",
  2,"w","tools connector cloud connect","End-to-end Connector");

/* ---------- Core Connector Playbooks ---------- */
P({area:"How do I...",
  title:"How do I build or explain a Core Connector: Worker from scratch?",
  sym:"You need to set up (or walk a stakeholder through) an outbound worker feed using Core Connector: Worker without writing code.",
  may:["You need to know which data sections and fields the vendor wants","Some vendor fields do not exist out of the box and need Field Overrides","Vendor codes differ from Workday values and need Integration Maps","Vendor wants CSV instead of Workday XML (needs Document Transformation)"],
  check:[
    "Step 1 — Create: Run Create Integration System, name it clearly (e.g., INT_001_Worker_Export), and pick template Cloud Connect for HCM > Core Connector: Worker.",
    "Step 2 — Pick Data Sections: Open Configure Integration Services and check the sections you need (Personal, Status, Position, Compensation, Transaction Log). Add a Custom Integration Field Override Service if you need custom/calculated fields.",
    "Step 3 — Pick Exact Fields: Open Configure Integration Field Attributes and enable only the fields the vendor actually asked for.",
    "Step 4 — Set Eligibility & Overrides: Open Configure Integration Field Overrides. Attach a Worker True/False Calculated Field to Eligibility (who is in scope) and map any custom fields.",
    "Step 5 — Translate Vendor Codes: Open Maintain Integration Maps to map Workday values (like Gender or Marital Status) to vendor codes.",
    "Step 6 — Configure Change Detection: Open Configure Integration Transaction Log to pick which HR events trigger a delta run (when unsure, keep events included).",
    "Step 7 — Test & Check Audit Files: Run Launch/Schedule Integration in Sandbox, then inspect Output Files plus DATA CHANGES AUDIT and DIAGNOSTIC AUDIT. Pair with Document Transformation (DT) if the vendor needs CSV."
  ],
  evid:["Integration System name (findable via intsys:)","Enabled Services, Field Overrides, and Integration Maps list","Sample Sandbox output & DATA CHANGES AUDIT"],
  who:"Your Workday integration lead (for ISU/ISSG security and SFTP delivery setup).",
  dont:"Do not build a custom Studio integration when Core Connector: Worker + Field Overrides + DT can do the job cleanly.",
  tags:"core connector worker create integration system services attributes overrides maps transaction log audit"
});

P({area:"Data problems",
  title:"Core Connector missed a worker or missed a change",
  sym:"A worker like Priya (E1001) was hired or updated in Workday, but did not appear in the Core Connector's delta output file.",
  may:["Eligibility True/False rule evaluated to False for that worker","The HR event was excluded in Configure Integration Transaction Log","It was an indirect change (such as Job Classification or Manager assignable role), which Transaction Log cannot detect","Effective Date or Entry Moment fell outside the Last Successful Run window","The ISU's security group (ISSG) lacks access to the worker or field"],
  check:[
    "Open the Integration Event and read DATA CHANGES AUDIT and DIAGNOSTIC AUDIT under Reports and Other Output Files.",
    "Check the Eligibility calculated field for that dummy/test worker—does it return True?",
    "Check the worker's history for the exact Business Process / Transaction Type, Effective Date, and Entry Moment.",
    "Open Configure Integration Transaction Log and confirm that transaction type is subscribed (not excluded).",
    "Check whether the change was an indirect change on another object (like Job Classification or org role). If yes, Transaction Log will not catch it—a full diff extract is needed.",
    "Compare the change's Entry Moment and Effective Date against the integration's Last Successful Run launch parameters."
  ],
  evid:["Integration Event ID and launch parameters","Worker's Effective Date, Entry Moment, and Business Process Type","DATA CHANGES AUDIT and DIAGNOSTIC AUDIT snippets"],
  who:"Your Workday integration lead or security admin (if ISSG access is missing).",
  dont:"Do not re-run with Full File in Production without approval—it can overwrite vendor data or shift Last Successful Run.",
  tags:"core connector missing worker change detection transaction log eligibility indirect change audit"
});

/* ---------- "Sound Confident in Meetings" Phrases ---------- */
PH({say:"Should we build this as an EIB, Core Connector, or Studio?",
  theme:"Picking the right tool",
  means:"They want to choose the simplest, cheapest-to-maintain Workday tool that still meets the requirement.",
  fits:"Early design or kickoff calls before anyone starts building.",
  expect:"A quick, structured recommendation—not guesswork.",
  ask:"Is it inbound or outbound, does it need delta change detection, and does the vendor need a special file layout?",
  reply:"If it's a simple 1-source export or Excel upload, EIB is fastest. If it's a standard outbound feed needing change detection, let's use Core Connector (plus Document Transformation if they need CSV). We only need Studio if there's complex multi-step logic or multiple API calls."
});

PH({say:"Can we add a Field Override and an Integration Map on the Core Connector?",
  theme:"Core Connectors",
  means:"The standard connector field isn't quite right—they want to plug in a Calculated Field (Override) and translate Workday values into vendor codes (Map).",
  fits:"When reviewing a vendor mapping sheet.",
  expect:"Confirmation that it can be done with configuration instead of custom code.",
  ask:"Which exact Workday field or Calculated Field should feed the override, and do we have the full vendor code list for the map?",
  reply:"Yes—we can add a custom Field Override Service for the Calculated Field and set up the code translation in Maintain Integration Maps so we keep the XSLT clean."
});

PH({say:"Why didn't Change Detection pick up the manager or job classification change?",
  theme:"Core Connectors",
  means:"Someone edited an object related to the worker (not the worker directly), so the Transaction Log did not fire a change for the worker.",
  fits:"Troubleshooting calls when a Core Connector delta file misses an update.",
  expect:"An explanation of why it happened and how to verify it.",
  ask:"Was the change made on the Worker directly, or indirectly on a Supervisory Org or Job Profile?",
  reply:"Transaction Log only tracks direct worker transactions—indirect changes like Job Classification or Manager assignable roles aren't picked up by default. Let's check the Diagnostic Audit and see if we need a full diff extract for this case."
});

PH({say:"We need a Calculated Field on Case that shows the Worker's active Additional Jobs.",
  theme:"Reports and Calculated Fields",
  means:"Your report starts on Case (PBO), but the data lives two hops away on Worker's 1-to-many Additional Jobs list.",
  fits:"Report or integration design meetings.",
  expect:"Confirmation that you know how to chain multi-hop Calculated Fields.",
  ask:"Do we want the full list of active additional jobs (EMI) or just one single winner like the newest one (ESI)?",
  reply:"Since we're starting on Case, we'll build it inside-out: first an EMI (or ESI) on Worker to filter Additional Jobs, then an LRV on Case to pull that field across the 1-to-1 Worker link."
});

PH({say:"Can you migrate the package to Production with OX?",
  theme:"Tenants and migration",
  means:"Move the tested configuration objects from Sandbox up to Production using Object Transporter in Customer Central.",
  fits:"Release prep and go-live calls.",
  expect:"A calm, safety-first checklist before touching Production.",
  ask:"Do we have our 30-day Production Tenant Session open, ISU/ISSG and Reference IDs aligned in Production, and an External Change Request ID for the package?",
  reply:"Yes—I'll verify Reference IDs and target prerequisites first, run the read-only Pre-Migration Diff to check any orange Modified items with View Attribute Diff, and only click Start Migration once we confirm there are no Production hotfix conflicts."
});

PH({say:"Did you check the Data Changes Audit and Diagnostic Audit files?",
  theme:"Troubleshooting",
  means:"They want to know if you checked Workday's built-in human-readable output and error files on the Integration Event.",
  fits:"Support triage and incident calls.",
  expect:"Concrete facts from the run rather than guessing.",
  ask:"Can you share the Integration Event ID so I can check both audit files?",
  reply:"I'm pulling the Integration Event now—I'll check the Messages tab, DATA CHANGES AUDIT, DIAGNOSTIC AUDIT, and the Document Delivery step and send back the exact findings."
});

/* ---------- Core Connector Quiz Questions ---------- */
Q({part:"tl",q:"What are the 5 main building blocks you configure on a Core Connector?",o:["Template, Services, Attributes, Maps, and Field Overrides","HTML, CSS, JavaScript, SQL, and Python","Excel, Word, PowerPoint, Outlook, and Teams","SFTP, PGP, SSH, TLS, and DNS"],a:0,w:"Core Connectors let you configure Template, Services, Attributes, Maps, and Field Overrides with clicks instead of code."});
Q({part:"tl",q:"On a Core Connector: Worker, what does the Eligibility field override do?",o:["Sets the SFTP password","Acts as a True/False bouncer deciding which workers are included in the output","Renames the CSV file","Deletes terminated workers"],a:1,w:"Eligibility is a Boolean True/False field on Worker: True includes the worker, False excludes them."});
Q({part:"tl",q:"Why might Core Connector Change Detection miss a Job Classification or Manager assignable role change?",o:["Core Connectors never run on Mondays","They are indirect changes on another object, which the Transaction Log does not pick up","They require Excel","The file is too small"],a:1,w:"Transaction Log tracks direct worker transactions; indirect changes require disabling the Transaction Log for a full diff extract."});
Q({part:"tl",q:"Which built-in Core Connector audit file gives you a human-readable version of the integration output?",o:["DATA CHANGES AUDIT","SCHEMA XSD","MESSAGES AUDIT","index.html"],a:0,w:"DATA CHANGES AUDIT is the human-readable output; DIAGNOSTIC AUDIT helps troubleshoot errors."});

/* ---------- Click-by-Click EIB & RaaS/ISU Playbooks ---------- */
P({area:"How do I...",
  title:"How do I build an Outbound EIB + RaaS from scratch (click-by-click)?",
  sym:"You need to export a simple list of workers from Workday to a vendor on a schedule without writing code.",
  may:["The report is not enabled as a Web Service yet","Column XML aliases are messy or missing","The ISU's security group (ISSG) lacks access to the report or a calculated field","Delivery endpoint is still pointing to a test or wrong SFTP server"],
  check:[
    "Step 1 — Build Custom Report: Create an Advanced Custom Report (never use a Standard Report directly) with only the columns the vendor asked for.",
    "Step 2 — Enable RaaS: Check Enable as Web Service on the report and give every column a clean XML Alias (like Employee_ID, Hire_Date).",
    "Step 3 — Security (ISU + ISSG): Share the report with the integration's ISSG (not just yourself!) and verify the ISSG has domain access to every field and calculated field on the report. Activate Pending Security Policy Changes.",
    "Step 4 — Create EIB: Run Create EIB -> Outbound -> pick your Custom Report as Get Data -> choose Transform (CSV or Custom XSLT) -> configure Deliver (SFTP + Sequence Generator file name).",
    "Step 5 — Test in Sandbox: Run Launch/Schedule Integration, inspect the Output File (check for blank columns, leading zeros, and YYYY-MM-DD dates), and confirm the Document Delivery step succeeded."
  ],
  evid:["Custom Report name & RaaS URL (no credentials)","EIB Integration System name (intsys:)","Sample Sandbox CSV output & Delivery status"],
  who:"Your security admin (if ISSG needs domain permissions) and vendor contact (for SFTP host/key).",
  dont:"Do not point a Sandbox EIB at a real Production SFTP server—always use the vendor's test SFTP.",
  tags:"outbound eib raas custom report enable as web service isu issg sftp click by click"
});

P({area:"How do I...",
  title:"How do I run an Inbound EIB spreadsheet load safely (click-by-click)?",
  sym:"Someone hands you an Excel list of changes (e.g. 100 salary or cost center updates) to bulk-load into Workday.",
  may:["Dates in Excel are not YYYY-MM-DD or leading zeros were stripped","Reference IDs in the spreadsheet do not match Workday","Auto-complete options could skip approvals if set carelessly","A large load with a high error limit could half-load bad data"],
  check:[
    "Step 1 — Generate Template: On your Inbound EIB, generate the official Web Service Spreadsheet Template (never invent your own Excel columns).",
    "Step 2 — Fill with Clean Data: Use YYYY-MM-DD for dates, keep Reference IDs exact (check Integration IDs report), and use {empty} only when you intentionally want to clear a value.",
    "Step 3 — Sandbox Dry Run First: Always test in Sandbox first with Validate Only checked and a low Load Error Limit (e.g. 10).",
    "Step 4 — Check Messages Tab: Open the Integration Event -> Messages tab to fix any row-level ERRORs. Remember Validate Only checks documented validations, not every business rule.",
    "Step 5 — Real Load & Rollback Plan: Get written approval before using Auto-Complete options or running in Production. Know Mass Cancel / Mass Rescind Business Processes before you press OK."
  ],
  evid:["Sandbox Event ID with 0 errors","Approved change ticket (especially for Auto-Complete)","Row count loaded vs. row count in spreadsheet"],
  who:"Your lead (for Production approval) and HR/Finance data owner (to sign off the spreadsheet).",
  dont:"Never run an untested Inbound EIB straight in Production, and never skip Sandbox verification.",
  tags:"inbound eib spreadsheet template validate only load error limit auto complete mass cancel rescind"
});

/* ---------- 5-Second Live Call Survival Scripts & Ticket Checklist ---------- */
TP({title:"Live call script: 15-second Daily Standup update",
  when:"Use this when it is your turn on a daily standup call so you sound structured and calm.",
  body:"Yesterday: I reviewed [integration / report name] in Sandbox and verified [dummy test / field mapping / audit file].\nToday: I am [testing the delta run / checking the Field Override & Integration Map / validating Pre-Migration Diff in Customer Central].\nBlockers: [None right now / Waiting on vendor test SFTP details or ISSG domain permission for one blank field]."});

TP({title:"Live call script: 'I don't know yet' (sound like a senior)",
  when:"Use this whenever someone asks a technical question on a live call and you need time to look it up in this book or check the tenant.",
  body:"Good question—I want to check the exact configuration in [Sandbox / Business Object Details / Process Monitor] rather than guess on the call. I'll verify [the field / security group / transaction log] right after this meeting and post the exact answer in chat by [time + time zone]."});

TP({title:"Live call script: 6 smart questions on any new integration request",
  when:"Ask these 6 questions in any kickoff or requirement call—they cover 90% of what senior Workday integration leads check.",
  body:"Before we pick the tool and estimate, can we confirm 6 quick things?\n1. Direction & tool fit: Is this Outbound (Workday -> Vendor) or Inbound (into Workday), and does it need delta change detection or a full file?\n2. Population & eligibility: Which workers are in scope (employees only, or contingent workers / additional jobs too)?\n3. File shape & schedule: What format does the vendor need (CSV, XML, fixed-width), how often, and in which time zone?\n4. Dates: How should we handle future-dated and back-dated (retro) changes?\n5. Delivery & security: How will the file move (SFTP + PGP?), and do we have a dedicated ISU/ISSG?\n6. Ownership: Who will sign off UAT in Sandbox with dummy/test cases before we migrate with OX?"});

TP({title:"Live call script: Calm incident / failure update",
  when:"Send this in chat or say it on an incident bridge call when an integration fails—facts first, zero panic.",
  body:"Quick status on [Integration Name] (Event ID: [123456]):\n- Status: [Completed with Errors / Failed / Delivery Failed] at [HH:MM TZ].\n- Impact: [File did not reach vendor / X rows errored; Production data unchanged].\n- What I checked: Reviewed Messages tab, [DATA CHANGES AUDIT / DIAGNOSTIC AUDIT], and Document Delivery step. Error points to [exact error text, no PII].\n- Next step: Confirming fix with [security admin / vendor / lead] before any re-run. Next update at [HH:MM TZ]."});

CK({title:"First 15 minutes on any new Workday integration ticket",
  items:[
    "Find the Integration System quickly using intsys: in Workday's top search bar.",
    "Check which tool it uses (Outbound EIB, Inbound EIB, Core Connector + DT, RaaS, or Studio).",
    "Open the latest Integration Event: note the Event ID, Status, timestamp, and launch parameters.",
    "Check the Messages tab (filter ERROR / CRITICAL first) and Output Files (including DATA CHANGES AUDIT & DIAGNOSTIC AUDIT if Core Connector).",
    "Check the Document Delivery step separately ('Completed' does not prove the vendor received the file).",
    "If a column is blank or 403 appears, check the ISU's security group (ISSG) domain permissions and Activate Pending Security Policy Changes.",
    "If a worker is missing, check Eligibility (T/F), Effective Date vs. Entry Moment, and Transaction Log subscriptions.",
    "Collect facts and dummy examples (never real PII or passwords) before escalating or re-running."
  ]});
})();
