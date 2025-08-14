# Jobbit Architecture Documentation

## System Overview

Jobbit is a modern full-stack web application built with a client-server architecture. The frontend is a React SPA that communicates with a Node.js/Express backend via RESTful APIs. Data is persisted in PostgreSQL with type-safe operations through Drizzle ORM.

## Architecture Diagram

```
┌─────────────────┐    HTTP/REST    ┌─────────────────┐    Drizzle ORM    ┌─────────────────┐
│   React Client  │ ────────────── │  Express Server │ ────────────────  │   PostgreSQL    │
│   (Port 5173)   │                │   (Port 5000)   │                   │    Database     │
└─────────────────┘                └─────────────────┘                   └─────────────────┘
```

## Frontend Architecture

### Technology Stack
- **React 18** with functional components and hooks
- **TypeScript** for type safety
- **Wouter** for lightweight client-side routing
- **TanStack Query** for server state management and caching
- **shadcn/ui** component library built on Radix UI
- **Tailwind CSS** for utility-first styling
- **Vite** for fast development and optimized builds

### Component Structure
```
client/src/
├── components/          # Reusable UI components
│   ├── ui/             # shadcn/ui base components
│   ├── job-card.tsx    # Job listing display
│   ├── navigation.tsx  # Header navigation
│   └── auth-provider.tsx # Authentication context
├── pages/              # Route-level components
│   ├── home.tsx        # Landing page
│   ├── jobs.tsx        # Job search page
│   ├── login.tsx       # Authentication
│   └── dashboard/      # Role-specific dashboards
├── lib/                # Utilities and helpers
│   ├── utils.ts        # Common utility functions
│   ├── constants.ts    # App constants
│   └── queryClient.ts  # TanStack Query setup
└── hooks/              # Custom React hooks
```

### State Management Strategy
- **Server State**: TanStack Query for API data caching and synchronization
- **Client State**: React useState and useContext for local component state
- **Authentication State**: Context provider with JWT token management
- **Form State**: React Hook Form with Zod validation

### Routing Strategy
Uses Wouter for lightweight routing with role-based navigation:
- **Public Routes**: Home, Jobs, Login, Register
- **Protected Routes**: Dashboards, Profile, Messages
- **Role-specific Routes**: Employer/Job Seeker specific pages

## Backend Architecture

### Technology Stack
- **Node.js** with Express.js framework
- **TypeScript** with ES modules
- **JWT** for stateless authentication
- **bcrypt** for password hashing
- **Drizzle ORM** for database operations
- **PostgreSQL** for data persistence

### API Structure
```
server/
├── index.ts           # Server entry point
├── routes.ts          # API route definitions
├── storage.ts         # Data access layer
├── db.ts              # Database connection
├── query-helpers.ts   # Database query utilities
└── vite.ts            # Vite integration for development
```

### Request Flow
1. **Client Request** → Express middleware chain
2. **Authentication** → JWT token validation
3. **Authorization** → Role-based access control
4. **Validation** → Zod schema validation
5. **Business Logic** → Storage layer operations
6. **Response** → JSON response with proper status codes

### Authentication Flow
```
Client                    Server                    Database
  │                        │                         │
  ├─ POST /api/auth/login ─┤                         │
  │                        ├─ Validate credentials ─┤
  │                        │                         │
  │                        ├─ Generate JWT token    │
  │                        │                         │
  ├─ Receive JWT token ────┤                         │
  │                        │                         │
  ├─ API requests with ────┤                         │
  │  Authorization header  │                         │
  │                        ├─ Verify JWT token      │
  │                        │                         │
  │                        ├─ Extract user info     │
  │                        │                         │
  │                        ├─ Process request ──────┤
```

## Database Architecture

### Schema Design
The database uses a relational schema with the following core entities:

```sql
Users (job_seekers & employers)
├── id (PK)
├── email (unique)
├── role ('job_seeker' | 'employer')
├── profile fields
└── timestamps

Jobs
├── id (PK)
├── employer_id (FK → Users)
├── job details
├── skills (array)
└── timestamps

Applications
├── id (PK)
├── job_id (FK → Jobs)
├── user_id (FK → Users)
├── application data
└── timestamps

Conversations
├── id (PK)
├── job_seeker_id (FK → Users)
├── employer_id (FK → Users)
└── timestamps

Messages
├── id (PK)
├── conversation_id (FK → Conversations)
├── sender_id (FK → Users)
├── content & attachments
└── timestamps

Bookmarks
├── user_id (FK → Users)
├── job_id (FK → Jobs)
└── timestamps
```

### Data Access Patterns
- **Repository Pattern**: Storage interface abstracts database operations
- **Type Safety**: Drizzle ORM provides compile-time type checking
- **Query Optimization**: Efficient joins and indexing for common queries
- **Transaction Support**: For complex multi-table operations

## Security Architecture

### Authentication & Authorization
- **JWT Tokens**: Stateless authentication with secure signing
- **Role-based Access**: Middleware enforces user role permissions
- **Password Security**: bcrypt hashing with salt rounds
- **Protected Routes**: Both frontend and backend route protection

### Data Validation
- **Input Validation**: Zod schemas validate all API inputs
- **Type Safety**: TypeScript prevents runtime type errors
- **SQL Injection Prevention**: Drizzle ORM parameterized queries
- **XSS Protection**: Input sanitization and output encoding

### File Handling
- **Avatar Uploads**: Base64 encoding with size limits
- **CV Attachments**: Secure file storage with type validation
- **File Size Limits**: 5MB maximum for user uploads

## Performance Architecture

### Frontend Optimization
- **Code Splitting**: Vite automatic code splitting
- **Lazy Loading**: Route-based component lazy loading
- **Image Optimization**: Efficient avatar and image handling
- **Bundle Size**: Tree shaking and minification

### Backend Optimization
- **Database Indexing**: Optimized queries with proper indexes
- **Connection Pooling**: PostgreSQL connection pool management
- **Caching Strategy**: TanStack Query client-side caching
- **Compression**: Response compression for production

### Caching Strategy
```
Browser Cache (Static Assets)
       ↓
TanStack Query Cache (API Data)
       ↓
Database Query Optimization
       ↓
PostgreSQL Indexes & Connection Pool
```

## Scalability Considerations

### Horizontal Scaling
- **Stateless Backend**: JWT authentication enables multiple server instances
- **Database Connection Pooling**: Efficient connection management
- **API Design**: RESTful design supports load balancing

### Vertical Scaling
- **Database Optimization**: Efficient queries and proper indexing
- **Memory Management**: Proper cleanup and garbage collection
- **Resource Utilization**: Optimized bundle sizes and lazy loading

## Development Architecture

### Build Process
```
Development:
Vite Dev Server (Frontend) + tsx (Backend) = Hot Module Replacement

Production:
Vite Build → Static Assets + esbuild → Bundled Backend
```

### Code Organization
- **Shared Types**: Common TypeScript interfaces in `/shared`
- **Modular Components**: Reusable UI components with clear interfaces
- **Utility Functions**: Centralized helper functions and constants
- **Clean Architecture**: Separation of concerns across layers

### Testing Strategy
- **Type Safety**: TypeScript catches errors at compile time
- **API Testing**: Manual testing with proper error handling
- **Component Testing**: Isolated component development
- **Integration Testing**: End-to-end user flow validation

## Deployment Architecture

### Production Setup
```
Replit Environment
├── Node.js Runtime
├── PostgreSQL Database
├── Static File Serving
└── Environment Variables
```

### Environment Configuration
- **Development**: Local database with hot reloading
- **Production**: Persistent database with optimized builds
- **Environment Variables**: Secure secret management

## Error Handling Architecture

### Frontend Error Handling
- **React Error Boundaries**: Component-level error catching
- **TanStack Query Error States**: API error handling and retry logic
- **User Feedback**: Toast notifications for user-facing errors
- **Graceful Degradation**: Fallback UI states

### Backend Error Handling
- **Centralized Error Middleware**: Consistent error response format
- **Database Error Handling**: Proper error logging and user feedback
- **Validation Errors**: Detailed field-level error messages
- **HTTP Status Codes**: Proper status code usage

This architecture provides a solid foundation for a scalable, maintainable job board application with clear separation of concerns and modern development practices.