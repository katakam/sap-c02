/* Exceptional Report Building, PBO -> RBO Field Hunting Workflow, and Exhaustive Calculated Field Decision Guide (grounded in local Workday KB). */
(function(){
var E=BOOK.E,P=BOOK.PB,Q=BOOK.Q,A=BOOK.A,R=BOOK.R;

/* ---------- Report Field Hunting & Calculated Field Deep Terms (rp) ---------- */
E("rp","Data Sources Report (Picking Your PBO)",
  "The Workday report you run BEFORE building a custom report to find the best Data Source—the starting table whose Primary Business Object (PBO) already holds most of the columns you need.",
  "Run the Data Sources report, filter Primary Business Object = Worker, and compare 'All Active and Terminated Workers' vs 'Workers for HCM Reporting' (Indexed).",
  "Picking the right Data Source saves you half your Calculated Fields. Always check 4 columns: Primary Business Object, Indexed (Yes = faster), Built-in Data Source Filters, and Permitted Security Groups.",
  1,"w","reports data source pbo indexed filter","Data Sources report, RDS, Indexed Data Source").D([
  "Multiple Data Sources can share the same PBO (e.g., Worker), but differ in built-in filters (Active only vs All) and prompts.",
  "Indexed Data Sources run much faster and support dashboards/drilling—check View Indexed Fields for Data Source if performance matters.",
  "Always check Permitted Security Groups on the Data Source so your report runners (or ISU) can actually see the rows."
]);

E("rp","Report Fields and Values (60-Second Field Finder)",
  "The fastest shortcut in Workday to find the exact name of a field you see on screen—without clicking through hundreds of Business Objects.",
  "Open Priya's (E1001) Worker profile -> click Related Actions (...) -> Reporting -> Report Fields and Values -> press Ctrl+F and search 'Finance' or 'priya@company.com'.",
  "Stop guessing field names! Pick one real example record in Sandbox, open Report Fields and Values, and search for the exact value you see on screen. Workday shows you the exact field name and its live value on that record.",
  1,"w","reports field finder rbo pbo shortcut search","Report Fields and Values").D([
  "Works on almost any object (Worker, Position, Supervisory Organization, Case, Requisition) via Related Actions -> Reporting -> Report Fields and Values.",
  "Instantly confirms two things at once: (1) the exact Workday field name, and (2) whether that field actually has data populated for your test person.",
  "If a field shows blank here for Priya, it will also show blank in your report—check if you are looking at the wrong Business Object or missing security."
]);

E("rp","Business Object Details Report (PBO & RBO Map)",
  "Workday's built-in X-ray map for any Business Object. It shows every field on that object, whether each field is 1:1 (Single Instance) or 1:M (Multi-Instance), and every Related Business Object (RBO) it connects to.",
  "Run Business Object Details for Worker -> open the Related Business Objects tab -> see 'Manager' (Single Instance, 1:1) vs 'Additional Jobs' (Multi-Instance, 1:M) vs 'Payroll Results' (Multi-Instance, 1:M).",
  "Never guess whether to use LRV vs ESI/EMI! Open Business Object Details first: if the link field says Single Instance (1:1), LRV works. If it says Multi-Instance (1:M), you MUST use ESI, EMI, or ARI first.",
  1,"w","reports business object details rbo pbo 1:1 1:m single multi instance","Business Object Details").D([
  "Four key tabs: Fields (exact names + data types), Related Business Objects (every 1-hop bridge), Data Sources (which reports start here), and Reports (existing reports you can copy!).",
  "Tip: Check the 'Reports' tab first—someone may already have built a standard report with the exact field you need!",
  "If your target field is on an RBO of an RBO (2 hops away), open Business Object Details for the middle RBO to map the second bridge."
]);

E("rp","Report Fields Report & Authorized Usage",
  "The global dictionary report (Report Fields) that searches fields across ALL Workday Business Objects, showing each field's Business Object, description, data type, and where it is allowed to be used.",
  "Run Report Fields, search 'Hire Date', then click Related Actions on a field -> Authorized Usage -> check if it says 'Default Areas' (usable everywhere) or is restricted.",
  "Ever wondered why a field you saw on another screen does not appear in your report or Calculated Field picker? Check its Authorized Usage—some Workday fields are restricted to specific areas like Business Rules or Compensation only.",
  2,"w","reports field authorized usage search dictionary","Report Fields, Authorized Usage").D([
  "If Authorized Usage = Default Areas, you can use the field in Custom Reports and Calculated Fields.",
  "Also check Field Type (Text, Date, Numeric, Currency, Boolean, Single Instance, Multi-Instance)—this tells you which Calculated Field functions accept it."
]);

E("rp","Report Depth Rule (0-Hop vs 1-Hop vs 2-Hop)",
  "The simple rule that tells you when you do NOT need a Calculated Field vs when you MUST build one: Simple/Matrix = 0 hops (PBO only), Advanced Report = 1 hop directly (PBO -> RBO), 2+ hops (PBO -> RBO -> RBO) = ALWAYS needs Calculated Fields built inside-out.",
  "On an Advanced Report with PBO = Worker, you can add 'Dependents -> Full Name' directly in the report columns (1 hop, ZERO Calculated Fields!). To reach 'Case -> Worker -> Manager -> Email' (2+ hops), build LRV inside-out.",
  "Beginners often waste hours building LRV fields they didn't need! On an Advanced Report, simply change the 'Business Object' column on the report row to your 1-hop RBO—no Calculated Field required unless you need to filter, sort, group, combine, or hop a 2nd time.",
  1,"w","reports rbo pbo hop depth advanced matrix simple lrv","1 level deep, 2 levels deep, multi-hop").D([
  "0 hops (same PBO card): No hop needed. Only use a CF to format, combine, calculate math/dates, or apply If/Else logic.",
  "1 hop on Advanced Report: Pick the RBO directly in the Business Object column! Only build a CF if you need to group/sort/total on it, combine it with a PBO field, or pick 1 winner from a 1:M list.",
  "1 hop on Simple or Matrix Report: Simple/Matrix reports CANNOT read RBO columns directly—you MUST promote the field to the PBO using LRV (or ESI + LRV).",
  "2+ hops (RBO of an RBO): Always build inside-out—start on the deepest RBO, hop one step back, and repeat until you land on your PBO."
]);

E("rp","Complete Calculated Field Cheat Sheet (Every Usual Function)",
  "A beginner-friendly map of every common Workday Calculated Field grouped by everyday job: Hopping objects, Filtering/Picking from lists, Logic (If/Else), Text, Dates, Math, and Constants.",
  "Need 1:1 hop -> LRV. Pick 1 winner from list -> ESI. Filter a list -> EMI. Count/Sum list -> ARI. Yes/No -> True/False. If/Else -> Evaluate Expression. Date layout -> Format Date.",
  "You do not need to memorize all 35+ Workday functions—90% of real-world reports use just 10 core functions. Pick your category first, then match the exact function.",
  1,"w","reports calc cheat sheet lrv esi emi ari tf ee format date concatenate arithmetic","CF cheat sheet, calculated field list").D([
  "HOPPING & LISTS: Lookup Related Value (1:1 hop), Extract Single Instance (1 winner from 1:M), Extract Multi-Instance (filtered list from 1:M), Aggregate Related Instances / Count / Sum Related Instances (1 number from 1:M).",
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
  "Evaluate Expression tests conditions from top to bottom and stops at the FIRST True match—always put your most specific rule first and ALWAYS fill in the Default Value!",
  "Evaluate Expression requires Global Constants (Text/Numeric/Date Constant) if you want to return fixed words like 'Active' or 'N/A'."
]);

E("rp","Global Constants (Text, Numeric, Date Constant)",
  "Simple Calculated Fields created on Business Object = Global that hold one fixed value (like the word 'YES', the number 0, or a hyphen '-') so other Calculated Fields can reuse them.",
  "Create CF_TC_Hyphen (Text Constant = '-') on Global, then plug it into Concatenate Text to build 'E1001-Priya'.",
  "In Workday, Evaluate Expression and Concatenate Text cannot always take raw typed words directly—when Workday asks for a 'Return Value' field, create a Global Constant once and reuse it everywhere!",
  2,"w","reports calc constant global text numeric date","Text Constant, Numeric Constant, Date Constant").D([
  "Always build constants on Business Object = Global so every report and Calculated Field in your tenant can share them.",
  "Search existing constants first (e.g., 'CF TC' or 'Text Constant') before creating duplicates—most tenants already have common ones like space, dash, 'Yes', and 'No'."
]);

/* ---------- Deep Reasoning for New Terms ---------- */
R("Report Fields and Values (60-Second Field Finder)",{
  why:"Shows every populated field name and its live value on one real record (like Priya E1001) so you can Ctrl+F what you see on screen instead of guessing.",
  alt:"Why not scroll through 4,000 fields in the Custom Report column picker? Scrolling blindly wastes hours and often picks a similarly named empty field.",
  risk:"Picking the wrong similarly-named field (there are often 5 different 'Location' or 'Hire Date' fields) produces subtle wrong numbers in Production reports.",
  scn:"HR says 'Add the worker's Cost Center code to the report.' You open Priya (E1001) -> Related Actions -> Reporting -> Report Fields and Values -> Ctrl+F 'CC-400' -> grab the exact field name in 30 seconds."
});
R("Business Object Details Report (PBO & RBO Map)",{
  why:"Proves in 5 seconds whether a link between two objects is Single Instance (1:1 -> use LRV) or Multi-Instance (1:M -> use ESI/EMI/ARI first).",
  alt:"Why not trial-and-error in Create Calculated Field until Workday stops hiding the field? Trial-and-error makes RBO hunting feel exhaustive and confusing.",
  risk:"Trying to use LRV across a 1:M link fails silently (Workday simply won't show the field in the Lookup Field dropdown), leaving beginners stuck.",
  scn:"You need Priya's Last Completed Payroll Gross Pay on a Worker report. Business Object Details shows Worker -> Payroll Results is Multi-Instance (1:M), so you immediately know: ESI first (pick last completed payroll), then LRV (grab Gross Pay)."
});
R("Report Depth Rule (0-Hop vs 1-Hop vs 2-Hop)",{
  why:"Saves you from building unnecessary Calculated Fields on Advanced Reports (which already reach 1 hop deep) and tells you exactly when inside-out CFs are required.",
  alt:"Why not build LRV Calculated Fields for every RBO column on an Advanced Report? Extra Calculated Fields slow down report runtime and clutter the tenant.",
  risk:"Building 20 unnecessary LRV fields on an Advanced Report turns a 2-second report into a 45-second timeout.",
  scn:"You need Priya's Dependents' names on an Advanced Worker report. That is 1 hop (Worker -> Dependents), so you just put 'Dependents' in the report's Business Object column—zero Calculated Fields needed!"
});

/* ---------- Playbooks ---------- */
P({area:"Reports and calculated fields",
  title:"The 7-Step Report Field Hunting Workflow (PBO -> RBO -> Calculated Field)",
  sym:"You are asked to build or update a Workday report with specific columns, and going from Primary BO -> RBO -> another RBO feels exhaustive and confusing.",
  may:["You picked a Data Source whose PBO is far away from most of the requested fields","You are guessing field names instead of using Report Fields and Values on one sample record","You are trying to LRV across a 1:M (Multi-Instance) link without checking Business Object Details","You are building Calculated Fields for a 1-hop field that an Advanced Report can already reach directly"],
  check:[
    "Step 1 — Write down the grain ('1 row = 1 what?'): Is each row one Worker, one Position, one Case, or one Payroll Result? That is your Primary Business Object (PBO). Run the Data Sources report to pick a Data Source on that PBO (prefer Indexed Data Sources for speed) that already covers most of your columns.",
    "Step 2 — Use the 60-Second Shortcut first (Report Fields and Values): Open ONE test record in Sandbox (e.g., Priya E1001), click Related Actions (...) -> Reporting -> Report Fields and Values, and Ctrl+F the value you see on screen. Note the exact field name and Business Object.",
    "Step 3 — Check the Map (Business Object Details): Run Business Object Details for your PBO. Look at the 'Fields' tab (is it already right here?) and the 'Related Business Objects' tab (is the link Single Instance 1:1 or Multi-Instance 1:M?). Tip: Check the 'Reports' tab to see if a standard Workday report already has it!",
    "Step 4 — Apply the Depth Rule (0-Hop vs 1-Hop vs 2-Hop): (a) 0 hops (on PBO) -> add directly, or format/test with a simple CF. (b) 1 hop on an Advanced Report -> pick the RBO directly in the report's Business Object column (NO CF needed unless grouping/sorting/filtering 1:M). (c) 1 hop on Matrix/Simple OR 2+ hops (PBO -> RBO -> RBO) -> you need Calculated Fields.",
    "Step 5 — Draw the Chain & Tag Every Arrow (1:1 vs 1:M): Write it on paper before touching Workday! Example: Case --(1:1)--> Worker --(1:M)--> Payroll Results --(field)--> Gross Pay.",
    "Step 6 — Build Inside-Out (Target First, Walk Back to PBO): Never start at the PBO for a multi-hop chain! Start at the deepest RBO: turn every 1:M arrow into 1 winner (ESI), a filtered list (EMI), or a number (ARI); cross every 1:1 arrow with LRV until you land back on your PBO.",
    "Step 7 — Verify Authorized Usage, Security & Edge Cases: Test your report on 3 dummy records (0 related rows, 1 row, 2+ rows). If a column is blank, check Report Fields -> Authorized Usage and your security group / ISSG domain access."
  ],
  evid:["Chosen Data Source + Primary Business Object (PBO)","Drawn hop chain with 1:1 / 1:M labels (from Business Object Details)","Exact Calculated Field names built inside-out","3 test worker IDs checked (0 rows, 1 row, 2+ rows)"],
  who:"Your Workday reporting lead (for Data Source choice) or Security Admin (if a field shows data for you but is blank for another user or ISU).",
  dont:"Do not scroll through 4,000 fields guessing names, do not build LRV fields for 1-hop columns on an Advanced Report unless you need grouping/math, and never build multi-hop CFs outside-in.",
  tags:"report building workflow pbo rbo field hunting business object details report fields and values data sources lrv esi emi ari multi-hop"
});

P({area:"Reports and calculated fields",
  title:"How to Solve a Multi-Hop RBO Chain (When an RBO Field Is Another RBO)",
  sym:"You went from your Primary BO to an RBO, and the field you need is ITSELF another RBO (2 or 3 hops deep), so Workday will not let you pick it directly on the report.",
  may:["An Advanced Report stops at 1 level deep (PBO -> RBO) and cannot display RBO-of-RBO columns directly","One of the hops in the chain is 1:M (Multi-Instance), blocking LRV","You tried to create the outer LRV on the PBO before building the inner helper field on the middle RBO"],
  check:[
    "Rule of Thumb: Every 1:1 arrow = LRV. Every 1:M arrow = ESI (1 winner), EMI (filtered list), or ARI (count/sum). Always build from RIGHT to LEFT (deepest RBO back to PBO).",
    "Pattern A (1:1 -> 1:1, e.g., Case -> Worker -> Manager -> Email): Step 1 on Worker: LRV (Lookup = Manager, Return = Work Email) -> CF_LRV_Worker_MgrEmail. Step 2 on Case: LRV (Lookup = Worker, Return = CF_LRV_Worker_MgrEmail). Done!",
    "Pattern B (1:M -> field, e.g., Worker -> Last Completed Payroll Result -> Gross Pay): Step 1 on Payroll Result: T/F Condition (Status = Completed). Step 2 on Worker: ESI (Source = Payroll Results, Condition = Completed, Sort = Pay Period End Date Descending, Occurrence = 1st) -> turns 1:M into a 1:1 link! Step 3 on Worker: LRV (Lookup = your ESI field, Return = Gross Pay).",
    "Pattern C (1:1 -> 1:M, e.g., Case -> Worker -> Active Additional Jobs): Step 1 on Position/Job: T/F Condition (Active = True). Step 2 on Worker: EMI (Source = Additional Jobs, Condition = Active) -> filtered list on Worker. Step 3 on Case: LRV (Lookup = Worker, Return = your Worker EMI field).",
    "Performance check: Filter as early as possible (inside ESI/EMI and Data Source Filters) and avoid chaining 4+ hops on huge reports without testing runtime in Sandbox."
  ],
  evid:["The full chain diagram (Object A -> Object B -> Object C -> Field)","Each helper CF's Business Object and Function type","Runtime test in Sandbox on a realistic worker count"],
  who:"Your reporting lead if you need a 3+ hop chain (sometimes switching to a different Data Source cuts 3 hops down to 1!).",
  dont:"Before building a 3-hop chain, pause and ask: 'Is there a Data Source whose PBO is already the middle object?' Switching Data Source often eliminates 2 hops immediately.",
  tags:"multi-hop rbo chain nested rbo lrv esi emi ari pbo inside-out payroll result case worker manager"
});

/* ---------- Interactive Animation ---------- */
A({id:"a-report-hunting",title:"Report Field Hunting: PBO -> RBO -> Calculated Field (Zero Guesswork)",sum:"Watch the repeatable 7-step workflow to find ANY field in Workday without getting lost in endless RBOs—using Report Fields and Values + Business Object Details.",part:"rp",tags:"report building field hunting pbo rbo business object details report fields and values lrv esi emi ari workflow beginner",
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
  {t:"2. Pick the best Data Source (PBO)",p:"Run the Data Sources report and filter Primary Business Object = Worker. Pick an Indexed Data Source (like Workers for HCM Reporting) whose PBO already holds most of your columns.",k:"Good Data Source = faster report + fewer Calculated Fields.",on:["rq","ds"],ed:["e1"]},
  {t:"3. Use the 60-Second Shortcut: Report Fields and Values",p:"Don't guess field names! Open Priya (E1001) in Sandbox -> click Related Actions (...) -> Reporting -> Report Fields and Values -> Ctrl+F the exact text you see on screen.",k:"Proves the exact field name AND confirms it actually has data.",d:"Priya (E1001) -> Related Actions -> Reporting -> Report Fields and Values\nCtrl+F 'Analyst' -> Field: Business Title",on:["ds","rf"],ed:["e2"]},
  {t:"4. Open Business Object Details (The X-Ray Map)",p:"Run Business Object Details for Worker. Check the Related Business Objects tab to see each link's shape: Manager = Single Instance (1:1). Payroll Results = Multi-Instance (1:M).",k:"1:1 = Single Instance (LRV works). 1:M = Multi-Instance (needs ESI/EMI/ARI first).",d:"Worker -> Manager        [1:1 Single Instance]\nWorker -> Payroll Results [1:M Multi-Instance]",on:["rf","bo"],ed:["e3"]},
  {t:"5. Apply the Depth Rule (0 / 1 / 2+ Hops)",p:"Job Title is 0 hops (right on Worker). On an Advanced Report, Manager -> Email is 1 hop (just pick Manager as the Business Object on that column—NO CF needed!). Last Completed Payroll Gross Pay is a 1:M list needing 1 winner -> needs CFs!",k:"Advanced Report reaches 1 hop directly. Matrix/Simple = 0 hops. 2+ hops = ALWAYS needs CFs.",on:["bo","dp"],ed:["e4"]},
  {t:"6. Build Inside-Out (Target -> Back to PBO)",p:"For Last Completed Payroll Gross Pay: (1) Build T/F on Payroll Result (Status = Completed). (2) Build ESI on Worker (sort Pay Period End descending, pick 1st) -> now it's a 1:1 link! (3) Build LRV on Worker (Lookup = your ESI, Return = Gross Pay).",k:"ESI converts a 1:M list into a 1:1 bridge so LRV can grab any field off the winner!",d:"1. T/F (Payroll Result): Completed = True\n2. ESI (Worker): 1st Completed Payroll Result\n3. LRV (Worker): ESI -> Gross Pay",on:["dp","cf"],ed:["e5"]},
  {t:"7. Add columns, test edge cases & security",p:"Add your columns and test with 3 dummy workers: a brand-new hire (0 payrolls), a normal worker (1+ payrolls), and a worker with missing manager. Verify Authorized Usage and ISSG security so columns never go blank.",k:"Always test 0 rows, 1 row, and 2+ rows!",d:"Priya (E1001) | Data Analyst | mgr@co.com | $4,200.00",on:["dp","cf","ok"],ed:["e6","e7"]}
]});

/* ---------- Quiz Questions (rp) ---------- */
Q({part:"rp",q:"What is the fastest way in Workday to find the exact field name behind a value you see on Priya's Worker profile?",o:["Guess and scroll through 4,000 fields","Open Priya -> Related Actions (...) -> Reporting -> Report Fields and Values and Ctrl+F the value","Email Workday Support","Rebuild the Data Source"],a:1,w:"Report Fields and Values shows every field and its live value on one specific record so you can Ctrl+F what you see on screen in seconds."});
Q({part:"rp",q:"How do you check whether the link from your PBO to a Related Business Object (RBO) is 1:1 (Single Instance) or 1:M (Multi-Instance)?",o:["Run the Business Object Details report and check the Fields / Related Business Objects tabs","Guess until LRV works","Check your browser history","Run an Inbound EIB"],a:0,w:"Business Object Details is Workday's X-ray map showing every field's type (Single Instance 1:1 vs Multi-Instance 1:M) and every RBO link."});
Q({part:"rp",q:"On an Advanced Custom Report with PBO = Worker, do you ALWAYS need an LRV Calculated Field to display a field that is 1 hop away on a Related Business Object?",o:["Yes, always","No—an Advanced Report can pull 1-hop RBO fields directly by selecting the RBO in the report's Business Object column","Only on Mondays","Only if the field is text"],a:1,w:"Advanced Reports reach 1 level deep (PBO -> RBO) directly without a Calculated Field. You only need a CF for 2+ hops, Matrix/Simple reports, or to filter/group/sort/combine."});
Q({part:"rp",q:"You need the Gross Pay from a Worker's MOST RECENT completed Payroll Result (Worker -> Payroll Results is 1:M). What is the right inside-out Calculated Field pattern?",o:["One LRV directly from Worker to Payroll Results","T/F (Completed) -> ESI on Worker (latest 1st occurrence) -> LRV on Worker (Lookup = ESI, Return = Gross Pay)","Format Date on Worker","Concatenate Text on Payroll Result"],a:1,w:"Because Payroll Results is 1:M, use ESI first to isolate the single latest completed payroll (turning 1:M into 1:1), then LRV to grab Gross Pay from that winner."});
Q({part:"rp",q:"A field exists in Workday, but it does not appear when you try to pick it in a Calculated Field. What should you check on the Report Fields report?",o:["Your laptop wallpaper","The field's Authorized Usage (whether it says Default Areas or is restricted)","The browser zoom level","The SFTP password"],a:1,w:"Click Related Actions on the field and check Authorized Usage. Only fields authorized for Default Areas (or your target area) can be used everywhere."});
Q({part:"rp",q:"When should you prefer Lookup Range Band over Evaluate Expression?",o:["When mapping one numeric value (like tenure or salary) into clean min-to-max bands","When hopping across a 1:1 RBO","When formatting a date as YYYYMMDD","When counting dependents"],a:0,w:"Lookup Range Band is purpose-built for bucketing a single numeric value into clean ranges without writing multiple True/False Conditions."});
})();
