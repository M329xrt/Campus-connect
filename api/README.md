# CampusConnect Backend

NestJS + PostgreSQL + Prisma API for the CampusConnect campus event management system.

## Requirements
- Node.js 20 or later
- PostgreSQL database
- npm

## Install and configure

```bash
npm install
copy .env.example .env
```

Edit `.env` with your real PostgreSQL connection strings and a JWT secret of at least 32 characters. Never commit `.env`.

```env
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
JWT_SECRET="a-long-random-secret-with-at-least-32-characters"
JWT_EXPIRES_IN="1d"
CLIENT_ORIGIN="http://localhost:5173"
PORT=3000
```

`DATABASE_URL` is the runtime database URL. `DIRECT_URL` is used by Prisma for migrations. If your provider does not use pooled connections, both can point to the same URL.

## Generate Prisma client, migrate and run

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run start:dev
```

API base URL: `http://localhost:3000`.

## Authentication

`POST /auth/register` accepts `name`, `email`, `password`, and optional `role`. If role is omitted, it defaults to `STUDENT`. Public registration may request `ORGANIZER`, but `ADMIN` is rejected. Provision an administrator through a controlled database operation after creating the account:

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = 'admin@your-campus.example';
```

Login and registration return `{ accessToken, tokenType, user }`. Send the token in `Authorization: Bearer <accessToken>` for protected routes. Password hashes are never returned.

## API routes

| Method | Endpoint | Access |
|---|---|---|
| POST | `/auth/register` | Public |
| POST | `/auth/login` | Public |
| GET | `/auth/profile` | Authenticated |
| GET | `/events` | Public |
| GET | `/events/:id` | Public |
| POST | `/events` | Organizer/Admin |
| PATCH | `/events/:id` | Owner/Admin |
| DELETE | `/events/:id` | Owner/Admin |
| POST | `/events/:id/register` | Student |
| DELETE | `/events/:id/register` | Student |
| GET | `/registrations/my` | Student |
| GET | `/events/:id/registrations` | Event owner/Admin |
| GET | `/admin/users` | Admin |
| GET | `/admin/events` | Admin |

`GET /events` accepts optional `search` and `category` query parameters.

## Create event request

```json
{
  "title": "Software Engineering Meetup",
  "description": "A campus meetup for software engineering students.",
  "category": "Technology",
  "venue": "Main Lecture Theatre",
  "date": "2027-02-15T00:00:00.000Z",
  "startTime": "10:00",
  "endTime": "13:00",
  "capacity": 100
}
```

The API expects `date` as an ISO 8601 date-time string and `startTime`/`endTime` as 24-hour `HH:mm`. Date and time are interpreted in UTC; the frontend must use the same convention. Event responses include `registeredCount`, `availableSpaces`, and a safe `organizer` object.

## Capacity and registration rules
- Only students can register or cancel.
- A student cannot hold two active registrations for the same event.
- A cancelled registration can be reactivated by registering again.
- Past events and full events reject new registrations.
- Capacity is checked inside a PostgreSQL serializable transaction, with bounded retries for serialization conflicts.
- Cancellation changes the registration status to `CANCELLED`, restoring one available space.
- The database enforces unique `(userId, eventId)` registration records.
- Organizers can manage only events they created; administrators can manage all events.

## Tests

```bash
npm test
npm run test:e2e
```

The e2e tests require a configured test database. Use a separate test database so test records do not mix with project data.

## Render deployment
1. Create a PostgreSQL database and a Render Web Service.
2. If deploying from the monorepo, set the service root directory to `api`.
3. Build command: `npm install && npx prisma generate && npm run build`.
4. Start command: `npx prisma migrate deploy && npm run start:prod`.
5. Set `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CLIENT_ORIGIN`, `PORT` (if required by the host), and `NODE_ENV=production`.
6. Set `CLIENT_ORIGIN` to the deployed frontend URL.
7. Verify authentication, event listing, event creation, registration, cancellation and admin access.
