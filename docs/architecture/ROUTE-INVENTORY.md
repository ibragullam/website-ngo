# Public route migration

The previous App Router had three locale roots, five shortcuts, a single-segment CMS page handler, news, recruitment and account areas. No proxy or generated sitemap was present. L below means en, sw or fr. The working source snapshot predates the move.

| Previous | Current | Owner | Access | Migration and regression risk |
| --- | --- | --- | --- | --- |
| / and /L | /L | HomePage | Public | Retained default English redirect and locale switch |
| /L/about | /L/who-we-are/about-us | About page | Public | 308, translated links updated |
| /L/programs | /L/what-we-do/programs | Programs page | Public | 308, calls to action updated |
| /L/news and /L/news/[slug] | /L/media/news and article | PublicNewsFeed, CmsPost | Public | 308, verify published locale and images |
| /L/careers and /L/careers/[slug] | /L/work-with-us/careers and detail | RecruitmentJob | Public | 308, retain filter queries, mail links and closing dates |
| /L/careers/[slug]/apply | /L/work-with-us/careers/[slug]/apply | PublicJobApplication | Candidate submission | 308, noindex, preserve sign-in callbacks |
| /L/contact | same | ContactPage | Public | Retained |
| /L/[slug] | same or mapped collection | CmsPage, Section | Public | Published content only, single-segment aliases redirect to mapped URLs |
| Five shortcuts | English pages | next.config.ts | Public | Replaced indirect targets with direct 308s |
| New category and detail routes | [Directory](NAVIGATION-STRUCTURE.md) | Section, public-content | Public | Implemented, editorial gaps listed separately |
| New /staff-hub | /admin/login, /admin/recruitment or /admin/unauthorized | Route handler, auth, recruitment principal | Gateway | Fixed 307 destinations, no URL input |
| /admin/login, /admin/unauthorized | same | Existing staff access | Public, noindex | Retained |
| /admin, /admin/cms/* | same | CMS role checks | Protected | No public alias, updated preview links |
| /admin/jobs, /admin/applications/*, /admin/recruitment/* | same | Recruitment workspace, resume handler | Protected | No changes to access paths |
| /auth/login, /auth/register, /dashboard | same | Candidate access and dashboard | Public login, private dashboard | Old and new career callbacks accepted |
| /api/auth/*, /api/health, /api/jobs/*, /api/applications/*, /api/candidate/*, /api/admin/*, /api/hr/action | same | Existing route handlers | Per method, session or token | No redirects, preserve origin checks and roles |
| New /robots.txt and /sitemap.xml | same | Metadata routes | Public | Validate SITE_URL and publishing filters |

The internal project model has no verified public publication contract. Only CMS pages explicitly published for project display feed the public directory. See [content gaps](../CONTENT-GAP-REGISTER.md).
