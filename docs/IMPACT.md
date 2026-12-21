# Impact Statistics

Open [Content Management → Impact Statistics](/admin/content/impact-statistics) with the cms:manage permission. The preview includes draft values. Expand a statistic to edit it. Each statistic publishes separately across English, Kiswahili and French.

- Enter the numerical amount without a thousands separator. Select a currency separately. The project value keeps the supplied dollar symbol. The member amount is TZS 2,000 to join. It is independent of project spending. A currency code and cost basis are required to publish the member amount.
- Edit localized titles and descriptions. The period is shared across languages. Leave it blank if the reporting period is unknown.
- Select an icon, set display order and optionally add a prefix or suffix. Lower numbers appear first.
- Enable counting to animate for 1,500–2,000 milliseconds. Visitors who request reduced motion see final figures immediately.
- Clear Show on homepage and publish to keep a figure on the Impact pages only. Save draft keeps the previous public version. Unpublish removes it from every public view.
- With cms:settings, use [Website Studio](/admin/cms/studio) → Impact Statistics to place the section after the hero, before news or before contact. Publish layout separately. In custom layouts missing the selected anchor, the section appears at the start for a missing hero or at the end for missing news or contact.

Verify the [homepage](/en), [Impact](/en/impact) and [statistics](/en/impact/statistics). Use /sw or /fr in place of /en to check translations.

The defaults are server-side in src/features/impact/data.ts. Organization-specific overrides use the existing CmsSetting store. No database migration is required. Run tests/impact.mjs against the default localhost build and set IMPACT_TESTS=1 in the isolated recruitment harness for staff tests.
