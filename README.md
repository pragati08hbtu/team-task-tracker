# Team Task Tracker API

A REST API for team-based task management with JWT authentication, role-based access control, Redis caching, and containerized deployment.

## Quick Start

```bash
docker-compose up --build
```

The API will be available at `http://localhost:5000`. Swagger docs at `http://localhost:5000/api-docs`.

A default organization (id: 1) is seeded automatically.

## Running Tests

```bash
cd backend
npm test
```

## API Endpoints

| Method | Endpoint              | Access                 | Description                                  |
| ------ | --------------------- | ---------------------- | -------------------------------------------- |
| POST   | /api/auth/register    | Public                 | Register user                                |
| POST   | /api/auth/login       | Public                 | Login                                        |
| POST   | /api/auth/refresh     | Public                 | Refresh token                                |
| POST   | /api/auth/logout      | Public                 | Revoke refresh token                         |
| GET    | /api/tasks            | Authenticated          | List tasks (paginated)                       |
| GET    | /api/tasks/:id        | Authenticated          | Get task                                     |
| POST   | /api/tasks            | ADMIN, MANAGER         | Create task                                  |
| PATCH  | /api/tasks/:id        | ADMIN, MANAGER         | Update task                                  |
| DELETE | /api/tasks/:id        | ADMIN, MANAGER         | Delete task                                  |
| PATCH  | /api/tasks/:id/status | Assignee/MANAGER/ADMIN | Transition status                            |
| GET    | /api/users            | ADMIN                  | List org users                               |
| GET    | /api/users/:id        | ADMIN                  | Get user                                     |
| PATCH  | /api/users/:id        | ADMIN                  | Update user role/name                        |
| DELETE | /api/users/:id        | ADMIN                  | Delete user                                  |
| GET    | /api/analytics        | ADMIN, MANAGER         | Overdue count per user + avg completion time |

## Authentication

- Register a user, then login to receive `accessToken` and `refreshToken`
- Use `Authorization: Bearer <accessToken>` header for protected endpoints
- Access tokens expire in 15 minutes; use the refresh endpoint to rotate tokens

## Role Permissions

| Role    | Permissions                                       |
| ------- | ------------------------------------------------- |
| ADMIN   | Full access: manage users, tasks                  |
| MANAGER | Manage tasks, assign members; cannot manage users |
| MEMBER  | View and update only tasks assigned to them       |

RBAC is enforced at the middleware level, not inside controller logic.

## Status Transitions

```
TODO → IN_PROGRESS → IN_REVIEW → DONE
  ↘       ↘            ↘
       BLOCKED (from any active state)
BLOCKED → TODO
```

Only the assignee or a MANAGER/ADMIN can advance a task's status.

## Caching Strategy

- **What's cached**: Task list responses (GET /api/tasks with query params)
- **Key pattern**: `tasks:org:{organizationId}:{JSON of query params}`
- **TTL**: 60 seconds
- **Invalidation**: On any task mutation (create, update, delete, status transition), all cached task list keys for that organization are deleted using `KEYS tasks:org:{orgId}:*` + `DEL`
- **Trade-off**: Using `KEYS` is O(N) but acceptable for moderate key counts. For high-scale production, a Redis Set tracking active keys per org or pub/sub would be preferred.

## Database Design Decision

**Composite index on `[status, assigneeId]`**: The most common query pattern is filtering tasks by status for a specific assignee (e.g., "show me all IN_PROGRESS tasks assigned to user X"). A composite index serves this query in a single B-tree lookup rather than requiring MySQL to intersect two separate indexes. The column order (status first) was chosen because status has lower cardinality and is used in more filter combinations than assigneeId alone.

Additional indexes on `status`, `assigneeId`, and `dueDate` individually cover single-filter queries and ORDER BY operations.

## Schema

```
Organization (1) ──→ (N) User
Organization (1) ──→ (N) Task
User (1) ──→ (N) Task (assignee)
User (1) ──→ (N) RefreshToken
```

## Error Response Format

All errors follow a consistent format:

```json
{
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "due_date must be a future date"
}
```

## Tech Stack

- **Runtime**: Node.js + TypeScript
- **Framework**: Express 5
- **ORM**: Prisma (MySQL)
- **Cache**: Redis (ioredis)
- **Validation**: Zod
- **Auth**: JWT (access + refresh token rotation)
- **Testing**: Jest + Supertest
- **Docs**: Swagger UI (OpenAPI 3.0.3)
- **Container**: Docker + Docker Compose

## Bonus Features Implemented

- **Analytics endpoint**: Overdue task count per user + average completion time (uses raw SQL aggregation)
- **Unit/integration tests**: 9 tests covering auth flows and task status transition logic

## What I Would Improve Given More Time

- Replace `KEYS` pattern with Redis Sets for cache key tracking
- Add rate limiting middleware
- Add request logging (Morgan/Pino)
- WebSocket notifications on task status changes
- Pagination metadata with `next`/`prev` links
- Soft-delete for users and tasks
- CI/CD pipeline configuration
- Frontend — basic task board (React)
