# Workday Tenant Migration (Object Transporter / OX) — Click-by-Click UI Guide & Animation Spec

> **For Antigravity:** Drop this file into `.agent/skills/workday-integration-book-author/references/` (or read it directly). Use it to:
> 1. Add a beginner-friendly **Object Transporter (OX) Click-by-Click UI Animation** to `content/anims-*.js` (matching the existing animation schema and dummy data like `E1001` / `Priya`).
> 2. Add/update Library quick-check terms (`Object Transporter`, `Customer Central`, `Configuration Package`, `Pre-Migration Diff`, `Tailored Loading`, `Production Tenant Session`, `Configuration Extract`, `Configuration Change Tracker`) and a **Safe Tenant Migration Playbook** in `content/`.
> 3. Run `python3 build.py` to rebuild `index.html` and `dist/workday-integration-book.html`, verify zero JS errors or broken `See also` links, and ensure `kb/docs/` PDFs remain gitignored before committing and pushing.

---

## 1. Plain-English Mental Model

Migrating between tenants means copying **configuration** (custom reports, calculated fields, integrations, business process definitions, security policies) from a **Source Tenant** (where you built and tested it, such as **Sandbox**) into a **Target Tenant** (such as **Production**).

- **Refresh flows DOWN:** Production is copied down onto Sandbox or Implementation, wiping unsaved work there.
- **Migration (Object Transporter / OX) flows UP:** Only chosen configuration objects (plus their automatic dependencies) move up through **Customer Central** after automated safety checks.
- **What OX moves:** Supported configuration objects (up to **300 instances** per package, listed in the *Object Transporter Supported Objects (OX)* report) plus their dependent configuration objects.
- **What OX does NOT move:** Live transactional or reference data (workers, payroll results, Locations). Missing target reference data must already exist in the Target Tenant.
- **Reassurance for beginners:** **Nothing changes in your Target Tenant until the very last button (`Start Migration`).** Every screen before that is purely a read-only safety check.

---

## 2. Before You Click Anything (3 Pre-Flight Checks)

1. **Confirm the allowed tenant path:**
   - Supported: `Implementation → Sandbox` (or Preview / another Implementation), and `Sandbox → Production` (or Implementation / Preview).
   - **Not supported:** `Implementation → Production` directly. Always move through Sandbox first.
2. **Moving into Production? Open a 30-day session first:**
   - Sign in to **Customer Central**.
   - Type `My Tenant Session` in the top search bar.
   - Select your **Production** tenant from the **Tenant** drop-down.
   - Click **Open Session** → sign in to Production when redirected → click **Allow**.
   - *(This session stays active for 30 days and closes if the Production account is locked or disabled.)*
3. **Verify Reference IDs & Security:**
   - If an object already exists in both tenants, verify it has the exact same **Reference ID** in both (`Integration IDs` report + `Maintain Reference IDs` task)—otherwise OX treats it as a separate object.
   - Your **Customer Central username** must match your username in both the Source and Target tenants.
   - Source and Target tenants must grant your security group `OX for Non-Implementers` and `Special OX Web Services`.

---

## 3. Click-by-Click UI Walkthrough (7 Steps)

### Step 1: Pack Your Changes in the Source Tenant
Sign in to your **Source Tenant** (e.g., Sandbox). Choose one of two paths:

- **Option A — Moving 1 single item** (e.g., one Custom Report):
  1. Open the item in Workday.
  2. Click its **Related Actions** icon (`...`).
  3. Select **Instance → Migrate with Object Transporter**.
  4. If **Implementation Type** is blank, select the valid type.
  5. *(Optional)* Enter your ticket/change number in **External Change Request ID** (for audit tracking in Customer Central).
  6. Click **Launch Object Transporter in Customer Central**.

- **Option B — Moving multiple items together** (up to 300 instances):
  1. Type `Create Configuration Package` in the top search bar.
  2. Enter a clear package name (and optional **External Change Request ID**).
  3. Select an **Implementation Type** from **Implementation Type(s) to Migrate** (e.g., *Integration Systems*).
  4. Click **Add/Edit Instances** and check the specific items you want.
  5. Click **Add Implementation Type(s)** if you also need *Custom Reports* or *Business Process Definitions* (these must be added as separate types when migrating integrations).
  6. Click **Done**.
  - *(Alternative shortcut: from any object's Related Actions menu, choose **Instance → Add Instance to Configuration Package** to add items one at a time, then review with `View Configuration Package`.)*

### Step 2: Launch the Migration in Customer Central
- If you created a package in the Source Tenant, open it and click **Migrate** (Workday redirects you to Customer Central with Source and Package pre-filled).
- Or sign in directly to **Customer Central**, open the **Object Transporter (OX)** worklet, and click **Migrate with Object Transporter**.
- Confirm or select:
  - **Source Tenant**
  - **Target Tenant**
  - **Configuration Package** (or single instance / security configuration package)
- Click **Migrate**.

### Step 3: Wait on the Pre-Migration Status Screen (Read-Only)
- Workday scans your package against the Target Tenant without modifying anything.
- Click **Refresh** periodically until the scan completes.
- **If blocking source errors exist:** Workday stops on the **View Errors** page and explains what to fix in the Source Tenant before retrying.
- **If no blocking errors exist:** Workday moves either to the **Prerequisites Check** (Step 4) or straight to the **Diff Report** (Step 6).

### Step 4: Resolve Missing Prerequisites (Only If Shown)
If Workday displays a **View Pre-Migration Check Report** button, click it. The **Errors** table lists prerequisites that are missing in the Target Tenant (either the object doesn't exist there, or its Reference ID doesn't match).

Resolve each row in one of two ways:
1. **Create or align in Target:** Open the Target Tenant in another browser tab and create the missing instance (or fix its Reference ID).
2. **Map it right inside OX (Tailored Loading):**
   - In the **Errors** table, click **Map Instance** on that row.
   - Enter the **Reference ID** of a compatible instance on the Target Tenant.
   - Click **Search**.
   - Check the matching row (same implementation type, most compatible) and click **Apply Mapping**.
- Once all rows are resolved, click **Rescan Target**.

### Step 5: Set Effective Date & Security Behavior (Only If Prompted)
- **Effective dates:** If any object is effective-dated, click **Set Effective Date Strategy** and pick a date for the package (or keep the default `01/01/1900`). Future effective dates cannot be migrated.
- **Security policies:** If modified security policies are detected, review the migration behavior:
  - **Merge (Recommended / Default):** Safely *adds* new permissions/security groups from Source without removing existing permissions in Target.
  - **Override:** Completely replaces the Target security policy with the Source version (destructive—use only when intentional).
  - **Manual Selection:** Choose Merge or Override row by row.

### Step 6: Inspect the Pre-Migration Diff Report (Most Important Safety Screen)
Click **Refresh** until **View Diff Report** appears, then click it. Nothing has touched the Target Tenant yet.

Review the color-coded tabs:

| Tab | Icon Color | What It Means | What Happens on Migration |
| --- | --- | --- | --- |
| **New** | Blue | Exists in Source, not yet in Target | **Added** to Target |
| **Modified** | Orange | Exists in both tenants, but differs | **Overwrites** Target *(except security policies, which merge by default)* |
| **No Change** | Gray | Identical in Source and Target | **Skipped** automatically |
| **Excluded** | — | Top-level items you unchecked | **Skipped** (only appears if you exclude items) |

**How to safely inspect an Orange (`Modified`) row:**
1. Click the **Modified** tab and expand the Implementation Type.
2. Click **View Dependencies** in the Dependencies column to inspect every dependent object coming along.
3. Click **View Attribute Diff** to compare exact field-by-field differences (`Change`, `Addition`, or `Removal`).
4. **To block an unwanted overwrite:** Click **Manage Modified Instances** → uncheck the box for the instance you want to skip → click **Save Changes** and confirm.
   - *(Note: Once you click Save Changes, you cannot re-check an excluded item in the same run—start a new migration if you change your mind.)*

### Step 7: Run the Migration & Verify
1. Once every **New** and **Modified** item is verified, click **Proceed with Migration** to review the final summary.
2. Click **Start Migration** *(this is the first and only moment Target changes)*.
3. When finished, click **View Post Migration Report** to verify every object succeeded *(Workday keeps this report for 2 years)*.
4. *(Optional)* Click **Run Tenant Compare** to compare Source vs. Target after the move.
5. Sign in to the **Target Tenant** and spot-check your report, business process, or integration.

---

## 4. Animation Storyboard Blueprint (For `content/anims-*.js`)

Use dummy data (`INT_001_Worker_Export`, `CR_Active_Workers`, `Priya` / `E1001`) to build an 8-frame interactive animation:

1. **Frame 1 — Two Directions:** Show `Refresh` flowing DOWN (`Production → Sandbox`) vs. `OX Migration` flowing UP (`Sandbox → Production`) via **Customer Central**.
2. **Frame 2 — Pack in Source (Sandbox):** Show `Create Configuration Package` bundling `INT_001_Worker_Export` + `CR_Active_Workers` + calculated field dependency.
3. **Frame 3 — Launch in Customer Central:** Show `My Tenant Session` (30-day Production auth) and selecting Source = `Sandbox`, Target = `Production`.
4. **Frame 4 — Gate 1 (Error Check):** Green check — no blocking source errors on `View Errors`.
5. **Frame 5 — Gate 2 (Prerequisites Check):** Yellow alert — `Location: Singapore-HQ` missing Reference ID match → resolved via `Map Instance` + `Rescan Target`.
6. **Frame 6 — Gate 3 (Pre-Migration Diff):** Show color-coded cards:
   - **Blue (`New`):** `INT_001_Worker_Export` (safe to add)
   - **Orange (`Modified`):** `CR_Active_Workers` (click `View Attribute Diff` — spot a Production hotfix filter!) → learner clicks `Manage Modified Instances` or reconciles first!
   - **Gray (`No Change`):** `CF_Worker_Email` (skipped)
7. **Frame 7 — Start Migration:** Click `Proceed with Migration` → `Start Migration` → target updated cleanly.
8. **Frame 8 — Post-Migration Check:** `View Post Migration Report` (saved 2 years) + spot-check in Target Tenant.

---

## 5. Quick Comparison: OX vs. Change Tracker vs. Configuration Extracts

| Tool | Best Used For | Key Strength | Main Watchout |
| --- | --- | --- | --- |
| **Object Transporter (OX)** | Isolated changes, custom reports, BPs, integrations, security packages | Auto-pulls dependencies & runs 3 pre-migration safety gates | Only supports OX-enabled object types |
| **Configuration Change Tracker** | Multi-object project work by specific user & date window | Captures broad work easily | Does **not** auto-add missing dependencies outside your timeframe |
| **Configuration Extracts (`.dat`)** | Saving Sandbox work offline before a weekly refresh | Lets you reload work into a refreshed Sandbox | **Cannot** load directly to Production (reload to Sandbox/Impl, then OX to Production) |

---

## 6. Integration-Specific UI Checklist
- Add **Custom Reports** and **Business Process Definitions** as separate Implementation Types in your package.
- Create the **ISU** and **ISSG** in the Target Tenant beforehand.
- **PGP private keys never migrate** — create them in Production and let refreshes carry them down (for X.509 keys, use the `Migrate X.509 Private Key Pair` task).
- **Email/Delivery safety:** Set notification/delivery restrictions in Production scoped to `SANDBOX` or `IMPL` so refreshes carry them down automatically and test runs never email real employees or vendors.
