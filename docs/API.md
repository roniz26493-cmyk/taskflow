# API Contract

Shared contract between the frontend and the Express backend. Change it only through the lead session, with a `docs/DECISIONS.md` entry.

## Conventions
- Base URL: `/api` (dev: `http://localhost:3030/api`, already set in `src/services/http.service.js`).
- JSON bodies. Errors: `{ "err": "message" }` with status `400` invalid input · `401` not logged in · `403` not allowed · `404` not found · `409` conflict · `500` server error.
- Authentication: httpOnly cookie `loginToken` (encrypted `{ _id, fullname, isAdmin }`), sent automatically (`withCredentials: true`).
- Never return `password`. All ids are strings (Mongo `ObjectId` as hex).

## Auth
| Method | Path | Body | Response |
|---|---|---|---|
| POST | `/auth/signup` | `{ username, password, fullname, imgUrl? }` | `201` user, sets cookie · `400` · `409` username taken |
| POST | `/auth/login` | `{ username, password }` | `200` user, sets cookie · `401` wrong credentials |
| POST | `/auth/logout` | – | `200 { msg }`, clears cookie |

Validation: `username` 3–20 chars `[a-zA-Z0-9_.-]`, `password` ≥ 6 chars, `fullname` 1–40 chars. All must be strings.

## Users (login required)
| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/user` | – | `200 [user]` (for adding board members) |
| GET | `/user/:id` | – | `200` user · `404` |
| PUT | `/user/:id` | `{ fullname?, imgUrl? }` | `200` user · `403` unless self or admin |
| DELETE | `/user/:id` | – | `200` · `403` unless admin |

## Boards (login required)
| Method | Path | Body | Response |
|---|---|---|---|
| GET | `/board` | – | `200 [miniBoard]` boards where the user is a member |
| GET | `/board/:id` | – | `200` board · `403` not a member · `404` |
| POST | `/board` | board without `_id` | `201` board. Server sets `_id`, `createdAt`, `createdBy`, adds the creator to `members` |
| PUT | `/board/:id` | full board | `200` saved board · `403` · `404`. Server keeps `_id`, `createdAt`, `createdBy` |
| DELETE | `/board/:id` | – | `200` · `403` unless creator or admin |

- `miniBoard` = `{ _id, title, isStarred, style, createdBy, members }`.
- Group and task changes are saved with `PUT /board/:id` of the whole board. The frontend applies the same pure helpers it uses today (`getBoardWithTask`, …) and keeps its write queue, so local and remote services share one set of function names.
- Last write wins. Real-time sync (sockets) is out of scope unless approved.

## Shared data model
Fields marked **new** are added for C1–C4 and must get defaults in `getEmptyTask()` and in the backend.

```
user  { _id, username, password (bcrypt hash, never returned), fullname, imgUrl, isAdmin, createdAt }

board { _id, title, isStarred, createdAt,
        createdBy { _id, fullname, imgUrl },
        style { backgroundColor },
        labels  [{ id, title, color }],
        members [{ _id, fullname, imgUrl }],
        groups  [{ id, title, tasks[] }],
        activities [] }

task  { id, title, description,
        dueDate      "YYYY-MM-DD" | "",
        dueComplete  boolean                              (new, C4)
        labelIds [], memberIds [],
        checklists [{ id, title, todos [{ id, title, isDone }] }]   (new, C1)
        cover { color: "" | css color, imgUrl: "" | url }           (new, C2)
        attachments [{ id, name, url, isImage, createdAt }]         (new, C3)
      }
```

- Group and task ids are created by the frontend (`makeId()`); board and user ids by the server (local mode: `async-storage.service.js`).
- Images and attachments are stored as URLs. File uploads are out of scope unless approved.
- Authorization: a user may read and update a board only if they are in `board.members`; only `createdBy` or an admin may delete it.
