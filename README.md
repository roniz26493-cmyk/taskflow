# TaskFlow

A Trello clone built with React, Redux and Vite as a Fullstack Coding Academy graduation project.

Boards, lists and cards with full CRUD, drag and drop, and a routable card details modal. Data is stored in MongoDB through an Express backend with secure login (or in localStorage for frontend-only development).

## Run

```bash
npm install
npm run dev              # frontend only, data in localStorage
npm run lint
npm run build            # production build (uses the backend)
```

With the backend (Express + MongoDB, see [backend/README.md](backend/README.md)):

```bash
cd backend && npm install
npm run dev              # needs MONGO_URL in backend/.env (MongoDB Atlas)
# or, without a database:  DEMO_PASSWORD=<choose one> npm run dev:memory
cd .. && npm run dev:remote   # frontend at http://localhost:5173, /api is forwarded to port 3030
```

## Deployment

Render + MongoDB Atlas: see [backend/README.md](backend/README.md#deployment-render--mongodb-atlas) and `render.yaml`.

## Documentation

- [Requirements](docs/REQUIREMENTS.md)
- [Technical specification](docs/TECH_SPEC.md)
- [API contract](docs/API.md)
- [Design](docs/DESIGN.md)
- [Decisions](docs/DECISIONS.md)
- [Progress](docs/PROGRESS.md)
- [Instructor Q&A](docs/INSTRUCTOR_QA.md)
- [Project instructions for AI agents](CLAUDE.md)
