# Redirects

Next.js configuration applies 308 responses before the localized page handlers. Search parameters survive migration. L means en, sw or fr.

| Source | Destination |
| --- | --- |
| /L/about | /L/who-we-are/about-us |
| /L/programs | /L/what-we-do/programs |
| /L/careers and suffix | /L/work-with-us/careers and same suffix |
| /L/news and suffix | /L/media/news and same suffix |
| /kuhusu-sisi | /en/who-we-are/about-us |
| /programu | /en/what-we-do/programs |
| /ajira | /en/work-with-us/careers |
| /habari | /en/media/news |
| /mawasiliano | /en/contact |

Approved unprefixed public sections enter the English route directly. The existing root keeps its 307 English default. Staff Hub uses session-dependent 307 responses. Proposed bare legacy paths such as /about, /jobs, /news and /staff-portal had no matching source page and received no migration rule. Never add a match-all redirect across API or account paths.

A former localized slug resolves through its record ID to the latest published path. A historic link that also uses a retired section can pass through the section migration first. Review cached permanent redirects when rolling back.
