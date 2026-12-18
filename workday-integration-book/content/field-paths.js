// Each path starts with the report's primary object. "many" flags a list anywhere
// along the way, including lists that must be narrowed to produce one answer.
// Conditional entries are routes to investigate, not confirmed field names.
(function(B){
  const reporting = 'Reporting and Analytics, June 2024, ';
  const columns = reporting+'pp. 297–298, Create a Report Design with Multiple Data Sets, Columns.';
  const objects = reporting+'pp. 13–14, Business Objects, Data Sources, and Fields.';
  const calc = 'Calculated Fields v28, ';
  const pay = calc+'pp. 104–105, Activity 5.1, Lookup Related Value and Extract Single Instance.';
  const expenses = calc+'pp. 44–46, Activity 2.1, Date Functions.';
  const family = calc+'pp. 112–114, Activity 5.2, Extract Multi-Instance.';
  const jobs = 'HCM Admin Guide, October 2026, pp. 930–932, Multiple Positions, and p. 997, Job History.';
  B.fieldPaths = [
    {
      id:'f-job-title', title:'Job title', from:'Worker', path:['Worker','Job Title'], many:false,
      aliases:'job name employment title role designation',
      check:'Add Job Title beside Employee ID. For Priya (E1001), compare the result with her job on the report date. If she has two jobs, ask which title is needed.',
      source:objects
    },
    {
      id:'f-employee-id', title:'Employee ID', from:'Worker', path:['Worker','Employee ID'], many:false,
      aliases:'employee number staff number employee identifier worker employee_id',
      check:'Show the ID next to the name and check that Priya returns E1001. Ask the receiver which identifier they expect before substituting another code.',
      source:columns
    },
    {
      id:'f-legal-name', title:'Legal first name', from:'Worker', path:['Worker','Legal Name - First Name'], many:false,
      aliases:'given name forename legal name worker first name',
      check:'Compare the legal and preferred names of a test worker who uses a nickname. If Priya goes by Pri, confirm which name the recipient asked for.',
      source:columns
    },
    {
      id:'f-hire-date', title:'Hire date', from:'Worker', path:['Worker','Hire Date'], many:false,
      aliases:'date of joining start date rehire original hire',
      check:'Test a rehire. If Priya joined in January and returned in September, Hire Date can show September. Ask whether the report needs her first or most recent hire.',
      source:reporting+'p. 68, Field Types, Date. '+calc+'p. 50, Activity 2.2, Text Functions.'
    },
    {
      id:'f-team', title:'Supervisory organization', from:'Worker', path:['Worker','Supervisory Organization'], many:false,
      aliases:'supervisory organisation sup org manager team reporting group',
      check:'This is the group a manager oversees. If Priya moved from Sales to Support, compare the result with the group expected on the report date. A payroll cost center may group people differently.',
      source:columns
    },
    {
      id:'f-manager', title:'Worker’s manager', from:'Worker', path:['Worker','Worker’s Manager'], many:false,
      aliases:'line manager direct supervisor reports to boss',
      check:'Check the manager shown for Priya’s intended job. If she holds two jobs with different managers, agree which assignment the report should describe.',
      source:calc+'p. 98, Lookup Related Value. HCM Admin Guide, October 2026, p. 932, Multiple Positions, Security.'
    },
    {
      id:'f-manager-email', title:'Manager email', from:'Worker', path:['Worker','Worker’s Manager','Work email'], many:false, conditional:true,
      aliases:'manager email address manager work email supervisor e-mail managers email boss contact',
      check:'Confirm the manager link first. Inspect the linked person’s available work email fields. The exact label varies. If several addresses appear, agree on a primary work address. Check that the result belongs to Priya’s manager, not to Priya.',
      source:calc+'pp. 98, 163, Lookup Related Value and manager email example. Verify the address field in your tenant.'
    },
    {
      id:'f-locations', title:'Work locations', from:'Worker', path:['Worker','Locations','Location Name'], many:true,
      aliases:'office site work location places workplace',
      check:'List the locations for E1001 before choosing one. If Singapore and London both appear, alphabetical order cannot tell you which office is primary. Ask for the selection rule.',
      source:reporting+'pp. 69–70, Sort Fields by the Related Business Object.'
    },
    {
      id:'f-work-address', title:'Full work address', from:'Worker', path:['Worker','Work Address - Full'], many:false,
      aliases:'office address workplace street work mailing address',
      check:'Check the office shown for Priya. Confirm whether the receiver wants the complete address in one cell or separate street, city and postal code columns. Keep home addresses out of the test.',
      source:columns
    },
    {
      id:'f-additional-jobs', title:'Additional jobs', from:'Worker', path:['Worker','Additional Jobs'], many:true, conditional:true,
      aliases:'second job secondary positions other jobs multiple jobs extra assignments',
      check:'Confirm the available list field in Business Object Details for Worker. Compare with View All Jobs if authorized. For one primary job and two current extra jobs, expect two extras. Check whether past or future jobs are included.',
      source:jobs+' Verify the list field locally.'
    },
    {
      id:'f-case-additional-jobs', listIndex:2, title:'Additional jobs for the worker on a case', from:'Case', path:['Case','Worker','Additional Jobs'], many:true, conditional:true,
      aliases:'case worker additional jobs case subject employee help ticket extra jobs other positions secondary job',
      check:'First confirm Case has a link to the worker the case is about. The person who opened it may be different. On test case C-401, verify that the link returns Priya (E1001). Then inspect Worker for a jobs list and compare it with her two extra jobs. If either link is missing, stop and ask the report owner about a Worker-based report.',
      source:objects+' '+jobs+' These sources explain links and jobs. They do not confirm a Case-to-Worker field.'
    },
    {
      id:'f-position-profile', title:'Job profile for a position', from:'Position', path:['Position','Job Profile'], many:false, conditional:true,
      aliases:'position job profile job family position details job definition',
      check:'Inspect Position in Business Object Details. The documented example starts on Position and Job - All Staffing Models, a different starting object. Confirm that your Position source exposes Job Profile. Check a test position against the agreed profile before using it.',
      source:'Integrations Admin Guide, January 2026, p. 1639, Global Payroll Connect, Job Classifications solution. Verify the Position link locally.'
    },
    {
      id:'f-job-classifications', listIndex:2, title:'Job classifications', from:'Position and Job - All Staffing Models',
      path:['Position and Job - All Staffing Models','Job Profile','Job Classifications'], many:true,
      aliases:'job profile classification categories position codes',
      check:'Follow Job Profile first, then inspect the classifications on that profile. If the test profile has two codes, confirm whether the receiver needs both or only a particular category.',
      source:'Integrations Admin Guide, January 2026, p. 1639, Global Payroll Connect, Job Classifications solution.'
    },
    {
      id:'f-dependents', title:'Dependent relationships', from:'Worker', path:['Worker','Dependents','Relationship'], many:true,
      aliases:'dependent spouse partner child children family members dependent relationship',
      check:'A dependent is someone listed in connection with the worker, such as a child. With one spouse and two children on a test record, expect three relationships. Keep the worker ID alongside each result.',
      source:family
    },
    {
      id:'f-child-names', title:'Names of child dependents', from:'Worker', path:['Worker','Dependents','Name'], many:true,
      aliases:'children dependents name child names dependent names family members',
      check:'Before reading names, test Relationship on each dependent and keep only Child. For a test family with a spouse and two children, verify that both children remain. Use fictional names.',
      source:family
    },
    {
      id:'f-dependent-age', title:'Age of a dependent', from:'Dependent', path:['Dependent','Age'], many:false,
      aliases:'child age years old dependent age',
      check:'Confirm the starting record represents the dependent. For a test child aged eight, the result should be eight. If you see Priya’s age, check which object supplied the field.',
      source:family
    },
    {
      id:'f-benefit-provider', title:'Benefit provider', from:'Worker', path:['Worker','Benefit Elections','Benefit Provider'], many:true,
      aliases:'insurance provider carrier benefits enrollment election',
      check:'An election is a benefit choice. Show Benefit Type beside the provider. If Priya has medical and dental coverage, check both choices before selecting a single provider.',
      source:columns
    },
    {
      id:'f-net-pay', title:'Latest completed net pay', from:'Worker', path:['Worker','Payroll Results (Completed)','Net Pay'], many:true,
      aliases:'latest net pay take home pay paycheck payslip last payroll after deductions',
      check:'Net pay is the amount left after deductions. Sort completed results by Payment Date, newest first. Select one result before reading Net Pay. If two results share the date, ask which payment counts. Use a test payslip to check the amount and currency.',
      source:pay
    },
    {
      id:'f-gross-pay', title:'Gross pay for a payroll result', from:'Payroll Result', path:['Payroll Result','Gross Pay'], many:false,
      aliases:'gross amount before deductions earnings payroll gross pay salary',
      check:'Gross pay is the amount before deductions. Check the payment date and currency on one fictional result. Compare gross with gross on the test payslip, even if a smaller amount reached the bank.',
      source:calc+'pp. 96, 104–105, Payroll Result and Activity 5.1.'
    },
    {
      id:'f-expense-amount', title:'Expense report amounts', from:'Worker', path:['Worker','Expense reports','Amount'], many:true, conditional:true,
      aliases:'expense claim amount reimbursement latest approved expense total',
      check:'Confirm the expense list available on Worker. If Priya has two approved reports and a later draft, keep only approved reports before choosing the newest one. Agree whether newest means the report date or the date it was created.',
      source:calc+'pp. 100–103, Extract Single Instance, expense report example. Verify the source list label locally.'
    },
    {
      id:'f-expense-approval', title:'Expense approval date', from:'Expense Report', path:['Expense Report','Approval Date'], many:false,
      aliases:'expense approved on approval date claim authorized',
      check:'Compare an approved claim with a draft. For a claim filed on 2 June and approved on 5 June, expect 5 June. Check the status before interpreting a blank.',
      source:expenses
    },
    {
      id:'f-expense-payment', title:'Expense payment date', from:'Expense Report', path:['Expense Report','Paid Date'], many:false,
      aliases:'payment paid date reimbursement expense claim paid on',
      check:'Add Approval Date and Paid Date side by side. If Priya’s claim was approved on 5 June and paid on 8 June, the difference is three days. Check unpaid claims separately.',
      source:expenses
    }
  ];
})(BOOK);
