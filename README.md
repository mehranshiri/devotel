# Devotel Backend Assignment: Data Transformation and API Integration

## Objective
Backend service that fetches job offers from two providers, transforms them into a unified schema, stores them in Postgres, and exposes a filterable API.

## Stack
- NestJS (TypeScript)
- TypeORM + PostgreSQL
- Axios
- @nestjs/schedule (cron)
- Swagger (OpenAPI)

## Setup
1. Start PostgreSQL via Docker:
```bash
docker-compose up -d
```

2. Environment:
Create `.env` (example values):
```env
DB_HOST=127.0.0.1
DB_PORT=5432
DB_USERNAME=devotel_user
DB_PASSWORD=devotel_password
DB_DATABASE=devotel_db

PROVIDER1_API_URL=https://assignment.devotel.io/api/provider1/jobs
PROVIDER2_API_URL=https://assignment.devotel.io/api/provider2/jobs

DATA_FETCH_CRON=* * * * *
PORT=3000
NODE_ENV=development
```

3. Install & run:
```bash
npm install
npm run start:dev
```

Swagger UI: http://localhost:3000/docs

## Endpoints
- POST `/admin/ingest` — manual ingestion (fetch → transform → dedupe → persist)
- GET `/api/job-offers` — list job offers with filters & pagination
  - Query params: `title`, `companyName`, `location`, `city`, `state`, `remote`, `jobType`, `salaryMin`, `salaryMax`, `provider`, `skills`, `technologies`, `page`, `limit`
- GET `/api/stats` — totals and breakdown by provider/jobType

## Data model
- Table `job_offers` with unique constraint on `(provider, providerJobId)`
- Supports both Providers A/B (flat vs nested structures)

## Scheduler
- Cron-based ingestion (`DATA_FETCH_CRON`), with overlap prevention.

## Testing
- Unit tests:
  - `TransformationService` mappings
  - Provider clients (axios mocked)
  - `IngestionService` dedupe/persist
```bash
npm test
```
- E2E tests (scaffold):
```bash
npm run test:e2e
```

## Notes
- If DB connection fails on macOS, ensure `DB_HOST=127.0.0.1`.
- For duplicates, DB-level unique constraint + pre-insert check.
