# Decisions

Append-only. Format: ID · date · decision — reason.

- **D-001** · 2026-12-27 · One board document contains its groups and tasks — one read renders a board; maps to one MongoDB document later.
- **D-002** · 2026-12-27 · `@hello-pangea/dnd` for drag and drop — maintained `react-beautiful-dnd` fork, React 18, keyboard support.
- **D-003** · 2026-12-27 · Optimistic updates for edits, deletes and moves; adds wait for the save — instant UI without temporary ids.
- **D-004** · 2026-12-27 · Write queue in the board service — prevents fast changes overwriting each other.
- **D-005** · 2026-12-27 · Versioned demo seeding with legacy migration — older saved data is upgraded, never lost.
- **D-006** · 2026-12-28 · Written instructor requirements take priority over all other goals; conflicts are explained and approved by the developer — graduation requirements.
- **D-007** · 2026-12-28 · Keep the course architecture, `var` and junior-level simplicity — instructor conventions; design and features must not add unnecessary complexity.
- **D-008** · 2026-12-28 · PDF p.1 card features (C1–C6) are committed scope, but their instructor status is marked unconfirmed — the PDF describes them as demo-data guidance.
- **D-009** · 2026-12-28 · Requirements are tracked by ID and completed milestones, not percentages — percentages were arbitrary.
- **D-010** · 2026-12-28 · Documentation split into `docs/`; `PROJECT_HANDOVER.md` kept as a frozen snapshot; instructor Q&A kept separately — avoid duplication, keep a presentation reference.
- **D-011** · 2026-12-28 · One writing agent, read-only `ui-designer` and `code-reviewer`, no worktrees — solo project; keep the workflow simple.
- **D-012** · 2026-12-28 · Verification is proportional to the change; `update-docs` is mandatory for every milestone — avoid unnecessary tests while keeping docs current.
- **D-013** · 2026-12-28 · The meaning of "connecting the controllers" (V3) stays unconfirmed; no architectural decisions are based on it.
- **D-014** · 2026-12-28 · Instructor source documents stay outside the repository.
- **D-015** · 2026-12-28 · Hard deadline 2027-01-03; full scope includes backend, MongoDB, secure auth, integration and deployment prep — developer decision. Supersedes "later stage" for G5.
- **D-016** · 2026-12-28 · Coordinated agents: lead (frontend + integration), `ui-designer`, background `code-reviewer`, backend agent in an isolated worktree; subagents on Sonnet. Supersedes D-011.
- **D-017** · 2026-12-28 · Automatic local commits to `ai-development` after verification and review pass; push, dependency installs, major architecture and destructive operations still need approval — reduce approval stops.
- **D-018** · 2026-12-28 · Whole-board `PUT` for group and task changes; the frontend reuses its pure helpers — keeps the backend simple and the remote service identical in shape to the local one.
- **D-019** · 2026-12-28 · Card fields `dueComplete`, `checklists`, `cover`, `attachments`; images and attachments stored as URLs — Trello-like, no upload infrastructure needed.
- **D-020** · 2026-12-28 · Backend in `backend/` in this repo; backend agent works on branch `ai-backend` in an isolated worktree; the lead merges it into `ai-development` locally after tests and review (never into `main`) — one repo to deploy.
- **D-021** · 2026-12-28 · Backend dependencies approved (in `backend/` only): express, mongodb, bcrypt, cryptr, cookie-parser, cors, dotenv; dev: mongodb-memory-server — course-style stack; tests without a hosted DB.
- **D-022** · 2026-12-28 · MongoDB Atlas free tier for development and deployment; the developer puts the URI in `backend/.env` (never committed). In-memory MongoDB until then.
- **D-023** · 2026-12-28 · Removed `git push *` and `npm install *` from the global auto-allow list — pushes and installs must prompt.
- **D-024** · 2026-12-28 · Vite dev server proxies `/api` to the backend; the frontend always calls `/api` — one origin in dev and production, no CORS or cookie host problems.
- **D-025** · 2026-12-28 · Production builds use the remote services; `npm run dev` stays local, `npm run dev:remote` uses the backend — frontend work does not need a database.
- **D-026** · 2026-12-28 · Starter user picker replaced by username/password login and signup; `ImgUploader` (instructor's Cloudinary test account) removed; avatars use initials — security and no third-party upload account.
- **D-027** · 2026-12-28 · Sockets disabled until real-time updates are approved (O); `backend/scripts/dev-memory.js` for database-free development.
- **D-028** · 2026-12-28 · V1 "more functionality" first covered by core Trello features: board filter and board sharing (members) — useful with real users, no new architecture. Original features (G4) still need approval.
- **D-029** · 2026-12-28 · Card dragging is disabled while a filter is active — drop positions of a filtered list do not match the saved list.
- **D-030** · 2026-12-28 · Deploy on Render (one web service, `render.yaml`) with MongoDB Atlas; the developer configures the credentials — backend serves the built app, one origin.
