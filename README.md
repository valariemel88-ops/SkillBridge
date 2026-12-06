# SkillBridge

### Connecting Learners with Mentors. Building Skills. Creating Opportunities.

SkillBridge is a full-stack mentorship platform designed to connect learners with experienced mentors who can guide them in developing practical skills and achieving their learning goals.

The platform supports **United Nations Sustainable Development Goal 4 (Quality Education)** by making mentorship and skills development more accessible.

## Live Application

- **Frontend:** https://skill-bridge-ten-wheat.vercel.app/
- **Backend API:** https://skillbridge-api-7dmp.onrender.com
- **GitHub Repository:** https://github.com/valariemel88-ops/SkillBridge

## Project Objectives

- Help learners discover mentors based on their skills and interests.
- Allow mentors to share their expertise and guide learners.
- Provide a structured mentorship request and session management system.
- Encourage continuous learning through feedback and reviews.
- Give administrators tools to manage users and monitor platform activity.

## Main Features

### Authentication and User Management
- User registration and login.
- Secure password hashing.
- JWT-based authentication.
- Role-based access control.
- Learner, Mentor and Admin accounts.

### Learner Features
- Manage learner profiles and learning goals.
- Browse and discover mentors.
- View mentor profiles and offered skills.
- Send mentorship requests.
- Track mentorship request statuses.
- View scheduled mentorship sessions.
- Submit reviews after completed sessions.

### Mentor Features
- Manage mentor profiles.
- Add and manage offered skills.
- Receive mentorship requests.
- Accept or decline requests.
- Schedule mentorship sessions.
- Manage session statuses.

### Administrator Features
- View platform statistics.
- View registered users.
- Manage user account status.
- Access the administration dashboard.

### Additional Features
- Session completion time validation.
- Mentor ratings and reviews.
- Role-based protection of restricted endpoints.
- Database-backed user and mentorship management.

## Technology Stack

**Frontend**
- React
- Vite
- JavaScript
- CSS

**Backend**
- NestJS
- TypeScript
- Node.js
- JWT Authentication
- bcryptjs

**Database**
- PostgreSQL
- Prisma ORM
- Neon PostgreSQL

**Testing**
- Vitest
- NestJS testing utilities

**Deployment**
- Vercel – Frontend hosting
- Render – Backend hosting
- Neon – PostgreSQL database hosting

## Project Structure

```text
SkillBridge/
├── api/
│   ├── prisma/
│   ├── src/
│   │   ├── admin/
│   │   ├── auth/
│   │   ├── mentors/
│   │   ├── mentorship-requests/
│   │   ├── profiles/
│   │   ├── prisma/
│   │   ├── reviews/
│   │   ├── sessions/
│   │   └── skills/
│   └── package.json
├── client/
│   ├── src/
│   └── package.json
├── README.md
├── DEPLOYMENT.md
└── CONTRIBUTIONS.md
```

## Getting Started

### Prerequisites

Install:
- Node.js
- npm
- PostgreSQL database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/valariemel88-ops/SkillBridge.git
cd SkillBridge
```

### 2. Set up the backend

```bash
cd api
npm install
```

Create an `.env` file inside `api/` and configure:

```env
DATABASE_URL="YOUR_POSTGRESQL_CONNECTION_STRING"
DIRECT_URL="YOUR_DIRECT_DATABASE_CONNECTION_STRING"
JWT_SECRET="YOUR_SECURE_SECRET"
PORT=3000
```

Generate the Prisma client:

```bash
npx prisma generate --config prisma7.config.ts
```

Apply database migrations:

```bash
npx prisma migrate deploy --config prisma7.config.ts
```

Start the backend:

```bash
npm run start:dev
```

The API should be available at:

`http://localhost:3000`

### 3. Set up the frontend

Open another terminal:

```bash
cd client
npm install
```

Create `.env.local` inside `client/`:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite.

## Testing

From the `api` directory, run:

```bash
npm run build
npx vitest run
```

The test suite includes application, authentication and mentorship session service tests.

## Database Administration

An administrator account can be created using the backend seed script.

Configure the required environment variables before running the seed:

```env
ADMIN_NAME="SkillBridge Administrator"
ADMIN_EMAIL="admin@skillbridge.com"
ADMIN_PASSWORD="YOUR_STRONG_PASSWORD"
```

Run:

```bash
npx tsx prisma/seed.ts
```

Never commit passwords, database credentials, JWT secrets or environment files.

## Deployment

SkillBridge is deployed using:

- **Vercel:** Frontend hosting.
- **Render:** Backend API hosting.
- **Neon:** PostgreSQL database hosting.

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions.

## Project Alignment

SkillBridge supports:

**United Nations Sustainable Development Goal 4: Quality Education**

The platform promotes lifelong learning, skills development and access to mentorship opportunities.

## Author

Developed as an individual full-stack capstone project.
## Application Screenshots

### Homepage
![SkillBridge Homepage](screenshots/homepage.jpg)

### Learner Dashboard
![Learner Dashboard](screenshots/learner-dashboard.jpg)

### Mentor Discovery
![Mentor Discovery](screenshots/mentor-discovery.jpg)

### Mentor Dashboard and Session
![Mentorship Session](screenshots/mentorship-session.jpg)

### Administrator Dashboard
![Admin Dashboard](screenshots/admin-dashboard.jpg)

### Reviews
![Mentor Reviews](screenshots/reviews.jpg)