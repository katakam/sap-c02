// A guide is a sequence of practice tasks. Page numbers refer to the local reference editions.
BOOK.guides = [
  {
    id:'g-it', role:'New to IT', title:'Start Here: IT Basics',
    summary:'Follow one record from a file on your computer to a scheduled delivery.',
    lessons:[
      {
        title:'Files, folders and CSV spreadsheets',
        steps:[
          'A file is a saved piece of information. A folder holds files. Make a practice folder and save the example below as workers.csv in a plain text editor.',
          'CSV means comma-separated values. Each line is a row. The first line names the columns. Priya’s employee identifier (ID) is E1001. Use it to tell two people called Priya apart.',
          'Import the file into a spreadsheet. Select comma as the separator and text for the ID column. Check that 0012 keeps both zeros and that the quoted name stays in one cell.',
          'An extension such as .csv is a name tag. Renaming a spreadsheet does not convert it. Export a copy as CSV and reopen it in the text editor to check the contents.'
        ],
        code:'id,name\nE1001,Priya\n0012,"Lee, Sam"'
      },
      {
        title:'Read XML by matching the labels',
        steps:[
          'Extensible Markup Language (XML) wraps each value in matching labels called tags. Find the opening <id> and its closing </id>. What sits between them?',
          'The outer worker groups the two values like an envelope. Check that every opening tag closes in reverse order. Names and capital letters must match.',
          'Try replacing Priya with Priya &amp; Sam in the example. The written form &amp; stands for one ampersand in the value.'
        ],
        code:'<worker>\n  <id>E1001</id>\n  <name>Priya</name>\n</worker>'
      },
      {
        title:'Ask an API for JSON',
        steps:[
          'An application programming interface (API) is a service counter for software. The caller asks for a particular record. The service checks permission and returns an answer.',
          'For example, a request to read worker E1001 might return the sample below. JavaScript Object Notation (JSON) pairs a key, like "name", with a value, like "Priya". Braces group the pairs.',
          'Compare it with the XML sample. Find the same ID in both. If an answer is missing, ask which address, account and worker ID were used. Share only a masked example.'
        ],
        code:'{"id":"E1001","name":"Priya"}'
      },
      {
        title:'Turn XML into a row with XSLT',
        steps:[
          'Extensible Stylesheet Language Transformations (XSLT) gives a processor instructions for rewriting XML. Think of a mail merge. The instructions stay the same while the names change.',
          'Use the worker XML above as input to a local XSLT processor. Use this example as the stylesheet, the file of instructions. The path /worker/id means open worker and read id.',
          'Expect E1001,Priya. Change only the name and run again. This tiny example assumes simple values. A real CSV export also needs rules for quotes, commas and line breaks.'
        ],
        code:'<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">\n  <xsl:output method="text"/>\n  <xsl:template match="/">\n    <xsl:value-of select="/worker/id"/>\n    <xsl:text>,</xsl:text>\n    <xsl:value-of select="/worker/name"/>\n  </xsl:template>\n</xsl:stylesheet>'
      },
      {
        title:'Keys and encryption for a private delivery',
        steps:[
          'Encryption scrambles readable data. Decryption restores it. A public key is like a padlock anyone can close. Only the holder of its matching private key should be able to open it.',
          'Secure Shell (SSH) protects a connection. SSH File Transfer Protocol (SFTP) moves files over it. An SSH host key identifies the server. A separate login key can prove who is connecting.',
          'Pretty Good Privacy (PGP) can protect the file even after delivery. Encrypt for the recipient using their verified public key. They decrypt with their private key.',
          'Confirm the key fingerprint, a short way to identify a key, through another trusted channel. Keep private keys and passwords out of email, tickets and practice tools.'
        ]
      },
      {
        title:'Read a cron job and follow its logs',
        steps:[
          'A scheduled job is a task set to repeat. Cron is one scheduler. In this five-part example the fields mean minute, hour, day of month, month and day of week. A star means any value.',
          'Read it as 07:30 Monday through Friday. Ask which time zone the scheduler uses and what it does after a missed run. Other schedulers may use a different format.',
          'A log is a time-stamped diary. A run ID is the tracking number for one attempt. Match the same run ID from start to finish. If it says two rows sent, ask the recipient how many were accepted before calling the job complete.'
        ],
        code:'30 7 * * 1-5'
      },
      {
        title:'Choose an environment before you practice',
        steps:[
          'An environment is a separate workspace. In Workday each workspace is called a tenant. Implementation (Impl) is often used to build projects. Sandbox is often used to test them. Production (Prod) runs the real business.',
          'Read the tenant name and confirm it with the owner. A refresh can overwrite test changes with a new copy of live data. Ask when the next one is due.',
          'Even a test system can contain real names or point at a live mailbox. Use approved dummy records and a test destination. Stop if either is uncertain.'
        ],
        source:'Tenants, Refresh and Migration v3, slides 2–4, The Landscape and refresh cycle.'
      }
    ]
  },
  {
    id:'g-foundations', role:'Workday Beginner', title:'Workday Foundations',
    summary:'Find where an answer lives, when it applies and who can see it.',
    lessons:[
      {
        title:'Business objects and data sources',
        steps:[
          'A business object is a kind of record, like a blank index card. Worker is a type of card. Priya’s completed card is one instance. Name and employee ID are fields on it.',
          'A data source is the starting collection of cards for a report. Read its description and built-in restrictions. A source limited to active employees may leave out a former worker before your own filters run.',
          'The primary business object (PBO) is the starting type of card. A related business object (RBO) is reached by a link on that card. For a Worker report, follow the link to a position to look up its title.',
          'If you have access, open Business Object Details for Worker to find fields and links. Ask whether each link gives one answer or a list. Priya may have two jobs. Write down whether you want one row per person or one per job before you build.'
        ],
        diagram:'data',source:'Reporting and Analytics, June 2024, pp. 13–14, Business Objects, Data Sources, and Fields.'
      },
      {
        title:'Effective dating and the as-of date',
        steps:[
          'Entry time tells you when someone recorded a change. The effective date tells you when it applies. Imagine entering Priya’s move from Sales to Support on 20 May, effective 1 June.',
          'An as-of date asks for a snapshot. With an approved change and a field that tracks history, expect Sales on 31 May and Support on 1 June.',
          'Run the same authorized report for both dates if it offers that choice. If both answers are the same, check whether the field uses today’s value and whether the move completed.'
        ],
        source:'HCM Fundamentals v30, p. 303, Effective Dating.'
      },
      {
        title:'Security groups and domains',
        steps:[
          'A security group collects people or accounts with similar duties. A domain groups protected items such as report fields. A domain security policy says which groups can read or change those items.',
          'Sharing a report is like handing over a map. Each locked room still needs permission. Check who actually runs the report, especially when a scheduled job uses a service account.',
          'Ask the security owner to check the data source, its filter and the missing field separately. Give the task name and a masked example. Request only the access required for the agreed work.'
        ],
        source:'Configurable Security Fundamentals v25, p. 19, Domain Security Policies. Reporting and Analytics, June 2024, p. 19, Report Security.'
      },
      {
        title:'Follow a business process from request to approval',
        steps:[
          'A business process (BP) is a route for work, such as a job change. Its definition is the plan. An event is one trip along that route, such as Priya’s transfer.',
          'An initiator starts the request. Rules determine which steps apply and who receives them. Approval needs its own permission.',
          'If authorized, find the event in Worker History. Compare its status, effective date and outstanding steps. Ask the assigned owner about a pending step before starting a second request.'
        ],
        source:'Business Process Fundamentals v29, pp. 18, 66, Components of a Business Process and Business Process Events.'
      }
    ]
  },
  {
    id:'g-reports', role:'Daily Admin', title:'Day-to-Day Configurations and Reports',
    summary:'Build a list, check its totals and turn a business rule into a calculated field.',
    lessons:[
      {
        title:'Advanced custom report • one row per worker',
        steps:[
          'Use an approved test tenant. Agree on the question first. For this exercise, list three test workers including Priya, with each person’s ID and location.',
          'Search for Create Custom Report. Give the report a practice name, select Advanced and choose a permitted data source whose primary business object is Worker. Check that the source includes your three people.',
          'On Columns, select Worker and pick the ID and location fields available to you. Sort by ID. A filter limits rows. A prompt asks the person running the report for a value, such as location.',
          'Limit the test to the agreed group. Review output and sharing before saving. Run with a location you know and check the IDs, then try a location with no matches.',
          'Compare the full run with your expected list. A preview may show only a sample. If Priya repeats, remove any list-valued column and add it back separately to find the cause.'
        ],
        source:'Reporting and Analytics, June 2024, pp. 30, 111–112, Create Custom Reports and Set Up Columns for Advanced Reports.'
      },
      {
        title:'Matrix custom report • count by location',
        steps:[
          'A matrix is a summary grid. Start with two workers in Singapore and one in London. Each worker should appear once in the underlying data.',
          'Open Create Custom Report, select Matrix and use the same Worker source, dates and filters as the detail list.',
          'On Matrix, group rows by location. Summarize by counting worker instances. Add a column grouping such as worker type only if it answers a second question.',
          'Set prompts and review who can open the underlying detail. Save and run. Expect Singapore 2, London 1 and total 3. Open a count to inspect its rows if drill-down is enabled.',
          'If totals disagree, check blank locations, workers with multiple jobs and differences in prompts before changing the calculation.'
        ],
        source:'Reporting and Analytics, June 2024, pp. 118–120, Create Matrix Reports and Set Up Grouping and Summarizing.'
      },
      {
        title:'Composite custom report • compare two summaries',
        steps:[
          'A composite arranges results from smaller reports called subreports. Prepare two compatible matrix reports, one counting employees and one counting contractors. Group both by the same location field.',
          'Run each alone. Note the counts, date and prompts. Confirm that location is available for grouping in both reports.',
          'Open Create Custom Report and choose Composite. Enable the shared location object for filtering and grouping. On Columns, use a control field column for location, the common label down the side.',
          'Add a data column for each subreport. Select its count and match the prompts so both answer for the same date. Set up a combined data row to include locations from both.',
          'Save and run. Compare each column with its original report. Test a location with contractors only. Investigate any blank before treating it as zero.'
        ],
        source:'Reporting and Analytics, June 2024, pp. 134–141, Create Composite Reports, Set Up Composite Report Columns and Rows.'
      },
      {
        title:'True/False Condition (TF) • is this expense approved?',
        steps:[
          'A calculated field (CF) works out an answer from existing values. Start with a question you can test. Priya has two approved expense reports and one draft.',
          'Open Create Calculated Field. Choose a meaningful name, the Expense Report business object and True/False Condition. The rule belongs on each expense report because each has its own status.',
          'Select the status field and compare it with the approved value used in your tenant. Save. Add the result beside status on a test expense report list. Expect two true values and one false.',
          'These templates are planning notes. Select the actual fields and values available in your tenant.'
        ],
        code:'Name = CF Expense Approved\nObject = Expense Report\nFunction = True/False Condition\nTest = Status equals Approved',
        source:'Calculated Fields v28, pp. 59, 113, True/False Condition and Create Calculated Fields.'
      },
      {
        title:'Extract Multi-Instance (EMI) • keep all matches',
        steps:[
          'An instance is one record. Use this function when you want a shorter list. First check that Worker has a list of expense reports available for this calculation.',
          'In Create Calculated Field, select Worker and Extract Multi-Instance. Choose Subset to keep records from one list. Select the expense reports as the source and the approval test as the condition.',
          'Save and compare the resulting list with the originals. Priya should have two records left. Someone with only drafts should have an empty list.'
        ],
        code:'Name = CF Approved Expenses\nObject = Worker\nFunction = Extract Multi-Instance\nOperation = Subset\nSource = Expense reports\nCondition = CF Expense Approved',
        source:'Calculated Fields v28, pp. 109–110, Extract Multi-Instance and Operation Types.'
      },
      {
        title:'Extract Single Instance (ESI) • choose one record',
        steps:[
          'Decide what newest means. Here it means latest expense report date among approved reports. A later draft must never win.',
          'In Create Calculated Field, select Worker and Extract Single Instance. Choose the original expense reports list and the approval condition.',
          'Sort by expense report date in descending order, newest first. Return the first occurrence. Save and compare approved reports dated 2 and 8 June. Expect the record from 8 June.',
          'Test no matches and two reports on the same date. If a tie matters, agree on a unique ordering rule with the owner before relying on the result.'
        ],
        code:'Name = CF Latest Approved Expense\nObject = Worker\nFunction = Extract Single Instance\nSource = Expense reports\nCondition = CF Expense Approved\nSort = Expense report date descending\nReturn = First occurrence',
        source:'Calculated Fields v28, pp. 100–103, Extract Single Instance, Sort Field and Instance to Be Returned.'
      },
      {
        title:'Lookup Related Value (LRV) • read the amount',
        steps:[
          'The previous result is a record. To show just its amount on Worker, open Create Calculated Field and select Worker and Lookup Related Value.',
          'Choose the single record from CF Latest Approved Expense as the lookup field. Select its amount field as the return value. Save and add the result to the Worker report.',
          'Compare with the 8 June record. If it shows 45 Singapore dollars, check both the amount and currency. A blank for someone with no approved expense is different from a zero amount.'
        ],
        diagram:'fields',code:'Name = CF Latest Approved Amount\nObject = Worker\nFunction = Lookup Related Value\nLookup = CF Latest Approved Expense\nReturn = Amount',
        source:'Calculated Fields v28, pp. 98, 104–105, Lookup Related Value and Activity 5.1.'
      },
      {
        title:'Evaluate Expression (EE) • turn rules into labels',
        steps:[
          'Use this when the result should be a label. Prepare two text constants, fixed pieces of text named Approved and Review. Use existing approved constants where possible.',
          'Open Create Calculated Field on Expense Report. Choose Evaluate Expression and a text result. Select Review as the default for anything that misses all the rules.',
          'Add the approval test with the Approved text as its result. Save. The first matching rule wins, so put any narrower exception before the broader rule.',
          'Run against an approved report, a draft and a missing status. Expect Approved, Review and Review. This label has no power to approve a transaction.'
        ],
        code:'Name = CF Expense Label\nObject = Expense Report\nFunction = Evaluate Expression\nResult type = Text\nWhen CF Expense Approved = true → Approved\nDefault = Review',
        source:'Calculated Fields v28, pp. 60–61, 65–66, Evaluate Expression and Activity 3.1.'
      }
    ]
  },
  {
    id:'g-fixes',role:'Troubleshooting',title:'Problem-Solving Hub',
    summary:'Start with a symptom. Find the first failed step and check the result before retrying.',
    lessons:[
      {
        title:'Missing worker, blank column or access denied',
        steps:[
          'Record the report, tenant, run time, time zone and masked example. Compare the same prompts and as-of date with a known good run.',
          'Whole row missing? Check the starting data source, filters and whether the worker’s change completed. A filter cannot bring back someone the source excluded.',
          'One field blank? Check the original value, then each related record in order. For a calculation, show the condition and selected record separately in an authorized test report.',
          'Only one account affected? Ask the security owner to compare field and source permissions. Verify with the intended account after review. Never borrow a password.'
        ],
        source:'Reporting and Analytics, June 2024, pp. 13–14, 19, Business Objects, Data Sources, and Fields and Report Security.'
      },
      {
        title:'Duplicate rows or totals too high',
        steps:[
          'Write down what one row should mean. Compare the number of rows with the number of distinct worker IDs.',
          'In a private test copy, keep only worker ID. Add columns one by one. If adding jobs repeats E1001, inspect which jobs those rows describe.',
          'If every job matters, label the report accordingly. If only one matters, ask which job to keep and test that rule with zero, one and several jobs. Check the totals again.'
        ],
        source:'Reporting and Analytics, June 2024, pp. 112–113, Set Up Columns for Advanced Reports. Calculated Fields v28, p. 100, Extract Single Instance.'
      },
      {
        title:'File missing, connection timed out or permission denied',
        steps:[
          'Trace one run from scheduler to file creation, transfer and receipt. Stop at the first missing confirmation. Record the run ID, time zone, masked filename and first error.',
          'Timeout before login? Ask the network owner to verify the destination address, port and permitted route. If the server fingerprint changed, stop and independently verify the new identity.',
          'Login rejected? Check the account and registered public key. Login succeeded but writing failed? Confirm the exact folder, available space and permissions to create and rename files.',
          'Upload succeeded? Ask whether the recipient already moved or rejected the file. Reconcile the record count and get approval before sending another copy.'
        ],
        source:'Control-M and SFTP Operations Reference, pp. 2–4, sections 4–5, Diagnostic Logs and Error Catalog.'
      },
      {
        title:'Completed with errors or rejected import rows',
        steps:[
          'Pause before retrying. An inbound Enterprise Interface Builder (EIB) load brings records into Workday. A validation-only run checks the input. Confirm whether the run was a check or an actual load.',
          'Open the run details and read the first error. Match each affected input row to its outcome. Separate confirmed successes, failures, warnings and uncertain results.',
          'For an unknown reference, compare the supplied code with the approved value in this tenant. For a bad date, check the required format. Correct a test copy and validate it.',
          'Ask the owner to confirm which records are safe to retry. After an approved retry, reconcile the final records against the original request. Escalate uncertain outcomes with a masked error and run ID.'
        ],
        source:'Simple Integrations for Workday v31, pp. 187–188, 202–203, validation and Integration Error Handling.'
      }
    ]
  }
];
