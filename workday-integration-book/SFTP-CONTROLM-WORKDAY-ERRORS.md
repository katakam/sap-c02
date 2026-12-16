# SFTP, Control-M & Workday Integration Errors — Complete Plain-English Handbook

> **Audience:** Anyone brand new to IT or Workday integrations who wants:
> 1. A **crystal-clear, zero-jargon understanding of SFTP** (how it actually works, keys, folders, PGP vs SFTP).
> 2. A complete **SFTP & BMC Control-M error decoder** (what each error indicates + exact resolution).
> 3. A complete guide to **where to go in Workday to find integration errors**, what every status and error type means, and how to fix each one safely.
>
> **Interactive version:** Also built into the live [Workday Integration Book](https://katakam.github.io/sap-c02/workday-integration-book/) (Library, Playbooks, Animation `a-sftp-controlm-errors`, Labs → *SFTP, Control-M & Workday Error Decoder*, and Quiz).

---

## Part 1: SFTP Explained From Absolute Zero (No Jargon!)

### What Is SFTP?
Think of **SFTP** (**SSH File Transfer Protocol**) as a **locked, armored courier tunnel** between two computers over the internet (always on **Port 22** by default).
- It is **NOT** a web browser download and **NOT** email.
- It is **NOT** FTPS (FTPS uses SSL/TLS certificates on ports 21/990; SFTP uses SSH on port 22 — mixing them up is a classic setup mistake!).
- In Workday integrations, SFTP acts like a **shared bank safety-deposit box (staging server)** between Workday and another system (Payroll, Bank, Benefits, ERP).

### The 6 Building Blocks of Every SFTP Connection

| Building Block | Plain-English Meaning | Dummy Example |
| --- | --- | --- |
| **1. Hostname / IP** | The street address of the SFTP server. | `sftp.payrollvendor.com` (or `203.0.113.45`) |
| **2. Port** | Which door on that building to knock on. | `22` (default for SFTP) |
| **3. Directory / Path** | Which mailbox/folder inside the building. Always use the **full path** starting with `/`. | `/inbound/workday/payroll/` |
| **4. Username** | Which locker account is knocking. | `svc_wd_payroll` |
| **5. Authentication (Password vs SSH Key)** | How you prove you own the locker. **SSH Key Pair** is safer than a password: you keep the **Private Key** secret and give the server your **Public Key**. | SSH Private Key (`.pem` / OpenSSH) |
| **6. Host Key Fingerprint** | The SFTP server's **ID badge** so your system knows it is talking to the real server and not an imposter. | `SHA256:AbCd1234...` |

### SFTP Encryption vs. PGP Encryption (The Armored Truck vs. Sealed Envelope!)
Beginners often ask: *"If SFTP is already encrypted, why do we also use PGP encryption?"*
- **SFTP** = the **armored truck** protecting the file **while it travels** across the internet. Once the file lands in the SFTP folder, it sits there plain unless encrypted.
- **PGP** = a **locked steel envelope** around the file itself. Even if someone breaks into the SFTP folder, they cannot read Priya's (`E1001`) salary without the **PGP Private Key**!
  - **Outbound (Workday → Vendor):** Workday locks the file with the **Vendor's PGP Public Key**. Only the Vendor's Private Key can unlock it.
  - **Inbound (Vendor → Workday):** Vendor locks the file with **Workday's PGP Public Key**. Workday unlocks it with **Workday's PGP Private Key**.

### Standard SFTP Folder Layout & The Control-M ↔ SFTP ↔ Workday Handoff
```text
Workday Outbound EIB / Core Connector
   │  (1) Generates CSV/XML + optionally PGP-encrypts it
   ▼
SFTP Server:  /outbound/from_workday/   (landing zone)
   │  (2) Control-M File Watcher (ctmfw) sees file arrive & stop growing
   │  (3) Control-M MFT job picks it up, moves original to /archive/
   ▼
Downstream System (Payroll / Bank / ERP)
```
For **Inbound**, it runs in reverse: Vendor drops file → Control-M MFT moves/renames it to `/inbound/to_workday/` → Workday Inbound EIB / Connector retrieves it (never use a leading `*` wildcard in Workday SFTP filename patterns!).

---

## Part 2: SFTP & Control-M Errors — Complete Decoder & Resolution Matrix

### Where to Look First in BMC Control-M
1. Open **Control-M Monitoring Domain** → find the red (**Ended Not OK**) or blue (**Wait Condition**) job.
2. **Right-click → Output (Sysout):** Read the exact error message at the bottom FIRST — never blindly click Rerun!
3. **Right-click → Log:** See the exact timeline (Ordered, Submitted, Started, Ended, `OSCOMPSTAT`, On-Do actions).
4. For deep SFTP handshake issues, check the MFT plugin logs on the Control-M/Agent host:
   - Linux: `$CONTROLM/cm/AFT/data/log/` (`ctmaft.log` / `ctmmft.log`)
   - MFT Hub/FTS: `proclog/ctmhub.log`
   - In **Control-M Configuration Manager (CCM)**: Right-click Agent → Diagnostics → Set Debug Level to `4` or `5` temporarily, retest, then reset to `0`.

### Control-M Job Statuses & `OSCOMPSTAT` (Exit Codes)

| Status / Code | What It Indicates (Plain English) | What to Do |
| --- | --- | --- |
| **Ended OK** (Green, `OSCOMPSTAT 0`) | Job finished cleanly and posted its Out-Conditions. | Still verify file count/size if business reports missing rows! |
| **Ended Not OK** (Red, `OSCOMPSTAT 1–127`) | Script, app, or MFT transfer failed. | Open **Output (Sysout)** and match the exact error in the SFTP table below. |
| **File Watcher `OSCOMPSTAT 7`** | File Watcher (`ctmfw`) waited until its stop time and the file **never arrived** (or never stopped growing). | Check upstream sender (e.g., **Workday Integration Events**) to see why the file wasn't delivered on time. |
| **`OSCOMPSTAT 137`** (`128 + 9`, `SIGKILL`) | Process was forcefully killed by the OS — usually **Out of Memory (OOM)**. | Check file size spike (e.g., full file instead of delta) and escalate to server/infra team. |
| **`OSCOMPSTAT 143`** (`128 + 15`, `SIGTERM`) | Process was cancelled manually or hit a hard timeout. | Check Control-M Log to see who killed it or why it hung. |
| **Wait Condition** (Blue) | Waiting for an earlier predecessor job to finish and post its In-Condition. | Right-click → **Pre-reqs** to find the upstream failed/late job. Fix the upstream job first. |
| **Wait Resource** (Blue) | Waiting for a lock/slot (Quantitative or Control Resource) held by another running job. | Check if an earlier run is stuck/hung holding the resource. |
| **Held** (Lock icon) | An operator paused the job manually. | Confirm why it was held before clicking **Free**. |

> **Golden Control-M Safety Rule:** Never click **Rerun** on a financial/payroll/inbound file transfer without checking whether the file was already half-loaded or delivered! And never click **Set to OK** unless your lead confirms the business work is already complete.

---

### SFTP Error Decoder Table (Workday & Control-M MFT)

| Exact Error Message / Code | What It Indicates (Plain English) | How to Resolve |
| --- | --- | --- |
| **`Connection timed out` / `Connection reset` / `Connection is closed by foreign host`** | Firewall is blocking port 22 (Workday or Control-M IP not allowlisted), SFTP server is down, or target SSH server hit its `MaxStartups` connection limit. | 1. Confirm hostname & port `22`.<br>2. Verify Workday / Control-M egress IPs are allowlisted on the firewall.<br>3. Check target `sshd` status & `MaxStartups` with server/vendor admin. |
| **`UnknownHostException` / Cannot resolve hostname** | Typo in hostname or DNS cannot find that server name. | Double-check exact SFTP address (no `https://`, no stray spaces; use `sftp://host:22` format where required). |
| **`Auth fail` / `Permission denied (publickey)` / `Problem with authentication or login`** | Wrong username, expired password, locked SFTP account, wrong SSH private key, or wrong key format (e.g., PuTTY `.ppk` instead of PEM/SSH2). | 1. Confirm account isn't locked/expired.<br>2. Convert key to PEM/SSH2 (`ssh-keygen -p -m PEM -f key`) and set `chmod 600`.<br>3. Test from Agent host: `sftp -i key -vvv user@host`. |
| **`Host key verification failed` / `Mismatched RSA fingerprint`** | Target SFTP server was rebuilt or rotated its SSH host key — your client refuses to connect to prevent spoofing. | 1. Confirm the new fingerprint is legitimate with the vendor.<br>2. **Control-M:** CCM → Agent → MFT → **Authorize SSH Host**.<br>3. **Workday:** Update the SSH Host Key / re-verify endpoint. |
| **`Algorithm negotiation fail`** (`jschProposal` vs `serverProposal`, e.g., `rsa-sha2-512`) | Target server upgraded to modern SSH ciphers/signatures and rejected older `ssh-rsa` defaults. | Update allowed signatures/ciphers in Control-M MFT `aft_configurable.properties` (requires MFT 9.0.21+ / Java 17) or align ciphers with vendor. |
| **`No such file` (SFTP Status `2`)** | File is not there yet, wrong folder path (relative vs full path), capitalization mismatch (`Priya.csv` vs `priya.csv`), or bad wildcard. | 1. Use the **full directory path** (leading `/`, trailing `/` if needed).<br>2. Check case sensitivity.<br>3. In Workday, use only `*` and `?` wildcards and **never start a pattern with `*`**! |
| **`Permission denied` (SFTP Status `3`) / `Write error`** | Account is read-only or cannot **rename/delete** files. Very common when Workday's **`Use Temp File`** writes a `.tmp` file and tries to rename it! | 1. Ask SFTP admin for write + rename + delete permissions on that folder.<br>2. In Workday Delivery/Retrieval service, **uncheck `Use Temp File`** if the server forbids renames or immediately moves uploaded files. |
| **Transfer hits 100% then fails (`inputstream is closed` / `IO Exception`)** | Stateful firewall dropped the idle control channel before final close acknowledgement, or a virtual directory moved the file mid-close. | Check firewall idle timeout, disable `Use Temp File`, and confirm virtual directory behavior with vendor. |
| **0-Byte or Half-Written (Truncated) File** | File was picked up **while the sender was still writing it**, or target disk is full (SFTP Status `4: Failure`). | In Control-M File Watcher, set **Minimum File Size** + **File Stable interval** (e.g., unchanged for 15–30s), or have sender write `.tmp` and rename to `.csv` when done. |
| **PGP Decryption / Encryption Failed** | Wrong PGP key attached, PGP key expired, or sender forgot to encrypt/sign the file. | Check key expiry date, verify **Vendor Public Key** is used for Outbound and **Workday Private Key** is used for Inbound (remember: PGP private keys never migrate via OX!). |

---

## Part 3: Where to Go in Workday to Find Integration Errors (Step-by-Step)

### The 4 Places to Check in Workday (In Order!)

1. **`Integration Events` report** *(Your #1 Daily Dashboard)*
   - Type `Integration Events` in the Workday search bar.
   - Filter by **Integration System** (e.g., `INT_001_Worker_Export`), **Date Range**, and **Status** (`Failed`, `Completed with Errors`, `Completed with Warnings`).
2. **`Process Monitor` report**
   - Type `Process Monitor` in the search bar — shows ALL currently running, queued, and recently finished background processes across Workday (great for spotting stuck/long-running jobs or Import Web Services!).
3. **`View Integration System` → `Events` tab**
   - Search for the integration by name → open it → click the **Events** tab to see its full run history side-by-side (easy to compare today's failed run against yesterday's green run!).
4. **Inside the Integration Event (The 4 Key Tabs)**
   Click the Integration Event link (e.g., `Integration: INT_001_Worker_Export on 12/16/2026`) and inspect:
   - **Overview tab:** Status, Start/End time, Launch Parameters, Initiated By (was it the ISU or a human?).
   - **Messages tab:** Every Warning, Error, and Critical message! Read all **4 parts** of each Workday message:
     - **Context:** Which worker/object/map failed (e.g., `Priya Sharma (E1001)`).
     - **Condition:** What went wrong (e.g., `Invalid Reference ID`).
     - **Requirement:** What valid value Workday expected.
     - **Response:** Workday's suggested fix!
   - **Output Files tab:** Download the actual generated file, error log, or transformed CSV to inspect what Workday produced (keep dummy data safe — never paste real employee PII into chat!).
   - **Sub-Processes / Integration Events tab:** For EIBs, Core Connectors + Document Transformation (DT), or Studio — **always drill into the child sub-process** (like the DT transform step or Delivery step) where the real root-cause error lives!

---

### What Every Workday Integration Event Status Means

| Workday Event Status | What It Indicates | Did Data Move? | What You Should Do |
| --- | --- | --- | --- |
| **`Initiated` / `Processing`** | Queued or actively running. | In progress | Click Refresh (or click the Event name). Only investigate if it runs way past normal duration. |
| **`Completed`** | Zero warnings, zero errors. | **Yes** | **Watch out for silent issues!** Check Output Files size/row count — a broken filter or missing ISSG permission can produce a `Completed` event with **0 rows** or **blank columns**! |
| **`Completed with Warnings`** | Finished with 1+ Warning messages (capped at 500), no Errors/Critical. | **Yes** (data still sent/loaded!) | Open **Messages** tab! Common cause: **Field Truncation** (value longer than vendor max length) or optional Integration Map value missing. Confirm with business whether warnings are acceptable. |
| **`Completed with Errors`** | Finished with 1+ Error messages (stops at 500 errors), no Critical error. | **Inbound:** Valid rows loaded, bad rows skipped!<br>**Outbound:** **NO data transmitted** (full error report generated). | Open **Messages** tab, fix bad worker data / Reference IDs / Integration Maps, then rerun (for Inbound, **only reload the skipped/failed rows** so you don't duplicate already-loaded rows!). |
| **`Failed`** | Hit a **Critical** non-recoverable error and aborted immediately. | **No** | Open **Messages** + **Sub-Processes** tabs. Common causes: SFTP connection failure, broken XSLT, missing PGP key, or security failure. |
| **`Aborted`** | An administrator manually stopped the event. | Partial or No | Check who aborted it and why before relaunching. |
| **`Not Run due to Exceptions on Future Process`** | Scheduled run could not even start due to critical setup/security exceptions (e.g., schedule owner or ISU lost security). | **No** | Check the schedule owner / ISU account (is it locked or missing domain access?) and Integration Notifications. |

---

### Common Workday Integration Errors — What Each Indicates & How to Resolve

| Error Category | Typical Workday Symptom / Message | What It Indicates | How to Resolve |
| --- | --- | --- | --- |
| **1. Security / ISU / ISSG (The #1 Silent Trap!)** | Event says `Completed`, but columns are **blank** or file has **0 rows**; or `Not Authorized` / `Not Run due to Exceptions`. | The Integration System User (**ISU**) / **ISSG** lacks View/Get domain security on a Custom Report, Data Source, Calculated Field, or Web Service operation (or forgot **Activate Pending Security Policy Changes**!). | 1. Run **View Security for Securable Item** on the report/field/domain.<br>2. Grant **Get/View** to the ISSG.<br>3. Run **`Activate Pending Security Policy Changes`**!<br>4. Retest in Sandbox. |
| **2. SFTP Delivery / Retrieval Error** | `Failed` on Delivery/Retrieval sub-process: `Connection reset`, `Auth fail`, `No such file`, `Write error`. | Firewall blocking Workday IP, wrong SFTP credentials/SSH key, bad path, or `Use Temp File` rename blocked. | Match the exact error in **Part 2's SFTP Decoder Table** above. Also check **Sandbox Post-Refresh**: did a refresh overwrite your test SFTP endpoint with Production's? |
| **3. Inbound EIB Validation / Reference ID Error** | `Completed with Errors`: `Invalid ID value` or `Instance not found` for row 14. | A Reference ID (Cost Center, Location, Employee ID) in the Excel template doesn't exist in Workday or has a typo/trailing space. | 1. Read **Context** & **Condition** in Messages tab.<br>2. Verify the exact ID in Workday's **Integration IDs** report.<br>3. Test in Sandbox with **`Validate Only`** and a low **`Load Error Limit`** (e.g., 10) first! |
| **4. Missing Integration Map Value** | `Completed with Warnings` or `Errors`: `No mapping found for internal value 'SG-01'`. | A new Workday code (Location, Company, Earnings Code) was created by HR/Finance, but nobody added it to the Core Connector's **Integration Map**. | Open Integration System → **Configure Integration Maps** → map the new Workday value to the vendor's external code → rerun. |
| **5. Document Transformation (XSLT) Error** | `Failed` on the **Document Transformation** sub-process (`XSLT compilation error`, `Invalid XML`, or `Out of memory`). | Syntax bug in the attached `.xsl` file, unexpected null/special character (`&`, `<`) in data, or file too large (XSLT memory can reach ~10x input size). | Inspect the **DT sub-process** Messages & Output XML, test the XSLT locally against a small dummy XML snippet, fix escaping/memory, and re-upload. |
| **6. Custom Report / RaaS Error** | Outbound EIB fails on **Get Data** step: `Report not enabled as Web Service` or `Invalid prompt value`. | Someone edited the Custom Report and broke a prompt, deleted a Calculated Field, or turned off **Enable as Web Service**. | Run the Custom Report standalone in Workday first! Verify **Enable as Web Service** is checked and all required prompts have valid values on the EIB. |
| **7. Weekly Service Update / Schedule Conflict** | Scheduled job delayed or failed during Saturday maintenance window. | Workday's **Weekly Service Update** paused/restarted background services during the scheduled run time. | Reschedule outside the Weekly Service Update window and configure **Integration Notifications** to alert on `Failed` / `Completed with Errors`. |

---

## Part 4: The 5-Minute Triage Checklist (When Something Breaks at 8:00 AM!)

1. **Where did it stop?** Check the chain left-to-right: **Workday Integration Event** → **SFTP Staging Folder** → **Control-M Job (Monitoring Domain)** → **Vendor System**.
2. **Capture the 4 pieces of evidence before touching anything:**
   - Exact **Integration Event / Control-M Job name & timestamp**
   - Exact **Status** (`Failed`, `Completed with Errors`, `Ended Not OK`, `OSCOMPSTAT`)
   - Exact **Error text** from Workday **Messages** tab or Control-M **Output (Sysout)**
   - **File presence & size** on SFTP (0 bytes? missing? wrong filename?)
3. **Never blindly rerun in Production** until you know whether data was already partially sent or loaded (remember: Inbound EIB loads valid rows and skips bad ones!).
4. **Never paste real employee PII** (names, salaries, national IDs) into chat or tickets — reference dummy examples (`Priya`, `E1001`) or Integration Event IDs only.
