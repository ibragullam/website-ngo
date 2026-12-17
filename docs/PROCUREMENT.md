# Procurement and consultancies

## Operating the notice board

The localized directory is at /en/work-with-us/procurement, with sw and fr equivalents. The two old collection addresses redirect with a category filter and retain other query parameters. Historical detail pages keep their original CMS URLs. They are shown as Published without guessing reference numbers, deadlines or whether bids are still open. The administration list links to their original editor. New notices use Procurement in the CMS.

1. Sign in to /admin/cms/procurement. The existing Super Admin permission combination has management access. A user administrator with procurement management access can grant an organization member a procurement role under Categories, templates & access. Members must have CMS access. No procurement capability is inferred from recruitment permissions.
2. Configure categories one per line. Keep categories in use if more notices are planned. Existing records remain readable. RFP means request for proposal, RFQ request for quotation, EOI expression of interest and RFI request for information. Create named templates, edit the heading list and duplicate as needed. Templates copy section labels only.
3. Create a notice. Use a unique slug and reference per language. The overview accepts Markdown or the CMS block editor. Use verified public contact information. The publication time must precede or equal the opening time. Enter dates in East Africa Time. Form recovery is in the current browser tab. Save to keep durable drafts.
4. Upload public materials only. The document library takes PDF or plain text up to 5 MB per file. A CMS settings manager must verify scanning, review and release each file. **A released document is public immediately, even before its notice is published.** Never release embargoed material early. Select released documents, label and order them. Upload a new version, attach it in place of the former document and describe the revision on republication. Withdraw old files separately when appropriate. DOCX, XLSX and ZIP remain disabled. Production needs persistent private storage, backups and approved malware scanning.
5. Submit for review. A reviewer other than the last editor marks the review complete. An approver other than the last editor approves. A publisher publishes or schedules. A single second user can perform both review steps when permitted. A new draft does not overwrite the live snapshot. Changes to a published notice require a public amendment. Deadline extensions are separate actions. Published dates, reference, slug and language are locked. Unpublish removes public access to the notice. Archiving leaves an archive record visible under the archive filter. Restoration creates a draft for review.
6. Time-based status is calculated on the server at request time using UTC instants. Closing soon means within 72 hours. The countdown is a snapshot. Email, external portal and physical instructions do not create an internal bid record. Submission links appear only while open. External receipt cutoffs remain the responsibility of the named system or recipient.

## Permissions

| Role | Capabilities beyond reading |
| --- | --- |
| Procurement administrator | All notice functions, settings and audit. User assignments also require CMS user management. |
| Officer | Draft, edit, attach documents and request review |
| Reviewer | Review, return for correction and mark post-close review |
| Approver | Approve, extend deadlines and publish awards |
| Content publisher | Publish, withdraw, issue clarifications, cancel and archive |
| Auditor | Inspect history and activity |
| Evaluator | Deferred with confidential bid storage |

## Storage and compatibility

Discovery found CMS pages with tender and consultancy prefixes, a public resource library and separate recruitment records. No supplier submission model was present. The implementation uses typed notice objects in existing organization-scoped CmsSetting JSON rows. proc-item contains draft and live snapshots, proc-history retains numbered versions, proc-role stores assignments and proc-config stores templates and categories. The application checks permissions and organization membership on every write, uses serializable transactions and checks the version. AuditLog receives workflow events. No migration, live data conversion or new dependency is required.

This approach suits a small notice board. It reads matching notices into memory for filtering and pagination. Before high-volume procurement, migrate to indexed relational tables for unique references, dates, versions, document links and permissions. The application checks reference uniqueness in transactions. The existing dashboard reports procurement notices separately from historical CMS pages. No supplier analytics are inferred.

## Demo and checks

NGO_DEMO defaults off. For a dedicated loopback preview set NGO_DEMO=true and SITE_URL and AUTH_URL to the exact preview origin before starting Next. Sample dates move with the day in Tanzania. Sample document downloads are marked plain text. No sample database inserts, notifications, financial operations or supplier intake are performed. The dashboard reads actual authorized records only.

The public browser suite is tests/procurement-public.mjs. Set PROC_NORMAL and PROC_DEMO to the two local origins. For workflow checks set PROCUREMENT_TESTS=1 with the disposable database described in tests/isolated-recruitment.mjs. Never supply live credentials. See the [electronic procurement proposal](E-PROCUREMENT-PROPOSAL.md).
