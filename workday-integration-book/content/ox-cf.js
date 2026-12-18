/* Deep quick-check Workday KB: Calculated Fields for Non-Programmers, Object Transporter (OX), Customer Central, and Chapter 1 + OX/CF Quiz questions. */
(function(){
var E=BOOK.E,P=BOOK.PB,Q=BOOK.Q;

/* ---------- Calculated Fields for Non-Programmers (rp) ---------- */
E("rp","Primary Business Object (PBO)",
  "The starting card of your report or calculated field. Every row in the report is one of these.",
  "A report on Worker has Primary Business Object = Worker. A report on Case has PBO = Case.",
  "Always answer 'Where am I standing right now?' before creating any calculated field. That answer is your PBO.",
  1,"w","reports calc objects pbo","PBO").D([
  "If a field lives directly on your PBO, you do not need a lookup hop—just use it, format it, or test it.",
  "If a field lives on a linked card (a Related Business Object), you must hop from your PBO to that card."
]);

E("rp","Lookup Related Value (LRV)",
  "A calculated field that steps from your current card to ONE linked card (1-to-1) and brings back one field from it.",
  "Standing on Worker (E1001, Priya), hop 1-to-1 to her Manager card and return Manager's Email.",
  "Use LRV when the link has exactly one matching record. In multi-hop problems (Case to Worker to Additional Jobs), build the helper on Worker first, then use LRV on Case to pull it back.",
  1,"w","reports calc lrv objects","LRV").D([
  "Needs a 1-to-1 Lookup Field (such as Worker on a Case, or Manager on a Worker).",
  "If the link is a list, agree which one record you need. Extract Single Instance can select it before the lookup.",
  "Returns blank if the related record is empty or if your security group lacks access to the target field."
]);

E("rp","Extract Multi-Instance (EMI)",
  "A calculated field that takes a list of many related records (1-to-many) and keeps only the rows that match your True/False rule.",
  "Priya (E1001) has 2 additional jobs. EMI filters her Additional Jobs list to keep only active ones.",
  "Use EMI when one record links to many rows and you still want a filtered list (multiple rows) at the end.",
  2,"w","reports calc emi objects","EMI").D([
  "Works on a 1-to-many field (Additional Jobs, Dependents, Job History, Costing Allocations).",
  "Uses a True/False Condition to decide which rows stay in the filtered list.",
  "Can also combine two lists (subset, union, intersection, except)."
]);

E("rp","Extract Single Instance (ESI)",
  "A calculated field that picks ONE single winner from a 1-to-many list by filtering, sorting, and choosing first or last.",
  "From Priya's (E1001) Job History list, sort by Effective Date descending and pick the 1st occurrence to get her most recent promotion.",
  "Use ESI whenever a list has many rows but your column or vendor file only has room for one winner.",
  2,"w","reports calc esi objects","ESI").D([
  "Three parts: the 1-to-many source field, an optional True/False filter, and a sort order + occurrence (first or last).",
  "Very useful when you need to hop further with LRV, because LRV needs a single instance (1-to-1), not a list."
]);

E("rp","Aggregate Related Instances (ARI)",
  "Collects linked records from a set of items and keeps each distinct record once. Think of making a guest list from several invitation lists.",
  "Three jobs in Priya’s team point to two job profiles. Two jobs share the same Analyst profile. The result lists Analyst and Designer once each.",
  "Use this for a list of distinct records. To count rows, choose Count Related Instances. To add amounts, choose Sum Related Instances.",
  2,"w","reports calc ari objects distinct","ARI").D([
  "Check which record identifies a duplicate. Two separate profiles can have similar names.",
  "You can use a condition to limit the records collected. Compare the output with a small list that has a known repeat.",
  "Reference · Calculated Fields v28, p. 159, Appendix C, Aggregate Related Instances."
]);

E("rp","Sum Related Instances",
  "Adds a number or amount from each matching record. Think of adding the prices on a receipt.",
  "Priya’s expense report includes two meal lines of 12 and 18 Singapore dollars. Their total is 30 Singapore dollars. The count is 2.",
  "Choose the related list, any condition and the field to add. Check that all amounts use the same currency.",
  2,"w","reports calc sri total currency","SRI").D([
  "On Expense Report, choose Expense Report Lines. Use a condition on each line to include meals only.",
  "Pick the amount field. Test with two meals and one taxi fare. Verify the taxi fare stays out of the total.",
  "Reference · Calculated Fields v28, pp. 82, 86, Sum Related Instances and meal expense example."
]);

E("rp","Format Date (Calculated Field)",
  "A calculated field that changes how a date looks as text, without changing the underlying date.",
  "Turn Priya's hire date 2024-01-15 into 20240115 (YYYYMMDD) for a payroll vendor file.",
  "Use Format Date when the data is already on your card and the vendor simply requires a different date layout.",
  2,"w","reports calc date format","Format Date").D([
  "Outputs text, so format it last—never use a formatted text date for date sorting or date math.",
  "Always confirm the vendor's exact pattern (YYYYMMDD vs DD/MM/YYYY vs MM-DD-YYYY)."
]);

E("rp","Concatenate Text & Substring Text",
  "Text calculated fields that join pieces of text together (Concatenate) or slice out part of a text value (Substring).",
  "Concatenate: join 'E1001' + '-' + 'Priya' into 'E1001-Priya'. Substring: take the first 4 characters of a Cost Center code.",
  "Use these when the value is already on your card but needs trimming, prefixing, or combining for a vendor column.",
  2,"w","reports calc text format","Concatenate Text, Substring Text");

E("rp","Lookup Value as of Date",
  "A calculated field that reads what an effective-dated field's value was on a specific date in the past or future.",
  "Read Priya's (E1001) Base Pay as of 1 January 2026, even though the report runs in December.",
  "Use this when one report needs to compare a value 'as of today' next to 'as of a specific date' (such as start of year or pay period end).",
  2,"w","reports calc date history","LVD").D([
  "Only works on effective-dated fields.",
  "Ask whether the business wants the date to be a fixed date, a prompt, or another date field on the worker."
]);

E("rp","Calculated Field 3-Question Method",
  "A simple way for non-programmers to pick the right calculated field without memorizing jargon: (1) Where am I standing? (2) Where does the answer live & is it 1-to-1 or 1-to-many? (3) What do I need to do with it?",
  "Standing on Case, need Worker's active Additional Jobs: build EMI on Worker first, then LRV on Case to pull it in.",
  "Always build multi-hop calculated fields inside-out: build on the target card first, then hop back to your report's Primary Business Object.",
  1,"w","reports calc pbo lrv emi esi ari","which calculated field").D([
  "Same card: True/False, Evaluate Expression, Format Date, Concatenate Text, Substring Text.",
  "1-to-1 hop: Lookup Related Value (LRV).",
  "For a list, use EMI to filter, ESI to pick one or ARI to collect distinct linked records.",
  "For a number, use Count Related Instances to count records or Sum Related Instances to add amounts.",
  "Try the interactive 'Which Calculated Field Do I Need?' helper in the Labs tab."
]);

/* ---------- Object Transporter (OX) & Customer Central (tl / dl / sc) ---------- */
E("tl","Customer Central",
  "A separate Workday management tenant where migration tools like Object Transporter (OX) live and run.",
  "Log in to Customer Central to push a tested configuration package from Sandbox up to Production.",
  "You do not run OX from inside Sandbox or Production directly—you open Customer Central, pick your source and target tenants, and run the migration there.",
  2,"w","tools migration ox tenant").D([
  "Your Customer Central username must match your username in the source and target tenants.",
  "Source and target tenants need the OX for Non-Implementers and Special OX Web Services security domains."
]);

E("tl","OX Configuration Package",
  "A bundle of chosen configuration objects (and their dependencies) created in the Source Tenant with Create Configuration Package so Object Transporter can move them together.",
  "A package bundling INT_001_Worker_Export, CR_Active_Workers, and its calculated fields (well under the 300-instance limit).",
  "For 1 item, use Related Actions -> Instance -> Migrate with Object Transporter. For multiple items, use Create Configuration Package (or Instance -> Add Instance to Configuration Package, reviewed with View Configuration Package).",
  2,"w","tools migration ox package","configuration package, Create Configuration Package").D([
  "Limit: up to 300 instances per package (plus automatically pulled dependencies) for types in the Object Transporter Supported Objects (OX) report.",
  "When migrating integrations, click Add Implementation Type(s) to include Custom Reports and Business Process Definitions as separate types.",
  "Effective dates: if prompted, click Set Effective Date Strategy (default 01/01/1900). Future effective dates cannot be migrated.",
  "Moves configuration only—never workers, payroll results, or missing reference data like Locations."
]);

E("tl","OX 4-Stage Migration Workflow",
  "The four read-only safety gates and final execution in Object Transporter: Error Check, Prerequisites Check, Pre-Migration Diff, and Start Migration & Validation.",
  "At View Diff Report, CR_Active_Workers shows orange (Modified) because Production had a hotfix—you inspect View Attribute Diff before deciding.",
  "Nothing changes in your Target Tenant until the very last button (Start Migration). Every screen before that is purely a read-only safety check.",
  2,"w","tools migration ox diff","Pre-Check Migration, Pre-Migration Diff, View Diff Report").D([
  "Gate 1 (Error Check): Read-only scan; blocking errors stop on View Errors until fixed in Source.",
  "Gate 2 (Prerequisites Check): Click View Pre-Migration Check Report to fix missing target instances or mismatched Reference IDs (or map them with Map Instance -> Rescan Target).",
  "Gate 3 (Pre-Migration Diff): View Diff Report groups objects into New (blue), Modified (orange), No Change (gray), and Excluded.",
  "Gate 4 (Start Migration & Validation): Click Proceed with Migration -> Start Migration. Modified objects overwrite target—except security policies, which Merge by default (vs Override or Manual Selection)."
]);

E("tl","Tailored Loading (Map Instance)",
  "An Object Transporter feature on the Pre-Migration Check Report that maps a missing prerequisite in Source to a compatible existing instance in Target without leaving OX.",
  "Location: Singapore-HQ is missing a Reference ID match in Production -> click Map Instance -> enter target Reference ID -> Search -> Apply Mapping -> Rescan Target.",
  "Use Tailored Loading when the target already has a compatible instance (same implementation type) under a different Reference ID.",
  3,"w","tools migration ox prerequisites reference id","Map Instance, Tailored Loading");

E("tl","External Change Request ID",
  "An optional field on an OX migration or configuration package where you enter your ticket or change request number (such as a ServiceNow or Jira ID).",
  "Enter CHG004218 when running Create Configuration Package so Customer Central logs link directly to your approved change ticket.",
  "Always fill this in for Production migrations so auditors can trace every OX run back to an approved ticket.",
  3,"w","tools migration ox audit ticket","Change Request ID");

E("tl","Manage Modified Instances & View Attribute Diff",
  "OX tools on the Modified (orange) tab of View Diff Report that show exact field-by-field differences (Change, Addition, Removal) and let you exclude items you do not want to overwrite.",
  "Developer changed CR_Active_Workers in Sandbox while an admin hotfixed a filter in Production. Click View Dependencies and View Attribute Diff, then exclude via Manage Modified Instances or reconcile first.",
  "Once you uncheck an item in Manage Modified Instances and click Save Changes, you cannot re-check it in the same run—start a new migration if you change your mind.",
  3,"w","tools migration ox diff","View Attribute Diff, Manage Modified Instances");

E("tl","Production Tenant Session",
  "A time-limited (30-day) authorization opened via the My Tenant Session task in Customer Central, required before you can migrate packages into Production.",
  "In Customer Central, run My Tenant Session -> select Production -> click Open Session -> sign in to Production -> click Allow.",
  "The session stays active for 30 days and closes automatically if the Production account is locked or disabled.",
  3,"w","tools migration ox security","My Tenant Session");

E("tl","Maintain Reference IDs & Integration IDs Report",
  "The report (Integration IDs) and task (Maintain Reference IDs) used to check and align Reference IDs across tenants before migrating.",
  "Both Sandbox and Production have 'Finance Division', but with different Reference IDs—align them before your first OX migration so OX does not treat them as two different objects.",
  "OX matches objects by Reference ID + Type. Aligning Reference IDs before the first migration prevents duplicate objects and prerequisite failures.",
  2,"w","tools migration ox reference id","Integration IDs report, Maintain Reference IDs");

E("sc","PGP & X.509 Key Migration Rules",
  "Workday rules for moving cryptographic keys across tenants: PGP private keys never migrate, whereas X.509 keys use a dedicated migration task.",
  "Create PGP key pairs in Production and let tenant refresh copy them down to Sandbox; move X.509 keys with Migrate X.509 Private Key Pair.",
  "When planning an integration go-live, always create the ISU, ISSG, and PGP keys in the target tenant ahead of time—do not expect OX to carry PGP private keys.",
  3,"w","security migration ox pgp key","Migrate X.509 Private Key Pair");

E("dl","OX vs. Change Tracker vs. Configuration Extract",
  "Three Workday migration/backup tools with different jobs: OX moves isolated changes up with dependencies; Change Tracker groups project work by user and date; Configuration Extracts (.dat) save offline backups across a refresh.",
  "Save in-progress Sandbox work as a .dat Configuration Extract before Friday's refresh, reload it Monday, then use OX to move it to Production.",
  "A Configuration Extract (.dat) cannot be loaded directly into Production—always reload into Sandbox or Implementation first, then migrate up with OX.",
  2,"w","migration ox refresh extract",".dat extract").D([
  "Object Transporter (OX): best for isolated changes; automatically pulls dependencies.",
  "Configuration Change Tracker: captures changes by user and time window, but does NOT auto-add missing dependencies.",
  "Configuration Extract (.dat): offline backup to survive a Sandbox refresh."
]);

E("dl","Tenant Compare & Post Migration Report",
  "Workday validation reports run right after Start Migration finishes: View Post Migration Report (retained by Workday for 2 years) and optional Run Tenant Compare.",
  "Click View Post Migration Report right after Production go-live, then spot-check CR_Active_Workers and INT_001_Worker_Export in Production.",
  "Always save the Post Migration Report output in your change ticket as deployment evidence.",
  3,"w","migration ox validation","Post Migration report, Tenant Compare, View Post Migration Report");

/* ---------- Playbooks for Calculated Fields & OX ---------- */
P({area:"Reports and calculated fields",
  title:"How do I pick the right Calculated Field? (3-question method)",
  sym:"You need a value on a report or integration, and you are not sure whether to use a lookup, a list, a count, a total or a yes-or-no rule.",
  may:["The field already lives on your Primary Business Object (no hop needed)","The field lives 1 hop away on a 1-to-1 related card (needs LRV)","The answer comes from a list. Decide whether you need one item, several items, a count or a total.","The field is 2 hops away, like Case to Worker to Additional Jobs (needs inside-out building)"],
  check:[
    "Question 1 — Where am I standing? Check your report's Primary Business Object (PBO), such as Worker or Case.",
    "Question 2 — Where does the answer live, and how many answers could exist? Same card, 1-to-1 linked card, or 1-to-many list?",
    "Question 3 — What do I need to do with it? Grab as-is (LRV), filter a list (EMI), pick 1 winner (ESI), collect distinct linked records (ARI), count records (Count Related Instances), add amounts (Sum Related Instances), Yes/No check (T/F), If/Else (T/F + Evaluate Expression), or reshape text/date (Format Date, Concatenate, Substring).",
    "Multi-hop rule (example: PBO = Case #C-401, need Priya E1001's active Additional Jobs): build inside-out! First build a T/F filter + EMI (or ESI for 1 winner) on Worker. Then build an LRV on Case with Lookup Field = Worker and Return Value = your Worker EMI/ESI field.",
    "Test the new field on 2–3 dummy workers (including one with 0 rows and one with 2+ rows) and check blank results for missing security access."
  ],
  evid:["Primary Business Object name","Exact chain of fields (e.g., Case -> Worker -> Additional Jobs)","Dummy worker IDs tested (0 rows, 1 row, 2+ rows)"],
  who:"Your reporting lead or Workday security admin (if the calculated field returns blank for an ISU).",
  dont:"Do not try to hop across a 1-to-many list with LRV alone, and do not guess field names—check Business Object Details first.",
  tags:"calculated field lrv emi esi ari evaluate expression true false pbo rbo case worker additional jobs"
});

P({area:"How do I...",
  title:"How do I migrate an integration safely with Object Transporter (OX)?",
  sym:"Your integration, custom report, and calculated fields are tested in Sandbox, and you need to move them up to Production.",
  may:["Missing prerequisite data (such as a Location) in the target tenant","Mismatched Reference IDs between Sandbox and Production","A parallel Production hotfix on the same report (Modified collision)","ISU, ISSG, or PGP private keys not yet created in Production"],
  check:[
    "Pre-flight 1 — Confirm supported path: Implementation -> Sandbox -> Production (never Implementation directly to Production).",
    "Pre-flight 2 — If moving into Production, open Customer Central -> run My Tenant Session -> select Production -> Open Session -> sign in -> click Allow (active 30 days).",
    "Pre-flight 3 — Verify target prerequisites first: ISU, ISSG, missing Locations/reference data, aligned Reference IDs (Integration IDs + Maintain Reference IDs), and PGP private keys (create in Production and refresh down).",
    "Step 1 (Pack in Source): Run Create Configuration Package (up to 300 instances, optional External Change Request ID) and add Custom Reports and Business Process Definitions as separate Implementation Types—or for 1 item, click Related Actions -> Instance -> Migrate with Object Transporter.",
    "Step 2–4 (Launch & Gates 1–2): Click Migrate in Customer Central. Click Refresh on the read-only status screen. Fix any View Errors; if View Pre-Migration Check Report flags missing prerequisites, either create them in Target or use Tailored Loading (Map Instance -> Search -> Apply Mapping -> Rescan Target).",
    "Step 5–6 (Diff & Safety): If prompted, set Effective Date Strategy (no future dates) and confirm security policies stay on Merge (default). Click View Diff Report: inspect Blue (New), Gray (No Change), and every Orange (Modified) item with View Dependencies and View Attribute Diff. Use Manage Modified Instances -> Save Changes to exclude unwanted overwrites.",
    "Step 7 (Execute & Verify): Click Proceed with Migration -> Start Migration (the first and only moment Target changes). Click View Post Migration Report (saved 2 years), optionally Run Tenant Compare, and spot-check in Target."
  ],
  evid:["OX package name, External Change Request ID, and instance count","View Diff Report screenshot (especially Orange Modified items)","View Post Migration Report output (kept 2 years)"],
  who:"Your Workday tenant administrator (for Customer Central access, OX security domains, and 30-day Production Tenant Session) and change lead.",
  dont:"Do not blindly overwrite orange Modified objects without checking View Attribute Diff, and never try to load a .dat Configuration Extract directly into Production.",
  tags:"object transporter ox customer central migration sandbox production reference id pre-migration diff tailored loading map instance my tenant session"
});

/* ---------- Quiz: Chapter 1 (pc) + Calculated Fields (rp) + OX (tl/dl) ---------- */
Q({part:"pc",q:"Why should you avoid opening a CSV file directly in Excel before checking it?",o:["Excel deletes the file","Excel can strip leading zeros (like 00123 -> 123) and reformat dates","CSV files cannot open in Excel","Excel encrypts the file"],a:1,w:"Excel guesses formats and often strips leading zeros or changes YYYY-MM-DD dates. Open CSVs in a plain text editor or import as text."});
Q({part:"pc",q:"Which file extension is a plain text comma-separated table?",o:[".pdf",".csv",".pptx",".exe"],a:1,w:".csv stands for Comma-Separated Values—a plain text table."});
Q({part:"pc",q:"What is the safest way to share an example of a data problem in team chat?",o:["Paste real employee names and national IDs","Use made-up dummy data like E1001 and Priya","Attach the full payroll file","Send your password so they can look"],a:1,w:"Never share real employee PII or passwords in chat. Use dummy data like E1001 and Priya."});
Q({part:"pc",q:"What does a file path like C:\\Projects\\feeds\\workers.csv tell you?",o:["The exact folder location of the file on your computer","The password for the file","The number of rows in the file","The internet address of Workday"],a:0,w:"A file path is the exact folder address where a file lives on your computer."});
Q({part:"pc",q:"Why do teams prefer UTF-8 encoding for integration text files?",o:["It makes files smaller than ZIP","It preserves accented letters and non-English names like José without garbling them","It locks the file with a password","It only works on Windows"],a:1,w:"UTF-8 handles international characters cleanly so names do not turn into strange symbols."});

Q({part:"rp",q:"Standing on Worker, you want the Worker's Manager's Email (1-to-1 link). Which Calculated Field do you pick?",o:["Lookup Related Value (LRV)","Extract Multi-Instance (EMI)","Aggregate Related Instances (ARI)","Format Date"],a:0,w:"Each worker has one direct manager (1-to-1), so Lookup Related Value (LRV) hops to Manager and grabs Email."});
Q({part:"rp",q:"You want ONLY the single most recent promotion from a Worker's Job History (1-to-many list). Which Calculated Field do you pick?",o:["Lookup Related Value (LRV)","Extract Single Instance (ESI)","Concatenate Text","Aggregate Related Instances (ARI)"],a:1,w:"Extract Single Instance (ESI) filters and sorts a 1-to-many list to return one single winner."});
Q({part:"rp",q:"You want to count how many active dependents a Worker has. Which Calculated Field do you pick?",o:["Count Related Instances","Aggregate Related Instances (ARI)","Sum Related Instances","Lookup Related Value (LRV)"],a:0,w:"Count Related Instances counts the dependents that meet the active rule and are visible to the running account. Aggregate Related Instances returns a list of distinct linked records."});
Q({part:"rp",q:"Your report's Primary Business Object is Case, and you need the Worker's active Additional Jobs. How do you build it?",o:["Build an EMI on Worker first, then an LRV on Case to pull that field from Worker","Use one LRV directly from Case to Additional Jobs","Use Format Date on Case","Delete the Primary Business Object"],a:0,w:"Always build multi-hop Calculated Fields inside-out: build the helper (EMI) on Worker first, then hop from Case to Worker with LRV."});

Q({part:"tl",q:"Which tenant migration path is NOT supported by Object Transporter (OX)?",o:["Implementation to Sandbox","Sandbox to Production","Implementation directly to Production","Sandbox to Preview"],a:2,w:"Workday does not allow migrating directly from Implementation to Production—changes must go through Sandbox first."});
Q({part:"tl",q:"During an OX migration, what happens by default to Modified objects in the target tenant?",o:["Nothing changes","Modified objects overwrite the target, except security policies which merge by default","Everything is deleted","Workday emails every employee"],a:1,w:"Modified objects overwrite the target—except security policies, which merge by default unless you switch them to overwrite."});
Q({part:"tl",q:"How should you handle PGP private keys when moving an integration to Production?",o:["Put the PGP private key in an OX package","Create PGP private keys in Production and let tenant refresh copy them down","Email the private key to the vendor","Save it in a .csv file"],a:1,w:"PGP private keys never migrate via OX. Create them in Production and refresh down to non-Production tenants."});
Q({part:"dl",q:"Can you load a Configuration Extract (.dat) directly into Production?",o:["Yes, anytime","No—reload it into Sandbox or Implementation first, then migrate up with Object Transporter","Only on weekends","Only for payroll files"],a:1,w:"Configuration Extracts (.dat) are offline backups to survive refreshes; they cannot be loaded directly into Production."});
Q({part:"tl",q:"During an Object Transporter (OX) migration, when does your Target Tenant actually change?",o:["As soon as you click Migrate in Customer Central","Only when you click Start Migration at the very end","During View Diff Report","When you create the Configuration Package"],a:1,w:"Every pre-migration screen (Error Check, Prerequisites, View Diff Report) is read-only. Target changes only when you click Start Migration."});
Q({part:"tl",q:"On the Pre-Migration Check Report, what does clicking Map Instance (Tailored Loading) do?",o:["Deletes the object from Sandbox","Maps a missing prerequisite to a compatible existing instance in Target by Reference ID","Skips security checks","Refreshes Production down to Sandbox"],a:1,w:"Tailored Loading lets you map a missing prerequisite to a compatible target instance right inside OX, then click Rescan Target."});
})();
