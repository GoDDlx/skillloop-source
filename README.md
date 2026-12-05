# SkillLoop

SkillLoop is a full-stack, database-backed learning and collaboration platform built with Next.js App Router, TypeScript, PostgreSQL, and Prisma. This repository now includes functional account/authentication flows, courses and assessments, AI study chat, project workspaces, community discussion, messaging, in-app notifications, achievements, certificates, instructor tools, and an administrator console.

## What works in this build

- **Authentication:** student registration, email verification/resend, login/logout, forgot/reset password, profile updates, password changes, session revocation, account deactivation. Sessions and one-use token digests are stored in PostgreSQL.
- **Courses:** searchable published course catalogue; instructor course drafts, modules, lessons, assignments and quizzes; student enrollment, lesson completion/progress, assignment submission, quiz scoring and instructor grading.
- **AI assistant:** persisted user-owned conversations, tutor/code/quiz/roadmap/summary/project modes, server-side OpenAI API calls, request limits, usage logs, and an explicit missing-key response. Responses are labeled AI-generated.
- **Projects:** public/private projects, membership and invitations, role-checked tasks, project activity, team conversations, and validated file uploads/downloads.
- **Community:** categorized discussions, comments/replies, likes, reporting, moderation status, and moderator hide/restore endpoint.
- **Messaging/notifications:** authenticated direct, group and project conversations; membership checks on every message read/write; messages refresh using short polling; notification center, read/delete actions, and project/community preferences.
- **Motivation/certificates:** seeded achievement catalogue, idempotent achievement awards, streak calculation, course-completion certificates, and public certificate verification pages with print/Save-as-PDF.
- **Administration:** protected user/role/account management, draft course review/publish, reports moderation, audit logs, and database-backed analytics/AI usage counts.
- **Operations:** PostgreSQL migrations, repeatable seed data, Docker Compose for PostgreSQL, optional S3-compatible private file storage, API documentation, and security-focused unit tests.

## Deliberate limitations

This is a substantial academic-project implementation, not a claim that every possible production concern is complete. Realtime chat currently polls every four seconds rather than using Socket.IO; presence and typing indicators are not implemented. Google OAuth, a dedicated assignment-reminder scheduler, complete transactional-email catalog, automated E2E/integration suite, and a rich course video/PDF player are not implemented. AI only works when a real server-side `OPENAI_API_KEY` is configured. Public/production deployment still needs real PostgreSQL, SMTP, OpenAI (if used), and production storage configuration.

## Stack

- Next.js 16 App Router, React 19, TypeScript, Tailwind CSS, Lucide icons
- PostgreSQL 14+ and Prisma ORM 7 with the PostgreSQL driver adapter
- bcryptjs password hashing (cost 12); Zod API validation
- Opaque random sessions and HMAC-SHA-256 digests for sessions/email tokens
- Nodemailer SMTP; development-only console email preview
- S3-compatible private storage option via AWS SDK; local files in development
- Vitest unit tests

## Requirements

- Node.js 20.19+ (Node.js 20 LTS recommended) and npm
- PostgreSQL 14+ or Docker Desktop on Windows 11
- SMTP credentials for actual email delivery

## Run locally (Windows 11 / PowerShell)

### Run the complete application with Docker

Ensure Docker Desktop is running, create `.env` from `.env.example`, and set `AUTH_SECRET` to a generated random value as described below. Then build and start both the web app and PostgreSQL:

```powershell
docker compose up --build -d
```

Compose applies the database migrations and repeatable starter seed before starting Next.js. Open <http://localhost:3003>. To follow startup or application logs, run `docker compose logs -f app`. Stop the containers with `docker compose down`; the PostgreSQL data volume is preserved.

The web container connects to PostgreSQL over the Compose network. Its database URL is configured separately from the host URL, so local development can continue to use port `5434`.

1. Create the local environment file and set a random `AUTH_SECRET` (32+ random characters):

   ```powershell
   Copy-Item .env.example .env
   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
   ```

   Copy the generated string into `.env` as `AUTH_SECRET`.

2. Start PostgreSQL:

   ```powershell
   docker compose up -d postgres
   ```

   The development URL is `postgresql://skillloop:skillloop_dev_password@localhost:5434/skillloop?schema=public`. Change the Compose password and matching URL before deployment. Alternatively, create a local PostgreSQL database and set `DATABASE_URL` yourself.

3. Install, migrate, and seed:

   ```powershell
   npm install
   npx prisma generate
   npx prisma migrate dev
   npm run db:seed
   ```

4. Start the app:

   ```powershell
   npm run dev
   ```

   Visit <http://localhost:3000>. If SMTP is not configured in development, verification and reset email contents/links are logged in the terminal. Open the verification link to enable login.

5. To enable AI, set `OPENAI_API_KEY` (and optionally `OPENAI_MODEL`) in `.env`, then restart Next.js. Without a key, the assistant returns an explicit configuration message rather than a simulated answer.

## Commands

```bash
npm run dev          # development server
npm run build        # Prisma client generation + production Next build
npm run start        # serve production build
npm run lint         # TypeScript type-check
npm test             # Vitest unit tests
npm run db:generate  # generate Prisma client
npm run db:migrate   # create/apply local migration
npm run db:deploy    # apply committed migrations in deployment
npm run db:seed      # idempotently seed courses, quizzes, categories, achievements
npm run db:studio    # Prisma Studio
```

## Bootstrap the first administrator

Registration always assigns `STUDENT`; users cannot self-select privileged roles. After verifying a trusted account, promote it using a controlled database session, for example in Prisma Studio or SQL:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'trusted-admin@example.com';
```

Never expose an unprotected public role-assignment endpoint. The admin console prevents an administrator from deactivating their own account and prevents demoting the last active administrator.

## Environment and storage

See [`.env.example`](.env.example); never commit `.env` or expose secrets via `NEXT_PUBLIC_*` variables. SMTP settings are `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`. Production fails closed if SMTP is absent rather than printing secure links.

For project files, development defaults to `STORAGE_DRIVER=local` and writes into ignored `storage/`. Production requires `STORAGE_DRIVER=s3`, `AWS_REGION`, and `S3_BUCKET`, with credentials provided by the runtime role or `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`. `AWS_ENDPOINT` supports S3-compatible providers such as MinIO/R2. Uploads have a 10 MB limit, an allowlist, signature/content validation, and private membership-checked downloads.

`OPENAI_API_KEY` stays on the server. `AUTH_SECRET` is used as a pepper for token digests; rotating it invalidates active sessions and outstanding email links, so plan sign-out/recovery accordingly.

## Authentication/security

- Student registration normalizes email/username, bcrypt-hashes the password, creates profile and verification token, and assigns role server-side.
- Verification links are 256-bit random, single-use, expire in 24 hours, and only HMAC-SHA-256 digests are persisted. Reset tokens expire in one hour, are single-use, and password reset revokes all sessions.
- Session cookie is HttpOnly, SameSite=Lax, Secure in production, and expires after 14 days. Server database session lookup protects private pages/API resources.
- Auth, project, AI, messaging, and enrollment flows use persistent rate-limit records. Privileged routes check role/resource ownership on the server.
- Course, project, chat, and file APIs verify the caller’s relationship to the referenced resource. Sensitive admin operations write audit records.
- API validation uses Zod, SQL access uses Prisma, file downloads are private, and responses set baseline security headers.

## Database/migrations

Prisma 7 configuration lives in `prisma.config.ts`; `lib/prisma.ts` configures the PostgreSQL adapter. The normalized schema includes users/sessions/tokens, courses/modules/lessons/progress, assignments/submissions, quizzes/attempts, projects/members/tasks/files/activity, conversations/messages, discussions/comments/likes/reports, notifications/preferences, achievements, certificates, AI conversation/usage logs, email delivery logs, and audit logs.

Migrations are in `prisma/migrations/`:
- `20261205000000_initial` — accounts, auth, email logs, and initial course/progress tables
- `20261205170000_platform_modules` — assessments, projects, community, messaging, notifications, AI history, achievements, certificates, account references, and course metadata

Use `prisma migrate dev` locally and `prisma migrate deploy` in production. Seed is repeatable and does not create fake learner accounts.

## Project map

```text
app/                         Pages (public, student, instructor, admin)
app/api/auth/                 registration, verification, login, recovery
app/api/account/              profile/security/preferences
app/api/courses/              catalogue, enrollments, lessons, assignments, quizzes
app/api/projects/             membership, tasks, invitations, private files
app/api/discussions/          posts, replies, likes, reports, moderation
app/api/messages/             conversation membership and messages
app/api/ai/                   persisted AI conversations and completion endpoint
app/api/admin/                admin analytics, users, course approval, reports
components/                   responsive UI and client workspaces
lib/                           Prisma, security, RBAC, notifications, storage, gamification
prisma/schema.prisma           normalized relational schema
prisma/migrations/             PostgreSQL migrations
prisma/seed.ts                 starter catalogue and achievements
tests/                          focused unit tests
```

## API notes

See [`API.md`](API.md) for the endpoint overview. Authenticated browser mutations require a valid server session and same-origin checks. Role and membership checks are repeated server-side; UI visibility alone never grants access.

## Deployment

`docker-compose.yml` provisions PostgreSQL for local use. The Next.js application can be hosted on Vercel with managed PostgreSQL; run `npm run db:deploy` during release and configure production `AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `AUTH_SECRET`, SMTP, and S3 storage. The polling message UI works without a separate socket service but is not WebSocket-level realtime.

## Tests

`npm test` covers token generation/digests, signup/reset validation, role grants, and learning-streak calculation. `npm run lint` and `npm run build` are the required preflight checks. Database integration and browser E2E tests remain future work; PostgreSQL/SMTP/OpenAI/S3 should be tested with project-owned test credentials in a local/staging environment.
