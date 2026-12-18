/* Reporting and Analytics (June 2024), pp. 13–14, 19, 112–113, 119–120. Calculated Fields v28, pp. 98–110, 159–160. */
(function(){
var E=BOOK.E,P=BOOK.PB,Q=BOOK.Q,A=BOOK.A,R=BOOK.R;

/* ---------- Report Field Hunting & Calculated Field Deep Terms (rp) ---------- */
E("rp","Data Sources Report (Picking Your PBO)",
  "A data source supplies the records a report starts from. The primary business object (PBO) is the kind of record it supplies, such as Worker. Use Data Sources to compare the options.",
  "Run the Data Sources report, filter Primary Business Object = Worker, and compare 'All Active and Terminated Workers' vs 'Workers for HCM Reporting' (Indexed).",
  "Choose a source that includes the right records. Compare built-in filters, prompts, field availability and access before considering speed.",
  1,"w","reports data source pbo indexed filter","Data Sources report, RDS, Indexed Data Source").D([
  "Multiple Data Sources can share the same PBO (e.g., Worker), but differ in built-in filters (Active only vs All) and prompts.",
  "An index helps Workday find data quickly. Check whether the fields and filters you need are indexed, then measure performance with realistic test data.",
  "Check the data source and its filters separately. The person or service account running the report also needs access to the relevant fields."
]);

E("rp","Report Fields and Values (60-Second Field Finder)",
  "Report Fields and Values helps you match a value on one record to possible report fields. A match is a lead to investigate.",
  "Open the test worker Priya (E1001). If available, choose Related Actions → Reporting → Report Fields and Values. Search for a known value such as Finance.",
  "Compare the field description and type. For example, a department and a cost center can share the name Finance. Confirm the meaning with another test record.",
  1,"w","reports field finder rbo pbo shortcut search","Report Fields and Values").D([
  "If the action is unavailable, try Report Fields and Business Object Details or ask the reporting owner for help.",
  "Check that the field belongs to the record type you need. Record the date and account used in the comparison.",
  "A blank can mean missing data, a different date, the wrong link or limited access. Compare the report and the source under equivalent conditions."
]);

E("rp","Business Object Details Report (PBO & RBO Map)",
  "Business Object Details maps a starting record type, the primary business object (PBO), to linked types called related business objects (RBOs). It lists fields, relationships, sources and reports.",
  "For Worker, check Dependents. The field points to a list of Dependent records. Each dependent may have a name and other fields.",
  "Single instance means zero or one related record for this link. Multi-instance means zero, one or many. Check the field definition even when Priya has only one match.",
  1,"w","reports business object details rbo pbo 1:1 1:m single multi instance","Business Object Details").D([
  "Use Fields and Related Business Objects to check the path. Look at Data Sources and Reports for existing examples you are authorized to view.",
  "Tip: Check the 'Reports' tab first—someone may already have built a standard report with the exact field you need!",
  "If your target field is on an RBO of an RBO (2 hops away), open Business Object Details for the middle RBO to map the second bridge."
]);

E("rp","Report Fields Report & Authorized Usage",
  "Use Report Fields to search for candidate fields. Check the business object, description, type and permitted uses.",
  "Search for Hire Date. Compare the available fields and use Authorized Usage where available to check which areas support each one.",
  "Ever wondered why a field you saw on another screen does not appear in your report or Calculated Field picker? Check its Authorized Usage—some Workday fields are restricted to specific areas like Business Rules or Compensation only.",
  2,"w","reports field authorized usage search dictionary","Report Fields, Authorized Usage").D([
  "Authorized Usage describes allowed contexts. It does not grant access. The report type, field type and permissions still matter.",
  "Also check Field Type (Text, Date, Numeric, Currency, Boolean, Single Instance, Multi-Instance)—this tells you which Calculated Field functions accept it."
]);

E("rp","Report Depth Rule (0-Hop vs 1-Hop vs 2-Hop)",
  "A hop is one link to a related record. Count links to plan your search. The report’s available fields and the result you need determine whether a calculation helps.",
  "For a Worker report, try Dependents in the Advanced report’s Business Object column and then an available name field. Check whether showing every dependent repeats the worker.",
  "For Case → Worker → Manager, check the worker link first. Does it point to the person the case concerns? Look for an existing manager field before creating another.",
  1,"w","reports rbo pbo hop depth advanced matrix simple lrv","1 level deep, 2 levels deep, multi-hop").D([
  "No link needed? Select the field directly if it fits the report and gives the intended value.",
  "One link on Advanced? Try a single or multi-instance link under Columns → Business Object. Check detail rows and totals before relying on the result.",
  "For Simple, check available starting fields. For Matrix, group and summarize the primary records. A calculation on the primary object can make a related value available in a suitable form.",
  "For several links, check available fields and alternative sources first. If you need helper fields, test the inner result before using it in another calculation."
]);

E("rp","Complete Calculated Field Cheat Sheet (Every Usual Function)",
  "A beginner-friendly map of every common Workday Calculated Field grouped by everyday job: Hopping objects, Filtering/Picking from lists, Logic (If/Else), Text, Dates, Math, and Constants.",
  "Use Lookup Related Value to read through a single link. Extract Single Instance chooses one matching record. Extract Multi-Instance keeps a list. Count Related Instances counts matches. Sum Related Instances adds amounts.",
  "Ask whether the answer should be a record, a list, a number or a label. Check the result type before using it in another field.",
  1,"w","reports calc cheat sheet lrv esi emi ari tf ee format date concatenate arithmetic","CF cheat sheet, calculated field list").D([
  "Aggregate Related Instances (ARI) collects distinct related records. For example, two jobs can point to one shared job profile. Counting jobs and counting distinct profiles answer different questions.",
  "LOGIC & BUCKETS: True/False Condition (Yes/No rule), Evaluate Expression (If / Else-If / Else), Lookup Range Band (map numbers like salary/tenure into bands).",
  "TEXT: Concatenate Text (join), Substring Text (slice), Format Text (upper/lower/trim), Text Length (count characters).",
  "DATES & HISTORY: Format Date (YYYYMMDD), Date Difference (days/months/years between dates), Increment or Decrement Date (+30 days), Build Date, Lookup Value as of Date (past/future effective date).",
  "MATH & CONSTANTS: Arithmetic Calculation (+, -, *, /), Format Number, Convert Currency, Text/Numeric/Date Constant (Global fixed values for Evaluate Expression)."
]);

E("rp","Evaluate Expression vs. Lookup Range Band",
  "Two Calculated Fields that label or bucket rows: Evaluate Expression handles any If/Else-If/Else rules using True/False Conditions; Lookup Range Band maps a single numeric value (like tenure or salary) into clean min-to-max bands.",
  "Use Lookup Range Band for Tenure bands (0-1 yr = 'New', 1-5 yrs = 'Core', 5+ yrs = 'Senior'). Use Evaluate Expression for multi-field rules ('If Country = SG AND Grade >= 8 then Eligible').",
  "If you are just bucketing ONE number into ranges, Lookup Range Band is cleaner and easier to maintain than writing five separate True/False Conditions for Evaluate Expression.",
  2,"w","reports calc evaluate expression range band if else bucket","Lookup Range Band, Evaluate Expression").D([
  "Evaluate Expression uses the first matching condition. Set the priority deliberately and test what happens when nothing matches.",
  "For fixed labels, check whether a suitable text constant already exists and whether its type matches the result."
]);

E("rp","Global Constants (Text, Numeric, Date Constant)",
  "Simple Calculated Fields created on Business Object = Global that hold one fixed value (like the word 'YES', the number 0, or a hyphen '-') so other Calculated Fields can reuse them.",
  "Create CF_TC_Hyphen (Text Constant = '-') on Global, then plug it into Concatenate Text to build 'E1001-Priya'.",
  "If a rule asks for a return field, a text constant can provide a fixed label. Confirm the receiving function accepts that field type.",
  2,"w","reports calc constant global text numeric date","Text Constant, Numeric Constant, Date Constant").D([
  "Use Global for a shared constant when supported and approved. Check existing fields before adding another one.",
  "Search existing constants first (e.g., 'CF TC' or 'Text Constant') before creating duplicates—most tenants already have common ones like space, dash, 'Yes', and 'No'."
]);

/* ---------- Deep Reasoning for New Terms ---------- */
R("Report Fields and Values (60-Second Field Finder)",{
  why:"A known test value narrows the search. Compare several records to distinguish fields with similar names.",
  alt:"Why not scroll through 4,000 fields in the Custom Report column picker? Scrolling blindly wastes hours and often picks a similarly named empty field.",
  risk:"Picking the wrong similarly-named field (there are often 5 different 'Location' or 'Hire Date' fields) produces subtle wrong numbers in Production reports.",
  scn:"Priya shows CC-400. Find that value, check the field description and verify it against another worker in a different cost center."
});
R("Business Object Details Report (PBO & RBO Map)",{
  why:"An empty link and an empty list can look alike on screen. The field type tells you which result to expect.",
  alt:"Why not trial-and-error in Create Calculated Field until Workday stops hiding the field? Trial-and-error makes RBO hunting feel exhaustive and confusing.",
  risk:"Lookup Related Value needs a single lookup record. Choosing one from a list without a business rule can discard important data.",
  scn:"You need Priya's Last Completed Payroll Gross Pay on a Worker report. Business Object Details shows Worker -> Payroll Results is Multi-Instance (1:M), so you immediately know: ESI first (pick last completed payroll), then LRV (grab Gross Pay)."
});
R("Report Depth Rule (0-Hop vs 1-Hop vs 2-Hop)",{
  why:"Checking available columns first can save work. A calculation is useful when the required value is missing or needs a selection rule.",
  alt:"Another data source may offer the field already. Check its population and permissions before switching.",
  risk:"A multi-instance link can change row counts. Compare detail and summary results with known cases.",
  scn:"On an Advanced Worker report, try Dependents and the appropriate name field. If Priya has two dependents, verify both appear without inflating the worker count."
});

/* ---------- Playbooks ---------- */
P({area:"Reports and calculated fields",
  title:"The 7-Step Report Field Hunting Workflow (PBO -> RBO -> Calculated Field)",
  sym:"You are asked to build or update a Workday report with specific columns, and going from Primary BO -> RBO -> another RBO feels exhaustive and confusing.",
  may:["The data source omits some records","Several fields share a label","The relationship returns a list","The field type, report context or permissions limit its use"],
  check:[
    "Step 1 — Write down what each row should represent. Compare data sources for that starting record type. Check which records are included before selecting one.",
    "Step 2 — On a test record such as Priya (E1001), try Related Actions → Reporting → Report Fields and Values. Search for the expected value. If unavailable, search Report Fields for names and descriptions.",
    "Step 3 — Check the Map (Business Object Details): Run Business Object Details for your PBO. Look at the 'Fields' tab (is it already right here?) and the 'Related Business Objects' tab (is the link Single Instance 1:1 or Multi-Instance 1:M?). Tip: Check the 'Reports' tab to see if a standard Workday report already has it!",
    "Step 4 — Check fields already available. Advanced can display eligible related fields through a single or list link. Simple uses starting fields. Matrix groups the primary records. Check the report options before adding a calculation.",
    "Step 5 — Draw the Chain & Tag Every Arrow (1:1 vs 1:M): Write it on paper before touching Workday! Example: Case --(1:1)--> Worker --(1:M)--> Payroll Results --(field)--> Gross Pay.",
    "Step 6 — Decide what a list should return. Show all details, filter matches with Extract Multi-Instance, choose one by a clear rule with Extract Single Instance, or count or sum related records. Use Lookup Related Value through a single link.",
    "Step 7 — Compare zero, one and several related records. Check dates, empty links, ties, totals and allowed field usage. Ask the owner to compare field and data source access for the intended account."
  ],
  evid:["Chosen Data Source + Primary Business Object (PBO)","Drawn hop chain with 1:1 / 1:M labels (from Business Object Details)","Exact Calculated Field names built inside-out","3 test worker IDs checked (0 rows, 1 row, 2+ rows)"],
  who:"Your Workday reporting lead (for Data Source choice) or Security Admin (if a field shows data for you but is blank for another user or ISU).",
  dont:"Do not assume that a missing field requires a security change. Check the report type, object, date and field usage first.",
  tags:"report building workflow pbo rbo field hunting business object details report fields and values data sources lrv esi emi ari multi-hop"
});

P({area:"Reports and calculated fields",
  title:"How to Solve a Multi-Hop RBO Chain (When an RBO Field Is Another RBO)",
  sym:"The requested value is on a record linked through another record, and you cannot see it in the report column choices.",
  may:["The starting object differs from the expected one","A link returns a list","The required field is unavailable in this context"],
  check:[
    "Trace each link and confirm its type. For a single link, Lookup Related Value (LRV) reads a field. For a list, decide whether you need every item, a subset, one chosen item or a total.",
    "Case → Worker → Manager. Confirm which worker the case concerns and which manager applies. If both links are single, try an existing manager email field on Worker. Otherwise use LRV on Worker to read the manager’s work email. Check whether the result is available directly on the report before adding an LRV on Case.",
    "Worker → Payroll Results. Define completed on the result. Use Extract Single Instance (ESI) on Worker with that condition. Choose the first result after sorting by the agreed date newest first. Resolve ties and test no match. Use LRV to read Gross Pay from the selected result.",
    "Case → Worker → Additional Jobs. Check that the worker link is single and the job link is a list. For active jobs, define the active test on the job record. On Worker use Extract Multi-Instance (EMI) with Subset. Try the result through Worker on Advanced, or check whether LRV on Case accepts the list as a return value. Verify that every expected job appears.",
    "If the path is unavailable, ask whether a different data source fits the same question. Confirm that changing the starting record type preserves the expected rows and totals."
  ],
  evid:["The full chain diagram (Object A -> Object B -> Object C -> Field)","Each helper CF's Business Object and Function type","Runtime test in Sandbox on a realistic worker count"],
  who:"Your reporting lead if you need a 3+ hop chain (sometimes switching to a different Data Source cuts 3 hops down to 1!).",
  dont:"Keep all required records. Do not select the first item simply to make a list fit a single column.",
  tags:"multi-hop rbo chain nested rbo lrv esi emi ari pbo inside-out payroll result case worker manager"
});

/* ---------- Interactive Animation ---------- */
A({id:"a-report-hunting",title:"Report Field Hunting: PBO -> RBO -> Calculated Field (Zero Guesswork)",sum:"Watch the repeatable 7-step workflow to investigate a field in Workday without getting lost in endless RBOs—using Report Fields and Values + Business Object Details.",part:"rp",tags:"report building field hunting pbo rbo business object details report fields and values lrv esi emi ari workflow beginner",
nodes:[
  ["rq","1 Requirement","Need Mgr Email + Last Pay","gray",15,16,155,50],
  ["ds","2 Data Sources","Pick PBO = Worker","teal",190,16,155,50],
  ["rf","3 Fields & Values","Ctrl+F on Priya E1001","indigo",15,104,155,50],
  ["bo","4 BO Details Map","Check 1:1 vs 1:M","amber",190,104,155,50],
  ["dp","5 Depth Check","0 / 1 / 2+ Hops?","teal",15,192,155,50],
  ["cf","6 Inside-Out CF","ESI/EMI -> LRV","amber",190,192,155,50],
  ["ok","7 Report & Test","0, 1, 2+ rows + Sec","indigo",90,280,180,50]
],
edges:[
  ["e1","rq","ds",{from:"r",to:"l"}],
  ["e2","ds","rf",{from:"b",to:"t"}],
  ["e3","rf","bo",{from:"r",to:"l"}],
  ["e4","bo","dp",{from:"b",to:"t"}],
  ["e5","dp","cf",{from:"r",to:"l"}],
  ["e6","cf","ok",{from:"b",to:"t"}],
  ["e7","dp","ok",{from:"b",to:"t",dash:1}]
],
steps:[
  {t:"1. Start with the plain-English request",p:"HR asks for a Worker report showing Priya's (E1001) Job Title, her Manager's Email, and her Last Completed Payroll Gross Pay. Never jump straight into Create Custom Report—map the data first!",k:"Ask first: '1 row in my report = 1 what?' Here, 1 row = 1 Worker.",d:"Row = Worker (Priya E1001)\nNeed: Job Title, Manager Email, Last Gross Pay",on:["rq"]},
  {t:"2. Compare data sources",p:"In Data Sources, compare sources with Worker as the primary business object. Check the population, filters and permitted access.",k:"Verify that your test workers are included.",on:["rq","ds"],ed:["e1"]},
  {t:"3. Use the 60-Second Shortcut: Report Fields and Values",p:"Don't guess field names! Open Priya (E1001) in Sandbox -> click Related Actions (...) -> Reporting -> Report Fields and Values -> Ctrl+F the exact text you see on screen.",k:"Compare similar matches using another test record.",d:"Priya (E1001) -> Related Actions -> Reporting -> Report Fields and Values\nCtrl+F 'Analyst' -> Field: Business Title",on:["ds","rf"],ed:["e2"]},
  {t:"4. Open Business Object Details (The X-Ray Map)",p:"Run Business Object Details for Worker. Check the Related Business Objects tab to see each link's shape: Manager = Single Instance (1:1). Payroll Results = Multi-Instance (1:M).",k:"A single link may be empty. A list can contain several matches.",d:"Worker -> Manager        [1:1 Single Instance]\nWorker -> Payroll Results [1:M Multi-Instance]",on:["rf","bo"],ed:["e3"]},
  {t:"5. Check available columns",p:"Try the title on Worker. On Advanced, look for Manager in Business Object and then an eligible work email field. Confirm that it is the correct address.",k:"Matrix groups primary records. For lists, check detail rows and totals.",on:["bo","dp"],ed:["e4"]},
  {t:"6. Build Inside-Out (Target -> Back to PBO)",p:"For Last Completed Payroll Gross Pay: (1) Build T/F on Payroll Result (Status = Completed). (2) Build ESI on Worker (sort Pay Period End descending, pick 1st) -> now it's a 1:1 link! (3) Build LRV on Worker (Lookup = your ESI, Return = Gross Pay).",k:"Check the date rule, tied dates and no matches with the payroll owner.",d:"1. T/F (Payroll Result): Completed = True\n2. ESI (Worker): 1st Completed Payroll Result\n3. LRV (Worker): ESI -> Gross Pay",on:["dp","cf"],ed:["e5"]},
  {t:"7. Add columns, test edge cases & security",p:"Add your columns and test with 3 dummy workers: a brand-new hire (0 payrolls), a normal worker (1+ payrolls), and a worker with missing manager. Compare field usage and access with the owner. A missing manager may correctly produce a blank.",k:"Always test 0 rows, 1 row, and 2+ rows!",d:"Priya (E1001) | Data Analyst | mgr@co.com | $4,200.00",on:["dp","cf","ok"],ed:["e6","e7"]}
]});

/* ---------- Quiz Questions (rp) ---------- */
Q({part:"rp",q:"What is a useful way to find a possible field name behind a value you see on Priya's Worker profile?",o:["Guess and scroll through 4,000 fields","Open Priya -> Related Actions (...) -> Reporting -> Report Fields and Values and Ctrl+F the value","Email Workday Support","Rebuild the Data Source"],a:1,w:"Search for a known value and verify possible matches on a second record."});
Q({part:"rp",q:"How do you check whether the link from your PBO to a Related Business Object (RBO) is 1:1 (Single Instance) or 1:M (Multi-Instance)?",o:["Run the Business Object Details report and check the Fields / Related Business Objects tabs","Guess until LRV works","Check your browser history","Run an Inbound EIB"],a:0,w:"Check the field type. One sample record cannot establish how many matches the link permits."});
Q({part:"rp",q:"An Advanced report needs dependent names for each worker. What is a useful first check?",o:["Create a new calculated field immediately","Look for Dependents under Business Object and an available name under Field","Keep only the first dependent","Request wider access"],a:1,w:"An Advanced report can display eligible related fields through a list link. Test workers with zero, one and several dependents."});
Q({part:"rp",q:"You need the Gross Pay from a Worker's MOST RECENT completed Payroll Result (Worker -> Payroll Results is 1:M). What is the right inside-out Calculated Field pattern?",o:["One LRV directly from Worker to Payroll Results","T/F (Completed) -> ESI on Worker (latest 1st occurrence) -> LRV on Worker (Lookup = ESI, Return = Gross Pay)","Format Date on Worker","Concatenate Text on Payroll Result"],a:1,w:"Because Payroll Results is 1:M, use ESI first to isolate the single latest completed payroll (turning 1:M into 1:1), then LRV to grab Gross Pay from that winner."});
Q({part:"rp",q:"A field exists in Workday, but it does not appear when you try to pick it in a Calculated Field. What should you check on the Report Fields report?",o:["Your laptop wallpaper","The field's Authorized Usage (whether it says Default Areas or is restricted)","The browser zoom level","The SFTP password"],a:1,w:"Click Related Actions on the field and check Authorized Usage. Confirm the target context, expected field type and access for the account involved."});
Q({part:"rp",q:"When should you prefer Lookup Range Band over Evaluate Expression?",o:["When mapping one numeric value (like tenure or salary) into clean min-to-max bands","When hopping across a 1:1 RBO","When formatting a date as YYYYMMDD","When counting dependents"],a:0,w:"Lookup Range Band is purpose-built for bucketing a single numeric value into clean ranges without writing multiple True/False Conditions."});
})();
