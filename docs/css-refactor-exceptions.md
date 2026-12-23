# CSS Refactor — Exceptions Log

**7 exceptions from the refactor, all approved by Peter on 2026-09-19 and merged to `main` at `b295587`; later deliberate changes follow as E8 onwards.**

This is now a record, not a gate: every intentional visual change the refactor made, so a later reader can tell a deliberate change from a regression. The interaction walkthrough below is still the checklist for any future CSS work, since the screenshot suite never captures those states.

**How to re-check an entry:** run the build (`npm run build && node --env-file=.env server.mjs`) and open http://localhost:4321. Set the theme with the navbar toggle and the width with devtools' responsive mode. The "before" side was the deployed site while it still ran the pre-refactor CSS; once this work is pushed, production shows the "after" state, and the before/after values recorded in each entry are the reference.

Use port **4321** specifically. The Google Maps API key is referrer-restricted, so the pagination widget's maps only render on that port; on any other port — and in the Playwright suite, which blocks Maps outright — the map area stays empty.

### Interaction walkthrough

The visual suite only screenshots each route at rest — closed panels, no hover, no typed input. It never captured the states below, so check them by hand against the live site:

- Each project's code panel open (E1–E4's widgets plus the other four: js-clock, pizza-pie, rollup-counter, checkbox-styling). By keyboard: Tab into a code block, see the inset ring, and scroll a wide one with the arrow keys
- Any page, by keyboard: the first Tab shows "Skip to content" at the top left (over the logo); Enter jumps into the page, and the next Tab lands on its first link
- Navbar "Latest Updates" modal open: by mouse and by keyboard (Enter on the bell, Tab through, Escape, the × button; focus returns to the bell)
- Currency converter: add-currency list open, and the base-currency select open
- Pizza pie: choose slices, then "Start Over" (hover, dark theme)
- Password generator: Generate, Copy, and toggle the settings
- Pagination: page 2, and hover over the page numbers
- Checkbox styling: toggle each checkbox
- Rollup counter: increment, reset
- Weather app: search a valid city, search an invalid city, hover the credit link (autocomplete suggestions can't be verified locally). By keyboard: type a city and press Enter; with suggestions showing, arrow keys move the highlight, Enter picks, Escape closes
- Contact form: focus each field. With a screen reader: send a message (focus moves to the thank-you, which is read out), and trigger an error (it is announced)
- Theme toggle on several pages, then a throttled (Slow 3G) reload in dark mode — confirm no flash of the wrong theme. The hover tooltip reads "Switch to dark theme" or "Switch to light theme", whichever is not on

(Before the merge, this log gated it: nothing merged while an entry was `pending`.)

## Entry format

Each entry is `E<n>` and records:

- **Where:** URL path, theme (light/dark) and width to check
- **What changed and why**
- **What to look for**
- **Commit:** the commit that introduced the change
- **Approval:** `pending` / `approved`

## Entries

### E1: Currency Converter — code panel warning text darkens in light mode

- **Where:** `/projects/currency-converter`, light theme, any width. Open the code panel: click "Read more..." to reveal the description, then click "Show me the code" at the bottom of it. The change is only visible while the code panel is open — the visual-suite screenshots capture it closed, so the gate shows zero diff.
- **What changed and why:** Audit P9 found this widget rendered `<CodeBlocks>` as a sibling of `.code-content` instead of inside it, unlike the other four widgets that render a code panel (JS Clock, Pizza Pie, Rollup Counter, Checkbox Styling already had it inside). Moving `<CodeBlocks>` inside `.code-content` (this task's second commit) fixes that inconsistency, but it means the code panel's first paragraph — "The code displayed below is from my original iteration in HTML, CSS and JS." — now matches the `.code-content p` rule instead of the bare global `p` rule.
- **What to look for:** With the code panel open in light mode, find the first paragraph of the code panel — "The code displayed below is from my original iteration in HTML, CSS and JS." It darkens from grey to black. (At the time it carried a legacy `red-msg` class that no CSS ever styled; that class was removed later, in commit 8e635de.) Computed `color` on that paragraph: **before** `rgb(88, 88, 88)` (`#585858`), **after** `rgb(0, 0, 0)` (`#000000`). Verified with a Playwright computed-style check against commit `262c40a` (module move, before this fix) vs the working tree (after), light theme, desktop viewport — confirmed via `getComputedStyle` directly, not a screenshot.
- **Commit:** 9fe70ac
- **Approval:** approved (Peter, 2026-09-19 — browser review)

### E2: Pagination — code panel warning text darkens in light mode

- **Where:** `/projects/pagination`, light theme, any width. Open the code panel: click "Read more..." to reveal the description, then click "Show me the code" at the bottom of it. The change is only visible while the code panel is open — the visual-suite screenshots capture it closed, so the gate shows zero diff.
- **What changed and why:** Audit P9 found this widget rendered `<CodeBlocks>` as a sibling of `.code-content` instead of inside it, unlike the other four widgets that render a code panel (JS Clock, Pizza Pie, Rollup Counter, Checkbox Styling already had it inside). Moving `<CodeBlocks>` inside `.code-content` (this task's second commit) fixes that inconsistency, but it means the code panel's first paragraph — "The code displayed below is from my original iteration in HTML, CSS and JS." — now matches the `.code-content p` rule instead of the bare global `p` rule. Same fix, same class of change as E1 (Currency Converter).
- **What to look for:** With the code panel open in light mode, find the first paragraph of the code panel — "The code displayed below is from my original iteration in HTML, CSS and JS." It darkens from grey to black. (At the time it carried a legacy `red-msg` class that no CSS ever styled; that class was removed later, in commit 8e635de.) Computed `color` on that paragraph: **before** `rgb(88, 88, 88)` (`#585858`), **after** `rgb(0, 0, 0)` (`#000000`). Dark theme is unaffected: computed `color` stays `rgb(244, 244, 244)` (`#f4f4f4`) before and after. Verified with a Playwright computed-style check against commit `8cd0332` (module move, before this fix) vs the working tree (after), desktop viewport — confirmed via `getComputedStyle` directly, not a screenshot.
- **Commit:** 116cfbe
- **Approval:** approved (Peter, 2026-09-19 — browser review)

### E3: Random Password Generator — code panel warning text darkens in light mode

- **Where:** `/projects/random-password-generator`, light theme, any width. Open the code panel: click "Read more..." to reveal the description, then click "Show me the code" at the bottom of it. The change is only visible while the code panel is open — the visual-suite screenshots capture it closed, so the gate shows zero diff.
- **What changed and why:** Audit P9 found this widget rendered `<CodeBlocks>` as a sibling of `.code-content` instead of inside it, unlike the other four widgets that render a code panel (JS Clock, Pizza Pie, Rollup Counter, Checkbox Styling already had it inside). Moving `<CodeBlocks>` inside `.code-content` (this task's second commit) fixes that inconsistency, but it means the code panel's first paragraph — "The code displayed below is from my original iteration in HTML, CSS and JS." — now matches the `.code-content p` rule instead of the bare global `p` rule. Same fix, same class of change as E1 (Currency Converter) and E2 (Pagination).
- **What to look for:** With the code panel open in light mode, find the first paragraph of the code panel — "The code displayed below is from my original iteration in HTML, CSS and JS." It darkens from grey to black. (At the time it carried a legacy `red-msg` class that no CSS ever styled; that class was removed later, in commit 8e635de.) Computed `color` on that paragraph: **before** `rgb(88, 88, 88)` (`#585858`), **after** `rgb(0, 0, 0)` (`#000000`). Dark theme is unaffected: computed `color` stays `rgb(244, 244, 244)` (`#f4f4f4`) before and after — both `--color-text` and `--color-text-muted` resolve to that value in dark mode. Verified with a Playwright computed-style check against commit `6fce4e1` (base, before the module move) vs the working tree (after both this task's commits), desktop viewport — confirmed via `getComputedStyle` directly, not a screenshot.
- **Commit:** 0e889be
- **Approval:** approved (Peter, 2026-09-19 — browser review)

### E4: Weather App — code panel warning text darkens in light mode

- **Where:** `/projects/weather-app`, light theme, any width. Open the code panel: click "Read more..." to reveal the description, then click "Show me the code" at the bottom of it. The change is only visible while the code panel is open — the visual-suite screenshots capture it closed, so the gate shows zero diff.
- **What changed and why:** Audit P9 found this widget rendered `<CodeBlocks>` as a sibling of `.code-content` instead of inside it, unlike the other four widgets that render a code panel (JS Clock, Pizza Pie, Rollup Counter, Checkbox Styling already had it inside). Moving `<CodeBlocks>` inside `.code-content` (this task's second commit) fixes that inconsistency, but it means the code panel's first paragraph — "The code displayed below is from my original iteration in HTML, CSS and JS." — now matches the `.code-content p` rule instead of the bare global `p` rule. Same fix, same class of change as E1 (Currency Converter), E2 (Pagination) and E3 (Random Password Generator).
- **What to look for:** With the code panel open in light mode, find the first paragraph of the code panel — "The code displayed below is from my original iteration in HTML, CSS and JS." It darkens from grey to black. (At the time it carried a legacy `red-msg` class that no CSS ever styled; that class was removed later, in commit 8e635de.) Computed `color` on that paragraph: **before** `rgb(88, 88, 88)` (`#585858`), **after** `rgb(0, 0, 0)` (`#000000`). Dark theme is unaffected: computed `color` stays `rgb(244, 244, 244)` (`#f4f4f4`) before and after. Verified with a scratch Playwright script comparing commit `bec3cb8` (module move, before this fix) vs commit `5fb02c7` (working tree, after), light and dark theme, desktop viewport — confirmed via `getComputedStyle` directly, not a screenshot.
- **Commit:** 5fb02c7
- **Approval:** approved (Peter, 2026-09-19 — browser review)

### E5: "Get it on GitHub" link — hover colour now works in dark mode

- **Where:** any project page's code panel, e.g. `/projects/js-clock`, dark theme, any width. Open the code panel and hover the "Get it on GitHub" link. Hover is invisible to the screenshots, so the gate shows zero diff.
- **What changed and why:** Peter noticed the link's hover colour did nothing in dark mode. It behaved that way before the refactor too, so this is a fix, not a regression: `main` had `.dark .github-link span { color: #f4f4f4 }`, which pinned the text white and stopped the link's `a:hover` colour reaching the `<span>` inside it. The refactor carried that behaviour over faithfully via `--color-text-inherit` (`currentColor` in light, so hover works; `#f4f4f4` in dark, so it does not). This adds one rule in `src/styles/code.css` restoring parity.
- **What to look for:** in dark mode, hovering the link turns its text the link-hover colour (`var(--color-link-hover)`, which is `#e43af4` in dark) instead of staying white. Light mode is unchanged (it already worked). The link's resting colour is unchanged in both themes.
- **Commit:** see `git log --oneline -- src/styles/code.css`
- **Approval:** approved (Peter, 2026-09-19 — browser review; Maps and the dark hover both confirmed working)

### E6: Latest Updates modal — entry text at normal weight

- **Where:** any page, open the navbar bell ("Latest Updates") modal, either theme. The modal is closed in every screenshot, so the gate shows zero diff.
- **What changed and why:** Peter asked for it during the browser review. Each entry's Markdown body is a `<p>`, which inherited `font-weight: 300` from base.css's element rule and read too light in the modal. `.update-details :global(p)` now also sets `font-weight: 400`. Not a refactor artefact — a deliberate style change, scoped to the modal.
- **What to look for:** entry text in the modal is slightly heavier than before; everything else, including the dates, is unchanged.
- **Commit:** see `git log --oneline -- src/components/Navbar.astro`
- **Approval:** approved (Peter, 2026-09-19 — he requested it)

### E7: Latest Updates modal — black panel in dark mode

- **Where:** any page, open the navbar bell modal, dark theme. Closed in every screenshot, so the gate shows zero diff.
- **What changed and why:** Peter asked for it during the browser review. The panel took its background from `--color-bg`, which is `#333333` in dark — the same grey as the page behind it. The modal's own dark rule now sets `background-color: #000000`. Set on the modal rather than on the token, so the page background and other surfaces keep `#333333`.
- **What to look for:** in dark mode the modal panel is black against the grey page; light mode is unchanged (white). Verified in Chromium: dark modal `rgb(0, 0, 0)` with page `rgb(51, 51, 51)`; light modal `rgb(255, 255, 255)`.
- **Commit:** see `git log --oneline -- src/components/Navbar.astro`
- **Approval:** approved (Peter, 2026-09-19 — he requested it)

### E8: Header logo — in proportion at every width, and shrinks to fit on phones

- **Where:** every page, both themes, any width; the header is in every screenshot, so all 80 baselines were updated in the same commit. Clearest at 1280px (wider logo) and at 320–412px (logo sized to the room left by the links).
- **What changed and why:** the logo PNG is 224×60, but the CSS capped only its width (158px, then 120px below 600px and 88px below 400px) while the `height="60"` attribute held it at 60px, so it was squeezed sideways at every width — aspect 2.63 on desktop and 1.47 at 320px against the image's 3.73. `.logo img` now sets `height: auto`, and its caps are `min(224px, 100%)` on desktop, `min(140px, 100%)` at 600px and below, and `min(120px, 100%)` at 400px and below (the phone sizes are Peter's). The percentage lets the logo narrow when the links need the room instead of pushing them off the right edge, which fixed caps did at 401–409px and below 347px. `.navContent` gains a 12px `column-gap`, so the logo never touches the links, and `height: 100%`, so the now-shorter row is centred in the 60px bar.
- **What to look for:** desktop: the full 224×60 logo, no longer narrow. Phones: a smaller, correctly proportioned logo, vertically centred, with all four links and both icons on screen — measured at 140×38 (600px), 118×32 (412px), 120×32 (390px), 113×30 (360px) and 73×19 (320px). The bar stays 60px tall. Below the header nothing moves: in 78 of the 80 screenshots every changed pixel is within the top 60 rows, and in the other two (`/projects/pizza-pie`, desktop, both themes) exactly two pixels on the pie's edge change by at most 6/255 — anti-aliasing, the same two pixels on every run. `tests/overflow.spec.ts` now also asserts the nav fits and the logo keeps its ratio at 600/412/401/390/360/320px.
- **Commit:** see `git log --oneline -- src/components/Navbar.astro`
- **Approval:** approved (Peter, 2026-10-02 — he set the phone sizes and agreed the shrink-to-fit approach)

### E9: News thumbnails no longer squashed on phones

- **Where:** any CBC feed (`/news/cbc-world-news`, `/news/cbc-top-stories`, `/news/cbc-toronto-news`, `/news/cbc-technology-news`), either theme, below about 660px wide (where the 620px thumbnail starts to narrow). The 8 phone-width CBC baselines were updated in the same commit.
- **What changed and why:** each feed item's thumbnail arrives as `<img width="620" height="349">`. reset.css caps images at `max-width: 100%`, so on a phone the width narrowed to the column, but nothing set `height: auto`, so the 349px height held and the picture was squashed: 350×349 at 390px, aspect 1.00 against the image's 1.78. `img, picture { height: auto; }` in `reset.css` fixes it for every image (Peter's call: fix it at the root). `Banner.astro` now sets `height: 400px` explicitly, since the banners' uniform 400px came only from their `height="400"` attribute and they would otherwise have followed each photo's shape. This only came to light once the suite rendered the thumbnails at all (follow-ups item 10).
- **What to look for:** on a phone, thumbnails keep their shape (350×197 at 390px) and each feed item is correspondingly shorter. Desktop is unchanged (620×349): every desktop screenshot passed untouched.
- **Commit:** see `git log --oneline -- src/components/NewsFeed.module.css`
- **Approval:** approved (Peter, 2026-10-02)

### E10: Near-duplicate colours merged

- **Where:** dark theme: `/projects` and `/blog` (project card background and titles), `/projects/pagination` (the phone and website icons on each user card); light theme: `/projects/pagination` page numbers on hover; dark theme, any project page's code panel description list (only with the description open). Any width.
- **What changed and why:** four colours that differed from a neighbour by under 8/255 per channel were merged into it (follow-ups item 5): `#4a4a4a` → `#464646` (card background, dark), `#fafafa` → `#f4f4f4` (card titles, dark), `#fff` → `#f4f4f4` (description list text, dark), `#faa804` → `#ffa804` (page-number hover, light; contact icons, dark). The 6 dark baselines for `/projects`, `/blog` and `/projects/pagination` were updated in the same commit.
- **What to look for:** nothing, to the eye. Measured: every changed pixel in those 6 screenshots is one of the four merges or its anti-aliased edge, at most 7/255 per channel. Computed values: cards `rgb(70, 70, 70)`, titles `rgb(244, 244, 244)`, contact icons `rgb(255, 168, 4)` in dark.
- **Commit:** see `git log --oneline -- src/styles/tokens.css`
- **Approval:** approved (Peter, 2026-10-02 — he chose all four merges)

### E11: Breakpoints moved onto one scale

- **Where:** a desktop browser narrowed to phone width (open the Latest Updates bell; `/projects/checkbox-styling`); `/projects/pagination` at 601–640px; `/projects/weather-app` at 412–600px; `/projects/checkbox-styling` on a phone held sideways. Either theme. Not visible at 390 or 1280px, so no baseline moved.
- **What changed and why:** every media query now uses `max-width` on one scale, 320/400/600/1024/1460, and `device-width` queries are gone (follow-ups item 14). A narrowed desktop browser now gets the same phone rules as a phone: the full-screen Latest Updates modal and the 30px checkbox margin. Pagination cards stack at 600px instead of 640px. The weather widget drops its 20px vertical margin up to 600px instead of 411px. Phones held sideways are matched by height (`max-height: 500px`) rather than by iPhone model widths.
- **What to look for:** the narrowed-browser modal fills the screen as on a phone; at 620px the pagination cards are side by side; at 412–600px the weather widget sits flush with no 20px gap above and below. Measured against `main`: phones in portrait, 412px Android, 1100px, 1280px and both iPad orientations are unchanged.
- **Commit:** see `git log --oneline -- src/components/Navbar.astro`
- **Approval:** approved (Peter, 2026-10-02 — the scale, keeping 320, and 600 for the weather widget)

### E12: Native controls and scrollbars follow the theme (`color-scheme`)

- **Where:** dark theme, any width: `/contact` (the form), `/projects/checkbox-styling`, `/projects/random-password-generator` (slider and checkboxes), `/projects/rollup-counter` (buttons), plus the page scrollbars everywhere. Light theme unchanged. The 8 dark baselines for those four pages were updated in the same commit.
- **What changed and why:** `tokens.css` sets `color-scheme: light` on `:root` and `color-scheme: dark` under `[data-theme="dark"]` (follow-ups item 3), so the browser draws controls the site doesn't style itself, and scrollbars, in its dark style in dark mode. Two follow-on fixes: the contact email field no longer forces a white background (its `--color-field-bg`/`-text` tokens are gone), so all three fields and the button match; and the weather search input keeps `color-scheme: light`, since it's part of the widget's fixed light design with dark text, which would otherwise have sat on a dark field. Its dark-only white placeholder rule is deleted: the field was always white, so in dark mode the "Enter a City ..." hint had been invisible (white on white, 1:1). It now uses the browser's grey in both themes (4.6:1).
- **What to look for:** dark mode: the contact fields are dark grey with white text (11.2:1); checkboxes, the slider and the counter buttons take the browser's dark style; scrollbars are dark. The weather search field is white with dark text, as before, and its placeholder now shows. Light mode is unchanged.
- **Commit:** see `git log --oneline -- src/styles/tokens.css`
- **Approval:** approved (Peter, 2026-10-02 — adopt `color-scheme` and fix the email field and weather search)

### E13: First visits follow the OS light/dark setting

- **Where:** any page, first visit (or with site data cleared), with the OS set to dark. Not in the screenshots: the suite sets each theme explicitly.
- **What changed and why:** a first visit used to be light whatever the OS said. It now follows `prefers-color-scheme`, decided before first paint, without writing anything to storage, and follows live OS changes until the visitor picks a theme (follow-ups item 4). The toggle is still the one sun/moon button: it stores a choice only when that choice differs from the OS, and clears it when the visitor picks what the OS already uses, so the site goes back to following the OS. With storage blocked, the site follows the OS instead of always being light.
- **What to look for:** with the OS in dark mode and no site data, the site opens dark with no flash of light. Toggle to light and reload: light (stored). Toggle back to dark: storage cleared, and switching the OS to light now turns the site light.
- **Commit:** see `git log --oneline -- src/layouts/BaseLayout.astro`
- **Approval:** approved (Peter, 2026-10-02 — follow the OS, two-state self-clearing toggle)

### E14: Password Generator copy button stays inside the panel

- **Where:** `/projects/random-password-generator`, either theme. Desktop: generate a password to see the text change. Phones: the copy button's position, clearest at 320px. The 2 phone-width baselines were updated in the same commit.
- **What changed and why:** the copy button was drawn 50px outside its layout box (`position: relative; left: 50px`), so on narrow screens it stuck out of the purple panel (40px at 320px). The field and button are now siblings in a flex row with the button pushed right by `margin-left: auto` (follow-ups item 16). On desktop the field and button cover the same pixels as before.
- **What to look for:** the button is always flush with the panel's inner edge, never past it (at 390px it moves 2px left). A generated password now sits 10px from the button rather than 50px short of it.
- **Commit:** see `git log --oneline -- src/components/projects/random-password-generator/PasswordGenerator.module.css`
- **Approval:** approved (Peter, 2026-10-02)

### E15: Latest Updates modal — close button

- **Where:** any page, open the navbar bell modal, either theme, any width. Closed in every screenshot, so the gate shows zero diff.
- **What changed and why:** the modal is now a native `<dialog>` (accessibility audit #2), and keyboard users need a visible way out besides Escape, so a × button sits at the top right of the modal, in the title tab's colour (`--color-modal-title-bg`). 28px square; 24px on small phones held sideways, where the title is shorter. Everything else about the open modal is unchanged: screenshots of it open at 1280×800, 390×844, 320×568, 844×390 and 667×375 in both themes, before and after, differ only in the button's 28×28 square, and the opening and closing animations are the same.
- **What to look for:** the × is level with the "Latest Updates" tab, clear of the panel below it, and closes the modal. Opened from the keyboard, it has focus first and shows the focus ring.
- **Commit:** see `git log --oneline -- src/components/Navbar.astro`
- **Approval:** pending

### E16: Keyboard focus ring — darker amber in light mode; the logo's ring drawn inside

- **Where:** any page, light theme, Tab to any link or button. The logo's change shows in both themes. Focus states aren't in the screenshots, so the gate shows zero diff.
- **What changed and why:** the light-mode ring was the link-hover amber `#ffa804`, 1.93:1 on white, under the 3:1 a focus indicator needs (WCAG 1.4.11; accessibility audit #4). It now uses a new `--color-focus` token, `#a35f00` in light mode (5.01:1 on white). Dark mode keeps `#e43af4`. The dark panels inside the light theme (currency converter, password generator) and the Latest Updates × button, which sits on the dark overlay, keep the bright amber through `--color-focus-on-dark`, since the darker amber fails there (1.75:1 on the converter's blue). The logo fills the navbar's height, so its ring, 3px outside, was cut off at the top of the window and drawn over the nav's shadow at the bottom; it is now drawn 2px inside the logo's edge.
- **What to look for:** a darker, browner amber ring in light mode; unchanged bright amber inside the converter, the password generator and on the modal's ×; the logo's ring fully visible, just inside its edge. Measured by screenshotting all 249 focusable controls on 16 routes plus the open modal, focused and unfocused, and comparing: in light mode every ring is 3:1 or better, except the password generator's two buttons, which have no ring at all (`outline: none`, audit #5).
- **Commit:** see `git log --oneline -- src/styles/tokens.css`
- **Approval:** pending

### E17: Focus rings restored on the checkbox demo and the password generator; checkbox labels 5px further from the box on desktop

- **Where:** `/projects/checkbox-styling` and `/projects/random-password-generator`, either theme. The 2 desktop baselines for checkbox-styling were updated in the same commit (the phone ones didn't change).
- **What changed and why:** accessibility audit #5. The conventional checkboxes and the generator's Generate and Copy buttons removed their focus ring with `outline: none`; the styled switches' real checkboxes were `display: none`, so they couldn't be reached by keyboard or found by screen readers at all. All now show the site's ring on `:focus-visible` (the switches on their track). The generator's slider and checkboxes keep their 5px double ring but in `--color-focus` instead of red, which was 2.1:1 on the purple panel (the panel's bright amber is 4.34:1 in light mode). For the conventional checkboxes to have room for a ring, each input is now 13px wide (the square the browser draws) instead of 24px, positioned so the box itself stays put; the browser anti-aliases the native box very slightly differently at that width (no shift, measured). Scaled 1.5×, the box left only ~2px before its label, so on desktop each label sits 5px further right; on phones the existing 30px gap was kept.
- **What to look for:** Tab through the checkbox demo: all six controls take focus and show a ring, the switches' around the track; Space toggles a switch. On desktop the conventional labels are 5px further from their boxes, and a ring clears its label by ~2.75px. In the generator, Generate and Copy keep their red focus background and now show the ring too.
- **Commit:** see `git log --oneline -- src/components/projects/checkbox-styling/CheckboxStyling.module.css`
- **Approval:** pending

### E18: Readable text in the currency converter's add button and the weather widget (dark teal in dark mode)

- **Where:** `/projects/currency-converter`, either theme (the "Add Currency" button). `/projects/weather-app`, dark theme (the whole widget), and either theme after a search (the "Powered by OpenWeatherMap" credit, the error message). The 6 affected baselines (currency converter in both themes and the weather app in dark, at both widths) were updated in the same commit; light-mode weather didn't change at rest.
- **What changed and why:** accessibility audit #7. White text on the add button's `#00b386` was 2.69:1, under the 3:1 its large bold label needs: the button now uses the old hover green `#009973` (3.62:1), and hover goes to `#008564` (4.63:1). In dark mode every piece of text in the weather widget was 2.52:1 on its cyan (`rgba(0, 201, 255, 0.75)` over the page, painted `#12a8d1`), which only showed once a search filled in the results: `--color-weather-bg` is now `#0d7996`, the lightest shade of that cyan where its white text reaches 4.5:1 (4.55:1). The credit was faded with `opacity: 0.75` (4.18:1 light, 3.55:1 dark): it is now full strength, `#f4f4f4` in dark mode, and underlines on hover instead of turning amber or purple, which failed on this background. The error message's `#ff0000` (2.98:1 light, 1.44:1 dark) is `#b00000` in light and white in dark, via `--color-weather-error`.
- **What to look for:** a slightly deeper green "Add Currency" button; a deeper teal weather widget in dark mode; a darker, unfaded credit. axe's contrast rule finds nothing in either widget, in both themes, with results, with the error, and with the currency list open.
- **Commit:** see `git log --oneline -- src/components/projects/weather-app/WeatherApp.module.css`
- **Approval:** pending

