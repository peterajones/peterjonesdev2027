# TODO

_Single source of truth for unfinished work in this project. Tick an item when it is done; the review harness records it and removes the line._

## Next
- [ ] Write some blog posts: the blog has only the "Hello world" post from September 2026 (from: Peter, 2026-12-14)
- [ ] Cut peterjones.dev over from Netlify to the Coolify deployment in late Dec 2026 / early Jan 2027, moving DNS to Hover: checklist in ~/Projects/deployment-notes.md (from: README.md)
- [ ] Add the new tests/weather-search.spec.ts to the accessibility suite or CI run, and recapture the weather app's visual baselines, since WeatherApp.module.css changed and the search form markup was restructured. (from: review harness)
- [ ] Recapture the visual baselines for the currency converter, including the Add Currency button's new #009973 colour and hover state, and for any other page that uses the changed colour tokens in src/styles/tokens.css. (from: review harness)

## Later
- [ ] Dark-theme focus ring is under 3:1 on lighter dark surfaces: 2.79:1 on `#464646` (pagination cards, rollup counter), 2.60:1 on the currency converter's blue, 2.49:1 on the password generator's purple panel (its buttons, checkboxes and slider); the contact Send button shows a colour change instead of a ring (1.58:1). Adjust `--color-focus`'s dark value or override per surface (audit #4 correction) (from: Claude, 2026-12-22)
- [ ] Make open code blocks focusable so they can be scrolled by keyboard (audit #8) (from: Claude, accessibility audit 2026-12-22)
- [ ] Add a `<main>` landmark and a skip link in BaseLayout; add `<h1>`s to news feed pages and contact; fix heading-level skips on 5 project pages (audit #9, #10) (from: Claude, accessibility audit 2026-12-22)
- [ ] Announce the contact form's success and error messages (`role="status"`/`role="alert"`), and expose the theme toggle's state (audit #11, #12) (from: Claude, accessibility audit 2026-12-22)

## Undecided
