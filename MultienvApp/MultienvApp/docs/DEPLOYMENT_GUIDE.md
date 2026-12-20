# Deployment Guide

## 1. Prerequisites
- **Windows:** Docker Desktop (WSL2 backend) running. Use PowerShell or Git Bash.
- **Linux:** Docker Engine + Compose plugin (`sudo apt install docker.io docker-compose-plugin` or Docker's official repo). Add yourself to the docker group or prefix commands with `sudo`.
- Check: `docker --version` and `docker compose version`.
- Ports 3000, 3001, 3002 must be free:
  - Windows: `netstat -ano | findstr ":3000 :3001 :3002"`
  - Linux: `sudo ss -ltnp | grep -E ':300[0-2]'`

## 2. Get the project and enter the folder
```bash
git clone <your-repository-url> MultienvApp
cd MultienvApp
```

## 3. Environment files
```bash
cp backend/dev/.env.example backend/dev/.env
cp backend/prod/.env.example backend/prod/.env
```
(PowerShell: `Copy-Item backend/dev/.env.example backend/dev/.env`, same for prod.) Defaults work as-is.

## 4. Validate, build, start
```bash
docker compose config -q      # no output = valid
docker compose build
docker compose up -d
```

## 5. Check containers
```bash
docker compose ps             # all 4 should show (healthy) after ~30 s
docker ps
docker network ls
```

## 6. Open the app
- http://localhost:3000 (home), http://localhost:3000/dev, http://localhost:3000/prod

## 7. Add sample tickets (database starts empty)
Open http://localhost:3001 (dev admin page) and http://localhost:3002 (prod admin page) and use **Add Ticket**, or:
```bash
curl -X POST -d "title=Fix login bug&description=Dev ticket" http://localhost:3001/add
curl -X POST -d "title=Release v1.0&description=Prod ticket" http://localhost:3002/add
```

## 8. Test the backends
```bash
curl http://localhost:3001/health
curl http://localhost:3001/api/tickets
curl http://localhost:3002/health
curl http://localhost:3002/api/tickets
curl http://localhost:3000/api/dev/tickets    # through Nginx
curl http://localhost:3000/api/prod/tickets   # through Nginx
bash scripts/smoke-test.sh                    # all of the above (Git Bash / Linux)
```
(PowerShell: use `curl.exe` instead of `curl`.)

## 9. Logs
```bash
docker compose logs -f
docker compose logs dev-backend
```

## 10. Restart / stop / rebuild
```bash
docker compose restart dev-backend      # one service
docker compose stop                     # stop, keep containers
docker compose down                     # remove containers + network (data volume kept)
docker compose up -d --build            # rebuild after code changes
docker compose build --no-cache frontend
```

## 11. Clean up safely
```bash
docker compose down            # keeps the mongo-data volume
docker compose down -v         # ALSO deletes all tickets (volume)
docker image prune             # removes dangling images only
```
