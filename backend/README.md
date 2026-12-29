# TaskFlow Backend (Spring Boot 3 + MySQL + JWT)

## Run
1. Install Java 17+, Maven, MySQL 8.
2. Edit `src/main/resources/application.properties` (or set env vars `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`).
   The database `taskflow_db` and all tables are created automatically.
3. `mvn spring-boot:run`  -> http://localhost:8080

## Endpoints (send `Authorization: Bearer <token>` on everything except /api/auth/*)

| Screen | Method & URL | Notes |
|---|---|---|
| 01 Login | POST /api/auth/login | `{usernameOrEmail, password}` -> `{token, user}` |
| 02 Register | POST /api/auth/register | firstName, lastName, username, email, password, confirmPassword |
| 03 Dashboard | GET /api/dashboard | counts, tasks by status, 5 recent tasks |
| 04 Projects list | GET /api/projects?search=&status=ACTIVE | `canEdit` true only for owner |
| 05 Create project | POST /api/projects | owner taken from JWT |
| 05 Edit project | PUT /api/projects/{id} | owner only |
| 04 Delete project | DELETE /api/projects/{id} | owner only, tasks cascade |
| 06 Project details | GET /api/projects/{id} | project + its tasks |
| 07 Tasks list | GET /api/tasks?search=&projectId=&status=&priority= | tasks you own (via project) or are assigned |
| 08 Create task | POST /api/tasks | project owner only, due date within project range |
| 08 Edit task | PUT /api/tasks/{id} | project owner only |
| 09 Task details | GET /api/tasks/{id} | owner or assignee |
| 09 Update status | PATCH /api/tasks/{id}/status | `{status}` assignee (or owner) |
| - Assignee dropdown | GET /api/users | all registered users |
| - Current user | GET /api/users/me | |

Enums: ProjectStatus = PLANNED, ACTIVE, ON_HOLD, COMPLETED
       TaskStatus = TODO, IN_PROGRESS, COMPLETED, BLOCKED
       Priority = LOW, MEDIUM, HIGH, CRITICAL
Dates: `yyyy-MM-dd`

## Quick test
```bash
curl -X POST localhost:8080/api/auth/register -H "Content-Type: application/json" \
 -d '{"firstName":"Rahul","lastName":"Sharma","username":"rahulsharma","email":"rahul@example.com","password":"password123","confirmPassword":"password123"}'

curl -X POST localhost:8080/api/projects -H "Authorization: Bearer TOKEN" -H "Content-Type: application/json" \
 -d '{"name":"Website Revamp","description":"Redesign website","startDate":"2026-11-01","endDate":"2026-11-30","status":"ACTIVE"}'
```
