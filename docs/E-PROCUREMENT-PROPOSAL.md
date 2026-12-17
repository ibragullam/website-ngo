# Proposal for confidential electronic submissions

This phase requires explicit approval for the architecture, database migration, storage provider, operating policy and release. The current product publishes notices only. No evaluator portal or online upload endpoint for proposals is enabled.

## Decisions before implementation

The procurement owner should define eligible suppliers, submission amendments and withdrawals, authoritative deadlines, retention, conflict declarations, opening quorum and the sequence for technical and financial evaluation. Confirm who can extend a deadline after receipt, what suppliers must be notified of, and what content is releasable after an award.

## Proposed boundaries

- Keep procurement notices and public documents separate from supplier organizations, supplier members, submission versions, sealed envelopes, receipts, opening events, evaluator assignments, evaluations and award decisions. Scope every relationship by organization and notice. Do not reuse candidate accounts, CV storage or HR access permissions.
- Create an authenticated supplier workspace. Verify supplier membership, require stronger authentication for privileged users and issue short-lived upload permissions only for a specific notice, supplier and envelope.
- Quarantine uploads in private object storage. Validate size and format, scan content, record immutable file digests and seal technical and financial envelopes separately. Restrict key release to the authorized opening process. Ordinary administrators and recruitment users must not have decryption or storage access.
- At final submission lock the applicable notice version and check the database clock, publication, cancellation and deadline inside the same transaction. Generate a unique receipt and make retries idempotent. Keep immutable versions rather than allowing staff to replace files. Record withdrawals and superseding submissions as new events.
- Require an authorized opening panel after closing. Limit technical review to assigned, conflict-cleared evaluators. Release financial proposals only after the applicable technical decisions and quorum are recorded. Log each access, export, decision and notification. Use an approved notification outbox containing receipt references only.

## Delivery gates

First test migrations, rollback and restores on a disposable database. Then run deadline race, extension, duplicate submission, cross-organization isolation, early opening denial, financial separation and audit integrity tests. Pilot with synthetic documents and independent reviewers. Obtain written acceptance and a production deployment decision before collecting real proposals.
