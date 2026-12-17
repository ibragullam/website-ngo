# Public metadata

[SEO helpers](../../src/lib/seo.tsx) build canonical, Open Graph and Twitter metadata from the page’s language, source copy or published CMS record. Set SITE_URL to the approved public HTTPS origin before building and keep it consistent at runtime. The fallback is AUTH_URL, then local development. Rebuild after an origin change, including when promoting a local build. Leave the domain out of user input.

English, Kiswahili and French share the same hierarchical paths. Language alternates and x-default apply to translated interfaces. Individual CMS records lack a verified translation key and omit alternate links. Job descriptions remain in the language supplied by staff. Filtered lists point to the unfiltered URL. Application pages, authentication and private interfaces use noindex. The public sitemap excludes contact-only resource guides.

[Proxy](../../src/proxy.ts) checks record existence before Next.js streams the page. It returns a localized 404 on missing or unpublished records and resolves saved former URLs before rendering. Fixed navigation pages skip the extra lookup. Monitor the additional query time on content records. Keep the publication conditions aligned with the page queries.

Check Search Console, preview images and canonical hosts after configuring production. Validate translations editorially and add a verified relationship between translated records before enabling article alternates.
