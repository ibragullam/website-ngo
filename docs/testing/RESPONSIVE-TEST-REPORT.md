# Responsive validation

Chromium viewport pairs were 320×568, 375×667, 390×844, 430×932, 768×1024, 820×1180, 1024×768, 1280×800, 1366×768, 1440×900, 1920×1080, 2560×1440 and 3840×2160.

| Suite | Checks | Result |
| --- | ---: | --- |
| [Demo directory](editorial/results.json) | 34 English routes × 13 × 2 themes = 884 | No document overflow, no browser exceptions |
| [Demo cross-section](../design/screenshots/editorial-after/results.json) | 12 routes × 13 × 2 = 312 | Passed |
| [Ordinary cross-section](../design/screenshots/editorial-live-after/results.json) | 12 routes × 13 × 2 = 312 | Passed |
| [Navigation](navigation/results.json) | Four menus × 13 × 3 languages × 2 = 312 | Open, labels, URLs, positioning and dismissal passed |

These suites overlap. Cross-section tests include three localized homepages, content, careers and account views. The directory suite visits each static English navigation destination excluding the staff gateway, which has separate role checks. Test devices were emulated through browser viewports. Physical hardware, actual browser zoom and all browser engines remain release checks.
