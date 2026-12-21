# Partnerships

Open [Partnerships](/admin/content/partners) under Content management. Choose EN, SW or FR before editing. Each language has its own drafts, order, publication state and homepage settings. The six original logos in `public/images/partners/` are the defaults. Their categories are suggested groupings. Confirm descriptions, dates, website and relationship status with the organization before entering them.

## Add a partner

1. Upload the approved PNG, JPEG or WebP in Media library. Open Add partner after uploading.
2. Enter a unique name, permanent lowercase slug with hyphens, descriptive alt text, category and display order. Choose the logo. Lower order values appear first.
3. Fill in verified optional details and check the card preview. Use Featured for the default homepage selection.
4. Save draft to keep an existing live version visible. Publish to update the directory. Unpublish or Archive takes the listing offline while retaining it for editing. Publish again to restore it.
5. Check the [English directory](/en/what-we-do/partnerships) and repeat for the other languages as needed.

Management requires cms:manage. Homepage settings require cms:settings. Use [Homepage settings](/admin/content/partners/settings) or the Partnerships panel in Website studio. Publish this panel separately from other studio changes. Preview desktop, tablet or mobile. An explicit selection overrides Featured. Clear all selections to return to Featured.

The default carousel moves left at 42 px/s with 26 px gaps. Change speed, direction, gap, layout, tone, text or destination in settings. Hover or keyboard focus pauses motion. Touch pauses until Resume. Reduced motion and disabled animation use a static layout. The default placement is before contact. On a custom homepage the first visible Partners block anchors the showcase before its authored content. Without a match the section appears at the end. Demo home appends the showcase after preview content.

## Implementation and checks

- Partner schemas, records, views, actions and editors live in `src/features/partners/`. Localized overrides use organization-scoped CmsSetting keys under `partner:<language>:`. No migration or seed command is needed.
- Public integration touches `src/app/[lang]/page.tsx`, `[...path]/page.tsx`, `contact/page.tsx`, `src/features/contact/form.tsx`, `src/components/site/{editorial,site-layout}.tsx`, `src/lib/public-content.ts`, `src/app/{document-shell.tsx,partners.css}` and `src/proxy.ts`.
- Staff integration uses `src/app/admin/(cms)/content/partners/`, `cms/studio/page.tsx`, `src/components/layout/workspace.tsx` and media references in `src/features/cms/account-actions.ts`.
- Run `node tests/partners.mjs` against a local default site on port 3000. Screenshots are in `docs/testing/partners/`. Set PARTNER_TESTS=1 for the isolated recruitment QA harness to include `tests/partners-admin.mjs`. Use the disposable QA database only.
