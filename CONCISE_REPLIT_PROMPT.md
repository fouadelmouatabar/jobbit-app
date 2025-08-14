# Jobbit - Moroccan Job Marketplace Platform

Build a complete job marketplace platform for Morocco with React frontend, PHP backend, and MySQL database.

## Tech Stack
- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: PHP 8.3+ with custom router + JWT authentication  
- **Database**: MySQL with optimized schema and relationships

## Core Features
1. **Authentication**: Job seekers & employers with JWT tokens
2. **Job Management**: Post, search, filter jobs (location, category, salary)
3. **Applications**: Submit applications with CV upload, status tracking
4. **Messaging**: In-app chat between employers and job seekers
5. **Bookmarks**: Save jobs for later
6. **Profiles**: Role-based user profiles with avatars

## Key Pages
- Landing page with hero section
- Job listings with advanced filters
- Job details with apply functionality  
- User dashboard (role-based)
- Application management
- In-app messaging interface
- Profile management

## Database Schema (MySQL)
```sql
-- Users (job_seeker, employer roles)
-- Jobs (with skills JSON, full-text search)
-- Applications (unique per job/user, status tracking)
-- Bookmarks (user job saves)
-- Conversations & Messages (chat system)
```

## API Endpoints
```
Auth: /api/auth/{register,login,me}
Jobs: /api/jobs (CRUD + search/filter)
Applications: /api/applications (submit, manage, status)
Messaging: /api/conversations + /api/conversations/:id/messages
Bookmarks: /api/bookmarks (save/remove jobs)
Users: /api/users (profile management)
```

## Requirements
- Responsive design with Moroccan cultural elements
- File upload for CVs and avatars
- Real-time messaging interface
- Advanced job search and filtering
- Role-based access control
- Dark/light theme support
- Mobile-first responsive design

## Sample Data
Include realistic Moroccan job market data:
- Companies in Rabat, Casablanca, Marrakech
- Jobs across Technology, Marketing, Healthcare, Finance
- Sample users, applications, and conversations

Build as a production-ready platform with complete functionality, security, and documentation.