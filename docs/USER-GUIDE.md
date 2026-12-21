# NGO website and administration guide

Use this guide to find a job or tender, update the website, review applications and manage staff access. Start with the link for your role. Staff and job seekers use separate accounts.

## Choose where to start

1. **Visitor** — Open the [English homepage](http://localhost:3000/en), [Kiswahili homepage](http://localhost:3000/sw) or [French homepage](http://localhost:3000/fr). Use About Us for the organization and its approach, Our Work for projects and impact, and Media Centre for news and publications.
2. **Job seeker** — Open [Careers](http://localhost:3000/en/work-with-us/careers) under Get Involved. Sign in with your candidate account to save a job, apply or check progress.
3. **Supplier or consultant** — Open [Procurement and Consultancies](http://localhost:3000/en/work-with-us/procurement). Follow the submission instructions on the individual notice.
4. **Staff member** — Scroll to the footer and choose [Staff Access](http://localhost:3000/staff-hub). You can also open the [staff sign-in page](http://localhost:3000/admin/login) directly.

## Find instructions by task

**Page 2** · Sign in and use the admin dashboard

**Page 3** · Manage users, permissions, site settings and system health

**Page 4** · Update the homepage, publish news and restore content

**Page 5** · Create a vacancy and review applications

**Page 6** · Prepare, approve and amend a procurement notice

**Page 7** · Apply for a job, track progress and respond to a notice

**Page 8** · Troubleshoot common problems and request help

> **Where these links work** — This edition uses http://localhost:3000 on the computer running the application. For an online installation, use the address supplied by your organization with the same path. GitHub hosts the source files. The screenshots show test accounts and sample figures.

---

# The admin dashboard

[Open staff sign in](http://localhost:3000/admin/login) · [Open the administration console](http://localhost:3000/admin) · [Open the dashboard](http://localhost:3000/admin/dashboard)

1. Enter your **Username or email** and **Password**, then select **Sign in**. Use the staff credentials issued to you. If you have only a candidate account, ask your administrator for a staff account.
2. The system opens a workspace based on your permissions. A recruitment officer may land directly in Recruitment management. If you can see **Dashboard**, select it for the general overview.
3. Use the left menu to change sections. On a phone, open the menu first. On a keyboard, press **Ctrl + K** to search for a command and **Esc** to close the search.

![Dashboard on a test account](testing/staff/dashboard1440light.jpg)

## Read and customize the dashboard

Check **Pending approvals** and open **Review queue** to find content awaiting a decision. Use the 7, 30 or 90 day range for recent activity. Some totals, such as published pages, describe the current state and stay the same when the range changes.

Choose **Customize dashboard** to show or hide cards. Use the arrows to move them and **Reset** to restore the layout. These settings stay in this browser.

> **Finish securely** — Open the account menu at the top right and choose **Sign out**. Do this before handing a shared computer to another person.

---

# Staff accounts and system settings

## Add or update a staff account

1. Open **Users & security → [Users](http://localhost:3000/admin/cms/users)**. Search for the staff member before creating an account. Select an existing name to edit it or select [Create user](http://localhost:3000/admin/cms/users/new).
2. Enter the staff member’s name, username and work email. Set a strong, unique password when required. Choose the least privileged role that allows the person to do their work.
3. Check the active status and save. Return to **Users** and verify the role and status. Give the person their initial credentials through an approved private channel.
4. Ask them to sign in and verify their assigned workspace. Procurement roles have a separate assignment step on page 6. Access to recruitment records requires recruitment permissions.

When someone leaves, follow the organization’s access removal procedure. Disable the account and confirm the change. Keep at least one active Super Admin. Avoid deleting accounts as a routine troubleshooting step.

## Update the public site settings

Open **System administration → [Site settings](http://localhost:3000/admin/cms/settings)**. Check the site name, logo, contact details, social links and search description. Save only approved changes. Open the public site in a separate window to confirm the result.

> **Immediate effect** — Site settings take effect when saved. Check the maintenance option before saving. Homepage layout changes use a separate draft and publish process.

## Check system health

Open **System administration → [System health](http://localhost:3000/admin/health)**. You need both user administration and site settings access. The screening queue count also requires recruitment read access.

- **Healthy** means the specific check passed. For example, a successful database query does not confirm that backups can be restored.
- **Warning** or **Critical** means investigate the named check. Record the time, section and message, then contact the system administrator.
- **Disabled**, **Not Configured** and **Not Verified** indicate that the service is off, lacks settings or has no confirmed test result. Reload to refresh.

---

# Website editing and publishing

## Change the homepage

1. Open **Website management → [Homepage & appearance](http://localhost:3000/admin/cms/studio)**. Choose the language you want to edit. Each language has its own draft.
2. Enable **Use custom sections**. Expand **Hero**, enter a heading and select the public image or content you want. Check the order and visibility of the other sections.
3. Preview the page, then choose **Save private draft**. When approved, select **Publish website settings**. Check the correct language on the regular homepage.

![Website studio with homepage sections](testing/console/studio-1440.jpg)

## Publish a page or news article

Open [Pages](http://localhost:3000/admin/cms/pages) for lasting information or [Posts](http://localhost:3000/admin/cms/posts) for news. Add a title, language, short URL name, body, image and search description. For a project or story, start with the matching template in [Content & reviews](http://localhost:3000/admin/cms/library) and keep its suggested URL prefix.

Save a draft and preview it. To request review, select the review status and save. A different authorized manager opens the review queue and selects **Approve and publish** or returns it for changes. A future publication time is in **UTC**. For 9 am in Tanzania, enter 6 am UTC on the same date.

> **Protect live content** — Saving a published page as a draft takes it offline. A revision restores as a draft. For deleted content, open **Content & reviews → Trash**, choose **Restore draft**, check the result and publish again when approved.

---

# Recruitment management

## Publish a vacancy

1. Open the [Recruitment dashboard](http://localhost:3000/admin/recruitment) and choose **Create a job**. Enter the title, department, location including country, employment type and workplace arrangement.
2. Add a summary, responsibilities, requirements and closing date. Check the salary range if shown. Select draft status and choose **Create job posting**.
3. Open [Job postings](http://localhost:3000/admin/recruitment/jobs), select the vacancy, check the text and change its status to **Published**. Choose **Save changes** and check the listing on [Careers](http://localhost:3000/en/work-with-us/careers). The closing date includes the full UTC day.

![Recruitment dashboard with synthetic vacancies and applications](testing/staff/recruitment1440light.jpg)

## Review a candidate

Open [Applications](http://localhost:3000/admin/recruitment/applications), filter by vacancy or status and select the applicant. Review the answers and résumé against the job criteria. Record the authorized decision and save. Reopen the record to confirm the status and history.

If enabled, AI advice may place a candidate on the shortlist. Review and reject recommendations both go to human review. A person must decide whether to reject. If screening is disabled, review the application manually.

> **Keep applications private** — Use authorized devices for résumés and exports. Never upload a CV to the public media library. A saved status change does not guarantee delivery of an email.

---

# Procurement and consultancies

## Prepare an opportunity

1. Open **Procurement management → [Opportunities](http://localhost:3000/admin/cms/procurement)**. Choose **Create opportunity**. Select the category and language. Enter a unique reference and URL name, scope, eligibility, contact details and submission instructions.
2. Enter dates in **East Africa Time**. Publication must be at or before opening. Check that closing is later than opening. Save a draft before leaving the editor.
3. For attachments, open [Media library](http://localhost:3000/admin/cms/media), expand **Documents** and choose **Upload privately**. Use PDF or plain text up to 5 MB. After scanning and approval, an authorized manager can select **Publish document**. Attach the released file to the notice.

![Opportunity editor with publication and deadline fields](testing/procurement/editor1440.jpg)

## Review and publish

Submit the notice for review. A reviewer other than the last editor checks it and completes the review. An approver other than the last editor approves it. A publisher publishes or schedules it. Verify the public notice, attachments and deadline.

Use an amendment for public corrections and the deadline extension action for extra time. Unpublishing removes the notice from public access. Archiving leaves it visible in the archive. An authorized administrator can assign procurement roles under **Categories, templates & access**.

> **Release timing matters** — A document becomes public immediately when released, even if its notice is still a draft. Withdraw a file separately if it should no longer be available.

---

# Job seekers and suppliers

## Apply for a job

1. Open [Careers](http://localhost:3000/en/work-with-us/careers). Search by keyword or location. Open a role and check the qualifications, workplace and deadline.
2. Choose [Create an account](http://localhost:3000/auth/register) if you are new. Enter your name, email and a password of at least 12 characters. [Sign in as a job seeker](http://localhost:3000/auth/login) and return to the vacancy.
3. Save the role to return later or start the application. Complete the required contact fields, cover letter and job questions. You can save a draft to continue later.
4. Attach your résumé as a PDF, DOC or DOCX file up to 5 MB. Review your answers, confirm consent and submit once. Wait for confirmation.
5. Open [My dashboard](http://localhost:3000/dashboard) to check the application status, saved roles and drafts. After successful submission the matching draft and bookmark are cleared.

> **Drafts are incomplete** — A draft saves text only. Attach your résumé again and confirm consent when you return. A saved vacancy does not reserve a place or extend the deadline.

If job alerts are available, choose your preferences and follow the confirmation link sent by email. Manage the subscription from your dashboard. Check Careers directly if email delivery is unavailable.

## Respond to a tender or consultancy

Open [Procurement and Consultancies](http://localhost:3000/en/work-with-us/procurement). Search for the reference or filter by category and status. Open the notice and check the deadline, eligibility, documents, amendments and clarification instructions.

Follow the stated email, external portal or physical delivery instructions. Keep your receipt from the actual recipient. Viewing or downloading a notice does not submit a bid. The website does not issue an internal bid receipt.

---

# Troubleshooting and support

## I cannot open the website

A localhost address works on the computer running the application. If you are elsewhere, request the organization’s hosted URL. On the local computer, ask the system operator to confirm the web service and database are running. The GitHub repository does not provide a running copy of the application.

## I cannot sign in or find a menu

Check whether you used [staff sign in](http://localhost:3000/admin/login) or [job seeker sign in](http://localhost:3000/auth/login). Sign out before switching accounts. For a forgotten staff password, contact the staff administrator through a trusted channel. If a menu is missing, ask them to verify your organization, active status and permissions.

## My update is missing

Confirm the language, published status, approval state and scheduled time. Check the regular site rather than the demonstration site. Confirm the correct record was edited. For homepage changes, check **Use custom sections** and publish the website settings.

## A vacancy or notice is closed

Check the time zone. Vacancies use the end of the UTC closing date. Procurement uses the stated East Africa Time. Refresh the notice to see any deadline extensions. Contact the named office if instructions are unclear.

## An upload or application failed

Check the file type and size. Open your candidate dashboard before trying again to avoid a duplicate. A demonstration site does not accept real applications. Never send a CV to a public contact address unless the vacancy explicitly asks you to do so.

## What to include in a support request

Record the time, page name, browser, action you tried and exact error message. Include the public vacancy or notice reference if relevant. Remove personal data from screenshots and omit passwords, private links, access tokens and candidate files.

> **Example** — “At 10 am EAT I opened Content & reviews in the English admin console. My saved article still shows Awaiting review. Could you confirm who can approve it?”
