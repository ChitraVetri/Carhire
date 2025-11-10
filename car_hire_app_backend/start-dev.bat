@echo off
echo Starting PostgreSQL container...
docker run --name falcon-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=carhire_db -p 5432:5432 -d postgres:13

echo Waiting for PostgreSQL to start...
timeout /t 10

echo Starting backend...
npm run start:dev

pause

