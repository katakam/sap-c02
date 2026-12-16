/* Clean SFTP Fundamentals, BMC Control-M / MFT Errors, and Workday Integration Error Monitoring & Resolution (grounded in local Workday KB + BMC Control-M docs). */
(function(){
var E=BOOK.E,P=BOOK.PB,Q=BOOK.Q,A=BOOK.A,R=BOOK.R;

/* ---------- SFTP, Control-M & Workday Error Library Terms ---------- */
E("sc","SFTP From Zero (The 6 Building Blocks)",
  "SSH File Transfer Protocol—a locked, encrypted courier tunnel on Port 22 used to drop off and pick up integration files between Workday, Control-M, and vendor systems.",
  "Workday connects to sftp.payrollvendor.com:22 as user svc_wd_payroll with an SSH Private Key and drops priya_payroll.csv into /outbound/workday/.",
  "Every SFTP setup has exactly 6 pieces: Hostname/IP, Port (22), Full Directory Path (starts with /), Username, Authentication (SSH Key or Password), and Host Key Fingerprint. SFTP is NOT FTPS (which uses ports 21/990).",
  1,"g","sftp ssh port 22 folder hostname key delivery","SFTP basics, SSH File Transfer Protocol").D([
  "Always use the FULL directory path (e.g., /inbound/workday/) rather than a relative path, and check capitalization—Linux SFTP servers are case-sensitive!",
  "In Workday SFTP file retrieval, only * and ? wildcards are supported, and you can NEVER start a filename pattern with *.",
  "SFTP acts like a shared safety-deposit box (staging server) between Workday and downstream apps."
]);

E("sc","SFTP Encryption vs. PGP Encryption (Truck vs. Envelope)",
  "Two separate layers of protection: SFTP encrypts the tunnel WHILE a file travels across the internet (the armored truck); PGP encrypts the file ITSELF so it stays locked while sitting on the SFTP server (the sealed steel envelope).",
  "Workday locks Priya's (E1001) payroll CSV with the Vendor's PGP Public Key, then sends it over SFTP. Even if someone opens the SFTP folder, the file is unreadable without the Vendor's PGP Private Key.",
  "Outbound (Workday -> Vendor): lock with Vendor's PGP Public Key. Inbound (Vendor -> Workday): Vendor locks with Workday's PGP Public Key, and Workday unlocks with Workday's PGP Private Key.",
  1,"g","sftp pgp encryption security public key private key","PGP vs SFTP").D([
  "If a vendor says 'We cannot decrypt the file', check whether you used the wrong PGP Public Key or an expired key.",
  "Remember: PGP Private Keys never migrate via Object Transporter (OX)—create them in Production and let refresh copy them down."
]);

E("sc","SFTP Host Key Fingerprint & SSH Key Pair",
  "Two different keys in SFTP: your SSH Key Pair proves WHO YOU ARE to the server (you keep Private Key secret, give them Public Key); the server's Host Key Fingerprint is the SERVER'S ID BADGE proving it is the real server.",
  "Vendor upgrades their SFTP server -> server's Host Key Fingerprint changes -> Control-M and Workday block the connection with 'Host key verification failed' until you verify and re-authorize the new fingerprint.",
  "Never blindly accept a changed Host Key without confirming with the vendor that they intentionally rotated keys or rebuilt the server.",
  2,"g","sftp ssh host key fingerprint publickey auth fail","Host key verification failed, SSH key").D([
  "In Control-M MFT, private keys must be in standard SSH2/PEM format (not PuTTY .ppk) with chmod 600 permissions owned by the Agent user.",
  "In Control-M CCM, re-authorize a changed server fingerprint via Agent -> MFT Settings -> Authorize SSH Host."
]);

E("dl","SFTP Common Errors (Status 2, 3, 4, Auth, Timeout, Temp File)",
  "The 7 SFTP errors that cause 90% of file-transfer failures, and what each one actually means in plain English.",
  "Workday fails with 'Write error' -> uncheck 'Use Temp File' on the SFTP delivery service (the vendor server forbids renaming .tmp to .csv!).",
  "Read the exact error phrase first: Timeout = firewall/IP allowlist; Auth fail = wrong key/password/locked user; Host key = server rotated key; Status 2 = missing file/bad path; Status 3 = read-only folder or Use Temp File rename blocked; Algorithm negotiation = cipher mismatch.",
  1,"g","sftp error status 2 3 4 timeout auth fail permission denied temp file algorithm negotiation","SFTP errors, Use Temp File").D([
  "Connection timed out / reset: Firewall blocking port 22 (confirm Workday or Control-M egress IPs are allowlisted) or server sshd MaxStartups limit.",
  "Algorithm negotiation fail: Target server disabled older ssh-rsa ciphers—align ciphers/signatures (e.g., rsa-sha2-512) in Control-M aft_configurable.properties.",
  "0-byte or half-written file: Sender was still writing when Control-M/Workday grabbed it—use File Watcher stability wait or atomic .tmp -> .csv rename."
]);

E("tl","BMC Control-M & Managed File Transfer (MFT)",
  "An enterprise job scheduler (Control-M) and its file-transfer plugin (MFT, formerly AFT) that automatically watch for files, move them over SFTP, and trigger downstream payroll, bank, or ERP jobs in order.",
  "Workday drops a payroll CSV on SFTP at 02:10 -> Control-M File Watcher detects it -> Control-M MFT moves it to the bank's SFTP and archives a copy -> Control-M triggers the bank import job.",
  "Think of Control-M as the air-traffic controller sitting between Workday, SFTP servers, and downstream enterprise systems.",
  1,"g","control-m controlm mft aft scheduler file watcher sftp","Control-M, MFT, AFT").D([
  "Monitoring domain = live job dashboard; Planning domain = job definitions; CCM (Control-M Configuration Manager) = agents, MFT settings, and SSH host keys.",
  "Always open Right-click -> Output (Sysout) and Log BEFORE ever clicking Rerun!"
]);

E("dl","Control-M Job Statuses & OSCOMPSTAT (Exit Codes)",
  "How Control-M tells you whether a job succeeded, failed, or is waiting—plus OSCOMPSTAT, the exact numeric exit code returned when a job finishes.",
  "Job turns Red (Ended Not OK) with OSCOMPSTAT = 7 -> File Watcher timed out waiting for Workday's file to land on SFTP.",
  "Green (Ended OK, 0) = done; Red (Ended Not OK, 1-127) = error in Sysout; Blue (Wait Condition) = check Right-click -> Pre-reqs for the failed upstream job; OSCOMPSTAT 7 = File Watcher timeout; 137 = killed/OOM; 143 = terminated/timeout.",
  1,"g","control-m oscompstat ended not ok wait condition wait resource file watcher exit code","OSCOMPSTAT, Ended Not OK, Wait Condition").D([
  "Wait Resource (Blue) means another running job is holding a Quantitative or Control Resource lock.",
  "Never click Rerun on a payroll or inbound load without verifying whether the file was already sent or half-loaded; never click Set to OK without lead approval."
]);

E("dl","Where to Find Integration Errors in Workday",
  "The 4 exact places in Workday to locate, inspect, and diagnose any integration failure: Integration Events, Process Monitor, View Integration System -> Events tab, and the Event's 4 tabs (Overview, Messages, Output Files, Sub-Processes).",
  "Search 'Integration Events' -> filter Status = Failed or Completed with Errors -> open INT_001_Worker_Export -> read Messages tab + drill into Sub-Processes (like Document Transformation or SFTP Delivery).",
  "Always drill into child Sub-Processes! On Core Connectors + DT or Outbound EIBs, the parent event often just says 'Failed' while the real root cause lives inside the child Delivery or Transform sub-process.",
  1,"w","workday integration events process monitor messages tab output files sub-processes error","Integration Events, Process Monitor").D([
  "Every Workday error message has 4 parts: Context (who/what failed), Condition (what went wrong), Requirement (valid rule), and Response (how to fix it).",
  "Output Files tab lets you inspect the generated CSV/XML or error log (always handle real employee data securely—never paste PII into chat)."
]);

E("dl","Workday Integration Event Statuses (What Each Means)",
  "The official Workday statuses on an Integration Event: Completed, Completed with Warnings, Completed with Errors, Failed, Aborted, Processing, and Not Run due to Exceptions on Future Process.",
  "Inbound EIB finishes 'Completed with Errors' (3 bad Reference IDs out of 200 rows) -> Workday LOADED the 197 good rows and SKIPPED the 3 bad rows! Outbound EIB with an error transmits NO data at all.",
  "Know the critical Inbound vs Outbound difference: Inbound skips bad rows and loads good ones (so NEVER reload all 200 rows blindly!). Outbound transmits ZERO data on error and gives you a full error report.",
  1,"w","workday integration status completed with warnings errors failed aborted inbound outbound","Completed with Errors, Completed with Warnings").D([
  "Completed (green) can STILL hide a silent bug: missing ISSG security or a broken filter can produce a Completed event with 0 rows or blank columns!",
  "Completed with Warnings still sends/loads data (common cause: Field Truncation or optional Integration Map miss; capped at 500 warnings).",
  "Not Run due to Exceptions on Future Process usually means the schedule owner or ISU lost security or was locked."
]);

/* ---------- Deep Reasoning ---------- */
R("SFTP Encryption vs. PGP Encryption (Truck vs. Envelope)",{
  why:"SFTP only protects data while moving over the network; PGP keeps sensitive payroll/HR files unreadable even while sitting at rest on a shared SFTP server.",
  alt:"Why not rely on SFTP alone? Anyone with access to the SFTP staging folder (admins, compromised accounts) could open plain CSV files containing salaries and national IDs.",
  risk:"Sending unencrypted payroll or bank files over SFTP violates most companies' data-privacy policies and exposes employee PII if the staging box is breached.",
  scn:"Workday encrypts Priya's (E1001) payroll CSV with the vendor's PGP Public Key before dropping it on SFTP so only the vendor's payroll system can unlock it."
});
R("Workday Integration Event Statuses (What Each Means)",{
  why:"Understanding Inbound vs Outbound error behavior prevents accidental duplicate payroll/HR loads in Production.",
  alt:"Why not just click Relaunch whenever you see 'Completed with Errors'? On an Inbound EIB, 197 valid rows already loaded—reloading the whole file duplicates or errors on those 197 rows!",
  risk:"Blindly rerunning a 'Completed with Errors' Inbound EIB or ignoring a 'Completed' 0-byte Outbound file causes duplicate transactions or missed paychecks.",
  scn:"An Inbound EIB finishes Completed with Errors for 3 invalid Cost Center IDs. You fix ONLY those 3 rows in a small delta Excel file, test Validate Only in Sandbox, and load just the 3 rows."
});

/* ---------- Playbooks ---------- */
P({area:"Integration and file errors",
  title:"How to Diagnose Any SFTP Failure (Workday or Control-M MFT)",
  sym:"Workday Delivery/Retrieval fails or a Control-M MFT job turns Red (Ended Not OK) with an SFTP error.",
  may:["Firewall blocking port 22 or un-allowlisted Workday / Control-M IP","Wrong username, expired password, locked account, or wrong SSH key format (.ppk vs PEM)","Server rotated its SSH Host Key Fingerprint","Algorithm/cipher mismatch (e.g., server requires rsa-sha2-512)","Wrong full path, missing file (Status 2), or read-only folder / Use Temp File rename blocked (Status 3)"],
  check:[
    "Step 1 — Read the exact error text: open Workday Integration Event -> Sub-Processes -> Delivery -> Messages tab, OR Control-M Monitoring -> Right-click -> Output (Sysout).",
    "Step 2 — Match the error bucket: Timeout/Connection reset = firewall/IP allowlist or server down; Auth fail = credentials/SSH key format (PEM/SSH2, chmod 600); Host key mismatch = vendor rotated key (re-authorize in CCM -> Agent -> MFT -> Authorize SSH Host after verifying); Algorithm negotiation = update ciphers in Control-M aft_configurable.properties.",
    "Step 3 — Check path & permissions: Confirm FULL path starting with '/' (add trailing '/' if needed), exact capitalization, and no leading '*' wildcard in Workday. If you see 'Write error' or Status 3, uncheck 'Use Temp File' in Workday Delivery/Retrieval or ask SFTP admin for write+rename+delete rights.",
    "Step 4 — Check post-refresh trap (Sandbox only): After a Sandbox refresh, Production SFTP endpoints copy down! Confirm you aren't accidentally trying to connect to a Production SFTP server from Sandbox.",
    "Step 5 — For Control-M deep handshake logs: Temporarily set MFT debug level to 4/5 in CCM -> Agent -> Diagnostics, inspect $CONTROLM/cm/AFT/data/log/ctmaft.log, then reset debug to 0."
  ],
  evid:["Exact error message & SFTP status code (2/3/4)","Target hostname, port 22, full directory path, and timestamp","Whether Sandbox or Production (and last refresh date)"],
  who:"Network/Firewall team (for timeouts/IP allowlist), SFTP/Vendor admin (for account lock, folder rights, host key confirmation), or Control-M admin (for MFT ciphers/debug).",
  dont:"Do not accept a changed SSH Host Key without vendor confirmation, do not share private keys in chat, and do not blindly rerun before checking if the file already landed.",
  tags:"sftp error timeout auth fail host key permission denied status 2 3 4 use temp file algorithm negotiation control-m mft"
});

P({area:"Integration and file errors",
  title:"How to Triage a Failed BMC Control-M Job (Ended Not OK / Wait Condition / File Watcher)",
  sym:"A Control-M job is Red (Ended Not OK), stuck Blue (Wait Condition / Wait Resource), or a File Watcher timed out.",
  may:["Upstream Workday integration failed or ran late (File Watcher OSCOMPSTAT 7)","Predecessor job failed so In-Condition was never posted (Wait Condition)","SFTP transfer failed inside Control-M MFT","Process ran out of memory (OSCOMPSTAT 137) or timed out (OSCOMPSTAT 143)","Job is manually Held or waiting on a Control/Quantitative Resource lock"],
  check:[
    "Step 1 — Check Status & Color: Red = Ended Not OK; Blue = Wait Condition / Wait Resource; Lock = Held.",
    "Step 2 — If Blue (Wait Condition): Right-click -> Pre-reqs (Waiting Info) to see WHICH upstream job hasn't posted its Out-Condition. Fix the upstream job first—do not force-add conditions without approval.",
    "Step 3 — If Red (Ended Not OK): Right-click -> Output (Sysout) and Log. Note the OSCOMPSTAT: 7 = File Watcher timed out waiting for file (check Workday Integration Events first!); 1-127 = script/MFT error in Sysout; 137 = killed/OOM; 143 = cancelled/timeout.",
    "Step 4 — Check SFTP landing folder: Did the file arrive late, arrive with 0 bytes, or have a capitalization mismatch?",
    "Step 5 — Decide safely (Hold vs Rerun vs Set to OK): Confirm the file won't be duplicated before clicking Rerun. Only click Set to OK with team approval when the business work is already complete."
  ],
  evid:["Control-M Job Name, Order ID, and Run timestamp","Job Status + OSCOMPSTAT exit code","Exact bottom lines of Output (Sysout) and Log"],
  who:"Control-M Operations / Batch Support (for agent/resource/MFT config issues) or Workday Integration Support (if File Watcher timed out because Workday didn't send the file).",
  dont:"Never blindly click Rerun on a financial/payroll transfer without checking whether the file was already delivered or partially processed.",
  tags:"control-m controlm ended not ok wait condition wait resource oscompstat 7 137 143 file watcher ctmfw sysout rerun"
});

P({area:"Integration and file errors",
  title:"Where to Go in Workday to Find & Fix Integration Errors",
  sym:"An integration failed, finished with warnings/errors, or produced a blank/missing file in Workday.",
  may:["Missing ISU/ISSG domain security (causes silent blanks or 0 rows!)","Bad Reference ID or data validation error on an Inbound EIB row","Missing value in a Core Connector Integration Map","Broken XSLT in Document Transformation sub-process","SFTP Delivery failure or Sandbox post-refresh endpoint mismatch"],
  check:[
    "Step 1 — Open 'Integration Events' report (or 'Process Monitor' for live/stuck runs, or View Integration System -> Events tab for history). Filter by Integration System and Status.",
    "Step 2 — Click the Integration Event and inspect all 4 tabs: Overview (status, launcher, parameters), Messages (read Context + Condition + Requirement + Response), Output Files (check size/row count!), and Sub-Processes (drill into child DT or SFTP Delivery events!).",
    "Step 3 — Decode Status: 'Completed' with 0 rows/blanks -> check ISSG security (View Security for Securable Item + Activate Pending Security Policy Changes) and report filters. 'Completed with Warnings' -> data WAS sent/loaded; check Field Truncation or optional map warnings. 'Completed with Errors' -> Inbound loaded good rows & skipped bad ones (reload ONLY fixed bad rows!); Outbound sent ZERO data. 'Failed' -> critical stop (SFTP, XSLT, PGP, security).",
    "Step 4 — Fix the root cause in Sandbox first: Reference ID errors -> verify in Integration IDs report & test with Validate Only + Load Error Limit = 10; Missing Map -> Configure Integration Maps; XSLT -> test on dummy XML; SFTP -> check Delivery sub-process error.",
    "Step 5 — Re-verify end-to-end: Confirm clean Completed status, non-zero expected row count in Output Files, and arrival on SFTP / Control-M."
  ],
  evid:["Workday Integration Event name, timestamp, and Status","Exact Messages tab text (Context, Condition, Requirement, Response) without real employee PII","Output File size/row count and any child Sub-Process error"],
  who:"Workday Security Admin (for ISU/ISSG domain access), HR/Payroll data owner (for bad employee data), or Integration developer (for XSLT/Studio/Connector logic).",
  dont:"Never reload an entire Inbound EIB file after 'Completed with Errors' (valid rows already loaded!), and never paste real employee PII from Output Files into chat.",
  tags:"workday integration events process monitor messages tab completed with errors warnings failed isu issg inbound outbound eib"
});

/* ---------- Visual Animation ---------- */
A({id:"a-sftp-controlm-errors",title:"End-to-End Error Hunt: Workday -> SFTP -> Control-M -> Vendor",sum:"Follow a real nightly payroll file from Workday through SFTP and Control-M to the vendor—and see exactly where to look when something breaks at each hop.",part:"dl",tags:"sftp control-m mft workday integration events process monitor errors triage pgp file watcher",
nodes:[
  ["wd","1 Workday Event","Integration Events","teal",15,16,155,50],
  ["pg","2 PGP Envelope","Locked file","indigo",190,16,155,50],
  ["sf","3 SFTP Server","Port 22 staging box","amber",190,104,155,50],
  ["cm","4 Control-M MFT","File Watcher + Move","indigo",15,104,155,50],
  ["vn","5 Vendor App","Payroll / Bank","teal",15,192,155,50],
  ["tr","6 Error Triage","Sysout + Messages","coral",190,192,155,50]
],
edges:[
  ["e1","wd","pg",{from:"r",to:"l"}],
  ["e2","pg","sf",{from:"b",to:"t"}],
  ["e3","sf","cm",{from:"l",to:"r"}],
  ["e4","cm","vn",{from:"b",to:"t"}],
  ["e5","wd","tr",{from:"b",to:"t",dash:1}],
  ["e6","cm","tr",{from:"r",to:"l",dash:1}]
],
steps:[
  {t:"1. Workday builds the file (Check Integration Events)",p:"At 02:10, Workday runs INT_001_Payroll_Export. Always start your error hunt here: open Integration Events (or Process Monitor) and check Status, Messages tab (Context/Condition/Requirement/Response), Output Files, and child Sub-Processes.",k:"Completed with Errors on Outbound = NO data sent. On Inbound = valid rows loaded, bad rows skipped!",d:"Event: INT_001_Payroll_Export\nStatus: Completed | Output: 142 KB (Priya E1001 + 249 rows)",on:["wd"]},
  {t:"2. PGP seals the envelope (Optional)",p:"Workday locks the CSV with the Vendor's PGP Public Key. SFTP is the armored truck in transit; PGP is the locked steel envelope at rest on the SFTP server.",k:"Outbound = Vendor Public Key. Inbound = Workday Private Key.",on:["wd","pg"],ed:["e1"]},
  {t:"3. Workday delivers over SFTP (Port 22)",p:"Workday connects to sftp.vendor.com:22 using SSH key or password and drops the file into /outbound/workday/. Common failures here: Firewall timeout, Auth fail, Host key mismatch, or 'Write error' (uncheck Use Temp File!).",k:"Always use full paths (/outbound/...) and verify IP allowlist.",on:["pg","sf"],ed:["e2"]},
  {t:"4. Control-M File Watcher & MFT picks it up",p:"Control-M's File Watcher (ctmfw) watches the SFTP folder until the file arrives AND stops growing (avoiding 0-byte/partial files), then Control-M MFT moves it to the vendor and archives a copy.",k:"If Workday ran late, Control-M File Watcher fails Red with OSCOMPSTAT = 7!",d:"Control-M Job: WD_PAYROLL_MFT\nStatus: Ended OK (OSCOMPSTAT 0)",on:["sf","cm"],ed:["e3"]},
  {t:"5. Vendor loads the file",p:"The payroll/bank system decrypts the PGP envelope with its Private Key and loads Priya's (E1001) record. Downstream Control-M jobs run once the Out-Condition is posted.",k:"If Control-M is Blue (Wait Condition), check Right-click -> Pre-reqs.",on:["cm","vn"],ed:["e4"]},
  {t:"6. When anything breaks: Triage Left-to-Right",p:"Check Workday Integration Events first -> then SFTP folder (exists? >0 bytes?) -> then Control-M Output (Sysout) & Log. Capture exact error text and never blindly click Rerun in Production!",k:"Use the interactive 'SFTP, Control-M & Workday Error Decoder' in the Labs tab!",on:["wd","cm","tr"],ed:["e5","e6"]}
]});

/* ---------- Quiz Questions ---------- */
Q({part:"sc",q:"If SFTP already encrypts the connection in transit, why do teams ALSO use PGP encryption on payroll files?",o:["SFTP only works on weekends","SFTP is the armored truck in transit; PGP is the locked envelope keeping the file unreadable while sitting on the SFTP server","PGP makes files run faster in Excel","SFTP cannot send CSV files"],a:1,w:"SFTP encrypts the transfer tunnel (port 22), while PGP keeps the file itself encrypted at rest on the SFTP staging server."});
Q({part:"dl",q:"A Workday SFTP delivery fails with 'Write error' / 'Permission denied' even though you can upload files manually. Which Workday setting is a classic cause?",o:["The 'Use Temp File' checkbox trying to write a .tmp file and rename it on a server that forbids renames","The browser dark mode setting","Using UTF-8 encoding","Using port 22"],a:0,w:"When 'Use Temp File' is checked, Workday writes a temporary file and renames it. If the SFTP folder forbids renames (or moves files immediately), uncheck 'Use Temp File'."});
Q({part:"dl",q:"In BMC Control-M, a File Watcher job turns Red (Ended Not OK) with OSCOMPSTAT = 7. What does this usually indicate?",o:["The server ran out of memory","The File Watcher reached its stop time and the expected file never arrived (or never stabilized)","The SFTP password was correct","The file was already loaded twice"],a:1,w:"OSCOMPSTAT 7 on Control-M File Watcher (ctmfw) means it timed out waiting for the file—check the upstream sender (e.g., Workday Integration Events) first."});
Q({part:"dl",q:"In BMC Control-M, a job is stuck Blue in 'Wait Condition' status. What is your FIRST check?",o:["Click Rerun 3 times","Right-click -> Pre-reqs (Waiting Info) to see which predecessor job failed or hasn't posted its In-Condition","Delete the job","Change port 22 to port 80"],a:1,w:"Wait Condition means an upstream prerequisite job hasn't finished and posted its Out-Condition yet. Always check Pre-reqs first."});
Q({part:"dl",q:"An Inbound EIB in Workday finishes with status 'Completed with Errors' (3 bad rows out of 200). What actually happened to the other 197 valid rows?",o:["None of the 200 rows loaded","Workday loaded the 197 valid rows and skipped the 3 bad rows—so fix and reload ONLY the 3 failed rows","Workday deleted the tenant","Workday emailed the vendor"],a:1,w:"In Workday Inbound integrations, valid rows are processed and bad rows are skipped. Never blindly reload the entire 200-row file! (By contrast, Outbound integrations transmit NO data when an error occurs.)"});
Q({part:"dl",q:"A Workday Outbound EIB finishes 'Completed' (green), but two columns in the output CSV are completely blank. What is the #1 most common cause?",o:["The SFTP port is wrong","The Integration System User (ISU) / ISSG is missing domain security on those fields (or Pending Security Policy Changes were not activated)","Control-M deleted the columns","The file is too small"],a:1,w:"Missing ISU/ISSG domain security on a report field or Calculated Field returns silent blanks instead of an error. Check View Security for Securable Item and run Activate Pending Security Policy Changes."});
})();
