# Interface audit

The application combines localized public pages, careers, candidate accounts, a content management workspace and recruitment. These areas already had separate permissions, forms and data sources. The redesign keeps that separation while sharing navigation and feedback patterns.

| Area | Finding | Response |
| --- | --- | --- |
| Homepage | Hero imagery and copy competed for space | Separate the photograph and copy. Place impact figures in a scan-friendly row. |
| Access | Staff and candidate destinations need distinct entry points | Give Staff Portal its own home navigation item. Keep applications under Careers. |
| CMS and recruitment | Independent shells duplicated navigation and styling | Use one responsive workspace with role-specific menus. |
| Tables | Dense records need more space than phone screens allow | Keep column headers visible in a local scroll region. Offer sorting within the page. |
| Forms | Hard-coded muted colours were difficult to read in dark mode | Use semantic colours and explicit names for editors and filters. |
| Feedback | Native prompts and abrupt loading transitions varied by route | Share confirmation dialogs, loading and retry views. |

## Visual comparisons

| Screen | Original | Redesign |
| --- | --- | --- |
| en at 390px | [Before](screenshots/before/en-390-light.jpg) | [After](screenshots/after/en-390-light.jpg) |
| en at 1440px | [Before](screenshots/before/en-1440-light.jpg) | [After](screenshots/after/en-1440-light.jpg) |
| en-careers at 390px | [Before](screenshots/before/en-careers-390-light.jpg) | [After](screenshots/after/en-careers-390-light.jpg) |
| en-careers at 1440px | [Before](screenshots/before/en-careers-1440-light.jpg) | [After](screenshots/after/en-careers-1440-light.jpg) |
| auth-login at 390px | [Before](screenshots/before/auth-login-390-light.jpg) | [After](screenshots/after/auth-login-390-light.jpg) |
| auth-login at 1440px | [Before](screenshots/before/auth-login-1440-light.jpg) | [After](screenshots/after/auth-login-1440-light.jpg) |

Authenticated examples use isolated test accounts. See the [CMS overview](screenshots/portals/admin-1440-dark.jpg), [recruitment overview](screenshots/portals/admin-recruitment-1440-light.jpg) and [candidate dashboard](screenshots/portals/dashboard-390-light.jpg).

## Recommended follow-up

Observe a candidate completing an application on a low-bandwidth phone and an editor publishing a translated article. Review translated labels with native speakers. If staff need sorting across a full export, implement validated server-side ordering together with pagination.
