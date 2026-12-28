# TaskFlow — Project Instructions

TaskFlow is a Trello clone built independently as a Fullstack Coding Academy graduation project.

## Priorities
When requirements conflict, this order wins (tiers defined in `docs/REQUIREMENTS.md`):
1. **W** – written instructor requirements (mandatory)
2. **V** – verbal instructor feedback
3. **C** – committed product scope (instructor status unconfirmed)
4. **G** – product goals (pixel-perfect Trello design, responsive, original features, later backend and auth)
5. **O** – optional enhancements (only with approval)

On any conflict, explain the trade-offs and ask for approval before proceeding.
Never present an unconfirmed requirement or assumption as a confirmed instructor requirement.

## Doc map (read on demand)
- `docs/REQUIREMENTS.md` – requirements with IDs, sources and status
- `docs/TECH_SPEC.md` – architecture, data model, storage, drag and drop
- `docs/API.md` – API contract and shared data model (frontend ↔ backend)
- `docs/DESIGN.md` – design goals, tokens, breakpoints, screen specs
- `docs/DECISIONS.md` – decision log
- `docs/PROGRESS.md` – deadline, milestones, known issues, open questions
- `docs/INSTRUCTOR_QA.md` – instructor Q&A (learning and presentation reference)
- `PROJECT_HANDOVER.md` – frozen snapshot as of commit `6da247d`; do not edit. The docs above are the source of truth.
- Instructor source documents are kept outside the repository. Never copy them into it.

## Development rules
- Preserve the existing course architecture (Component → Action → Service → Storage) and data model.
- Inspect existing code before implementing changes.
- Do not rebuild the project from scratch.
- Follow existing React, Redux and service patterns.
- Use `var` instead of `let`, following the course conventions.
- Keep code simple, readable and explainable by a junior developer.
- Professional design and richer features must not add unnecessary architectural complexity.
- Avoid unnecessary dependencies and abstractions. Reuse existing components and utilities.

## Safety and Git
- Work on the `ai-development` branch.
- Never modify `main`.
- Never delete the original repository.
- Never use destructive Git commands.
- Never run `npm audit fix` without explicit approval.
- Ask before installing dependencies or making major architectural changes.
- Local commits to `ai-development` are allowed after the milestone's verification and independent review pass.
- Never push or merge into `main` without approval. Never install dependencies without approval.

## Agents
- **Lead (main session):** frontend development, integration, shared files (`docs/`, `CLAUDE.md`, `src/data/board.json`, data model) and commits on `ai-development`.
- **`ui-designer`** (read-only, Sonnet): design analysis; proposes `docs/DESIGN.md` changes.
- **`code-reviewer`** (read-only, Sonnet): independent background review of every milestone that changes code.
- **Backend agent** (Sonnet, isolated worktree): edits only `backend/` and follows `docs/API.md` exactly. Contract changes go through the lead.
- Subagents use Sonnet to conserve usage.

## Milestone workflow (mandatory)
1. **Plan** – requirement IDs, files, acceptance criteria. Routine decisions are made independently; ask the developer only about requirements, security, architecture or material uncertainty.
2. **Design review** – UI milestones: follow `docs/DESIGN.md`; `ui-designer` for new screens.
3. **Implement** – small steps.
4. **Verify** – proportional to the change:
   - Docs only: check links, file references and consistency.
   - Code: `npm run lint` and `npm run build`, plus browser tests of the changed features.
   - Storage or data model changes: also test with fresh and older (legacy) localStorage data.
   - UI changes: also check desktop and mobile widths.
5. **Independent review** – code changes: `code-reviewer`. Fix each finding or log it in `docs/PROGRESS.md`.
6. **Update docs** – run the `update-docs` skill. Mandatory for every milestone.
7. **Commit and continue** – commit locally, then start the next milestone. Report blockers immediately; report progress concisely (features, files, tests, issues).

## Communication
- Communicate in English. Keep reports concise.
- Distinguish verified facts from assumptions and proposals.
- Ask when requirements are unclear instead of making significant decisions independently.
