/* Ultra-Basic Computer & IT Foundations + Deep Workday Technical Terms — each with plain-English meaning, Why use this, Why not another option, What if we don't, and Real-world scenario. */
(function(){
var E=BOOK.E;

/* ---------- Ultra-Basic Computer & IT Foundations (pc, Start here) ---------- */
E("pc","Browser",
  "The program on your laptop or phone you open to visit websites—such as Google Chrome, Microsoft Edge, or Safari.",
  "Open Chrome, type your company's Workday link, and sign in.",
  "You do not install Workday onto your laptop—you simply open Workday inside your web browser, just like online banking.",
  1,"g","computer basics web browser","web browser,Chrome,Edge").R({
  why:"Lets you open Workday, email, and Jira from any company laptop without installing heavy programs.",
  alt:"Why not an installed desktop program? Installed software has to be updated on every single laptop; a browser always opens the latest version automatically.",
  risk:"Having Sandbox and Production open in two unmarked browser tabs is the #1 way beginners accidentally click in the wrong tenant.",
  scn:"Before testing Priya (E1001), you open Sandbox in one Chrome tab and bookmark it as 'TEST - SANDBOX' so you never confuse it with Production."
});

E("pc","Website",
  "A set of pages on the internet or company network that you visit in a browser using a web address (URL).",
  "https://impl.workday.com (test) or your company's payroll portal.",
  "Every cloud tool you hear about at work (Workday, ServiceNow, Jira, SharePoint) is simply a private website that requires a login.",
  1,"g","computer basics web","web app,portal").R({
  why:"Gives employees, HR, and IT one shared screen to view and update the exact same up-to-date information.",
  alt:"Why not email Excel files around? Five people end up with five different copies of the spreadsheet.",
  risk:"Typing the wrong web address (or clicking a fake link in an email) can land you on a phishing site or the wrong Workday tenant.",
  scn:"Always use your company's official bookmarks or single sign-on portal to open Workday instead of clicking links in unexpected emails."
});

E("pc","Server",
  "A powerful computer sitting in a secure, air-conditioned building (data center) that runs 24/7 to store files, run websites, or receive SFTP deliveries.",
  "The vendor's SFTP server where Workday drops the nightly payroll file at 02:10 AM.",
  "When someone says 'check the server' or 'the server is down', they simply mean the remote computer hosting that website or mailbox.",
  1,"g","computer basics server it","remote server,host").R({
  why:"Your laptop turns off when you close the lid; a server stays awake 24/7 so overnight integrations run even while everyone sleeps.",
  alt:"Why not run integrations on your personal laptop? If your laptop sleeps or loses Wi-Fi, payroll fails.",
  risk:"If a vendor changes their server address or SSH key without telling you, Workday's overnight delivery fails.",
  scn:"At 02:10 AM, Workday connects to the payroll vendor's SFTP server and drops Priya's payroll file automatically."
});

E("pc","Cloud",
  "A friendly name for running software and storing data on secure servers owned by a provider (like Workday, AWS, or Microsoft) over the internet instead of inside your office closet.",
  "Workday is a cloud HR system—you log in through Chrome and Workday handles all servers, backups, and upgrades.",
  "When people say 'in the cloud', just read it as 'on Workday's secure computers on the internet'.",
  1,"g","computer basics cloud saas","SaaS,the cloud").R({
  why:"Your company doesn't have to buy or repair physical computers, and Workday pushes new features twice a year automatically.",
  alt:"Why not old on-premise servers inside the office? Office servers require a whole hardware team, manual upgrades, and break during power outages.",
  risk:"Because Workday updates the cloud automatically (weekly maintenance + March/September releases), you must retest integrations in Sandbox Preview.",
  scn:"You build a Workday Studio integration on your laptop, then deploy it so it runs 24/7 inside the Workday cloud."
});

E("pc","Database",
  "A giant, organized, locked digital filing room where software stores millions of records (like employees, jobs, salaries, and history) so they can be searched in milliseconds.",
  "Workday's database stores Priya (E1001), her job, her manager, and every past promotion as linked index cards.",
  "You never open Workday's raw database directly—you read it safely through Reports, RaaS, Core Connectors, or APIs.",
  1,"g","computer basics database data","DB,data store").R({
  why:"Thousands of people can safely read and update records at the exact same second without corrupting files like a giant Excel sheet would.",
  alt:"Why not keep all 50,000 employees in one Excel file? Excel crashes, loses history, and lets anyone accidentally delete a column.",
  risk:"Because databases store linked cards (not flat tables), pulling data requires knowing which card links to which (PBO -> RBO).",
  scn:"HR hires Priya in Workday's database; overnight, your Core Connector reads that change and sends it to the payroll system's database."
});

E("pc","Software",
  "Any computer program or app built to do a job—from Notepad and Excel on your laptop to Workday and Payroll in the cloud.",
  "Workday (HR software), Excel (spreadsheet software), Chrome (browser software).",
  "Companies buy different software for different departments, which is the exact reason integrations exist: to connect them together.",
  1,"g","computer basics software app","application,program,app").R({
  why:"Each department picks specialized software (HR uses Workday, IT uses Active Directory, Finance uses ERP) so their team works efficiently.",
  alt:"Why doesn't one single app do everything? No single program is best at HR, local country payroll, building badges, and travel booking all at once.",
  risk:"When two software programs aren't connected by an integration, humans have to re-type the same data twice—creating typos and delays.",
  scn:"Your company uses Workday software for HR and a local vendor's software for Singapore payroll; your integration bridges the two."
});

E("pc","Login / Sign in",
  "Proving who you are to a website or system using a username, password, and usually a second code on your phone (MFA)—or for robots, an ISU + key/token.",
  "Humans sign in with SSO + phone MFA; integrations sign in as a robot account (ISU).",
  "Remember the golden rule: humans sign in as humans; integrations NEVER use a human login.",
  1,"g","computer basics login security","sign in,credentials,authentication").R({
  why:"Stops strangers from viewing private employee salaries and records who changed what in the audit trail.",
  alt:"Why not share one team login? Shared logins violate security audits and make it impossible to tell who changed Production.",
  risk:"Never type your password into chat, email, or a ticket—and never share MFA phone codes with anyone.",
  scn:"When an API returns 401 Unauthorized, it means the login (password, key, or expired token) was rejected before checking permissions."
});

/* ---------- Deep Workday Technical Terms ---------- */

E("tl","Workday Orchestrate",
  "Workday's visual, cloud-native workflow builder (inside Workday Extend / Integrations) that connects multiple APIs, approvals, and steps using drag-and-drop blocks instead of Eclipse-based Studio code.",
  "When Priya (E1001) is hired, call a background-check REST API, wait for the result, and update a Workday custom object automatically.",
  "Know it as Workday's modern visual alternative to heavy Workday Studio code for multi-step cloud automations.",
  2,"w","tools orchestrate studio api extend","Orchestration, Workday Orchestration").R({
  why:"Lets teams build multi-step API automations visually inside Workday without installing Eclipse or maintaining heavy Studio CLAR files.",
  alt:"Why not EIB or Core Connector? They cannot chain multiple REST API calls with branching logic. Why not Workday Studio? Studio is still needed for huge batch file processing or legacy SOAP assemblies, whereas Orchestrate shines for lightweight API-driven workflows (requires Extend/Orchestrate licensing).",
  risk:"If you build a simple multi-API workflow in Studio when Orchestrate is licensed, it takes longer to build and is harder for admins to read.",
  scn:"HR wants a real-time Slack notification plus an IT ticket created whenever a new hire completes onboarding. Orchestrate chains both REST calls cleanly."
});

E("hr","Custom Object",
  "An extra mini-card your company adds onto a Workday Business Object (like Worker or Position) to store fields that Workday does not provide out of the box.",
  "Add a 'T-Shirt Size' or 'Parking Pass Number' Custom Object onto Priya's (E1001) Worker card.",
  "Always check if a delivered Workday field exists first; only create a Custom Object when no standard field fits.",
  2,"w","objects custom object hcm reports","Custom Objects").R({
  why:"Lets you store company-specific data cleanly inside Workday so reports, Calculated Fields, and integrations can read it like any normal field.",
  alt:"Why not reuse an unrelated delivered field (like stuffing Parking Pass into 'Comment')? Reusing random fields breaks standard reports, confuses HR, and fails audits.",
  risk:"Without a Custom Object, teams track extra data in rogue Excel sheets outside Workday, causing out-of-sync integrations.",
  scn:"A facilities vendor needs every employee's Building Access Tier. You create a Custom Object on Worker, grant the ISSG access, and expose it on your Core Connector."
});

E("hr","Condition Rule",
  "A reusable Yes/No (True/False) rule attached to a Business Process step to decide whether that step should run or be skipped.",
  "On Compensation Change, run the CFO Approval step ONLY if Salary Increase >= 10%.",
  "When someone asks 'Why did Priya's transfer skip HR approval?', check the Condition Rule on that Business Process step.",
  2,"w","bp condition rule hcm","Entry Condition, Validation Rule").R({
  why:"Keeps one clean Business Process definition that automatically routes approvals differently for different countries, job levels, or amounts.",
  alt:"Why not build 10 separate Business Processes? Maintaining separate copies causes drift whenever policy changes.",
  risk:"A wrong Condition Rule either skips required approvals (audit violation) or sends approvals to the wrong person and stalls hires.",
  scn:"Priya (E1001) gets a 3% merit raise. The Condition Rule checks 'Increase >= 10% -> False', so it skips CFO approval and completes on time for payroll."
});

E("sc","Business Process Security Policy",
  "The security rulebook that decides which Security Groups can start, approve, view, cancel, or rescind a specific Business Process (like Hire or Change Job).",
  "Allow HR Partner to initiate Hire Employee, and allow ISSG_Onboarding to run it via an Inbound EIB.",
  "Remember the split: Domain Security Policy controls data & reports; Business Process Security Policy controls actions & workflows.",
  2,"w","security bp policy issg","BP Security Policy").R({
  why:"Separates 'who can see a field' from 'who can actually hire, terminate, or change pay' so integrations only trigger approved processes.",
  alt:"Why not just grant Domain Security? Even with Domain access, an Inbound EIB will fail if its ISSG is not allowed to initiate the Business Process.",
  risk:"Inbound EIBs fail with permission errors, or worse, an over-privileged account can accidentally trigger or rescind live HR events.",
  scn:"Your Inbound EIB for Change Cost Center fails in Sandbox with 'Not authorized to initiate'. Adding the ISSG to the Business Process Security Policy (and activating pending changes) fixes it."
});

E("sc","Role-Based Security Group",
  "A security group where permissions automatically follow a person's job role on an organization (like Manager or HR Partner) instead of being tied to their name.",
  "When Priya (E1001) is promoted to Manager of Data Team, she automatically gets Manager permissions for Data Team—and loses them if she leaves the role.",
  "Great for humans (Managers, HR Partners); NEVER used for integrations (integrations use ISSG).",
  2,"w","security group role based","RBSG").R({
  why:"Zero manual cleanup—when someone changes jobs or leaves the company, their access updates automatically.",
  alt:"Why not User-Based Security Group? User-Based groups must be updated manually every time someone changes teams, which creates security leaks.",
  risk:"Using User-Based groups for managers leaves former managers able to view their old team's salaries.",
  scn:"Priya moves from Finance to Technology. Because her Manager access is Role-Based, she immediately sees Technology workers and loses access to Finance."
});

E("sc","User-Based Security Group",
  "A security group where an admin manually adds specific named human accounts (such as Workday System Administrators or Security Admins).",
  "Add two named IT admins to the 'Security Administrator' User-Based Security Group.",
  "Used only for small, named admin teams—never assign an Integration System User (ISU) to a User-Based group; use an ISSG instead.",
  2,"w","security group user based","UBSG").R({
  why:"Simple and explicit for a tiny handful of tenant-wide administrators whose access does not depend on an org tree.",
  alt:"Why not Role-Based? Tenant-wide admins do not sit on a single supervisory org. Why not ISSG? ISSGs are strictly for robot ISU accounts, not humans.",
  risk:"Putting regular employees in User-Based groups creates permission creep because access stays even after they switch departments.",
  scn:"During an audit, security reviews the 3 named people in the Tenant Admin User-Based group—easy to verify because it is kept tiny."
});

E("tl","Sequence Generator",
  "A Workday naming tool that automatically builds a unique file name on every integration run using a fixed prefix, the date, and a counter (001, 002, 003).",
  "HCM_Workers_20261202_001.csv, then _002.csv on the next run.",
  "Once a Sequence Generator is attached to an integration, Workday ignores the plain static output filename.",
  2,"w","tools delivery filename sequence","file name sequence").R({
  why:"Prevents today's file from overwriting yesterday's file on the vendor's SFTP server and makes every run easy to trace.",
  alt:"Why not a static file name like workers.csv? If the vendor is 5 minutes late picking up yesterday's file, today's run overwrites it and data is lost forever.",
  risk:"Overwritten vendor files, duplicate file rejections, or inability to tell which run produced a bad file.",
  scn:"After a Sandbox refresh, you check the Sequence Generator counter so Sandbox test files don't collide with Production numbering."
});

E("tl","Document Tag",
  "A label stamped onto an integration's output file (such as 'Deliverable') that tells Document Transformation or Document Delivery which exact file to pick up.",
  "Core Connector outputs 5 files (XML + 4 audit files); only the XML file has the tag picked up by Document Transformation.",
  "If a Delivery step says 'No document found to deliver', check whether the Document Tag matches.",
  2,"w","tools delivery dt xslt tag","Document Tags").R({
  why:"An integration creates multiple files (XML, logs, audit files)—the Document Tag guarantees only the intended vendor file gets transformed and sent.",
  alt:"Why not deliver every output file? You would accidentally send internal DIAGNOSTIC AUDIT and SCHEMA XSD files to the vendor's SFTP server.",
  risk:"Either nothing gets delivered (wrong tag) or internal diagnostic files leak to the external vendor.",
  scn:"You attach a new XSLT in Document Transformation, but SFTP sends nothing. Checking the Document Tag reveals a typo between the DT output tag and the Delivery tag."
});

E("rp","Data Source Filter",
  "A built-in pre-filter you pick on a Custom Report's Data Source (such as 'Active Workers') that trims the population BEFORE your report's own filter runs.",
  "Use Data Source 'All Active and Terminated Workers' with Data Source Filter 'Active Workers on Effective Date'.",
  "Always pick the narrowest Data Source Filter that fits—it makes reports and Outbound EIBs dramatically faster.",
  2,"w","reports filter performance data source","DSF").R({
  why:"Workday's Data Source Filters are indexed and optimized—filtering 50,000 terminated workers out early prevents report timeouts.",
  alt:"Why not leave the Data Source wide open and filter everything on the Filter tab? Filtering on the Filter tab forces Workday to load every row into memory first, causing slow runs or RaaS timeouts.",
  risk:"Slow reports, RaaS timeouts, or hitting the 2 GB RaaS response limit on large tenants.",
  scn:"An Outbound EIB times out every morning. Switching from an unfiltered Data Source to a targeted Data Source Filter cuts runtime from 18 minutes to 40 seconds."
});

E("sc","Contextual Security",
  "Security that changes what you can see based on your relationship to the record—for example, a manager sees only their own direct reports, not the whole company.",
  "Priya (Manager) runs a Worker report and sees only her 8 team members, while HR Admin runs the exact same report and sees 5,000 workers.",
  "Important for integrations: use an Unconstrained ISSG when an integration must see the whole company, and note that Core Connector's Worker Data Initialization Service does not use contextual security.",
  3,"w","security contextual issg","constrained vs unconstrained").R({
  why:"Lets one single report serve hundreds of managers safely—each person only sees the workers they are authorized to manage.",
  alt:"Why not build a separate report per department? Maintaining 50 copies of the same report is impossible.",
  risk:"Giving an integration a Constrained group by mistake causes it to silently output only a tiny slice of workers (or 0 rows).",
  scn:"An outbound feed suddenly outputs only 12 workers instead of 4,000. Checking the ISSG shows it was created as Constrained to one org instead of Unconstrained."
});

E("hr","Custom Organization",
  "A company-defined grouping (like Division, Line of Business, Brand, or Project) created when Workday's standard organizations (Supervisory, Cost Center, Company, Location) don't match your business structure.",
  "Group workers under Custom Organization 'Digital Banking Division' across multiple Cost Centers.",
  "When someone says 'Send the employee's Division', always ask whether Division is a Supervisory Org level or a Custom Organization.",
  2,"w","organization custom org division hcm","Custom Organizations").R({
  why:"Lets you slice reports, security, and integrations by your company's real business units without distorting the manager reporting tree.",
  alt:"Why not force Division into the Supervisory Org tree? Reorgs change managers constantly—a Custom Organization stays stable even when managers move.",
  risk:"Assuming 'Division' means Supervisory Org Level 2 when it is actually a Custom Organization sends wrong values to every vendor.",
  scn:"Payroll asks for Division Code on Priya (E1001). Checking Business Object Details reveals it lives on a Custom Organization type called 'Division'."
});

E("hr","Position Management",
  "A staffing model (set per Supervisory Org) where every job is a specific, pre-approved seat (Position) that must exist before you can hire someone into it.",
  "Create and approve Position P-402 ('Senior Data Analyst') first, then hire Priya (E1001) into P-402.",
  "When making dummy test data in Sandbox, check if the org uses Position Management—if yes, you must create an open Position before running Hire Employee.",
  2,"w","staffing position management hcm","Position Management staffing model").R({
  why:"Gives Finance strict headcount control—nobody can be hired unless an approved budget seat exists, and vacant seats stay tracked when someone leaves.",
  alt:"Why not Job Management? Job Management lets you hire without creating seats first, which is faster for high-volume retail/hourly hiring but offers less seat-by-seat headcount tracking.",
  risk:"Trying to hire a dummy test worker in Sandbox fails because no open approved Position exists in that Supervisory Org.",
  scn:"Your Inbound EIB Hire load fails on row 5 with 'No open position'. The target org uses Position Management, so positions must be created first."
});

E("hr","Job Management",
  "A staffing model (set per Supervisory Org) where you hire workers directly into the team without creating individual pre-approved Position seats first.",
  "Hire 20 seasonal store associates directly into 'Retail Store 104' without creating 20 separate Position IDs.",
  "Simpler than Position Management, and remember: staffing models are set per Supervisory Org, so one company can use both.",
  2,"w","staffing job management hcm","Job Management staffing model").R({
  why:"Fast and lightweight for high-volume or flexible teams where tracking individual vacant seats is unnecessary overhead.",
  alt:"Why not Position Management? Creating and closing hundreds of individual seats for seasonal or flexible roles slows HR down.",
  risk:"Assuming every worker has a unique Position ID in a report or integration can return blanks or unexpected values for Job Management orgs.",
  scn:"Your integration maps Position ID, and half the retail workers come out blank—because Retail stores use Job Management rather than Position Management."
});

E("hr","Worklet",
  "A clickable tile/app on the Workday home page (such as Integrations, Object Transporter (OX), or Personal Information) that groups related reports and tasks.",
  "Open Customer Central and click the Object Transporter (OX) worklet to launch a migration.",
  "If a colleague says 'Click the Integrations worklet' and you don't see it, you can still search the task name directly—or ask if your security group needs worklet access.",
  1,"w","ui navigation worklet","Worklets").R({
  why:"Gives users a clean dashboard of their most frequent tasks and reports without memorizing exact task names.",
  alt:"Why not always use the top search bar? The search bar (especially with prefixes like intsys:) is faster for power users, while Worklets help beginners discover related reports.",
  risk:"Assuming you lack permission just because a Worklet is hidden on your home page—sometimes the task is still accessible via search or just needs to be added to your menu.",
  scn:"In Customer Central, you open the Object Transporter (OX) worklet to view your recent migration history and launch Migrate with Object Transporter."
});

E("fm","External ID",
  "An identifier owned by an OUTSIDE system (such as a vendor's badge ID, Active Directory username, or legacy payroll number) stored in Workday so both systems recognize the same person.",
  "Workday Employee ID = E1001; Vendor Payroll External ID = PAY-99812.",
  "Never confuse the 3 IDs: Workday ID (WID) is Workday's internal database key; Reference ID travels across tenants; External ID belongs to another system.",
  2,"w","id external id mapping integration","External System ID").R({
  why:"Lets Workday and a third-party system match records reliably even when each system uses a completely different numbering scheme.",
  alt:"Why not match by employee name or email? Names repeat (two Priya Sharmas) and emails change after marriage or rebranding—IDs stay unique.",
  risk:"Matching by name causes updates for one Priya to overwrite the wrong Priya's payroll or benefits record.",
  scn:"A legacy benefits vendor refuses to change their 8-digit member numbers, so you store their ID as an External ID in Workday and output it on every feed."
});
})();
