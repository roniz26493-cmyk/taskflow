# TaskFlow backend

Express + MongoDB API for TaskFlow. The contract is in `../docs/API.md`.

## Setup

```
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run dev              # http://localhost:3030
```

## Env vars (`backend/.env`, never committed)

| Var | Meaning |
|---|---|
| `PORT` | Server port, default `3030` |
| `NODE_ENV` | `production` serves `../dist` and disables CORS. Cookies are `secure` unless it is `development` or `test` |
| `MONGO_URL` | MongoDB connection string (Atlas URI), default `mongodb://127.0.0.1:27017` |
| `DB_NAME` | Database name, default `taskflow_db` |
| `SECRET` | Encrypts the login cookie. Required unless `NODE_ENV` is `development` or `test` (otherwise, including when `NODE_ENV` is unset, the server refuses to start). `npm run dev` sets `NODE_ENV=development`. Generate one: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `DEMO_PASSWORD` | Password of the demo users, used only by `npm run seed` |

## Scripts

**Deployment:** never use `npm run dev` in deployment (with `NODE_ENV` unset it enables the dev secret fallback). Deploy with `npm start`, `NODE_ENV=production` and a real `SECRET`.

- `npm start` - run the server
- `npm run dev` - run with auto-restart
- `npm run seed` - create demo users and boards from `../src/data/board.json`. Refuses if data exists. `npm run seed -- --reset` prints the database name, then deletes all users and boards first (refused when `NODE_ENV=production`). Needs `DEMO_PASSWORD`. Each member of the demo boards becomes a user (username = full name, lowercase, no spaces) and a user `demo` is added to every board
- `npm test` - node:test tests against an in-memory MongoDB (`mongodb-memory-server` downloads a mongod binary on the first run)

## Folder structure

```
server.js            express app (createApp), starts listening when run directly
api/auth/            signup, login, logout
api/user/            users
api/board/           boards (groups and tasks live inside the board document)
middlewares/         requireAuth (+ requireAdmin)
services/            db (MongoClient singleton), logger, util
scripts/seed.js      demo data
test/                node:test tests
```

Request flow: **route -> controller -> service -> db**. Routes pick the middleware and the controller, controllers read the request and send the response, services hold the rules and talk to MongoDB. Services throw errors with a `status`; one error middleware in `server.js` sends `{ err }`.

## How auth works

1. Signup/login checks the input (strings only), hashes/compares the password with bcrypt (10 rounds) and sets the cookie `loginToken`.
2. The cookie holds `{ _id, fullname, isAdmin }` encrypted with Cryptr and `SECRET`. It is `httpOnly`, `sameSite: lax` and `secure` in production.
3. `requireAuth` decrypts the cookie and sets `req.loggedinUser`, or answers `401`.
4. Boards: only members can read/update; only the creator or an admin can delete. `password` is removed in the service layer and never returned.
5. The token expires after 7 days. On every request `requireAuth` re-reads the user from the db: a deleted user gets `401` and `isAdmin` always comes from the db.
6. Login throttle: after 10 failed logins for the same username within 15 minutes the server answers `429`. It is per username (not per IP), kept in memory, so it resets when the server restarts. There is no rate limit on signup.

The login cookie only works when the app is opened on `http://localhost:5173` (the API is `http://localhost:3030`). Opening it on `127.0.0.1` will not send the cookie.

Board members: the creator always stays a member; other members must be existing users and their name and image are taken from the users collection.
