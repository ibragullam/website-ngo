# Redesign changelog

1. Reviewed the App Router structure, existing roles, styles, forms, local Next.js guidance and test baseline. Archived the working sources and captured six original screenshots.
2. Installed the approved fonts and Playwright tooling. Defined semantic light and dark colours, spacing, radius, motion and typography.
3. Revised public navigation, homepage imagery and impact figures, content sections, careers and access layouts. Kept staff and candidate routes separate.
4. Shared staff navigation and dashboard patterns across CMS and recruitment. Added table controls, confirmation dialogs, password visibility and route feedback.
5. Ran production, integration and browser checks. Corrected homepage contrast, hidden text, CMS labelling and recruitment detail colours.

## Local rollback

The pre-redesign source archive is at `.private/before-redesign.zip`. It contains 202 verified files and excludes secrets. Extract it to a separate comparison directory. Compare the manifest with current files and preserve later user edits. Restore matching source files and the previous package manifest and lockfile together in a separate working copy. Reinstall with npm ci, validate the build and switch the local server only after review. The redesign requires no database rollback. Keep the archive private.
