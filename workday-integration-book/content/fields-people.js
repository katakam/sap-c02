// Row format: stable slug, question, field (or steps after the starting object),
// search synonyms, fictional result, check, optional list flag.
// A documented connector output is only a candidate for a custom report.
(function(B){
  const reporting='Reporting and Analytics, June 2024, ';
  const integrations='Integrations Admin Guide, January 2026, ';
  const hcm='HCM Admin Guide, October 2026, ';
  const staffing='Position and Job - All Staffing Models';
  function group(from,source,rows,conditional=false){
    B.fieldPaths.push(...rows.map(([slug,title,field,aliases,example,check,many=false])=>({
      id:'f-people-'+slug,title,from,path:[from].concat(field),many,aliases,example,check,source,conditional
    })));
  }
  function connector(from,page,section,rows){
    group(from,integrations+'p. '+page+', '+section+'. These are connector output labels. Confirm the matching report field and number of values in Business Object Details.',rows,true);
  }

  group('Worker',reporting+'pp. 198–199, Export Workers Using a Search Report, Columns.',[
    ['legal-full','Full legal name','Full Legal Name','employee full name surname official registered','Priya Rao','Compare the complete name with the legal record. Test a multi-part surname before splitting names into columns.'],
    ['location','Worker location','Location','office work site base city workplace','Singapore Central','Compare the location for E1001 with her assigned workplace on the report date. If two sites are needed, look for the separate Locations list.'],
    ['position','Worker position','Position','post job seat occupied current primary','P-201 · Data Analyst','Compare the returned position with Priya’s primary job. To list concurrent assignments, check which jobs the selected data source includes.']
  ]);
  group('Worker',reporting+'pp. 297–298, Create a Report Design with Multiple Data Sets, Columns.',[
    ['legal-last','Legal last name','Legal Name - Last Name','surname family last name legal','Rao','Check which name the receiver uses. Keep the full family name when it contains spaces or a hyphen.'],
    ['year-start','First day of the current year','First Day of This Calendar Year','calendar year beginning first january date','1 January 2026 for a run in 2026','Check whether the request uses the calendar year or the company’s financial year. Test a run just after the year changes.']
  ]);
  group('Worker',integrations+'pp. 1056–1057, Set Up Account Provisioning Integration Fields, report field mappings.',[
    ['middle','Legal middle name','Legal Name - Middle Name','middle initial legal given name','Maya','Use a test person who has a middle name and one who has none. Keep a missing middle name blank unless the receiver specifies another rule.'],
    ['work-email','Primary work email','Email - Primary Work','work email address work contact employee e-mail business mail corporate','priya@example.invalid','Compare the address with the work contact marked primary for E1001. Leave a missing work address blank until the owner agrees on a fallback. Never substitute personal email automatically.'],
    ['work-phone','Primary work phone','Phone - Primary Work','telephone number office mobile business work contact','+65 0000 0000','Check whether the selected number is the primary work contact. Confirm the expected country code and extension format using dummy digits.'],
    ['work-im','Work messaging account','Work IM','instant messenger IM employee chat handle contact','priya-demo','IM means instant messaging. Confirm whether the receiver wants a handle or the name of the messaging service. Preview the value before sharing it.'],
    ['worker-position-id','Worker’s position ID','Position ID','staffing job position identifier number code primary post','P-201','Compare the code with Priya’s assigned position. Keep the employee ID E1001 in a separate column so the two can be checked independently.'],
    ['business-title','Business title','Business Title','working title display title job designation','People Data Analyst','Compare this title with Job Title for the same person. Ask which wording belongs on the directory or letter.'],
    ['manager-id','Manager ID','Manager ID','boss supervisor manager employee number line manager identifier','E2002','Confirm the manager for E1001 on the report date. Then compare the manager’s own identifier with the result. Check the expected identifier type.'],
    ['first-work','First day of work','First Day of Work','joining date first working day actual start','3 June 2026','Compare First Day of Work with Hire Date for someone who started after a weekend. Ask which date triggers access to the new system.'],
    ['active','Active status','Active Status','active employee worker current employment status','Active','Test E1001 on the intended date. A person may be employed while away on leave. Check leave separately if the question is who can work today.']
  ]);
  group('Worker','Advanced Reporting and Analytics v30, p. 48, Activity 1.5, Facet Filters and Field Values Groups.',[
    ['worker-type','Worker type','Worker Type','employee contractor contingent worker employment category','Employee','Compare Priya with a test contractor. Check the data source allows both types before interpreting missing contractors.'],
    ['management-level','Primary job management level','Management Level - Primary Position','management level supervisor job level primary position','Supervisor','Compare the level on the primary position with a second assignment. Ask which one should set the reporting group.'],
    ['age-group','Age group','Age Group','age range band workforce demographics','30–39 in a practice grouping','Inspect how the ranges are defined. Check where a worker exactly 30 years old is counted. Share only approved group totals.']
  ]);
  group('Worker',reporting+'p. 13, Business Objects, Data Sources, and Fields, Worker example.',[
    ['age','Worker age','Age','employee age years old birthday','32 years','Check which date the field uses and test the day before and after a fictional birthday. Use a range if exact ages are unnecessary.']
  ]);
  group('Worker','Calculated Fields v28, p. 50, Activity 2.2, Text Functions.',[
    ['service','Length of service as text','Length of Service - Worker','tenure duration service years months','5 years, 3 months','Check the displayed wording for one short and one long period of service. Use a numeric field for a comparison such as at least five years.'],
    ['service-years','Years of service including a partial year','Length of Service in Years Including Partial Year - Worker','tenure decimal numeric service length duration','5.25 years','Inspect the number before rounding. Compare workers just below and just above five years when testing an eligibility rule.']
  ]);
  group('Worker',reporting+'pp. 36–37, Set Up Sort Options for Custom Reports, Job History example.',[
    ['change-effective','When a job change took effect',['Job History','Effective Date'],'effective date transfer promotion staffing job history','1 June 2026','Compare each date with the event it belongs to. To find the latest promotion, first limit the list to promotions, then sort by effective date.',true],
    ['change-entered','When a job change was entered',['Job History','Entry Date'],'entry moment recorded date entered timestamp history','20 May 2026 at 09:15','A June change may have been entered in May. Compare both dates on the same event and check the time zone before filtering.',true],
    ['change-process','Type of job change',['Job History','Process'],'business process event promotion transfer job history','Promotion','Read Process beside Effective Date. Check that a team reassignment on the same day does not get counted as another promotion.',true],
    ['former-title','Job title at a past event',['Job History','Job Title'],'previous old job title promotion history historical title','Analyst, then Senior Analyst','Put the effective date beside each title and sort the rows. Check whether a change affected the title before treating a blank as missing information.',true]
  ]);
  group('Company',reporting+'pp. 301–302, Positions Vacant example, Companies data source and Columns.',[
    ['company-name','Company name','Name','employing entity company business name','Example Services','Compare two companies with similar names. Keep their identifying codes when the receiver must tell them apart.'],
    ['position-total','Total positions including lower organizations','Position Count - Total including Subordinate Organizations','company organization total jobs headcount subordinate teams','12 positions','Check which lower teams the company includes. Count positions separately from people because one worker can hold more than one.'],
    ['filled','Filled position count','Positions Filled - Count','occupied filled seats number positions staffing','9 filled positions','Compare with a small list of occupied posts on the same date. A shared position can have more than one worker during a handover.'],
    ['fillable','Fillable position count','Position Count - Fillable','available vacant open positions vacancies recruiting','2 fillable positions','Compare the total with positions the team may fill. Check for restrictions such as a hiring freeze before counting every empty seat as fillable.'],
    ['average-age','Average employee age','Average Age','mean age workforce company demographics','36 years','Confirm which workers the company total includes. Use a fictional group and compare with a hand calculation. Avoid disclosing details from very small groups.']
  ]);
  group(staffing,'Integration System Fundamentals v30, pp. 26, 38–39, Activities 2.1–2.2, All Positions report.',[
    ['post-id','Position identifier','Position ID','position id vacancy number post code job seat','P-201','Check the identifier against the position record. A vacancy can still have a position ID when it has no worker.'],
    ['position-text','Position text','Position Text','title displayed position description post name','Data Analyst','Check the displayed text against the position ID. Two different seats can display the same title.'],
    ['for-hire','Position available for hire','Available for Hire','vacancy available to hire open position staffing','Yes','Compare a position that is ready to fill with one that is on hold. Check the availability date as well.'],
    ['available-date','Position availability date','Availability Date','vacancy opening date available for hire','1 July 2026','Compare the date with the hiring plan. A position can become available before the new employee’s planned start.'],
    ['restrict-location','Allowed hiring location','Hiring Restrictions - Location','position restrictions hiring location office constraint','Singapore Central','Compare the hiring restriction with the current worker’s location. Ask the hiring team which value should appear on the vacancy report.'],
    ['restrict-type','Allowed worker type','Hiring Restrictions - Worker Type','position restrictions permitted employee contractor hiring','Employee','Check the restriction even on an empty position. Compare with a position that permits a different category of worker.'],
    ['position-org','Position supervisory organization','Supervisory Organization','reporting team hiring manager organization position org','People Operations','Use the team as a filter and test two positions belonging to different teams. Confirm the selected group matches the request.'],
    ['occupant-location','Position holder’s location',['Worker','Location'],'incumbent workplace position occupied by worker office','Singapore Central','Check an occupied seat, a vacant seat and a handover. Confirm whether the worker link can return both people before relying on one location.'],
    ['occupant-type','Position holder’s worker type',['Worker','Worker Type'],'incumbent worker type employee contractor filled by','Employee','Compare the holder’s actual worker type with the permitted type on the position. A vacancy may have no worker to inspect.']
  ]);
  group('Position - Position Management',hcm+'p. 964, Job Overlap Routing Exclusion Rules.',[
    ['routing','Position excluded from routing','Is Excluded from Routing','overlap handover approval task job routing exclusion','Yes','During a handover, compare both position assignments and the approved routing rules. Ask the owner who should receive the next task.']
  ]);
  group('Candidate',hcm+'p. 295, Candidate Conversational Messaging, Reporting.',[
    ['candidate-unread','Unread candidate messages','Unread Messages','recruiting unread count WhatsApp text SMS messages applicant','2 unread messages','Check an active conversation using the intended recruiter’s access. Closed conversations can show zero even when messages exist.'],
    ['candidate-history','Candidate has a conversation','Has Conversation','applicant recruiting message history text WhatsApp SMS','Yes','Confirm the test candidate has message history. Check Active Conversation separately to learn whether the thread is still active.'],
    ['candidate-active','Active candidate conversation','Active Conversation','candidate recruiting message thread current chat status','Active','Compare with a closed test conversation. A past conversation and an active thread answer different questions.'],
    ['candidate-messages','Candidate message history','Messages','candidate communications recruiting applicant text WhatsApp messages','Two fictional messages','Check which messages the recruiter may see. If only the count is required, leave message contents out of the output.',true]
  ]);
  group('Candidate',hcm+'pp. 332–333, Duplicate Management Framework Report Fields for Recruiting.',[
    ['candidate-duplicates','Possible duplicate candidate records','Duplicates for Candidate','duplicate person recruiting applicant matches','Two possible matches','Check each possible match using the recruiting team’s approved review process. Similar names alone cannot confirm a duplicate.',true],
    ['candidate-flag','Possible duplicate candidate flag','Duplicates Found for Candidate','recruitment potential match duplicate candidate yes no','Yes','Compare with the possible matches. This flag excludes confidential candidates. Follow the guide’s performance cautions before using it in a custom calculation.']
  ]);
  group('Job Application',hcm+'p. 332, Duplicate Management Framework Report Fields for Recruiting.',[
    ['application-duplicates','Possible matches for a job application','Duplicates for Prospect or Job Application','recruiting duplicate applicants prospect potential match','One potential match','Check the application identifier alongside the candidate. One person can apply for two jobs legitimately. Ask the recruiter to review possible matches.',true]
  ]);
  group('Worker',hcm+'p. 1964, Skills Cloud, report fields for skill types.',[
    ['all-skills','All worker skills','All Skills','skills cloud crowdsourced internal skills employee profile','Reporting and team mentoring','Check whether the list should include skills suggested by users as well as skills maintained by the company.',true],
    ['internal-skills','Internally maintained skills','Internal Skills','worker internal company skills maintained','Report testing','Compare with All Skills on the same profile. Check that the requested skill belongs to the company’s maintained list.',true],
    ['skills','Worker skills from the catalog','Skills','worker skills cloud maintained skills catalog','Data analysis','Compare the catalog list with All Skills. User-suggested entries can explain why the two lists differ.',true]
  ]);

  // Only output labels are documented for these examples. A compatible custom
  // report may use a different field, a related object or a calculation.
  connector('Organization',1129,'Core Connector: Organization, Organization Data',[
    ['org-id','Organization identifier','Organization ID','org id organization number department identifier','ORG-101','Match the identifier to the team record. Confirm which identifier the receiving system uses before replacing it with a short code.'],
    ['org-code','Organization short code','Organization Code','department org code short name','PEOPS','Compare the short code with the organization ID. Check whether the code is unique across companies.'],
    ['org-name','Organization name','Organization Name','team department organization display name','People Operations','Check a renamed team and keep its ID alongside the name. A name alone may match several teams.'],
    ['org-type','Organization type','Organization Type','org type kind category supervisory cost center','Supervisory organization','Verify whether the request is about management teams, cost centers or another group. Filter by the expected type before counting.'],
    ['org-parent','Parent organization','Superior Organization','parent org reporting hierarchy next level superior department','Corporate Services','Trace the team one level upward on the organization chart. At the top, a missing parent can be correct.'],
    ['org-manager','Organization manager','Manager','team manager department leader organization head','Test manager E2002','Compare the manager assigned to the team with the manager of a particular worker. Verify which role is required and whether more than one assignment applies.'],
    ['org-owner','Organization owner','Organization Owner','responsible owner department role organization','Test owner E3003','Confirm the person responsible for this organization. Ask whether the report needs the owner or the person managing day-to-day work.'],
    ['org-inactive','Inactive organization','Inactive','closed disabled inactive department status','No','Check a current group and a retired group. Confirm whether the source already excludes inactive organizations.']
  ]);
  connector('Job Requisition',1104,'Core Connector: Job Requisitions, Job Requisition Data',[
    ['req-id','Job requisition ID','Job Requisition ID','request to hire requisition number req id recruiting vacancy','JR-101','A requisition is a request to hire. Compare its number with the position ID. One request can cover several openings.'],
    ['req-status','Hiring request status','Job Requisition Status','job requisition state open closed recruiting status','Open','Compare the request with its latest approved status. A candidate’s application has a separate status.'],
    ['req-title','Advertised job title','Job Posting Title','job advert vacancy name posting title requisition','Data Analyst, Singapore','Compare the posting wording with the internal job profile. Ask which title belongs in the external file.'],
    ['req-allocated','Positions assigned to a hiring request','Positions Allocated','requisition allocated openings number of seats recruiting','3 openings','Compare with the approved request. Keep the total assigned separate from the number still available.'],
    ['req-available','Positions still available','Positions Available','job requisition openings remaining available recruiting','2 openings','Check the same request before and after one seat fills. Compare with the total number assigned to the request.'],
    ['req-start','Recruiting start date','Recruiting Start Date','recruitment start opening date hiring request','1 June 2026','Compare the planned start of recruiting with the target hire date. Ask which date should trigger the recruiting feed.'],
    ['req-target','Target hire date','Target Hire Date','planned start target hire date job request','1 August 2026','Check the date on the hiring request. Keep it separate from the date a chosen candidate actually joins.'],
    ['req-site','Primary recruiting location','Primary Location','job requisition main office primary location work site','Singapore Central','Test a request with two sites. Verify that the main site appears here and secondary sites are handled separately.'],
    ['req-other-sites','Other recruiting locations','Additional Location','secondary sites multiple offices additional hiring locations','London and Sydney','Try a request with two alternative sites. Check whether each site is returned separately and whether the primary site is excluded.',true],
    ['req-hours','Weekly hours on the hiring request','Scheduled Weekly Hours','requisition weekly hours part time planned schedule','20 hours per week','Check whether the request is for a part-time schedule. Compare hours with the intended weekly pattern before using them as a percentage.']
  ]);
  connector('Position',1134,'Core Connector: Positions, Position Data',[
    ['position-identifier','Position ID','Position ID','seat number vacancy code job identifier','P-201','Check the exact starting object. The All Positions report example uses Position and Job - All Staffing Models. Confirm the equivalent identifier on Position.'],
    ['position-occupied','Worker filling a position','Filled By Worker','incumbent employee occupying position job holder','Priya (E1001)','Check a vacancy, an occupied post and a handover with overlapping workers. Confirm whether the field returns one person or a list in your setup.'],
    ['position-freeze','Hiring freeze on a position','Hiring Freeze','frozen job vacancy hold staffing pause','Yes','Check who placed the hold and when it applies. A vacant post may still be unavailable for hiring.'],
    ['position-earliest','Earliest hire date','Earliest Hire Date','position earliest start allowed hire','15 July 2026','Compare the earliest permitted date with the planned start. Flag a proposed start that falls before this date.'],
    ['position-families','Job family for a position','Job Family','position job family occupational group','Analytics','Check whether the label is a family of similar jobs or a specific job profile. Confirm how multiple families would appear.'],
    ['position-time','Position time type','Time Type','full time part time position work schedule','Part time','Compare this category with planned weekly hours. Ask for hours separately if the receiver needs a number.']
  ]);
  connector('Job Profile',1116,'Core Connector: Job Profile Data',[
    ['profile-id','Job profile ID','Job Profile ID','job code profile identifier job catalog','JP-101','Compare two seats using the same job profile. The seats should have different position IDs even when the profile code matches.'],
    ['profile-title','Job profile title','Job Title','job catalog standard title role name','Data Analyst','Compare the standard title with Priya’s business title. Confirm whether the report describes a kind of work or one worker’s displayed title.'],
    ['profile-summary','Job profile summary','Job Profile Summary','role description duties summary job catalog','Prepares workforce reports','Check whether the recipient expects the short catalog description or the full text of a vacancy posting.'],
    ['profile-level','Job level','Job Level','seniority job profile career level grade','Level 3','Compare the job level with the level on a familiar test profile. Ask whether the request is about career progression or management responsibility.']
  ]);
  connector('Location',1125,'Core Connector: Location, Location Data',[
    ['site-country','Work site country','Country','site office country location address','Singapore','Check the site’s address and whether the receiving file needs a country name or a code. A worker’s home country is a separate question.'],
    ['site-zone','Location time zone','Time zone','office timezone time zone regional clock','Asia/Singapore','Check a sample meeting against local time. Confirm whether the schedule follows the site time zone or the scheduler’s clock.'],
    ['site-currency','Location default currency code','Default Currency Code','office currency code location money','SGD','SGD means Singapore dollars. Confirm the default for the site and check the actual transaction currency separately.']
  ]);
  connector('Worker',1159,'Core Connector: Worker, Worker Status Data',[
    ['original-hire','Original hire date','Original Hire Date','first employment start date original joining date rehire','1 January 2021','Test someone who returned in 2026. Compare the first hire with the most recent hire and confirm the required date.'],
    ['continuous','Continuous service date','Continuous Service Date','uninterrupted employment tenure start service date','1 September 2024','For a returning employee, ask which break in service matters. Compare with Hire Date before calculating years of service.'],
    ['probation-end','Probation end date','Probation End Date','trial period probation review date','30 September 2026','Check one worker on probation and another with no probation period. Confirm any approved extension before triggering a reminder.'],
    ['event-date','Staffing event date','Staffing Event Date','hire transfer employee change staffing date','1 June 2026','Read the event type beside the date. If the request covers every change over time, inspect the Job History list instead of relying on one status record.']
  ]);
})(BOOK);
