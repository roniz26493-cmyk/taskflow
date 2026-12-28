# Requirements

Status legend: ✅ done · ⚠️ partial · ❌ not started

## Sources
- **txt** – `kosta-instructions.txt` (instructor, Hebrew/English)
- **PDF** – `Trello (1).pdf` (instructor, 2 pages, Hebrew; English below is a translation)
- **Verbal** – instructor feedback at the latest meeting, as reported by the developer

The source documents are kept outside the repository.

## Tiers
- **W** – written instructor requirement. Mandatory.
- **V** – verbal instructor feedback. Mandatory in direction; scope needs developer approval.
- **C** – committed product scope. High priority. Instructor status unconfirmed.
- **G** – product goal.
- **O** – optional enhancement. Only with developer approval.

## W – Written instructor requirements
- **W1** Learn the data model; build JSON demo data — txt l.1; PDF p.2 — ✅ `src/data/board.json`
- **W2** App skeleton: clean project, store, services (asyncLocal, boardService), Redux actions and reducers — txt l.2; PDF p.2 — ✅
- **W3** CSS skeleton: full folder structure; import fonts, variables, colors, images — txt l.3; PDF p.2 — ⚠️ fonts not imported (`setup/typography.css` has only commented placeholders)
- **W4** CRUD on tasks and groups — txt l.4 — ✅
- **W5** Routable Board Details, Board header, Group list, Task list, Task preview — txt l.9–13 — ✅
- **W6** Full CRUDL on groups and tasks — txt l.14 — ✅
- **W7** Drag and drop — txt l.15 — ✅
- **W8** Main routes defined, pages rendered, component files — PDF p.2 — ✅
- **W9** Remove unneeded starter content — PDF p.2 — ⚠️ starter leftovers remain: unused images in `public/img/`, `count` in `user.reducer.js`, `ImgUploader.jsx`
- **W10** Unique name and logo — PDF p.2 — ✅ TaskFlow, `public/img/logo.svg`
- **W11** Rich demo board simulating a real dev project (tasks, members, statuses, dates, variety); also the final presentation data — PDF p.1 — ⚠️ no checklists, images, attachments or done status (see C1–C5)
- **W12** Same actions available from the task preview quick-edit pencil — PDF p.1 — ⚠️ quick edit has title, labels, due date only (see C6)

PDF process items (shared Trello account, team work division, team GitHub access) do not apply: the project is developed independently.

## V – Verbal instructor feedback
- **V1** Add more functionality — ❌
- **V2** Improve the visual design; it currently looks AI-generated — ❌
- **V3** Improve the design before "connecting the controllers" — meaning **unconfirmed**; do not base architectural decisions on any interpretation
- **V4** Adapt the app to mobile — ❌
- **V5** Implement authentication — ❌ (starter local login/signup exists; not secure)

## C – Committed product scope (from PDF p.1; instructor status unconfirmed)
- **C1** Checklists with progress indicators — ❌
- **C2** Card covers and images — ❌
- **C3** Attachments and links — ❌
- **C4** Due-date completion status — ❌
- **C5** Rich, varied demo data covering all card features — ⚠️ 3 boards, 19 cards; members, labels and dates only
- **C6** Quick edit consistent with card details — ⚠️

## G – Product goals
- **G1** Pixel-perfect Trello design (major goal) — ❌
- **G2** Professional, non-generic UI/UX — ❌
- **G3** Responsive desktop and mobile layouts — ❌ (related to V4)
- **G4** Original product features after the core experience is polished — ❌
- **G5** Real Express backend, MongoDB persistence, secure authentication and authorization, full frontend/backend integration, deployment preparation — ❌ committed for the 2027-01-03 deadline (related to V5; contract in `docs/API.md`)

## O – Optional enhancements
- None yet.
