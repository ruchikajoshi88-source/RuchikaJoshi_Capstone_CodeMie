# SCRUM-8 Booking history persistence and downloadable itinerary brochure: SDLC closure and traceability

Closure date: 2026-12-01. AC3 and AC4 fixes merged to main in PR #2 (merge commit 40b8581).

## 1. Stage summary

| Stage | Result | Evidence |
|---|---|---|
| Development | Complete | Branch `feature/SCRUM-8`, 19 commits ahead of base 16f983b. Feature commits f524301 (created_at schema, INSERT, same-origin serving, brochure card layout, tests) and cb11545 (Playwright e2e). Branch tip 69a92b6 is a .gitignore chore. |
| Code review | Reported complete by the requester | Not evidenced in the repo or Jira. Confirm on PR #1. |
| QA | Reported 19/19 (5 API, 6 web unit, 8 Playwright) | Re-checked 2026-12-01: web unit tests (2 files) pass and lint is clean. API and Playwright counts were not re-run in this pass. |
| Release | Merged | PR #1 merged into main, merge commit 6a2c852 (28 files, +8301/-1). Jira comment 10000 posted. |
| Jira | Done | Transitioned To Do -> Done during the release stage. Labels `documented` and `released` are set. Closure comments 10001 and 10002 are posted (10002 lists PR, commits and tests but not the AC3/AC4 gaps). See section 2: AC3 and AC4 are not fully met. |
| Documentation | This file and `docs/confluence-SCRUM-8.md` | Confluence page published: https://ruchikajoshi88.atlassian.net/wiki/spaces/Documentat1/pages/43876353/SCRUM-8+Tour+Booking+Summary+Interface+Delivery+Record (page 43876353, version 2). |

## 2. Acceptance criteria (from Jira SCRUM-8)

| AC | Result | Evidence |
|---|---|---|
| AC1 persistence across reloads, newest-first ordering | Met | POST returns 201, GET returns 200 ordered `created_at DESC, id DESC`. api/test/bookings.test.js; e2e "survives a page reload" and ordering tests. |
| AC2 brochure download, simulated failure, error clears | Met | `tour-brochure.pdf`, helper "Demo file generated in-browser", `?simulate_error=true` shows "Unable to generate brochure (demo)" and hides the helper. DownloadBrochureCard.test.jsx; e2e brochure tests. |
| AC3 required data-testid hooks | Met | All 14 ids match the Jira spec on main (PR #2, 40b8581). Unit and e2e tests updated; lint, build, unit and 8 e2e tests passed on the branch before merge, not re-run on main. |
| AC4 README documents start, GET/POST /api/bookings, SQLite location | Met | On main (PR #2, 40b8581). README now has a "SQLite location" section (`api/data.sqlite3`, override with `DB_PATH`); typos and `--workspace` flag fixed. |

AC3 was originally not met: 11 of 14 ids differed from the Jira spec (e.g. `select-tour` vs `tour-select`). PR #2 (commit 3943b4b, merge 40b8581) renamed them in components, unit tests, e2e spec and README.

## 3. Traceability

Requirement -> code -> tests -> commit/PR -> docs

- Persistence and API: api/src/{db,server}.js -> api/test/bookings.test.js, e2e API tests -> f524301 -> PR #1 -> README "Persistence", "API endpoints"
- Brochure card: web/src/components/DownloadBrochureCard.jsx -> its unit test, e2e brochure tests -> f524301 -> PR #1 -> README "Download Brochure"
- Layout and test ids: web/src/App.jsx, styles.css -> e2e layout and kebab-case tests -> f524301, cb11545 -> PR #1 -> README "Test Ids"
- E2E harness: playwright.config.js, e2e/ -> 8 specs -> cb11545 -> PR #1 -> README "Tests"

## 4. How to run

```
npm install
npm run build        # required before e2e (web/dist)
npm test             # api + web unit
npm run test:e2e     # Playwright, requires build
npm run lint
npm start            # serves UI + API on http://localhost:5173
```

## 5. Findings

1. AC3 ids and AC4 README gap: fixed and merged to main in PR #2.
2. README typos and the `--workspace` flag: fixed in the same PR.
4. Jira open question not resolved: API responses return `created_at` (snake_case), not `createdAt`.
5. The "11 verified behaviors" from QA are not the same as Jira's 4 ACs (7 scenarios). Do not read "11/11" as ACs.
6. `.mcp.json` holds an Atlassian API token. It is gitignored and was never committed. Rotate it if it was shared.
7. `api/data.sqlite3` and docs/codemie analytics JSON are local artifacts, not part of the story.

## 6. Open items and risks

- `.claude/` is still untracked and not committed.
- SCRUM-8 stays Done. AC1-AC4 are all met on main.
- Code review sign-off is not evidenced; confirm on PR #1.
- Open CORS, no auth, in-browser PDF, chromium-only e2e, no CI workflow. Acceptable for a demo only.
