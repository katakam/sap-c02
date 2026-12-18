// Use the object shown in the source. A form label, data source or file header
// alone is not proof of a report field. Mark those suggestions as conditional.
(function(B){
  const reporting='Reporting and Analytics, June 2024, ';
  const hcm='HCM Admin Guide, October 2026, ';
  const calc='Calculated Fields v28, ';
  const payroll=calc+'pp. 96, 104–105, Activity 5.1, Payroll Result.';
  const payRange=hcm+'pp. 1047 and 1063–1064, Compensation Grades and Worker Compensation Data. Verify the assignment and field names locally.';
  const wage=hcm+'pp. 1146–1147, Report Fields for Minimum Wage.';
  const benefits=reporting+'pp. 298–299, Employee Benefit Enrollment Letter, Columns and secondary data set.';
  const elections=hcm+'p. 1331, Custom Validations for Benefits, Report Fields. Confirm availability outside the validation rule.';
  const balances=hcm+'pp. 2736–2738, Time Off Results by Period Reporting and View Time Off Balance. These are report concepts. Check the actual object and field names.';
  const bought=hcm+'p. 2630, Buy Time Off Event report fields.';
  const position=hcm+'pp. 2588–2590, Identify Primary Position for Time Off Approval.';
  const time=hcm+'pp. 2997–2998, Calculate Location-Based Overtime.';
  const project=hcm+'p. 2905, Normalized Project Labor Costing. Project Time Blocks is a data source. Verify its primary object.';
  const expense=calc+'pp. 44–46 and 101, Date Functions and Extract Single Instance, expense report examples.';
  const lines=calc+'pp. 79, 85–87, Expense Report Related Instances.';
  const ledger=reporting+'pp. 129–130, Ledger Account Details and Summary matrix reports.';
  const goals=hcm+'pp. 1612 and 1616, Goal Template Rules and individual goal settings. Confirm available report fields. An in-progress employee review can omit changes.';
  const rating=hcm+'pp. 1772–1773, Set Up Average Additional Reviewer Ratings Report.';
  const inbound='Integrations Admin Guide, January 2026, pp. 1833–1836, External Payroll Results Inbound File Schema. This is an inbound file column, not a confirmed report field.';
  function field(id,title,from,path,example,aliases,check,source,many=false,conditional=false){
    return {id:'f-ops-'+id,title,from,path:[from].concat(path),example,aliases,check,source,many,conditional};
  }
  function external(id,title,name,example,aliases,check){
    return field(id,title+' in an external payroll file','External payroll result line (file)',name,example,aliases,
      'This is a column in a file arriving from the payroll provider. '+check+' For a Workday report, confirm the imported field and its object in Report Fields.',inbound,false,true);
  }
  B.fieldPaths.push(
    field('payment','Payroll payment date','Payroll Result','Payment Date','30 June 2026','pay day check date paycheck paid on',
      'Check the date money was due to be paid. Compare with the pay period end. For a period ending 28 June, the payment can be two days later.',payroll),
    field('result-net','Net pay on one payroll result','Payroll Result','Net Pay','3,200 Singapore dollars','take home pay payroll after deductions net amount',
      'Start from one test result for E1001. Compare the take-home amount and currency with the same payslip. A worker can have more than one payment on a date.',payroll),
    field('worker-gross','Completed gross pay by worker','Worker',['Payroll Results (Completed)','Gross Pay'],'4,000 Singapore dollars before deductions','payroll earnings gross salary latest pay before tax',
      'Show the payment dates alongside gross pay. For the latest result, sort completed results by payment date, newest first. Check how to handle an extra payment on the same date.',payroll,true),
    field('worker-paid','Completed payroll payment dates','Worker',['Payroll Results (Completed)','Payment Date'],'30 June and 31 July 2026','payroll check pay dates last payday history',
      'Keep all payment dates to check history. For a single latest date, compare the selected result with a test worker who has no completed pay and one with a correction.',payroll,true),

    external('group','Pay group','Pay_Group','SG-MONTHLY','payroll group cycle frequency',
      'Confirm which group processes E1001. Ask whether the provider sends the Workday group identifier or its own mapped code.'),
    external('period','Pay period end','Period_End_Date','2026-06-28','pay period ending cutoff date payroll cycle',
      'Check the final day covered by the pay run against the agreed calendar. Payment may occur later.'),
    external('paycode','Earning or deduction code','Code','REG','pay component earning code deduction payroll wage type',
      'Check the translation table. In this example REG means regular wages. The partner may use a different code.'),
    external('paykind','Earning or deduction flag','Earning_or_Deduction','E for an earning, D for a deduction','pay component type earnings deductions payroll flag',
      'Read this alongside Code. Check one earning and one deduction before interpreting the sign of an amount.'),
    external('amount','Pay component amount','Amount','600.00','earnings deduction money payroll line amount',
      'Check a single line and the pay group currency. Reconcile separate earning and deduction lines before comparing the overall result.'),
    external('hours','Hours worked','Hours','20 hours','payroll earning hours worked quantity overtime',
      'Compare the hours on one earning line with the approved time. A salaried amount may have no hours. Keep blank and zero distinct.'),
    external('rate','Earning rate','Rate','30.00 per hour','hourly pay rate earning unit wage payroll',
      'Ask which unit and currency apply. For the simple example, 20 hours at 30 gives 600. Check separate overtime rules before using the same calculation.'),
    external('pay-currency','Pay group currency','Pay_Group_Currency_ID','SGD for Singapore dollars','payroll currency identifier pay group earnings',
      'Compare the pay group and company currencies. Check the correct converted amount before combining lines from different countries.'),

    field('base-pay','Annual base pay in US dollars','Worker','Total Base Pay Annualized in USD – Amount','60,000 US dollars per year','compensation annualized annualised salary yearly base wage usd',
      'Compare the same job and effective date. Annualized means expressed as a full year. Check the currency conversion before comparing this figure with local monthly pay.',
      'Simple Integrations v31, p. 26, Create a Custom RaaS Report, Columns.'),
    field('grade','Compensation grade','Worker','Compensation Grade','Grade 6','pay grade salary band job grade compensation',
      'A grade groups jobs for pay decisions. Verify the assigned grade for Priya’s intended job on the report date. A job profile default can differ from an assignment.',payRange,false,true),
    field('grade-profile','Compensation grade profile','Worker','Compensation Grade Profile','Grade 6 • Singapore','salary range location pay grade profile compensation',
      'A profile can refine a grade by region. Compare two workers with the same grade in different locations. Check whether a profile applies to each.',payRange,false,true),
    field('ratio','Pay compared with the range midpoint','Worker','Compa-Ratio','0.90, displayed as 90%','compensation compa ratio salary range midpoint pay position',
      'Check which pay basis and midpoint the report uses. If the selected pay is 45,000 and the matching midpoint is 50,000, their ratio is 90%.',payRange,false,true),
    field('wage','Minimum wage on a plan assignment','Compensation Plan Assignment','Minimum Wage Amount','18.00 per hour','compensation minimum hourly rate wage salary plan',
      'For a test hourly plan with calculated minimum wage, compare this rate with the amount actually assigned on the same date. The two can differ.',wage),
    field('wage-current','Current minimum wage in a proposal','Compensation Assignment Proposal','Minimum Wage Amount Current','18.00 per hour','compensation change current hourly minimum wage',
      'Check the current side of the proposal for the effective date. Keep the proposed figure in a separate column.',wage),
    field('wage-proposed','Proposed minimum wage','Compensation Assignment Proposal','Minimum Wage Amount Proposed','19.00 per hour','compensation change proposed hourly minimum wage',
      'Compare the current and proposed rates for the same assignment. A proposal alone does not prove that payroll used the new rate.',wage),

    field('benefit-type','Benefit type','Worker',['Benefit Elections','Benefit Type'],'Medical and dental','insurance enrollment benefits plan election type',
      'An election is a coverage choice. Show each choice for Priya and compare the type with the plan. Two types can share one provider.',benefits,true),
    field('coverage','Benefit coverage','Worker',['Benefit Elections','Coverage'],'Employee plus family','benefits enrollment insurance elected coverage level',
      'Check one election at a time. Compare a worker-only plan with a family plan. Confirm whether the plan uses a coverage level or an amount.',benefits,true),
    field('coverage-start','Coverage start date','Worker',['Benefit Elections','Current Election Coverage Begin Date'],'1 July 2026','benefits effective date enrollment insurance start',
      'Compare the date Priya made her choice with the date coverage actually begins. Confirm the correct election when she changes plans.',benefits,true),
    field('group-number','Benefit group number','Worker',['Benefit Elections','Group Number'],'GRP-010','benefits insurance provider plan policy group id',
      'Check the group number against the selected provider’s plan. Preserve leading zeros and avoid substituting an individual member number.',benefits,true),
    field('covered-family','Dependents on a benefit election','Benefit Election','Dependents','Two covered dependents','benefits enrollment insurance family children covered dependants',
      'Start from one plan selection. A worker can have three dependents on file but cover only two on this plan. Check the plan and coverage date.',benefits,true,true),
    field('benefit-changed','Benefit plan changed','Benefit Election','Changed Benefit Plan Selection','Yes','benefits enrollment change flag changed plan selection',
      'Compare a test event that switches plans with one that only changes the contribution. Check whether this validation field is offered for your report.',elections,false,true),
    field('prior-election','Previously elected benefit','Benefit Election','Previously Elected','Yes','benefits previous insurance prior coverage election',
      'Compare a renewed election with a first-time enrollment. Check which earlier selection the event uses for comparison.',elections,false,true),

    field('absence-worker','Worker requesting time off','Time Off Event','Worker','Priya • E1001','absence leave employee worker requested time off',
      'Compare the person taking time off with the person who entered the request. A manager can enter a request for someone else.',position),
    field('absence-job','Position on a time off request','Time Off Event',['Time Off Entry','Position'],'P-204 on the second job','absence vacation leave job position request time off',
      'A request can contain multiple entries. Check each position before using a primary job for approval. Flag blank positions for review.',position,true),
    field('absence-positions','Worker positions at a time off event','Time Off Event',['Worker','All Positions'],'P-101 and P-204','absence time off leave all positions second jobs',
      'Follow the worker link, then list the positions. Compare the position on the actual time off entry with the primary position.',position,true),
    field('absence-table','Absence table for a coordinated entry','Coordinated Time Off Entry','Time Off/Absence Table','Sick leave tiers','absence time off plan tiers table coordinated leave',
      'A table can route a request through several plans. Compare the table name with the request setup before assigning the entire request to one plan.',
      hcm+'p. 2661, Absence Tables, report field for Coordinated Time Off Entry.'),
    field('balance','Time off balance','Worker',['Time off plans','Balance as of date'],'6 days remaining','absence leave balance vacation pto remaining annual leave days',
      'Check View Time Off Balance for the plan, date and units. Confirm whether pending requests count. Some plans do not track balances.',balances,true,true),
    field('carryover','Time off carried forward','Worker',['Time off plans','Carryover balance'],'2 days brought forward','absence leave balance rollover carry over carryover vacation pto',
      'Use the carryover date and plan. Compare the opening amount with what remains after any expiry or use. Keep it separate from new accruals.',balances,true,true),
    field('accrued','Time off earned this year','Worker',['Time off plans','Year-to-date accruals'],'8 days earned','absence accrual accrued pto earned leave vacation balance',
      'Accrual means time earned. Check whether the plan credits time at the start or end of each period. Compare two dates either side of that boundary.',balances,true,true),
    field('taken','Time off taken by period','Worker',['Time off plans','Time off taken'],'4 days in June','absence used leave vacation time off taken pto',
      'In Time Off Results by Period for Workers, specify the worker and period. Compare used days with approved entries. Check paid and unpaid time separately.',balances,true,true),
    field('buy-qty','Time off purchased','Buy Time Off Event','Time Off Quantity Bought','8','absence purchased leave quantity days hours buy time off',
      'Use the Buy Time Off Events for Workers source where available. Read the quantity beside Unit of Time before adding purchases.',bought),
    field('buy-unit','Unit for purchased leave','Buy Time Off Event','Unit of Time','Hours','absence time off purchased unit days hours',
      'A quantity of eight could mean a day’s hours or eight whole days. Confirm the unit recorded on this purchase.',bought),
    field('buy-update','Purchased leave balance update date','Buy Time Off Event','Time Off Balance Updated Date','1 July 2026','absence time off purchased leave balance updated date',
      'Check the day the balance changed against the request and payroll adjustment dates. A June request may first affect the July balance.',bought),
    field('buy-rate','Rate used for purchased leave','Buy Time Off Event','Pay Rate for Adjustments','30 Singapore dollars per hour','absence time off bought purchase payroll rate adjustment',
      'Compare the rate, effective date and unit with the payroll adjustment. Avoid substituting today’s rate for a past purchase.',bought),

    field('time-worker','Worker on a time block','Time Block','Worker','Priya • E1001','timesheet employee time tracking hours worked',
      'A time block is one stretch of recorded time. Verify whose hours these are, even if another person entered them.',time),
    field('time-day','Calculated date for time worked','Time Block','Calculated Date','7 July 2026','time tracking timesheet time block date workday overtime',
      'Test an overnight shift. Compare the calculated date with the dates of the clock-in and clock-out before grouping hours by day.',time),
    field('time-state','Worker’s default state for a time block','Time Block',['Worker','Primary Address - State/Province'],'California','time tracking default state province location worker overtime',
      'Check the worker address as of the calculated date. Compare an entry before a move with one after it. A work location override can differ.',time),
    field('time-location','Location state for a time block','Time Block',['Location','Primary Address - State/Province'],'Nevada','time tracking override location state province overtime',
      'Check whether the time block specifies a location. Compare its state with the worker’s default state. Keep missing overrides distinct from confirmed locations.',time),
    field('project-hours','Reported project hours','Time Block','Reported Quantity','10 hours','project time tracking timesheet hours reported quantity',
      'Try the Project Time Blocks source. Confirm the unit and compare entered time with scheduled time for the same day. Keep calculated overtime separate.',project,false,true),
    field('project-factor','Project time normalization factor','Time Block','Normalization Factor','0.8 for 8 scheduled and 10 reported hours','time tracking project normalized labour cost normalization factor',
      'This factor distributes cost across project time. Compare scheduled hours with all reported hours for the day, including time off. Check the approved project block.',project,false,true),

    field('expense-date','Expense report date','Expense Report','Expense Report Date','2 June 2026','expense claim report date reimbursement',
      'Compare the date on the claim with Created On. Priya can enter a report several days after its report date.',expense),
    field('expense-created','Expense creation date','Expense Report','Created On','4 June 2026','expense submitted created on claim timestamp',
      'Check when the record was created. Verify the submission event separately if the question asks when Priya sent it for approval.',expense),
    field('expense-status','Expense report status','Expense Report','Status','Approved','expense reimbursement approval status cancelled canceled draft',
      'Check a canceled claim as well as an approved one. A filter for everything except approved can include canceled records. Confirm payment separately.',expense),
    field('expense-line-amount','Expense line amount in company currency','Expense Report',['Expense Report Lines','Extended Amount in Company Base Currency'],'12 and 18 Singapore dollars','meals expenses claim lines company base currency sum reimbursement',
      'Use the amount on each line. Two meal lines of 12 and 18 give 30 in the same currency. Exclude a taxi line when calculating a meals-only total.',lines,true),
    field('expense-item','Expense item on a claim line','Expense Report',['Expense Report Lines','Expense Item for Billable Transaction'],'Meals and taxi','expense category billable transaction expense items meals',
      'Compare each line’s category with the receipt. If only meals count, check the exact category and exclude unrelated items before summing.',lines,true),
    field('expense-days','Days from approval to payment','Expense Report','Date Difference using Approval Date and Paid Date','3 days','expense reimbursement elapsed days payment turnaround date difference',
      'This is a calculation to create or reuse. Compare 5 June approval with 8 June payment. Decide how to display an unpaid report before calculating an average.',expense,false,true),

    field('ledger-account','Ledger account','Journal Line','Ledger Account','6000 • Travel','finance accounting general ledger gl account journal posting',
      'A journal line records one side of an accounting entry. Check the account number and name for the same company and period.',ledger),
    field('account-type','Ledger account type','Journal Line','Ledger Account Type','Expense','finance accounting general ledger gl type expense asset liability',
      'The type groups accounts. Compare Travel and Meals. Both can belong to Expense even though their account numbers differ.',ledger),
    field('posting-rule','Account posting rule','Journal Line','Account Posting Rule','Travel expense rule','finance ledger account posting accounting rule journal',
      'Check which rule directed this line to an account. Show the actual ledger account beside the rule and compare two test entries.',ledger),
    field('debit','Debit amount','Journal Line','Ledger/Budget Debit Amount','120 Singapore dollars','finance accounting journal ledger debit dr amount',
      'Show debit and credit separately. For one debit of 120, check that grouping by account leaves this line in the debit total exactly once.',ledger),
    field('credit','Credit amount','Journal Line','Ledger/Budget Credit Amount','120 Singapore dollars','finance accounting journal ledger credit cr amount',
      'Find the matching credit on a balanced sample journal. Confirm the same company, ledger and currency before comparing totals.',ledger),
    field('debit-minus-credit','Debit less credit','Journal Line','Ledger/Budget Debit minus Credit','80 for 120 debit and 40 credit','finance net ledger debit minus credit journal difference',
      'For a selected account, compare the sum of debits less credits with a hand calculation. Check the sign convention before labeling a total.',ledger),
    field('accounting-date','Accounting date','Journal Line','Accounting Date','30 June 2026','finance ledger journal line accounting date fiscal period',
      'Use the date that determines the accounting period. Compare a June accounting date with an entry created in July. Check the company’s fiscal calendar.',
      calc+'p. 31, Maintain Calculated Fields, Journal Line and Fiscal Period.'),

    field('competency','Competency name in an employee review','Employee Review',['Content - Review Competency','Competency Name'],'Communication and planning','talent performance appraisal competency skill review',
      'A competency is a skill or behavior being assessed. Check the review template and cycle. Expect multiple rows if the review assesses several competencies.',rating,true,true),
    field('peer-rating','Average rating by reviewer type','Review Component','Average Rating by Additional Reviewer Type','4.0 from two peer scores of 3 and 5','talent performance review peers feedback average numeric rating competency',
      'A review component is one assessed item. Use Lookup Field with Prompts to choose a reviewer type, such as peers. Confirm the rating scale and authorized audience. Do not treat a missing score as zero.',rating),
    field('goal-status','Goal completion status','Goal','Status','In progress','talent performance goal objective completion status',
      'Compare Priya’s saved goal with a completed review. Check the status configured for the goal. An in-progress review can contain changes absent from the report.',goals,false,true),
    field('goal-due','Goal due date','Goal','Due Date','30 September 2026','talent performance goal objective deadline due date',
      'Confirm that due dates are enabled. Check the overall goal deadline against any earlier milestone dates. A blank date does not establish that the goal is overdue.',goals,false,true),
    field('goal-category','Goal category','Goal','Category','Customer service','talent performance objective goal category grouping',
      'Check the categories available in the organization. A goal can appear in multiple display sections. Verify whether those sections represent actual categories.',goals,false,true),
    field('goal-weight','Goal weight','Goal','Weight','25%','talent performance goal priority weight percentage',
      'Compare the importance assigned to the goal with its progress. A weight of 25% tells you about relative importance, not how much work is complete.',goals,false,true)
  );
  // For a request, Worker is a single link and All Positions is the list.
  B.fieldPaths.find(f=>f.id==='f-ops-absence-positions').listIndex=2;
})(BOOK);
