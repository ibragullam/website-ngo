# Motion

[Editorial CSS](../../src/app/editorial.css) uses the existing 170ms interaction timing, a 240ms lift and a 560ms reveal. The demo hero uses a 700ms text entrance and 950ms photo entrance. Its manual controls change slides. The regular carousel starts paused. Hover effects use transforms. Dropdowns and dialogs open in 200–240ms. The mobile drawer enters in 280ms.

CSS scroll timelines enhance supported browsers. Base content remains visible without them. Counters use one intersection observer and requestAnimationFrame for 1.25 seconds, with final values present in the server markup. Screen readers receive static totals. Reduced motion skips the counter and disables CSS animations. No animation dependency was added.
