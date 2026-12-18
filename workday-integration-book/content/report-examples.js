BOOK.reportExamples = [
  {
    "id": "r-manager-email",
    "title": "Worker to manager work email",
    "from": "Worker",
    "aliases": "manager email, supervisor email, boss contact, line manager work email, who does Priya report to",
    "row": "One row = one worker. Each worker should show one manager and that manager's work email. Before you build anything, check in your tenant that the manager link returns a single person and not a list.",
    "columns": [
      [
        "Employee ID",
        "Worker business object, candidate ID field",
        "E1001"
      ],
      [
        "Worker Name",
        "Worker business object, candidate name field",
        "Priya"
      ],
      [
        "Manager Name",
        "Follow the candidate manager link from the worker, then pick a name field",
        "Daniel"
      ],
      [
        "Manager Employee ID",
        "Manager's worker record, candidate ID field",
        "E0420"
      ],
      [
        "Manager Work Email",
        "Manager's worker record, candidate work email field (check that the usage is Work and the email is marked primary)",
        "daniel.manager@example.com"
      ]
    ],
    "steps": [
      "Start a report on Worker and add Priya's ID and name.",
      "Find the manager link and confirm it returns one person.",
      "From the manager, add the name, ID and primary work email.",
      "Run it for E1001 and compare the result with Priya's profile."
    ],
    "filters": [
      "Worker is active as of the report's effective date",
      "Employee ID equals E1001 (while testing only, then remove)",
      "Optional: only workers in one test supervisory organization",
      "Optional: only email addresses with usage type Work and marked primary"
    ],
    "tests": [
      "Priya E1001 returns exactly one row",
      "Manager shown matches the manager on Priya's worker profile as of today",
      "Email is a work address, not a home address",
      "A worker whose manager role is empty or vacant shows a blank, and the report does not drop the row or error",
      "A manager with two work emails still produces one value. If you see two, the email field is a list and you must choose primary.",
      "Rerun with a past effective date and confirm the manager changes if Priya changed teams"
    ],
    "warning": "Treat 'Manager' as a single link only after you confirm it in your tenant. A worker can sit in more than one organization, have a vacant manager role, or have a manager who manages themselves at the top of the hierarchy. Email can also be a list. Never assume one value until a test proves it.",
    "fieldId": "f-manager-email"
  },
  {
    "id": "r-child-names",
    "title": "Worker to child dependent names",
    "from": "Worker",
    "aliases": "children names, kids on file, dependents list, family members, benefit dependents, child dependents",
    "row": "Decision required. Option A: one row per worker, with all child names joined into one cell. Option B: one row per child, so the worker repeats on each row. Pick B for benefits or carrier files and A for a simple headcount view.",
    "columns": [
      [
        "Employee ID",
        "Worker business object, candidate ID field",
        "E1001"
      ],
      [
        "Worker Name",
        "Worker business object, candidate name field",
        "Priya"
      ],
      [
        "Dependent Name",
        "Dependent record, candidate name field (Option B: one per row)",
        "Aarav"
      ],
      [
        "Relationship",
        "Dependent record, candidate relationship field",
        "Child"
      ],
      [
        "All Child Names",
        "Option A only: a candidate calculated field that filters the list to Child and joins the names",
        "Aarav; Meera"
      ],
      [
        "Child Count",
        "Option A only: a candidate count of the filtered list",
        "2"
      ]
    ],
    "steps": [
      "Decide: one row per worker, or one row per child.",
      "Start from Worker and find the candidate dependents link.",
      "Keep only dependents whose relationship is Child.",
      "Run it for E1001 and compare the result with Priya's dependents page."
    ],
    "filters": [
      "Relationship equals Child. Check which exact values your tenant uses, for example Child, Son, Daughter, Stepchild or Foster Child.",
      "Worker is active",
      "Optional: the dependent is currently enrolled or active as of the effective date",
      "Employee ID equals E1001 (while testing only)"
    ],
    "tests": [
      "Priya with two children: Option A gives one row showing 'Aarav; Meera', and Option B gives two rows",
      "A worker with no children still appears in Option A with a blank, and does not appear in Option B. Confirm that this is what you want.",
      "A spouse is excluded by the Child filter",
      "Stepchild or foster child values are either included or excluded on purpose. Write the decision down.",
      "The row count in Option B equals the total number of children, with no duplicates"
    ],
    "warning": "Dependents are a list, never a single value. Relationship labels vary by tenant, so filtering on the word 'Child' alone can silently miss stepchildren or include the wrong people. Dependent names are sensitive personal data. Test only with fictional records and check who has access to the report.",
    "fieldId": "f-child-names"
  },
  {
    "id": "r-case-additional-jobs",
    "title": "Case to Worker to Additional Jobs",
    "from": "Case",
    "aliases": "case subject jobs, help case worker positions, case employee additional jobs, secondary jobs on a case, concurrent jobs for case",
    "row": "Decision required. Option A: one row per case, with the additional jobs joined into one cell. Option B: one row per case per additional job. Use B if someone needs to act on each job, and A for a case summary.",
    "columns": [
      [
        "Case ID",
        "Case business object, candidate ID field",
        "CASE-0001"
      ],
      [
        "Case Opened By",
        "Case, candidate initiator or creator field",
        "Daniel (E0420)"
      ],
      [
        "Case Subject Worker",
        "Case, candidate subject or about-worker field",
        "Priya (E1001)"
      ],
      [
        "Primary Job Title",
        "Subject worker, candidate primary job field",
        "Payroll Analyst"
      ],
      [
        "Additional Job Title",
        "Subject worker, then the additional jobs list, then a candidate job title field (Option B: one per row)",
        "Weekend Trainer"
      ],
      [
        "All Additional Jobs",
        "Option A only: a candidate calculated field that joins the job titles",
        "Weekend Trainer; Mentor Coordinator"
      ]
    ],
    "steps": [
      "Decide: one row per case, or one row per additional job.",
      "From Case, find the subject worker, not the opener.",
      "From that worker, follow the candidate additional jobs list.",
      "Run it for one test case and compare the result with Priya's job tabs."
    ],
    "filters": [
      "Case status, for example Open or In Progress, depending on your purpose",
      "Case created within a date range",
      "Subject worker is active",
      "Optional: additional job is active as of the effective date, which excludes ended jobs",
      "Case ID equals one test case (while testing only)"
    ],
    "tests": [
      "A case opened by Daniel about Priya shows Priya's jobs, not Daniel's",
      "A case Priya opened about herself shows the same person as opener and subject",
      "Priya with two additional jobs: Option A gives one row with both, and Option B gives two rows",
      "A worker with no additional jobs: Option A shows a blank, and in Option B the case disappears. Confirm that this is acceptable.",
      "The primary job never appears in the additional jobs column",
      "An additional job that ended last month is excluded when the active filter is on"
    ],
    "warning": "The person who opened a case and the person the case is about can be different people. Linking through the wrong one gives you someone else's jobs. Additional jobs are a list that can be empty. Case data is also often restricted, so the report may show fewer cases to some users than to others.",
    "fieldId": "f-case-additional-jobs"
  },
  {
    "id": "r-net-pay",
    "title": "Worker to Latest Completed Net Pay",
    "from": "Worker",
    "aliases": "latest net pay, most recent payslip, last paycheck take-home pay, worker payroll result, completed pay amount",
    "row": "One row per Worker (for example, one row for Priya, E1001). Each row shows only her single newest completed pay result rather than her full pay history, so her name never repeats on extra rows.",
    "columns": [
      [
        "Employee ID (candidate)",
        "Worker — confirm exact field label in Report Fields and Values on Priya's record",
        "E1001"
      ],
      [
        "Worker Name (candidate)",
        "Worker — confirm your tenant's Legal Name or Preferred Name field",
        "Priya"
      ],
      [
        "Latest Payment Date (candidate)",
        "Candidate LRV Calculated Field reading Payment Date (not Payroll Completion or Approval Date) from your ESI-picked Payroll Result",
        "2026-11-30"
      ],
      [
        "Latest Net Pay (candidate)",
        "Candidate LRV Calculated Field reading Net Pay from your ESI-picked Payroll Result (requires Payroll security access)",
        "3,420.50"
      ],
      [
        "Pay Currency (candidate)",
        "Candidate LRV Calculated Field reading Currency from the same ESI-picked Payroll Result so pay amounts are never shown without a currency",
        "USD"
      ],
      [
        "Pay Run Type (candidate)",
        "Candidate LRV Calculated Field reading Run Category or On-Cycle/Off-Cycle indicator from the picked Payroll Result to help spot bonus or adjustment ties",
        "Regular (On-Cycle)"
      ]
    ],
    "steps": [
      "Check Business Object Details on Worker to confirm the candidate Payroll Results link and verify your security account can see Net Pay.",
      "Build a True/False helper rule (Calculated Field) on the candidate Payroll Result object that keeps only completed, non-canceled pay runs.",
      "Build an Extract Single Instance (ESI) rule on Worker to sort completed results by candidate Payment Date newest first and define a same-day tie rule.",
      "Pull candidate Net Pay, Pay Currency, Payment Date, and Pay Run Type with Lookup Related Value (LRV) fields, then verify against Priya's (E1001) payslip."
    ],
    "filters": [
      "Sub-filter inside the ESI rule (candidate status): Result Status equals Completed (or your tenant's finalized status) and excludes In Progress, Draft, Canceled, or Reversed runs.",
      "Optional sub-filter inside the ESI rule (pay type): exclude Off-Cycle or zero-net adjustment runs only if stakeholders ask for regular paycheck pay; otherwise keep all completed runs and display the candidate Pay Run Type column.",
      "Keep pay filtering inside the ESI rule instead of the main Report Filter so workers with zero completed pay results (like a brand-new hire) do not vanish silently from the report.",
      "Optional report-level Worker filter: prompt for Worker Status, Company, or Pay Group to focus on the intended employee population.",
      "Currency guard for totals: filter or group by candidate Pay Currency before summing across rows so USD, EUR, and INR paychecks are never added together."
    ],
    "tests": [
      "Spot-check Priya (E1001): open her Payroll Results screen in a test tenant and verify the report's Net Pay, Pay Currency, and Payment Date match her newest completed payslip rather than a newer in-progress calculation.",
      "Tie check (same-day pay runs): find a test worker with two completed pay results sharing one Payment Date (for example, Regular salary plus an Off-Cycle bonus on 2026-11-30). Because ESI returns only one card, verify which card wins and confirm with Payroll whether you need a tie-breaker sort or a Sum Related Instances (SRI) total for that date instead.",
      "Zero-match check: test a brand-new hire or contractor with zero completed Payroll Results. Confirm the worker stays on the report with blank pay columns (not an error and not silently dropped unless you intentionally filtered out unpaid workers).",
      "Currency check: run the report across workers paid in at least two currencies (for example, USD and EUR). Confirm each row displays its own Pay Currency next to Net Pay and that no summary row adds mixed currencies.",
      "Date meaning check (approval or completion vs. paid date): test a pay run whose Payroll Completion or Approval Date differs from its Payment Date (payday).",
      "Security check: run the report as a real end user, not only an administrator. If Net Pay appears blank for Priya (E1001) even though she has a completed payslip, ask your Security Administrator to check Payroll domain permissions."
    ],
    "warning": "Treat every Data Source, field label, status name, and Payroll Result link as a candidate until verified in your tenant—companies using an external payroll system may not have Workday Payroll Results at all. Watch three major traps: (1) ESI picks only one payslip, so a same-day bonus and regular paycheck create a silent tie that hides half the payout; (2) mixing Payment Date with Payroll Approval or Completion Date pulls the wrong pay run; and (3) a blank Net Pay cell can mean zero completed pay, a new hire, or missing Payroll security access—always check Priya's payslip screen before assuming zero.",
    "fieldId": "f-net-pay"
  },
  {
    "id": "r-expense-amount",
    "title": "Worker to Approved Expense Amounts",
    "from": "Worker",
    "aliases": "worker expenses, total approved expenses, employee expense spend, reimbursement total by worker, expense summary",
    "row": "One row per Worker (for example, one row for Priya, E1001). Each row adds up Priya's approved expense reports for your chosen period into one summary total instead of repeating her name on one row per expense report.",
    "columns": [
      [
        "Employee ID (candidate)",
        "Worker — confirm exact label in Report Fields and Values",
        "E1001"
      ],
      [
        "Worker Name (candidate)",
        "Worker — confirm your tenant's Legal Name or Preferred Name field",
        "Priya"
      ],
      [
        "Approved Expense Count (candidate)",
        "Candidate CRI (Count Related Instances) Calculated Field on Worker counting Expense Reports that pass your approved sub-filter",
        "2"
      ],
      [
        "Approved Expense Total (candidate)",
        "Candidate SRI (Sum Related Instances) Calculated Field summing a candidate Total Amount or Reimbursement Amount (prefer a verified reporting-currency converted field if multi-currency reports exist)",
        "485.00"
      ],
      [
        "Currency (candidate)",
        "Candidate Reporting/Functional Currency matching the converted amount you summed, or the single Currency code used in your filter",
        "USD"
      ],
      [
        "Latest Approved Date (candidate)",
        "Optional candidate ESI + LRV Calculated Field reading Approved Date (not Payment Date) from matching Expense Reports to confirm the date window",
        "2026-11-18"
      ]
    ],
    "steps": [
      "Check Business Object Details on Worker to confirm the candidate Expense Reports link, available status values, and whether a reporting-currency amount field exists.",
      "Build a True/False helper rule (Calculated Field) on the candidate Expense Report object keeping only approved reports in your chosen date window and currency rule.",
      "Build Sum Related Instances (SRI) and Count Related Instances (CRI) rules on Worker to total and count those matching expense reports.",
      "Add the count, total, and currency columns to your Worker report, then hand-add Priya's (E1001) approved reports on screen to verify the total."
    ],
    "filters": [
      "Sub-filter inside the SRI/CRI rule (candidate status): include Approved reports and check your tenant's exact status model—if paid expenses switch from Approved to Paid or Settled in your tenant, use a status list that includes both so paid approved expenses are not accidentally dropped.",
      "Sub-filter inside the SRI/CRI rule (clear date basis): pick one explicit date field (for example, candidate Approved Date vs. Expense Report Date) and label the column clearly so readers never confuse when a manager approved the report with when money was paid.",
      "Currency rule before summing: either sum a verified candidate Functional/Reporting Currency converted amount field OR filter the SRI rule to one single Currency (such as USD) so Workday never adds USD and EUR numbers into one meaningless total.",
      "Amount type filter or field choice: confirm with Finance whether stakeholders want candidate Total Expense Amount (includes company credit card spend) or Reimbursement Amount (cash owed back to Priya).",
      "Keep the expense filter inside the SRI/CRI rule instead of the main Report Filter so workers with zero approved expenses stay visible with 0 unless stakeholders ask to hide zero-spend workers."
    ],
    "tests": [
      "Hand-check Priya (E1001): open Priya's Expense Reports screen in a test tenant, add her approved reports in the test window with a calculator, and confirm the SRI total and CRI count match exactly while Draft, In Progress, Sent Back, and Canceled reports are excluded.",
      "Currency mixing check: test a worker with approved expense reports in two different currencies (for example, 100 USD and 100 EUR). Confirm your report never displays a blended '200'—it must either sum a verified reporting-currency converted amount, filter to one currency, or switch to one row per Expense Report and Currency.",
      "Zero-match check: test a worker with zero approved expenses (or only Draft and In Progress reports) in the period. Confirm the worker still appears with a 0 count and 0.00 or blank total rather than disappearing unexpectedly.",
      "Tie check (same-day approvals): test a worker with two approved expense reports sharing the exact same Approved Date (for example, two trips approved on 2026-11-18). Confirm SRI sums both amounts without dropping one, and note that any optional Latest Approved Date ESI column represents only one of the tied reports.",
      "Approval vs. paid date and status check: test one expense report Approved on 2026-11-18 and Paid on 2026-12-02, plus one Approved report that is still Unpaid.",
      "Corporate card vs. reimbursement check: test a report mixing corporate card charges and out-of-pocket receipts to confirm your summed candidate field matches what Finance expects."
    ],
    "warning": "Treat every Expense Report link, status value, and amount field as a candidate until verified in your tenant. Never sum expense amounts across mixed currencies—adding 100 USD and 100 EUR produces a false '200' unless you use a verified reporting-currency converted field or filter to one currency.",
    "fieldId": "f-expense-amount"
  },
  {
    "id": "r-expense-payment",
    "title": "Expense Report to Payment Date",
    "from": "Expense Report",
    "aliases": "expense payment date, reimbursement paid date, when was expense paid, expense settlement date, expense payout tracking",
    "row": "One row per Expense Report (for example, one row for Priya's trip report EXP-2026-041). Each row places approval details beside the actual payment date so nobody mistakes manager approval for money leaving the bank.",
    "columns": [
      [
        "Expense Report Number (candidate)",
        "Expense Report — confirm exact report ID or reference label in Report Fields and Values",
        "EXP-2026-041"
      ],
      [
        "Worker (candidate)",
        "Expense Report — candidate link to Worker or Payee showing Priya's name and ID",
        "Priya (E1001)"
      ],
      [
        "Approved Date (candidate)",
        "Expense Report header — candidate approval date kept in its own clearly labeled column separate from Payment Date",
        "2026-11-18"
      ],
      [
        "Reimbursement Amount (candidate)",
        "Expense Report header — candidate employee reimbursement amount (check whether corporate card spend is separated)",
        "320.00"
      ],
      [
        "Expense Currency (candidate)",
        "Expense Report header — candidate currency of Priya's submitted expense report",
        "USD"
      ],
      [
        "Payment Status (candidate)",
        "Candidate Expense Report payment status field or linked Settlement Payment record (for example, Unpaid, In Progress, Paid, Voided)",
        "Paid"
      ],
      [
        "Payment Date (candidate)",
        "Candidate LRV (or ESI + LRV if a list) reading the actual Settlement or Payment Date from the linked payment record — blank when unpaid",
        "2026-11-25"
      ],
      [
        "Payment Currency (candidate)",
        "Candidate LRV (or ESI + LRV) reading Currency from the linked payment record to reveal cross-currency reimbursements",
        "USD"
      ]
    ],
    "steps": [
      "Check Business Object Details on Expense Report to confirm how payments link in your tenant (Settlement vs. Payroll, and single link vs. list).",
      "Add candidate Expense Report Number, Worker (Priya E1001), Approved Date, Reimbursement Amount, and Expense Currency from the report header.",
      "Pull candidate Payment Date, Payment Status, and Payment Currency from the linked payment record, excluding voided or canceled payouts.",
      "Test paid, approved-but-unpaid, corporate-card-only, and reissued-payment reports to confirm Approved Date and Payment Date never get mixed up."
    ],
    "filters": [
      "Report-level approval filter: exclude Draft, Denied, and Canceled Expense Reports when tracking reimbursements so only valid approved or paid reports appear.",
      "Payment-link sub-filter (when using ESI over a payment list): exclude Voided, Canceled, or Reversed payments so a failed bank transfer never appears as Priya's Payment Date.",
      "Clear date prompt labeling: prompt explicitly on either candidate Approved Date or candidate Payment Date—never label a prompt simply 'Date'—and remember that filtering on a Payment Date range hides approved reports that have not been paid yet.",
      "Optional reconciliation filters: filter or group by candidate Payment Currency when totaling payouts, and consider flagging corporate-card-only reports where employee Reimbursement Amount is 0.00 and no employee cash payout occurs."
    ],
    "tests": [
      "Approval vs. paid date check on Priya (E1001): pick a paid expense report where Approved Date (for example, 2026-11-18) is earlier than Payment Date (for example, 2026-11-25).",
      "Zero-match check (unpaid and corporate-card-only): test an approved Expense Report that is not paid yet and a 100% corporate-card report (0.00 employee reimbursement). Confirm both stay visible with a blank Payment Date and accurate status instead of showing Approved Date as a fake paid date.",
      "Tie and multi-payment check: test an Expense Report with a voided payment followed by a reissued payment, or two payments settled on the same date (for example, an employee reimbursement plus a card issuer payment). Confirm voided payments are excluded and a same-day tie does not silently pick the wrong payment or hide a split payout.",
      "Currency check (expense currency vs. payment currency): test a foreign-travel report submitted in one currency (for example, EUR) and reimbursed to Priya in another (for example, USD).",
      "Payment channel check (Settlement vs. Payroll): ask Finance and Payroll whether expenses are paid via Workday Settlement Runs or pushed into Workday Payroll.",
      "Security access check: test with a non-admin Finance or HR viewer account. Settlement Payment objects often sit in a separate Financials security domain, so a blank Payment Date can mean missing permission rather than 'unpaid'."
    ],
    "warning": "Treat every Expense Report field, status label, and payment link as a candidate until confirmed in your tenant—companies that reimburse expenses through Workday Payroll rather than Settlement Runs store the actual payout date in a different place. Never treat Approved Date, Submitted Date, or Accounting Date as Payment Date: an approved expense can stay unpaid for days or weeks.",
    "fieldId": "f-expense-payment"
  }
];
