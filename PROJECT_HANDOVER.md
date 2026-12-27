# TaskFlow – Project Handover

TaskFlow is a Trello clone built as the Fullstack Coding Academy graduation project.
This document describes the project **as it is in the code right now** (branch `ai-development`, after commit `94d823e` "Phase 4: board management", 2026-12-27).

---

## Table of contents

1. [Current project status](#1-current-project-status)
2. [Source directory tree](#2-source-directory-tree)
3. [Purpose of every source file](#3-purpose-of-every-source-file)
4. [Data model](#4-data-model)
5. [Architecture](#5-architecture)
6. [Data flow, step by step](#6-data-flow-step-by-step)
7. [How drag and drop works](#7-how-drag-and-drop-works)
8. [localStorage and legacy data migration](#8-localstorage-and-legacy-data-migration)
9. [Technologies and why they are used](#9-technologies-and-why-they-are-used)
10. [Implemented features and verified test results](#10-implemented-features-and-verified-test-results)
11. [Missing features and known limitations](#11-missing-features-and-known-limitations)
12. [Git branch and commit history](#12-git-branch-and-commit-history)
13. [Likely instructor questions](#13-likely-instructor-questions)

---

## 1. Current project status

| Area | Status |
|---|---|
| Phase 1 – data model, JSON demo data, skeleton, store, services, CSS skeleton, CRUD | **Complete** |
| Phase 2 – routable Board Details, Board Header, Group List, Task List, Task Preview, full CRUDL, drag and drop | **Complete** |
| Task details modal (title, description, labels, members, due date, delete) | **Complete** |
| Phase 4 – board management (create, rename, background color, delete, starred section, empty states) | **Complete** |
| Backend (Node/Express/MongoDB) | Not started – the app runs on local services (localStorage) |
| `npm run build` | Passes |
| `npm run lint` | Passes (0 errors, 0 warnings) |
| Estimated overall completion | About **85%** (weighted by remaining work) |

How to run:

```bash
npm install
npm run dev          # local services (localStorage) – the default
npm run dev:remote:mac   # use a real backend at localhost:3030 (macOS)
npm run dev:remote       # same, on Windows
npm run lint
npm run build
```

---

## 2. Source directory tree

Generated folders (`node_modules/`, `dist/`, `.vite/`) and `package-lock.json` are not shown.

```
taskFlow/
├── .eslintrc.cjs
├── .gitignore
├── CLAUDE.md
├── PROJECT_HANDOVER.md
├── README.md
├── index.html
├── package.json
├── vite.config.js
├── public/
│   └── img/
│       ├── logo.svg
│       ├── react.svg          (starter, unused)
│       ├── sunflowers.jpg     (starter, unused)
│       └── vite.svg           (starter, unused)
└── src/
    ├── index.jsx
    ├── RootCmp.jsx
    ├── data/
    │   └── board.json
    ├── pages/
    │   ├── HomePage.jsx
    │   ├── BoardIndex.jsx
    │   ├── BoardDetails.jsx
    │   ├── LoginSignup.jsx
    │   └── UserDetails.jsx
    ├── cmps/
    │   ├── AppHeader.jsx
    │   ├── AppFooter.jsx
    │   ├── UserMsg.jsx
    │   ├── ImgUploader.jsx
    │   ├── BoardCreate.jsx
    │   ├── BoardHeader.jsx
    │   ├── BoardMenu.jsx
    │   ├── ColorPicker.jsx
    │   ├── GroupList.jsx
    │   ├── GroupPreview.jsx
    │   ├── TaskList.jsx
    │   ├── TaskPreview.jsx
    │   ├── TaskEdit.jsx
    │   ├── TaskDetails.jsx
    │   ├── AddItemForm.jsx
    │   ├── ConfirmBox.jsx
    │   ├── MemberAvatar.jsx
    │   └── Icons.jsx
    ├── customHooks/
    │   ├── useEffectUpdate.js
    │   ├── useForm.js
    │   └── usePopoverClose.js
    ├── services/
    │   ├── async-storage.service.js
    │   ├── event-bus.service.js
    │   ├── http.service.js
    │   ├── socket.service.js
    │   ├── upload.service.js
    │   ├── util.service.js
    │   ├── board/
    │   │   └── board.service.local.js
    │   └── user/
    │       ├── index.js
    │       ├── user.service.local.js
    │       └── user.service.remote.js
    ├── store/
    │   ├── store.js
    │   ├── actions/
    │   │   ├── board.actions.js
    │   │   └── user.actions.js
    │   └── reducers/
    │       ├── board.reducer.js
    │       ├── system.reducer.js
    │       └── user.reducer.js
    └── assets/
        └── styles/
            ├── main.css
            ├── RootCmp.css
            ├── setup/
            │   ├── var.css
            │   └── typography.css
            ├── basics/
            │   ├── base.css
            │   ├── buttons.css
            │   ├── forms.css
            │   ├── helpers.css
            │   └── layout.css
            └── cmps/
                ├── AppHeader.css
                ├── AppFooter.css
                ├── HomePage.css
                ├── BoardIndex.css
                ├── BoardDetails.css
                ├── GroupList.css
                ├── TaskPreview.css
                ├── TaskDetails.css
                ├── LoginSignup.css
                ├── UserDetails.css
                └── UserMsg.css
```

---

## 3. Purpose of every source file

"Starter" means the file came from the Coding Academy template and was not changed (or only lightly fixed).

### Root and config

| File | Purpose |
|---|---|
| `index.html` | HTML entry. Loads `src/index.jsx`, sets the title "TaskFlow" and the favicon `public/img/logo.svg`. |
| `vite.config.js` | Vite config with the React SWC plugin. (Starter) |
| `package.json` | Dependencies and npm scripts. `dev` uses local services; `dev:remote` sets `VITE_REMOTE=true`. |
| `.eslintrc.cjs` | ESLint 8 config: `eslint:recommended`, React, React Hooks and React Refresh rules. `react/prop-types` is off. |
| `.gitignore` | Ignores `node_modules`, `dist`, `.vite`, `.env*`, `.DS_Store`, `src.zip`. |
| `CLAUDE.md` | Development rules for the AI assistant (use `var`, keep code simple, never touch `main`, etc.). |
| `README.md` | Starter README from the template. |

### Entry and routing

| File | Purpose |
|---|---|
| `src/index.jsx` | Creates the React root, wraps the app in Redux `<Provider>` and `<BrowserRouter>`, imports `main.css`. |
| `src/RootCmp.jsx` | App layout and all routes. Uses `useMatch('/board/:boardId/*')` to make the board page full-width and to hide the footer there. |

Routes in `src/RootCmp.jsx`:

```jsx
<Route path="" element={<HomePage />} />
<Route path="board" element={<BoardIndex />} />
<Route path="board/:boardId" element={<BoardDetails />}>
  <Route path=":groupId/:taskId" element={<TaskDetails />} />
</Route>
<Route path="user/:id" element={<UserDetails />} />
<Route path="auth" element={<LoginSignup />}>
  <Route path="login" element={<Login />} />
  <Route path="signup" element={<Signup />} />
</Route>
```

### Pages (`src/pages/`)

| File | Purpose |
|---|---|
| `HomePage.jsx` | Landing page with a "Go to your boards" button. |
| `BoardIndex.jsx` | Board list. Calls `loadBoards()`, shows a "★ Starred boards" section and a "Your boards" section with a colored tile per board (local `BoardTile` component) linking to `/board/:boardId`. Ends with a "Create new board" tile that opens `BoardCreate`; after creating, it navigates to the new board (`onCreateBoard`). Empty state: "You don't have any boards yet…" (does not flash while loading). |
| `BoardDetails.jsx` | The board page. Loads the board by `boardId`, holds all board/group/task handlers (`onRenameBoard`, `onChangeBoardColor`, `onRemoveBoard`, `onAddGroup`, `onUpdateTask`, …), wraps the lists in `<DragDropContext onDragEnd>`, and renders `<Outlet>` for the task details modal. Shows "Loading..." and "Board not found" states. Sets the browser tab title. After a board is deleted it navigates to `/board`. |
| `LoginSignup.jsx` | Login / signup forms. (Starter, one unused variable removed) |
| `UserDetails.jsx` | User profile page. (Starter) |

### Components (`src/cmps/`)

| File | Purpose |
|---|---|
| `AppHeader.jsx` | Top dark bar: TaskFlow logo, "Boards" link, login / user info and logout. |
| `AppFooter.jsx` | Simple footer ("TaskFlow © year"). Hidden on the board page. |
| `UserMsg.jsx` | Toast messages ("Card deleted", errors). Listens to the event bus. Shown at the bottom-right. (Starter component, CSS position changed) |
| `ImgUploader.jsx` | Image upload to Cloudinary. (Starter, not used yet) |
| `BoardCreate.jsx` | Trello-like "Create board" popup: mini preview in the chosen color, `ColorPicker`, required title, Create button ("Creating..." while saving). Closes on Escape / outside click (`usePopoverClose`). |
| `BoardHeader.jsx` | Board title (click to rename; Enter/blur saves, Escape cancels), star toggle, member avatars, and the "•••" button that opens `BoardMenu`. |
| `BoardMenu.jsx` | Board menu popup: change background color (`ColorPicker`) and "Delete board" with a `ConfirmBox` that shows the number of lists and cards. Waits for the delete to finish ("Deleting..."). |
| `ColorPicker.jsx` | Row of color swatches with a check mark on the selected color. Used by `BoardCreate` and `BoardMenu`. |
| `GroupList.jsx` | Horizontal `<Droppable type="group">` with one `<Draggable>` per group, plus the "Add another list" form. |
| `GroupPreview.jsx` | One list (column): header (drag handle, click-to-rename title, card count, delete button with confirm), `TaskList`, and "Add a card" form. |
| `TaskList.jsx` | Vertical `<Droppable type="task">` (id = group id) with one `<Draggable>` per task. Handles Enter to open a card. |
| `TaskPreview.jsx` | One card: labels, title, due date (red when overdue), description icon, members. Click opens the details modal; the pencil button opens the quick editor. |
| `TaskEdit.jsx` | Inline quick editor inside the card: title, labels, due date, Save / Cancel / Delete (with confirm). |
| `TaskDetails.jsx` | Trello-like modal on the nested route. Edits title, description, labels, members, due date; delete with confirm; closes with Escape, outside click or ✕. Contains small local components `TitleEditor`, `DescriptionEditor`, `DateEditor`, `Panel`. |
| `AddItemForm.jsx` | Reusable "+ Add …" button that opens an inline form. Used for adding lists and cards. Enter adds, Escape closes, the form stays open for quick adding. |
| `ConfirmBox.jsx` | Small in-page confirmation popup (used instead of `window.confirm`). Escape cancels. |
| `MemberAvatar.jsx` | Shows a member image or their initials. |
| `Icons.jsx` | Small inline SVG icons (`IconPlus`, `IconClose`, `IconEdit`, `IconTrash`, `IconClock`, `IconDescription`, `IconBoard`, `IconTag`, `IconUser`). |

### Custom hooks (`src/customHooks/`)

| File | Purpose |
|---|---|
| `useForm.js` | Generic form state hook. (Starter, a missing `break` was fixed) |
| `useEffectUpdate.js` | `useEffect` that skips the first render. (Starter) |
| `usePopoverClose.js` | `usePopoverClose(ref, onClose)` – calls `onClose` on a click outside `ref` or on Escape. Used by `BoardCreate` and `BoardMenu`. |

### Services (`src/services/`)

| File | Purpose |
|---|---|
| `board/board.service.local.js` | **The main board service.** CRUD for boards, groups and tasks on top of localStorage; pure "board helper" functions; a write queue; board colors (`getBoardColors`) and default labels for new boards (`getDefaultLabels`); demo seeding and legacy data migration. |
| `async-storage.service.js` | Simulates an async backend over localStorage (`query`, `get`, `post`, `put`, `remove`) with a 500 ms delay. (Starter) |
| `util.service.js` | `makeId`, `debounce`, `saveToStorage`, `loadFromStorage`, plus `getInitials` and `formatShortDate` (added). |
| `event-bus.service.js` | Tiny pub/sub; `showSuccessMsg` / `showErrorMsg` for toasts. (Starter) |
| `http.service.js` | Axios wrapper for a future backend. (Starter) |
| `socket.service.js` | Socket.io wrapper; uses a dummy socket unless `VITE_REMOTE=true`. |
| `upload.service.js` | Cloudinary upload. (Starter) |
| `user/index.js` | Picks the local or remote user service (`VITE_REMOTE === 'true'` → remote). |
| `user/user.service.local.js` | Users in localStorage (login, signup, logout). (Starter, one bug fixed) |
| `user/user.service.remote.js` | Users through the backend API. (Starter) |

### Store (`src/store/`)

| File | Purpose |
|---|---|
| `store.js` | Creates the Redux store with `combineReducers({ userModule, systemModule, boardModule })`. |
| `actions/board.actions.js` | Async board actions. Calls the board service and dispatches to the reducer. `createBoard` builds a new board from the create form; `updateBoard`, group and task actions use optimistic updates in `_runBoardWrite`. |
| `actions/user.actions.js` | Login, signup, logout, load users. (Starter) |
| `reducers/board.reducer.js` | `boardModule` state: `{ boards: [], board: null }`. |
| `reducers/user.reducer.js` | `userModule` state. (Starter, lint fix) |
| `reducers/system.reducer.js` | `isLoading` flag. (Starter) |

### Data

| File | Purpose |
|---|---|
| `src/data/board.json` | Demo data: an **array of 3 boards** (`b101`, `b102`, `b103`) with labels, members, groups and tasks. Copied to localStorage on first run. |

### Styles (`src/assets/styles/`)

| File | Purpose |
|---|---|
| `main.css` | Imports all other CSS files in order. |
| `setup/var.css` | CSS variables (colors, Trello palette, header height, default board color). |
| `setup/typography.css` | Font placeholders. (Starter) |
| `basics/base.css` | Reset and body defaults. |
| `basics/buttons.css` | Shared `.btn`, `.btn-primary`, `.btn-danger`, `.btn-subtle`, `.btn-icon`. |
| `basics/forms.css`, `helpers.css`, `layout.css` | Starter form, flex helper and grid layout styles. |
| `RootCmp.css` | `main` min-height. (Starter) |
| `cmps/*.css` | One file per component area: header, footer, home, board index, board details, group list, task preview, task details, plus starter login/user/message styles. |

---

## 4. Data model

The model is **one board document** that contains its groups, and each group contains its tasks. Labels and members are defined once on the board; tasks only store their ids.

```
board
 ├── labels[]    { id, title, color }
 ├── members[]   { _id, fullname, imgUrl }
 └── groups[]    { id, title, tasks[] }
                         └── task { id, title, description, dueDate, labelIds[], memberIds[] }
```

### Board example (shortened from `src/data/board.json`)

```json
{
  "_id": "b101",
  "title": "Final Project – Task Management App",
  "isStarred": true,
  "createdAt": 1763971200000,
  "createdBy": { "_id": "M100", "fullname": "Roni Zabatani", "imgUrl": "" },
  "style": { "backgroundColor": "#0079bf" },
  "labels": [
    { "id": "l100", "title": "design", "color": "#ff9f1a" },
    { "id": "l104", "title": "backend", "color": "#61bd4f" }
  ],
  "members": [
    { "_id": "M100", "fullname": "Roni Zabatani", "imgUrl": "" },
    { "_id": "M102", "fullname": "Yossi Cohen", "imgUrl": "" }
  ],
  "groups": [
    {
      "id": "G100",
      "title": "Backlog-Server",
      "tasks": [
        {
          "id": "T102",
          "title": "Set up Express server",
          "description": "",
          "dueDate": "2027-01-05",
          "labelIds": ["l104"],
          "memberIds": ["M102"]
        }
      ]
    }
  ],
  "activities": []
}
```

### Field notes

| Field | Notes |
|---|---|
| `board._id` | Mongo-style id. Demo boards have fixed ids (`b101`…) so URLs stay stable. New boards get a random id from `async-storage.service.js`. |
| `group.id`, `task.id` | Created with `makeId()` from `util.service.js` (6 random characters). |
| `style.backgroundColor` | Board color. If missing, CSS uses `--board-default-bg` (`#0079bf`). |
| `label.color` | Any CSS color. Demo data uses hex; older saved data uses names like `"orange"` – both work. |
| `task.dueDate` | `"YYYY-MM-DD"` string, or `""` for no date. |
| `labelIds`, `memberIds` | References to `board.labels[].id` and `board.members[]._id`. |
| `activities` | Reserved for an activity log (not used yet). |

### A board created in the app

`createBoard` (in `board.actions.js`) builds a new board from the create form. It uses the same model, adds the default labels from `getDefaultLabels()`, and – if a user is logged in – sets `createdBy` and adds the user as the first member:

```json
{
  "_id": "2UfAW",
  "title": "QA Phase 4 Board",
  "isStarred": false,
  "createdAt": 1798362441000,
  "style": { "backgroundColor": "#cd5a91" },
  "labels": [
    { "id": "aB3xYz", "title": "Feature", "color": "#61bd4f" },
    { "id": "Qw9LmN", "title": "Bug", "color": "#eb5a46" }
  ],
  "members": [],
  "groups": [],
  "activities": []
}
```

The background colors a user can pick come from `getBoardColors()`:
`#0079bf, #d29034, #519839, #b04632, #89609e, #cd5a91, #4bbf6b, #00aecc, #838c91`.

### Empty entities (from `board.service.local.js`)

```js
function getEmptyGroup() {
    return { id: '', title: '', tasks: [] }
}

function getEmptyTask() {
    return { id: '', title: '', description: '', dueDate: '', labelIds: [], memberIds: [] }
}
```

---

## 5. Architecture

The app follows the course pattern: **Component → Action → Service → Storage**, and the action dispatches the result to the **Reducer**, which updates the **Store**, which re-renders the components.

```
┌──────────────────────────── React components ─────────────────────────────┐
│  BoardDetails (page)  ── props ──>  GroupList > GroupPreview > TaskList    │
│        │                                          > TaskPreview / TaskEdit │
│        │  <Outlet context> ──> TaskDetails (modal)                         │
│        │                                                                   │
│  useSelector(state => state.boardModule.board)   (reads)                   │
│  saveTask(...), moveTask(...)                    (writes)                  │
└────────┼──────────────────────────────────────────────────────────────────┘
         ▼
┌──── store/actions/board.actions.js ────┐      ┌── store/reducers/board.reducer.js ──┐
│ loadBoard, saveGroup, saveTask,        │      │ SET_BOARDS, SET_BOARD,              │
│ removeTask, moveTask, ...              │ ───> │ ADD_BOARD, UPDATE_BOARD,            │
│ _runBoardWrite (optimistic update)     │ disp.│ REMOVE_BOARD                        │
└────────┬───────────────────────────────┘      └──────────────┬──────────────────────┘
         ▼                                                     ▼
┌── services/board/board.service.local.js ──┐            store/store.js
│ saveTask, moveTask, ... (write queue)      │            { userModule, systemModule,
│ getBoardWithTask, getBoardAfterTaskMove... │              boardModule }
│ (pure helpers, also used by the actions)   │
└────────┬───────────────────────────────────┘
         ▼
services/async-storage.service.js  ──>  localStorage['board']
```

### Who owns what

- **Components never call the service directly.** They call actions.
- **`BoardDetails.jsx` owns the handlers** (`onRenameBoard`, `onChangeBoardColor`, `onRemoveBoard`, `onAddTask`, `onUpdateTask`, `onRemoveTask`, `onAddGroup`, …) and passes them down as props (`BoardHeader` → `BoardMenu`, `GroupList` → …). Each handler wraps an action in `try/catch` and shows a toast on error.
- **`BoardIndex.jsx` owns board creation** (`onCreateBoard` → `createBoard` action → navigate to the new board).
- **`TaskDetails.jsx` gets the same handlers** through React Router's `<Outlet context={{ onUpdateTask, onRemoveTask }} />` and `useOutletContext()`.
- **The service owns the data rules** (how a task is added, moved, removed). The rules are written once as pure functions and reused by both the service and the actions.

### The reducer (`src/store/reducers/board.reducer.js`)

```js
case UPDATE_BOARD:
    boards = state.boards.map(board => (board._id === action.board._id) ? action.board : board)
    // Keep the currently open board in sync as well
    board = (state.board && state.board._id === action.board._id) ? action.board : state.board
    newState = { ...state, boards, board }
    break
```

`UPDATE_BOARD` updates both the board list and the open board. (The original starter code only updated `boards`, so the open board went stale – fixed on Day 1.)

### Actions call pattern (`src/store/actions/board.actions.js`)

```js
export function saveTask(boardId, groupId, task) {
    var getOptimisticBoard = task.id ? board => boardService.getBoardWithTask(board, groupId, task) : null
    return _runBoardWrite(boardId, () => boardService.saveTask(boardId, groupId, task), getOptimisticBoard)
}

export function moveTask(boardId, move) {
    return _runBoardWrite(
        boardId,
        () => boardService.moveTask(boardId, move),
        board => boardService.getBoardAfterTaskMove(board, move)
    )
}
```

### Optimistic update – `_runBoardWrite`

```js
var gPendingWrites = 0

async function _runBoardWrite(boardId, serviceWrite, getOptimisticBoard) {
    var currBoard = store.getState().boardModule.board
    if (getOptimisticBoard && currBoard && currBoard._id === boardId) {
        store.dispatch(getCmdUpdateBoard(getOptimisticBoard(currBoard)))   // 1. show now
    }

    gPendingWrites++
    try {
        var savedBoard = await serviceWrite()                                // 2. save
        gPendingWrites--
        if (!gPendingWrites) store.dispatch(getCmdUpdateBoard(savedBoard))  // 3. sync with saved data
        return savedBoard
    } catch (err) {
        gPendingWrites--
        loadBoard(boardId).catch(() => { })                                 // 4. on error, reload real data
        throw err
    }
}
```

- **Updates, deletes and moves** are shown immediately. This includes board changes – `updateBoard` sends only the changed fields:

  ```js
  // board can hold only the fields that changed, e.g. { _id, title }.
  export function updateBoard(board) {
      return _runBoardWrite(
          board._id,
          () => boardService.save(board),
          currBoard => ({ ...currBoard, ...board })
      )
  }
  ```
  Storage (`storageService.put`) merges the fields into the saved board, so a rename never overwrites the lists.
- **Adding** (a group, a task or a board) waits for the save, because the storage creates the new id.
- **Deleting a board** (`removeBoard`) also waits, so the board list never shows a board that is being deleted.
- Saves run in order, so only the **last** finished save has all changes. That is why the store is updated only when `gPendingWrites` returns to 0 (prevents flicker).

### Pure board helpers (`board.service.local.js`)

These functions return a **new** board and never change the one they receive (important because Redux state must not be mutated):

| Function | What it returns |
|---|---|
| `getBoardWithGroup(board, group)` | Board with the group added (no id) or updated |
| `getBoardWithoutGroup(board, groupId)` | Board without that group |
| `getBoardAfterGroupMove(board, { groupId, toIndex })` | Board with the group moved |
| `getBoardWithTask(board, groupId, task)` | Board with the task added (no id) or merged |
| `getBoardWithoutTask(board, groupId, taskId)` | Board without that task |
| `getBoardAfterTaskMove(board, { taskId, fromGroupId, toGroupId, toIndex })` | Board with the task moved |

### The write queue

```js
var gWriteQueue = Promise.resolve()

// Runs writeFunc after all earlier writes are done
function _enqueue(writeFunc) {
    var promise = gWriteQueue.then(writeFunc)
    gWriteQueue = promise.catch(() => { })   // keep the queue going after an error
    return promise
}

// Reads the saved board, applies the change and saves it (one write at a time)
function _updateSavedBoard(boardId, getUpdatedBoard) {
    return _enqueue(async () => {
        var board = await getById(boardId)
        return _save(getUpdatedBoard(board))
    })
}
```

Without the queue, two fast changes (for example adding two cards within half a second) would both read the same old board, and the second save would erase the first. This was found and fixed on Day 2.

---

## 6. Data flow, step by step

### 6.1 Loading a board

1. The user opens `/board/b101`. React Router renders `BoardDetails` (`src/pages/BoardDetails.jsx`).
2. `useEffect` runs with `boardId` from `useParams()` and calls `loadBoard(boardId)`.
3. `loadBoard` (`board.actions.js`) calls `boardService.getById(boardId)`.
4. `getById` calls `storageService.get('board', boardId)`, which reads `localStorage['board']`, waits 500 ms, and finds the board by `_id`.
5. The action dispatches `{ type: SET_BOARD, board }`.
6. The reducer sets `state.boardModule.board`.
7. `BoardDetails` reads it with `useSelector(...)`. Until the loaded board's `_id` matches the URL, it shows "Loading...". If the board is not found, it shows "Board not found".
8. It renders `BoardHeader` and `GroupList`, which renders `GroupPreview` → `TaskList` → `TaskPreview` for every group and task.

### 6.2 Adding a task

1. In a list, the user clicks **"+ Add a card"** (`AddItemForm.jsx`), types a title and presses Enter.
2. `AddItemForm` calls `onAdd(title)`. In `GroupPreview.jsx` that is `title => onAddTask(group.id, title)`.
3. `onAddTask` in `BoardDetails.jsx` calls the action `saveTask(boardId, groupId, { title })`.
4. The task has **no id**, so there is no optimistic update. `_runBoardWrite` calls `boardService.saveTask`.
5. The service queues `_updateSavedBoard`: read the board → `getBoardWithTask` adds `{ ...getEmptyTask(), title, id: makeId() }` to the end of the group → `_save` → `storageService.put`.
6. When the save finishes, the action dispatches `UPDATE_BOARD` with the saved board and the new card appears.
7. The form stays open and empty, ready for the next card.

### 6.3 Editing a task (details modal)

1. The user clicks a card. `TaskPreview.onOpenDetails` navigates to `/board/b101/G100/T102`.
2. The nested route renders `TaskDetails` inside `BoardDetails`'s `<Outlet>`.
3. `TaskDetails` reads the board from the store and finds the task by `taskId` in **any** group (so it still works after the card was dragged elsewhere).
4. The user toggles a label. `onToggleLabel` builds the new `labelIds` and calls `updateTask({ labelIds })`, which calls `onUpdateTask(group.id, { id: task.id, labelIds })` from the outlet context.
5. `onUpdateTask` calls the action `saveTask(boardId, groupId, task)`. The task **has an id**, so:
   - the action first dispatches `UPDATE_BOARD` with `getBoardWithTask(currBoard, groupId, task)` → the label appears instantly, both in the modal and on the card behind it;
   - then the service merges `{ ...currTask, ...task }` into the saved board and saves.
6. Title edits save on Enter or blur (`TitleEditor`); the description saves with the Save button (`DescriptionEditor`); the due date with `DateEditor`.

### 6.4 Deleting a task

1. In the modal, the user clicks **Delete** → `ConfirmBox` opens ("Delete card? … This cannot be undone.").
2. On **Delete**, `onRemove` calls `onRemoveTask(group.id, task.id)` and closes the modal (navigates to `/board/b101`).
3. `onRemoveTask` in `BoardDetails.jsx` calls `removeTask(boardId, groupId, taskId)`.
4. The action dispatches `getBoardWithoutTask(...)` right away → the card disappears instantly.
5. The service removes the task from the saved board and saves. The toast "Card deleted" appears.
6. The same flow works from the quick editor (`TaskEdit.jsx`, trash icon → `ConfirmBox`).

### 6.5 Dragging a task between groups

1. The user drags a card from "Backlog-Server" and drops it in "In Progress" at position 1.
2. `@hello-pangea/dnd` calls `onDragEnd(result)` in `BoardDetails.jsx`:

   ```js
   {
     type: 'task',
     draggableId: 'T102',                              // task id
     source:      { droppableId: 'G100', index: 1 },   // group id + old position
     destination: { droppableId: 'G102', index: 1 }    // group id + new position
   }
   ```
3. `onDragEnd` ignores drops outside a list or in the same place, then calls:

   ```js
   moveTask(boardId, {
     taskId: draggableId,
     fromGroupId: source.droppableId,
     toGroupId: destination.droppableId,
     toIndex: destination.index,
   })
   ```
4. The action dispatches `getBoardAfterTaskMove(...)` immediately → the card stays where it was dropped (no jump back).
5. The service queues the same move on the saved board and saves it.
6. After a refresh, the card is still in its new place.

### 6.6 Creating a board

1. On `/board`, the user clicks the **"Create new board"** tile. `BoardIndex` sets `isCreateOpen` and renders `BoardCreate`.
2. The user picks a color in `ColorPicker` (the preview changes color), types a title and presses Enter / Create. The button is disabled while the title is empty.
3. `BoardCreate` calls `onCreate({ title, backgroundColor })` → `onCreateBoard` in `BoardIndex.jsx`.
4. `onCreateBoard` calls the action `createBoard(...)`, which builds `{ ...getEmptyBoard(), title, style: { backgroundColor }, labels: getDefaultLabels() }` and calls `addBoard(board)`.
5. `addBoard` → `boardService.save(board)` → `storageService.post` gives the board a new `_id` and saves it. The action dispatches `ADD_BOARD`.
6. `onCreateBoard` shows a toast and calls `navigate('/board/' + savedBoard._id)`. The new, empty board opens with "This board has no lists yet. Add one to get started."

### 6.7 Renaming, recoloring and deleting a board

- **Rename:** clicking the title in `BoardHeader` shows an input. Enter or blur calls `onRenameBoard(title)` → `updateBoard({ _id, title })`. The new title (and the browser tab title) appear right away.
- **Background:** "•••" opens `BoardMenu`; a swatch calls `onChangeColor(color)` → `onChangeBoardColor` → `updateBoard({ _id, style: { ...board.style, backgroundColor } })`.
- **Delete:**
  1. "Delete board" in `BoardMenu` opens a `ConfirmBox`: *"Board name" with 2 lists and 5 cards will be deleted. This cannot be undone.*
  2. On confirm, `BoardMenu` shows "Deleting..." and calls `onRemoveBoard()` in `BoardDetails.jsx`.
  3. `onRemoveBoard` awaits `removeBoard(board._id)` (service → `storageService.remove`, reducer → `REMOVE_BOARD`), then `navigate('/board')` and shows the toast *Board "…" deleted*.
  4. It returns `true` or `false`, so the menu can let the user try again if deleting failed.

---

## 7. How drag and drop works

The library is **`@hello-pangea/dnd`** (a maintained fork of Atlassian's `react-beautiful-dnd`). It has three parts:

| Part | Where | What it does |
|---|---|---|
| `<DragDropContext onDragEnd>` | `BoardDetails.jsx` | Wraps the whole board. Calls `onDragEnd` when a drag finishes. |
| `<Droppable>` | `GroupList.jsx` (lists row) and `TaskList.jsx` (each list) | An area you can drop into. |
| `<Draggable>` | each group `<li>` and each task `<li>` | An item you can drag. |

### Two kinds of drags

```jsx
// GroupList.jsx – the row of lists
<Droppable droppableId="board" direction="horizontal" type="group">
  ...
  <Draggable key={group.id} draggableId={group.id} index={idx}>

// TaskList.jsx – one list of cards
<Droppable droppableId={groupId} type="task">
  ...
  <Draggable key={task.id} draggableId={task.id} index={idx}>
```

- `type="group"` and `type="task"` keep the two apart: a card can only be dropped into a card list, a list only into the row of lists.
- **The task list's `droppableId` is the group id.** That is how `onDragEnd` knows the source and target group.
- **The group is dragged by its header**: `GroupPreview` puts `dragHandleProps` on `<header className="group-header">`. Cards are dragged from anywhere on the card.
- `onDragEnd` checks `result.type` and calls `moveGroup` or `moveTask`.

### The move logic (pure function)

```js
// toIndex is the position in the target list after the task was taken out.
function getBoardAfterTaskMove(board, { taskId, fromGroupId, toGroupId, toIndex }) {
    var fromGroup = board.groups.find(group => group.id === fromGroupId)
    var toGroup = board.groups.find(group => group.id === toGroupId)
    var task = fromGroup && fromGroup.tasks.find(task => task.id === taskId)
    if (!task || !toGroup) return board

    var groups = board.groups.map(group => {
        if (group.id !== fromGroupId && group.id !== toGroupId) return group
        var tasks = group.tasks.filter(currTask => currTask.id !== taskId)
        if (group.id === toGroupId) tasks.splice(toIndex, 0, task)
        return { ...group, tasks }
    })
    return { ...board, groups }
}
```

"Remove, then insert at `toIndex`" works for both cases: moving inside one list and moving between lists. The task is found **by id**, not by index, which makes it safe even if the list changed.

### Visual feedback

- The dragged card gets `is-dragging` → `transform: rotate(3deg)` and a stronger shadow (like Trello).
- The dragged list tilts by 2deg.
- The list under the cursor gets `is-drag-over` → a light grey background.
- An empty list keeps `min-height: 8px` so you can still drop into it.

### Keyboard support

Focus a card (Tab), press **Space** to pick it up, use the **arrow keys** to move, **Space** to drop. **Enter** opens the card (`onCardKeyDown` in `TaskList.jsx`).

### One scroll container (important)

The library supports only **one scroll container** around each droppable. At first the board scrolled sideways and every card list also scrolled down, which caused the warning "unsupported nested scroll container". The fix (in `GroupList.css`):

- `.group-list` has `overflow: auto` – it is the **only** scroll area (sideways and down).
- Card lists do **not** scroll by themselves; a long list makes the board scroll down.
- Spacing between draggables uses `margin`, not `gap`, because the library measures margins.

---

## 8. localStorage and legacy data migration

### What is stored

| localStorage key | Content |
|---|---|
| `board` | Array of all boards (JSON) |
| `boardDemoVersion` | Number. Which demo data version this browser already has. Current: `1` |
| `user`, `loggedinUser` (session) | Starter user service data |

`async-storage.service.js` reads and writes `localStorage['board']` and waits 500 ms on each call to simulate a server.

### Seeding and upgrading – `_createBoards()`

`_createBoards()` runs once when `board.service.local.js` is first imported (before any query):

```js
function _createBoards() {
    var boards = loadFromStorage(STORAGE_KEY)
    var savedVersion = loadFromStorage(DEMO_VERSION_KEY) || 0

    // Fresh browser (never seeded): save all the demo boards.
    // An empty list with a saved version means the user deleted every board - keep it empty.
    if (!boards || (!boards.length && !savedVersion)) {
        saveToStorage(STORAGE_KEY, boardsData)
        saveToStorage(DEMO_VERSION_KEY, DEMO_VERSION)
        return
    }

    if (savedVersion >= DEMO_VERSION) return

    // Saved data from an older version of the app.
    // Keep every existing board and task, only fill in missing fields
    // and add the demo boards that are not there yet.
    var existingIds = boards.map(board => board._id)
    var existingTitles = boards.map(board => board.title)
    var newDemoBoards = boardsData.filter(demoBoard =>
        !existingIds.includes(demoBoard._id) && !existingTitles.includes(demoBoard.title)
    )
    var upgradedBoards = boards.map(_addMissingFields)
    saveToStorage(STORAGE_KEY, [...upgradedBoards, ...newDemoBoards])
    saveToStorage(DEMO_VERSION_KEY, DEMO_VERSION)
}
```

Three cases:

| Browser state | What happens |
|---|---|
| **Fresh** (no `board` key) | All 3 demo boards are saved. |
| **Empty list, no version key** (only possible with an older app version) | Treated as fresh – demo boards are saved. |
| **Old data, no version key** | Existing boards are kept and upgraded; missing demo boards are added; a demo board with the same title as a saved board is skipped (no duplicate). |
| **Version key already 1** | Nothing changes. A demo board the user deleted does not come back. |
| **Empty list + version key** (the user deleted every board) | Stays empty. The board list shows "You don't have any boards yet…" and the create tile. |

`_addMissingFields` only adds defaults for fields that are missing – it never overwrites existing values:

```js
function _addMissingFields(board) {
    var fullBoard = { ...getEmptyBoard(), ...board }
    fullBoard.groups = fullBoard.groups.map(group => {
        var tasks = (group.tasks || []).map(task => ({ ...getEmptyTask(), ...task }))
        return { ...getEmptyGroup(), ...group, tasks }
    })
    return fullBoard
}
```

### Why this was needed (the bug it fixed)

The browser at `localhost:5173` had a board saved **before Day 1**: random `_id` (`8GYun`), **no `style` field**, and 6 "New task" cards from an old test button. The old seeding only ran when storage was empty, so:

1. the new demo boards never appeared, and
2. the board tile had no background, so the white title was invisible on white.

The fix (commit `a8dbe86`) added the migration above plus a CSS fallback color (`--board-default-bg`) for boards without `style`.

A copy of that original data is kept at `~/Documents/TaskFlow-backups/legacy-board-5173-backup-2026-12-27.json` (outside the repository).

**Rule for the future:** when `board.json` gets new demo boards, increase `DEMO_VERSION` in `board.service.local.js`.

---

## 9. Technologies and why they are used

| Technology | Version (installed) | Why |
|---|---|---|
| React | 18.3.1 | UI library used in the course. Function components and hooks. |
| Vite + `@vitejs/plugin-react-swc` | 4.5.3 | Fast dev server and build. Came with the starter. |
| Redux (`legacy_createStore`) | 4.2.1 | Global state for boards and users, following the course pattern (actions + reducers + store). |
| React Redux | 8.1.3 | `Provider` and `useSelector` to connect components to the store. |
| React Router DOM | 6.23.1 | Routes, URL params (`useParams`), nested routes and `<Outlet>` for the task modal. |
| @hello-pangea/dnd | 18.0.1 | Drag and drop for cards and lists. Supports React 18, mouse and keyboard, smooth animation. It ships its own internal `react-redux@9` / `redux@5`; our app's versions are not affected. |
| Axios | 1.7.2 | HTTP client for the future backend (`http.service.js`). Not used in local mode. |
| Socket.io client | 4.7.5 | Real-time updates for the future backend. A dummy socket is used in local mode. |
| ESLint 8 (+ react, react-hooks, react-refresh plugins) | 8.57.0 | Code quality. Config in `.eslintrc.cjs`. |
| localStorage | – | Persistence until there is a backend. |

---

## 10. Implemented features and verified test results

### Features

**Boards**
- Board list with colored tiles, star indicator and a "★ Starred boards" section (`BoardIndex.jsx`)
- Create a board: Trello-like popup with preview, 9 background colors and a required title; the new board opens right away and starts with 6 default labels
- Rename a board by clicking its title
- Change the board background from the board menu ("•••")
- Delete a board with confirmation (shows how many lists and cards will be deleted), then return to the board list
- Empty board list: "You don't have any boards yet…" + create tile; stays empty after refresh
- Board page by URL `/board/:boardId`, "Loading..." and "Board not found" states
- Board header with title, star toggle (persisted), member avatars
- Browser tab shows the board name

**Lists (groups)**
- Add ("+ Add another list"), rename (click the title; Enter or blur saves, Escape cancels), delete (with confirmation that shows the card count)
- Reorder by dragging the list header
- Empty state: "This board has no lists yet. Add one to get started."

**Cards (tasks)**
- Add ("+ Add a card", form stays open for fast adding)
- Card preview with labels, due date (red when overdue), description icon, members
- Quick edit (pencil): title, labels, due date, delete
- Details modal (click the card): title, description, labels, members, due date, delete with confirmation; closes with Escape, outside click or ✕; has its own URL
- Reorder inside a list and move between lists by drag and drop (mouse and keyboard)
- Empty state: "No cards yet"

**General**
- Updates, deletes and moves appear instantly (optimistic updates)
- Writes are queued so fast changes are never lost
- The browser asks "Leave site? Changes may not be saved" if you reload during a save
- In-page confirmation popups instead of `window.confirm`
- Toast messages for success and errors
- Legacy localStorage data is upgraded without losing anything

### Verified test results

All tests below were run in Chrome on a local dev server, with test data removed afterwards.

| Test | Result |
|---|---|
| `npm run build` | Pass |
| `npm run lint` | Pass – 0 errors, 0 warnings |
| Board list → open board → back → open another board; direct URLs | Pass |
| Unknown board id shows "Board not found"; unknown card id shows "card not found" | Pass |
| Add 2 lists quickly; rename a list; Escape cancels rename; delete list with confirmation | Pass |
| Add 2 cards quickly; quick-edit title, labels and due date; delete card with confirmation; cancel keeps the card | Pass |
| Drag card between lists (mouse and keyboard) | Pass |
| Reorder cards inside a list; reorder lists | Pass |
| Drag while the board is scrolled sideways | Pass, no console warnings |
| After reload: new order kept; 11/11 cards present, no duplicates, moved cards keep their fields | Pass |
| Modal: edit title, description, labels, members, due date → all saved after reload | Pass |
| Modal: open from the URL after a refresh | Pass |
| Modal: close with Escape, outside click, ✕; Escape closes an open panel first | Pass |
| Changes to one board do not change other boards | Pass |
| Empty board message and adding its first list | Pass |
| Legacy data (copy of the old 5173 board): migrated, 8/8 cards kept, original label colors kept, drag and modal edits work | Pass |
| Fresh storage → exactly 3 demo boards; Day 2 data without version key → no duplicates; deleted demo board does not return | Pass |
| "Leave site?" prompt only while a save is running (checked with a synthetic `beforeunload` event) | Pass |
| **Phase 4:** create board popup – Escape and outside click close it; Create disabled without a title | Pass |
| **Phase 4:** create a board with a chosen color → opens the new board, color, title and 6 default labels saved | Pass |
| **Phase 4:** rename a board (instant, tab title updates); Escape cancels | Pass |
| **Phase 4:** change background from the board menu (instant); menu closes on outside click | Pass |
| **Phase 4:** add a list and a card on the new board; after refresh title, color, list and card are kept | Pass |
| **Phase 4:** delete board – cancel keeps it; confirm deletes it, goes to `/board`, toast shown; the old URL shows "Board not found"; other boards unchanged | Pass |
| **Phase 4:** delete all boards → empty state + create tile; still empty after refresh; create the first board from the empty state | Pass |
| **Phase 4:** legacy data – upgraded as before; old board renamed and recolored; 8/8 cards and original label colors kept | Pass |
| **Phase 4:** star toggle is instant and persists; starred board appears in "Starred boards" | Pass |
| Local signup / login / logout still work | Pass (Day 1) |
| Browser console errors | None |

---

## 11. Missing features and known limitations

### Missing features

- Checklists, comments, attachments and activity log
- Board background images (only solid colors for now)
- Undo after deleting a board
- Filters and search
- Board members management (adding new members to a board)
- Login and signup pages still use the starter design
- Mobile layout pass
- **Backend** (Node.js / Express / MongoDB) and real-time updates with sockets

### Known limitations

| Limitation | Details |
|---|---|
| Simulated delay | Every read and write waits 500 ms (`async-storage.service.js`), so a save takes about 1 second. Updates appear instantly, but adding a card waits for the save. |
| Reload during a save | Reloading in that ~1 second window would lose the change, so the browser shows a "Leave site?" prompt. |
| Lists do not scroll separately | A very long list makes the whole board scroll down. This is the trade-off for reliable drag and drop (one scroll container). |
| `npm run build` uses local services | Set `VITE_REMOTE=true` when building for a real backend. |
| Dependency warnings | `npm audit` reports 22 vulnerabilities in packages from the starter (axios, vite, react-router, socket.io, …). None come from `@hello-pangea/dnd`. `npm audit fix` was **not** run (needs approval, may cause breaking upgrades). |
| Bundle size | About 396 kB JS (128 kB gzipped); the drag and drop library adds about 107 kB. |
| Board menu button | Clicking "•••" while the menu is open keeps it open (close with ✕, Escape or a click outside). |
| Accessibility | A list header is announced as a button (it is the drag handle). |
| Starter leftovers | `count` in `user.reducer.js`, `ImgUploader.jsx`, and unused images in `public/img/`. |
| Mixed line endings | Some starter files use CRLF, newer files use LF. Each file kept its original style. |

---

## 12. Git branch and commit history

- **Current branch:** `ai-development` (all development work)
- **`main`:** unchanged at `a1e2705`, same as `origin/main` on GitHub
- **Remote:** `origin` → `https://github.com/roniz26493-cmyk/taskflow.git`
- `ai-development` has **not been pushed** to GitHub and **not merged** into `main`.

| Commit | Date | Message |
|---|---|---|
| `94d823e` | 2026-12-27 | Phase 4: board management |
| `e134395` | 2026-12-27 | Day 3: drag and drop, task details modal, instant updates |
| `a8dbe86` | 2026-12-27 | Fix blank board tile and missing demo boards for older saved data |
| `b0162b9` | 2026-12-27 | Day 2: group/task CRUD UI, Trello-like styling, starter cleanup |
| `0682345` | 2026-12-27 | Day 1: board details route, board components, group/task CRUD in store |
| `8ed65bd` | 2026-12-27 | Add ESLint config, default to local services, fix lint errors |
| `602c0c5` | 2026-12-27 | Add AI development guidelines |
| `a1e2705` | 2026-11-29 | Initial commit - TaskFlow project setup (`main`) |

To see the full diff of the work: `git diff main..ai-development --stat`

---

## 13. Likely instructor questions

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
