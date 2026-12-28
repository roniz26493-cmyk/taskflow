# Instructor Q&A

Learning and presentation reference. Copied from `PROJECT_HANDOVER.md` §13 (snapshot as of `6da247d`). Answers describe the code at that commit.

**Q: Why is the whole board one document, with groups and tasks inside it?**
A: It matches how Trello data is used: you almost always load one whole board. One read gives you everything to render, and one save stores the change. It also maps directly to one MongoDB document later.

**Q: Where does the state live?**
A: In Redux, `state.boardModule`: `boards` (for the board list) and `board` (the open board). Components read with `useSelector` and change data only through actions in `board.actions.js`.

**Q: Why do actions call the service, and not the component?**
A: Separation of concerns. Components only render and call actions. Actions handle store updates. The service handles data rules and storage. Later we can replace the local service with a remote one without changing the components.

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
A: `_createBoards()` upgrades it once (tracked by `boardDemoVersion`): keeps all boards and tasks, fills missing fields, adds missing demo boards without duplicates.

**Q: Why `var` and not `let`/`const`?**
A: It is the course convention (see `CLAUDE.md`). New code uses `var`; some starter files still use `const`.

**Q: How do you switch to a real backend?**
A: Run `npm run dev:remote:mac` (or `dev:remote` on Windows), which sets `VITE_REMOTE=true`. The user and socket services already switch on this flag. A `board.service.remote.js` with the same function names still needs to be written for boards.

**Q: How did you test?**
A: Lint and build on every milestone, and manual browser tests of every feature: adding, editing, deleting, dragging, refreshing to check persistence, checking that no cards are lost or duplicated, checking other boards are not affected, testing with old saved data, and checking the console for errors.

**Q: How does creating a board work, and where does the new id come from?**
A: `BoardCreate` collects the title and color, `createBoard` builds the board from `getEmptyBoard()` plus default labels, and `addBoard` saves it. `storageService.post` creates the `_id` (with a backend, MongoDB would). We wait for the save, then navigate to `/board/<new id>`.

**Q: Why do you wait before leaving the page when deleting a board?**
A: If we navigated first, the board list would load while the delete was still running and could show the deleted board again. `onRemoveBoard` awaits `removeBoard`, then navigates. The menu shows "Deleting..." meanwhile.

**Q: Why does renaming send only `{ _id, title }`?**
A: Sending only what changed means a rename can never overwrite list or card changes that are still being saved. `storageService.put` merges the fields into the saved board.

**Q: What happens if a user deletes all their boards?**
A: The list stays empty (the empty state invites them to create a board). The demo boards are not added again, because `boardDemoVersion` shows this browser was already seeded.

**Q: What would you do next?**
A: Checklists and comments, then the backend (Express + MongoDB) with a `board.service.remote.js`, and sockets for live updates.
