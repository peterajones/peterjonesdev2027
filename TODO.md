# TODO

_Single source of truth for unfinished work in this project. Tick an item when it is done; the review harness records it and removes the line._

## Next
- [ ] Write some blog posts: the blog has only the "Hello world" post from September 2026 (from: Peter, 2026-12-14)
- [ ] Cut peterjones.dev over from Netlify to the Coolify deployment in late Dec 2026 / early Jan 2027, moving DNS to Hover: checklist in ~/Projects/deployment-notes.md (from: README.md)

## Later
- [x] Darken the light-theme focus ring: `#ffa804` on white is 1.93:1, needs 3:1; add a `--color-focus` token (audit #4) (from: Claude, accessibility audit 2026-12-22)
- [ ] Dark-theme focus ring is under 3:1 on lighter dark surfaces: 2.79:1 on `#464646` (pagination cards, rollup counter), 2.60:1 on the currency converter's blue; the contact Send button shows a colour change instead of a ring (1.58:1). Adjust `--color-focus`'s dark value or override per surface (audit #4 correction) (from: Claude, 2026-12-22)
- [ ] Restore focus rings on the checkbox-styling checkboxes and the password generator's two buttons, which set `outline: none` (audit #5) (from: Claude, accessibility audit 2026-12-22)
- [ ] Weather app search: a `<form>` so Enter works, a real label, keyboard-selectable suggestions (audit #6) (from: Claude, accessibility audit 2026-12-22)
- [ ] Fix text contrast: currency converter add button 2.69:1, weather heading and tagline in dark mode 2.52:1 (audit #7) (from: Claude, accessibility audit 2026-12-22)
- [ ] Make open code blocks focusable so they can be scrolled by keyboard (audit #8) (from: Claude, accessibility audit 2026-12-22)
- [ ] Add a `<main>` landmark and a skip link in BaseLayout; add `<h1>`s to news feed pages and contact; fix heading-level skips on 5 project pages (audit #9, #10) (from: Claude, accessibility audit 2026-12-22)
- [ ] Announce the contact form's success and error messages (`role="status"`/`role="alert"`), and expose the theme toggle's state (audit #11, #12) (from: Claude, accessibility audit 2026-12-22)

## Undecided
