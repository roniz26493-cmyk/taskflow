# Technical Specification

Living technical rules. For detailed walkthroughs see `PROJECT_HANDOVER.md` §5–8 (snapshot as of `6da247d`).

## Stack
React 18, Redux 4 (`legacy_createStore`), React Redux, React Router 6, Vite, `@hello-pangea/dnd`, ESLint 8. Axios and Socket.io are present for the future backend. Exact versions: `package.json`.

## Architecture
Component → Action → Service → Storage; the action dispatches the result → Reducer → Store → components re-render.

- Components never call services directly; they call actions (`src/store/actions/`).
- `src/pages/BoardDetails.jsx` owns board, group and task handlers and passes them down as props. `TaskDetails` receives them through `<Outlet context>`.
- `src/pages/BoardIndex.jsx` owns board creation.
- The board service (`src/services/board/board.service.local.js`) owns the data rules as pure helpers (`getBoardWithTask`, `getBoardAfterTaskMove`, …). Helpers return new objects and never mutate their input; actions reuse them for optimistic updates.
- `_runBoardWrite` (`board.actions.js`): updates, deletes and moves are optimistic; adds and board deletion wait for the save. The store syncs with the saved board only when no writes are pending.
- Service writes run through a queue (`_enqueue`) so fast changes never overwrite each other.
- Local vs remote: `src/services/env.service.js` sets `isRemote` (production build, `npm run dev:remote`, or `VITE_REMOTE=true`). `services/board/index.js` and `services/user/index.js` pick the local or remote service; both have the same functions.
- `board.util.js` holds the shared data rules (empty entities, colors, pure helpers). `board.service.remote.js` reads the board, applies a helper and `PUT`s the whole board, through its own write queue.
- API calls go to `/api` (`http.service.js`). In development Vite forwards `/api` to `localhost:3030` (`vite.config.js`), so the app and API share one origin; in production the backend serves `dist/`.
- A `401` (except on `auth/` requests) clears the saved user and opens `/auth/login`. Failed requests never log their data (it can hold a password).
- Sockets are not used (`IS_SOCKET_ENABLED = false` in `socket.service.js`); the backend has no socket server.
- Board filter: state in `BoardDetails` (not saved), rules in `filterTasks()` (`board.util.js`), applied in `TaskList`. Sharing: `BoardShare` sends the new `members` with `updateBoard`; the server checks them.
- Card helpers in `src/services/util.service.js`: `getDueStatus`, `getChecklistCounts`, `getLabelColor` (maps old Trello label colors to the current palette), `isValidUrl` (http/https only, used for every user URL).

## Routes (`src/RootCmp.jsx`)
- `/` HomePage · `/board` BoardIndex · `/board/:boardId` BoardDetails
- `/board/:boardId/:groupId/:taskId` TaskDetails modal (nested route)
- `/user/:id` UserDetails · `/auth/login`, `/auth/signup` LoginSignup

## Data model
One board document contains its groups; each group contains its tasks. Labels and members are defined on the board; tasks store only their ids.

```
board { _id, title, isStarred, createdAt, createdBy, style: { backgroundColor },
        labels[] { id, title, color }, members[] { _id, fullname, imgUrl },
        groups[] { id, title, tasks[] }, activities[] }
task  { id, title, description, dueDate ("YYYY-MM-DD" or ""), labelIds[], memberIds[] }
```

- Card fields `dueComplete`, `checklists`, `cover`, `attachments` (version 2) and the backend user model are defined in `docs/API.md`. Components must treat missing fields as empty (remote data).
- New fields must get defaults in `getEmptyBoard` / `getEmptyGroup` / `getEmptyTask`, so `_addMissingFields` can upgrade older saved data.
- `activities` is reserved and unused.

## Storage (local mode)
- `localStorage['board']` – array of all boards
- `localStorage['boardDemoVersion']` – saved data version (currently `2`)
- `async-storage.service.js` adds a 500 ms delay to every call to simulate a server.
- `_createBoards()` seeds demo data on a fresh browser and upgrades older data once, keeping all existing boards and cards. Missing demo boards are added only to data from before versioning (version 0), so deleted demo boards never return.
- **Rule:** when saved boards need new fields, add defaults to `getEmptyTask`/`getEmptyGroup`/`getEmptyBoard` and increase `DEMO_VERSION`. Browsers that already have demo boards keep their saved copies (not replaced by newer demo data).
- **Rule:** always test storage or model changes with older saved data, not only fresh storage.

## Drag and drop
- `<DragDropContext onDragEnd>` in `BoardDetails`; `<Droppable type="group">` in `GroupList`; `<Droppable type="task">` per list in `TaskList` (droppable id = group id).
- `.group-list` is the only scroll container. Card lists must not scroll on their own (the library supports one scroll parent).
- Use margins, not `gap`, between draggables.

## Backend (`backend/`)
- Express + MongoDB native driver, ES modules. Setup, env vars, scripts and auth details: `backend/README.md`.
- Request flow: route → controller → service → db (`api/auth`, `api/user`, `api/board`). Services throw `{ status }` errors; one error middleware answers `{ err }`.
- Auth: bcrypt (10 rounds); httpOnly `loginToken` cookie with Cryptr-encrypted `{ _id, fullname, isAdmin, exp }` (7 days); `requireAuth` re-reads the user on every request. `SECRET` required outside development/test.
- Authorization: board read/update for members, delete for creator or admin. The creator always stays a member; other members must be existing users.
- Tests: `cd backend && npm test` (node:test + in-memory MongoDB).
- `npm run dev:memory` runs the API on an in-memory MongoDB seeded with the demo data (development only, data is lost on exit).
- Local mode users (`user.service.local.js`) keep plain-text passwords in localStorage: development only, not secure.

## Conventions
- `var` instead of `let` (course convention). Some starter files still use `const`.
- One CSS file per component area in `src/assets/styles/cmps/`, imported by `main.css`. Variables in `setup/var.css`.
