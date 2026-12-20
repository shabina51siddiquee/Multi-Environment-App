#!/usr/bin/env bash
# Quick checks against the running stack (run from the project root after `docker compose up -d`).
c(){ curl -s -o /dev/null -w '%{http_code}' "$1"; }
for u in http://localhost:3000/ http://localhost:3000/dev http://localhost:3000/prod \
         http://localhost:3001/health http://localhost:3002/health \
         http://localhost:3001/api/tickets http://localhost:3002/api/tickets \
         http://localhost:3000/api/dev/tickets http://localhost:3000/api/prod/tickets; do
  printf '%-40s HTTP %s\n' "$u" "$(c "$u")"
done
echo "Via proxy, dev reports:  $(curl -s http://localhost:3000/api/dev/tickets  | grep -o '"environment": "[A-Za-z]*"')"
echo "Via proxy, prod reports: $(curl -s http://localhost:3000/api/prod/tickets | grep -o '"environment": "[A-Za-z]*"')"
