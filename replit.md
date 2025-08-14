# Jobbit - Moroccan Job Portal (PHP/MySQL Implementation)

## Overview
Jobbit is a full-stack web application designed to connect job seekers with employers in Morocco. Originally built with Node.js/PostgreSQL, the application has been completely transformed to PHP/MySQL architecture while maintaining all functionality. It provides a comprehensive platform for job posting, searching, and application management with role-based access control. The project demonstrates modern web application migration and aims to streamline the job search and hiring process within the Moroccan market.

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
- **Runtime**: PHP 8.3+ with custom router
- **Language**: Pure PHP with object-oriented programming
- **Authentication**: JWT-based authentication with password_hash()
- **API Design**: RESTful API with role-based access control
- **Database Access**: Native PDO with prepared statements
- **Database**: MySQL/MariaDB
- **Schema Management**: Direct SQL with optimized indexing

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
- **Data Flow**: User registration/login, job search, job application, employer dashboard for job and application management, real-time updates via TanStack Query (frontend unchanged).
- **Deployment Strategy**: Compatible with shared hosting, VPS, and cloud platforms, supports Apache/Nginx, PHP built-in server for development.
- **Codebase Organization**: Modular PHP architecture, secure PDO database operations, optimized MySQL queries with proper indexing, and comprehensive error handling.
- **Migration Strategy**: Complete transformation from Node.js/PostgreSQL to PHP/MySQL while preserving all functionality and API contracts.

## External Dependencies

### Frontend
- React, React DOM, React Hook Form
- @radix-ui/* packages
- Tailwind CSS, class-variance-authority, clsx
- @tanstack/react-query
- zod, @hookform/resolvers
- date-fns, lucide-react icons

### Backend
- PHP 8.3+ with built-in libraries
- Firebase JWT for token handling
- Native PDO for database access
- Custom autoloader (PSR-4 compatible)
- MySQL/MariaDB database

### Development Tools
- PHP built-in development server
- MySQL command line tools
- Static HTML/CSS/JS frontend
- Comprehensive documentation