# Jobbit - Moroccan Job Portal

## Overview
Jobbit is a full-stack web application designed to connect job seekers with employers in Morocco. It provides a comprehensive platform for job posting, searching, and application management with role-based access control. The project aims to streamline the job search and hiring process within the Moroccan market, offering a robust and user-friendly experience for both job seekers and employers.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack Query for server state management
- **UI Components**: shadcn/ui built on Radix UI primitives
- **Styling**: Tailwind CSS with custom Moroccan-themed design system
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite

### Backend
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript with ES modules
- **Authentication**: JWT-based authentication with bcrypt
- **API Design**: RESTful API with role-based access control
- **ORM**: Drizzle ORM
- **Database**: PostgreSQL
- **Schema Management**: Drizzle Kit

### Key Features
- **Authentication System**: JWT token-based authentication, role-based authorization (job_seeker, employer), password hashing with bcrypt, protected routes.
- **User Management**: Dual user types (Job Seekers, Employers), profile management with role-specific fields, avatar upload functionality.
- **Job Management**: CRUD operations for job postings, advanced filtering (location, category, salary, search), skills-based matching, job status management.
- **Application System**: Job application workflow, application status tracking (pending, accepted, rejected), CV/cover letter submission, file upload support.
- **Messaging System**: In-app conversation-based chat interface for communication between employers and job seekers, including file attachments.
- **Bookmark System**: Users can save jobs with real-time bookmark status updates.
- **Profile Viewing**: Role-based public profile pages for companies and job seekers.
- **UI/UX**: Responsive design, dark/light theme support, toast notifications, loading states, error handling, Moroccan cultural design elements, standardized blue primary color (hsl(213, 79%, 57%)).

### Core Decisions
- **Data Flow**: User registration/login, job search, job application, employer dashboard for job and application management, real-time updates via TanStack Query.
- **Deployment Strategy**: Designed for platforms like Replit, Vercel, or Railway with environment-based configuration, Vite for frontend build, and esbuild for backend bundling.
- **Codebase Organization**: Reusable components, utility functions for database operations, streamlined storage layer with centralized query helpers, and enhanced type safety.

## External Dependencies

### Frontend
- React, React DOM, React Hook Form
- @radix-ui/* packages
- Tailwind CSS, class-variance-authority, clsx
- @tanstack/react-query
- zod, @hookform/resolvers
- date-fns, lucide-react icons

### Backend
- express, cors, helmet
- jsonwebtoken, bcryptjs
- drizzle-orm, @neondatabase/serverless
- tsx, nodemon (equivalent)
- connect-pg-simple

### Development Tools
- TypeScript
- ESLint and Prettier
- Vite plugins
- Drizzle Kit