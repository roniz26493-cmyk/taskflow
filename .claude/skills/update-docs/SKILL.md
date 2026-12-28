---
name: update-docs
description: Update TaskFlow project documentation after a milestone, a developer decision or a requirement change. Mandatory step of every milestone (see CLAUDE.md).
---

# Update docs

Keep `docs/` accurate with the smallest possible edits.

## Steps
1. Collect what changed: `git status`, `git diff --stat` (and `git diff` for unclear files) plus the milestone summary or the developer's decision.
2. Map each change to its doc:
   - Requirement started or finished → status in `docs/REQUIREMENTS.md`
   - Architecture, data model, storage, routes or conventions → `docs/TECH_SPEC.md`
   - Visual or UX change, tokens, breakpoints → `docs/DESIGN.md`
   - A choice between options, or a developer decision → new entry in `docs/DECISIONS.md` (append only)
   - Always, last → `docs/PROGRESS.md` (milestone status, done log line, known issues, open questions)
   - Run commands or doc links changed → `README.md`
3. Edit only the affected sections. Refer to requirement IDs and file paths; do not copy code or repeat text from other docs.
4. Verify every new or changed claim against the code. Mark anything you cannot verify as "(unverified)".
5. Do not change the text or tier of W or V requirements, or mark a C requirement as instructor-confirmed, without developer approval.
6. Do not edit `PROJECT_HANDOVER.md` (frozen snapshot) or `docs/INSTRUCTOR_QA.md`. If they are now outdated, report it instead.
7. Do not use completion percentages. Do not invent dates; the deadline stays TBD until the developer provides it.
8. Check that every relative link and file path you added exists.

## Report (max 3 lines)
- Docs changed
- Claims marked unverified or outdated content flagged
- Questions for the developer, if any
