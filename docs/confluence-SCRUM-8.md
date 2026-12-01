# Paste-ready content for SCRUM-8 closure

Published: Section A is live as Confluence page 43876353 (https://ruchikajoshi88.atlassian.net/wiki/spaces/Documentat1/pages/43876353/SCRUM-8+Tour+Booking+Summary+Interface+Delivery+Record), updated to version 2 after PR #2. Jira comments 10002, 10003 and 10004 are posted.

## A. Confluence (space Documentat1)

Source text for the page "SCRUM-8 Tour Booking & Summary Interface: Delivery Record" (the published page is a longer version of this). Related pages: SCRUM-8 Plan 1 (42303489) and SCRUM-8 Design 1 (42336257).

---

**Summary.** A React (Vite) web UI and Express API backed by SQLite. Users create tour bookings, see them listed newest first, and download a demo brochure PDF.

**Release.** PR #1 (https://github.com/ruchikajoshi88-source/RuchikaJoshi_Capstone_CodeMie/pull/1) merged into main as 6a2c852 on 2026-12-01. Branch feature/SCRUM-8. Feature commits f524301, cb11545; branch tip 69a92b6.

**Architecture.**
- Web: web/ (React, Vite). Dev server on 5174, proxies /api to 5173.
- API: api/ (Express, zod, better-sqlite3). Port 5173. After `npm run build`, `npm start` serves web/dist and /api from one origin.
- SQLite file: api/data.sqlite3 (override with DB_PATH). Table `bookings`: id, fullName, email, phone, tourId, tourName, people, travelDate, notes, created_at; index on (created_at DESC, id DESC).

**API.** GET /api/bookings (200, newest first); POST /api/bookings (201, 400 on invalid payload); GET /api/health. Responses use `created_at`.

**UI.** Download Brochure card saves tour-brochure.pdf; `?simulate_error=true` shows "Unable to generate brochure (demo)". Right column order: Tour Summary, Download Brochure, Support; columns stack on mobile.

**Acceptance criteria.**

| AC | Result |
|---|---|
| AC1 persistence, ordering | Met |
| AC2 brochure, failure path, error clears | Met |
| AC3 data-testid hooks | Met on main (all 14 ids match the spec; PR #2, 40b8581) |
| AC4 README | Met on main (SQLite location added; PR #2, 40b8581) |

**QA.** Reported 19/19 (API 5, web unit 6, Playwright 8). Build and lint clean.

**Known limitations.** Open CORS, no auth, in-browser PDF, chromium-only e2e, no CI.

---

## B. Jira closure comment on SCRUM-8

```
SDLC closure for SCRUM-8.
Development: branch feature/SCRUM-8, commits f524301, cb11545 (tip 69a92b6).
Release: PR #1 merged to main, merge commit 6a2c852.
QA: reported 19/19 (API 5, web unit 6, Playwright 8); build and lint clean.
AC1 met. AC2 met. AC3 and AC4 were gaps at the PR #1 merge; both are fixed on main in PR #2, merge commit 40b8581 (14 data-testid ids match the spec, README documents api/data.sqlite3). Lint, build, unit and 8 e2e tests passed on the branch before merge.
Open items: confirm code review on PR #1.
Details: docs/SCRUM-8-closure.md.
```

## C. Jira transition

SCRUM-8 is Done (transition 41, applied in the release stage). No reopen needed: AC1-AC4 are met on main.
