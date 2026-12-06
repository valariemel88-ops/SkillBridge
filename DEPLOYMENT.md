# SkillBridge Deployment Guide

This document describes the production deployment of SkillBridge.

## Application Architecture

- Frontend: React and Vite.
- Backend: NestJS and TypeScript.
- Database: PostgreSQL hosted on Neon.
- ORM: Prisma.
- Frontend hosting: Vercel.
- Backend hosting: Render.

## Production Deployment Links

- **Frontend:** https://skill-bridge-ten-wheat.vercel.app/
- **Backend API:** https://skillbridge-api-7dmp.onrender.com
- **Database:** Neon PostgreSQL.
- **GitHub:** https://github.com/valariemel88-ops/SkillBridge

## 1. Database Deployment

SkillBridge uses PostgreSQL hosted on Neon.

The production database connection is configured through environment variables:

- `DATABASE_URL` – pooled database connection.
- `DIRECT_URL` – direct database connection.

Prisma client generation:

```bash
npx prisma generate --config prisma7.config.ts
```

Database migrations:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

## 2. Backend Deployment

The backend is located in the `api` directory and is hosted on Render.

### Build Settings

Root directory:

```text
api
```

Build command:

```bash
npm ci --include=dev && npx prisma generate --config prisma7.config.ts && npm run build
```

Start command:

```bash
node dist/src/main.js
```

### Production Environment Variables

The following variables are configured securely in Render:

- `DATABASE_URL`
- `DIRECT_URL`
- `JWT_SECRET`
- `NODE_ENV=production`
- `CLIENT_URL`

The JWT secret and database credentials are private and must never be committed to GitHub.

## 3. Frontend Deployment

The frontend is located in the `client` directory and is hosted on Vercel.

### Build Settings

- Framework: Vite.
- Root directory: `client`.
- Build command: `npm run build`.
- Output directory: `dist`.

### Environment Variable

```env
VITE_API_URL=https://skillbridge-api-7dmp.onrender.com
```

The frontend communicates with the deployed backend through this URL.

## 4. CORS Configuration

The backend uses environment-based CORS configuration to allow requests from the deployed frontend.

The production frontend domain is configured through `CLIENT_URL`.

Local development origins are also supported during development.

## 5. Administrator Account

The administrator account is created using the backend seed script.

Required environment variables:

```env
ADMIN_NAME="SkillBridge Administrator"
ADMIN_EMAIL="admin@skillbridge.com"
ADMIN_PASSWORD="YOUR_STRONG_PASSWORD"
```

Run the seed script when required:

```bash
npx tsx prisma/seed.ts
```

Administrator credentials must remain private.

## 6. Post-Deployment Testing

The deployed application was tested for the following functionality:

- Frontend loads successfully.
- Backend communicates with the frontend.
- Learner registration and login.
- Mentor registration and login.
- Administrator dashboard access.
- Mentor discovery.
- Mentorship request submission.
- Mentor request acceptance.
- Session scheduling.
- Session completion time validation.
- Review submission.
- Role-based access restrictions.

## 7. Common Deployment Issues

### Database connection errors
Verify the production database connection variables and Neon availability.

### Prisma client errors
Ensure Prisma client generation runs during the backend build.

### Frontend cannot communicate with backend
Check `VITE_API_URL` and the backend CORS configuration.

### Authentication errors
Verify that `JWT_SECRET` is configured correctly.

### Application fails to start
Check Render build and runtime logs, including the configured start command.

## Deployment Summary

| Component | Provider | Status |
|---|---|---|
| Frontend | Vercel | Deployed |
| Backend API | Render | Deployed |
| Database | Neon PostgreSQL | Configured |
| Source code | GitHub | Published |

SkillBridge is deployed and its main learner, mentor and administrator workflows have been tested successfully.