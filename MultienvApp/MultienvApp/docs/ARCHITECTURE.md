# Architecture

```mermaid
flowchart LR
    B[Browser] -->|:3000| F["frontend<br/>Nginx + React build"]
    B -->|:3001 direct| D["dev-backend<br/>Flask + Gunicorn"]
    B -->|:3002 direct| P["prod-backend<br/>Flask + Gunicorn"]
    F -->|/api/dev/* to /api/*| D
    F -->|/api/prod/* to /api/*| P
    D -->|multienv_dev| M[("mongo<br/>MongoDB 7, no published port")]
    P -->|multienv_prod| M
    subgraph net [Docker network: multienv-net]
        F
        D
        P
        M
    end
```

## Components
| Service | Image | Internal port | Published | Role |
|---|---|---|---|---|
| frontend | `multienvapp-frontend` (nginx:1.27-alpine) | 3000 | 3000:3000 | Serves React build, reverse proxy |
| dev-backend | `multienvapp-dev-backend` (python:3.12-slim) | 3001 | 3001:3001 | Development Flask API |
| prod-backend | `multienvapp-prod-backend` (python:3.12-slim) | 3002 | 3002:3002 | Production Flask API |
| mongo | `mongo:7.0` | 27017 | not published | Data store, volume `mongo-data` |

## Request flow (http://localhost:3000/dev)
1. Browser requests `/dev`; Nginx has no such file, so it returns `index.html` (SPA fallback); React Router renders the Dev page.
2. The page calls `GET /api/dev/tickets` on the same origin (port 3000), so no CORS is involved.
3. Nginx rewrites it to `/api/tickets` and forwards it to `http://dev-backend:3001` (service name resolved by Docker DNS `127.0.0.11`).
4. Flask queries `multienv_dev.todos` and returns JSON `{"environment": "Development", "tasks": [...]}`.

The browser cannot resolve `dev-backend` / `prod-backend`; only containers on `multienv-net` can. That is why the frontend uses relative URLs and Nginx does the routing.

## Dev / prod separation
- Separate source folders, Dockerfiles, images and containers.
- Separate env files: `backend/dev/.env` and `backend/prod/.env`.
- Separate databases (`multienv_dev`, `multienv_prod`): data written to one never appears in the other.
- Separate proxy paths (`/api/dev/`, `/api/prod/`) and ports (3001, 3002).
