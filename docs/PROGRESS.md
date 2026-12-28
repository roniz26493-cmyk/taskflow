# Progress

- **Hard deadline:** Sunday 2027-01-03
- **Target:** fully integrated working app by Friday 2027-01-01; Sat–Sun for stabilization, deployment, architecture study and presentation
- **Current milestone:** review of the current app (developer), then regression and M7

## Milestones
Lane L = lead session (frontend, integration). Lane B = backend agent (worktree).

- **M0** Docs, agent workflow, API contract — done
- **M1** (L, Mon) Starter cleanup (W9), card model fields + demo data (C5) — done
- **M2** (L, Mon) Design foundation: font (W3), tokens, header, board index, board page (G1, G2, V2) — done
- **M3** (L, Mon) Card features: due complete (C4), checklists (C1), covers (C2), attachments and links (C3), quick edit parity (C6) — done
- **M4** (L) Responsive mobile layout (V4, G3) — CSS done with M2/M3; device check of touch drag and drop pending
- **B1** (B, Mon) Express server, MongoDB, auth with bcrypt and httpOnly cookie, users, boards with authorization, seed data (V5, G5) — done, merged
- **M5** (L, Mon) Integration: `board.service.remote.js`, auth UI, `/api` proxy, end-to-end tests — done (Atlas URI pending)
- **M6** (L, Mon) More functionality (V1): board filter, board sharing — done; full regression pass still to do
- **M7** (Sat–Sun) Deployment, stabilization, presentation prep — prepared: `render.yaml`, steps in `backend/README.md`, production mode checked locally; not deployed

## Done log
Milestone · date · commit · checks.

- Pre-workflow development (W1–W8, W10; board management) · 2026-12-27 · `8ed65bd`…`94d823e` · lint, build, browser tests (see `PROJECT_HANDOVER.md` §10)
- Handover documentation · 2026-12-27 · `6da247d` · –
- M0 docs and workflow · 2026-12-28 · `eb27e26`, `ec201ab` · links and references checked
- M1 cleanup, card fields, demo data v2 · 2026-12-28 · `5290c57` · lint, build, upgrade tests (fresh, v0, v1 with deleted demo board, empty v1), board + modal render without console errors
- B1 backend · 2026-12-28 · merge `d967758` · 24 backend tests; two independent security reviews, all findings fixed
- M2+M3 design and card features · 2026-12-28 · see git log · lint, build, browser tests (board index, board, card details, checklist/attachment/cover/due-complete/quick edit flows, persistence, 375px layouts)

- M5 integration · 2026-12-28 · see git log · lint, build, 24 backend tests, browser end-to-end on in-memory MongoDB (login errors, httpOnly cookie, boards, cards, checklist, rename, star, create board, logout, signup validation, 403 on another user's board), local mode smoke test

- M6 board filter and sharing · 2026-12-28 · see git log · lint, build, browser test on the backend (keyword and due filters, clear, add/remove member saved on the server)

## Known issues
- `npm audit` reports vulnerabilities in starter dependencies; `npm audit fix` not run (needs approval).
- Every local storage call waits 500 ms (simulated server).
- Long lists scroll the whole board, not the list (drag-and-drop constraint).
- Board menu "•••" does not toggle closed when clicked again.
- List headers are announced as buttons (drag handle).
- Mixed line endings: starter files CRLF, newer files LF.
- `isStarred` is stored per board, not per user (kept to preserve the data model).
- Browsers with saved v1 demo boards keep them; the new demo data appears only on fresh storage (or in the MongoDB seed).
- Backend agent worktree lives in `.claude/worktrees/` (ignored by Git and ESLint); can be removed after B1.
- Design is based on memory of Trello's current UI, not screenshots (G1 unverified).
- Touch drag and drop on a real phone not tested.
- Google Fonts needs a network connection (falls back to the system font).
- Cards cannot be dragged while a board filter is on (positions would not match the full list).
- Image covers and attachments use external URLs (picsum.photos in demo data); no file upload.

## Blockers and open questions
- Developer configures MongoDB Atlas (`backend/.env` locally, `MONGO_URL` on Render). Backend tests use in-memory MongoDB.
- Next (developer-led): inspect the app, compare with real Trello screenshots, final regression tests. No feature changes until then.
- Keep the backend worktree and the `ai-backend` / `worktree-agent-*` branches until the app is verified and backed up.
- Trello reference screenshots for pixel-perfect design are not available yet.
- Meaning of "connecting the controllers" (V3) – unconfirmed.
