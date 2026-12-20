# Viva Preparation

**1. What is Docker?** A tool that packages an application with everything it needs (runtime, libraries, config) so it runs the same on any machine. Here it runs React/Nginx, two Flask APIs and MongoDB.

**2. What is a Docker image?** A read-only template built from a Dockerfile, e.g. `multienvapp-dev-backend` = Python 3.12 + Flask + `app.py`.

**3. What is a container?** A running instance of an image, with its own filesystem, processes and network address. We run 4: frontend, dev-backend, prod-backend, mongo.

**4. What is Docker Compose?** A tool that defines and runs multiple containers from one YAML file (`docker-compose.yml`). One command, `docker compose up -d`, starts everything in the right order.

**5. What is a Dockerfile?** A recipe of instructions (`FROM`, `COPY`, `RUN`, `CMD`, ...) to build an image. We have three: `backend/dev`, `backend/prod`, `frontend`.

**6. What is container networking?** Docker gives containers a virtual network. Ours is the bridge network `multienv-net`; each container gets an internal IP (172.19.0.x).

**7. How do containers communicate?** By service name through Docker's built-in DNS: Nginx calls `http://dev-backend:3001`, the backends call `mongodb://mongo:27017`.

**8. What is port mapping?** Linking a host port to a container port (`host:container`). `3000:3000` makes Nginx reachable at `localhost:3000`. MongoDB has no mapping, so only containers can reach it.

**9. What are environment variables?** Settings passed to a program from outside the code. `backend/dev/.env` sets `PORT=3001` and `MONGO_URI=.../multienv_dev`; the code reads them with `os.getenv`.

**10. Why separate development and production?** So testing never touches real data or breaks the live system. Here they have separate code folders, images, containers, env files, ports and databases.

**11. What is Nginx?** A fast web server. It serves the built React files and forwards API calls.

**12. What is a reverse proxy?** A server that receives client requests and forwards them to backend servers. Nginx sends `/api/dev/*` to dev-backend and `/api/prod/*` to prod-backend.

**13. What is a multi-stage build?** One Dockerfile with several `FROM` stages. Stage 1 (Node) builds React; stage 2 (Nginx) copies only the `build/` folder, so the final image is small and has no Node.js.

**14. What is a health check?** A command Docker runs periodically to test if a container works. Backends call `/health` (which pings MongoDB), frontend calls `/healthz`, mongo runs `mongosh ping`. Compose waits for `healthy` before starting dependents.

**15. How do you inspect logs?** `docker compose logs`, `docker compose logs -f dev-backend`, `docker logs <container>`.

**16. How do you restart a container?** `docker compose restart dev-backend` (or `docker restart <container>`). `restart: unless-stopped` also restarts it automatically if it crashes.

**17. How do you rebuild an image?** `docker compose build <service>` or `docker compose up -d --build`; `--no-cache` forces a clean build.

**18. How do you troubleshoot a failed container?** `docker compose ps` (status) → `docker compose logs <service>` (error) → `docker inspect` (health/exit code) → `docker compose exec <service> sh` (look inside) → fix → rebuild → verify.

**19. What is CORS?** A browser rule that blocks a page from reading responses from a different origin unless the server allows it. Our page calls `/api/...` on the same origin (port 3000), so CORS does not apply; the backends also enable it with `flask-cors` for direct calls.

**20. How does the frontend talk to both backends?** `Tickets.js` calls `/api/dev/tickets` or `/api/prod/tickets`. Nginx rewrites them to `/api/tickets` and forwards them to `dev-backend:3001` or `prod-backend:3002`.

**21. Why Gunicorn instead of `app.run()`?** Flask's built-in server is for development only; Gunicorn is a production WSGI server with multiple worker processes (we use 2).

**22. Why can't the browser call `http://dev-backend:3001`?** That name exists only in Docker's internal DNS; the browser runs on the host, outside the Docker network.

**23. Where is the data stored?** In MongoDB, in the named volume `mongo-data`, so it survives container restarts and `docker compose down` (but not `down -v`).

**24. What changed in the original code?** Added a `/health` route to both backends, and `Tickets.js` now uses relative URLs. Everything else is configuration (Dockerfiles, Nginx, Compose, env files).
