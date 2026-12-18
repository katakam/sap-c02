/* Hand-crafted deep reasoning (Why use this, Why not another option, What if we don't, Real-world scenario) for core Workday & Integration terms. */
(function(){
var R=BOOK.R;

/* ---------- Integration Tools ---------- */
R("EIB",{
  why:"Fastest no-code way to handle a simple 1-source outbound export or a bulk Excel upload into Workday.",
  alt:"Why not Core Connector? EIB has no built-in Transaction Log change detection. Why not Workday Studio? Studio takes 5x longer to build and maintain for a simple single-source job.",
  risk:"Using an EIB for a complex multi-source or delta-heavy feed leads to brittle workarounds; using Studio for a simple Excel load wastes weeks.",
  scn:"HR needs to update Cost Centers for 120 workers before month-end. You generate the Inbound EIB spreadsheet template, test with Validate Only in Sandbox, and load cleanly."
});
R("Outbound EIB",{
  why:"Exports a web-service-enabled Custom Report straight to SFTP/HTTPS/email with minimal setup and zero code.",
  alt:"Why not Core Connector? Pick Outbound EIB when you want a simple full-file report export and don't need built-in Transaction Log deltas. Why not RaaS alone? RaaS waits for the vendor to pull; Outbound EIB pushes on a schedule.",
  risk:"Forgetting to enable the Custom Report as a Web Service or forgetting ISSG field access causes empty files or blank columns.",
  scn:"An office badge vendor wants a nightly full CSV of active employees. You build an Advanced Custom Report, enable RaaS, attach it to an Outbound EIB, and schedule SFTP delivery at 02:10."
});
R("Inbound EIB",{
  why:"Safely bulk-loads hundreds or thousands of HR/Finance updates from Workday's official Excel template instead of clicking one worker at a time.",
  alt:"Why not manual data entry? Typing 500 salary changes by hand causes typos and takes days. Why not Studio? Studio is overkill when Workday already provides a Web Service Spreadsheet Template.",
  risk:"Skipping Sandbox Validate Only or using wrong Reference IDs can half-load bad data into Production, requiring Mass Cancel / Mass Rescind.",
  scn:"Finance hands you 250 bonus payouts for Priya (E1001) and peers. You test in Sandbox with Load Error Limit = 10, fix 3 bad Reference IDs from the Messages tab, then get approval for Production."
});
R("Core Connector",{
  why:"Workday-maintained, prebuilt bridge with built-in Change Detection, Eligibility, Integration Maps, and Field Overrides—configured with clicks, not code.",
  alt:"Why not Outbound EIB? EIB cannot track Transaction Log deltas out of the box. Why not Studio? Workday maintains Core Connector templates across twice-yearly releases for you.",
  risk:"Reinventing a standard worker feed in Studio creates heavy maintenance every March and September release.",
  scn:"A learning vendor wants nightly updates whenever Priya (E1001) is hired, changes job, or leaves. Core Connector: Worker handles it with zero custom code."
});
R("Core Connector: Worker",{
  why:"The standard Workday connector for sending worker hires, job changes, and terminations to downstream systems (IT/AD, learning, time, benefits).",
  alt:"Why not an Outbound EIB on Worker? Outbound EIB sends everyone every night; Core Connector: Worker watches the Transaction Log and sends only who changed.",
  risk:"Leaving Include Multiple Positions unchecked drops Priya's Additional Jobs; misconfiguring Eligibility silently omits whole countries.",
  scn:"IT provisioning needs new hires and terminations every 4 hours so laptops and emails are created/revoked automatically. Core Connector: Worker + Transaction Log delivers only changes."
});
R("Document Transformation",{
  why:"Turns a Core Connector's standard Workday XML into the exact CSV, pipe-delimited, or fixed-width file a vendor demands using XSLT + ETV/XTT.",
  alt:"Why not ask the vendor to read raw Workday XML? Most payroll and benefits vendors only accept strict flat files. Why not Studio? DT pairs directly with Core Connectors with far less overhead.",
  risk:"Workday does NOT validate your XSLT logic—an untested XSLT can output empty columns or crash on large files (memory can reach 10x input size).",
  scn:"Core Connector: Worker outputs nested XML, but the benefits vendor demands pipe-delimited text with YYYYMMDD dates. Document Transformation reshapes it cleanly before SFTP."
});
R("Workday Studio",{
  why:"Handles complex, multi-source, multi-step integrations (combining several web services, custom branching, error recovery) inside the Workday cloud.",
  alt:"Why not EIB or Core Connector? Choose Studio ONLY when EIB, Core Connector + DT, and Workday Orchestrate cannot meet the requirement—Studio requires Eclipse development and specialized support.",
  risk:"Building everything in Studio slows delivery, increases support cost, and risks hitting runtime limits (2 hours / 12 GB) if poorly designed.",
  scn:"A bank reconciliation requires calling 3 SOAP services, merging 2 vendor files, and posting conditional journal entries. Studio is the right tool."
});
R("RaaS (Report as a Service)",{
  why:"Turns any Advanced or Search Custom Report into a live web URL so an Outbound EIB or external app can pull fresh Workday data on demand (up to 2 GB).",
  alt:"Why not manually export Excel every morning? Manual downloads break automation and risk human error. Why not SOAP Get_Workers? RaaS lets you pick exact custom columns and Calculated Fields easily.",
  risk:"Forgetting clean XML Aliases breaks downstream parsers; missing ISSG access on a Calculated Field causes silent blank values.",
  scn:"Your analytics warehouse pulls active headcount every night at 01:10 via a RaaS JSON/XML URL using an OAuth 2.0 API client."
});

/* ---------- Calculated Fields ---------- */
R("Calculated field",{
  why:"Lets you compute, filter, hop across linked objects, or reformat values right inside Workday reports and integrations without writing code.",
  alt:"Why not fix values in Excel after downloading? Manual Excel edits break automated schedules. Why not put all logic in XSLT? Doing lookups in Calculated Fields keeps XSLT simple and reusable across reports.",
  risk:"Missing ISSG domain security on a Calculated Field returns silent blanks (not an error!), and overly nested CFs slow down large reports.",
  scn:"A vendor requires Priya's (E1001) Manager Email and YYYYMMDD Hire Date. Two Calculated Fields (LRV + Format Date) deliver both automatically."
});
R("Lookup Related Value (LRV)",{
  why:"Steps across a 1-to-1 link from your Primary Business Object onto a related card and grabs one field from it.",
  alt:"Why not EMI or ESI? EMI/ESI are for 1-to-many lists; LRV is the simplest, fastest choice when each record has exactly ONE related match (like Worker -> Manager).",
  risk:"A lookup needs a single linked record. If you start with a list, use Extract Single Instance to choose one by an agreed rule.",
  scn:"Your report stands on Case (#C-401). You use LRV (Lookup Field = Worker) to pull Priya's Work Email onto every Case row."
});
R("Extract Multi-Instance (EMI)",{
  why:"Filters a 1-to-many list (like Additional Jobs or Dependents) down to only the rows matching your True/False rule, keeping it as a list.",
  alt:"Use Extract Single Instance to choose one record. Use Aggregate Related Instances to collect distinct records linked from other items.",
  risk:"Skipping EMI sends terminated or inactive rows (like old Additional Jobs) to the vendor.",
  scn:"Priya (E1001) holds 2 active Additional Jobs and 1 ended job. EMI with 'Status = Active' returns only her 2 active additional jobs."
});
R("Extract Single Instance (ESI)",{
  why:"Picks ONE single winner (latest, earliest, first, or last) from a 1-to-many list after filtering and sorting.",
  alt:"Extract Multi-Instance keeps matching items as a list. Aggregate Related Instances also returns a list, with repeated linked records removed.",
  risk:"Without ESI, a worker with 5 Job History rows either duplicates rows in your report or cannot be hopped further with LRV.",
  scn:"Payroll wants Priya's single most recent promotion date. ESI filters Job History for Promotions, sorts newest-first, and picks the 1st occurrence."
});
R("Aggregate Related Instances (ARI)",{
  why:"Collects each linked record once even if several items point to it.",
  alt:"Choose Count Related Instances for the number of matching records. Choose Sum Related Instances for a total amount.",
  risk:"Counting jobs and listing distinct job profiles answer different questions. Two jobs can share the same profile.",
  scn:"Priya’s team has three jobs. Two use Analyst and one uses Designer. The distinct profiles are Analyst and Designer."
});
R("Count Related Instances",{
  why:"Counts the related records that meet your rule and are visible to the running account.",
  alt:"Sum Related Instances adds amounts. Aggregate Related Instances builds a list of distinct linked records.",
  risk:"A condition belongs on the records being counted. Check what the running account can see before trusting a low count.",
  scn:"Priya’s test expense report has two meal lines and one taxi line. The count of meal lines is 2."
});
R("Sum Related Instances",{
  why:"Adds amounts across matching records, such as the meal lines on an expense report.",
  alt:"Count Related Instances tells you how many meals were claimed. The sum tells you how much they cost.",
  risk:"Use the same currency code for every amount in the sum. Check the selected amount field and its units.",
  scn:"Priya claims 12 and 18 Singapore dollars for meals. The total is 30 Singapore dollars."
});
R("Evaluate Expression",{
  why:"Implements If / Else-If / Else branching logic right inside a Calculated Field using True/False Conditions.",
  alt:"Why not hardcode If/Else rules inside XSLT? Keeping business logic in Evaluate Expression makes it visible and reusable in both Workday reports and Core Connectors.",
  risk:"Leaving the Default Value blank causes unexpected empty cells whenever none of the True/False conditions match.",
  scn:"If Priya's Country = Singapore return NRIC, else return National ID. A True/False Condition + Evaluate Expression handles every country cleanly."
});
R("True/False Condition",{
  why:"Creates a reusable Yes/No test that powers report filters, Core Connector Eligibility, EMI/ESI filters, and Evaluate Expression.",
  alt:"Why not repeat the same filter criteria manually on 6 different reports? One shared True/False Condition guarantees every report uses the exact same rule.",
  risk:"A tiny logic mistake (AND instead of OR) silently drops valid workers from Eligibility or includes contractors by accident.",
  scn:"You build CF_TF_Singapore_Employee (Country = SG AND Worker Type = Employee) and plug it straight into Core Connector Eligibility."
});

/* ---------- Object Transporter (OX) & Tenants ---------- */
R("Object Transporter",{
  why:"Moves only your chosen configuration objects (and their automatic dependencies) safely UP from Sandbox to Production through 4 read-only safety gates.",
  alt:"Why not rebuild changes manually in Production? Manual re-typing causes human typos and breaks audit trails. Why not load a .dat Configuration Extract into Production? Workday forbids loading .dat extracts directly into Production.",
  risk:"Blindly clicking past orange Modified items on View Diff Report overwrites Production hotfixes; forgetting ISU/ISSG or PGP keys in Production breaks go-live.",
  scn:"You test INT_001_Worker_Export and CR_Active_Workers in Sandbox, open a 30-day My Tenant Session in Customer Central, check View Diff Report, and click Start Migration."
});
R("Customer Central",{
  why:"Workday's dedicated central management tenant that hosts Object Transporter (OX) so you can safely compare and migrate across Sandbox, Implementation, and Production.",
  alt:"Why not migrate directly from inside Sandbox? Workday separates migration control into Customer Central so cross-tenant security, 30-day Production sessions, and audit logs stay tightly governed.",
  risk:"If your Customer Central username doesn't match your Source/Target tenant username, or lacks OX domains, migrations cannot start.",
  scn:"Before Friday's release, you log in to Customer Central, open My Tenant Session for Production, and launch Migrate with Object Transporter."
});
R("Tenant refresh",{
  why:"Copies live Production data and configuration DOWN into Sandbox so you can test new integrations against realistic, up-to-date setup.",
  alt:"Why not keep Sandbox untouched forever? Over months Sandbox drifts away from Production, so tests pass in Sandbox and fail in Production.",
  risk:"Refresh overwrites unsaved Sandbox work AND copies Production endpoints/schedules down—if you don't check endpoints, Edit Environment Restrictions, and email redirects, Sandbox can email real employees or send test files to real vendors!",
  scn:"Monday morning after a Sandbox refresh, you immediately verify test SFTP endpoints, email redirects, and reload your saved .dat Configuration Extract."
});
R("Configuration Extract",{
  why:"Saves your in-progress Sandbox work as an offline .dat backup file so it survives a Sandbox refresh.",
  alt:"Why not migrate unfinished work to Production with OX? Never push half-tested work into Production just to save it from a refresh.",
  risk:"Forgetting to save a Configuration Extract before Friday's refresh permanently wipes out weeks of unmigrated Sandbox build.",
  scn:"Your new report isn't ready for Production before Friday's refresh. You export a .dat extract Thursday evening and reload it into Sandbox Monday morning."
});

/* ---------- Security ---------- */
R("Integration System User (ISU)",{
  why:"A dedicated robot account used strictly by an integration—never tied to a human employee who could change roles, go on leave, or leave the company.",
  alt:"Why not run an integration under your own Workday login? The day you change teams or leave, every overnight payroll and benefits feed crashes at 02:00 AM.",
  risk:"Sharing one ISU across 10 integrations makes auditing impossible and gives every vendor far more data access than needed.",
  scn:"You create ISU_Payroll_Feed (no UI sign-in, password expiry exemption) and attach it to ISSG_Payroll_Feed with access only to payroll fields."
});
R("Integration System Security Group (ISSG)",{
  why:"Holds the exact, least-privilege Domain and Business Process permissions for an ISU—in Workday, permissions go on the group, never directly on the user.",
  alt:"Why not put an ISU in a human Role-Based or Admin User-Based group? Human groups have way too much access and fail security audits.",
  risk:"Forgetting to run Activate Pending Security Policy Changes leaves the ISSG with old permissions, causing 403 errors or silent blank columns.",
  scn:"Priya's Base Pay column comes out blank in the outbound file. You grant Get access on the Compensation domain to ISSG_Payroll_Feed and activate pending changes."
});
R("Activate Pending Security Policy Changes",{
  why:"Makes your security edits actually take effect—until you run this task, every Domain and Business Process permission change sits in draft mode.",
  alt:"There is no automatic activation—Workday intentionally batches edits so admins can review them with a comment before going live.",
  risk:"You spend 2 hours debugging why an ISU still gets 403 or blank fields, only to realize the security change was never activated.",
  scn:"After adding ISSG_Workers to the Worker Data domain in Sandbox, you run Activate Pending Security Policy Changes with your ticket number in the comment."
});
R("PGP / GPG",{
  why:"Encrypts sensitive employee/payroll files with the receiver's Public Key so only the receiver's Private Key can unlock them—even if someone steals the file off SFTP.",
  alt:"Why isn't SFTP alone enough? SFTP encrypts the file *while moving*, not while sitting at rest on a shared server. PGP protects the file itself end-to-end.",
  risk:"An expired PGP key breaks overnight runs; trying to migrate a PGP private key via OX fails (always create PGP keys in Production and refresh down).",
  scn:"Payroll sends Priya's salary and bank details to a bank SFTP. Workday encrypts the CSV with the bank's PGP public key so nobody else can read it."
});

/* ---------- HR, Dates & Payroll ---------- */
R("Effective date",{
  why:"Records the exact calendar date when an HR change (hire, transfer, pay raise) takes effect in real life—past, today, or future.",
  alt:"Why not just overwrite the worker's current record with no date? Overwriting destroys history, making retroactive pay and 'as-of 1 October' audits impossible.",
  risk:"Running a report with the wrong as-of Effective Date hides approved future-dated moves or shows the wrong division for last quarter.",
  scn:"Priya's transfer is approved on 10 Nov with Effective Date 01 Dec. Today's report still shows Data Team; an as-of 02 Dec report shows Payroll Team."
});
R("Entry moment",{
  why:"Records the exact timestamp when HR actually typed and completed a change—critical for catching back-dated (retro) changes entered late.",
  alt:"Why not filter delta integrations by Effective Date alone? If HR enters an October pay raise on 10 November, an Effective Date filter for November misses it completely!",
  risk:"Payroll misses late-entered back-dated raises or terminations, causing underpayments or paying people who already left.",
  scn:"On 10 Nov, HR enters Priya's raise effective 01 Oct. Core Connector's Entry Moment window spots it immediately because it was entered today."
});
R("PECI",{
  why:"Workday's full-stack Payroll Effective Change Interface—sends every effective-dated change in exact chronological order, including retroactive edits and rescinds.",
  alt:"Why not Payroll Interface (PI / PICOF)? PI is top-of-stack (sends only the final snapshot, losing mid-period history). Why not PECI for contractors? Contingent workers cannot join pay groups—use WECI instead.",
  risk:"Choosing PECI when the payroll vendor cannot process full-stack sequential changes breaks payroll loads.",
  scn:"Priya gets promoted on the 5th and changes bank account on the 12th. PECI sends both effective-dated events in sequence to the payroll vendor."
});
R("PICOF",{
  why:"The standard XML output file format produced by Workday Payroll Interface (PI)—not a separate product or 'the old PECI'.",
  alt:"Use PI (which outputs PICOF) when the payroll vendor only wants top-of-stack snapshots; use PECI when the vendor supports full-stack effective-dated history.",
  risk:"Confusing PICOF as a standalone tool in a vendor call causes misunderstanding over whether the integration is PI or PECI.",
  scn:"A regional payroll vendor says 'Send us PICOF'. You know they are asking for Workday Payroll Interface's standard output format."
});
R("WECI",{
  why:"Worker Effective Change Interface—sends effective-dated changes for Contingent Workers (contractors), who are excluded from PECI and PI.",
  alt:"Why not include contractors in PECI? Contingent workers do not belong to pay groups, so PECI/PI cannot extract them.",
  risk:"Assuming PECI covers contractors leaves all agency/contingent staff completely missing from downstream vendor feeds.",
  scn:"A company has 300 contractors paid through an external agency. You configure WECI for contractors while PECI handles regular employees."
});

/* ---------- Formats, Web & Delivery ---------- */
R("Reference ID",{
  why:"A human-readable Type + Value identifier (e.g. Employee_ID = E1001) that stays the same across Implementation, Sandbox, and Production.",
  alt:"Why not use Workday ID (WID)? A WID is a random 32-character database key that differs between Implementation and Production, breaking migrations and Inbound EIBs.",
  risk:"Mismatched Reference IDs between Sandbox and Production cause Object Transporter (OX) to fail Prerequisites Check or create duplicate objects.",
  scn:"Before your first OX migration, you run the Integration IDs report and align Reference IDs with Maintain Reference IDs so OX recognizes both tenants' objects as one."
});
R("SFTP",{
  why:"Secure File Transfer Protocol—the standard encrypted mailbox used by almost every Workday batch integration to drop off or pick up files.",
  alt:"Why not plain FTP or email attachments? Plain FTP sends passwords and salaries in cleartext; email is insecure, size-limited, and hard to automate reliably.",
  risk:"Forgetting to repoint SFTP endpoints after a Sandbox refresh sends fake test files straight to a live Production vendor!",
  scn:"Every night at 02:10, Workday delivers HCM_Workers_20261202_001.csv.pgp to the vendor's SFTP /inbound folder using SSH key authentication."
});
R("Process Monitor",{
  why:"Your first-stop live dashboard in Workday to see what integrations and background processes are running, stuck, completed, or failed.",
  alt:"Why not wait for the vendor to email you that the file is missing? Checking Process Monitor catches failures hours earlier.",
  risk:"Assuming 'Completed' means the vendor got the file—always click into the event and verify the Document Delivery child step too.",
  scn:"At 08:30 AM, payroll asks where the file is. You open Process Monitor, find Event #44891 ('Completed with Errors'), and check the Messages tab in 30 seconds."
});
R("Integration event",{
  why:"The complete audit record of one single integration run—holding its Status, Messages, Output Files, Audit Trail, and Delivery result.",
  alt:"Never rely on guesswork or verbal reports—the Integration Event is the single source of truth for every run.",
  risk:"Re-running a failed integration without reading its Integration Event first can duplicate vendor data or shift Last Successful Run.",
  scn:"You include Event ID #44891, its exact ERROR message, and DATA CHANGES AUDIT findings in your triage update—zero guesswork."
});
})();
