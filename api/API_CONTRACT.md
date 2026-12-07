# CampusConnect API Contract

All bodies use JSON. Protected routes require `Authorization: Bearer <accessToken>`.

## Authentication

### POST `/auth/register`
Request:
```json
{"name":"Student Name","email":"student@example.com","password":"StrongPass123"}
```
Optional `role` may be `STUDENT` or `ORGANIZER`. If omitted, it defaults to `STUDENT`. `ADMIN` is rejected.

### POST `/auth/login`
Request: `{"email":"student@example.com","password":"StrongPass123"}`

Both successful register and login return:
```json
{"accessToken":"JWT_TOKEN","tokenType":"Bearer","user":{"id":"uuid","name":"Student Name","email":"student@example.com","role":"STUDENT","createdAt":"ISO_DATE"}}
```

### GET `/auth/profile`
Returns safe user fields: `id`, `name`, `email`, `role`, `createdAt`.

## Events

### GET `/events?search=&category=` and GET `/events/:id`
Return event objects with fields from the Event model plus:
```json
{"organizer":{"id":"organizer-id","name":"Organizer Name"},"registeredCount":10,"availableSpaces":90}
```

### POST `/events` (ORGANIZER or ADMIN)
### PATCH `/events/:id` (event owner or ADMIN)
Request fields:
```json
{"title":"Campus Meetup","description":"Event details","category":"Technology","venue":"Main Hall","date":"2027-02-15T00:00:00.000Z","startTime":"10:00","endTime":"13:00","capacity":100}
```
PATCH accepts any subset. `capacity` must be positive and cannot be reduced below the number of active registrations.

### DELETE `/events/:id` (event owner or ADMIN)
Returns `{"message":"Event deleted successfully."}`.

## Registrations

### POST `/events/:id/register` (STUDENT)
Returns:
```json
{"message":"Registration successful.","eventId":"event-id","registrationStatus":"REGISTERED","registeredCount":11,"availableSpaces":89}
```
### DELETE `/events/:id/register` (STUDENT)
Same response shape with `registrationStatus: "CANCELLED"` and updated availability.
### GET `/registrations/my` (STUDENT)
Returns active registrations, each with `id`, `status`, `registeredAt`, and nested `event`.
### GET `/events/:id/registrations` (event owner or ADMIN)
Returns active registrations with safe user fields `id`, `name`, `email`.

## Administration
- `GET /admin/users` (ADMIN): safe user objects only; password hashes excluded.
- `GET /admin/events` (ADMIN): event objects with organizer and availability fields.

## Errors
Nest HTTP errors follow `{ "statusCode": 400, "message": "...", "error": "Bad Request" }` (validation messages may be an array). Common codes: 400 invalid input/business rule, 401 missing/invalid token, 403 forbidden operation, 404 missing resource, 409 duplicate/full/conflicting operation.
