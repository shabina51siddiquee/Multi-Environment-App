# Project Analysis

## Existing architecture (as cloned)
| Part | Location | Technology |
|---|---|---|
| Frontend | `frontend/` | React 19 (Create React App / `react-scripts` 5.0.1), `react-router-dom` 7, `axios` |
| Development backend | `backend/dev/` | Flask + Flask-PyMongo + flask-cors, Jinja template `templates/index.html` |
| Production backend | `backend/prod/` | Same code as dev; differs only in the `environment` label, page title and port |

Both backends store tickets in a MongoDB collection named `todos`.

## Frontend
- Routes (`src/App.js`): `/` (Home), `/dev` and `/prod` (both render `Tickets`).
- `src/pages/Tickets.js` called `http://localhost:3001/api/tickets` (dev) and `http://localhost:3002/api/tickets` (prod) directly.
- Build: `npm run build` (static files in `build/`).

## Backend endpoints (identical in dev and prod)
| Method | Path | Purpose |
|---|---|---|
| GET | `/` | HTML admin page listing tickets |
| POST | `/add` | Create ticket (form fields `title`, `description`) |
| GET | `/complete/<id>` | Toggle completed |
| GET | `/delete/<id>` | Delete ticket |
| GET | `/api/tickets` | JSON: `{"tasks": [...], "environment": "Development" or "Production"}` |

## Environment variables
| Variable | Used by | Notes |
|---|---|---|
| `MONGO_URI` | `app.py` (`os.getenv('MONGO_URI')`) | Required. The database name in the URI path is used by `mongo.db` |
| `PORT` | Gunicorn command in the Dockerfile | 3001 dev, 3002 prod (listed in original README) |

## Issues found
1. No Dockerfiles, no `docker-compose.yml` (README referenced them but they were missing).
2. MongoDB is required but not provided; without `MONGO_URI` the app fails at import.
3. No `package-lock.json` (non-reproducible `npm install`).
4. Python requirements unpinned; no production WSGI server (`app.run(debug=True)` only).
5. Frontend hard-coded `localhost:3001/3002`; no reverse proxy.
6. No health endpoint.
7. `src/App.test.js` still tests the CRA "learn react" text and `@testing-library/react` is not installed, so `npm test` cannot pass (not part of the build; left unchanged).
8. Original README lists `localhost:3001/dev` and `localhost:3002/prod`; those backend paths do not exist (the `/dev` and `/prod` routes are frontend routes on port 3000).

## Implementation plan (carried out)
1. Add a MongoDB container (separate databases `multienv_dev` / `multienv_prod`).
2. Pin Python dependencies, add Gunicorn, add a `/health` route.
3. Dockerfile per backend; multi-stage Dockerfile for the frontend (Node build, Nginx serve).
4. Nginx reverse proxy: `/api/dev/*` to dev-backend, `/api/prod/*` to prod-backend; SPA fallback.
5. Change `Tickets.js` to relative URLs (`/api/dev/tickets`, `/api/prod/tickets`).
6. `docker-compose.yml` with one bridge network, health checks and restart policies.
