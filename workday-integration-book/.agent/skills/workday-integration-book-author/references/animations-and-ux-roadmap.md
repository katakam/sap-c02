# Animations & UX Enhancement Roadmap

## 10 Beginner Workday Integration Animations to Add (Skip Any Already Present)
1. **Business Objects & Related Business Objects (PBO → RBO):** Worker → Supervisory Org → Location.
2. **Calculated Fields Hop-by-Hop:** Case → Worker → Additional Jobs (showing LRV + EMI/ESI).
3. **Outbound EIB & RaaS:** Advanced Report → Enable as Web Service → EIB Transform → SFTP Delivery.
4. **Inbound EIB:** Excel Spreadsheet → Public Web Service → Validation → Business Process trigger.
5. **Core Connectors & Change Detection:** Transaction Log + Last Successful Run + Field Overrides.
6. **Document Transformation (DT) & XSLT:** Workday XML → XSLT mapping → Vendor CSV / fixed-width.
7. **ISU, ISSG & Domain Security:** Why integrations run as an ISU, and how a missing Domain permission causes blank columns.
8. **Effective Date vs. Entry Moment:** Future-dated & retroactive HR changes in Core Connector vs. point-in-time report.
9. **Integration Events & Troubleshooting:** Process Monitor → Completed with Errors vs. Failed → Audit Trail → Output Files.
10. **Tenants, Refresh & Object Transporter (OX):** Refresh flowing down vs. OX moving packages up through the 4 gates + email/delivery restrictions.

## 4 UX & Quality Fixes
1. **Smarter Global Search:** Search across `All parts` regardless of the active chapter pill, and rank exact/word-start/title matches above middle-of-word substring hits (fix `PECI` matching `special`).
2. **Chapter 1 in Quiz:** Include Chapter 1 (*Computer confidence*) in Quiz filter pills and add beginner questions for Chapter 1, Object Transporter, and Calculated Fields.
3. **Opening Movie Frame Layout:** Fix the minor overlap where bottom text (`the plan`) crowds the parcel/step indicator.
4. **Footer Repo & Offline Links:** Add clean footer links to `https://github.com/katakam/sap-c02/tree/main/workday-integration-book` and `dist/workday-integration-book.html`.
