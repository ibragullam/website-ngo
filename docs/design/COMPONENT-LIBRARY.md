# Component library

| Module under src/components | Contract |
| --- | --- |
| layout/workspace.tsx | Supply authorized destinations, identity and actions. Shares desktop rail, breadcrumbs, account menu and mobile dialog. Enforce access on the server. |
| theme-toggle.tsx | Pass the public locale for translated appearance options. |
| ui/access-panel.tsx | Wrap sign-in or registration content with the shared identity panel. |
| ui/password-field.tsx | Preserve the original field name, autocomplete and constraints. Visibility changes stay local. |
| ui/records-table.tsx | Use semantic headers and rows. Sorting applies to displayed rows only. Keep filtering, pagination and exports on the server. |
| ui/confirm-button.tsx | Explain destructive actions and allow cancellation before submission. |
| ui/route-error.tsx | Reuse the route retry action without revealing exception details. |

Use native controls and accessible names. Keep each form’s submitted keys and server validation intact. The dashboard indicators derive from organization records. Empty data should remain visibly empty.

## Editorial additions under src/components/site

- FeatureHero renders the manual sample slideshow. HeroPhotoCarousel serves the original photographs.
- Metrics displays server-rendered values and optional counters.
- Library supports search, region, status, category, year, six-item pagination and native dialogs. Published items link to the CMS.
- FieldMap pairs a schematic and an accessible location list.
- Overview, CrossLinks, PublishedHighlights and PreviewSection assemble public collections.
- ContactDraft renders a local review. An approved email can open the visitor’s email app outside demo mode.
- SiteHeader and SiteFooter share localized navigation data.
