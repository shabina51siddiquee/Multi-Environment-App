# MultiEnv Ticket Management System: Docker Deployment : Shabina Naj

A React frontend and two Flask backends (Development and Production) deployed locally with Docker Compose. Each environment has its own container, configuration and database. A single Nginx entry point serves the UI and routes API calls to the right backend.

## Objectives
- Containerise the frontend and both backends with their own Dockerfiles.
- Run everything with one `docker-compose.yml` on a dedicated network.
- Keep development and production configuration and data separate.
- Serve the UI on port 3000, the dev API on 3001 and the prod API on 3002.

## Tech stack
React 19 (Create React App), React Router 7, Axios · Nginx 1.27 · Python 3.12, Flask 3.1, Flask-PyMongo, Gunicorn · MongoDB 7 · Docker, Docker Compose

## Architecture
```mermaid
flowchart LR
    B[Browser] -->|:3000| F[frontend: Nginx + React]
    B -->|:3001| D[dev-backend: Flask]
    B -->|:3002| P[prod-backend: Flask]
    F -->|/api/dev/*| D
    F -->|/api/prod/*| P
    D -->|multienv_dev| M[(mongo, internal only)]
    P -->|multienv_prod| M
```
Details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

## Project structure
```
MultienvApp/
├── backend/
│   ├── dev/   app.py, templates/, requirements.txt, Dockerfile, .env.example
│   └── prod/  app.py, templates/, requirements.txt, Dockerfile, .env.example
├── frontend/  src/, public/, package.json, package-lock.json, Dockerfile, nginx.conf
├── docs/      analysis, architecture, Docker setup, deployment, testing, troubleshooting, viva
├── screenshots/
├── scripts/smoke-test.sh
├── submission/submission-info.txt
└── docker-compose.yml
```

## Ports
| Service | URL | Container port |
|---|---|---|
| Frontend | http://localhost:3000 | 3000 |
| Development backend | http://localhost:3001 | 3001 |
| Production backend | http://localhost:3002 | 3002 |
| MongoDB | not published | 27017 |

## Prerequisites
Docker Desktop (Windows/macOS, WSL2 backend on Windows) or Docker Engine + Compose plugin (Linux). Ports 3000 to 3002 free.

## Install and deploy
```bash
cp backend/dev/.env.example backend/dev/.env
cp backend/prod/.env.example backend/prod/.env
docker compose config -q
docker compose up -d --build
docker compose ps        # wait until all 4 services are (healthy)
```
Full guide: [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md)

## Access URLs
- Home: http://localhost:3000
- Development tickets: http://localhost:3000/dev
- Production tickets: http://localhost:3000/prod
- Dev backend admin page / API: http://localhost:3001 · http://localhost:3001/api/tickets
- Prod backend admin page / API: http://localhost:3002 · http://localhost:3002/api/tickets

The database starts empty. Add tickets from the backend admin pages (ports 3001 / 3002).

## Testing
```bash
bash scripts/smoke-test.sh
```
Results: [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md)

## Useful commands
```bash
docker compose ps                     # status
docker compose logs -f dev-backend    # logs
docker compose restart prod-backend   # restart one service
docker compose up -d --build          # rebuild after changes
docker compose down                   # stop and remove (data kept)
docker compose down -v                # also delete database volume
```

## Documentation
[Analysis](docs/PROJECT_ANALYSIS.md) · [Architecture](docs/ARCHITECTURE.md) · [Docker setup](docs/DOCKER_SETUP.md) · [Deployment](docs/DEPLOYMENT_GUIDE.md) · [Testing](docs/TESTING_REPORT.md) · [Troubleshooting](docs/TROUBLESHOOTING.md) · [Viva](docs/VIVA_PREPARATION.md)

## Screenshots
| Home | Development | Production |
|---|---|---|
| ![Home](screenshots/03-frontend-dashboard.png) | ![Dev](screenshots/04-development-environment-chrome.png) | ![Prod](screenshots/05-production-environment-chrome.png) |

Development and production pages captured in Chrome. Headless-browser captures of the same pages: [dev](screenshots/04-development-environment.png), [prod](screenshots/05-production-environment.png).

API responses: [dev](screenshots/06-development-api.png), [prod](screenshots/07-production-api.png). Terminal: [containers](screenshots/01-docker-containers.png), [compose services](screenshots/02-compose-services.png), [network](screenshots/08-docker-network.png), [backend logs](screenshots/09-backend-logs.png), [frontend logs](screenshots/10-frontend-logs.png), [integration test](screenshots/11-integration-test.png) (plain-text copies in `screenshots/*.txt`).

## Limitations and assumptions
- Local deployment only; no HTTPS and no authentication (the original app has none).
- One MongoDB server holds both databases (`multienv_dev`, `multienv_prod`). It is reachable only inside the Docker network. A real production setup would use a separate, authenticated database server.
- The original README listed `localhost:3001/dev` and `localhost:3002/prod`; those routes do not exist in the backends. `/dev` and `/prod` are frontend routes on port 3000.
- `src/App.test.js` is the unchanged CRA placeholder test and does not run (testing library not installed).
