# Design

Owner: proposals come from the `ui-designer` agent; the main session applies them after developer approval.

## Goals
- **G1** Pixel-perfect Trello design (major goal).
- **G2 / V2** Professional, non-generic UI. The instructor said the current UI looks AI-generated.
- **G3 / V4** Responsive desktop and mobile layouts.

## Anti-generic checklist
Every UI change should pass:
- Matches a Trello reference screenshot, not a guess.
- Uses the shared tokens below; no one-off colors, sizes or shadows.
- No decorative gradients, emoji icons or oversized rounded "card" sections unless Trello uses them.
- Real, varied content (demo data), not placeholder text.
- Every interactive element has hover, focus and disabled states.

## Tokens (current, `src/assets/styles/setup/var.css`)
- Board: `--board-default-bg`, `--group-bg`, `--group-text`, `--card-bg`, `--card-shadow`
- Text and actions: `--text-subtle`, `--primary`, `--primary-hover`, `--danger`, `--danger-hover`, `--subtle-hover`, `--focus`, `--overdue`
- App header: `--app-header-bg`, `--app-header-height` (48px)
- Starter colors `--clr1`…`--clr5` and `--gray1`…`--gray4` are still defined; review in M2.

## Typography
- Current: system font stack (`basics/base.css`). No font is imported (gap W3).
- Target: to be defined in M2 from Trello references.

## Breakpoints
- Current: ad hoc only (`layout.css` 624/784/1048px, `BoardIndex.css` 700px, `TaskDetails.css` 640px).
- Target: to be defined in M2.

## Screen specs
To be added per screen (Board index, Board details, Card details, Header, Auth) with acceptance criteria.

## Reference screenshots
None collected yet. Store references outside the repository and list them here (file name, screen, what it shows).
