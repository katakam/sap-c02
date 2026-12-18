// Quick answers for everyday questions. Each one reuses advice from an existing lesson
// or report plan and points to it. Keep answers short, plain and free of markup.
BOOK.quickAnswers = [
  {
    id:'q-who-left', group:'find', question:'Who left last month?',
    phrases:['who left last month','leavers list','terminated employees','who resigned','exits this month','termination report'],
    answer:'Start from staffing events. Keep completed employee terminations only, and filter by the termination effective date for the month. A rehired worker can appear more than once.',
    steps:['Pick the exact date window, for example 1 to 30 November.','Exclude rescinded, canceled and ended extra jobs.','Run for E1001 first and compare with Worker History.'],
    link:'#r-termination', action:'Open the termination plan'
  },
  {
    id:'q-blank-report', group:'fix', question:'My report is blank',
    phrases:['report is empty','no results','blank column','report shows nothing','missing worker in report','field is empty'],
    answer:'First decide what is missing. A whole missing row usually points to the data source or filters. One blank field usually points to a link or permission.',
    steps:['Compare the same prompts and date with a known good run.','Whole row missing? Check the source and filters.','One field blank? Check each linked record, then access.'],
    link:'#g-fixes-1', action:'Fix a blank report'
  },
  {
    id:'q-manager-email', group:'find', question:'How do I find a manager email?',
    phrases:['manager email','boss email','supervisor contact','line manager work email','who does Priya report to','manager e-mail address'],
    answer:'Start on the worker, follow the manager link, then pick the manager’s primary work email. Check the link returns one person, not a list.',
    steps:['Add Priya’s ID and name.','Follow the manager link and confirm one person.','Add the manager’s work email and compare with her profile.'],
    link:'#r-manager-email', action:'Build the manager email report'
  },
  {
    id:'q-new', group:'learn', question:'I am completely new',
    phrases:['where do I start','beginner','new to IT','no IT background','start here','total newbie'],
    answer:'Start with files, folders and spreadsheets. Then learn XML, keys and test environments one small lesson at a time, always with the dummy worker Priya, E1001.',
    steps:['Open lesson 1 and save the tiny CSV file.','Do one lesson a day.','Look up any new word in the glossary.'],
    link:'#g-it', action:'Start the basics'
  },
  {
    id:'q-latest-departure', group:'find', question:'What is each worker’s latest departure?',
    phrases:['latest termination per worker','most recent exit','last termination date','one row per leaver','rehired worker termination','newest departure'],
    answer:'This is a different report: one row per worker, showing only their newest valid termination. Use it when a rehired worker must not repeat.',
    steps:['Start the report on Worker, not on events.','Keep valid terminations and sort newest first.','Test Priya, who left twice, and expect one row.'],
    link:'#r-worker-termination', action:'Open the latest departure plan'
  },
  {
    id:'q-file-missing', group:'fix', question:'The file never arrived',
    phrases:['file missing','partner did not get the file','no file on SFTP','delivery failed','file not received','connection timed out'],
    answer:'Follow one run step by step: schedule, file created, transfer, receipt. Stop at the first missing confirmation. Do not resend until the receiver checks.',
    steps:['Note the run ID, time zone and masked file name.','Find the first step without a confirmation.','Ask the receiver before sending another copy.'],
    link:'#g-fixes-3', action:'Trace the missing file'
  },
  {
    id:'q-first-report', group:'build', question:'How do I build my first report?',
    phrases:['first report','create custom report','make a report','new report','simple worker list','advanced report'],
    answer:'In a test Workday environment, decide what one row means. Then create an Advanced custom report on a Worker source and add ID and location.',
    steps:['Agree the question, for example three test workers.','Add Employee ID and location, then sort by ID.','Run it and check every expected person appears.'],
    link:'#g-reports-1', action:'Build your first report'
  },
  {
    id:'q-duplicates', group:'fix', question:'Why does a person appear twice?',
    phrases:['duplicate rows','worker repeats','same person twice','totals too high','double counting','repeated rows'],
    answer:'A column that returns a list, such as jobs, can repeat a worker. Compare the row count with the number of distinct IDs.',
    steps:['Write down what one row should mean.','Keep only the ID, then add columns back one by one.','Stop at the column that makes E1001 repeat.'],
    link:'#g-fixes-2', action:'Find the duplicate cause'
  },
  {
    id:'q-case-additional-jobs', group:'find', question:'How do I show additional jobs on a case?',
    phrases:['case additional jobs','extra jobs on a help case','case worker other jobs','secondary job on ticket','multiple jobs case report'],
    answer:'First check the case links to the worker it is about, not the person who opened it. Then look at that worker’s additional jobs list.',
    steps:['Confirm test case C-401 links to Priya, E1001.','Inspect the worker’s jobs list.','Decide: one row per case, or one row per job.'],
    link:'#r-case-additional-jobs', action:'Open the case jobs plan'
  },
  {
    id:'q-job-title', group:'find', question:'Where is a worker’s job title?',
    phrases:['job title','designation','role name','what job does Priya have','position title','employment title'],
    answer:'Job Title sits on the worker. Add it beside Employee ID. If the person has two jobs, ask which title is needed.',
    steps:['Add Job Title next to Employee ID.','Check Priya, E1001, on the report date.','If she has two jobs, agree which one counts.'],
    link:'#f-job-title', action:'Find the job title field'
  },
  {
    id:'q-pay', group:'find', question:'How do I see someone’s latest pay?',
    phrases:['net pay','take home pay','latest payslip','last paycheck','salary paid','payroll result'],
    answer:'Net pay is what is left after deductions. Pick one completed pay result, newest first, before reading the amount.',
    steps:['Sort completed results by payment date, newest first.','Keep only the first result.','Check the amount and currency against a test payslip.'],
    link:'#r-net-pay', action:'Open the net pay plan'
  },
  {
    id:'q-approval-stuck', group:'find', question:'Where is my approval stuck?',
    phrases:['approval pending','who needs to approve','request stuck','waiting for approval','business process status','approval not done'],
    answer:'A request follows a set route of steps called a business process. Find its event, look at the status and the step still waiting, and ask that step’s owner.',
    steps:['Find the event in Worker History, if allowed.','Check the status, date and waiting step.','Ask the owner before starting a second request.'],
    link:'#g-foundations-4', action:'Follow an approval'
  },
  {
    id:'q-access-denied', group:'fix', question:'Why can’t I see this field?',
    phrases:['access denied','no permission','field hidden','security problem','can’t see data','not authorized'],
    answer:'Each field is protected separately. Sharing a report does not grant access to everything in it. Ask the security owner to check.',
    steps:['Note who actually runs the report.','Give the security owner the field name and a masked example.','Ask only for the access the work needs.'],
    link:'#g-foundations-3', action:'Check access'
  },
  {
    id:'q-read-xml', group:'learn', question:'What is XML?',
    phrases:['what is XML','read XML','tags','angle brackets','XML file','labels around values'],
    answer:'XML wraps each value in a matching pair of labels, called tags. Read it by finding an opening label and its closing partner.',
    steps:['Find the id label and its closing label.','Read the value between them, E1001.','Check every label closes in reverse order.'],
    link:'#g-it-2', action:'Read a tiny XML example'
  },
  {
    id:'q-safe-examples', group:'learn', question:'Can I practise with real employee data?',
    phrases:['safe examples','dummy data','test data','real names in test','sample worker','practice data'],
    answer:'No. Use approved dummy records such as Priya, E1001, and a test destination. Even a test system can hold real names, so stop if unsure.',
    steps:['Confirm the tenant name with its owner.','Use made-up data and a test folder only.','Share only masked examples in tickets.'],
    link:'#g-it-7', action:'Choose a safe practice space'
  },
  {
    id:'q-what-csv', group:'learn', question:'What is a CSV file?',
    phrases:['what is CSV','comma separated','spreadsheet file','open a csv','leading zeros lost','file extension'],
    answer:'A CSV is plain text. Each line is a row and commas split the columns. The first line names the columns.',
    steps:['Save the tiny example as workers.csv.','Import it and set the ID column to text.','Check that 0012 keeps both zeros.'],
    link:'#g-it-1', action:'Make a CSV file'
  },
  {
    id:'q-effective-date', group:'learn', question:'Why does the date change the answer?',
    phrases:['effective date','as of date','wrong old value','future dated change','date of change','history snapshot'],
    answer:'The effective date is when a change applies, not when someone typed it. A report as of an earlier date can show the older value.',
    steps:['Note when the change was entered and when it applies.','Run the same report for the day before and after.','Expect Sales on 31 May and Support on 1 June.'],
    link:'#g-foundations-2', action:'Learn effective dates'
  },
  {
    id:'q-business-object', group:'learn', question:'What is a business object?',
    phrases:['business object','what is a record type','data source meaning','primary object','PBO','where does a value live'],
    answer:'A business object is a kind of record, like a blank index card. Worker is one kind. Priya’s card is one record with fields on it.',
    steps:['Pick the kind of card each row starts from.','Follow links from it to related cards.','Ask whether each link gives one answer or a list.'],
    link:'#g-foundations-1', action:'Learn business objects'
  },
  {
    id:'q-what-integration', group:'learn', question:'What is an integration?',
    phrases:['what is an integration','inbound vs outbound','EIB or connector','which tool to use','send data to another system','interface'],
    answer:'An integration moves information between systems. Outbound leaves Workday. Inbound comes in. Pick the simplest tool that fits.',
    steps:['Draw an arrow from sender to receiver.','Ask the receiver for a sample file.','Agree a test with made-up data only.'],
    link:'#g-delivery-1', action:'Choose a tool'
  },
  {
    id:'q-import-errors', group:'fix', question:'Some rows failed in my upload',
    phrases:['import errors','rejected rows','completed with errors','EIB load failed','upload failed','inbound errors'],
    answer:'Pause before retrying. Some rows may already have posted. Match each input row to its result first.',
    steps:['Read the first error in the run details.','Sort rows into done, failed and unsure.','Ask the owner which rows are safe to retry.'],
    link:'#g-fixes-4', action:'Sort out failed rows'
  },
  {
    id:'q-sftp-login', group:'fix', question:'Why can’t we connect to the partner server?',
    phrases:['SFTP login failed','connection refused','authentication failed','server timeout','host key changed','cannot write to folder'],
    answer:'Match the error to the step. A timeout points to address, port or network. A login failure points to username or key.',
    steps:['Note whether it failed before or after login.','Timeout? Check address, port and allowed networks.','Fingerprint changed? Stop and verify with the partner.'],
    link:'#g-delivery-7', action:'Check the server connection'
  },
  {
    id:'q-feed-missing-worker', group:'fix', question:'A changed worker is missing from the feed',
    phrases:['worker missing from feed','change not picked up','connector skipped worker','changes only feed','core connector missing','delta file missing person'],
    answer:'A changes-only feed sends only workers it saw change in its window. Check the change date, the watched events and who is eligible.',
    steps:['Note the last good run and both date windows.','Check which events the feed watches.','Compare when the change was entered and when it applies.'],
    link:'#g-delivery-4', action:'Check the change feed'
  },
  {
    id:'q-count-by-location', group:'build', question:'How many people work in each office?',
    phrases:['headcount by location','count by office','summary grid','matrix report','how many per site','totals by location'],
    answer:'Use a matrix report, a summary grid. Group rows by location and count workers. Use the same source and filters as your detail list.',
    steps:['Check each worker appears once in the detail list.','Group by location and count.','Expect Singapore 2, London 1, total 3 in the example.'],
    link:'#g-reports-2', action:'Build a count by office'
  },
  {
    id:'q-send-file', group:'build', question:'How do I send a report as a file?',
    phrases:['outbound EIB','export report to file','send report to vendor','schedule a file','report to SFTP','file feed'],
    answer:'Use an outbound EIB, Workday’s simple export tool. Point it at your tested report, run once to an attachment and check it before sending anywhere.',
    steps:['Run the report and confirm only E1001 returns.','Create the outbound EIB and run once.','Open the attachment and compare rows and columns.'],
    link:'#g-delivery-2', action:'Send a test file'
  },
  {
    id:'q-load-spreadsheet', group:'build', question:'How do I load a spreadsheet into Workday?',
    phrases:['inbound EIB','upload spreadsheet','mass load','bulk update','import file','load data'],
    answer:'Use an inbound EIB, Workday’s simple import tool, with its own generated template. Fill one test row and validate before any real load.',
    steps:['Generate the template and keep its layout.','Fill one test row for E1001.','Validate only, read errors, then ask for approval.'],
    link:'#g-delivery-3', action:'Load one test row'
  },
  {
    id:'q-pick-one-record', group:'build', question:'How do I keep just the newest record?',
    phrases:['latest record','pick one from a list','newest only','extract single instance','ESI','most recent value'],
    answer:'Use a calculated field that picks one record. Keep only the matches, sort newest first and return the first one.',
    steps:['Agree what newest means.','Keep matches only, then sort newest first.','Test no match and two on the same date.'],
    link:'#g-reports-6', action:'Pick one record'
  },
  {
    id:'q-yes-no-field', group:'build', question:'How do I make a yes or no column?',
    phrases:['true false field','yes no column','is it approved','condition field','calculated field TF','flag column'],
    answer:'Use a True/False calculated field on the record that owns the status. It answers one question for each record.',
    steps:['Write the question, for example is this expense approved.','Compare the status with the approved value.','Expect two true and one false for Priya’s test data.'],
    link:'#g-reports-4', action:'Make a yes or no field'
  },
  {
    id:'q-encrypt-file', group:'build', question:'How do I lock a file for a partner?',
    phrases:['encrypt file','PGP','public key','secure the file','partner key','decrypt file'],
    answer:'Use PGP, a tool that locks the file itself. Lock it with the partner’s verified public key. Only their private key can open it.',
    steps:['Get the partner’s public key.','Check its fingerprint through a second trusted channel.','Send a dummy file and ask them to confirm it opens.'],
    link:'#g-delivery-8', action:'Encrypt a test file'
  }
];
