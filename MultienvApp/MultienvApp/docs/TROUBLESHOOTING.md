# Troubleshooting

| Issue | Symptoms | Likely cause | Diagnose | Fix | Verify |
|---|---|---|---|---|---|
| Docker daemon not running | `error during connect` / `Cannot connect to the Docker daemon` | Docker Desktop closed / service stopped | `docker info` | Start Docker Desktop; Linux: `sudo systemctl start docker` | `docker info` succeeds |
| Compose file error | `docker compose up` fails with YAML/validation message | Bad indentation, wrong path | `docker compose config` | Fix the reported line | `docker compose config -q` prints nothing |
| Port conflict | `Bind for 0.0.0.0:3000 failed: port is already allocated` | Another app on 3000/3001/3002 | Win: `netstat -ano \| findstr :3000`; Linux: `ss -ltnp \| grep 3000` | Stop that app, or change the left side of `ports:` | `docker compose ps` shows the port |
| Container crash / restart loop | Status `Restarting` | App error at start | `docker compose logs <service>` | Fix the error shown in the logs | Status `Up (healthy)`, `docker inspect -f '{{.RestartCount}}' <container>` stays 0 |
| Flask dependency error | `ModuleNotFoundError` in logs | Package missing from `requirements.txt` | `docker compose logs dev-backend` | Add the package, `docker compose up -d --build` | Logs show `Booting worker` |
| Gunicorn import error | `Failed to find attribute 'app'` / `No module named app` | Wrong `module:object` | `docker compose exec dev-backend ls /app` | Command must be `gunicorn app:app` (file `app.py`, object `app`) | Container healthy |
| Missing env variable | Logs show Flask-PyMongo error about `MONGO_URI` | `.env` not created | `docker compose exec dev-backend env \| grep MONGO` | Copy `.env.example` to `.env` | `/health` returns `connected` |
| Frontend build error | `npm` fails during `docker compose build frontend` | Lockfile / dependency problem | `docker compose build --progress=plain frontend` | Use `npm install` with the committed `package-lock.json` (as in the Dockerfile) | `Compiled successfully` in build log |
| Nginx config error | frontend exits; logs show `nginx: [emerg]` | Syntax error in `nginx.conf` | `docker compose logs frontend` | Fix the line, rebuild frontend | `curl localhost:3000/healthz` returns `ok` |
| 502 Bad Gateway | `/api/dev/...` returns 502 | Backend down or unhealthy | `docker compose ps`, `docker compose logs dev-backend` | Start/fix the backend; Nginx re-resolves the name automatically | `curl localhost:3000/api/dev/tickets` returns 200 |
| Backend can't reach MongoDB | `/health` returns 503 `unreachable` | mongo stopped / wrong host in URI | `docker compose ps mongo` | `docker compose up -d mongo`; host must be `mongo` | `/health` returns 200 |
| Health check failing | `(unhealthy)` | Health endpoint not answering | `docker inspect --format '{{json .State.Health}}' <container>` | Read the probe output, fix the cause | `(healthy)` |
| CORS error | Browser console: `blocked by CORS policy` | Page calling a different origin | DevTools Network tab | Use relative URLs `/api/dev/...` (same origin, no CORS); backends also send `Access-Control-Allow-Origin` via flask-cors | No console error |
| React route 404 on refresh | Refreshing `/dev` shows Nginx 404 | Missing SPA fallback | `curl -I localhost:3000/dev` | Keep `try_files $uri $uri/ /index.html;` | `curl -I` returns 200 |
| Page shows no tickets | Columns empty | Database is empty (new volume) | `curl localhost:3001/api/tickets` | Add tickets via http://localhost:3001 or :3002 | Tickets visible after reload |
