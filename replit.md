# Jobbit - Moroccan Job Portal

## Overview
Jobbit is a full-stack web application designed to be the premier platform connecting job seekers with employers in Morocco. It provides a comprehensive, modern, and user-friendly solution for job posting, searching, and application management with robust role-based access control. The vision is to become the leading digital marketplace for Moroccan talent and opportunities, streamlining recruitment processes and fostering economic growth within the region.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack Query for server state management and cache invalidation
- **UI Components**: shadcn/ui built on Radix UI primitives
- **Styling**: Tailwind CSS with a custom Moroccan-themed design system, including responsive design and dark/light theme support. Consistent blue primary color (hsl(213, 79%, 57%)) for professional visual consistency.
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite for optimized builds

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Authentication**: JWT-based authentication with bcrypt for password hashing and role-based access control.
- **API Design**: RESTful API with protected routes and middleware.
- **Development**: Hot-reloading with tsx.

### Database
- **ORM**: Drizzle ORM for type-safe operations.
- **Database**: PostgreSQL with persistent storage, managed via Drizzle Kit for migrations.
- **Connection**: @neondatabase/serverless for optimized serverless connections.
- **Storage**: Custom DatabaseStorage class for full CRUD operations, filtering, and search.

### Core Features
- **Authentication & Authorization**: Secure JWT-based system with distinct roles for `job_seeker` and `employer`.
- **User Management**: Profiles for job seekers (basic info, location, bio) and employers (company info, contact). Avatar upload with base64 handling and real-time preview.
- **Job Management**: CRUD operations for job postings, advanced filtering (location, category, salary, search, work arrangement), skills-based matching, and job status management.
- **Application System**: Comprehensive job application workflow including CV/portfolio upload (PDF/Word, 5MB limit), cover letter submission, and status tracking (pending, accepted, rejected).
- **Messaging System**: In-app conversation-based chat between employers and job seekers with file attachment support (images/documents up to 5MB) and attachment previews.
- **Bookmark System**: Job seekers can save jobs with real-time status updates.
- **Public Profiles**: Role-based public profiles for companies and job seekers, with contact functionality for initiating messages.
- **UI/UX**: Responsive design, toast notifications, loading states, error handling, Moroccan cultural design elements. Standardized reusable components for consistency (e.g., LoadingSkeleton, EmptyState, JobGrid).
- **Navigation & Workflow**: Role-specific home pages and navigation logic (e.g., employers land on dashboard, job seekers on job search). Streamlined employer dashboard for job and application management. Infinite scroll for job listings and dashboard sections.

### Data Flow
- **User Authentication**: Credentials validated, JWT issued, user state managed.
- **Job Interaction**: Filters applied, API queried, results rendered with pagination.
- **Application Process**: Form submission, validation, database storage, notifications.
- **Dashboard Management**: Employers manage jobs and review applications; job seekers track applications and saved jobs.
- **Messaging**: Real-time communication with attachment support and conversation management.

## External Dependencies

### Frontend
- **React Ecosystem**: `react`, `react-dom`, `react-hook-form`.
- **UI & Styling**: `@radix-ui/*` packages, `tailwindcss`, `class-variance-authority`, `clsx`.
- **State Management**: `@tanstack/react-query`.
- **Form Validation**: `zod`, `@hookform/resolvers`.
- **Utilities**: `date-fns`, `lucide-react` icons, `wouter`.

### Backend
- **Server Framework**: `express`, `cors`, `helmet` (for security).
- **Authentication**: `jsonwebtoken`, `bcryptjs`.
- **Database**: `drizzle-orm`, `@neondatabase/serverless`, `drizzle-kit`.
- **Development Tools**: `tsx`.
- **Session Management**: `connect-pg-simple` (for PostgreSQL sessions, if used beyond JWT).