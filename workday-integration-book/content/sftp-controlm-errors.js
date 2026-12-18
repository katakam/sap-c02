/* Clean SFTP Fundamentals, BMC Control-M / MFT Errors, and Workday Integration Error Monitoring & Resolution (grounded in local Workday KB + BMC Control-M docs). */
(function(){
var E=BOOK.E,P=BOOK.PB,Q=BOOK.Q,A=BOOK.A,R=BOOK.R;

/* ---------- SFTP, Control-M & Workday Error Library Terms ---------- */
E("sc","SFTP From Zero (The 6 Building Blocks)",
  "SSH File Transfer Protocol (SFTP) moves files through an encrypted connection called Secure Shell (SSH). Think of a protected delivery route between two computers.",
  "Our test account sends workers_test_0001.csv.pgp to sftp.example.org on port 22, the usual connection number. The partner may specify a different port.",
  "Check the server name, port, folder, account, login method and server fingerprint. Confirm the protocol too. FTPS is a different transfer method.",
  1,"g","sftp ssh port 22 folder hostname key delivery","SFTP basics, SSH File Transfer Protocol").D([
  "Use the partner’s exact folder and capitalization. /inbound/workday/ is a full path. inbound/workday/ starts from the account’s current directory. Changing the leading slash can select a different folder.",
  "Start with an exact test filename. Test Transport supports * for multiple characters and ? for one character in supported searches. Check the retrieval settings before using a pattern. A broad match can pick up unintended files.",
  "SFTP acts like a shared safety-deposit box (staging server) between Workday and downstream apps."
]);

E("sc","SFTP Encryption vs. PGP Encryption (Truck vs. Envelope)",
  "SFTP protects the journey. Pretty Good Privacy (PGP) keeps the file locked after it arrives, like a sealed envelope inside a delivery truck.",
  "Workday locks Priya's (E1001) payroll CSV with the Vendor's PGP Public Key, then sends it over SFTP. Even if someone opens the SFTP folder, the file is unreadable without the Vendor's PGP Private Key.",
  "Outbound (Workday -> Vendor): lock with Vendor's PGP Public Key. Inbound (Vendor -> Workday): Vendor locks with Workday's PGP Public Key, and Workday unlocks with Workday's PGP Private Key.",
  1,"g","sftp pgp encryption security public key private key","PGP vs SFTP").D([
  "If a vendor says 'We cannot decrypt the file', check whether you used the wrong PGP Public Key or an expired key.",
  "Object Transporter does not move PGP private keys. Have the key owner confirm the correct pair in the receiving environment. Protect test and live files separately."
]);

E("sc","SFTP Host Key Fingerprint & SSH Key Pair",
  "A client key pair proves your account can log in. Keep its private half secret. The server also has a key. Its fingerprint is a short identifying value you can check with the server owner.",
  "A changed host key can follow maintenance or signal the wrong server. Stop the transfer and verify both the destination and the full fingerprint through a trusted contact on a separate channel.",
  "Keep verification enabled. If the change is unexplained, alert security. Only the authorized owner should update a verified fingerprint.",
  2,"g","sftp ssh host key fingerprint publickey auth fail","Host key verification failed, SSH key").D([
  "Ask the Control-M administrator which key formats the installed transfer software accepts and which account should read the private key.",
  "After approval, have the administrator update the trusted server entry, test with dummy data and record the change."
]);

E("dl","SFTP Common Errors (Status 2, 3, 4, Auth, Timeout, Temp File)",
  "Use the first failed operation to narrow the cause. A login, a file upload and a rename are separate checks.",
  "Workday can create a temporary file and rename it after upload. A write error may mean the rename failed. Check the server log before changing Use Temp File.",
  "Status 2 suggests a missing file or wrong path. Status 3 indicates denied access. Status 4 is a general failure. Ask which operation failed and whether any bytes arrived.",
  1,"g","sftp error status 2 3 4 timeout auth fail permission denied temp file algorithm negotiation","SFTP errors, Use Temp File").D([
  "Timeout or reset? Confirm the host, configured port, server availability and permitted network addresses with the network team.",
  "Algorithm negotiation failed? The two ends may disagree on how to secure the connection. Ask both owners to compare supported methods under the current security policy.",
  "For a partial file, pause pickup and compare sizes. Preserve the final rename or agree on a separate ready signal so readers cannot collect unfinished data."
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
  "OSCOMPSTAT records a job’s completion code. Its meaning depends on the program and the job rules. Check the status text, output and log together.",
  "A File Watcher returns 7. Check its output for a timeout. Did Workday deliver after the deadline, use a different name or leave an incomplete file?",
  "Ended OK means the job met its success rules. Confirm the receiving system loaded the data. For Ended Not OK, read the first error. For Wait Condition, check prerequisites.",
  1,"g","control-m oscompstat ended not ok wait condition wait resource file watcher exit code","OSCOMPSTAT, Ended Not OK, Wait Condition").D([
  "Wait Resource means the job needs a slot or lock. Ask the scheduler owner which resource is unavailable.",
  "Never click Rerun on a payroll or inbound load without verifying whether the file was already sent or half-loaded; never click Set to OK without lead approval."
]);

E("dl","Where to Find Integration Errors in Workday",
  "Start with Integration Events or Process Monitor. Open the matching run and look for messages, output and related steps. Your account and the integration type determine what is available.",
  "Search 'Integration Events' -> filter Status = Failed or Completed with Errors -> open INT_001_Worker_Export -> read Messages tab + drill into Sub-Processes (like Document Transformation or SFTP Delivery).",
  "If the event has child steps, check each one. Creating a file, changing its layout and delivering it can fail separately.",
  1,"w","workday integration events process monitor messages tab output files sub-processes error","Integration Events, Process Monitor").D([
  "Read each message for clues. Which record failed? Which rule did it break? What did the system expect? Is there a suggested correction?",
  "Output Files tab lets you inspect the generated CSV/XML or error log (always handle real employee data securely—never paste PII into chat)."
]);

E("dl","Workday Integration Event Statuses (What Each Means)",
  "An integration event is a record of one run. Its status describes processing. To find out what moved, check the results of each step.",
  "A spreadsheet load reports 3 errors in 200 rows. Check whether it was a practice validation or an actual load. Count confirmed changes, pending approvals and rejected rows separately.",
  "Before retrying an import, reconcile each record. For an export, check file creation, delivery and the receiving system’s acknowledgement separately.",
  1,"w","workday integration status completed with warnings errors failed aborted inbound outbound","Completed with Errors, Completed with Warnings").D([
  "Completed can still mean zero rows. Compare source data, dates, filters and the access of the account that ran the report.",
  "Completed with Warnings means the run finished with warnings. Check for shortened values or missing code translations and verify what the receiver accepted.",
  "If a scheduled run did not start, read the exception and check the schedule owner’s account and permissions with the administrator."
]);

/* ---------- Deep Reasoning ---------- */
R("SFTP Encryption vs. PGP Encryption (Truck vs. Envelope)",{
  why:"SFTP only protects data while moving over the network; PGP keeps sensitive payroll/HR files unreadable even while sitting at rest on a shared SFTP server.",
  alt:"Why not rely on SFTP alone? Anyone with access to the SFTP staging folder (admins, compromised accounts) could open plain CSV files containing salaries and national IDs.",
  risk:"Anyone allowed to read an unencrypted file may see its contents. Follow the approved protection and retention rules.",
  scn:"Workday encrypts Priya's (E1001) payroll CSV with the vendor's PGP Public Key before dropping it on SFTP so only the vendor's payroll system can unlock it."
});
R("Workday Integration Event Statuses (What Each Means)",{
  why:"Understanding Inbound vs Outbound error behavior prevents accidental duplicate payroll/HR loads in Production.",
  alt:"A relaunch may repeat successful changes. Compare the event results with the actual records first.",
  risk:"Blindly rerunning a 'Completed with Errors' Inbound EIB or ignoring a 'Completed' 0-byte Outbound file causes duplicate transactions or missed paychecks.",
  scn:"The owner confirms 197 completed changes and three rejected rows. Validate the three corrections in a test tenant and obtain approval before retrying just those rows."
});

/* ---------- Playbooks ---------- */
P({area:"Integration and file errors",
  title:"How to Diagnose Any SFTP Failure (Workday or Control-M MFT)",
  sym:"Workday Delivery/Retrieval fails or a Control-M MFT job turns Red (Ended Not OK) with an SFTP error.",
  may:["Network route blocked or server unavailable","Login account or key mismatch","Unverified server identity","Incompatible security settings","Wrong directory, missing file or denied operation"],
  check:[
    "Step 1 — Read the exact error text: open Workday Integration Event -> Sub-Processes -> Delivery -> Messages tab, OR Control-M Monitoring -> Right-click -> Output (Sysout).",
    "Step 2 — For a host key mismatch, stop and verify the full fingerprint with a trusted partner contact on a second channel. For login errors ask the account owner to check the registered public key. For timeouts check the network route and configured port.",
    "Step 3 — Confirm the exact case and path. Only full paths start with /. For a write error, ask which operation failed. Request only the approved access needed in that folder. Keep temporary-file protection until a safe pickup method is tested.",
    "Step 4 — After a test environment refresh, confirm the server, account, keys and folder still belong to the test route before connecting.",
    "Step 5 — Ask the transfer administrator to review masked logs. Reconcile partial deliveries and pending retries. Test the fix with a uniquely named dummy file and confirm receipt."
  ],
  evid:["Exact error message & SFTP status code (2/3/4)","Target hostname, configured port, agreed directory path, and timestamp","Whether Sandbox or Production (and last refresh date)"],
  who:"Network/Firewall team (for timeouts/IP allowlist), SFTP/Vendor admin (for account lock, folder rights, host key confirmation), or Control-M admin (for MFT ciphers/debug).",
  dont:"Do not accept a changed SSH Host Key without vendor confirmation, do not share private keys in chat, and do not blindly rerun before checking if the file already landed.",
  tags:"sftp error timeout auth fail host key permission denied status 2 3 4 use temp file algorithm negotiation control-m mft"
});

P({area:"Integration and file errors",
  title:"How to Triage a Failed BMC Control-M Job (Ended Not OK / Wait Condition / File Watcher)",
  sym:"A Control-M job is Red (Ended Not OK), stuck Blue (Wait Condition / Wait Resource), or a File Watcher timed out.",
  may:["Upstream job ran late","A required condition is missing","File transfer failed","The program stopped or timed out","A job is held or waiting for a resource"],
  check:[
    "Step 1 — Read the job status. Ended Not OK indicates failure. Wait Condition and Wait Resource indicate a missing prerequisite or resource. Check why a Held job was paused.",
    "Step 2 — If Blue (Wait Condition): Right-click -> Pre-reqs (Waiting Info) to see WHICH upstream job hasn't posted its Out-Condition. Fix the upstream job first—do not force-add conditions without approval.",
    "Step 3 — For Ended Not OK, inspect Output and Log. Confirm any File Watcher timeout there. On some systems 137 or 143 can indicate a stopped process. Ask the operator to verify the reason from system logs.",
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
  may:["Report filter or account access","Invalid record code in a spreadsheet","Missing translation in a connector","File transformation error","Wrong delivery destination"],
  check:[
    "Step 1 — Open 'Integration Events' report (or 'Process Monitor' for live/stuck runs, or View Integration System -> Events tab for history). Filter by Integration System and Status.",
    "Step 2 — Open the matching run. Note the account and launch settings. Read Messages and inspect any child steps. Compare permitted output counts with the expected result.",
    "Step 3 — For blank data, compare the source, report filters and account permissions. Ask the security owner to review access. For errors or warnings, verify loaded rows, delivery and partner receipts before planning recovery.",
    "Step 4 — Test the correction in Sandbox. Check reference codes against this tenant, validate a dummy spreadsheet if supported and compare translations with the partner’s accepted codes.",
    "Step 5 — Check the expected count, including legitimate empty results. For exports obtain the partner’s accepted and rejected counts. For imports check the actual records and pending approvals."
  ],
  evid:["Workday Integration Event name, timestamp, and Status","Exact Messages tab text (Context, Condition, Requirement, Response) without real employee PII","Output File size/row count and any child Sub-Process error"],
  who:"Workday Security Admin (for ISU/ISSG domain access), HR/Payroll data owner (for bad employee data), or Integration developer (for XSLT/Studio/Connector logic).",
  dont:"Do not retry until you know what changed. Keep personal records and secrets out of tickets and chat.",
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
  {t:"1. Workday builds the file (Check Integration Events)",p:"At 02:10, Workday runs INT_001_Payroll_Export. Always start your error hunt here: open Integration Events (or Process Monitor) and check Status, Messages tab (Context/Condition/Requirement/Response), Output Files, and child Sub-Processes.",k:"Confirm actual changes and delivery before any retry.",d:"Event: INT_001_Payroll_Export\nStatus: Completed | Output: 142 KB (Priya E1001 + 249 rows)",on:["wd"]},
  {t:"2. PGP seals the envelope (Optional)",p:"Workday locks the CSV with the Vendor's PGP Public Key. SFTP is the armored truck in transit; PGP is the locked steel envelope at rest on the SFTP server.",k:"Outbound = Vendor Public Key. Inbound = Workday Private Key.",on:["wd","pg"],ed:["e1"]},
  {t:"3. Workday delivers over SFTP",p:"In this example the verified server uses port 22. Check the agreed folder and account. If writing fails, ask whether creation or the final rename failed.",k:"Keep unfinished files out of pickup. Verify changed host keys independently before reconnecting.",on:["pg","sf"],ed:["e2"]},
  {t:"4. Control-M File Watcher & MFT picks it up",p:"Control-M's File Watcher (ctmfw) watches the SFTP folder until the file arrives AND stops growing (avoiding 0-byte/partial files), then Control-M MFT moves it to the vendor and archives a copy.",k:"For a timeout, compare the expected arrival time with the sender’s log.",d:"Control-M Job: WD_PAYROLL_MFT\nStatus: Ended OK (OSCOMPSTAT 0)",on:["sf","cm"],ed:["e3"]},
  {t:"5. Vendor loads the file",p:"The payroll/bank system decrypts the PGP envelope with its Private Key and loads Priya's (E1001) record. Downstream Control-M jobs run once the Out-Condition is posted.",k:"If Control-M is Blue (Wait Condition), check Right-click -> Pre-reqs.",on:["cm","vn"],ed:["e4"]},
  {t:"6. When anything breaks: Triage Left-to-Right",p:"Check Workday Integration Events first -> then SFTP folder (exists? >0 bytes?) -> then Control-M Output (Sysout) & Log. Capture exact error text and never blindly click Rerun in Production!",k:"Use the interactive 'SFTP, Control-M & Workday Error Decoder' in the Labs tab!",on:["wd","cm","tr"],ed:["e5","e6"]}
]});

/* ---------- Quiz Questions ---------- */
Q({part:"sc",q:"If SFTP already encrypts the connection in transit, why do teams ALSO use PGP encryption on payroll files?",o:["SFTP only works on weekends","SFTP is the armored truck in transit; PGP is the locked envelope keeping the file unreadable while sitting on the SFTP server","PGP makes files run faster in Excel","SFTP cannot send CSV files"],a:1,w:"SFTP encrypts the transfer tunnel, while PGP keeps the file itself encrypted at rest on the SFTP staging server."});
Q({part:"dl",q:"A test upload starts but Workday reports a write error. What should you check first?",o:["Which action failed, including the final rename","Disable Use Temp File immediately","Ask for delete rights everywhere","Retry the live file"],a:0,w:"A temporary name helps prevent early pickup. Check logs and test the required action in the agreed folder before changing permissions or pickup rules."});
Q({part:"dl",q:"In BMC Control-M, a File Watcher job turns Red (Ended Not OK) with OSCOMPSTAT = 7. What does this usually indicate?",o:["The server ran out of memory","The File Watcher reached its stop time and the expected file never arrived (or never stabilized)","The SFTP password was correct","The file was already loaded twice"],a:1,w:"OSCOMPSTAT 7 on Control-M File Watcher (ctmfw) can indicate a timeout. Confirm in the log and check the upstream sender (e.g., Workday Integration Events) first."});
Q({part:"dl",q:"In BMC Control-M, a job is stuck Blue in 'Wait Condition' status. What is your FIRST check?",o:["Click Rerun 3 times","Right-click -> Pre-reqs (Waiting Info) to see which predecessor job failed or hasn't posted its Out-Condition","Delete the job","Change port 22 to port 80"],a:1,w:"Check which prerequisite is missing. An upstream job may be late or may have failed."});
Q({part:"dl",q:"A 200-row inbound spreadsheet run reports three errors. What should you do before retrying?",o:["Reload every row","Check the run mode and reconcile completed, pending and failed records","Assume exactly 197 rows loaded","Ignore the warnings"],a:1,w:"A validation run and an actual load have different effects. Retry only changes the owner confirms are safe."});
Q({part:"dl",q:"A completed report export has two blank columns. What is a safe first check?",o:["Change the SFTP port","Compare source values, prompts and the running account’s field access","Grant access to every field","Run the export repeatedly"],a:1,w:"Compare the same records and date first. A security owner can review access if the result differs by account."});
Q({part:"sc",q:"The SFTP server fingerprint changed overnight. What is the safe next step?",o:["Accept it because the name is familiar","Switch off verification","Stop and confirm the full fingerprint through an independent trusted channel","Send the partner a private key"],a:2,w:"Maintenance and a wrong destination can look alike. Keep verification enabled and ask the authorized owner to investigate."});
})();
