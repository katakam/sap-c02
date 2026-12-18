/* Follow one fictional worker from a test tenant to a partner's test folder. */
BOOK.guides.push({
  id: 'g-delivery',
  role: 'Integration Engineer',
  title: 'Integrations, SFTP, and PGP',
  summary: 'Move a test file from Workday to a partner. Check who can open it, what arrived and whether it loaded.',
  lessons: [
    {
      title: 'Choose a tool and agree on a test',
      steps: [
        'An integration moves information between systems. Draw an arrow from the sender to the receiver. Outbound means leaving Workday. Inbound means coming in.',
        'Choose Enterprise Interface Builder (EIB) for a straightforward report export or spreadsheet load. Choose a Core Connector for a supported feed such as worker changes. Add Document Transformation to reshape connector output. Consider Workday Studio when several calls, branches or recovery steps must work together.',
        'Ask the receiver for a sample, required columns, allowed codes, naming rule, arrival time with time zone and a way to confirm acceptance. Agree what to do with empty files and repeats.',
        'Use a test tenant (a separate Workday environment), a test account with only the access it needs and an isolated partner folder. Disable automatic pickup during setup. Use made-up data only. Here the expected result is one worker, Priya, with employee ID E1001.'
      ],
      source: 'Simple Integrations v31, pp. 28–30 and 173–180 · Core Connectors and Document Transformation v31, pp. 18–26 · Studio Admin Guide, Sep 2023, p. 21'
    },
    {
      title: 'Outbound EIB • send a report',
      steps: [
        'Run the approved custom report with the intended account and date. Confirm that it returns only E1001 and the agreed columns. If it is blank, check report sharing, filters and data access before building delivery.',
        'Open Create EIB, name the test and select Outbound. In Get Data choose the custom report. Set the output format. Use Transform only if the receiver needs a different layout.',
        'In Deliver choose Workday Attachment for a first test with dummy data. Set a short approved retention period. The attachment stays in Workday. The external file encryption setting does not protect this copy.',
        'Save and open the integration’s Related Actions menu. Choose Integration → Launch/Schedule. Run once, fill in the report prompts and open the resulting run record, called an integration event.',
        'Read the messages and inspect the attachment as plain text. Compare the header, row count, date and E1001 against the report. Only then switch Deliver to the verified test destination and prove receipt before scheduling.'
      ],
      source: 'Simple Integrations v31, pp. 28–32, Create Outbound Enterprise Interface and Launching an Integration System · Integrations Admin Guide, Jan 2026, pp. 70–71, Delivery Method'
    },
    {
      title: 'Inbound EIB • load a spreadsheet safely',
      steps: [
        'Open Create EIB and choose Inbound. Select the web service operation, meaning the specific action Workday will perform. For a practice email change, confirm the action with the worker data owner. Keep the normal review and approval steps.',
        'From Related Actions choose Template Model → Generate Spreadsheet Template. Use this integration’s current template. Keep its sheets, headings and original file format intact.',
        'Fill in one test row. Use the ID type the template expects. A reference ID is a code that identifies a record. Check that E1001 resolves to Priya in this tenant before using it.',
        'Choose Integration → Launch/Schedule, attach the file and select Validate Only Load if offered. Review the execution summary and row errors. If validation is unavailable, ask the owner for a safe test plan before loading.',
        'After approval, run the corrected file once in the test tenant with validation-only mode off. In Process Monitor follow the linked approval processes. Confirm the actual email and effective date on the record.',
        'If some rows fail, separate completed, pending and failed actions by ID. Confirm that a failed row made no change before retrying it. Stop if the outcome is unknown. A second full load can repeat successful actions.'
      ],
      source: 'Simple Integrations v31, pp. 173–180, Create EIB and Generate Spreadsheet Template, pp. 183–188, Launching a Template-Based Inbound EIB'
    },
    {
      title: 'Core Connector • find changed workers',
      steps: [
        'Open Create Integration System and choose the Core Connector: Worker template. Decide who belongs in the file and whether the receiver wants everyone or only changes. Check the integration account can read the selected data.',
        'Enable the services for the data sections you need. Configure Integration Attributes for general choices, then select the individual output fields under field attributes. Start with worker ID and the required job field.',
        'Use a map to translate codes, such as Full Time to FT. Use a field override when a different Workday field must supply the value. Check an unmapped value with the partner instead of silently guessing.',
        'For changes, review which events the transaction log watches. Record the last successful run and both date ranges. Entry date means when someone saved the change. Effective date means when it takes effect.',
        'Capture a starting file. In the test tenant change Priya’s job title through an approved process and run the next window. Expect E1001 once and an unchanged worker to be absent from a changes-only feed.',
        'If Priya is missing, check eligibility, subscribed events, selected fields and both dates. Test indirect changes separately, such as a change to the job classification. Save the original window before planning any recovery.'
      ],
      source: 'Core Connectors and Document Transformation v31, pp. 19–29, Integration System Services through Create an Integration System, p. 39, Change Detection'
    },
    {
      title: 'Document Transformation • reshape connector output',
      steps: [
        'Open the connector’s test output. XML (Extensible Markup Language) uses labels around values. XSLT (Extensible Stylesheet Language Transformations) is a recipe for reading those labels and writing a new layout.',
        'Try the recipe below with the sample XML input. Expect E1001 on one line. For real connector output, match the actual path and namespace, the identifier that tells similar XML labels apart.',
        'In Create Integration System select Document Transformation. Under Configure Integration Attributes set a unique input document tag, an output tag and the agreed text encoding. A tag is a label used to pick a file. The first matching input wins.',
        'Arrange the integration account and event access with security. In Configure Integration Attachment Service attach the reviewed XSLT. Add the transformation as a step after the connector in its workflow. Configure delivery to select only the transformed output tag.',
        'Run with delivery paused. Compare input and output counts, missing IDs, special characters and line endings. If output is blank, check the input tag and XML path first. Keep the previous stylesheet for rollback.'
      ],
      input: "<Workers><Worker><ID>E1001</ID></Worker></Workers>",
      code: `<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
  <xsl:output method="text"/>
  <xsl:template match="/">
    <xsl:for-each select="Workers/Worker">
      <xsl:value-of select="ID"/>
      <xsl:text>&#10;</xsl:text>
    </xsl:for-each>
  </xsl:template>
</xsl:stylesheet>`,
      source: 'Integrations Admin Guide, Jan 2026, pp. 598–600, Document Transformation Connector'
    },
    {
      title: 'Workday Studio • build and test a multi-step flow',
      steps: [
        'Sketch the route first. Receive a launch request, look up E1001, check the answer, create the file and deliver once. Decide where to stop if the lookup fails. Save a version of the working project before changing it.',
        'In Studio choose File → New → Workday Assembly Project. Give it a name without spaces and select Workday Runtime. An assembly is a diagram of the steps the integration runs.',
        'In the Assembly Editor start with Workday-In, the entry point. Connect the lookup to a mediation component, a container for processing steps. Drag validation and transformation steps from the Palette in execution order.',
        'Route missing IDs to an error handler that records the run ID and failed step without writing personal details. Keep delivery on the success path only. Store credentials in approved secure settings.',
        'Test the connection to the test tenant. In Project Explorer right-click the project and choose Deploy to Workday. Confirm the environment and collection (the package being sent), then finish and launch a test.',
        'Use Process Monitor to compare one valid worker, a missing ID and a simulated destination failure. Confirm no file goes out on failed validation. If the release fails, pause launches, check for partial deliveries and restore the approved previous version before retrying.'
      ],
      source: 'Workday Studio Admin Guide, Sep 2023, pp. 21–22, Create an Assembly Project, p. 294, Deploy Integrations to Workday, pp. 302–303, Integration Monitoring'
    },
    {
      title: 'SFTP and SSH keys • connect to the right server',
      diagram: 'sftp',
      steps: [
        'SSH means Secure Shell. It protects a connection. SFTP means SSH File Transfer Protocol. It moves files over that connection. Ask the partner for the test server name, port, username, folder, allowed network addresses and server key fingerprint, a short identifying value.',
        'Verify the server fingerprint through a separate trusted contact. If it changes unexpectedly, stop and confirm with the partner. Keep the server identity check enabled.',
        'For key-based login, create a separate client key pair per environment in the approved system that will connect. For a Workday connection using X.509, ask the administrator to create the X.509 private key pair there. Give the partner only the public part in the format they accept. Have them authorize it for the test username.',
        'For a separate OpenSSH practice client only, the commands below make a local key pair and display its public fingerprint. Use an empty practice directory, choose a passphrase and never overwrite an existing key. Only the .pub file can be shared. This exercise does not configure Workday.',
        'In the EIB delivery or retrieval settings, or the connector’s Document Delivery Service step, select SFTP. Enter the server and port, exact folder, account, approved login key and verified host fingerprint. A leading slash means a full path. Check case and whether the partner supplied a relative path.',
        'From Related Actions choose Integration → Test Transport where available. Verify the selected environment again. Start with a permitted listing, then agree on a dummy upload and rename test. A successful login alone proves neither permission.',
        'For a timeout check the address, port and allowed networks. For authentication failure compare username and authorized public key. For a write or rename failure confirm folder permissions and the temporary file rule with the partner before changing it.'
      ],
      code: 'ssh-keygen -t ed25519 -f ./practice_sftp -C "practice-only"\nssh-keygen -lf ./practice_sftp.pub',
      source: 'Integrations Admin Guide, Jan 2026, pp. 1958–1962, Set Up Integration Delivery, p. 1971, Test Transport Configuration · Integration System Fundamentals v30, p. 145 · OpenBSD ssh-keygen manual, Description and Options'
    },
    {
      title: 'PGP • generate keys, encrypt and decrypt',
      diagram: 'pgp',
      steps: [
        'Pretty Good Privacy (PGP) locks the file itself. The receiver owns a pair of keys. Anyone with the public key can lock a file for that receiver. The receiver keeps the private key secret to unlock it.',
        'For inbound files, have the authorized key owner start the PGP private key pair creation task in the receiving Workday tenant. Choose a clear test name, use security-approved key settings and save. Confirm that the pair supports encryption. Record the owner, environment, fingerprint and expiry. Export only the public part. Confirm the fingerprint with the sender by a second trusted channel.',
        'Have the partner encrypt a dummy file with that public key. In the SFTP retrieval settings choose the matching private key under Decrypt Using. Retrieve in the test tenant and confirm E1001 can be read before enabling any load.',
        'For outbound files, obtain the partner’s public key and independently verify its full fingerprint and expiry. Use Create PGP Public Key to store it. In delivery choose that key under Encrypt using. Agree whether the receiver needs binary output or text wrapping called ASCII armor.',
        'If a signature is required, the sender signs with its own private signing key. The receiver checks that signature with the sender’s verified public key before processing. Reject a bad signature and contact the sender.',
        'Test both directions with dummy files. Ask the receiver to confirm the decrypted contents. If decryption fails, compare the recipient key ID with the available private key and check for a cut-off file. Never send a private key or an unencrypted replacement.'
      ],
      source: 'Simple Integrations v31, pp. 124–127, PGP Encrypted Files · Integrations Admin Guide, Jan 2026, pp. 71–72 and 1963, Encrypt using, p. 1970, Decrypt Using · Manage Workday Admin Guide, Jan 2026, p. 809, PGP private keys'
    },
    {
      title: 'Practice PGP locally with a dummy file',
      steps: [
        'Use a disposable training account with GNU Privacy Guard (GnuPG) installed and an empty folder. Run one command at a time. These commands create a practice identity and files on this computer only.',
        'Generate a test key using the guided choices. Pick a key that supports encryption, a short expiry, a fictional identity and a strong passphrase. Read the full fingerprint from the key listing.',
        'Create a plain text file named worker.txt containing E1001. Replace PRACTICE_FINGERPRINT with the full fingerprint. Export the public key, encrypt to yourself and decrypt to a different file.',
        'Open check.txt and expect exactly E1001. Follow the training environment’s cleanup procedure. Never use this practice key in a live integration.'
      ],
      code: 'gpg --full-generate-key\ngpg --list-keys --fingerprint\ngpg --armor --output practice-public.asc --export PRACTICE_FINGERPRINT\ngpg --output worker.pgp --encrypt --recipient PRACTICE_FINGERPRINT worker.txt\ngpg --output check.txt --decrypt worker.pgp',
      source: 'GNU Privacy Guard manual, §§ 4.1.2–4.1.3, Operational GPG Commands and OpenPGP Key Management'
    },
    {
      title: 'Rotate keys without losing files',
      steps: [
        'List affected senders, receivers, schedules, key fingerprints and expiry dates. Agree a change window, rollback owner and last file to use the old key. Track SSH login keys separately from PGP file keys.',
        'Generate the replacement pair in the owning system. Verify the new public fingerprint independently. For PGP, arrange to decrypt older files while they are still in transit. For SSH, ask the server owner to authorize the new public key before switching clients.',
        'Prove the new key on a test route. At the approved time update the sending encryption choice or client login key. Send a uniquely named sample and confirm login, receipt and decryption with the intended new key.',
        'If the switch fails, pause transfers. Return to the previous key only if it is still trusted, valid and approved. For suspected exposure, alert security immediately and follow the revocation process.',
        'After reconciling queued files, remove retired login access and stop new encryption to the old key. Protect any old decryption keys needed for retained files under the organization’s retention policy. Record the next renewal date.'
      ],
      source: 'Operational checklist for local approval · Manage Workday Admin Guide, Jan 2026, p. 809, private key migration restrictions'
    },
    {
      title: 'File delivery • prove the partner loaded it',
      steps: [
        'For an EIB use Deliver. For a connector workflow add a Document Delivery Service step after the last successful transformation. Filter by the final output tag. Exclude intermediate files and error reports.',
        'Agree on one unique filename per run, such as workers_test_0001.csv.pgp. Confirm folder, encryption, retry limits and retention. Use a temporary filename and rename after upload if supported so a reader cannot pick up half a file.',
        'Run once. Record the event ID, time zone, file name, byte count and expected record count. Check the delivery step and ask the partner to confirm the same file arrived, decrypted and loaded with one accepted row and zero rejects.',
        'If the file is missing, check whether pickup already moved it to an archive. If a transfer timed out, ask whether the partner received it and check pending automatic attempts before resending. Hold ambiguous cases to prevent duplicates.',
        'After sign-off, have the owner approve the production schedule, destination and keys separately. Monitor the first scheduled run through the partner’s acknowledgement. On a mismatch pause further sends and reconcile by run ID.'
      ],
      source: 'Integrations Admin Guide, Jan 2026, pp. 70–71, EIB Delivery Method and pp. 1958–1963, Set Up Integration Delivery'
    }
  ]
});
