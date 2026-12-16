# Workday Functional Navigator — "Which Screen Do I Go To?" (Zero-Jargon Guide)

> **Why this guide exists:** When complexity hits in Workday (for example: *"Find workers with Additional Jobs, check which Additional Job was ended/terminated, get the end reason and effective date"*), jumping straight into Custom Reports or Calculated Fields feels impossible.
>
> **Golden rule of senior Workday builders:** **Always see the data on screen FIRST on 1 real test person in Sandbox** before you ever touch a report or integration!
>
> **Interactive version:** Also built into [Workday Integration Notes](https://katakam.github.io/sap-c02/workday-integration-book/) (Labs → **Which Workday Screen Do I Go To?**, Animation `a-functional-nav`, Playbooks, and tap-to-peek plain-English hints).

---

## Part 1: The 4-Step Functional Approach (Whenever Complexity Hits!)

Whenever someone hands you a tricky requirement, do NOT panic and do NOT start building a report yet. Follow these **4 calm steps** in Sandbox:

### Step 1 — Find 1 Real Example Person Who Has That Exact Scenario
- Need **Additional Jobs + Ended/Terminated**? Ask HR (or run `Find Workers`) for ONE test worker in Sandbox (like `Priya`, `E1001`) who actually has an Additional Job or an ended job.
- Seeing 1 real case makes 90% of the confusion disappear immediately.

### Step 2 — Go to the Exact Screen Where That Info Lives (Use the Master Map Below!)
- Open Priya's **Worker Profile** (just type her name or Employee ID in the top Workday search bar).
- Click the right left-hand tab (`Job`, `Personal`, `Compensation`, `Pay`, `Benefits`, `Time Off`, `Security`) so you can **see the exact dates, statuses, and values with your own eyes**.

### Step 3 — Use the 2 "Magic" Related Actions (`...`) Behind Any Screen
Hover over Priya's name (or any Job, Organization, Location, or Event) and click the **Related Actions (`...`)** button:
1. **Need the exact Report Field Name behind what you see?**
   → **Related Actions (`...`) → Reporting → `Report Fields and Values`** → press **`Ctrl+F`** and search the value on screen!
2. **Need the hidden Integration ID / Reference ID / WID?**
   → **Related Actions (`...`) → Integration IDs → `View IDs`**!

### Step 4 — Check `Worker History` If It's About a Change or Past Event
- Current screens (like `Job Details`) show **today's snapshot**.
- Past changes, ended jobs, terminations, reasons, who approved it, and **Effective Date vs. Entry Date** live in **Worker Profile → `Job` → `Worker History`**!
- Click the blue **Business Process Event** link (e.g., `End Additional Job: Priya Sharma`) → inspect **Overview** and **Process History**.

---

## Part 2: Master Map — "I Need This Info → Go to This Workday Screen"

| What Information You Need | Exact Workday Screen / Click Path | What You Will See There | Watch-Out / Pro Tip |
| --- | --- | --- | --- |
| **Name, Employee ID, Work Email, Phone, Address, National ID** | Search Worker → **Overview** / **Contact** / **Personal** tabs | Legal vs Preferred Name, Employee ID, Primary Work Email, Home Address, National IDs | Always check whether the vendor wants **Legal Name** or **Preferred Name**! |
| **Primary Job, Title, Manager, Location, FTE, Worker Type** | Search Worker → **Job** → **Job Details** | Job Profile, Business Title, Manager, Location, Hire Date, Continuous Service Date, Time Type, FTE | If a worker has multiple jobs, look for **Additional Jobs / Other Jobs** right on this screen! |
| **Additional Jobs (Active or Ended) & Primary vs. Secondary** | Search Worker → **Job** → **Job Details** (current) AND **Job** → **Worker History** (ended/past) | All current jobs (Primary + Additional), plus every `Add Additional Job`, `Switch Primary Job`, and `End Additional Job` event | **Huge gotcha:** `End Additional Job` does NOT terminate the worker—it only ends that extra job! |
| **Terminations, Hires, Promotions, Transfers, Reasons & Dates** | Search Worker → **Job** → **Worker History** → click the blue **Event** link | Full chronological timeline of every Staffing Business Process, **Effective Date**, **Entry Date**, **Reason**, and **Status** (`Completed`, `In Progress`, `Rescinded`) | Always check if an event was **Rescinded** or **Corrected**! |
| **Supervisory Org, Cost Center, Company, Division, Department** | Search Worker → **Job** → **Organizations** (and click any Org link!) | Every organization Priya belongs to; clicking the Supervisory Org shows **Members**, **Hierarchy** (levels up/down), and **Roles** | Use **Hierarchy** tab on the Supervisory Org to see which level is Division vs Department. |
| **Salary, Base Pay, Allowances, Bonus Plans, Grade, Comp History** | Search Worker → **Compensation** → **Compensation** / **Pay Change History** | Total Base Pay, Grade, Grade Profile, Allowance/Bonus/Stock plans, historical pay changes | If you need pay "as of Jan 1", check **Pay Change History** (and use `Lookup Value as of Date` in reports). |
| **Gross Pay, Net Pay, Payslips, Pay Group, Bank Account** | Search Worker → **Pay** → **Pay Calculation Results** / **Pay Group** / **Payment Elections** | Completed & In-Progress Payroll Results, Gross/Net amounts, Pay Period End Dates | In reports, `Worker → Payroll Results` is **1:M** (many pay periods)—use **ESI** (latest completed) + **LRV**! |
| **Dependents & Benefit Elections** | Search Worker → **Benefits** → **Benefit Elections** / **Dependents** | Active/waived plans, coverage dates, dependent names, relationships, active status | Always filter for **Active** dependents/elections so ended coverage isn't sent to vendors. |
| **Time Off, Leave of Absence (LOA), Balances** | Search Worker → **Time Off** / **Absence** | Time off requests, Leave of Absence start/estimated return dates, current balances | A worker on **Leave of Absence** is still Active (not Terminated), with an `On Leave` flag! |
| **Why Can't I (or the ISU) See a Field? (Security)** | Search Worker/ISU → **Security** → **Security Groups**; OR search **`View Security for Securable Item`** | Which Security Groups / ISSGs the account holds, and which Domains secure that exact field or report | After fixing security, ALWAYS run **`Activate Pending Security Policy Changes`**! |
| **Hidden Reference IDs & WIDs (for EIB / OX / Mapping)** | Click **Related Actions (`...`)** on ANY object → **Integration IDs → `View IDs`** (or run **`View Reference IDs`** / **`Integration IDs`** report) | Exact `Reference ID`, `Reference ID Type`, and 32-char `WID` | Never hardcode a `WID` when a `Reference ID` exists! |
| **Exact Report Field Name Behind Any Screen Value** | Click **Related Actions (`...`)** on the record → **Reporting → `Report Fields and Values`** → `Ctrl+F` | Every populated field name + live value on that Business Object | The #1 60-second shortcut—stops you from guessing among 4,000 fields! |
| **Who Approves What / What Sub-Process Fires Next?** | Search **`View Business Process Definition`** → pick BP (e.g., `Terminate`, `Add Additional Job`, `End Additional Job`) | Exact step order, approvals, condition rules, and **Sub-Processes** (e.g., Termination automatically calling `End Additional Job`!) | Shows why an action behaved the way it did functionally. |

---

## Part 3: Deep Walkthrough — Complexity Example: "Additional Jobs → Ended / Terminated"

This is one of the most common real-world tricky scenarios in Workday. Here is how to understand it functionally in 2 minutes:

### 1. How Workday Thinks About Multiple Jobs (Plain English)
Think of **Priya (`E1001`)** as a **Person/Worker** who can wear **more than one hat (Position/Job)** at the same time:
- **Hat #1 (Primary Job):** `Data Analyst` in `Finance Team` (her main job).
- **Hat #2 (Additional Job):** `Training Coordinator` in `HR Learning Team` (an extra job added via the **`Add Additional Job`** Business Process).

### 2. Three Completely Different Things Can Happen When a Job Ends!
Before building ANY report or integration, ask HR which of these 3 cases they mean:

| Scenario | What Happened Functionally | Workday Business Process | Priya's Worker Status After | Where You See It in UI |
| --- | --- | --- | --- | --- |
| **Case A: Only the Additional Job ended** | Priya stopped being Training Coordinator, but kept her main Data Analyst job. | **`End Additional Job`** | Still **Active** (1 job left) | **Worker Profile → Job → Worker History** → look for `End Additional Job` event! |
| **Case B: Priya left the company completely** | Priya resigned or was terminated. Workday terminates her Primary Job AND (if configured as a subprocess) automatically runs **`End Additional Job`** on her extra jobs too! | **`Terminate`** (+ subprocess `End Additional Job`) | **Terminated** (0 active jobs) | **Worker Profile → Job → Worker History** → look for `Terminate` event (and check its Sub-Processes)! |
| **Case C: Primary & Additional swapped** | Priya's Additional Job became her new Primary Job, and her old Primary Job ended. | **`Switch Primary Job`** + **`End Additional Job`** | Still **Active** | **Worker Profile → Job → Worker History** → look for `Switch Primary Job` + `End Additional Job`! |

### 3. Step-by-Step: How to Navigate & Build From This Functional Picture
1. **Open Priya (`E1001`) in Sandbox → `Job` → `Job Details`:** See her current Primary Job and any active Additional Jobs (click **Other Jobs** / **All Jobs**).
2. **Open `Job` → `Worker History`:** Find the `End Additional Job` or `Terminate` event → click into it → read **Effective Date**, **Entry Date**, and **Reason**.
3. **Check `Related Actions (...)` → `Reporting` → `Report Fields and Values`** on Priya (and on the Job/Position/Event) to grab the exact field names!
4. **Translate directly to your Report / Calculated Field:**
   - **Standing on `Worker` (PBO)?** `Additional Jobs` / `All Jobs` / `Worker History` are **1:M (Multi-Instance)** links!
   - Want **active** Additional Jobs only? → **EMI** (`Extract Multi-Instance`) with a `True/False` filter (`Active = True`).
   - Want the **most recently ended** Additional Job's end date or reason? → **ESI** (`Extract Single Instance`, filter `Ended/Terminated`, sort End Date descending, 1st occurrence) → then **LRV** to pull `End Date` or `Reason`!
   - **Pro Tip:** If the report is *all about* ended jobs/events (1 row = 1 event), check the **`Data Sources`** report for a **Staffing Events / Worker Events** Data Source — changing your PBO to the event itself often eliminates 2 hops of Calculated Fields!
