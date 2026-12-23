# Candidate portal

## Access

Candidates use /candidate/dashboard. The existing /auth/login, /auth/register and /dashboard pages remain available. Use /candidate/demo to see fictional content. This preview has no database writes or mail actions.

Recruitment managers use /admin/recruitment/communications. Filter by job code or name. The page loads up to 200 recent applications and the last 150 notices per view. Select up to 50 recipients, check the selection and approve. Custom notices support one private file and a future publication date. Decisions use the templates in Templates & settings. Saved templates affect future notices only. Have HR review the newly drafted text before enabling external mail.

The application ID is the permanent application reference. The database allocates HIHEATZ job codes by creation year in Tanzania. Drafts, closed jobs and archived jobs keep their numbers. The first migration backfills all rows by creation time and UUID. The second adds portal data without generating historical correspondence. Previously submitted files remain in their original private directory. Preserve both PostgreSQL and the private file store when backing up and restoring.

## Workflow

Submission creates a receipt and inbox item atomically. Automated advice remains internal. HR must approve a shortlist before scheduling an interview. Specify the time in Tanzania, duration, format, location or meeting URL, and instructions. Appointments more than 24 hours away get a scheduled reminder. Scheduling a replacement cancels unpublished reminders. The calendar file uses UTC. HR sees responses in Communications. A completed interview can lead to selection or rejection. Terminal decisions are final.

Candidates may withdraw with confirmation before scheduling. Set CANDIDATE_WITHDRAWAL=false to disable this. Saved documents are immutable. Upload another file to change what is used next time. The resume and certificate fields share a 5 MB limit. Each separate library file supports up to 5 MB.

## Delivery

The staging site has external email off. Portal publication and read state are independent of SMTP. Password recovery by email is unavailable until mail is enabled. Password reset tokens expire in 30 minutes and successful reset invalidates previous candidate sessions.

For a future approved production sender, configure SITE_URL, SITE_NAME, SMTP_HOST, SMTP_PORT (465 or 587), SMTP_USER, SMTP_PASS, FROM_EMAIL and HR_EMAIL in the private service environment. Optionally set RECRUITMENT_REPLY_TO. Use a verified sender with an approved authenticated SMTP relay. The existing password-based transport does not implement Microsoft Graph or OAuth. Use a compatible relay if the organization requires Microsoft 365 modern authentication. Verify delivery to controlled recipients before enabling production mail. Enabling EMAIL_NOTIFICATIONS_ENABLED also affects other recruitment mail. Do not enable it in staging.

Set PORTAL_DELIVERY_SECRET to an independent random server secret of at least 32 characters. Configure a trusted scheduler to POST /api/portal-delivery with a Bearer authorization header every minute once mail is approved. Do not include the secret in URLs. Alternatively recruitment managers can process the queue manually. Each invocation claims up to 20 due messages. Verify Queued, Accepted, Failed and Unknown separately. Accepted means SMTP accepted the message. Delivery to the recipient is unconfirmed. After three failed attempts review the history before manually retrying. Reconcile interrupted sends marked Unknown against provider logs. No historical email is enqueued when delivery is switched on.

## Testing

Use the disposable PostgreSQL fixture described in CAREERS.md. Build first and set PORTAL_TESTS=1 and BROWSER_CHANNEL=msedge when running tests/isolated-recruitment.mjs. The test creates candidate and recruiter sessions, uses a loopback mail server and writes synthetic screenshots under .private. Do not use production accounts or production data.
