# Auth System

A Node.js + TypeScript authentication service built with Express, Prisma, PostgreSQL, Redis, and JWT. It supports user registration, login, protected profile access, token refresh, and logout with token blacklisting.

## Features

- User registration with password hashing
- User login with JWT access tokens and refresh tokens
- Protected routes using bearer token authentication
- Refresh token rotation via secure HTTP-only cookie
- Logout with Redis-based token blacklist support
- Prisma ORM with PostgreSQL
- Request validation using Zod
- Redis integration for blacklist and token invalidation

## Tech Stack

- Node.js
- TypeScript
- Express
- Prisma
- PostgreSQL
- Redis
- JWT
- bcrypt
- Zod

## Project Structure

```bash
src/
  app.ts
  server.ts
  config/
    database.ts
    redis.ts
  controllers/
    auth.controller.ts
  middleware/
    auth.middleware.ts
  repository/
    user.repository.ts
  routes/
    auth.route.ts
  services/
    auth.service.ts
  utils/
    jwt.ts
  validators/
    auth.validator.ts
prisma/
  schema.prisma
```

## Prerequisites

Before running the project, make sure you have:

- Node.js 18+
- PostgreSQL installed and running
- Redis installed and running
- A package manager such as npm

## Environment Variables

Create a `.env` file in the root of the project:

```env
PORT=5000
DATABASE_URL="postgresql://username:password@localhost:5432/auth_system?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET="your-access-token-secret"
JWT_REFRESH_SECRET="your-refresh-token-secret"
ACCESS_TOKEN_EXPIRES="15m"
REFRESH_TOKEN_EXPIRES="7d"
```

## Installation

```bash
npm install
```

## Database Setup

Generate Prisma client and run migrations:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

If you want to open Prisma Studio:

```bash
npm run prisma:studio
```

## Running the Server

Development mode:

```bash
npm run dev
```

Production build:

```bash
npm run build
npm start
```

## API Endpoints

### Health check

- GET `/health`

### Auth routes

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login and return access token |
| GET | `/auth/profile` | Get logged-in user profile |
| POST | `/auth/refresh` | Refresh access token from cookie |
| POST | `/auth/logout` | Logout user and blacklist the current token |

## Example Requests

### Register

```bash
curl -X POST http://localhost:5000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login

```bash
curl -X POST http://localhost:5000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Get profile

```bash
curl -X GET http://localhost:5000/auth/profile \
  -H "Authorization: Bearer <access_token>"
```

### Refresh token

```bash
curl -X POST http://localhost:5000/auth/refresh \
  -b "refresh-token=<refresh_token>; HttpOnly; Secure; SameSite=Strict"
```

### Logout

```bash
curl -X POST http://localhost:5000/auth/logout \
  -H "Authorization: Bearer <access_token>"
```

## Notes

- The refresh token is stored in an HTTP-only cookie for safer browser-based use.
- Access tokens are sent in the `Authorization` header as `Bearer <token>`.
- Redis is used to blacklist tokens at logout to prevent reuse.
- The app is configured for local frontend usage via CORS at `http://localhost:5173`.

## License

This project is licensed under the ISC license.
