# Design System & UI Specification: Lembar

> Derived from the static prototype in [`legacy/`](legacy/). All tokens, typography, layouts, assets, and interaction behaviors documented below reflect the existing HTML/CSS/JS prototype, with gaps toward the [PRD](PRD.md) explicitly flagged.

---

## 1. Design Direction

- **Brand:** Lembar (working name; referenced as "Sheet" in [`README.md`](README.md)).
- **Tone:** Calm, quiet, warm, and unhurried — evoking paper in a quiet room rather than a productivity dashboard.
- **Visual language:**
  - Soft sage-tinted canvas (`--bg`) paired with crisp white paper cards (`--surface`).
  - Deep forest green (`--brand`, `--brand-dark`) as the primary brand voice.
  - Warm terracotta/amber (`--accent`) used sparingly for temporal highlights ("today" ring and "A year ago" memory label).
  - Strictly **flat elevation** — depth comes from surface shifts and hairline `1px` borders, not drop shadows.
  - Editorial pairing: **Newsreader** serif for writing, titles, and prompts; **Inter** sans-serif for controls, metadata, and navigation.

---

## 2. Color System

### 2.1 CSS Custom Properties (`:root` in [`legacy/css/style.css`](legacy/css/style.css))

| Token | Value | Usage |
|---|---|---|
| `--bg` | `#f2f4f0` | Page canvas background |
| `--surface` | `#ffffff` | Card, sidebar, input, calendar cell, and editor bar background |
| `--border` | `#dde3de` | Structural hairline borders (cards, dividers, sidebar edge, calendar cells) |
| `--ink` | `#17211d` | Primary body text, headings, hover borders on outline controls |
| `--muted` | `#566660` | Secondary copy, dates, default nav items, helper notes, leading icons |
| `--control` | `#7f8f88` | Interactive element borders (inputs, selects, outline buttons, mood tiles, empty-state dashes) |
| `--brand` | `#1d6b5b` | Primary CTA fill, links, brand mark, active checkmarks, filled mood dots, focus ring, `<meta name="theme-color">`, favicon |
| `--brand-hover` | `#175a4c` | Hover fill/text for primary buttons and links |
| `--brand-dark` | `#12372f` | Sign-in aside panel background, skip-link background, active nav text, avatar text, removable tag text |
| `--brand-tint` | `#e3efea` | Active nav background, selected mood background, avatar fill, removable tag fill |
| `--accent` | `#a64b08` | "Today" ring on week tracker and calendar; "A year ago" eyebrow label |
| `--chip` | `#eef2ef` | Neutral tag pill fill; hover fill for nav, tool buttons, and back link |
| `--chip-ink` | `#33423c` | Neutral tag pill text |
| `--on-dark` | `#d6e8e1` | Secondary benefit copy on `--brand-dark` panel |
| `--mint` | `#9fd6c6` | Eyebrow label and `:focus-visible` outline on `--brand-dark` panel |

### 2.2 Hardcoded Colors to Tokenize

These literal values appear outside `:root` in [`legacy/css/style.css`](legacy/css/style.css) and should be promoted to semantic tokens (especially before implementing dark mode):

| Literal | Where Used | Suggested Token |
|---|---|---|
| `#66746e` | `::placeholder` (with `opacity: 1`) | `--placeholder` |
| `#eaf4f0` | `.auth-aside` default text color | `--on-dark-strong` |
| `#ffffff` | Button/label text on `--brand` or `--brand-dark`, card/bar surfaces | `--brand-ink` / `--surface` |
| `#a7b3ad` | `.is-future .week-dot` dashed border | `--control-subtle` |
| `#eef3f0` | `.cal td.has-entry` background | `--surface-tinted` |
| `#c2cdc7` | `.cal-dot` unfilled mood dot | `--dot-off` |
| `rgba(18, 55, 47, 0.12)` | `.tag-remove:hover` background | `--brand-overlay-hover` |

### 2.3 Verified WCAG 2.1 Contrast Ratios (Light Theme)

Computed against the legacy palette:

| Foreground on Background | Ratio | Status |
|---|---|---|
| `--ink` (`#17211d`) on `--surface` (`#ffffff`) | `16.51:1` | AAA |
| `--ink` (`#17211d`) on `--bg` (`#f2f4f0`) | `14.92:1` | AAA |
| `--brand-dark` (`#12372f`) on `--brand-tint` (`#e3efea`) | `11.03:1` | AAA |
| `--on-dark` (`#d6e8e1`) on `--brand-dark` (`#12372f`) | `10.22:1` | AAA |
| `--chip-ink` (`#33423c`) on `--chip` (`#eef2ef`) | `9.36:1` | AAA |
| `#ffffff` on `--brand-hover` (`#175a4c`) | `8.07:1` | AAA |
| `--mint` (`#9fd6c6`) on `--brand-dark` (`#12372f`) | `8.00:1` | AAA |
| `--brand` (`#1d6b5b`) on `--surface` (`#ffffff`) | `6.35:1` | AA (AAA large) |
| `#ffffff` on `--brand` (`#1d6b5b`) | `6.35:1` | AA (AAA large) |
| `--muted` (`#566660`) on `--surface` (`#ffffff`) | `6.06:1` | AA |
| `--accent` (`#a64b08`) on `--surface` (`#ffffff`) | `5.78:1` | AA |
| `--brand` (`#1d6b5b`) on `--bg` (`#f2f4f0`) | `5.74:1` | AA |
| `--muted` (`#566660`) on `--bg` (`#f2f4f0`) | `5.48:1` | AA |
| `--accent` (`#a64b08`) on `--bg` (`#f2f4f0`) | `5.23:1` | AA |
| Placeholder (`#66746e`) on `--surface` (`#ffffff`) | `4.90:1` | AA |
| `--control` (`#7f8f88`) on `--surface` (`#ffffff`) | `3.39:1` | AA UI (≥ 3:1) |
| `--control` (`#7f8f88`) on `--bg` (`#f2f4f0`) | `3.07:1` | AA UI (≥ 3:1) |
| `--border` (`#dde3de`) on `--surface` (`#ffffff`) | `1.30:1` | Decorative only |

> **Dark Mode Note:** Dark mode tokens are **not yet defined** in `legacy/`. Define an equivalent dark palette (preserving ≥ 4.5:1 text contrast and ≥ 3:1 control border contrast) under `@media (prefers-color-scheme: dark)` and/or an explicit theme attribute for MVP.

---

## 3. Typography

### 3.1 Font Stacks

Loaded from Google Fonts in all four HTML pages, with offline system fallbacks:

```css
--font-sans: "Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
--font-serif: "Newsreader", Georgia, "Times New Roman", serif;
```

- Google Fonts request: `Inter:wght@400;500;600` and `Newsreader:opsz,wght@6..72,400..600` (`display=swap`).
- Emoji stack: `"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif` with `line-height: 1`.

### 3.2 Type Scale

| Role / Class | Family | Size (Desktop → Narrow) | Weight | Line Height | Tracking | Transform |
|---|---|---|---|---|---|---|
| Page / Auth Title (`.page-title`, `.auth-title`) | Serif | `44px` → `36px` | `500` | `1.1` | `-0.015em` | — |
| Editor Entry Title (`.title-input`) | Serif | `42px` → `32px` | `500` | default | `-0.015em` | — |
| Auth Aside Prompt (`.auth-prompt`) | Serif | `40px` → `32px` | `500` | `1.2` | `-0.015em` | — |
| Entry Card Day Number (`.entry-day`) | Serif | `34px` → `28px` | `500` | `1` | — | — |
| Home Daily Prompt (`.prompt-text`) | Serif | `32px` → `26px` | `500` | `1.25` | `-0.01em` | — |
| Section Title (`.section-title`) | Serif | `26px` (`.is-md`: `24px`) | `500` | default | `-0.01em` | — |
| Brand Wordmark (`.brand-name`) | Serif | `26px` | `600` | default | `-0.01em` | — |
| Card / Memory Title (`.card-title`, `.memory-title`) | Serif | `22px` | `500` | `1.25` (memory) | `-0.01em` | — |
| Editor Body Prose (`.body-input`) | Serif | `21px` → `19px` | `400` | `1.75` | — | — |
| Small Card Title / Side Prompt (`.card-title.is-sm`, `.side-prompt-text`) | Serif | `20px` | `500` | `1.3` (side prompt) | — | — |
| Entry Card Title (`.entry-title`) | Sans | `17px` | `600` | `1.5` | — | — |
| Large CTA / Auth Input / Subhead / Benefit | Sans | `16px` | `400`–`600` | `1.5` | — | — |
| Body Default / Button (`.btn`) | Sans | `15px` | `400` / `600` | `1.5` | — | — |
| Meta Date, Stat Chip, Field Label, Save Status, Link Btn, Removable Tag | Sans | `14px` | `400`–`600` | `1.5` | — | — |
| Eyebrow Label (`.label`) | Sans | `13px` | `600` | `1.5` | `0.06em` | `uppercase` |
| Note, Tag Pill, Calendar Num, Entry Mood, Week Date, Small Link, Footnote | Sans | `13px` | `400`–`500` | `1.5` | — | — |
| Mood Tile, Week Name, Calendar Header, Entry Day-of-Week | Sans | `12px` | `500`–`600` | `1.25`–`1.5` | `0.06em` (`.entry-dow`) | `uppercase` (`.entry-dow`) |

---

## 4. Spacing, Radius & Elevation

### 4.1 Elevation

- No drop shadows are used anywhere in the system.
- Active selection uses an inset border ring: `box-shadow: inset 0 0 0 1px var(--brand)` (doubling the perceived `1px` border cleanly without layout shift).
- Keyboard focus uses `outline: 3px solid var(--brand); outline-offset: 2px;` (switched to `var(--mint)` inside `.auth-aside`).

### 4.2 Border Radius

| Radius | Components |
|---|---|
| `8px` | `.tool-btn`, `.toggle-pw` |
| `9px` | `.icon-btn`, `.brand-mark`, `favicon.svg` |
| `10px` | `.btn`, `.input`, `.select`, `.nav-link`, `.back-link`, `.skip-link`, `.mood-tile`, `.mood-row`, `.cal td`, `.memory-art`, `.benefit-icon` |
| `14px` | `.entry-card`, `.empty-state` |
| `16px` | `.card` |
| `22px` | `.auth-hero` |
| `50%` | `.avatar`, `.week-dot`, `.cal-dot`, `.tag-remove` |
| `999px` | `.tag`, `.chip-stat` |

### 4.3 Sizing & Spacing Constants

- **Control heights:** `40px` (`.btn-sm`, `.icon-btn`, `.tool-btn`), `44px` (`.btn`, `.input`, `.select`, `.nav-link`, `.back-link`, `.toggle-pw`), `48px` (`.btn-lg`, `.control .input`).
- **Component rhythm:** `4px`–`8px` micro gaps (icon-text, tag wrapping, week columns), `12px`–`16px` internal card gaps, `20px`–`24px` card padding and grid/stack gaps, `32px` prompt card padding and editor column gap, `40px 48px 56px` main content padding, `40px 64px` / `48px 64px` auth panel padding.
- **Widths:** Sidebar `240px`; editor container max `1200px`; editor paper card max `780px`; editor side panel max `360px`; auth form card max `400px`; auth hero image max `592px`; prompt text measure max `560px`.

---

## 5. Iconography & Illustrations

### 5.1 Inline SVG Sprite System

Each HTML page embeds a hidden `.sprite` `<svg>` containing only the `<symbol>` definitions it needs. Icons are rendered via `<svg class="icon" aria-hidden="true" focusable="false"><use href="#i-..."/></svg>`.

- **Canvas:** `viewBox="0 0 24 24"`, `fill="none"`, `stroke="currentColor"`, `stroke-linecap="round"`, `stroke-linejoin="round"`.
- **Stroke weight:** `1.8` default; `1.9` for utility/benefit icons (`cloud-check`, `download`, `leaf`); `2.0` for directional arrows/chevrons; `2.2` for `x`; `2.3` for `check`.
- **Sizes:** `.icon` `18px` (default), `.icon-16` `16px`, `.icon-14` `14px`, `.icon-12` `12px`.

Complete inventory of **27 unique symbols** across `legacy/` (`i-list` is reused in both navigation and the editor toolbar):

| Group | Symbols |
|---|---|
| Brand & Navigation | `i-brand`, `i-home`, `i-list`, `i-sliders`, `i-plus`, `i-arrow-left`, `i-arrow-right`, `i-chev-left`, `i-chev-right` |
| Auth & Benefits | `i-mail`, `i-lock`, `i-eye`, `i-eye-off`, `i-cloud-check`, `i-download`, `i-leaf` |
| Journaling & Metadata | `i-book`, `i-sparkle`, `i-history`, `i-smile`, `i-tag`, `i-check`, `i-x`, `i-search` |
| Editor Toolbar | `i-bold`, `i-italic`, `i-list`, `i-quote` |

### 5.2 Illustrations (`legacy/img/`)

2x PNG illustrations plus SVG favicon in a flat, rounded geometric vector style — no heavy black outlines, warm domestic/nature motifs (notebooks, plants, tea, rain, bookshelf), palette tightly harmonized with UI tokens (forest greens, mint tints, cream, muted slate sky, warm amber/wood).

| Asset | Rendered Size | Placement | Alt Text |
|---|---|---|---|
| [`favicon.svg`](legacy/img/favicon.svg) | `32×32` (`rx="9"`) | Browser tab icon (`#1d6b5b` rounded square + white `#i-brand` glyph) | — |
| [`hero-desk.png`](legacy/img/hero-desk.png) | max `592×260`, radius `22px` | Sign-in aside (`index.html`): deep green wall, framed sunrise window over teal hills, landscape frame, sparkles, potted plant, open journal + pencil, steaming mug on wood desk | `""` (decorative) |
| [`prompt-notebook.png`](legacy/img/prompt-notebook.png) | `184×184` (Home), `56×56` (Editor) | Daily prompt card (`beranda.html`, `editor.html`): circular mint badge with green notebook, amber bookmark ribbon & pencil, botanical leaves, sparkle accents | `""` (decorative) |
| [`rain-window.png`](legacy/img/rain-window.png) | `100% × 120px`, `object-fit: cover`, radius `10px` | "A year ago" card (`beranda.html`): cream window frame overlooking rainy muted-blue cityscape with warm lit windows, potted plant, steaming cup of tea | Descriptive (`"Illustration of a rainy window with a cup of tea on the sill"`) |
| [`shelf.png`](legacy/img/shelf.png) | `176×104` | Entries page header (`entri.html`): rounded mint card with wooden shelf, four minimalist books (deep green, amber, pine, leaning sage-teal), potted plant, two sparkles | `""` (decorative) |

---

## 6. Layout Shells & Page Blueprints

### 6.1 Auth Split Shell — [`legacy/index.html`](legacy/index.html) (Sign in)

- **Grid:** `grid-template-columns: repeat(2, minmax(0, 1fr)); min-height: 100vh;` (stacks to 1 column at `<=900px`).
- **Left (`.auth-main`):** Brand mark top-left; vertically centered `.auth-card` (`max-width: 400px`) containing `h1.auth-title`, subtitle, form (`Email`, `Password` with "Forgot password?" link + leading icon + trailing show/hide toggle, full-width `.btn-primary.btn-lg`), Register switch link; privacy footnote at bottom.
- **Right (`.auth-aside`, `--brand-dark`):** `hero-desk.png`, "Today's prompt" eyebrow (`--mint`) + large serif prompt, 3 benefit rows with `.benefit-icon` rounded squares (`--brand` bg, white icon) highlighting autosave, export anytime, and no streak pressure.

### 6.2 App Sidebar Shell — [`legacy/beranda.html`](legacy/beranda.html) & [`legacy/entri.html`](legacy/entri.html)

- **Grid:** `grid-template-columns: 240px minmax(0, 1fr); min-height: 100vh;` (collapses to top bar at `<=960px`).
- **Sidebar (`.sidebar`):** White surface with right `--border`, `28px 20px` padding, `gap: 28px`.
  1. Brand lockup (`.brand`: `32px` `.brand-mark` + `.brand-name`).
  2. Full-width primary action (`.btn-new`: "+ Write entry" → `editor.html`).
  3. Primary `<nav>` (`Home`, `Entries`, `Settings`; current route marked with `aria-current="page"` → `--brand-tint` bg, `--brand-dark` text, `600` weight).
  4. Bottom `.user` block (`margin-top: auto`, top `--border` divider): `36px` circular initial avatar, display name, and "Sign out" link → `index.html`.
- **Main (`.main`):** `40px 48px 56px` padding, vertical flex stack with `24px` gap.

#### Home Page (`beranda.html`)
- **Header (`.page-head`):** Date + greeting `h1.page-title` on left; `.stat-chips` (streak chip with fire emoji, monthly entry count chip with `#i-book`) on right.
- **Content Grid (`.home-grid`):** `minmax(0, 1fr) minmax(300px, 360px)`, `gap: 24px`, `align-items: start`.
  - **Main column (`.stack`):**
    1. Daily Prompt card (`.prompt-card`, horizontal wrapping flex, `padding: 32px`): eyebrow + serif prompt + actions ("Start writing" primary, "Write freely" outline, subtle status text) + `184×184` notebook illustration.
    2. Recent Entries section: `.section-head` ("Recent entries" + "View all" link) + vertical `.entry-list` (3 sample `.entry-card` items).
  - **Side column (`.stack`):**
    1. Mood check-in card: 5-column `.mood-grid` radio tiles + live `role="status"` note.
    2. "This week" card: header with date range + 7-day `.week` dot tracker (Mon–Sun) + note stating streaks are optional and can be disabled in Settings.
    3. "A year ago" memory card (`.memory-card`): full-bleed `rain-window.png` header + `--accent` eyebrow + serif title + snippet + "Read entry" link.

#### Entries Page (`entri.html`)
- **Header (`.page-head.is-center`):** `h1.page-title` + monthly count on left; `shelf.png` on right.
- **Filter Bar (`.filters`, `role="search"`):** Expanding search input (`flex: 1 1 280px`) with leading search icon + Mood `<select>` + Tag `<select>`, paired with `.sr-only` `role="status"` live result counter.
- **Content Grid (`.entries-layout`):** `minmax(0, 3fr) minmax(300px, 2fr)`, `gap: 24px`, `align-items: start`.
  - **Left:** Date range heading + `.entry-list` + dashed `.empty-state` (toggled via `hidden`).
  - **Right:** Mood calendar card with `.calendar-head` (month/year title + prev/next `.icon-btn`s), semantic 7-column `table.cal` (Mon–Sun), and legend explaining filled dots (`1–5`) and the orange "today" frame.

### 6.3 Focused Editor Shell — [`legacy/editor.html`](legacy/editor.html)

Distraction-free layout with **no sidebar**:

- **Top Bar (`.editor-bar`):** White surface with bottom `--border`, `14px 32px` padding. Left: `.back-link` to Home. Right: `.save-status` (`role="status"` + checkmark icon) + `.btn-primary.btn-sm` ("Save entry" linked via `form="editor"`).
- **Layout (`.editor-layout`):** Centered flex-wrap container (`max-width: 1200px`, `gap: 32px`, `40px 48px 56px` padding).
  - **Paper Card (`.paper`):** `flex: 999 1 560px; max-width: 780px; padding: 40px 48px; gap: 14px`. Contains timestamp meta, borderless `.title-input`, top/bottom-bordered `.toolbar` (Bold, Italic, List, Quote), and borderless vertically resizable `.body-input` (`min-height: 420px`).
  - **Side Column (`.editor-side`):** `flex: 1 1 300px; max-width: 360px; gap: 20px`. Three `.side-card` (`padding: 20px`, `gap: 12px`) modules:
    1. **Mood:** vertical `.mood-list` radio rows with trailing checkmark.
    2. **Tags:** wrap list of removable tinted pills (`.tag-removable`) + text input.
    3. **Daily prompt:** compact header with `56×56` notebook illustration + `aria-live="polite"` prompt text + "Change prompt" `.link-btn`.

---

## 7. Components & Mood Scale

### 7.1 Interactive Components

| Component | Key Classes & Variants | States |
|---|---|---|
| Primary / Outline Button | `.btn`, `.btn-primary`, `.btn-outline`, `.btn-sm`, `.btn-lg`, `.btn-block` | Hover shifts `--brand` → `--brand-hover` or outline border `--control` → `--ink`; `:focus-visible` `3px` outline |
| Icon Button | `.icon-btn` (`40×40`, `9px` radius) | Hover border → `--ink` |
| Toolbar Button | `.tool-btn` (`40×40`, `8px` radius, borderless) | Hover bg → `--chip` |
| Text / Link Button | `.link-btn`, `.link`, `.link-sm` | Always underlined; hover shifts `--brand` → `--brand-hover` |
| Inputs & Selects | `.input`, `.select`, `.control` (leading icon / `.has-trailing` password toggle) | `1px solid --control`, `10px` radius; `#66746e` placeholder |
| Cards | `.card` (`24px`), `.side-card` (`20px`), `.paper` (`40px 48px`), `.prompt-card` (`32px`), `.entry-card` (`20px 24px`, `14px` radius) | `.entry-card:hover` border `--border` → `--control` |
| Tags & Stat Chips | `.tag` (`--chip`), `.tag-removable` (`--brand-tint` + `.tag-remove` `24×24`), `.chip-stat` (white, `--border`, pill) | `.tag-remove:hover` tinted overlay |
| Week Tracker | `.week` > 7× `.week-day` > `.week-dot` (`32×32` circle) | `.is-done` (`--brand` fill + white check), `.is-today` (white fill + `2px` `--accent`), `.is-future` (`2px dashed #a7b3ad`) |
| Mood Calendar | `.cal` table (`border-spacing: 6px`, cell height `56px` / `46px` mobile) | `.is-empty` (transparent), `.has-entry` (`#eef3f0`), `.is-today` (`2px solid --accent` + bold day num); 5× `6px` `.cal-dot` (`.on` = `--brand`, off = `#c2cdc7`) |
| Empty State | `.empty-state` (`32px 24px`, `1px dashed --control`, `14px` radius, centered `--muted`) | Toggled via `[hidden]` |

### 7.2 Mood Scale (1–5)

Both mood picker layouts (5-column `.mood-grid` tile on Home; vertical `.mood-list` row with checkmark on Editor) share native `<input type="radio" class="mood-input sr-only">` styling: checked state sets border `--brand`, background `--brand-tint`, `inset 0 0 0 1px var(--brand)`, and `font-weight: 600`.

| Value | Emoji | Legacy Label (Indonesian) | English Equivalent | Calendar Representation |
|---|---|---|---|---|
| `1` | 😞 | Berat | Heavy / Rough | 1 of 5 dots filled + `, mood <label>` (`.sr-only`) |
| `2` | 😕 | Kurang baik | Not great | 2 of 5 dots filled + `, mood <label>` (`.sr-only`) |
| `3` | 😐 | Biasa | Okay | 3 of 5 dots filled + `, mood <label>` (`.sr-only`) |
| `4` | 🙂 | Baik | Good | 4 of 5 dots filled + `, mood <label>` (`.sr-only`) |
| `5` | 😄 | Senang | Happy | 5 of 5 dots filled + `, mood <label>` (`.sr-only`) |

---

## 8. Interaction Patterns (`legacy/js/app.js`)

Each `init*` module activates progressively only when its target DOM node exists. `localStorage` access is wrapped in `try/catch` to handle private browsing or blocked storage gracefully.

- **Storage keys (prototype):**
  - `lembar:mood-hari-ini` — selected mood integer (`1`–`5`) from Home.
  - `lembar:draft` — JSON object `{ title, body, mood, tags }` from Editor.
- **Sign in:** Password visibility button toggles input `type` (`password` ↔ `text`), `aria-pressed`, and `#i-eye` ↔ `#i-eye-off`. Native HTML validation checks email format and `minlength="8"`.
- **Editor autosave:** Debounced **600 ms** on `input`/`change`. Status transitions: `Saving…` → `Saved automatically, HH.MM` (or an error notice if storage fails). Restores saved draft on load with `Draft restored`.
- **Editor keyboard UX:** Pressing `Enter` in `#judul` moves focus to `#isi` instead of submitting the form.
- **Tag input:** `Enter` or `,` adds a tag (trimmed, leading `#` stripped, lowercased, deduplicated, max **10** tags). Removing via `×` button returns focus to `#tag-input`; pressing `Backspace` on an empty input removes the last tag.
- **Markdown toolbar:** Applies `**...**` (bold), `_..._` (italic), `- ` line prefix (list), or `> ` line prefix (quote); places caret between markers if no text is selected, then dispatches a bubbling `input` event to trigger autosave.
- **Prompt switcher:** Cycles deterministically through 5 hardcoded reflection prompts inside an `aria-live="polite"` container.
- **Entries filtering:** Live client-side filter combining case-insensitive substring search (title, body snippet, tags), exact `data-mood` match, and space-delimited `data-tags` match. Toggles `.empty-state` and updates `.sr-only` `role="status"` count when any filter is active.
- **Mood calendar:** Weeks start on Monday (`(getDay() + 6) % 7`). Prev/next buttons shift months smoothly; cells expose screen-reader text for both mood and today state.

---

## 9. Responsive Breakpoints

| Breakpoint | Layout & Type Changes |
|---|---|
| `<= 1100px` | `.home-grid` and `.entries-layout` collapse from 2 columns to 1 column. |
| `<= 960px` | `.app` stacks into 1 column. `.sidebar` turns into a wrapping top header bar (`12px 20px`, bottom border): brand + auto-width `.btn-new` + avatar/sign-out (`.user-name` hidden) on row 1; horizontally scrollable `.nav` on row 2. `.main` padding shrinks to `28px 20px 40px`; `.page-title` → `36px`. |
| `<= 900px` | `.auth` split screen collapses to 1 column. `.auth-main` padding `28px 24px` (`gap: 32px`), `.auth-aside` padding `40px 24px`, `.auth-title` → `36px`, `.auth-prompt` → `32px`. |
| `<= 640px` | `.card` `20px`; `.prompt-card` `24px` (`.prompt-text` `26px`, `.prompt-art` `120×120`); `.entry-card` `16px` (`gap: 14px`, `.entry-date` `44px`, `.entry-day` `28px`); `.filters .select` `flex: 1 1 140px`; `.cal td` height `46px`; `.editor-bar` `12px 16px`; `.editor-layout` `20px 16px 40px`; `.paper` `24px 20px`; `.title-input` `32px`; `.body-input` `19px`. |

---

## 10. Motion & Accessibility

### 10.1 Motion
- Prototype uses native CSS transitions only: `0.15s` on `background-color`, `border-color`, and `color` (no JS animation library).
- Reduced motion is strictly respected: `@media (prefers-reduced-motion: reduce) { * { transition: none !important; } }`.
- Per the [PRD](PRD.md), subtle motion enhancements (e.g., AutoAnimate ~3.6 KB for tags/filter lists, or optional cross-document view transitions where supported) remain pending selection.

### 10.2 Accessibility Checklist (Implemented in `legacy/`)
- Skip link (`.skip-link`) targeting `<main id="main" tabindex="-1">` on every page.
- Proper landmark regions (`<header>`, `<nav>`, `<main>`, `<aside>`, `role="search"`).
- Distinct `3px` `:focus-visible` outlines (`--brand` on light surfaces, `--mint` on `--brand-dark`).
- Native `<input type="radio">` inside `role="radiogroup"` for keyboard arrow-key mood selection.
- Live announcements via `role="status"` (mood check-in, autosave status, filter match count) and `aria-live="polite"` (cycled prompt, calendar month heading).
- Semantic calendar `<table>` with `<th scope="col"><abbr>` and `.sr-only` descriptions — mood is never conveyed by color or dot count alone.
- Decorative illustrations use `alt=""`, meaningful illustration (`rain-window.png`) carries descriptive alt text, and SVG icons use `aria-hidden="true" focusable="false"`.

---

## 11. Known Gaps vs. PRD & Cleanup Notes

When evolving `legacy/` into the MVP app:

1. **Missing theme:** Dark mode palette and toggle are required for MVP but not present in `legacy/`.
2. **Missing screens:** Landing, Register, Forgot password, Entry detail, and Settings (export, delete account, optional streak toggle) have no designs yet; V2 adds Insights (mood statistics).
3. **Mobile-specific design:** CSS media queries handle narrow viewports, but dedicated mobile layouts have not been formally designed.
4. **Placeholder data & copy mismatches:**
   - `TODAY` is locked to `2026-11-21` in `legacy/js/app.js`; replace with `new Date()` once entries are dynamic.
   - `legacy/index.html` advertises "Export anytime" even though export is not yet implemented.
   - Prototype UI copy in `legacy/` is in Indonesian, while `README.md` and `PRD.md` are now in English — align UI locale strategy before MVP build.
5. **Minor prototype fixes:**
   - Promote the 6 hardcoded hex values and 1 `rgba` value (Section 2.2) into `:root` tokens.
   - Update `#toggle-sandi` `aria-label` dynamically alongside `aria-pressed` (or keep label static with clear screen-reader wording).
   - Wire entry card links on both Home and Entries to the future Entry detail view (currently Home links to `entri.html` and Entries links to `editor.html`).
