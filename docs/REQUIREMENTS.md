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
- **W3** CSS skeleton: full folder structure; import fonts, variables, colors, images — txt l.3; PDF p.2 — ✅ Inter (Google Fonts link in `index.html`), tokens in `setup/var.css`
- **W4** CRUD on tasks and groups — txt l.4 — ✅
- **W5** Routable Board Details, Board header, Group list, Task list, Task preview — txt l.9–13 — ✅
- **W6** Full CRUDL on groups and tasks — txt l.14 — ✅
- **W7** Drag and drop — txt l.15 — ✅
- **W8** Main routes defined, pages rendered, component files — PDF p.2 — ✅
- **W9** Remove unneeded starter content — PDF p.2 — ✅ removed starter README, images, counter, global button style, sample layouts, palette, `ImgUploader`/`upload.service` and the `score` field in the user services (`score` remains only in the unused starter `UserDetails` page and user reducer)
- **W10** Unique name and logo — PDF p.2 — ✅ TaskFlow, `public/img/logo.svg`
- **W11** Rich demo board simulating a real dev project (tasks, members, statuses, dates, variety); also the final presentation data — PDF p.1 — ✅ (C1–C5)
- **W12** Same actions available from the task preview quick-edit pencil — PDF p.1 — ✅ quick edit: title, labels, members, due date + complete, cover color

PDF process items (shared Trello account, team work division, team GitHub access) do not apply: the project is developed independently.

## V – Verbal instructor feedback
- **V1** Add more functionality — ⚠️ added: card checklists, covers, attachments, due completion (C1–C4), board filter (keyword, members, labels, due), board sharing (add/remove members), star from the board list. More can follow
- **V2** Improve the visual design; it currently looks AI-generated — ⚠️ M2 restyle done; verify against Trello screenshots
- **V3** Improve the design before "connecting the controllers" — meaning **unconfirmed**; do not base architectural decisions on any interpretation
- **V4** Adapt the app to mobile — ⚠️ layouts at ≤ 750px done (board list, board, card details); touch drag and drop not verified on a device
- **V5** Implement authentication — ✅ signup/login/logout pages, bcrypt, httpOnly cookie, board authorization; tested end to end

## C – Committed product scope (from PDF p.1; instructor status unconfirmed)
- **C1** Checklists with progress indicators — ✅ `TaskChecklists.jsx`; preview badge done/total
- **C2** Card covers and images — ✅ color or image (URL / image attachment)
- **C3** Attachments and links — ✅ `TaskAttachments.jsx`; http(s) URLs only; no file upload
- **C4** Due-date completion status — ✅ complete / overdue / due soon
- **C5** Rich, varied demo data covering all card features — ✅ data: 3 boards, 35 cards (PDF-style lists on b101; checklists 0%/partial/100%, color and image covers, links and image attachments, completed dates). UI for the new fields: M3
- **C6** Quick edit consistent with card details — ✅ (see W12)

## G – Product goals
- **G1** Pixel-perfect Trello design (major goal) — ⚠️ restyled from memory of Trello's current design; not yet compared with screenshots
- **G2** Professional, non-generic UI/UX — ⚠️ see G1
- **G3** Responsive desktop and mobile layouts — ⚠️ (see V4)
- **G4** Original product features after the core experience is polished — ❌
- **G5** Real Express backend, MongoDB persistence, secure authentication and authorization, full frontend/backend integration, deployment preparation — ⚠️ backend and integration done (24 backend tests, end-to-end browser test on in-memory MongoDB); Atlas connection and deployment (M7) pending; committed for the 2027-01-03 deadline (related to V5; contract in `docs/API.md`)

## O – Optional enhancements
- None yet.
