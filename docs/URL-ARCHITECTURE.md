# Public URL architecture

Use the language prefix followed by a section and a descriptive, lowercase slug. The site supports /en, /sw and /fr. Keep the same path after each prefix for equivalent pages.

| Section | Canonical English example |
| --- | --- |
| Organization | /en/who-we-are/mission-vision |
| Programs and policies | /en/what-we-do/safeguarding |
| Projects | /en/projects/locations |
| Impact | /en/impact/statistics |
| Media | /en/media/news |
| Opportunities | /en/work-with-us/careers |
| Visitor directory | /en/site-map |

Use the canonical URL in navigation, published content and campaigns. Short links such as /safeguarding and /sw/newsletters redirect permanently to the full path. A short link without a language prefix defaults to English. Keep redirects when renaming a route and preserve query parameters.

The footer site map and /sitemap.xml share the publication rules in src/lib/public-routes.ts. Update src/lib/navigation.ts and the built-in route list in src/lib/public-content.ts when adding a public section. Leave staff, authentication, application forms and unpublished records out of both maps.

For the XAMPP preview, run `npm.cmd run build:xampp` before launching Start-NGO.cmd. The build and launcher use http://localhost:8080. For deployment, set SITE_URL to the public origin before running `npm run build` and keep it the same at runtime.
