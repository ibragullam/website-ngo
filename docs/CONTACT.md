# Contact information and private inbox

## Change the public contact details

Sign in through Staff Access and choose Website management → Contact details at [/admin/website/contact-settings](http://localhost:3000/admin/website/contact-settings). The staff account needs CMS read and settings permissions for this organization. Update the address, phone or email. Use an international telephone starting with +. Preview shows the unsaved English contact cards. Save Changes applies the settings immediately. Inspect [English](http://localhost:3000/en/contact), [Kiswahili](http://localhost:3000/sw/contact) and [French](http://localhost:3000/fr/contact) in a separate tab.

The display switches control the desktop utility links, footer contact details, homepage section, location panel and form. The website studio may also hide the full utility bar. The existing Site settings screen still manages social accounts. Changes do not rewrite text embedded in older CMS articles. Standard subject names translate automatically. Custom subjects display as entered. Put one per line. A confirmation note is appended to a successful inbox receipt and should not promise email delivery.

## Office directions

The supplied Google Maps short link redirects to Arusha International Conference Centre. It is used as a directions link. For an embedded map, independently verify the place in Google Maps, choose Share → Embed a map and copy only the https://www.google.com/maps/embed?pb=… address inside src. Never paste iframe markup or an API key. Confirm the place again in the public preview. The iframe loads only after the visitor presses the map button. The links remain available if a privacy setting blocks Maps. Leave both coordinates blank unless independently verified.

## Handle a message

1. Under Engagement open [Contact messages](http://localhost:3000/admin/contact-messages). Filter by category or status. The totals cover the full organization. The list shows 20 messages per page ordered by most recent change.
2. Open a message and select an authorized assignee. Mark Pending while investigating. Add an internal note and select Update message. The audit history records who made the change. Opening a message alone does not change its status.
3. Reply through the approved organizational mailbox. The sender address opens your email app. Mark Resolved after the team has acted. Assignment provides a work queue within the authorized group. All settings administrators in the organization can still access messages.
4. Optional internal notifications create a Notification record for the default assignee on receipt. No outbound contact email or automatic reply is sent. The dashboard remains the primary queue. If the assignee loses permissions the shared inbox receives subsequent enquiries.

## Privacy and operations

The public form posts to /api/contact. It requires same-origin JSON, a valid category and consent. It rejects a filled honeypot, duplicate content within ten minutes and excess attempts. Per ten minutes the limits are five attempts per email and fifty per source per organization. Configure the trusted proxy to overwrite X-Real-IP and block direct access to the origin. Without this header clients share a local rate bucket. The demo retains its local draft flow. A mail application draft is outside the internal inbox.

This implementation reuses CmsSetting with separate organization-scoped keys for profile, private routing and messages, plus existing audit, notification and rate-limit tables. No migration or provider credential is needed. Public settings use an explicit allowlist. Keep database and backup access restricted and encrypted. The application does not provide additional field encryption or automatic deletion. Set an approved retention schedule, minimize notes and redact admin search query strings in monitoring. Review access and privacy notices before live use. Consider a dedicated indexed message table if volume increases.

## Files and regression checks

- Public UI and metadata — src/features/contact, src/app/[lang]/contact/page.tsx, src/app/contact.css, src/app/document-shell.tsx, src/components/site/site-header.tsx, site-layout.tsx and site-footer.tsx, src/lib/cms-public.ts and src/lib/seo.tsx.
- Staff UI — src/app/admin/(cms)/website/contact-settings, contact-messages, engagement and cms/settings, src/components/layout/workspace.tsx and src/components/cms/cms-forms.tsx.
- Processing — src/app/api/contact/route.ts, src/features/cms/account-actions.ts and settings-keys.ts, src/features/recruitment/rate-limit.ts, next.config.ts.
- Checks — package.json, tests/contact.test.ts, tests/contact-public.mjs, tests/contact-admin.mjs and tests/isolated-recruitment.mjs. Run npm test and node tests/contact-public.mjs on the normal and demo previews. Use CONTACT_TESTS=1 only with the disposable isolated-recruitment harness. Screenshot files under docs/testing/contact contain test fixtures.

[Desktop](testing/contact/en-1440.jpg) · [Mobile](testing/contact/sw-390.jpg) · [Settings](testing/contact/settings.jpg) · [Inbox](testing/contact/inbox.jpg)
