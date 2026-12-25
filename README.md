# PeopleDesk — Employee Management System

A Dockerized full-stack employee management application:
- **Frontend:** Next.js 15 + React
- **Backend:** Node.js + Express REST API
- **Database:** MySQL 8.4 with persistent Docker volume
- **Orchestration:** Docker Compose

## Run locally (one command)

Requirements: Docker Desktop (Windows/macOS) or Docker Engine + Compose plugin (Linux).

1. Extract this ZIP.
2. Open a terminal in the `employee-management-system` folder.
3. Copy `.env.example` to `.env` (optional for a quick local run; defaults are supplied).
4. Start everything:

```bash
docker compose up --build -d
```

Open:
- Frontend: http://localhost:3000
- API health: http://localhost:5000/api/health

The database is initialized with four demo employees on its first startup.

## Useful commands

```bash
# Follow all logs
docker compose logs -f

# Follow a specific service
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mysql

# Check service state
docker compose ps

# Stop containers (data is preserved)
docker compose down

# Stop and DELETE database data (destructive)
docker compose down -v

# Rebuild after changing application code
docker compose up --build -d

# Open a MySQL shell
docker compose exec mysql mysql -u ems_user -p employee_management
```

The default local database password is `local_ems_password`. Change it in `.env` for anything beyond local practice.

## Features

- Employee dashboard and summary cards
- Create, view, update and delete employee records
- Search by name, email or job title
- Filter by department and employment status
- Employee fields: name, email, phone, department, job title, status, salary and hire date
- API health endpoint and database connectivity check
- MySQL persistent volume
- API input validation, duplicate-email handling and parameterized SQL queries

## REST API

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | API + database health |
| GET | `/employees` | List employees; optional `search`, `department`, `status` query params |
| GET | `/employees/:id` | Get one employee |
| POST | `/employees` | Create employee |
| PUT | `/employees/:id` | Update employee |
| DELETE | `/employees/:id` | Delete employee |
| GET | `/meta/departments` | List departments |

Example create payload:

```json
{
  "first_name": "Omar",
  "last_name": "Khan",
  "email": "omar.khan@example.com",
  "phone": "+92 300 0000000",
  "department": "Engineering",
  "job_title": "DevOps Engineer",
  "employment_status": "Active",
  "salary": 200000,
  "hire_date": "2026-01-10"
}
```

## Project structure

```text
employee-management-system/
├── backend/
│   ├── src/
│   │   ├── db.js
│   │   └── server.js
│   ├── Dockerfile
│   └── package.json
├── database/
│   └── init.sql
├── frontend/
│   ├── app/
│   │   ├── globals.css
│   │   ├── layout.js
│   │   └── page.js
│   ├── Dockerfile
│   ├── next.config.js
│   └── package.json
├── .env.example
├── docker-compose.yml
└── README.md
```

## Important notes before AWS deployment

This is a learning/demo baseline, not a production-ready HR platform. Before exposing it publicly:
1. Add authentication and role-based access control (admin/HR/employee).
2. Do not expose MySQL publicly. Keep it in a private network; use RDS for a managed AWS database.
3. Put secrets in AWS Secrets Manager or SSM Parameter Store; never commit `.env`.
4. Serve the app over HTTPS behind a reverse proxy/load balancer and configure a real domain.
5. Restrict CORS to the real frontend domain and restrict inbound security-group rules.
6. Add backups, monitoring, log retention, rate limiting, audit logs and automated tests.
7. Treat employee data and salary as sensitive personal information; use least-privilege access and encryption.

### Suggested low-cost AWS learning deployment

For a free-tier-conscious practice deployment, start with one small EC2 instance running Docker Compose and use a database container only for a temporary demo. Check current AWS pricing/free-tier eligibility before launching; public IPv4, storage, data transfer and other services can incur charges. For a more realistic production architecture, move MySQL to private Amazon RDS, put the frontend/API behind an HTTPS load balancer, and use managed secrets and backups. Do not assume these managed services are free.

## Troubleshooting

- If port 3000 or 5000 is already in use, stop the process using it or change the host-side port mapping in `docker-compose.yml`.
- If the API reports a database connection error, run `docker compose ps` and `docker compose logs mysql backend`.
- MySQL init scripts run only when the data directory is empty. To recreate the demo database from scratch, run `docker compose down -v` and then `docker compose up --build -d`. This deletes all stored employee records.
- If the frontend cannot reach the API, confirm `NEXT_PUBLIC_API_URL` is `http://localhost:5000/api` for local browser access.
