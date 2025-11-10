# Car Hire App Backend (NestJS + PostgreSQL)

This is the backend API for the Swift Car Hire application. It is built with NestJS and TypeORM, and uses PostgreSQL. You can run it either with Docker (recommended) or locally against a PostgreSQL instance on your machine.

## Tech Stack
- NestJS (TypeScript)
- TypeORM
- PostgreSQL 13 (Docker)
- JWT authentication

## Project Structure
- `src/`
  - `user/`, `car/`, `booking/`, `quote/`, `country/`, `uploads/`
- `setup_database.sql` – schema and seed data (countries, sample cars, sample users)
- `init-db.sh` – enables extensions and runs the SQL during first DB init
- `docker-compose.yml` – spins up PostgreSQL and the backend
- `Dockerfile` – multi-stage build for the backend

## Prerequisites
- Docker and Docker Compose (recommended path)
- Node.js 18 and npm (only required if running locally outside Docker)

## Environment Variables
There are two environment files to support both workflows.

- `.env` (local outside Docker)
  - Used when you run the Nest app with `npm run start:dev` from your host machine.
  - Sample values:
    ```env
    DB_HOST=localhost
    DB_PORT=5432
    DB_USERNAME=postgres
    DB_PASSWORD=postgres
    DB_DATABASE=carhire_db
    JWT_SECRET=your-super-secret-jwt-key-that-is-long-and-random
    ```

- `.env.docker` (inside Docker Compose)
  - Used by `docker-compose.yml` for the backend container.
  - Sample values:
    ```env
    DB_HOST=postgres
    DB_PORT=5432
    DB_USERNAME=postgres
    DB_PASSWORD=postgres
    DB_DATABASE=carhire_db
    JWT_SECRET=your-super-secret-jwt-key-that-is-long-and-random
    ```

Notes:
- Do not commit real secrets. Keep `.env` files local.
- In production, use a secrets manager and restrict CORS origins.

## Running with Docker (Recommended)

1. Build and start services:
   ```bash
   docker-compose up -d
   ```

2. Verify containers:
   ```bash
   docker-compose ps
   docker-compose logs backend --tail=50
   ```

3. Test the API:
   - Health: http://localhost:3000/
   - Countries: http://localhost:3000/countries

4. Stop services:
   ```bash
   docker-compose down
   ```

### Resetting the Database Volume
If you need to re-initialize the database (re-run schema and seeds), remove the Docker volume:
```bash
docker-compose down -v
docker-compose up -d
```
This will recreate the `postgres-data` volume, run `init-db.sh`, and `setup_database.sql` will create tables and seed initial data (France and Spain, sample cars, sample users).

## Running Locally (Without Docker)

1. Ensure a PostgreSQL database is running on your machine and matches `.env`.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server (dev mode):
   ```bash
   npm run start:dev
   ```
4. API is available at http://localhost:3000

> Note: When running outside Docker, the DB host is typically `localhost`. When running inside Docker Compose, the DB host is the service name `postgres`.

## CORS
For local development, CORS is enabled permissively in `src/main.ts`:
```ts
app.enableCors({ origin: true, credentials: true });
```
For production, replace `origin: true` with an explicit list of allowed origins.

## Database Schema & Seeding
- Tables: `users`, `cars`, `bookings`, `quote_requests`, `countries`.
- Seeding source of truth: `setup_database.sql` (executed once by Docker on first DB init).
- Application-level country seeding has been disabled to avoid duplication.

## Migrations (Recommended Next Step)
This project currently relies on a SQL script for initial schema and seed data. To evolve the database safely, consider adding TypeORM migrations:
- Add migration scripts to `package.json`.
- Generate a baseline migration from the current schema.
- Use migrations for future changes instead of editing `setup_database.sql`.

## Useful Commands
- View backend logs (Docker):
  ```bash
  docker-compose logs backend --tail=100
  ```
- Open a psql shell (Docker):
  ```bash
  docker-compose exec postgres psql -U postgres -d carhire_db
  ```
- Health check curl:
  ```bash
  curl http://localhost:3000/
  ```

## API Routes (Summary)
- `/` GET – Health/Test
- `/auth/register` POST
- `/auth/login` POST
- `/auth/profile` GET/PATCH (JWT)
- `/auth/change-password` POST (JWT)
- `/cars` GET (likely JWT-protected)
- `/cars/search` POST (likely JWT-protected)
- `/bookings` POST (JWT)
- `/quotes/request` POST (JWT)
- `/quotes` GET (JWT)
- `/countries` GET (public)
- `/uploads/profile-picture` POST (multipart)

## Troubleshooting
- If backend cannot connect to DB in Docker:
  - Ensure `docker-compose up -d` started both services and `postgres` is healthy.
  - Confirm `.env.docker` values and that the backend uses `DB_HOST=postgres`.
- If you see duplicate seed data:
  - Reset DB volume: `docker-compose down -v && docker-compose up -d`.
- If Flutter Web hits CORS errors:
  - Confirm `app.enableCors` is set and that you’re calling `http://localhost:3000`.

---
If you need help adjusting for production environments (CORS tightening, migrations, cloud deploys), see the recommended next steps or reach out for setup assistance.
