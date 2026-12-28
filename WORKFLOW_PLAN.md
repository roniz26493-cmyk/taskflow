# TaskFlow – Documentation and Agent Workflow Plan

Status: **Approved 2026-12-28 with adjustments; implemented in M0.** The living versions are `CLAUDE.md` and `docs/`. This file is kept as the planning record.
Date: 2026-12-28 · Branch: `ai-development`

---

## 1. Documentation structure

Only `CLAUDE.md` loads automatically. All other docs are read on demand.

- **`CLAUDE.md`** – always loaded, ≤ ~80 lines
  - Project summary and priority order: written requirements > verbal feedback > committed scope > product goals > optional
  - Conventions (`var`, course architecture, code a junior developer can explain) and Git safety
  - Short agent rules and milestone workflow
  - Doc map: which file to read for which task
- **`README.md`**
  - Replaces the starter text: short intro, how to run, links to the docs
- **`docs/REQUIREMENTS.md`**
  - Sources: `kosta-instructions.txt` and `Trello (1).pdf` (kept outside the repo), verbal feedback
  - Each requirement: ID, tier, instructor status, priority, status, one-line acceptance criterion, source
- **`docs/TECH_SPEC.md`**
  - Living technical rules only: data model, architecture flow, storage keys, migration rule, drag-and-drop constraints
  - Condensed from `PROJECT_HANDOVER.md` §4–8 (~150 lines, no code copies)
- **`docs/DESIGN.md`**
  - Pixel-perfect Trello goal and an anti-generic-design checklist
  - Design tokens, typography, breakpoints
  - Per-screen specs with acceptance criteria
  - Index of reference screenshots
- **`docs/DECISIONS.md`**
  - Append-only log; each entry 3–4 lines: ID, date, decision, reason
- **`docs/PROGRESS.md`**
  - Deadline (empty until provided), current milestone, milestone list with status
  - Done log: one line per milestone (commit, date, checks passed)
  - Known issues and open questions
  - No completion percentages
- **`docs/INSTRUCTOR_QA.md`**
  - The Q&A from `PROJECT_HANDOVER.md` §13, kept as a learning and presentation reference
- **`PROJECT_HANDOVER.md`**
  - Left untouched; the doc map labels it a frozen snapshot as of `6da247d`
  - The new docs become the source of truth

---

## 2. Requirement tiers and IDs (content of `docs/REQUIREMENTS.md`)

### W – Written instructor requirements (mandatory)

Sources: `kosta-instructions.txt` (txt) and `Trello (1).pdf` (PDF, Hebrew – English is a translation).

- **W1** Learn the data model; build JSON demo data – txt line 1; PDF p.2 – ✅ Done
- **W2** App skeleton: clean project, store, relevant services (asyncLocal, boardService), Redux actions and reducers – txt line 2; PDF p.2 – ✅ Done
- **W3** CSS skeleton: full folder structure; import fonts, variables, colors, images – txt line 3; PDF p.2 – ⚠️ Partial: fonts not imported (`typography.css` has only commented placeholders)
- **W4** CRUD on tasks and groups – txt line 4 – ✅ Done
- **W5** Routable Board Details, Board header, Group list, Task list, Task preview – txt lines 9–13 – ✅ Done
- **W6** Full CRUDL on groups and tasks – txt line 14 – ✅ Done
- **W7** Drag and drop – txt line 15 – ✅ Done
- **W8** Main routes defined, pages rendered, empty component files – PDF p.2 – ✅ Done
- **W9** If you used the starter, remove everything not needed yet – PDF p.2 – ⚠️ Partial: starter README, unused images, `count` in the user reducer, `ImgUploader` remain
- **W10** Unique name and logo – PDF p.2 – ✅ TaskFlow and `logo.svg` exist ("unique" is subjective)
- **W11** Rich demo board simulating a real development project (tasks, members, statuses, dates, variety); also the final presentation data – PDF p.1 – ⚠️ Partial: tasks have no checklists, images, attachments or done status
- **W12** Same actions available from the task preview quick-edit pencil (shown on hover) – PDF p.1 – ⚠️ Partial: quick edit covers title, labels, due date only

Process items from the PDF (not app features, not verifiable from the repo): shared real Trello account, project-tracking Trello board, team work division, team access to GitHub. The project is developed independently, so team items do not apply.

### V – Verbal instructor feedback (separate source; scope needs user approval)

- **V1** Add more functionality
- **V2** Improve the visual design; it currently looks AI-generated
- **V3** Improve the design before "connecting the controllers" (meaning unconfirmed; assumed to mean backend controllers)
- **V4** Adapt the app to mobile
- **V5** Implement authentication

### C – Committed product scope (from PDF p.1; instructor status unconfirmed; high priority)

- **C1** Checklists with progress indicators
- **C2** Card covers and images
- **C3** Attachments and links
- **C4** Due-date completion status
- **C5** Rich and varied demo data
- **C6** Quick edit consistent with card details

### G – Product goals

- **G1** Pixel-perfect Trello design (major goal)
- **G2** Professional, non-generic UI/UX
- **G3** Responsive desktop and mobile layouts
- **G4** Original product features after the core experience is polished
- **G5** Backend and secure authentication at a later stage (related to V5)

### O – Optional enhancements

- None yet. Additions require user approval.

---

## 3. Documentation-update skill (`.claude/skills/update-docs/SKILL.md`)

- **When it runs:** at the end of every milestone, and when the user makes a decision or changes a requirement
- **Steps:**
  1. Read `git diff --stat` and the milestone summary
  2. Map each change to a doc:
     - Requirement finished → `REQUIREMENTS` status
     - Architecture, data model or storage change → `TECH_SPEC`
     - UI change → `DESIGN`
     - Choice between options → `DECISIONS`
     - Always → `PROGRESS` (updated last)
  3. Edit only the affected sections; refer to requirement IDs and file paths instead of copying text or code
  4. Verify every new claim against the code; label anything unverifiable "(unverified)"
  5. Never change W or V text or any tier without user approval
  6. Never edit `PROJECT_HANDOVER.md` or `INSTRUCTOR_QA.md`; flag stale content instead
  7. Report in ≤ 3 lines: docs changed and anything flagged

---

## 4. Agent responsibilities

One writer, no worktrees.

- **Main session** (the only agent that edits files)
  - Plans milestones, implements, tests, runs `update-docs`, commits after user approval
- **`ui-designer`** (read-only; exists, minor update)
  - Design review before UI milestones; proposes `DESIGN.md` changes
  - Tags every recommendation W / V / C / G / O
  - Flags anything that would require extra architecture
- **`code-reviewer`** (new, read-only, fresh context)
  - Input: the diff, requirement IDs with acceptance criteria, and `CLAUDE.md`
  - Checks: correctness; conventions (`var`, course architecture, simplicity); regressions, including older localStorage data; scope creep
  - Output: findings by severity
- **Git:** commit `.claude/agents/` and `.claude/skills/`; add `.claude/settings.local.json` to `.gitignore`

---

## 5. Milestone workflow

1. **Plan** – requirement IDs, files, acceptance criteria → user approval
2. **Design review** (UI milestones only) – `ui-designer` proposes → user approval
3. **Implement** – small steps on `ai-development`
4. **Verify** – lint, build, browser tests with fresh and legacy localStorage; mobile width for UI changes
5. **Independent review** – `code-reviewer`; fix each finding or log it in `PROGRESS`
6. **Update docs** – run `update-docs`
7. **Report and commit** – report to the user, commit after approval; never push without approval

---

## 6. Proposed first milestones

- **M0 – Documentation and workflow setup**
  - Create the files in section 1, the `update-docs` skill and `code-reviewer.md`
  - Edit `CLAUDE.md`, `README.md`, `ui-designer.md`, `.gitignore`
- **M1 – Open written gaps:** font imports (W3) and starter cleanup (W9)
- **M2 – Design foundation:** tokens, typography, Trello reference specs (G1, G2, V2)
- **Next:** C features, order to be decided

---

## 7. Open questions

- What is the current deadline, including any intermediate instructor meeting dates?
- What did the instructor mean by "connecting the controllers" (V3)?
