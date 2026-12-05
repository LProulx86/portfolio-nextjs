# Design brief

The visual rules of the site. The reasoning is in [decision 0005](decisions/0005-visual-direction.md).

The mockup in [design portfolio.html](design%20portfolio.html) is the main reference. It shows the home page and a case study, at 1280px and 390px wide. It sets the layout and the hierarchy, not exact pixels, and its text is placeholder. This brief turns it into rules that the code can follow. When the code and the mockup disagree, the code follows this brief, and this brief is corrected when something does not work in practice.

## Direction

Sober and clear. Typography and spacing do the work: a large serif for headings, a quiet sans for reading, and a mono for labels and metadata. One accent colour, thin rules, and a lot of white space. Motion is present but sober. It supports what is happening on the page and never competes with the content.

## Typefaces

| Role | Typeface | Weights | Used for |
| --- | --- | --- | --- |
| Display | Instrument Serif | 400, 400 italic | Page titles, section titles, case study titles, previous and next links |
| Text | IBM Plex Sans | 400, 500 | Body text, navigation, the name in the header |
| Label | IBM Plex Mono | 400, 500 | Labels, numbers, metadata, captions, links in the hero, the footer |

- All three are on Google Fonts under the SIL Open Font License, and cover French accents.
- They are loaded through `next/font`, self-hosted, with `font-display: swap`. Only the Latin subset is preloaded: it covers French, and the browser loads another subset only if a character needs it.
- The italic of Instrument Serif in the accent colour marks the second half of the home page heading. It is used there only.

## Colour roles

Colours are defined once, as CSS variables named by role, and mapped into Tailwind. Components use the roles, never raw values, so the dark theme (issue #42) only has to redefine the variables.

| Role | Value | Used for |
| --- | --- | --- |
| `--color-bg` | `#ffffff` | Page background |
| `--color-text` | `#0f1115` | Headings, the name, navigation |
| `--color-text-body` | `#2c313a` | Body text and summaries |
| `--color-text-muted` | `#596170` | Metadata, captions, inactive items |
| `--color-border` | `rgb(15 17 21 / 0.12)` | Thin rules between rows and blocks |
| `--color-border-strong` | `rgb(15 17 21 / 0.16)` | Outlines of pills |
| `--color-accent` | `oklch(0.53 0.22 262)` | Links, active states, numbers, labels, the thick rules |
| `--color-on-accent` | `#ffffff` | Text on an accent background, such as the active pill |
| `--color-accent-tint` | `oklch(0.965 0.025 262)` | Notes (anonymized, untranslated text) and figure placeholders |
| `--color-footer-bg` | `oklch(0.95 0.035 262)` | Footer background |
| `--color-footer-text` | `oklch(0.3 0.14 262)` | Footer text |
| `--color-footer-muted` | `oklch(0.42 0.1 262)` | Secondary footer text, the licence notice |
| `--color-footer-link` | `oklch(0.5 0.22 262)` | Footer links |

**Contrast, measured** against WCAG 2.2 AA (4.5:1 for text):

| Pair | Ratio |
| --- | --- |
| Text on background | 18.9:1 |
| Body text on background | 13.1:1 |
| Muted text on background | 6.2:1 |
| Muted text on accent tint | 5.6:1 |
| Accent on background | 5.6:1 |
| Accent on accent tint | 5.0:1 |
| White on accent | 5.6:1 |
| Footer text, muted text and links on footer background | 12.1:1, 7.4:1, 5.4:1 |

Every pair passes. The thin borders (1.1:1) are decorative and only separate content. Anything that must be seen to be used, such as a form field in v0.2, gets a border of at least 3:1.

## Type scale

Sizes are fluid between a phone at 390px and a desktop at 1280px, with `clamp()`, so there is no jump at a breakpoint. Below 390px they stay at the minimum, above 1280px at the maximum.

| Token | Phone | Desktop | CSS | Line height | Used for |
| --- | --- | --- | --- | --- | --- |
| `display` | 52px | 96px | `clamp(3.25rem, 2.045rem + 4.944vw, 6rem)` | 0.98 to 1 | Home page heading |
| `title` | 44px | 80px | `clamp(2.75rem, 1.764rem + 4.045vw, 5rem)` | 1 to 1.02 | Case study title, page titles |
| `heading` | 32px | 40px | `clamp(2rem, 1.781rem + 0.899vw, 2.5rem)` | 1.1 | Section titles |
| `card` | 30px | 40px | `clamp(1.875rem, 1.601rem + 1.124vw, 2.5rem)` | 1.1 | Case study titles in lists |
| `link-title` | 24px | 28px | `clamp(1.5rem, 1.39rem + 0.449vw, 1.75rem)` | 1.2 | Previous and next links |
| `lead` | 17px | 20px | `clamp(1.0625rem, 0.98rem + 0.337vw, 1.25rem)` | 1.5 | Case study introduction |
| `body` | 17px | 18px | `clamp(1.0625rem, 1.035rem + 0.112vw, 1.125rem)` | 1.65 to 1.7 | Long text |
| `base` | 16px | 16px | `1rem` | 1.6 | Short text, hero paragraph |
| `small` | 15px | 15px | `0.9375rem` | 1.5 | Summaries, navigation, metadata values |
| `label` | 13px | 13px | `0.8125rem`, mono | 1.5 | Numbers, links in the hero, captions, footer |
| `label-sm` | 12px | 12px | `0.75rem`, mono | 1.5 | Language switcher, pills |
| `eyebrow` | 11px | 11px | `0.6875rem`, mono, uppercase, letter spacing 0.08em | 1.4 | Metadata labels ("Period", "Team") |

- Large serif headings get a small negative letter spacing (about -0.01em) and `text-wrap: balance`.
- Paragraphs get `text-wrap: pretty`.
- Long text is at most 680px wide, about 70 characters per line.
- French text is about 15 to 20 percent longer than English. Every heading is checked in French, and none may overflow at 320px.

## Spacing

A 4px base. Spacing tokens are multiples of it: 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 96, 120.

| Use | Phone | Desktop |
| --- | --- | --- |
| Page gutter | 20px | 72px, fluid in between: `clamp(1.25rem, -0.174rem + 5.843vw, 4.5rem)` |
| Header padding, top and bottom | 16px | 28px |
| Hero padding, top and bottom | 32px and 48px | 64px and 96px. Less on top than the mockup, which left too much space under the header. |
| Case study header padding | 40px and 36px | 72px and 56px |
| Row padding in the case study list | 28px | 36px |
| Space between sections of a case study | 32px | 40px |
| Space above the footer | 48px | 72px |

The page has no maximum width at 1280px, as in the mockup. Above 1440px, the content is centred in a 1440px container so lines and rows do not stretch.

## Breakpoints and layouts

Mobile first: the base styles are the phone layout, and wider layouts are added with `min-width` queries. The breakpoints are Tailwind's defaults.

| Width | Name | What changes |
| --- | --- | --- |
| Below 768px | Phone | The mockup's mobile layout. One column. The navigation is in a menu. |
| 768px | `md`, tablet | Still one column, with wider gutters (from the fluid gutter). The case study metadata stays in two columns. The case study list rows put the metadata on the same line as the number. |
| 1024px | `lg`, desktop | The mockup's desktop layout. The navigation is shown in full. The hero, the list and the case study switch to their grids. |
| 1280px | `xl` | The mockup's reference width. Nothing new, only the fluid sizes reaching their maximum. |

There is no tablet mockup. The base layout was checked in the browser at 768px in issue #18. Each page issue checks its own.

**Layout by page**

| Part | Phone | Desktop (1024px and up) |
| --- | --- | --- |
| Header | Name on the left. Language switcher and a 44px menu button on the right. | Name on the left. Navigation, then the language switcher after a thin vertical rule. |
| Home hero | Heading, paragraph and links stacked. | Two columns: the heading, and a 300px column with the paragraph and the links, aligned to the bottom. |
| Section heading | Mono uppercase label on the left, count on the right, a 2px accent rule below. | Same. |
| Case study list | Each row stacked: number and arrow, title, summary, metadata on one line. The whole row is the link. | A grid of four columns: number (64px), title and summary, metadata (340px), arrow (24px). |
| Case study header | Back link with the position ("Case study 01 / 03"), title, introduction. | Position, title, introduction, wider. |
| Case study metadata | Two by two grid. | Four columns, separated by thin vertical rules. |
| Case study contents | A row of pills that scrolls sideways, under the metadata. | A 200px column on the left, sticky, with the current section marked by an arrow and the accent. |
| Case study text | Full width. | At most 680px wide, next to the contents column. |
| Figures | Full width, the image at its own ratio. | Same, within the text column. |
| Previous and next | Stacked. | Two columns, the next one aligned right. |
| About page | Title, lead and text stacked, then the skills under a section heading. Each group is a mono label over its skills as pills: one group per row, two per row from 768px. | Text at most 680px wide. Skill groups in three columns. |
| Footer | Stacked. | Two parts on one line. |

Pages without a mockup (the case study index, about and skills, the 404 page, the open mobile menu, and later the contact form and the admin) reuse these parts and are designed in their own issues.

## Components

These are the parts the mockup shows. Each one becomes a component in issue #18 or in the page issue that first needs it.

- **Header:** the name, the navigation, the language switcher, the menu button.
- **Menu:** a native popover, which opens without JavaScript and closes with Escape, a touch outside, its close button or one of its links.
- **Language switcher:** "EN / FR" in mono. The current language is in the accent and underlined. Each link carries its own `lang` and `hreflang`, and the name of the language for screen readers.
- **Section heading:** a mono label and a count, over a 2px accent rule.
- **Case study row:** in the home page list and in the index.
- **Metadata grid:** label in `eyebrow`, value in `small`.
- **Contents:** the sidebar on desktop and the pills on a phone, the same links.
- **Note:** a block on the accent tint, with a mono label ("Anonymized", or the untranslated text notice).
- **Figure:** the image in a thin `border-strong` outline with a small shadow, so a white image stands apart from the page, then a mono caption ("Fig. 1 · ...").
- **Previous and next.**
- **Footer:** the contact links, the link to the source code and the licence notice. GitHub, LinkedIn, the email, the source code and the licence links come from `src/profile.ts`.

## Interaction

- **Links** in text are underlined. Links in navigation and lists are not, and show their state with colour.
- **Hover** turns links and rows to the accent. Nothing depends on hover: every state is reachable by keyboard and touch.
- **Focus** is always visible: a 2px outline in the accent, 3px away from the element.
- **Touch targets** are at least 44 by 44 pixels, including the language switcher and the links in the hero (the mockup adds vertical padding to them on a phone).
- **The current page** in the navigation is in the accent and underlined, as in the mockup.

## Motion

Present but sober. Motion shows that something changed or where something went. It never decorates, never delays reading, and never moves the content the reader is looking at.

**Tokens**

| Token | Value | Used for |
| --- | --- | --- |
| `--duration-fast` | 150ms | Colour and underline changes, hover |
| `--duration-base` | 250ms | Menu, small movements |
| `--duration-slow` | 400ms | Content appearing on page load |
| `--duration-unroll` | 900ms | Case study rows unrolling on page load |
| `--duration-roll` | 600ms | The roll between two case studies |
| `--ease-out` | `cubic-bezier(0.2, 0.7, 0.2, 1)` | Things arriving |
| `--ease-in-out` | `cubic-bezier(0.4, 0, 0.2, 1)` | Things changing in place |

**What moves**

| Moment | Motion |
| --- | --- |
| Page load | The home title rises by 8px without fading, so it can be read from the first paint. The rest of the hero fades in and rises by 8px. The rows of the case study list unroll downward like a blind over `--duration-unroll`, one after the other, 250ms apart, six at most. |
| Hover on a case study row | The colour changes, the arrow moves 12px to the right, and the number grows by a quarter. |
| Links | The colour and the underline change over `--duration-fast`. |
| Mobile menu | It fades in and slides down 8px. Closing is faster than opening. |
| Contents | The current section indicator moves to the new section as the reader scrolls. |
| Between pages | A short crossfade, with the View Transitions API, only where the browser supports it. |

**Rules**

- Only `opacity`, `transform` and `clip-path` are animated, so nothing causes layout or jank.
- Nothing loops, nothing is triggered by the scroll position except the contents indicator, and there is no parallax.
- Content is visible without JavaScript and without the animation. Motion is added on top.
- With `prefers-reduced-motion: reduce`, nothing moves: content appears at once, and only colour changes remain.
- CSS first. A motion library is added only if CSS cannot do the job, and then with a decision record (issue #43).

## Dark theme

Not part of v0.1. Issue #42 defines a dark value for each colour role above, checks the contrast of every pair again, and changes nothing else.
