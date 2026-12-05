# Accessibility

The site aims for WCAG 2.2 AA in both languages.

## Automated check

`pnpm a11y:check` runs axe on every page of the sitemap, plus a missing page in each language, at a phone width and a desktop width. It needs a running server and an installed Chrome or Edge (`CHROME_PATH` points to another one). It fails on any serious or critical violation, and when a page does not load.

Build and start the site in one terminal. The production server needs `SITE_URL` ([seo.md](seo.md)).

```sh
pnpm build
SITE_URL=http://localhost:3419 pnpm start -p 3419
```

Then run the check in a second terminal:

```sh
PORT=3419 pnpm a11y:check
```

## Manual checks

axe cannot judge everything. These checks cover the rest, before a release or after a change to the layout.

- **Keyboard:** Tab through every page. Focus is always visible, its order follows the page, and nothing traps it. The menu opens with Enter, closes with Escape and gives focus back to its button.
- **Reflow:** at 320 CSS pixels wide, and with the text enlarged to 200%, nothing scrolls sideways and nothing is cut.
- **Touch targets:** on a phone, every link and button is at least 44 by 44 pixels.

## Screen reader checks

Run them on the home page, the menu, and one case study in each language.

| Where | Screen reader |
| --- | --- |
| Windows, Firefox or Chrome | NVDA |
| iPhone, Safari | VoiceOver |
| Android, Chrome | TalkBack |

On each page, check that:

1. The title of the page is read first, in the language of the page.
2. "Skip to content" is the first link and jumps to the main content.
3. The list of headings (NVDA: Insert+F7; VoiceOver: rotor, Headings) shows one level 1 heading, then the sections in order.
4. The landmarks list shows the banner, the main navigation, the language navigation, the main content and the footer.
5. The language links read as "en English" and "fr Français", each in its own language, and the current one is announced as current.
6. Links that open a new tab say so, and the CV link reads its date.
7. On a phone, the menu button opens the menu, every link in it can be reached by swiping, and the close button closes it.
8. In a case study, the contents links move to their section, and the figures read their description.
9. On a French page, any text still in English is read with an English voice.
