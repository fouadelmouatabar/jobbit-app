# Complete Jobbit App Prompt for Replit

## Project Request

Create a complete job marketplace platform called "Jobbit" for the Moroccan market with the following specifications:

### Technology Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: PHP 8.3+ with custom router
- **Database**: MySQL with optimized schema
- **Styling**: Tailwind CSS + shadcn/ui components
- **Authentication**: JWT tokens with secure password hashing

### Core Features Required

#### 1. User Management System
- **Dual User Types**: Job seekers and employers
- **Registration/Login**: Email-based authentication with role selection
- **Profile Management**: Role-specific profiles with avatar upload
- **Security**: JWT authentication, password hashing, protected routes

#### 2. Job Management
- **Job Posting**: Employers can create, edit, delete job listings
- **Job Search**: Advanced filtering by location, category, salary, skills
- **Job Categories**: Technology, Marketing, Healthcare, Education, Finance, etc.
- **Job Types**: Full-time, part-time, contract, internship
- **Work Arrangements**: Remote, hybrid, on-site
- **Skills Matching**: JSON-based skills storage and matching

#### 3. Application System
- **Apply to Jobs**: Job seekers submit applications with cover letters
- **CV Upload**: File upload functionality for resumes
- **Application Status**: Pending, accepted, rejected tracking
- **Application Management**: Employers review and manage applications
- **Prevent Duplicates**: One application per job per user

#### 4. Messaging System
- **In-App Chat**: Communication between employers and job seekers
- **Conversation Management**: Organized chat threads
- **File Attachments**: Support for document sharing
- **Read Status**: Message read/unread tracking
- **Real-time Updates**: Live message notifications

#### 5. Bookmark System
- **Save Jobs**: Job seekers can bookmark interesting positions
- **Bookmark Management**: View and manage saved jobs
- **Quick Access**: Easy bookmark toggle on job listings

### Database Schema (MySQL)

#### Users Table
```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('job_seeker', 'employer') NOT NULL,
    phone VARCHAR(20),
    location VARCHAR(100),
    bio TEXT,
    skills JSON,
    experience TEXT,
    company VARCHAR(255),
    company_description TEXT,
    avatar LONGTEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role)
);
```

#### Jobs Table
```sql
CREATE TABLE jobs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT,
    benefits TEXT,
    company VARCHAR(255) NOT NULL,
    location VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    type VARCHAR(50) NOT NULL,
    work_arrangement VARCHAR(20) DEFAULT 'on-site',
    average_salary INT,
    skills JSON,
    employer_id INT NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employer_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_employer (employer_id),
    INDEX idx_active (is_active),
    INDEX idx_location (location),
    INDEX idx_category (category),
    FULLTEXT(title, description)
);
```

#### Applications Table
```sql
CREATE TABLE applications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    job_id INT NOT NULL,
    user_id INT NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    cover_letter TEXT,
    cv_url TEXT,
    status ENUM('pending', 'accepted', 'rejected') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (job_id) REFERENCES jobs(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_application (job_id, user_id),
    INDEX idx_job (job_id),
    INDEX idx_user (user_id),
    INDEX idx_status (status)
);
```

#### Additional Tables
- **bookmarks**: User job bookmarks
- **conversations**: Message threads between users  
- **messages**: Individual messages with attachments

### API Endpoints Required

#### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

#### Jobs
- `GET /api/jobs` - List jobs with filtering (location, category, search)
- `POST /api/jobs` - Create job (employers only)
- `PUT /api/jobs/:id` - Update job (employer only)
- `DELETE /api/jobs/:id` - Delete job (employer only)
- `GET /api/employer/jobs` - Get employer's jobs

#### Applications
- `POST /api/applications` - Submit job application
- `GET /api/applications/user` - Get user's applications
- `GET /api/applications/job/:id` - Get job applications (employer)
- `PUT /api/applications/:id` - Update application status
- `DELETE /api/applications/:id` - Delete application

#### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile

#### Messaging
- `GET /api/conversations` - Get user conversations
- `POST /api/conversations` - Start new conversation
- `GET /api/conversations/:id/messages` - Get conversation messages
- `POST /api/conversations/:id/messages` - Send message

#### Bookmarks
- `GET /api/bookmarks` - Get user bookmarks
- `POST /api/bookmarks` - Add bookmark
- `DELETE /api/bookmarks/:jobId` - Remove bookmark

### Frontend Requirements

#### Pages Needed
1. **Landing Page**: Hero section, featured jobs, company showcase
2. **Register/Login**: Authentication forms with role selection
3. **Job Listings**: Searchable job board with filters
4. **Job Details**: Individual job view with apply functionality
5. **Dashboard**: Role-based dashboard (job seeker vs employer)
6. **Profile**: User profile management
7. **Applications**: Application management (view, track status)
8. **Messages**: In-app messaging interface
9. **Post Job**: Job creation form (employers)
10. **Bookmarks**: Saved jobs page

#### UI Components
- **Job Cards**: Responsive job listing cards
- **Search Filters**: Location, category, salary, type filters
- **Application Forms**: Job application submission
- **Message Interface**: Chat-like messaging UI
- **Profile Forms**: User profile editing
- **Navigation**: Role-based navigation menu
- **Modals**: Confirmation dialogs, image uploads
- **Toast Notifications**: Success/error messages

#### Design Requirements
- **Responsive Design**: Mobile-first approach
- **Moroccan Theme**: Cultural design elements, Arabic/French support
- **Color Scheme**: Professional blue primary color (hsl(213, 79%, 57%))
- **Dark Mode**: Toggle between light/dark themes
- **Accessibility**: WCAG compliant components
- **Loading States**: Skeleton screens and spinners
- **Error Handling**: User-friendly error messages

### Technical Specifications

#### Backend Architecture (PHP)
- **Router System**: Custom PHP router handling all API endpoints
- **Database Layer**: PDO with prepared statements for security
- **Authentication**: JWT tokens with middleware validation
- **File Upload**: CV and image upload handling
- **Error Handling**: Consistent JSON error responses
- **CORS**: Cross-origin request support
- **Validation**: Input sanitization and validation

#### Frontend Architecture (React)
- **State Management**: TanStack Query for server state
- **Form Handling**: React Hook Form with Zod validation
- **Routing**: Wouter for client-side navigation
- **API Layer**: Axios/fetch with authentication headers
- **Type Safety**: TypeScript throughout
- **Component Library**: shadcn/ui with Radix primitives

#### Development Setup
- **PHP Server**: `php -S 0.0.0.0:8080 start_php_server.php`
- **Frontend Server**: Vite dev server with proxy to PHP API
- **Database**: MySQL with sample data for testing
- **File Structure**: Organized folders for maintainability

### Sample Data Required
- **Users**: Sample employers and job seekers
- **Jobs**: Realistic job postings across different categories
- **Applications**: Sample application workflow
- **Messages**: Example conversations
- **Moroccan Context**: Jobs in Rabat, Casablanca, Marrakech

### Deployment Configuration
- **Environment**: Compatible with shared hosting, VPS, cloud platforms
- **Dependencies**: Minimal PHP dependencies (JWT library only)
- **Database**: MySQL with proper indexing and relationships
- **Frontend**: Vite build process for production
- **Documentation**: Complete setup and deployment guide

### Expected Deliverables
1. **Complete Working Application**: Full-stack job marketplace
2. **Database Schema**: MySQL tables with sample data
3. **API Documentation**: All endpoints with examples
4. **Frontend Components**: React components with TypeScript
5. **Authentication System**: Secure login/registration flow
6. **File Upload**: CV and image upload functionality
7. **Messaging System**: Real-time communication features
8. **Responsive Design**: Mobile and desktop optimized
9. **Documentation**: Setup, deployment, and usage guides
10. **Testing**: Sample data and test scenarios

Build this as a complete, production-ready job marketplace platform that can handle real users, job postings, and applications in the Moroccan market.