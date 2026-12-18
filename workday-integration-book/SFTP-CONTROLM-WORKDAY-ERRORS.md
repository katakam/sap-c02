# Troubleshoot a Workday file transfer

A payroll partner says Priya’s record is missing. Before you send another file, find the last step that worked. A second delivery could pay someone twice.

[Open the interactive error hunt](https://katakam.github.io/sap-c02/workday-integration-book/#a-sftp-controlm-errors) · [Follow the delivery guide](https://katakam.github.io/sap-c02/workday-integration-book/#g-delivery)

## First five minutes

1. Identify the environment, job name, run identifier (ID), timestamp and time zone. Use one run throughout the investigation.
2. Follow the handoff below. Collect the first error, filename, byte count and expected number of records. Mask sensitive details before sharing.
3. Ask whether a service already retried, a second job is queued or the receiver moved the file to an archive. Pause further sends through the owner if the outcome is unclear.
4. Check what the receiver accepted and rejected. Get the owner’s approval for a recovery plan. Verify the final counts after recovery.

| Handoff | Evidence to look for |
| --- | --- |
| Workday creates a file | A run record, the expected columns and the right row count |
| A transfer puts it in a folder | A completed upload with the agreed final name and size |
| Control-M picks it up, if used | A matching job log, transfer record and archive entry |
| The partner reads it | Confirmation that it unlocked the file and accepted Priya’s test ID, `E1001`, exactly once |

For an incoming file, start with the partner and follow the same checks back into Workday. Use fictional data for practice. Keep real files, private keys, passwords and personal details out of chat and tickets.

## How the connection works

**Secure Shell (SSH)** protects a connection between computers. **SSH File Transfer Protocol (SFTP)** moves files over that connection. A partner may provide a holding folder where one system leaves a file and another collects it. Confirm the protocol before setup. A service called FTPS uses a different connection method.

| Ask the partner for | Why it matters | Fictional example |
| --- | --- | --- |
| Server name | Identifies the destination | `sftp.example.org` |
| Port | Selects the service on that server | `22` is common. Use the agreed number. |
| Folder | Names the destination from the account’s point of view | `/inbound/workday/` is a full path. `inbound/workday/` starts from the current folder. Check capitalization. |
| Account | Determines what operations are allowed | `svc_wd_test` |
| Login method | Proves the client’s identity | For key-based login, share the client’s public key and protect its private key. |
| Host key fingerprint | Identifies the server’s key | Compare the entire value using a second, trusted contact method before connecting. |

**Pretty Good Privacy (PGP)** protects the file itself, like a locked envelope in a delivery truck. For an outbound file, Workday encrypts with the partner’s public key. The partner opens it with its private key. For inbound, the sender uses Workday’s public key and Workday opens it with the corresponding private key. These keys serve a different purpose from SSH login keys.

## Match the SFTP symptom to the next check

A message is a clue. Ask which operation produced it and whether any data arrived.

| Symptom | First checks | When to involve the owner |
| --- | --- | --- |
| Cannot resolve hostname or `UnknownHostException` | Check spelling, spaces and the required address format. | Ask the network team whether its name service can locate the host from the sending system. |
| Timeout, reset or closed connection | Verify the environment, host, configured port and time. | Ask whether the server was available and the sender’s network address was permitted. Check connection limits and idle timeouts. |
| Host key verification failed | Stop. A changed key may mean maintenance, a wrong server or attempted impersonation. | Confirm the full fingerprint through an independently trusted partner contact. Only an authorized administrator should update a verified entry. Escalate unexplained changes to security. Keep verification enabled. |
| Authentication failed or `Permission denied (publickey)` | Check username, account status and which public key is registered. | Ask the account owner to verify key format, expiry where applicable and access to the protected key. Avoid repeated login attempts. |
| Algorithm negotiation failed | The two systems could not agree on a secure method. | Have both administrators compare supported settings and agree on an approved method. Keep required protections enabled. |
| No such file, status 2 | Confirm the exact path, case, filename, schedule and possible archive move. Try an exact test name before using a pattern. | Ask the partner which starting folder the account sees. In Workday Test Transport, supported name searches use `*` for multiple characters and `?` for one. Check the actual retrieval rule separately. |
| Permission denied, status 3 or write error after login | Identify the operation that failed. Creating, renaming, reading and removing a file can require different permissions. | Ask the folder owner to test only the required operation with the service account and dummy data. Request the minimum approved rights for that folder. |
| Status 4, general failure | Read the server’s first error. Check storage space, account limits, conflicting filenames and interrupted writes. | Ask the server owner to match its log to the exact transfer time. |
| Reached 100% and then failed | The final confirmation, close or rename may have failed. Check the receiving log and archive first. | Agree on the file’s state with the receiver before allowing a retry. |
| Empty or incomplete file | Pause pickup. Compare source and destination size. Check whether a reader started early or the sender stopped. | Agree on a reliable completion signal and test it with a deliberately slow dummy upload. |
| PGP decryption failed | Compare recipient key ID, full fingerprint, expiry, file size and expected format. For signed files verify the sender’s signature too. | Ask the key owners to reproduce with dummy data. Keep the real file encrypted. |

### Why the temporary filename matters

With **Use Temp File**, Workday writes under a temporary name and renames the file when the transfer finishes. A receiver watching only for the final name can then avoid unfinished data.

If the rename fails, check whether the receiver already moved the temporary file or whether the account lacks rename rights. Keep the protection in place while investigating. If renaming is unavailable, agree on another completion signal, such as a separate ready file written after successful upload. Test it end to end before approving a change. A file that briefly stops growing may still be incomplete.

### Test without touching live payroll

In a test Workday environment, confirm the server, account, folder and keys again after any environment refresh. Open the integration’s related actions and choose **Integration → Test Transport** if available. Check which connection is selected. Start with an approved listing. Agree on a dummy upload and rename test before writing. Avoid using a previous payroll file. Confirm the receiver’s test folder cannot launch a live import.

## Read a Control-M job

Control-M schedules work. Its Managed File Transfer (MFT) component moves files. File Watcher checks for an expected file. In Monitoring, open the matching job and inspect **Output** (sometimes called Sysout) and **Log**. Read the first failure and the timeline. **OSCOMPSTAT** is a completion code. Check which program returned it and whether local rules changed the final status.

| Status or code | What to check |
| --- | --- |
| Ended OK | The job met its completion rules. Verify the downstream load separately. |
| Ended Not OK | Read the first error in the job output. Check whether a transfer or a later step failed. |
| File Watcher code 7 | Look for a timeout in the watcher log. Compare the deadline, filename, folder, minimum size and stability requirements with actual delivery. |
| Codes 137 or 143 | On some systems these indicate a stopped process. Ask the operator to check cancellation, timeout and system logs before concluding why it stopped. |
| Wait Condition | Open prerequisites or waiting information. Find the missing condition and the earlier job expected to supply it. |
| Wait Resource | Ask which shared slot or lock is unavailable. Check for a previous run still using it. |
| Held | Ask who paused the job and why. Keep it held until the owner approves release. |

Ask the administrator for a masked transfer log if needed. More detailed logging can capture sensitive information. Use the approved diagnostic procedure and restore the previous setting afterward. Marking a job successful can release later jobs. Only an authorized owner should do so after confirming the business work is complete.

## Read a Workday run

1. Search for **Integration Events** and filter by system and time. **Process Monitor** helps locate background work. You can also check the integration system’s event history where available.
2. Open the matching event. Check who launched it and the values they supplied. In **Messages**, look for the affected record, failed rule, expected value and suggested action.
3. Inspect permitted output details and related steps. A report can finish successfully before a later format conversion or delivery fails. Access and labels vary by tenant, the Workday environment you are using.

| Status | What it tells you | What still needs checking |
| --- | --- | --- |
| Initiated or Processing | Queued or running | Usual duration, last activity and pending steps |
| Completed | Processing completed without reported errors or warnings | Correct population, values and receiver acceptance |
| Completed with Warnings | Processing finished with warnings | Shortened values, missing code translations and actual results |
| Completed with Errors | At least one error was recorded | Run mode, changed records, pending approvals and rejected rows, or outgoing delivery receipts |
| Failed or Aborted | A critical failure or stop interrupted processing | Which earlier actions finished and whether recovery is already underway |
| Not Run due to Exceptions | A problem prevented this run from starting | Read the exact message and check schedule ownership, account status and permissions |

### Common Workday fixes

- **Blank columns or missing rows.** Compare source values, report filters and effective dates using the same inputs. Check who ran the export. An Integration System User (ISU) is a service account. Its Integration System Security Group (ISSG) can supply permissions. Ask the security owner to review only the affected fields and data source. Follow the normal approval process for any change.
- **Rejected spreadsheet rows.** Enterprise Interface Builder (EIB) can load a spreadsheet into Workday. Check whether this was a validation-only test or an actual load. Three errors in 200 rows do not establish that 197 changes completed. Match each row to the actual record and any approval in progress. Confirm reference codes in the target tenant. Validate corrections with test data and retry only approved outstanding changes.
- **Missing translation.** A connector’s integration map translates a Workday code into a partner code. Ask the data owner to confirm both values and test the new mapping on a sample.
- **Document Transformation failed.** XML is text with labels around the values. XSLT is a set of rules for reshaping that text. Compare the input labels and the selected file with a known good example. Test the rules on a small fictional input before deploying a reviewed correction.
- **Report data unavailable.** Run the underlying report with matching prompts and account permissions. If the integration calls a report as a web service, ask the report owner to confirm sharing and web service settings.
- **Schedule delay.** Compare the planned time and time zone with maintenance notices and the previous run. Ask the owner to reconcile missed or overlapping runs before changing the schedule.

## Reference sections

- Workday Integrations Admin Guide, January 2026, pp. 70–71 on EIB delivery, pp. 1958–1963 on delivery settings, p. 1970 on decryption and environment restrictions, pp. 1971–1972 on Test Transport.
- Simple Integrations for Workday v31, pp. 124–127 on PGP keys, pp. 184–188 on validation and launch, pp. 202–203 on integration error handling and event status.
- Control-M MFT and SFTP Operations Reference, sections 3–5 on completion codes, logs and transfer errors. Confirm behavior against the installed version and local job rules.
