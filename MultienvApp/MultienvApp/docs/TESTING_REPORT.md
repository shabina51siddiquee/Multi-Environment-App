# Testing Report

**Environment:** Windows 11, Docker 28.0.1, Docker Compose v2.33.1 (Docker Desktop), local deployment.
**Date:** 2026-12-20. **Raw output:** [`test-evidence.txt`](test-evidence.txt) (final run, after the fix below), screenshots in [`../screenshots/`](../screenshots/).

Before testing, tickets were added through each backend's own `POST /add` endpoint (dev: "Fix login bug", "Add dark mode"; prod: "Release v1.0"). The suite was executed twice, so each ticket appears twice in the data.

| ID | Description | Steps | Expected | Actual | Result | Evidence |
|---|---|---|---|---|---|---|
| T01 | Home page | `GET http://localhost:3000/` | 200 | 200 | PASS | test-evidence.txt, 03-frontend-dashboard.png |
| T02 | `/dev` route + refresh | `GET http://localhost:3000/dev` (direct load = refresh) | 200, React shell | 200, `id="root"` present | PASS | test-evidence.txt |
| T03 | `/prod` route + refresh | `GET http://localhost:3000/prod` | 200, React shell | 200, `id="root"` present | PASS | test-evidence.txt |
| T04 | Dev health | `GET :3001/health` | 200, Development, connected | `{"status":"ok","environment":"Development","database":"connected"}` | PASS | test-evidence.txt |
| T05 | Prod health | `GET :3002/health` | 200, Production, connected | `{"status":"ok","environment":"Production","database":"connected"}` | PASS | test-evidence.txt |
| T06 | Dev API direct | `GET :3001/api/tickets` | JSON, environment Development | dev tickets only, `"environment":"Development"` | PASS | 06-development-api.png |
| T07 | Prod API direct | `GET :3002/api/tickets` | JSON, environment Production | prod tickets only, `"environment":"Production"` | PASS | 07-production-api.png |
| T08 | Proxy to dev | `GET :3000/api/dev/tickets` | same as T06 | identical JSON, Development | PASS | test-evidence.txt, 09-backend-logs.txt (requests from Nginx IP 172.19.0.5) |
| T09 | Proxy to prod | `GET :3000/api/prod/tickets` | same as T07 | identical JSON, Production | PASS | test-evidence.txt |
| T10 | Environment isolation | Search prod ticket in dev and dev ticket in prod | 0 matches each | 0 and 0 | PASS | test-evidence.txt |
| T11 | CORS | Request with `Origin: http://example.test` | `Access-Control-Allow-Origin` header | `Access-Control-Allow-Origin: http://example.test` | PASS | test-evidence.txt |
| T12 | Backend admin pages | `GET :3001/`, `GET :3002/` | 200 | 200, 200 | PASS | test-evidence.txt |
| T13 | Unknown API path | `GET :3000/api/dev/nope` | 404 from Flask | 404 | PASS | test-evidence.txt |
| T14 | MongoDB not exposed | Connect to `localhost:27017` | Not reachable | Not reachable | PASS | test-evidence.txt |
| T15 | Restart dev-backend | `docker compose restart dev-backend` | Healthy again, proxy works, data kept | healthy, proxy 200, data present | PASS | test-evidence.txt |
| T16 | Restart frontend | `docker compose restart frontend` | Home 200 | 200 | PASS | test-evidence.txt |
| T17 | No restart loops | `docker inspect -f '{{.RestartCount}}'` | 0, healthy | all 4: restarts=0, running/healthy | PASS | test-evidence.txt, 01-docker-containers.txt |
| T18 | No errors in logs | grep logs for error/exception/traceback | none | none (after fix below) | PASS | test-evidence.txt |
| T19 | Browser rendering + integration | Headless Microsoft Edge loads `/dev` and `/prod`, page fetches through Nginx | Tickets of the right environment rendered | DEV page shows dev tickets, PROD page shows prod ticket | PASS | 04-development-environment.png, 05-production-environment.png |
| T20 | Frontend build | `docker compose build frontend` | Compiles | `Compiled successfully.` (no warnings) | PASS | build output |
| T21 | Browser console and network | Headless Chromium (Playwright) loads `/`, `/dev`, `/prod`, waits for content | 0 console errors, 0 failed requests | 0 / 0 on all three pages; `/dev` lists only dev tickets, `/prod` only prod tickets | PASS | browser check output |
| T22 | Manual check in Chrome | Shabina Naz opened `/dev` and `/prod` in Chrome and reloaded `/dev` | Correct tickets, reload works | DEV page: 4 dev tickets; PROD page: 2 prod tickets; reload OK | PASS | 04-development-environment-chrome.png, 05-production-environment-chrome.png |
| T23 | Dev image standalone (outside Compose) | `docker run --env-file backend/dev/.env -p 3011:3001 multienvapp-dev-backend` | healthy, Development | healthy; `/health` connected; `/api/tickets` reports Development | PASS | command output |
| T24 | Prod image standalone (outside Compose) | `docker run --env-file backend/prod/.env -p 3012:3002 multienvapp-prod-backend` | healthy, Production | healthy; `/health` connected; `/api/tickets` reports Production | PASS | command output |

## Issues found during testing and how they were fixed
1. **`npm ci` failed**: `lock file's typescript@7.1.2 does not satisfy typescript@4.9.5` (npm strict check on the optional TypeScript peer of `react-scripts`). Fix: the Dockerfile uses `npm install`, which installs the versions recorded in `package-lock.json`. Re-tested T20: PASS.
2. **Gunicorn log error** `Control server error: [Errno 13] Permission denied: '/home/app'`: the runtime user had no home directory. Fix: `useradd --create-home`. Re-tested T18: no errors, logs show `Control socket listening at /home/app/.gunicorn/gunicorn.ctl`.
3. **First PROD screenshot showed empty columns**: the headless capture fired before the page's API call (Nginx log showed `/prod` loaded with no `/api/prod/tickets` request in that run). A DOM dump of the same page showed the tickets; the screenshot was retaken with a longer wait. Not an application defect.

## Not tested
- `npm test`: the original `src/App.test.js` is the CRA placeholder test and `@testing-library/react` is not installed.
