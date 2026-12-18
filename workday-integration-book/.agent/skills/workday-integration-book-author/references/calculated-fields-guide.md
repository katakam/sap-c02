# Calculated Fields for Non-Programmers — Blueprint

Use this blueprint to build Library terms, a Playbook/Guide section, an Animation, and an optional interactive **"Which Calculated Field Do I Need?"** Lab in the Workday Integration Book.

## 1. The 3-Question Mental Model
Teach non-programmers to ignore technical jargon first and answer three everyday questions:
1. **Where am I standing right now?** → That is your **Primary Business Object (PBO)** (e.g., *Worker*, *Case*, *Job Requisition*).
2. **Where does the answer live, and how many answers could exist?**
   - Right here on the same card? (No hopping needed—just format, combine, or test it.)
   - One hop away, **exactly 1** matching record (1-to-1)? (e.g., a *Case* has 1 *Worker*; a *Worker* has 1 *Manager*.)
   - One hop away, **a list of many** matching records (1-to-many)? (e.g., a *Worker* can have multiple *Additional Jobs*, *Dependents*, or *Job History* rows.)
3. **What do I need to do with it?**
   - **Grab it** as-is → `Lookup Related Value (LRV)`
   - **Filter a list** to keep matching rows → `Extract Multi-Instance (EMI)`
   - **Pick ONE winner** from a list (latest, earliest, first) → `Extract Single Instance (ESI)`
   - **Collect distinct linked records** → `Aggregate Related Instances (ARI)`
   - **Count matching records** → `Count Related Instances`
   - **Add matching amounts** → `Sum Related Instances`. Confirm the currency code is the same for all amounts.
   - **Make a Yes/No check** → `True/False Condition (T/F)`
   - **Pick different outputs based on rules (If / Else)** → `Evaluate Expression (EE)`
   - **Reshape text or dates for a vendor file** → `Concatenate Text`, `Format Date`, `Substring Text`, `Lookup Value as of Date`

## 2. Plain-English Scenario Matrix ("Why Choose Which CF?")

| Real-World Question | Relationship Shape | Pick This CF | Why? |
| --- | --- | --- | --- |
| "Show the Worker's Manager's Email on a Worker report." | 1-to-1 (`Worker` → `Manager`) | **LRV** (Lookup Related Value) | Each worker has one direct manager; LRV steps onto that related card and grabs one field. |
| "Show only a worker's *active* Additional Jobs." | 1-to-many (`Worker` → `Additional Jobs`) | **EMI** (Extract Multi-Instance) | A worker can hold several additional jobs; EMI filters the list down to only the rows matching your T/F condition. |
| "Get the *most recent* promotion date for a worker." | 1-to-many (`Worker` → `Job History`) | **ESI** (Extract Single Instance) | There are many history rows, but you want **just 1 winner** (sort newest-first, take the first occurrence). |
| "Count how many active dependents a worker has." | 1-to-many (`Worker` → `Dependents`) | **Count Related Instances** | Counts visible records that pass a condition on Dependent. |
| "What did Priya spend on meals?" | Expense Report → Expense Report Lines | **Sum Related Instances** | Two meal amounts of 12 and 18 Singapore dollars total 30 Singapore dollars. |
| "Which job profiles are used in the team?" | Jobs → Job Profile | **Aggregate Related Instances (ARI)** | Returns each linked profile once, even if two jobs share it. |
| "If Country is Singapore show NRIC, else show National ID." | Same object (conditional branching) | **T/F Condition** + **Evaluate Expression (EE)** | T/F checks the rule; EE returns the right value depending on whether the rule is true or false. |
| "Vendor needs `YYYYMMDD` instead of `DD/MM/YYYY`." | Same object (formatting) | **Format Date** | Data is already on the card—just needs the vendor's required format. |

Source for lists and totals — Calculated Fields v28, pp. 80–86, Count Related Instances and Sum Related Instances, and p. 159, Appendix C, Aggregate Related Instances.

## 3. Worked Multi-Hop Walkthrough: `Case` → `Worker` → `Additional Jobs`
Explain this classic real-world puzzle step by step using dummy data (`Case #C-401` for `Priya`, `E1001`, who has a primary job plus 2 additional jobs):
- **Why you can't do it in one step:** Your report starts on **Case** (the PBO). `Additional Jobs` does not live directly on the Case card—it lives on the **Worker** card.
- **Step 1 (optional filter on Worker):** If you only want *active* additional jobs, build a **True/False Condition** on the *Worker* / *Position* object (or filter inside EMI).
- **Step 2 (pull Additional Jobs on Worker):** On **Worker**, use **Extract Multi-Instance (EMI)** (or the delivered `Additional Jobs` multi-instance field) to hold the list of Priya's additional jobs—or **Extract Single Instance (ESI)** if you only want one specific additional job (e.g., the newest one).
- **Step 3 (hop from Case to Worker):** On **Case**, create a **Lookup Related Value (LRV)**:
  - *Lookup Field:* `Worker` (the 1-to-1 link from Case to Worker)
  - *Return Value:* the `Additional Jobs` field (or your EMI/ESI field built on Worker)
- **Key Beginner Takeaway:** Always build CFs **inside-out (target first, then hop back to your PBO)**. Build the helper field on *Worker* first, then use **LRV** on *Case* to pull it onto your report.
