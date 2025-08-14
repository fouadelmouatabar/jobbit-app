# Jobbit API Documentation

## Base URL
All API endpoints are relative to: `http://localhost:5000/api`

## Authentication
Most endpoints require JWT authentication. Include the token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

## Response Format
All responses follow this format:
```json
{
  "data": <response_data>,
  "error": <error_message_if_any>
}
```

---

## Authentication Endpoints

### POST /auth/login
Login with email and password.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "job_seeker",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

### POST /auth/register
Register a new user account.

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "job_seeker",
  "phone": "+212123456789",
  "location": "Casablanca"
}
```

**Response:**
```json
{
  "token": "jwt_token_here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "role": "job_seeker",
    "firstName": "John",
    "lastName": "Doe"
  }
}
```

### GET /auth/me
Get current authenticated user information.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "role": "job_seeker",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+212123456789",
  "location": "Casablanca"
}
```

---

## User Management

### PUT /users/profile
Update user profile information.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+212123456789",
  "location": "Casablanca",
  "bio": "Experienced developer",
  "avatar": "base64_image_string"
}
```

**Response:**
```json
{
  "id": 1,
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+212123456789",
  "location": "Casablanca",
  "bio": "Experienced developer",
  "avatar": "base64_image_string"
}
```

### GET /users/:id
Get public profile information for a user.

**Response:**
```json
{
  "id": 1,
  "firstName": "John",
  "lastName": "Doe",
  "role": "job_seeker",
  "location": "Casablanca",
  "bio": "Experienced developer",
  "avatar": "base64_image_string"
}
```

---

## Job Management

### GET /jobs
Get list of jobs with optional filtering.

**Query Parameters:**
- `search` - Search term for job title/description
- `location` - Filter by location
- `category` - Filter by job category
- `salaryRange` - Filter by salary range (e.g., "5000-10000")
- `employerId` - Filter by employer ID

**Response:**
```json
[
  {
    "id": 1,
    "title": "Frontend Developer",
    "description": "Looking for a React developer...",
    "location": "Casablanca",
    "type": "full-time",
    "category": "Technology",
    "workArrangement": "hybrid",
    "averageSalary": 8000,
    "skills": ["React", "TypeScript", "CSS"],
    "company": "Tech Corp",
    "employerId": 2,
    "employerAvatar": "base64_image_string",
    "isActive": true,
    "createdAt": "2025-06-22T00:00:00.000Z"
  }
]
```

### GET /jobs/:id
Get detailed information about a specific job.

**Response:**
```json
{
  "id": 1,
  "title": "Frontend Developer",
  "description": "Looking for a React developer with 3+ years experience...",
  "location": "Casablanca",
  "type": "full-time",
  "category": "Technology",
  "workArrangement": "hybrid",
  "averageSalary": 8000,
  "skills": ["React", "TypeScript", "CSS"],
  "company": "Tech Corp",
  "employerId": 2,
  "employerAvatar": "base64_image_string",
  "isActive": true,
  "createdAt": "2025-06-22T00:00:00.000Z"
}
```

### POST /jobs
Create a new job posting (Employers only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "title": "Frontend Developer",
  "description": "Looking for a React developer...",
  "location": "Casablanca",
  "type": "full-time",
  "category": "Technology",
  "workArrangement": "hybrid",
  "averageSalary": 8000,
  "skills": ["React", "TypeScript", "CSS"]
}
```

**Response:**
```json
{
  "id": 1,
  "title": "Frontend Developer",
  "description": "Looking for a React developer...",
  "location": "Casablanca",
  "type": "full-time",
  "category": "Technology",
  "workArrangement": "hybrid",
  "averageSalary": 8000,
  "skills": ["React", "TypeScript", "CSS"],
  "employerId": 2,
  "isActive": true,
  "createdAt": "2025-06-22T00:00:00.000Z"
}
```

### PUT /jobs/:id
Update an existing job posting (Employers only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:** Same as POST /jobs

### DELETE /jobs/:id
Delete a job posting (Employers only).

**Headers:** `Authorization: Bearer <token>`

**Response:** `204 No Content`

### GET /employer/jobs
Get all jobs posted by the authenticated employer.

**Headers:** `Authorization: Bearer <token>`

**Response:** Array of job objects

---

## Application Management

### POST /applications
Submit a job application (Job seekers only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "jobId": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+212123456789",
  "coverLetter": "I am interested in this position because...",
  "cvUrl": "base64_pdf_string"
}
```

**Response:**
```json
{
  "id": 1,
  "jobId": 1,
  "userId": 1,
  "firstName": "John",
  "lastName": "Doe",
  "email": "john@example.com",
  "phone": "+212123456789",
  "coverLetter": "I am interested in this position because...",
  "cvUrl": "base64_pdf_string",
  "status": "pending",
  "createdAt": "2025-06-22T00:00:00.000Z"
}
```

### GET /applications/user
Get all applications submitted by the authenticated job seeker.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
[
  {
    "id": 1,
    "jobId": 1,
    "status": "pending",
    "createdAt": "2025-06-22T00:00:00.000Z",
    "job": {
      "id": 1,
      "title": "Frontend Developer",
      "location": "Casablanca",
      "type": "full-time",
      "workArrangement": "hybrid",
      "averageSalary": 8000,
      "company": "Tech Corp"
    }
  }
]
```

### GET /applications/job/:jobId
Get all applications for a specific job (Employers only).

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
[
  {
    "id": 1,
    "firstName": "John",
    "lastName": "Doe",
    "email": "john@example.com",
    "phone": "+212123456789",
    "coverLetter": "I am interested in this position because...",
    "cvUrl": "base64_pdf_string",
    "status": "pending",
    "createdAt": "2025-06-22T00:00:00.000Z"
  }
]
```

### PUT /applications/:id
Update application status (Employers only).

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "status": "accepted"
}
```

### DELETE /applications/:id
Delete/withdraw an application (Job seekers only).

**Headers:** `Authorization: Bearer <token>`

**Response:** `204 No Content`

---

## Bookmark Management

### GET /bookmarks
Get all bookmarked jobs for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
[1, 3, 5]  // Array of job IDs
```

### POST /bookmarks
Add a job to bookmarks.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "jobId": 1
}
```

**Response:**
```json
{
  "userId": 1,
  "jobId": 1,
  "createdAt": "2025-06-22T00:00:00.000Z"
}
```

### DELETE /bookmarks
Remove a job from bookmarks.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "jobId": 1
}
```

**Response:** `204 No Content`

---

## Messaging System

### GET /conversations
Get all conversations for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
[
  {
    "id": 1,
    "jobSeekerId": 1,
    "employerId": 2,
    "jobId": 1,
    "lastMessageAt": "2025-06-22T00:00:00.000Z",
    "unreadCount": 2,
    "otherUser": {
      "id": 2,
      "firstName": "Company",
      "lastName": "Name",
      "avatar": "base64_image_string"
    }
  }
]
```

### POST /conversations
Create a new conversation.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "jobSeekerId": 1,
  "employerId": 2,
  "jobId": 1
}
```

### GET /conversations/:id/messages
Get all messages in a conversation.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
[
  {
    "id": 1,
    "conversationId": 1,
    "senderId": 1,
    "content": "Hello, I'm interested in the position",
    "attachmentUrl": null,
    "attachmentName": null,
    "attachmentType": null,
    "isRead": true,
    "createdAt": "2025-06-22T00:00:00.000Z"
  }
]
```

### POST /conversations/:id/messages
Send a message in a conversation.

**Headers:** `Authorization: Bearer <token>`

**Request Body:**
```json
{
  "content": "Hello, I'm interested in the position",
  "attachmentUrl": "base64_file_string",
  "attachmentName": "resume.pdf",
  "attachmentType": "application/pdf"
}
```

### PUT /conversations/:id/mark-read
Mark all messages in a conversation as read.

**Headers:** `Authorization: Bearer <token>`

**Response:** `200 OK`

### DELETE /conversations/:id
Delete a conversation and all its messages.

**Headers:** `Authorization: Bearer <token>`

**Response:** `204 No Content`

### GET /messages/unread-count
Get the total number of unread messages for the authenticated user.

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "count": 5
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Validation error: Invalid email format"
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "error": "Access denied: Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error"
}
```

---

## Rate Limiting
Currently no rate limiting is implemented, but it's recommended for production use.

## File Upload Guidelines
- **Avatar images**: Maximum 5MB, base64 encoded
- **CV files**: Maximum 5MB, PDF or Word documents, base64 encoded
- **Message attachments**: Maximum 5MB, various file types supported

## Data Validation
All request bodies are validated using Zod schemas. Validation errors will return a 400 status with detailed error messages.