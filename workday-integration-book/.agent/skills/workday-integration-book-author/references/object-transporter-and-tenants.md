# Object Transporter (OX), Customer Central & Tenant Refresh — Reference

Grounded in `Workday-Admin-Guide-Manage-Workday-2026-01.pdf` (pp. 747–795) and `Workday-Tenants-Refresh-and-Migration-v3.pptx`.

## Core Mental Model
- **Refresh flows DOWN:** Production is copied down onto Sandbox/Implementation, overwriting unsaved work there (like swapping in a fresh photocopy).
- **Migration (Object Transporter / OX) flows UP:** Only chosen **configuration objects + their dependencies** move up through **Customer Central** after automated checks.
- **What OX moves:** Custom reports, calculated fields, integrations, business process definitions, security policies (up to **300 instances** per configuration package, limited to types in the *Object Transporter Supported Objects (OX)* report).
- **What OX does NOT move:** Transactional or reference data (workers, payroll results, Locations). Missing target reference data must exist beforehand.

## Supported Tenant Paths
- `Implementation` → `Implementation`, `Sandbox`, `Preview`
- `Sandbox` → `Implementation`, `Production`, `Preview`
- `Preview` → `Implementation`, `Sandbox` (wait for Production delivery cycle if using new Preview-only features)
- **NOT supported:** `Implementation` directly to `Production` (must go through Sandbox first).

## The 4-Stage OX Migration Workflow
1. **Error Check:** Blocking errors stop the run on the *View Errors* page until fixed.
2. **Prerequisites Check:** Flags missing target instances or mismatched **Reference IDs** on *Pre-Check Migration* (create/align in target, or map to a compatible target instance).
3. **Pre-Migration Diff:** Groups objects into **New** (blue), **Modified** (orange), and **No Change** (gray). Use *View Dependencies*, *View Attribute Diff*, and *Manage Modified Instances* to exclude unwanted overwrites.
4. **Migration & Validation:** Copies current versions from source. **Modified objects overwrite target**—except **security policies**, which **merge by default** (unless switched to overwrite). Verify with *Post Migration* or *Tenant Compare* report.

## Critical Watchouts for Integration Beginners
- **Reference IDs:** OX treats two objects with the same Reference ID + Type as the exact same object. Align them *before* first migration (`Integration IDs` report + `Maintain Reference IDs` task).
- **Security & Access:** Customer Central username must match source & target usernames; source/target need `OX for Non-Implementers` and `Special OX Web Services` domains; Production migration requires a 30-day **Production Tenant Session** (`My Tenant Session`).
- **Migrating Integrations:** Add *Custom Reports* and *Business Process Definitions* as separate types in your package; create ISU/ISSG in the target first; **PGP private keys never migrate** (create in Prod, refresh down); X.509 uses *Migrate X.509 Private Key Pair*.
- **OX vs. Configuration Change Tracker vs. Configuration Extracts (`.dat`):**
  - **OX:** Best for isolated changes; auto-pulls dependencies.
  - **Configuration Change Tracker:** Project-based capture by user & timeframe; does *not* auto-add missing dependencies.
  - **Configuration Extracts (`.dat`):** Offline backup to survive a Sandbox refresh; cannot be loaded directly into Production (reload to Sandbox/Impl, then OX to Production).
