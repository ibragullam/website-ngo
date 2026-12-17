# URL and publishing guide

Use lowercase hyphenated slugs. The CMS and job forms generate a slug when creating a record. Keep its saved value for title edits. Database uniqueness is scoped by organization and locale for CMS records and by organization for vacancies. Reserved suffixes include ongoing, completed, locations and apply.

## Publish through the existing CMS

| CMS page slug example | Localized URL after publication |
| --- | --- |
| project-ongoing-example | /en/projects/ongoing-example |
| project-completed-example | /en/projects/completed-example |
| story-example | /en/impact/success-stories/example |
| event-example | /en/media/events/example |
| consultancy-example | /en/work-with-us/consultancies/example |
| tender-example | /en/work-with-us/tenders/example |
| publication-example | /en/media/publications/example |
| report-example | /en/impact/annual-reports/example |

Examples are conventions, not seeded records. Project status lists use the ongoing- and completed- prefixes after project-. Other project slugs appear in All Projects. Use section-locations, section-ongoing and section-completed for project landing copy. Use the final segment such as safeguarding, statistics or annual-reports for other editable subsection introductions. The About, Programs, Careers, Contact and News screens retain dedicated handlers. News uses CMS posts and jobs use recruitment.

The original CMS schema has no language relationship. A language change on an individual article or CMS detail returns to its collection or localized home. Shared translated sections and careers retain the path. A separate translation key would require a future approved data change.

## Rollback

The private archive `.private/before-routing.tar` contains 336 pre-migration files. Extract to a separate working directory and compare before restoring. Keep later user edits and local configuration. Restore routing, links, proxy, Next configuration, tests and documentation together. Regenerate Next types and rebuild. Review URLs published since the snapshot and any cached 308 responses before switching traffic. No schema rollback is needed. Preserve URL history entries for future restoration.

## Editorial preview

All existing public URLs are retained. Menu titles now link to consolidated directories. Related links preserve the detailed sections. Private sample images use /demo-assets/[name] with an explicit filename allowlist, request-time local guard and no indexing. This route is unavailable when preview is disabled.
