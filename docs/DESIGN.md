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

## Tokens (`src/assets/styles/setup/var.css`)
- Text: `--text`, `--text-subtle`, `--text-subtlest`, `--text-inverse`, `--text-link`
- Surfaces: `--surface`, `--surface-hover`, `--surface-list`, `--surface-neutral(-hover/-pressed)`, `--border`
- On a board background: `--board-overlay`, `--board-overlay-strong`, `--board-overlay-hover`
- Actions: `--primary(-hover/-pressed)`, `--danger(-hover)`, `--focus`
- Shadows: `--shadow-card`, `--shadow-overlay`, `--shadow-drag`; radii `--radius-sm/md/lg/xl` (3/4/8/12px); spacing `--sp-050`…`--sp-400`
- Card badges: `--due-soon-*`, `--due-overdue-*`, `--due-complete-*`
- Old names (`--group-bg`, `--group-text`, …) are aliases kept for older styles.
- Label colors: Trello's current palette (`getLabelColors()` in `util.service.js`); old saved colors are mapped by `getLabelColor()`.

## Typography
- Inter 400/500/600/700 (Google Fonts, `index.html`); fallback: system stack. Base 14px/20px.

## Breakpoints
- Mobile ≤ 750px, small ≤ 480px (our choice, not an instructor requirement).
- Mobile: lists `min(86vw, 300px)`, card details full screen, popovers as bottom sheets, 16px inputs, pencil and list actions always visible (`hover: none`).

## Screen specs (implemented in M2/M3)
- App header 48px: white; on a board page a darker tint of the board color.
- Board index: sections with icons, 96px tiles, hover overlay, star toggle on tiles.
- Board page: 56px translucent header, 272px lists (radius 12px), cards radius 8px with cover, labels, badges (due, description, attachments, checklist, members).
- Card details: 768px modal, cover, meta (members, labels, due + complete), description, attachments, checklists with progress bar, sidebar panels (Members, Labels, Checklist, Dates, Attachment, Cover, Delete).

## Reference screenshots
None collected yet. Needed to confirm G1: board page (1440px), board index, card details with cover/checklist/attachment, label popover, mobile board and card (375px), header. Store them outside the repository and list them here.
