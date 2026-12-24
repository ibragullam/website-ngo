# Administration console

## Discovery and approach

The public site uses the Next.js 16 App Router, React 19, Prisma 7 and PostgreSQL. Auth.js resolves staff and candidate sessions separately. The existing CMS had localized pages, news, taxonomies, media, website settings, Markdown, role assignments and an audit log. Its old delete actions removed records permanently. The dashboard had no layout preferences. Website navigation and the homepage were compiled components.

The implementation keeps those routes and tables, adds reversible editorial actions, then adds the website studio and checks publication on the existing public routes. Git snapshot cd172b0dd51f3040d7cc2e240794c36424c2db6b preserves the pre-console source using a separate index. It excludes ignored files and public uploads. Use a separate Git worktree to inspect the snapshot. It is not a database or upload backup.

## Operators

- Sign in at /admin with an existing CMS account. Recruitment staff enter through /staff-hub. Candidate accounts have no CMS access.
- Use Ctrl+K to search destinations. Choose a language for View website. The dashboard and navigation preferences stay in this browser. The date filter applies to recent publishing, audit events and incoming applications. Contact messages now use an organization-scoped inbox. See [Contact administration](CONTACT.md).
- Content & reviews provides template shortcuts. Keep the suggested slug prefix and add a unique identifier. For example, project-river maps to /en/projects/river. Project pages describe public work independently of internal financial and beneficiary records. Programs, indicators, events and resources use editorial fields. Dates for events use the Event date field. Enter sourced statistics manually. Chart rows use label | non-negative value. Social image blocks override the preview image for a page or news article. Use the published content picker to curate homepage collections.
- Existing Markdown can be converted to blocks. The editor uses typed JSON in the existing content column and the existing escaped Markdown renderer. TipTap would introduce another document format and new packages. The controlled editor avoids arbitrary HTML and CSS. Use one Markdown link per line to curate collection cards. Table and accordion fields use vertical bars between cells. Supported video embeds are youtube-nocookie.com/embed on the www host or player.vimeo.com/video.
- Save a draft, submit for review or publish with a UTC date. Future dates are filtered at read time. A second CMS manager with settings access can approve submissions. Direct publishing remains available to existing CMS managers. Review is optional. Saving an existing live page as a draft takes that page offline. Restore a previous body, title, SEO fields and featured image as a draft from the latest 30 revisions. Current slug and locale are retained. Trash reserves the slug. Restore from Content & reviews.
- Block recovery is scoped to this browser tab and editor identity. Clear backups on shared computers. Backups contain blocks only. Use database drafts for durable saves.
- Homepage & appearance stores separate drafts for EN, SW and FR. Check Use custom sections, expand Hero, add a title, enable more sections, preview and save. Publish to the regular site. Uncheck custom sections and republish to restore the original home. Menu columns follow the four approved groups. Contact, Staff Hub, Donate and the home logo remain fixed. Website settings (logo, social links and contacts) retain their existing immediate-save workflow. Demo mode deliberately uses its own homepage.
- Use the image library only for public assets. PDF and UTF-8 text documents go to .private/cms-documents outside the web root. Verify rights, run a malware scan and review content before approving release. Copy its /api/resources/ address into a Download block. Withdrawal revokes future anonymous requests, not previously downloaded copies. Never upload applicant materials here.

## Operations and limits

Use persistent storage, include .private/cms-documents and public/uploads/cms in backups, and configure an external malware scanner before accepting untrusted uploads. File validation is not malware scanning. Set retention rules for revision rows and audit events. Appearance choices are curated presets. Admin text is English. Automatic project synchronization, arbitrary new top-level menus and in-place replacement of referenced files are outside this implementation.

Use npm run build and npm start with the configured local PostgreSQL instance. For isolated checks use the disposable PostgreSQL cluster required by tests/isolated-recruitment.mjs and set CONSOLE_TESTS=1. Never point that script at operational data.
