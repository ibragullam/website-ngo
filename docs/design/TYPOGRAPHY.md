# Typography

The document shell loads local variable font files from the installed Fontsource packages through Next.js. No runtime font service is required.

| CSS property | Family | Usage |
| --- | --- | --- |
| --display | Plus Jakarta Sans | Page titles, section headings and impact figures |
| --body-font | Inter | Navigation, forms, articles, tables |
| --code | JetBrains Mono | Technical identifiers and aligned counters |

Use the heading level that matches the document structure. Match the existing fluid headline sizes. Keep reading copy around 16px with generous line height, dense labels around 14px and badges at least 12px. At phone widths form inputs use 16px to reduce focus zoom. Recheck multilingual wrapping and fallback fonts after replacing WOFF2 files.

## Editorial hierarchy

Use Plus Jakarta Sans for display text and Inter for long reading and controls. The hero scales to 76px, page titles to 56px, section headings to 42px and display figures to 60px. The slide position uses JetBrains Mono. No additional font files or third-party font requests were needed.
