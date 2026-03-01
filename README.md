# Elevot API Service

Backend API for the Elevot platform built with NestJS, TypeScript, and PostgreSQL. It powers authentication, exams, subscriptions, payments, notifications, forum, and game features, with a modular domain-driven structure.

**Highlights**
- Modular NestJS architecture with clear domain, infrastructure, and presentation layers.
- PostgreSQL + Drizzle ORM for schema-first database management.
- Redis + BullMQ for background jobs and notification delivery.
- Built-in Swagger docs, seeding CLI, and structured logging.

**Tech Stack**
- Node.js, TypeScript, NestJS
- PostgreSQL, Drizzle ORM, pg
- Redis, BullMQ
- JWT auth, bcrypt
- Firebase Admin, Cloudinary, Mailtrap
- Jest for tests

**Project Structure**
```
src/
  bootstrap/            Application bootstrapping
  common/               Shared constants, enums, utils, responses
  config/               Config factory, types, validation
  domain/               Business use-cases and entities
  infrastructure/       Database, providers, cache, workers
  presentation/         Controllers and DTOs
  cli/                  CLI commands (seeding)
```

**Core Domains**
- Auth & user management
- Exams, questions, and sessions
- Subscriptions & payments (Payaza)
- Notifications (templates, preferences, queue)
- Forum (threads, posts, comments)
- Game mechanics (XP, badges, challenges)
- AI assistant (sessions, messages, KB)

**Setup**
1. Install dependencies
   ```bash
   pnpm install
   ```
2. Configure environment variables
   See `.env.example` and `src/config/configuration.factory.ts` for the full list of supported variables.
3. Run database migrations
   ```bash
   pnpm run db:migrate
   ```
4. (Optional) Seed the database
   ```bash
   pnpm run seed
   pnpm run seed:super-admin
   ```

**Running Locally**
```bash
# development
pnpm run start:dev

# production build
pnpm run build
pnpm run start:prod
```

**Testing**
```bash
pnpm run test
pnpm run test:watch
pnpm run test:cov
pnpm run test:e2e
```

**API Docs**
- Swagger UI is enabled by default in non-production environments.
- Default path is `api-docs` (for example: `http://localhost:3000/api-docs`).
- You can serve a static OpenAPI file with:
  ```bash
  pnpm run docs:serve
  ```

**Database and Drizzle**
```bash
pnpm run db:generate
pnpm run db:migrate
pnpm run db:push
pnpm run db:studio
```

**Migrations and Schema**
- Drizzle schema lives under `src/infrastructure/database/schema`.
- Generate and apply migrations as part of CI/CD or deployment using:
  ```bash
  pnpm run db:generate
  pnpm run db:migrate
  ```

**Notification Pipeline**
1. Events are defined in `NOTIFICATION_EVENT_MAP`.
2. Templates are seeded per event/channel and can be managed by admins.
3. A notification record is created and queued via BullMQ.
4. The worker delivers via Mailtrap (email) or Firebase (push/in-app).
5. Status and errors are persisted for analytics and retry.

**Deployment**
1. Build the app:
   ```bash
   pnpm run build
   ```
2. Run the compiled server:
   ```bash
   pnpm run start:prod
   ```
3. Ensure required environment variables are set (see below).

**Key Environment Variables**
| Area | Variables | Notes |
| --- | --- | --- |
| App | `NODE_ENV`, `PORT`, `APP_NAME`, `APP_VERSION` | App runtime settings |
| Database | `DATABASE_URI` | PostgreSQL connection string |
| Redis | `REDIS_URI`, `REDIS_PASSWORD`, `REDIS_DB` | Cache and BullMQ |
| JWT | `JWT_SECRET`, `JWT_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN` | Auth tokens |
| Mailtrap | `MAILTRAP_API_TOKEN`, `MAILTRAP_HOST`, `MAILTRAP_PORT`, `MAILTRAP_USER`, `MAILTRAP_PASS`, `MAILTRAP_FROM_EMAIL`, `MAILTRAP_FROM_NAME` | Email delivery |
| Firebase | `FIREBASE_PROJECT_ID`, `FIREBASE_PRIVATE_KEY`, `FIREBASE_CLIENT_EMAIL` | Push notifications |
| Cloudinary | `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Media uploads |
| Payaza | `PAYAZA_BASE_URL`, `PAYAZA_AUTHORIZATION`, `PAYAZA_SECRET_KEY`, `PAYAZA_SIGNATURE_HEADER` | Payments |
| Gemini | `GEMINI_API_KEY`, `GEMINI_BASE_URL`, `GEMINI_MODEL` | AI assistant |

**Seeding Notes**
- Seeding is controlled by `AUTO_SEED` and `FORCE_RESEED`.
- Templates, users, and baseline data live under `src/infrastructure/database/seeding/`.

**License**
UNLICENSED
