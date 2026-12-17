# Accessibility review

The automated checks use axe-core rules tagged WCAG 2.0 and 2.1 A and AA in Chromium at 1440×900, with both colour schemes. The responsive tests emulate reduced motion. The checks cover the initial rendered states. A clean automated result cannot certify WCAG conformance.

## Changes from testing

- Kept the language label available to screen readers while hiding it visually.
- Added accessible names to post status, media folder and content editing controls.
- Corrected light and dark contrast for the homepage list, news, status badges, recruitment breadcrumbs, file metadata, cover letters and activity timeline.
- Used native dialogs, labelled selectors, keyboard focus rings, table sort state and text with status colours.

## Manual checks before release

1. Use keyboard navigation from the first link through language, theme, mobile navigation, application fields and sign-out. Check focus return and Escape in each dialog.
2. In NVDA and VoiceOver, confirm headings, field errors, table sort direction and loading feedback. Check the reading order after a failed submit.
3. Test 200% and 400% zoom, Windows forced colours, touch targets and increased text spacing. Verify no sticky control covers focus.
4. Review photo descriptions, translated link purpose and captions with the content owner. Test real uploads and long translated data in staging.
