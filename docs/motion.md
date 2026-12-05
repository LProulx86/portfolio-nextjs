# Motion

What moves on the site, and why. The rules and the tokens are in the [design brief](design-brief.md#motion). Everything is in CSS, with no motion library: React's `<ViewTransition>` handles the change of page.

| Moment | What moves | Why | Where |
| --- | --- | --- | --- |
| Page load | The home title rises by 8px. The rest of the hero fades in and rises by 8px. The case study rows unroll downward like a blind over 900ms, one after the other, 250ms apart, six at most. | It draws the eye to the case studies. | `.rise`, `.arrive`, `.unroll-list` in `globals.css` |
| Hover on a case study row | The arrow moves 12px to the right, and the number grows by a quarter. | It shows the row leads somewhere. | `CaseStudyRow` |
| Mobile menu | It fades in and slides down 8px, and closes faster than it opens. | It shows where the menu came from. | `.menu` in `globals.css` |
| Contents of a case study | On a desktop, a bar slides to the link of the section being read. | It shows where the reader is in the page. | `CaseStudyContents` |
| Between pages | The content of the page crossfades, and the header stays still. | It joins two pages without a hard cut. | `PageTransition` |
| Previous or next case study | Like a roll of paper: on Next, the page leaves to the right while the next one comes in from the left, and the other way on Previous, over `--duration-roll` (600ms). The Previous and Next labels stay still, and their titles travel across the screen with the page, above it. The new case study opens at the same distance from the bottom. | It shows the reader moves along the list, like one long page. | `PageTransition`, `CaseStudyNeighbours`, `NeighbourLink` |
| Links | The colour changes. | It shows what can be clicked. | `color-change` |

- The home title is visible from the first paint: it only rises, it does not fade. It is the largest element of the page, so a fade would delay both reading and the largest paint.
- Only `opacity`, `translate` and the `clip-path` of the rows are animated: none of them moves the layout.
- The roll between case studies uses view transition types (`:active-view-transition-type`), set by the Previous and Next links.
- With `prefers-reduced-motion: reduce`, nothing moves: the page appears at once, the arrow and the bar jump to their place, and the page changes without a crossfade or a slide. Colour changes remain.
- Without view transition support, the page changes at once, as before. The back button of the browser crossfades: it carries no direction.
- Lighthouse after the motion (median of three runs, mobile): 97 on the home, work and about pages, 95 on a case study. That is within a point of the scores before it ([performance](performance.md)).
