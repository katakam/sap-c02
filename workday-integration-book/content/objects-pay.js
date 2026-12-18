// Money paths: payroll results, payments, payslips, expenses, compensation and time.
// Edges and cases reuse page-verified evidence already published in this book
// (field-paths.js, fields-operations.js, report-examples.js, functional-navigator.js).
// Anything not confirmed on a cited page is marked conditional:true and must be
// checked in Business Object Details in a test tenant before anyone relies on it.
// A screen or view name (for example Payment History) is not proof of a business object.
// Shared Worker History and Staffing Event edges live in objects-staffing.js.
(function(B){
  const calc = 'Calculated Fields v28, ';
  const hcm = 'HCM Admin Guide, October 2026, ';
  const pay = calc+'pp. 96, 104–105, Payroll Result and Activity 5.1, Lookup Related Value and Extract Single Instance.';
  const expDates = calc+'pp. 44–46, Activity 2.1, Date Functions, expense report examples.';
  const expLines = calc+'pp. 79, 85–87, Expense Report Related Instances.';
  const expList = calc+'pp. 100–103, Extract Single Instance, expense report example. The Worker list label is not confirmed.';
  const time = hcm+'pp. 2997–2998, Calculate Location-Based Overtime.';
  const project = hcm+'p. 2905, Normalized Project Labor Costing. Project Time Blocks is a data source; its primary object is not confirmed.';
  const balances = hcm+'pp. 2736–2738, Time Off Results by Period Reporting and View Time Off Balance. These are report concepts, not confirmed object names.';
  const bought = hcm+'p. 2630, Buy Time Off Event report fields.';
  const wage = hcm+'pp. 1146–1147, Report Fields for Minimum Wage.';
  const payRange = hcm+'pp. 1047 and 1063–1064, Compensation Grades and Worker Compensation Data. Verify assignment and field names locally.';
  const ledger = 'Reporting and Analytics, June 2024, pp. 129–130, Ledger Account Details and Summary matrix reports.';
  const inbound = 'Integrations Admin Guide, January 2026, pp. 1833–1836, External Payroll Results Inbound File Schema. File columns, not confirmed report fields.';
  const elections = 'Public lesson only: Functional Navigator, Payment Elections. No guide page is cited for this link; treat as unverified.';
  const settlement = 'Public lesson only: Report plan Expense Report to Payment Date (#r-expense-payment). The payment link is a candidate; no guide page confirms it.';
  const noPage = 'Unverified: no page-verified source in this book. Treat Payment History as a screen or view label until Business Object Details in your tenant shows what it really is.';
  const workflow = 'Public lesson: Report workflow, Draw the Chain and Tag Every Arrow, and Business Object Details. Tenant link shapes must be checked.';

  B.objectEdges = (B.objectEdges||[]).concat([
    {from:'Worker', via:'Payroll Results (Completed)', to:'Payroll Result', kind:'many', conditional:false,
      check:'A list. Priya (E1001) can have one completed result per pay period plus extra off-cycle results. Sort by Payment Date newest first and pick one result before reading Net Pay or Gross Pay.', source:pay},
    {from:'Payroll Result', via:'Worker (inferred reverse link)', to:'Worker', kind:'one', conditional:true,
      check:'Inferred from the Worker list above. Confirm the reverse link exists on Payroll Result in Business Object Details before starting a report from Payroll Result.', source:workflow},
    {from:'Payment History', via:'Underlying rows (unknown)', to:'Payroll Result', kind:'unknown', conditional:true,
      check:'Payment History may be a screen or view, not a business object. Open one row for a test worker and check which object and fields it shows before building anything.', source:noPage},
    {from:'Worker', via:'Payment History (screen or view label)', to:'Payment History', kind:'unknown', conditional:true,
      check:'Do not assume a report field with this name exists. Search Report Fields for the label and compare with the Pay tab on a test worker.', source:noPage},
    {from:'Worker', via:'Payment Elections', to:'Payment Election', kind:'many', conditional:true,
      check:'Bank instructions that decide how net pay is split. A fixed amount to one account and the balance to another gives two payment lines for one payroll result. Strict private data.', source:elections},
    {from:'Payroll Result', via:'Payment lines by election (inferred)', to:'Payment Election', kind:'unknown', conditional:true,
      check:'Inferred. One net pay amount can be split across accounts. Confirm whether your tenant exposes the split on the result, on a payment record, or only on the payslip.', source:elections},
    {from:'Worker', via:'Expense reports (label to confirm)', to:'Expense Report', kind:'many', conditional:true,
      check:'A list. Priya can have two approved reports and one draft. Confirm the exact list label in your tenant.', source:expList},
    {from:'Expense Report', via:'Expense Report Lines', to:'Expense Report Line', kind:'many', conditional:false,
      check:'One report holds several lines, for example a 12 meal, an 18 meal and a taxi. Sum lines only in one currency.', source:expLines},
    {from:'Expense Report', via:'Worker (inferred)', to:'Worker', kind:'one', conditional:true,
      check:'Inferred. Confirm whose report it is, not who typed it, before matching to payroll or bank data.', source:workflow},
    {from:'Expense Report', via:'Payment or settlement link (candidate)', to:'Settlement Run', kind:'unknown', conditional:true,
      check:'Expenses may be paid by a finance settlement run or through payroll. Ask Finance and Payroll which channel applies before reading any payment date.', source:settlement},
    {from:'Expense Report', via:'Reimbursement through payroll (only if configured)', to:'Payroll Result', kind:'unknown', conditional:true,
      check:'Only some companies pay expenses inside payroll. If they do, the reimbursement appears on a payroll result, not as a separate bank payment. Confirm the setup.', source:settlement},
    {from:'Time Block', via:'Worker', to:'Worker', kind:'one', conditional:false,
      check:'Whose hours these are, even if someone else entered them.', source:time},
    {from:'Time Block', via:'Location', to:'Location', kind:'one', conditional:true,
      check:'A time block may or may not specify a location. Keep missing overrides apart from confirmed locations.', source:time},
    {from:'Worker', via:'Time blocks (inferred list)', to:'Time Block', kind:'many', conditional:true,
      check:'Inferred reverse of Time Block to Worker. Confirm the list exists on Worker before starting from Worker.', source:time},
    {from:'Time Block', via:'Feeds payroll calculation (inferred)', to:'Payroll Result', kind:'unknown', conditional:true,
      check:'Inferred. Approved time is input; the payroll result is output. Confirm the cut-off date that decides which period a late block lands in.', source:time},
    {from:'Worker', via:'Time off plans (report concept)', to:'Time Off Plan', kind:'many', conditional:true,
      check:'Balance and taken figures come from report concepts. Confirm the object and field names locally.', source:balances},
    {from:'Buy Time Off Event', via:'Worker (inferred)', to:'Worker', kind:'one', conditional:true,
      check:'Inferred. Confirm the worker on the purchase, then compare Pay Rate for Adjustments with the payroll deduction.', source:bought},
    {from:'Worker', via:'Compensation Plan Assignments (inferred list)', to:'Compensation Plan Assignment', kind:'many', conditional:true,
      check:'Minimum Wage Amount is documented on Compensation Plan Assignment. The list from Worker is inferred. A worker can hold several plans.', source:wage},
    {from:'Worker', via:'Compensation Grade', to:'Compensation Grade', kind:'one', conditional:true,
      check:'Verify the assigned grade for the intended job on the report date. A job profile default can differ.', source:payRange},
    {from:'Payroll Result', via:'Accounting results (inferred)', to:'Journal Line', kind:'unknown', conditional:true,
      check:'Inferred. Payroll costs can post to the ledger, but the accounting date and payment date are different questions. Confirm with Finance.', source:ledger},
    {from:'External payroll result line (file)', via:'Inbound file load (inferred)', to:'Payroll Result', kind:'unknown', conditional:true,
      check:'A row in a provider file is not a Workday payroll result until it is loaded. Confirm the imported object and field in Report Fields.', source:inbound}
  ]);

  B.objectCases = (B.objectCases||[]).concat([
    {id:'o-payment-history', title:'Payment History: is it a view or a real object?', from:'Payment History',
      aliases:'payment history pay history screen view payslips paid list where did the payment history come from',
      goal:'Decide what Payment History actually shows before you build a report on it.',
      path:['Payment History','Underlying rows (unknown)','Payroll Result (candidate)'],
      steps:[
        'A view is a screen that arranges data for reading. It is not proof that a business object (a kind of record you can report on) of that name exists.',
        'In a test tenant, open the Pay area for a fictional worker such as Priya, E1001, and find the payment history list.',
        'Open one row. Write down what it shows: a payment date, a net amount, a currency, and perhaps an account.',
        'Search Report Fields for the words Payment History. If nothing matches, the screen is a view.',
        'Compare the row with the Payroll Results (Completed) list on Worker for the same date. If the amount matches Net Pay, the view probably reads from the payroll result.',
        'If one row shows a smaller amount, check payment elections. A split payment can show two rows for one payroll result.',
        'Record your finding as tenant-specific. Do not publish Payment History as a delivered object.'],
      check:'Same payment date, same net amount and same currency on the view row and on one completed payroll result for E1001.',
      source:noPage, link:'#r-net-pay', conditional:true},

    {id:'o-worker-payment-history', title:'From Priya to her list of past payments', from:'Worker',
      aliases:'worker payment history all payments pay dates paid history list of paychecks payroll history',
      goal:'Show every completed payment for one worker with its date and amount.',
      path:['Worker','Payroll Results (Completed)','Payment Date'],
      steps:[
        'Start on Worker because one row per person is easiest to check. Priya, E1001, is the test worker.',
        'Payroll Results (Completed) is a list. Each item is one finished payroll calculation.',
        'Show Payment Date, Gross Pay and Net Pay from the same list so they stay together.',
        'Expect 30 June and 31 July 2026 for two monthly runs. An off-cycle bonus adds another item.',
        'If you need one row per payment instead, ask whether a report can start from Payroll Result in your tenant. That reverse link is not confirmed.',
        'Do not call this a bank statement. It shows what payroll calculated and when it was due to be paid.'],
      check:'Count of items equals the number of payslips Priya received in the test period.',
      source:pay, link:'#f-ops-worker-paid', conditional:false},

    {id:'o-worker-net-pay', title:'Priya’s latest net pay, one value', from:'Worker',
      aliases:'latest net pay take home pay last paycheck most recent payslip net amount after deductions',
      goal:'Return a single latest net pay amount for E1001.',
      path:['Worker','Payroll Results (Completed)','Net Pay'],
      steps:[
        'Net pay is the amount left after tax and other deductions.',
        'Payroll Results (Completed) is a list, so first choose one result.',
        'Build a True/False rule on Payroll Result that keeps only completed, not canceled or reversed, results.',
        'Use Extract Single Instance on Worker: sort by Payment Date, newest first, and take the first item.',
        'Use Lookup Related Value to read Net Pay and its currency from that one picked result.',
        'Test a tie: a regular payment and a bonus on the same date. Agree which one counts, or show both.',
        'Run as a normal report user. A blank can mean no access, not zero pay.'],
      check:'3,200 Singapore dollars on the report matches net pay on Priya’s newest test payslip, same date and currency.',
      source:pay, link:'#r-net-pay', conditional:false},

    {id:'o-worker-gross-vs-net', title:'Gross pay versus net pay on the same result', from:'Worker',
      aliases:'gross versus net before deductions after deductions salary vs take home difference deductions',
      goal:'Show gross and net side by side without mixing results.',
      path:['Worker','Payroll Results (Completed)','Gross Pay'],
      steps:[
        'Gross pay is the total before deductions. Net pay is what remains after them.',
        'Pick one completed result first, exactly as for net pay.',
        'Read Gross Pay and Net Pay from the same picked result. Never take them from two different picks.',
        'Example: 4,000 gross and 3,200 net means 800 of deductions in that result.',
        'If the bank received less than net pay, look at payment elections and split payments, not at gross.'],
      check:'Gross minus net equals the deductions shown on the same test payslip.',
      source:pay, link:'#f-ops-worker-gross', conditional:false},

    {id:'o-payroll-dates', title:'Payment date versus period end versus bank arrival', from:'Payroll Result',
      aliases:'payment date period end date pay day check date when was I paid bank date settlement payroll dates',
      goal:'Use the right date for the question being asked.',
      path:['Payroll Result','Payment Date'],
      steps:[
        'Period end is the last day the pay run covers, for example 28 June 2026.',
        'Payment date is the day money was due to be paid, for example 30 June 2026.',
        'Bank arrival is when the bank credits the account. Payroll does not calculate that date; the bank and payment process decide it.',
        'Approval or completion of the run is another date again. Do not use it to choose the latest payment.',
        'Write the question down: covered period, due date, or arrival. Then choose one date field and label the column.'],
      check:'For E1001, the June result shows period end 28 June and payment date 30 June; bank arrival is confirmed separately with Payroll or Treasury.',
      source:pay, link:'#f-ops-payment', conditional:false},

    {id:'o-payslip-check', title:'Matching a report to a payslip', from:'Payroll Result',
      aliases:'payslip pay slip check pay statement verify amount report matches payslip',
      goal:'Prove a report figure is right using one test payslip.',
      path:['Payroll Result','Net Pay'],
      steps:[
        'A payslip is the worker’s statement of one payroll result.',
        'Open one test payslip for Priya, E1001. Note payment date, gross, net and currency.',
        'Find the same payroll result in your report by payment date.',
        'Compare all four values. A wrong date usually means the wrong result was picked.',
        'Use only fictional test data. Never paste a real payslip into a ticket or chat.'],
      check:'All four values match on one result.',
      source:pay, link:'#f-ops-result-net', conditional:false},

    {id:'o-missing-payment', title:'Tracing a payment Priya says she never received', from:'Worker',
      aliases:'missing payment not paid did not get paid missing paycheck salary not received payment missing trace',
      goal:'Find the last step that worked, without assuming access, and without mixing payroll with the bank.',
      path:['Worker','Payroll Results (Completed)','Payment Date'],
      steps:[
        'Step 1, access: run the check as an account allowed to see payroll. A blank list for a normal user can mean missing security, not missing pay. Do not grant yourself access; ask the security administrator.',
        'Step 2, was pay calculated: look for a completed payroll result for E1001 in the expected period. None means the problem is before payment, for example a hire date, a leave of absence, a termination or missing time.',
        'Step 3, status: check whether the result was canceled or reversed. A reversal undoes an earlier result; the replacement may have a different date.',
        'Step 4, dates: compare period end with payment date. A late change may have moved pay into the next period or into an off-cycle run.',
        'Step 5, amount: compare gross and net. A net of zero after deductions is a payroll result, not a lost payment.',
        'Step 6, split payments: check payment elections. A fixed amount to savings and the balance to checking gives two credits; Priya may have checked only one account.',
        'Step 7, hand-off: if payroll shows a completed, non-reversed result with net pay and a due date, the open question is bank settlement. Payroll calculated it; the bank file and bank decide whether money arrived. Pass the payment date and amount to Payroll or Treasury.',
        'Step 8, retry rule: never rerun or resend anything until you have confirmed what already posted.'],
      check:'You can name the last confirmed step: no access, no result, reversed, moved date, zero net, split, or handed to bank settlement.',
      source:pay+' Payment election and settlement steps are unverified public lessons.', link:'#playbooks', conditional:true},

    {id:'o-split-payment', title:'One net pay, two bank accounts', from:'Worker',
      aliases:'split payment direct deposit two accounts payment elections balance savings checking',
      goal:'Explain why one payroll result shows up as two bank credits.',
      path:['Worker','Payment Elections'],
      steps:[
        'A payment election is the worker’s instruction for where pay goes.',
        'Example: Priya sends 500 to savings and the balance to checking. With net pay of 3,200, checking gets 2,700.',
        'The payroll result still shows one net pay of 3,200. The split happens when paying, not when calculating.',
        'Bank details are strictly private. Use dummy account numbers in tests.',
        'Loading elections by EIB can replace all existing accounts. Include every account in the file.'],
      check:'Sum of the split credits equals net pay on the same payroll result.',
      source:elections, link:'#labs', conditional:true},

    {id:'o-expense-reimbursement', title:'From an expense report to the day it was paid', from:'Expense Report',
      aliases:'expense reimbursement paid date when was my expense paid claim payout settlement approval to payment',
      goal:'Show approval and payment dates for one expense report.',
      path:['Expense Report','Paid Date'],
      steps:[
        'An expense report is one claim, possibly with several lines.',
        'Add Approval Date and Paid Date side by side. Approval is the manager’s yes; paid is when money was sent.',
        'Example: approved 5 June, paid 8 June, so three days.',
        'A blank Paid Date can mean unpaid, a voided payment, or no access to the payment record.',
        'Ask whether expenses are paid by a finance settlement run or through payroll. The payment record differs.'],
      check:'For Priya’s test claim, approval 5 June and paid 8 June; an unpaid approved claim shows a blank.',
      source:expDates+' Payment channel is a candidate: '+settlement, link:'#r-expense-payment', conditional:true},

    {id:'o-worker-expense-total', title:'Total approved expenses per worker', from:'Worker',
      aliases:'expense total sum approved expenses per worker reimbursement total count expense reports',
      goal:'One row for Priya with a total of approved expense reports.',
      path:['Worker','Expense reports (label to confirm)','Amount'],
      steps:[
        'Confirm the expense list label on Worker in your tenant.',
        'Build a True/False rule on Expense Report that keeps approved reports in your date window.',
        'Use Sum Related Instances for the total and Count Related Instances for the count.',
        'Never add amounts in different currencies.',
        'Check that drafts and canceled reports are excluded.'],
      check:'Two approved reports and one draft give a count of two and a hand-calculated total.',
      source:expList, link:'#r-expense-amount', conditional:true},

    {id:'o-expense-lines', title:'Meals-only total from expense lines', from:'Expense Report',
      aliases:'expense lines meals total line items category expense item amount company currency',
      goal:'Add only meal lines on one report.',
      path:['Expense Report','Expense Report Lines','Extended Amount in Company Base Currency'],
      steps:[
        'Lines are the individual items on a claim.',
        'Check the expense item on each line, then keep only meals.',
        'Example: meals 12 and 18 give 30; the taxi line is excluded.',
        'Use the company base currency amount so lines can be added.'],
      check:'Meals-only total of 30 Singapore dollars for the test report.',
      source:expLines, link:'#f-ops-expense-line-amount', conditional:false},

    {id:'o-compensation-vs-pay', title:'Salary on record versus pay actually calculated', from:'Worker',
      aliases:'compensation versus payroll salary vs paid base pay annual salary monthly pay mismatch',
      goal:'Explain why annual compensation does not equal one payslip.',
      path:['Worker','Total Base Pay Annualized in USD – Amount'],
      steps:[
        'Compensation is what the worker is entitled to, often as a yearly figure.',
        'A payroll result is what was calculated for one period, after deductions and adjustments.',
        'Example: 60,000 US dollars a year is not 5,000 net per month; tax, unpaid leave and a mid-month pay rise change it.',
        'Check the effective date of the latest compensation change in Worker History.',
        'Compare currencies before comparing amounts.'],
      check:'Annual base pay divided by periods roughly matches gross pay on a normal month without changes.',
      source:'Simple Integrations v31, p. 26, Create a Custom RaaS Report, Columns. '+pay, link:'#f-ops-base-pay', conditional:true},

    {id:'o-time-to-pay', title:'From recorded hours to the pay they feed', from:'Time Block',
      aliases:'time blocks hours worked overtime timesheet to payroll time to pay calculated date',
      goal:'Check which day and worker a time block belongs to before blaming payroll.',
      path:['Time Block','Worker'],
      steps:[
        'A time block is one stretch of recorded time.',
        'Confirm the worker on the block and its calculated date.',
        'Test an overnight shift: the calculated date decides which day the hours count on.',
        'If a location is given, compare its state with the worker’s default state; overtime rules can differ.',
        'The link from time to a payroll result is inferred. Ask Payroll for the cut-off date that decides the pay period.'],
      check:'Hours for 7 July 2026 belong to E1001 and fall inside the expected pay period.',
      source:time, link:'#f-ops-time-day', conditional:true},

    {id:'o-time-off-pay', title:'Time off taken and its effect on pay', from:'Worker',
      aliases:'time off taken leave unpaid leave absence balance pay impact accrual vacation',
      goal:'Separate paid from unpaid time off before explaining a lower payslip.',
      path:['Worker','Time off plans (report concept)','Time off taken'],
      steps:[
        'Time off taken is leave used in a period, for example 4 days in June.',
        'Check paid and unpaid time separately. Only unpaid time normally lowers gross pay.',
        'Compare approved entries with the period of the payroll result.',
        'Bought leave has its own rate and unit; read Unit of Time before adding.',
        'These are report concepts; confirm the object names locally.'],
      check:'Unpaid days in the period explain the gross difference on the test payslip.',
      source:balances+' '+bought, link:'#f-ops-taken', conditional:true},

    {id:'o-external-payroll-file', title:'Payroll from an outside provider', from:'External payroll result line (file)',
      aliases:'external payroll third party provider inbound results file pay group not workday payroll',
      goal:'Know when payroll results are not calculated in Workday at all.',
      path:['External payroll result line (file)','Pay_Group'],
      steps:[
        'Some companies calculate payroll outside Workday and send results back in a file.',
        'Each column, such as Pay_Group or Period_End_Date, is a file column until loaded.',
        'Check the code translation table; REG may mean regular wages.',
        'After load, confirm the imported field and object in Report Fields before reporting.'],
      check:'The loaded value for E1001 matches the file row for the same period.',
      source:inbound, link:'#f-ops-group', conditional:true},

    {id:'o-payroll-to-ledger', title:'Payroll cost versus the accounting entry', from:'Payroll Result',
      aliases:'payroll accounting journal ledger posting cost gl payroll journal accounting date',
      goal:'Keep the payroll calculation, the payment and the accounting entry apart.',
      path:['Payroll Result','Accounting results (inferred)','Journal Line'],
      steps:[
        'A journal line is one side of an accounting entry.',
        'The accounting date decides the period in the books; the payment date decides when pay is due.',
        'The link from a payroll result to journal lines is inferred. Ask Finance how payroll posts.',
        'Compare debit and credit for the same company, ledger and currency.'],
      check:'June payroll cost appears in the June accounting period on a balanced test journal.',
      source:ledger, link:'#f-ops-accounting-date', conditional:true}
  ]);
})(BOOK);
