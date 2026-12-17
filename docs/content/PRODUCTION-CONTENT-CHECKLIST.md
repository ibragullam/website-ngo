# Replacing demonstration content

1. Disable NGO_DEMO and verify the normal site on a separate local restart. Confirm the demo marker disappears, sample assets return 404 and the sitemap contains only published records.
2. Have the organization approve each programme, figure, year, location, officeholder and partnership. Verify rights, captions and consent for every photograph. Retire synthetic imagery. Retain signed evidence outside the repository.
3. Use CMS Posts for news. Use CMS Pages with the [published slug conventions](../architecture/URL-ARCHITECTURE.md) for projects, events, stories, notices and reports. Reuse the existing Markdown and image controls. Verify language, status, dates, internal links and metadata before publication. Keep draft content unpublished.
4. Update approved institutional and homepage translations in src/lib/i18n.ts, including the existing impact figures and team profiles. Replace imagery through approved public assets or CMS media. The sample dataset is never automatically promoted. A new production data source is required for any interactive region, video or year fields absent from the CMS.
5. Confirm the CMS phone, email and social accounts. Publish legal pages with privacy-policy and terms-of-use slugs where approved. The optional officeLocation setting requires an approved source. Confirm confidential safeguarding channels independently.
6. Publish employment openings through recruitment only. Verify the existing test-prefixed vacancy. Obtain separate authorization for donations, new external services or database changes.
7. Configure the approved HTTPS SITE_URL and AUTH_URL and rebuild. Verify contact, consent, accessibility with assistive technology, production performance and search previews. Do not rely on noindex to protect records.

For rollback, extract .private/before-editorial.tar to a separate comparison directory. Compare the 400 pre-change entries with the [change inventory](../testing/EDITORIAL-FILES.md). Restore the affected files together in an isolated copy, retain later user edits and rebuild before switching traffic. No schema restore is required.
