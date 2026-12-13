
# PSU Student Skill Record - API Documentation

## Base URL

http://localhost:3000/api/v1

## Authentication APIs

### 1. Register

- Method: POST
- Endpoint: /auth/register
- Access: Public
- Content-Type: application/json

Request Body:

{
  "fullName": "Student Name",
  "email": "student@example.com",
  "password": "Password123"
}

Expected Success: 201 Created

### 2. Login

- Method: POST
- Endpoint: /auth/login
- Access: Public
- Content-Type: application/json

Request Body:

{
  "email": "student@example.com",
  "password": "Password123"
}

Expected Success: 200 OK

## User APIs

All endpoints require:

Authorization: Bearer <token>

### 3. Get Current User

- Method: GET
- Endpoint: /users/me
- Access: Authenticated User

### 4. Update Current User

- Method: PATCH
- Endpoint: /users/me
- Access: Authenticated User

### 5. Get User by ID

- Method: GET
- Endpoint: /users/:id
- Access: Admin

## Common HTTP Status Codes

| Status | Description |
|--------|-------------|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Validation error |
| 401 | Authentication required |
| 403 | Permission denied |
| 404 | Resource not found |
| 500 | Internal server error |

## Security

- Passwords are hashed using bcrypt.
- Authentication uses JWT.
- Protected routes require a valid Bearer token.
- Role-based authorization is handled by middleware.
- Request validation is handled using Zod.

## Implementation Status

The routes and initial structure are prepared.

Register, Login, and User Profile operations still require database integration through Prisma.

The final request and response fields must be confirmed against the approved database schema.

