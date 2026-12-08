# Sheet: a journal site prototype

Four static HTML pages. No build step and no dependencies. Just open `index.html` directly in the browser.

```
index.html      Sign in (landing page)
beranda.html    Home: daily prompt, mood check in, this week
editor.html     Entry editor: title, body, mood, tags, prompt
entri.html      Entry list with search and filter, plus a mood calendar
css/style.css   A single stylesheet for all pages (color tokens live in :root)
js/app.js       Interactions in vanilla JS, each feature activates only when its element exists
img/            PNG illustrations (2x) and the favicon
```

Flow: `index` then `beranda` then `editor` then `entri`. The "Sign out" button returns to `index`.

## What works

- **Sign in**: show and hide password button. Built in browser validation: a valid email and a password of at least 8 characters, then continue to Home. There is no authentication yet.
- **Home**: pick today's mood, saved in `localStorage`.
- **Editor**: autosave to `localStorage` after a 600 ms pause, tags with Enter or comma (remove with the button or Backspace, up to 10), a Markdown toolbar (bold, italic, list, quote), and a "Change prompt" button.
- **Entries**: search, mood and tag filters, and a mood calendar with month navigation.

## What is still a placeholder

- All data (five entries, the calendar moods, the name "Rani") is hardcoded in the HTML and `js/app.js`. "Today" is locked to **21 November 2026** so it matches the sample data. Replace `TODAY` in `app.js` with `new Date()` once the data is dynamic.
- The editor draft is only saved in this browser. To start over, clear the site data (the keys `lembar:draft` and `lembar:mood-hari-ini`).
- The **Settings**, "Register", and "Forgot password" pages are not built yet (their links point to `#`).
- The text on the right side of the Sign in page ("Export anytime", "Saved automatically") describes planned features. Export does not exist yet.
- The Inter and Newsreader fonts are loaded from Google Fonts. Without internet, the browser falls back to system fonts.

## Accessibility notes

Skip to content links, landmarks on every page, real radio inputs for the mood picker (usable with the arrow keys), save status and filter results announced through `role="status"`, a calendar built as a table with helper text for screen readers, and respect for `prefers-reduced-motion`.
