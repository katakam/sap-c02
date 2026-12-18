# Workday Report Building, RBO Field Hunting & Calculated Fields — Complete Plain-English Workflow

> **Audience:** Anyone brand new to IT or Workday who wants a clear, repeatable, non-exhaustive way to find ANY field in Workday (even across multiple Related Business Objects) and pick the exact right Calculated Field every time.
>
> **Interactive version:** Also built into the live [Workday Integration Book](https://katakam.github.io/sap-c02/workday-integration-book/) (Library, Playbooks, Animations, Labs → *Report Field Hunter & RBO Hop Planner*, and Quiz).

---

## Why Report Building Feels Exhaustive (And How to Fix It)

When you are new to Workday, building a report often feels like an endless maze:
> *"I start on the Primary Business Object → open an RBO → look at its fields → oops, that field is ITSELF another RBO → open THAT RBO → now I'm lost and don't know which Calculated Field to use!"*

You do **NOT** need to wander through Workday blindly. Experienced Workday report writers follow a **7-step repeatable workflow** using **4 built-in Workday X-ray tools** and **1 simple rule for building Calculated Fields**.

---

## Part 1: The 4 Built-In Workday X-Ray Tools (Stop Guessing!)

Before you ever open `Create Custom Report`, know these 4 read-only lookup tools:

| Tool / Report Name | How to Open It | What It Tells You in 30 Seconds |
| --- | --- | --- |
| **1. `Data Sources` report** | Search bar → type `Data Sources` | Shows every Data Source, its **Primary Business Object (PBO)**, whether it is **Indexed** (faster!), its built-in **Data Source Filters**, prompts, and **Permitted Security Groups**. |
| **2. `Report Fields and Values`** *(The #1 Secret Shortcut!)* | Open ONE test record (e.g., Priya `E1001`) → click **Related Actions (`...`) → Reporting → Report Fields and Values** → pick a Business Object → press **Ctrl+F** | Literally lets you search for the exact text you see on screen (e.g., `"Finance"` or `"priya@company.com"`) and shows you the **exact Workday field name** AND confirms it actually has data populated! |
| **3. `Business Object Details` report** | Search bar → type `Business Object Details` → pick your Business Object (e.g., `Worker`) | Workday's master blueprint with 4 tabs: **Fields** (exact names & types), **Related Business Objects** (every link + whether it is **1:1 Single Instance** or **1:M Multi-Instance**), **Data Sources**, and **Reports** (existing reports you can copy!). |
| **4. `Report Fields` report** | Search bar → type `Report Fields` | Searches across **ALL** Business Objects by keyword. Click Related Actions on any field → check **Authorized Usage** (`Default Areas` = usable everywhere; otherwise restricted to certain areas like Business Rules). |

---

## Part 2: The 7-Step Repeatable Report Building Workflow

Follow these 7 steps in order for every new report or column request:

### Step 1 — Define the Grain ("1 Row = 1 What?") & Pick Your Data Source
Ask: *"What should ONE row in my final spreadsheet represent?"*
- One **Worker**? → Primary Business Object (PBO) = `Worker`
- One **Position**? → PBO = `Position`
- One **Case**? → PBO = `Case`
- One **Payroll Result**? → PBO = `Payroll Result`

Run the **`Data Sources`** report and choose a Data Source whose PBO already holds **most** of your columns.
- **Pro tip:** Prefer an **Indexed** Data Source (like `Workers for HCM Reporting`) over a non-indexed one when available — it runs dramatically faster.
- **Shortcut:** If you find yourself needing 3+ hops on every column, stop and check if a different Data Source starts closer to your data!

### Step 2 — Find the Exact Field Name in 60 Seconds (`Report Fields and Values`)
Never scroll through 4,000 field names guessing!
1. Open ONE real test person in Sandbox (e.g., `Priya`, `E1001`).
2. Click **Related Actions (`...`) → Reporting → Report Fields and Values**.
3. Pick the Business Object (start with `Worker`), press **Ctrl+F**, and search for the exact value you see on Priya's profile (like her Cost Center code `CC-400` or job title `Data Analyst`).
4. Write down the **exact Workday field name** and confirm it isn't blank.

### Step 3 — Check the Map (`Business Object Details`)
Run **`Business Object Details`** for your PBO (e.g., `Worker`):
- Is the field on the **Fields** tab? → **0 hops** (it's right on your PBO!).
- Not there? Open the **Related Business Objects** tab and find the linked object (e.g., `Manager`, `Additional Jobs`, `Payroll Results`, `Dependents`).
- Look at the link field's **Field Type**:
  - **Single Instance (`1:1`)** → Each row has **at most ONE** linked card (e.g., 1 Worker → 1 Manager; 1 Case → 1 Worker).
  - **Multi-Instance (`1:M`)** → Each row can have **MANY** linked cards (e.g., 1 Worker → many Dependents, many Additional Jobs, many Payroll Results).
- **Bonus shortcut:** Check the **Reports** tab on `Business Object Details` — a Workday-delivered standard report may already have the exact field you need, and you can inspect or copy it!

### Step 4 — Apply the Depth Rule (Do You Even Need a Calculated Field?)

| Report Type | Direct Reach (No Calculated Field Needed) | When You MUST Build a Calculated Field |
| --- | --- | --- |
| **Simple** or **Matrix** Report | **0 hops** (PBO fields only) | **Any** RBO field (even 1 hop away) must be promoted to the PBO with a Calculated Field. |
| **Advanced** Report | **1 hop** (`PBO → RBO`)! Just pick the RBO in the report's **Business Object** column. | Only needed when: (1) going **2+ hops** (`PBO → RBO → RBO`), (2) filtering/picking 1 winner from a `1:M` list, (3) grouping/sorting/totaling on an RBO field, (4) doing math/text/date formatting or If/Else logic. |

> **Beginner lifesaver:** On an Advanced Report, do **NOT** build an LRV Calculated Field just to show a 1-hop field (like `Worker → Manager → Email` or `Worker → Dependents → Name`). Just pick the RBO in the report's Business Object column! Extra Calculated Fields slow your report down.

### Step 5 — Draw the Hop Chain & Tag Every Arrow (`1:1` vs `1:M`)
Whenever you need to cross **2+ hops** (an RBO of an RBO) or tame a `1:M` list, draw the chain on paper first:

```text
Example A (1:1 → 1:1):
Case (PBO) ──[1:1: Worker]──▶ Worker ──[1:1: Manager]──▶ Manager ──▶ Work Email

Example B (1:M → field):
Worker (PBO) ──[1:M: Payroll Results]──▶ Payroll Result ──▶ Gross Pay

Example C (1:1 → 1:M):
Case (PBO) ──[1:1: Worker]──▶ Worker ──[1:M: Additional Jobs]──▶ Position / Job
```

### Step 6 — Build Calculated Fields INSIDE-OUT (Right to Left!)
This is the #1 secret that makes multi-hop Calculated Fields effortless:
**Never start at the PBO.** Always start at the **rightmost (deepest) RBO** and walk **backwards** toward your PBO:
- Every **`1:M`** arrow → tame it first:
  - Need **1 winner** (latest, earliest, first, last)? → **Extract Single Instance (ESI)** *(this converts `1:M` into `1:1`!)*
  - Need a **filtered list** (multiple rows)? → **Extract Multi-Instance (EMI)**
  - Need **distinct linked records**? → **Aggregate Related Instances (ARI)**
  - Need **how many**? → **Count Related Instances**
  - Need **how much**? → **Sum Related Instances**
- Every **`1:1`** arrow → cross it with **Lookup Related Value (LRV)**!

### Step 7 — Test 3 Edge Cases & Check Security
Before calling the report done, test in Sandbox with **3 dummy records**:
1. A record with **0 related rows** (e.g., a new hire with 0 payroll results or 0 dependents).
2. A record with **1 related row**.
3. A record with **2+ related rows** (to make sure you didn't accidentally duplicate rows!).

If a column is **blank** (not an error — Workday usually shows blank instead of crashing):
1. Check **`Report Fields` → Authorized Usage** (`Default Areas`).
2. Check **Domain Security** for the user or **ISSG** (if used in an integration/RaaS).

---

## Part 3: Exhaustive Calculated Field Decision Guide (Plain English)

### The 3-Question Mental Model
Ignore all technical jargon and ask:
1. **Where am I standing right now?** → That is the Business Object you put in `Create Calculated Field`.
2. **Where does the answer live, and how many answers could exist?**
   - Same card (`0 hops`)
   - Linked card, max 1 match (`1:1` Single Instance)
   - Linked card, many matches (`1:M` Multi-Instance)
3. **What do I need to do with it?** → Match the table below!

---

### A. Hopping & Working with Related Objects (The Big 4)

| Function | Plain-English Job | Works On | Input → Output | Dummy Example (`Priya`, `E1001`) | Common Trap |
| --- | --- | --- | --- | --- | --- |
| **Lookup Related Value (`LRV`)** | Step across a **1:1** link and bring back 1 field onto your current card. | `1:1` Single Instance link | Single Instance → Any field type | On `Worker`, hop via `Manager` (1:1) and return `Manager's Work Email`. | **Cannot** cross a `1:M` list! If your link is `1:M`, use `ESI` first. |
| **Extract Single Instance (`ESI`)** | Pick **ONE single winner** from a `1:M` list (filter + sort + pick 1st/last). | `1:M` Multi-Instance list | Multi-Instance → Single Instance (`1:1`) | On `Worker`, from `Payroll Results` (1:M), filter `Completed`, sort newest-first, pick 1st → returns 1 Payroll Result. | Forgetting to set a **Sort Field** + direction, or picking a huge unfiltered source list (slow!). |
| **Extract Multi-Instance (`EMI`)** | Filter a `1:M` list to keep **all rows** matching a True/False rule (or combine two lists: subset/union/intersect/except). | `1:M` Multi-Instance list | Multi-Instance → Filtered Multi-Instance | On `Worker`, filter `Additional Jobs` to keep only `Status = Active` (returns Priya's 2 active jobs). | Using `EMI` when your vendor CSV column only has room for **1** value (use `ESI` instead!). |
| **Aggregate Related Instances (`ARI`)** | Collect distinct linked records. | Items that point to other records | Related records → List | Three jobs use two profiles. Show each profile once. | Expecting a number instead of a list. |
| **Count Related Instances** | Count matching records. | Related list | List → Number | Priya has two meal lines and one taxi line. Count only meals to get 2. | Ignoring what the running account can see. |
| **Sum Related Instances** | Add a value from each matching record. | Numeric or currency field on related records | List → Number or amount | Meal amounts of 12 and 18 Singapore dollars total 30 Singapore dollars. | Mixing currency codes. |

See Calculated Fields v28, pp. 80–86, Count Related Instances and Sum Related Instances, and p. 159, Appendix C, Aggregate Related Instances.

---

### B. Decisions, Rules & Buckets (Logic)

| Function | Plain-English Job | Input → Output | Dummy Example (`Priya`, `E1001`) | Common Trap |
| --- | --- | --- | --- | --- |
| **True/False Condition (`T/F`)** | Create a reusable **Yes / No** test (`AND` / `OR` rules). Powers filters, `EMI`, `ESI`, `ARI`, Eligibility, and `Evaluate Expression`. | Any fields → Boolean (`True` / `False`) | `CF_TF_SG_Employee`: `Country = Singapore AND Worker Type = Employee`. | Mixing up `AND` vs `OR` — always test on someone who should be `False`! |
| **Evaluate Expression (`EE`)** | **If / Else-If / Else** branching: tests `T/F` rules top-to-bottom and returns the value for the **first** `True` match. | `T/F` rules + Return values → Text / Number / Date / Instance | If `Country = SG` return `NRIC`; else if `Country = US` return `SSN`; Default = `National ID`. | **Leaving Default Value blank!** Also: you need **Global Constants** to return fixed words like `"Eligible"`. |
| **Lookup Range Band** | Bucket **one number** into clean min-to-max labels (simpler than 5 `T/F` rules in `Evaluate Expression`). | 1 Numeric field → Text label | Tenure `0–1 yr` = `"New"`, `1–5 yrs` = `"Core"`, `5+ yrs` = `"Senior"`. | Watch boundary overlap (e.g., `0 to <1` vs `1 to <5`). |

---

### C. Text Formatting & Cleanup

| Function | Plain-English Job | Dummy Example (`Priya`, `E1001`) | Common Trap |
| --- | --- | --- | --- |
| **Concatenate Text** | Glue 2+ text values together (add a Global Text Constant for spaces or dashes). | `"E1001"` + `"-"` + `"Priya"` → `"E1001-Priya"` | If you need a separator like `-` or space, create a Global **Text Constant** first. |
| **Substring Text** | Slice out part of a text string (by character position or before/after a delimiter). | First 4 chars of Cost Center `"CC40-Finance"` → `"CC40"`. | Watch out for varying string lengths; delimiter-based slicing is safer than fixed positions. |
| **Format Text** | Change case (`UPPERCASE`, `lowercase`, `Title Case`) or trim spaces. | `"priya sharma"` → `"PRIYA SHARMA"` for a strict payroll vendor. | Only works on text fields. |
| **Text Length** | Count how many characters are in a text string (great for validation rules!). | Length of `"E1001"` → `5`. | Spaces count as characters. |

---

### D. Dates & Time-Travel (Effective-Dated History)

| Function | Plain-English Job | Dummy Example (`Priya`, `E1001`) | Common Trap |
| --- | --- | --- | --- |
| **Format Date** | Change how a date looks as text (`YYYYMMDD`, `DD/MM/YYYY`, `YYYY-MM-DD`). | `2024-01-15` → `"20240115"` for a payroll file. | **Outputs Text!** Never sort or do date math on a `Format Date` field — format it **last**. |
| **Date Difference** | Calculate Days, Months, or Years between two dates (e.g., tenure or probation length). | Days between `Hire Date` and `Today` → `420`. | Check whether the result should be rounded or truncated. |
| **Increment or Decrement Date** | Add or subtract days, months, or years to a date. | `Hire Date + 90 days` = Probation End Date. | Be careful with month-end dates (Jan 31 + 1 month). |
| **Build Date** | Construct a date from Year, Month, Day fields/constants (e.g., `Jan 1` of current year). | Build `2026-01-01` dynamically for start-of-year comparisons. | Check leap years if hardcoding Feb 29. |
| **Lookup Value as of Date (`LVD`)** | Read what an **effective-dated** field's value was on a past or future date. | Priya's `Base Pay` as of `2026-01-01` next to her current `Base Pay`. | Only works on **effective-dated** fields! |

---

### E. Math, Numbers, Organizations & Constants

| Function | Plain-English Job | Dummy Example (`Priya`, `E1001`) | Common Trap |
| --- | --- | --- | --- |
| **Arithmetic Calculation** | Add (`+`), Subtract (`-`), Multiply (`*`), or Divide (`/`) numeric/currency fields. | `Annual Bonus / 12` = Monthly Bonus. | **Division by zero!** Check "Return Zero on Error" or guard with `Evaluate Expression`. |
| **Format Number** | Control decimal places, leading zeros, or remove commas for vendor files. | `4200.5` → `"004200.50"`. | Outputs **Text** — do all math first, format last. |
| **Convert Currency** | Convert a currency field into a reporting currency (e.g., SGD → USD). | Convert Priya's `SGD 6,000` salary into `USD`. | Confirm which exchange rate date/type Finance uses. |
| **Lookup Organization / Lookup Hierarchy** | Pull a worker's Company, Cost Center, Division, or top-level Supervisory Org from an org hierarchy. | Get Priya's **Level 2 Division** from her Supervisory Org hierarchy. | Confirm the exact hierarchy level with HR (orgs can have uneven depth!). |
| **Text / Numeric / Date Constant** | Fixed value created on Business Object = **`Global`** so `Evaluate Expression` and `Concatenate Text` can reuse it. | `CF_TC_Dash` = `"-"` on `Global`. | Always search existing Global constants before creating duplicates! |

---

## Part 4: 5 Worked Multi-Hop Recipes (Copy-Paste Mental Models)

### Recipe 1: `Case` (PBO) → `Worker` (1:1) → `Manager` (1:1) → `Work Email`
- **Chain:** `Case --(1:1)--> Worker --(1:1)--> Manager --> Work Email` (2 hops!)
- **Build Inside-Out:**
  1. On **`Worker`**: Create `LRV` (`CF_LRV_Worker_Mgr_Email`) → Lookup Field = `Manager`, Return Value = `Work Email`.
  2. On **`Case`**: Create `LRV` (`CF_LRV_Case_Mgr_Email`) → Lookup Field = `Worker`, Return Value = `CF_LRV_Worker_Mgr_Email`.

### Recipe 2: `Worker` (PBO) → Last Completed `Payroll Result` (1:M) → `Gross Pay`
- **Chain:** `Worker --(1:M)--> Payroll Results --> Gross Pay`
- **Build Inside-Out:**
  1. On **`Payroll Result`**: Create `T/F Condition` (`CF_TF_Payroll_Completed`) → `Result Status = Completed`.
  2. On **`Worker`**: Create `ESI` (`CF_ESI_Last_Completed_Payroll`) → Source = `Payroll Results`, Condition = `CF_TF_Payroll_Completed`, Sort = `Pay Period End Date` (Descending), Occurrence = `First`. *(Turns 1:M into 1:1!)*
  3. On **`Worker`**: Create `LRV` (`CF_LRV_Last_Gross_Pay`) → Lookup Field = `CF_ESI_Last_Completed_Payroll`, Return Value = `Gross Pay`.

### Recipe 3: `Case` (PBO) → `Worker` (1:1) → Active `Additional Jobs` (1:M)
- **Chain:** `Case --(1:1)--> Worker --(1:M)--> Additional Jobs`
- **Build Inside-Out:**
  1. On **`Position` / `Worker Job`**: Create `T/F Condition` (`CF_TF_Active_Job`) → `Status = Active`.
  2. On **`Worker`**: Create `EMI` (`CF_EMI_Active_Addl_Jobs`) → Source = `Additional Jobs`, Condition = `CF_TF_Active_Job`.
  3. On **`Case`**: Create `LRV` (`CF_LRV_Case_Active_Addl_Jobs`) → Lookup Field = `Worker`, Return Value = `CF_EMI_Active_Addl_Jobs`.

### Recipe 4: `Worker` (PBO) → Count of Active `Dependents` (1:M)
- **Chain:** `Worker --(1:M)--> Dependents` → Single Number
- **Build Inside-Out:**
  1. On **Dependent**, confirm what “active” means with the benefits owner. Use a True/False Condition called `CF_TF_Dependent_Active` based on the agreed fields.
  2. On **Worker**, create **Count Related Instances**. Set Related Field to `Dependents` and count instances where `CF_TF_Dependent_Active` is true.
  3. Test with two qualifying dependents and one excluded dependent. Expect 2. Check that the intended account can see both qualifying records.

### Recipe 5: Conditional Vendor Column (`If SG then NRIC, else National ID`)
- **Chain:** Same card (`Worker`), no hop needed!
- **Build:**
  1. On **`Worker`**: Create `T/F Condition` (`CF_TF_Is_Singapore`) → `Primary Work Address - Country = Singapore`.
  2. On **`Worker`**: Create `Evaluate Expression` (`CF_EE_Vendor_Gov_ID`) → Return Type = `Text`, Default Value = `Primary National ID`, Condition 1 = `CF_TF_Is_Singapore` → Return = `Singapore NRIC`.

---

## Part 5: Naming Convention & Quick Troubleshooting

### Clean Naming Convention (Saves Your Future Self!)
Prefix every Calculated Field with `CF_<Function>_<ShortMeaning>` so you can find it instantly:
- `CF_TF_...` (True/False)
- `CF_LRV_...` (Lookup Related Value)
- `CF_ESI_...` (Extract Single Instance)
- `CF_EMI_...` (Extract Multi-Instance)
- `CF_ARI_...` (Aggregate Related Instances, a distinct list)
- `CF_CRI_...` (Count Related Instances)
- `CF_SRI_...` (Sum Related Instances)
- `CF_EE_...` (Evaluate Expression)
- `CF_FD_...` (Format Date)
- `CF_TC_...` / `CF_NC_...` (Global Text / Numeric Constant)

### Top 5 Beginner Traps (And Instant Fixes)
1. **Column shows blank (no error):** Check `Report Fields → Authorized Usage` and check if the user/ISU's security group has domain access to **every** field inside the CF chain.
2. **Lookup Field dropdown won't show my RBO:** That link is **1:M (Multi-Instance)**, not `1:1`! Confirm in `Business Object Details`, then build an `ESI` first.
3. **Rows suddenly doubled/tripled:** You added a `1:M` RBO column directly on an Advanced Report without `ESI`/`EMI` or subfiltering.
4. **Report times out / runs super slow:** Switch to an **Indexed Data Source**, remove unnecessary 1-hop LRV fields on Advanced Reports, and filter early inside `ESI`/`EMI` and Data Source Filters.
5. **Can't type a fixed word like `"Yes"` in Evaluate Expression:** Create a Global **Text Constant** (`Business Object = Global`) first, then select it as the Return Value.
