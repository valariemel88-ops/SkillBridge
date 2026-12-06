# SkillBridge Deployment Guide

This document outlines the deployment process for the SkillBridge frontend and backend.

## Application Architecture

- Frontend: React and Vite.
- Backend: NestJS.
- Database: PostgreSQL hosted on Neon.
- ORM: Prisma.

The frontend communicates with the backend through the configured API URL.

## Deployment Preparation

Before deployment:

1. Confirm that the backend builds successfully.
2. Confirm that the frontend builds successfully.
3. Run the backend test suite.
4. Confirm that database migrations are available.
5. Configure production environment variables.
6. Ensure secrets are not committed to GitHub.

## 1. Database Deployment

SkillBridge uses PostgreSQL.

A hosted PostgreSQL database can be configured through Neon.

Obtain the production database connection string and configure:

```env
DATABASE_URL="YOUR_PRODUCTION_DATABASE_URL"
```

Apply migrations from the API project:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

Generate the Prisma client:

```bash
npx prisma generate --config prisma7.config.ts
```

## 2. Backend Deployment

The backend is located in the `api` directory.

A Node.js hosting provider such as Render can be used.

### Build Command

```bash
npm install && npx prisma generate --config prisma7.config.ts && npm run build
```

### Start Command

```bash
npm run start:prod
```

### Environment Variables

Configure the following variables in the hosting provider:

```env
DATABASE_URL=YOUR_PRODUCTION_DATABASE_URL
JWT_SECRET=YOUR_SECURE_PRODUCTION_SECRET
PORT=3000
```

The database connection and JWT secret must remain private.

After deployment, verify that the API responds successfully.

## 3. Frontend Deployment

The frontend is located in the `client` directory.

A hosting provider such as Vercel can be used.

### Build Settings

- Framework: Vite
- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`

### Environment Variable

Configure:

```env
VITE_API_URL=YOUR_DEPLOYED_BACKEND_URL
```

Deploy the frontend and confirm that it can communicate with the backend.

## 4. CORS Configuration

The backend must allow requests from the deployed frontend domain.

Update the NestJS CORS configuration to include the production frontend URL.

Do not rely on development localhost origins in production.

## 5. Administrator Account

Create the administrator account using the seed script.

Set the required administrator environment variables securely, then run:

```bash
npx tsx prisma/seed.ts
```

Do not expose administrator credentials in the repository or documentation.

## 6. Post-Deployment Testing

After deployment, verify:

- Frontend loads successfully.
- Backend API responds successfully.
- User registration works.
- User login works.
- Learners can discover mentors.
- Learners can send mentorship requests.
- Mentors can accept or decline requests.
- Mentors can schedule sessions.
- Learners can view their sessions.
- Completed sessions can receive reviews.
- Administrators can access the admin dashboard.
- Unauthorized users cannot access restricted admin functionality.

## 7. Common Deployment Issues

### Database connection errors
Check the production database connection string and database availability.

### Prisma client errors
Run Prisma client generation during the backend build process.

### Frontend cannot communicate with backend
Verify `VITE_API_URL` and the backend CORS configuration.

### Authentication errors
Verify that `JWT_SECRET` is configured correctly.

### Application fails to start
Check the hosting provider's build and runtime logs.

## Deployment Status

Complete this section after deployment:

- Frontend URL: TO BE ADDED
- Backend URL: TO BE ADDED
- Database: Neon PostgreSQL
- Deployment provider: TO BE CONFIRMED

Only mark deployment as complete after verifying the live application.