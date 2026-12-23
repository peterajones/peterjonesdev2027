# TODO

_Single source of truth for unfinished work in this project. Tick an item when it is done; the review harness records it and removes the line._

## Next
- [ ] Write some blog posts: the blog has only the "Hello world" post from September 2026 (from: Peter, 2026-12-14)
- [ ] Cut peterjones.dev over from Netlify to the Coolify deployment in late Dec 2026 / early Jan 2027, moving DNS to Hover: checklist in ~/Projects/deployment-notes.md (from: README.md)
- [x] Make the pagination page numbers keyboard-operable: buttons inside the `<li>`s, `aria-current="page"`, a labelled `<nav>` (docs/accessibility-audit-2026-12.md #1) (from: Claude, accessibility audit 2026-12-22)
- [ ] Rebuild the Latest Updates modal on a native `<dialog>`: its closed links are 8 invisible tab stops on every page, and when open it has no focus trap, Escape or close button (audit #2) (from: Claude, accessibility audit 2026-12-22)
- [ ] Make the collapsed description/code panels on the 8 project pages `inert` while closed, and add `aria-expanded` to their toggles (audit #3) (from: Claude, accessibility audit 2026-12-22)

## Later
- [ ] Darken the light-theme focus ring: `#ffa804` on white is 1.93:1, needs 3:1; add a `--color-focus` token (audit #4) (from: Claude, accessibility audit 2026-12-22)
- [ ] Restore focus rings on the checkbox-styling checkboxes and the password generator's two buttons, which set `outline: none` (audit #5) (from: Claude, accessibility audit 2026-12-22)
- [ ] Weather app search: a `<form>` so Enter works, a real label, keyboard-selectable suggestions (audit #6) (from: Claude, accessibility audit 2026-12-22)
- [ ] Fix text contrast: currency converter add button 2.69:1, weather heading and tagline in dark mode 2.52:1 (audit #7) (from: Claude, accessibility audit 2026-12-22)
- [ ] Make open code blocks focusable so they can be scrolled by keyboard (audit #8) (from: Claude, accessibility audit 2026-12-22)
- [ ] Add a `<main>` landmark and a skip link in BaseLayout; add `<h1>`s to news feed pages and contact; fix heading-level skips on 5 project pages (audit #9, #10) (from: Claude, accessibility audit 2026-12-22)
- [ ] Announce the contact form's success and error messages (`role="status"`/`role="alert"`), and expose the theme toggle's state (audit #11, #12) (from: Claude, accessibility audit 2026-12-22)
- [x] Run a keyboard/accessibility audit in late Nov / early Dec 2026, starting with the pagination page-number `<li>`s (from: Claude memory accessibility-audit-planned.md)

## Undecided
