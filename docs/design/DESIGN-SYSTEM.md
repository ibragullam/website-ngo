# Design system

Start with [design.css](../../src/app/design.css). Legacy page rules live in the components layer. The shared rules define the cascade across public, access and workspace layouts.

| Decision | Tokens or values |
| --- | --- |
| Surface order | --canvas, --paper, --tint |
| Text hierarchy | --strong, --ink, --body-text, --quiet |
| Actions | --action, --action-hover, --link, --ring-color |
| Feedback | --positive with --success-bg, --negative with --danger-bg |
| Spacing in pixels | 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96 |
| Corners | 10px controls, 16px panels, 24px features |
| Layout | 80rem content measure, fluid 16–80px gutters, 264px expanded rail |
| Transitions | 170ms ease with reduced motion overrides |

Compose new screens from the shared shell, a heading, toolbar and content region. Keep the primary action near its heading. Use one local scroll region for wide records. Check both themes and the long French labels when adding a control.

## Editorial surfaces

The public theme extends design.css in src/app/editorial.css. The heading scale reaches 76px and section space scales from 42px to 88px. Collection rows use dividers, restrained 12px image corners and text actions. The utility strip uses navy and the primary photographic action pairs yellow with deep navy. Theme tokens supply foreground, canvas, surface, border and link colours. See [motion](ANIMATION-GUIDELINES.md).
