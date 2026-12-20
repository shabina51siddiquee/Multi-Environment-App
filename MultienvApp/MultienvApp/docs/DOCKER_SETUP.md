# Docker Setup

## Dockerfiles
| File | What it does |
|---|---|
| `backend/dev/Dockerfile` | `python:3.12-slim`; installs pinned `requirements.txt`; copies `app.py` + `templates/`; runs as non-root user `app`; starts `gunicorn app:app --bind 0.0.0.0:${PORT}` (PORT=3001); health check calls `/health` |
| `backend/prod/Dockerfile` | Same steps, PORT=3002. Kept as a separate file so prod can change independently of dev |
| `frontend/Dockerfile` | Multi-stage. Stage 1 (`node:20-alpine`) runs `npm install` (from `package-lock.json`) and `npm run build`. Stage 2 (`nginx:1.27-alpine`) copies only the `build/` output and `nginx.conf`. The final image has no Node.js or `node_modules` |

Each service has its own Dockerfile because each has a different runtime (Python vs Node/Nginx) and dev/prod must be built and changed independently.

## Docker Compose (`docker-compose.yml`)
- `mongo`: `mongo:7.0`, data in named volume `mongo-data`, health check `mongosh ... ping`. No published port.
- `dev-backend` / `prod-backend`: built from their folders, `env_file` loads `backend/<env>/.env`, start only after `mongo` is healthy.
- `frontend`: starts only after both backends are healthy.
- All services: `restart: unless-stopped`, network `multienv-net`.

## Networking
All containers join the bridge network `multienv-net`. Docker's DNS lets containers reach each other by service name (`mongo`, `dev-backend`, `prod-backend`). The browser is outside that network, so it only uses published ports on `localhost`.

## Port mapping (`host:container`)
`3000:3000` frontend, `3001:3001` dev-backend, `3002:3002` prod-backend. MongoDB's 27017 stays internal.

(`docker ps` also shows `80/tcp` on the frontend: that is the `EXPOSE 80` inherited from the nginx base image. Nothing listens on it and it is not published.)

## Environment variables
`env_file` injects `backend/dev/.env` into dev-backend and `backend/prod/.env` into prod-backend at container start:
- `PORT`: Gunicorn bind port.
- `MONGO_URI`: `mongodb://mongo:27017/multienv_dev` (dev) or `.../multienv_prod` (prod).

## Logs
```bash
docker compose logs              # all services
docker compose logs -f frontend  # follow one service
docker compose logs --tail 50 dev-backend
```
