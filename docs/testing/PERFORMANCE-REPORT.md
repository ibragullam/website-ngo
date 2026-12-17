# Local performance measurements

Chromium, 1440×900, local Next.js webpack production build. No network throttling or representative mobile CPU calibration was applied.

| English homepage | LCP | Sum of observed shifts without recent input |
| --- | ---: | ---: |
| [Demo, light, motion enabled](editorial/interaction.json) | 744 ms | 0.0757 |
| [Demo, light, reduced motion](../design/screenshots/editorial-after/results.json) | 588 ms | 0.00004 |
| Demo, dark, reduced motion | 632 ms | 0.00004 |
| [Ordinary, light, reduced motion](../design/screenshots/editorial-live-after/results.json) | 1,068 ms | 0.0845 |
| Ordinary, dark, reduced motion | 684 ms | 0.0538 |

A separate Event Timing observer captured menu opening, keyboard dismissal and slide changes. The longest observed duration was 48 ms with a 16 ms recording threshold. The shift sum uses a simple accumulator. The observations are single local samples with different cache states. They are not field INP, official windowed CLS, a speedup estimate or Lighthouse scores.

The site uses local variable fonts, Next Image for regular assets, pre-sized WebP samples, lazy loading below the fold, a manual demo slideshow, CSS transitions and an intersection observer for counters. Verify real-device network timing and collect 75th percentile field data on an authorized deployment before claiming Core Web Vitals compliance.
