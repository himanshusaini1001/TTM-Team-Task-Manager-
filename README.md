# Team Task Manager

Production-ready **Team Task Manager** web app with:

- **Backend**: Node.js + Express + MongoDB (Mongoose) + Joi validation + JWT auth + RBAC
- **Frontend**: Vite + React + Tailwind + React Router + React Query

## Deploy on Railway

Use the dedicated guide:

- `RAILWAY_DEPLOYMENT.md`

## Prerequisites

- Node.js installed
- MongoDB running locally, or Docker Desktop (for `docker compose`)

## 1) Start MongoDB (Docker option)

From repo root:

```bash
docker compose up -d
```

## 2) Backend setup

```bash
cd server
cp .env.example .env
npm install
npm run dev
```

Backend runs on `http://localhost:5000`.

## Seed demo data (recommended)

In a new terminal:

```bash
cd server
npm run seed
```

Seed users:

- Admin: `admin@ttm.dev` / `Admin@12345`
- Member: `alice@ttm.dev` / `Member@12345`
- Member: `bob@ttm.dev` / `Member@12345`

## 3) Frontend setup

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Frontend runs on `http://localhost:5173`.

## Default flow

- Signup as **Admin** (for demo/testing) to create projects and tasks.
- Signup as **Member** to see only assigned projects/tasks.

## API Overview

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET /api/dashboard/stats`
- `GET/POST/PATCH/DELETE /api/projects...` (admin create/manage; members read assigned)
- `GET/POST/PATCH/DELETE /api/tasks...` (admin create/manage; members see assigned and update status)

## Postman quick test

Import these files in Postman:

- `postman/TeamTaskManager.postman_collection.json`
- `postman/TeamTaskManager.postman_environment.json`

Then run requests in this order:

1. `Auth - Login (Admin Seed)` (stores JWT token automatically)
2. `Projects - List` (stores a project ID)
3. `Tasks - List` (stores a task ID)
4. `Dashboard - Stats`
5. `Task - Update Status`

