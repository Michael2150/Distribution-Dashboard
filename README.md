# Distribution Dashboard

A local DevOps monitoring dashboard. Runs PostgreSQL, an Express API, and Redis — monitored from a Next.js frontend.


## Running

```bash
docker compose up --build
```

| Service | URL |
|---------|-----|
| API | http://localhost:8080 |

## Structure

```
services/api      Express API (Postgres + Redis)
```
