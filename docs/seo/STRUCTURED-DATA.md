# Structured data

JSON-LD is emitted with less-than signs escaped to prevent a content field from ending its script element. Only public page facts are selected.

| Type | Source and conditions |
| --- | --- |
| NGO and WebSite | Existing organization identity on the homepages. NGO is the specific Organization subtype. |
| WebPage, AboutPage, ContactPage | Current canonical URL, localized page name and language |
| BreadcrumbList | Visible hierarchy with absolute links and sequential positions |
| NewsArticle | Published CMS post headline, language and publication timestamp |
| JobPosting | Published vacancy with publication date and location, excluding fully remote roles without verified remote eligibility data. Description uses the authored role, responsibilities and requirements. Deadlines use the stored calendar date. |

Missing or expired vacancies return 404. Closing dates are inclusive through the UTC date used by the recruitment system. No salary conversion, invented postal address or guessed country is included. A free-text location may be insufficient for job search enhancements. Confirm structured country and locality fields before promising rich results.

Generic CMS Markdown does not establish verified event dates, venues, video upload times, licensing or image ownership. Defer Event, VideoObject and standalone ImageObject until those fields are supplied. Article and Organization types are represented by their more specific subtypes. Test public production examples in external validators after deployment.
