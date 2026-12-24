# PRD: Lembar (Journal Website)

| | |
|---|---|
| **Status** | Draft 0.1 |
| **Date** | December 4, 2026 |
| **Owner** | Niher |
| **Note** | "Lembar" (Indonesian for "Sheet") is a working name. "Rani" and all entry contents in the prototype are examples only. |

## 1. Summary

Lembar is a calm personal journal website. Users write daily entries, log their mood, add tags, and revisit past notes through a list view and calendar. The focus is on **frictionless writing** and **data that is safe and portable**.

## 2. Problem

- A blank page makes people unsure of what to write, causing the habit to stop.
- Common complaints about existing journaling apps include core features locked behind paywalls, failed syncs and fear of losing data, difficulty exporting, and intrusive notifications.
- Streak counts can motivate some people, but make others feel guilty when they miss a day.

> Source note: the points above come from blogs and reviews, some written by competitors. Treat them as directional insight, not confirmed data. No original user research has been conducted yet.

## 3. Goals and Non-Goals

**Goals**
1. Writing a single entry feels effortless: open, write, autosaved.
2. Past entries are easy to find (search, filter, calendar).
3. Data belongs to the user and can be exported at any time.
4. Calm atmosphere: no streak pressure, no pushy reminders.

**Non-goals (for the initial phase)**
- Social features or entry sharing.
- AI insights and end-to-end encryption.
- Native apps. A responsive web app is sufficient.

## 4. Target Users

Adults who want to journal regularly but are easily overwhelmed by complex tools. Detailed personas have not been created yet. Who the actual target user is depends on the scope decision in Section 10.

## 5. Product Principles

- **Calm:** soft palette, serif typography for the writing area, and subtle motion that respects the "reduce motion" setting.
- **Private:** entries are only visible after the user signs in.
- **Pressure-free:** streaks are optional and can be turned off. Missing a day is not penalized.
- **Accessible:** target WCAG 2.1 AA, keyboard navigable, and moods are not distinguished by color alone.

## 6. Feature Scope

This grouping is a recommendation, not the result of user research.

| Phase | Features |
|---|---|
| **MVP** (enough for daily personal use) | Register and sign in · Editor (automatic date, optional title, plain text/Markdown, **autosave**) · 1–5 mood scale and tags · Entry list and calendar · Edit and delete · Search (text, tag, date) · Markdown/JSON export · Dark mode and responsive layout |
| **V2** (reasons to come back) | Daily prompts · "A year ago" (On this day) · Mood statistics and optional streaks · Reminders (careful not to become intrusive) · Photo uploads · PIN/lock · Multiple journals |
| **Later** | End-to-end encryption (risk of lost keys) · AI reflections · Voice to text · Import from other apps · Offline PWA |

## 7. User Flows

1. **New user:** Landing → Register → brief onboarding (writing goal, optional reminder) → first entry with a prompt → Home.
2. **Daily:** Home (have I written today? + prompt) → Editor → pick mood and tags → Save → Home.
3. **Reviewing:** Entries (list or calendar) → search/filter → open entry → edit or delete. In V2: A year ago and mood statistics.
4. **Data:** Settings → export data or delete account.

## 8. Page Map and Status

| Page | Phase | Prototype Status |
|---|---|---|
| Sign in | MVP | Exists (no real authentication) |
| Home | MVP | Exists (selected mood saved in browser) |
| Editor | MVP | Exists (autosaves to `localStorage`, tags, Markdown toolbar) |
| Entries (list + calendar) | MVP | Exists (search, filter, month navigation; sample data) |
| Landing | MVP | Not built yet |
| Register, Forgot password | MVP | Not built yet (links still point to `#`) |
| Entry detail | MVP | Not built yet |
| Settings (export, delete account, streaks) | MVP | Not built yet |
| Insights (mood statistics) | V2 | Not built yet |

The prototype consists of four static HTML pages with a single plain CSS file and a single plain JS file. All entry data is still sample data, and export does not exist yet, even though the Sign in page already mentions it as a benefit.

## 9. Non-Functional Requirements

- **Privacy and security:** entries are accessible only to their owner, connections are encrypted (HTTPS), passwords are hashed, and deleting an account deletes its data.
- **Data reliability:** autosave must never lose writing, including when the connection drops. This is a top complaint in similar apps, so it deserves thorough testing.
- **Accessibility:** see Section 5. The prototype already uses skip links, landmarks, and native radio inputs for mood selection.
- **Performance:** lightweight pages. Core motion can be handled with native CSS (0 KB); AutoAnimate (~3.6 KB) is optional for tags and filtered results. Motion or GSAP should only be used if a specific feel is desired.
- **Responsive layout and dark mode:** both are in MVP scope. The prototype already includes CSS rules for narrow screens, but dedicated mobile designs have not been created yet. Dark mode does not exist yet, either in design or on the site.
- **Browser support:** latest versions of Chrome, Edge, Safari, and Firefox. Cross-document view transitions are not yet supported in Firefox, so they must remain an optional enhancement.

## 10. Open Decisions and Risks

| Decision / Risk | Options | Suggested Default |
|---|---|---|
| **Project scope** | Personal use, portfolio project, or public release. **Unanswered**, and this determines the size of the effort. | Decide first. |
| **Storage** | Server with login (cross-device sync) or local-only (more private, no sync). | Server with authentication for MVP. |
| **Streaks** | Included or omitted. | Optional, can be turned off. |
| **AI** | Automated reflections or summaries. | Defer until MVP is running (cost and privacy risks). |
| **End-to-end encryption** | User holds the key; if lost, data is permanently lost. | Later phase. |
| **MVP stack** | Not chosen yet. Depends on the storage decision. | Decide after Storage. |

## 11. Phases

1. **Prototype** (completed): 4-screen design, 4-page static site, animation demo lab.
2. **Choose motion direction:** waiting for Niher to select an animation demo, then apply it across all four pages.
3. **MVP:** authentication, real storage, missing pages, export.
4. **V2:** dynamic daily prompts, A year ago, Insights, photos, app lock.

## 12. Success Metrics (Proposed, Not Yet Agreed)

Target numbers are intentionally left blank. Define them once scope is clear.

- Users write their first entry during their first session.
- No reports of lost writing.
- Exports accurately include all entries.
- Core pages pass automated accessibility checks with zero violations.
