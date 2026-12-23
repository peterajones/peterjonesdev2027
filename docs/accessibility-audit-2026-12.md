# Keyboard and accessibility audit — December 2026

Audited 2026-12-22 on `main` at `b6df66b`, against the dev server on port
4321 (so Google Maps rendered). Nothing here is fixed yet; each finding has a
matching item in `TODO.md`.

## Method

- **axe-core 4.14.1** (WCAG 2.0/2.1/2.2 A and AA, plus best-practice) on 16
  routes in both themes at 1280px: home, blog index, the one blog post,
  projects index, all 8 project pages, news index, one news feed
  (`/news/toronto-today`; all 24 feeds share a template) and contact.
- **Keyboard pass:** a script pressed Tab through every one of those routes,
  recording each stop, whether it had a visible focus style, and whether the
  element could actually be seen (zero size, or an ancestor with
  `opacity: 0`, `visibility: hidden` or `display: none`).
- **Widgets driven by hand in a script:** the Latest Updates modal (open with
  Enter, Tab through, Escape), pagination, the code panels.
- **Focus rings** screenshotted in both themes after reaching each control by
  keyboard (so `:focus-visible` applied), and ring contrast computed.

Not covered: screen-reader testing (VoiceOver), 200%/400% zoom beyond the
existing 320px overflow suite, mobile touch targets, `prefers-reduced-motion`.

## Blocking: keyboard users can't do the thing

### 1. Pagination page numbers can't be reached from the keyboard

`src/components/projects/pagination/Pages.tsx`: each page number is an
`<li onClick>`. It never receives focus (the Tab pass on
`/projects/pagination` has no page-number stop), so a keyboard user is stuck
on page 1. The current page isn't announced either.

**Fix:** a `<button type="button">` inside each `<li>`, `aria-current="page"`
on the current one, and wrap the list in `<nav aria-label="Pages">`. Move the
`li.pageNum` styles onto the button and give it a `:focus-visible` style.

### 2. The Latest Updates modal: invisible tab stops on every page, and no dialog behaviour

`src/components/Navbar.astro`. While the modal is **closed**, its 8 links
still take focus: on every page, Tab goes logo → nav → theme → bell, then
through 8 invisible links before reaching the page content. (12 hidden stops
were counted per page in dev; 4 of those are the dev-only Astro toolbar.)

While it's **open**:
- focus stays on the bell; nothing moves it into the modal;
- Tab walks out of the modal into the page behind it (confirmed: the blog
  post link came next), so there's no focus trap;
- Escape does nothing;
- there's no close button: closing needs a mouse click on the backdrop or
  Shift+Tab back to the bell;
- the container has no `role="dialog"`/`aria-modal`/label, and the bell has
  no `aria-expanded`.

**Fix:** rebuild it on a native `<dialog>` opened with `showModal()`. That
gives a focus trap, Escape to close, `inert` page content and no stray tab
stops while closed, for free. Add a visible close button inside, label the
dialog with its "Latest Updates" title, and return focus to the bell on
close. (Smaller interim fix: toggle `inert` on `#updates-bg` with the
`closed` class.)

### 3. Collapsed description and code panels stay focusable on all 8 project pages

`src/styles/code.css` collapses `.code-description-closed` and
`.code.is-closed` visually only (`max-height: 0`, `scaleY(0)`, `opacity: 0`).
Their contents still take focus: on `/projects/weather-app` that's 10
invisible stops (3 API links, "Get it on GitHub", two "Show me the code"
buttons, 3 code blocks, a second "Back to Projects").

**Fix:** set `inert` (React 19 accepts `inert` as a boolean prop) on the
panel when closed, keeping the transition. Add `aria-expanded` and
`aria-controls` to the "Read more..." / "Show me the code" toggle buttons.

## Serious

### 4. Light-theme focus ring is too faint

`src/styles/base.css` draws the site-wide ring in `--color-link-hover`:
`#ffa804` on white is **1.93:1** (1.76:1 on `#f4f4f4`). Focus indicators
need 3:1 against what's next to them (WCAG 1.4.11). The dark ring
(`#e43af4`) passes: 3.74:1 on `#333333`, 3.21:1 on the homepage cards.

**Correction (2026-12-22, measured while fixing this):** the dark ring does
not pass everywhere. Screenshotting every control focused and unfocused
found it under 3:1 on dark mode's lighter surfaces: 2.79:1 on `#464646`
(pagination cards, rollup counter), 2.60:1 on the currency converter's
blue. The contact form's Send button changes colour on focus instead of
showing a ring (1.58:1). These have their own TODO item.

**Fix:** a dedicated `--color-focus` token whose light value is dark enough
(the homepage's link colour `#1c1c1e`, or a darker amber such as `#a35f00`,
5.01:1 on white), leaving `--color-link-hover` alone.

### 5. Three widget controls remove the focus ring entirely

- `CheckboxStyling.module.css:58`: `input.checkboxInput:focus { outline: none; }`
- `PasswordGenerator.module.css:85`: `.generate.pwgBtn:focus, .clipboard:focus { outline: none; }`

Both buttons and all three conventional checkboxes show no focus at all
(screenshotted). **Fix:** drop the `outline: none`, or give each a
`:focus-visible` outline.

### 6. Weather app search

`src/components/projects/weather-app/WeatherApp.tsx`:
- the city suggestions are `<div onClick>`: no focus, no arrow keys, no
  listbox roles. (Typing a city and tabbing to "Go!" still works through the
  name-only fallback, so this isn't fully blocking.)
- the input's accessible name is the literal `aria-label="weather-search-input"`;
- Enter in the input does nothing (no `<form>`).

**Fix:** wrap the input and Go in a `<form onSubmit>`, use a real label
("City"), and make suggestions a combobox (`role="combobox"` on the input,
`role="listbox"`/`option` suggestions, arrow keys and
`aria-activedescendant`), or buttons at minimum.

### 7. Text contrast failures

| Where | Ratio | Needs |
|---|---|---|
| Currency converter "add currency" button, white on `#00b386` (both themes) | 2.69:1 | 3:1 (large bold) |
| Weather app heading, `#f4f4f4` on `#12a8d1` (dark theme) | 2.52:1 | 3:1 (large) |
| Weather app tagline "with 5 day forecast" (dark theme) | 2.52:1 | 4.5:1 |

Ignored: Google Maps' own "Map data ©2026 Google" attribution text fails in
dark mode, but it's drawn by Google inside the map.

### 8. Code blocks scroll sideways but can't be focused

When a code panel is open, its `<pre>` blocks scroll horizontally, but
keyboard users can't focus them to scroll (axe `scrollable-region-focusable`,
5 project pages). **Fix:** `tabIndex={0}` plus an `aria-label` (the file
name) on each block when the panel is open: `CodeBlocks.tsx` can pass
`tabIndex`/`aria-label` through `react-syntax-highlighter`'s `PreTag` props.

## Moderate

### 9. No `<main>` landmark and no skip link, on every page

`src/layouts/BaseLayout.astro` wraps page content in `<div class="wrapper">`.
**Fix:** make it `<main id="main">` and add a "Skip to content" link as the
first focusable element, visually hidden until focused. Check the visual
suite afterwards: `.wrapper` styles must still apply.

### 10. Headings

- No `<h1>` on the news feed pages (all 24) or contact.
- Heading levels skip on 5 project pages: checkbox-styling (`h4` "Conventional
  checkboxes"), currency-converter (`h4` "How does this work?"), js-clock
  (`h3` clock), random-password-generator, weather-app.

### 11. Contact form doesn't announce what happened

`src/components/ContactForm.tsx`: the error message is a plain `<p>`, and on
success the whole form is replaced by a thank-you `<p>`, so focus falls to
the page body and nothing is announced. **Fix:** a `role="status"` region
for success (or move focus to the message with `tabIndex={-1}`) and
`role="alert"` for errors.

### 12. Toggle state isn't exposed

The theme toggle is named "Toggle Theme" but doesn't say which theme is on
(`aria-pressed`, or a name that changes: "Switch to dark theme"). The bell
lacks `aria-expanded` (covered by #2).

### 13. Small things

- Two "Back to Projects" links on each project page (shell and code panel);
  the second disappears from the tab order once #3 is fixed.
- The two Google Maps on `/projects/pagination` are both landmarks named
  "Map". Give each map container a label with the user's name if the API
  allows, or accept it as third-party.

## What's already good

- Every page is fully reachable by Tab with no focus trap, apart from the
  issues above.
- The site-wide `:focus-visible` ring shows on all nav links, the logo, icon
  buttons, homepage links and buttons.
- Images have alt text; icon buttons have names; decorative SVGs and arrows
  are `aria-hidden`.
- The contact form's fields all have real `<label for>` labels.
- The currency converter already returns focus to its toggle after adding a
  currency.
