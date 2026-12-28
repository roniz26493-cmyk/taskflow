# Instructor Q&A

Learning and presentation reference. Started from `PROJECT_HANDOVER.md` §13 and updated on 2026-12-28 for the current code (backend, login, card features). Details: `docs/TECH_SPEC.md`, `docs/API.md`, `backend/README.md`.

**Q: Why is the whole board one document, with groups and tasks inside it?**
A: It matches how Trello data is used: you almost always load one whole board. One read gives you everything to render, and one save stores the change. It also maps directly to one MongoDB document later.

**Q: Where does the state live?**
A: In Redux, `state.boardModule`: `boards` (for the board list) and `board` (the open board). Components read with `useSelector` and change data only through actions in `board.actions.js`.

**Q: Why do actions call the service, and not the component?**
A: Separation of concerns. Components only render and call actions. Actions handle store updates. The service handles data rules and storage. The local service (localStorage) and the remote service (backend) have the same function names, so `services/board/index.js` can pick one and the components and actions do not change.

**Q: What is an optimistic update?**
A: Updating the screen before the save finishes. In `_runBoardWrite` we dispatch the expected new board first, then save. If the save fails, we reload the real board and show an error. It makes drag and drop feel instant – otherwise the card would jump back for a second.

**Q: Why don't you optimistically add new cards too?**
A: The service creates the new id. If the screen used a different temporary id, the user could click the card and edit an id that does not exist in storage. Waiting for the save keeps it simple and safe.

**Q: What does the write queue solve?**
A: A race condition. Each change reads the board, waits, and saves it. Two quick changes would both read the old board and the second save would overwrite the first. `_enqueue` makes writes run one after another.

**Q: How does drag and drop know where the card went?**
A: Each card list is a `<Droppable>` whose id is the group id, and each card is a `<Draggable>` whose id is the task id. `onDragEnd` receives `source` and `destination` (group id + index) and calls `moveTask`. The move itself is the pure function `getBoardAfterTaskMove`.

**Q: Why `@hello-pangea/dnd` and not native HTML5 drag and drop?**
A: It gives Trello-like animations, keyboard support and handles edge cases (scrolling, placeholders). It is the maintained fork of `react-beautiful-dnd` and supports React 18.

**Q: Why are the helper functions "pure"?**
A: Redux state must never be mutated. The helpers return a new board object and new arrays only for what changed. The same function is used for the instant screen update and for the saved data, so both always agree.

**Q: How is the task modal routable?**
A: It is a nested route: `board/:boardId/:groupId/:taskId` inside `board/:boardId`. `BoardDetails` renders `<Outlet>`, so the board stays visible behind the modal, and the URL can be refreshed or shared.

**Q: How does the modal save changes if it is not a child component of the list?**
A: `BoardDetails` passes `onUpdateTask` and `onRemoveTask` through `<Outlet context>`, and `TaskDetails` reads them with `useOutletContext()`. So all task changes still go through the same handlers.

**Q: What happens to users who already have old data in localStorage?**
A: `_createBoards()` upgrades it once (tracked by `boardDemoVersion`, now version 2): keeps all boards and tasks and fills missing fields (version 2 added checklists, cover, attachments and `dueComplete`). Missing demo boards are added only to data from before versioning, so a deleted demo board never returns. With the backend, localStorage is not used for boards.

**Q: Why `var` and not `let`/`const`?**
A: It is the course convention (see `CLAUDE.md`). New code uses `var`; some starter files still use `const`.

**Q: How do you switch to a real backend?**
A: `src/services/env.service.js` decides: production builds and `npm run dev:remote` use the backend, `npm run dev` uses localStorage. The board and user `index.js` files pick the matching service. The frontend always calls `/api`: in development Vite forwards it to the backend on port 3030, in production the backend serves the built app itself, so both are on one origin.

**Q: How did you test?**
A: Lint and build on every milestone; 24 automated backend tests (`cd backend && npm test`, against an in-memory MongoDB) for login, authorization, validation and the seed script; browser tests of every feature, in local mode and against the backend (persistence after reload, old saved data, phone width, console errors); and an independent code review of every milestone.

**Q: How does creating a board work, and where does the new id come from?**
A: `BoardCreate` collects the title and color, `createBoard` builds the board from `getEmptyBoard()` plus default labels, and `addBoard` saves it. `storageService.post` creates the `_id` in local mode; with the backend, MongoDB creates it and the server sets `createdBy` and adds the creator as a member. We wait for the save, then navigate to `/board/<new id>`.

**Q: Why do you wait before leaving the page when deleting a board?**
A: If we navigated first, the board list would load while the delete was still running and could show the deleted board again. `onRemoveBoard` awaits `removeBoard`, then navigates. The menu shows "Deleting..." meanwhile.

**Q: Why does renaming send only `{ _id, title }`?**
A: Sending only what changed means a rename can never overwrite list or card changes that are still being saved. In local mode `storageService.put` merges the fields into the saved board; the remote service first reads the board from the server, merges the fields and sends the whole board.

**Q: What happens if a user deletes all their boards?**
A: The list stays empty (the empty state invites them to create a board). The demo boards are not added again, because `boardDemoVersion` shows this browser was already seeded.

**Q: How does the backend work?**
A: Express with the MongoDB driver, in `backend/`. Every request goes route → controller → service → database (`api/auth`, `api/user`, `api/board`). Services hold the rules and throw errors with a status; one error middleware sends `{ err }`. A board is one MongoDB document, like in the frontend.

**Q: How does login work, and why is it secure?**
A: Passwords are hashed with bcrypt and never returned. After login the server sets an httpOnly cookie (JavaScript cannot read it) holding an encrypted token with the user id and an expiry date (7 days). On every request `requireAuth` decrypts it and reads the user again from the database, so a deleted user is logged out. After 10 failed logins for a username the server answers 429 for 15 minutes.

**Q: Who can see and change a board?**
A: Only its members can read or update it; only the creator (or an admin) can delete it. The creator always stays a member, and new members must be existing users (their names come from the database, not from the browser).

**Q: Why does the remote service send the whole board for a card change?**
A: The data model is one board document, so the API has one `PUT /board/:id`. The service reads the board, applies the same pure helper the screen uses (`getBoardWithTask`, ...) and saves it, through the same write queue as the local service. It keeps the backend small; the trade-off is that two people editing the same board at the same moment can overwrite each other.

**Q: How are checklists, covers and attachments stored?**
A: Inside the task: `checklists[{ id, title, todos[{ id, title, isDone }] }]`, `cover { color, imgUrl }`, `attachments[{ id, name, url, isImage, createdAt }]` and `dueComplete`. Only `http(s)` links are accepted, so a `javascript:` link can never be saved.

**Q: Why can't you drag cards while a filter is on?**
A: Drag and drop works with positions in the list. With a filter, the visible position is not the saved position, so a drop could put the card in the wrong place. Turning dragging off while filtering is the simple, safe choice.

**Q: What would you do next?**
A: Deploy to Render with MongoDB Atlas, compare the design with real Trello screenshots, and then consider comments, an activity log and live updates with sockets.
