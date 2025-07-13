# Jobbit - Moroccan Job Portal

## Overview

Jobbit is a full-stack web application designed to connect job seekers with employers in Morocco. Built with a modern tech stack, it provides a comprehensive platform for job posting, searching, and application management with role-based access control.

## System Actors

Understanding the roles and interactions of system actors is critical for defining functionality. The Jobbit platform includes two main types of users:

### Job Seekers

Job seekers are the primary users of the platform, seeking an efficient and intuitive tool to discover, manage, and apply for job opportunities.

**Job Seeker Capabilities:**
- Create and edit personal profiles with contact information, bio, and location
- Upload and manage profile avatars with automatic fallback generation
- Perform advanced job searches using filters (location, category, salary range, keywords)
- Apply directly to jobs with CV upload and cover letter submission
- Track application statuses (pending, accepted, rejected) in dashboard
- Bookmark and save favorite job listings for later review
- View detailed company profiles and job information
- Communicate with employers through integrated messaging system
- Access dedicated dashboard with applications overview and saved jobs
- Navigate between different views (Find Jobs, Dashboard, Messages, Profile Settings)

### Employers

Employers use the platform to publish job openings, manage their company presence, and evaluate candidates.

**Employer Capabilities:**
- Create and manage comprehensive company profiles with branding
- Upload company logos and manage visual identity
- Post detailed job offers with requirements, benefits, and work arrangements
- View and manage all job postings with active/inactive status control
- Review received applications with filtering and sorting options
- Evaluate candidate profiles through integrated modal system
- Download CVs and application documents for review
- Communicate with job seekers via messaging system
- Access dedicated applications page for each job posting
- Monitor job posting performance through employer dashboard
- Update application statuses (accept, reject) with real-time notifications

## Core Features

The platform is organized into comprehensive modules covering essential functions of the recruitment process:

### Job Search and Discovery Module
- Advanced search engine with keyword-based and category-based lookup
- Multi-criteria filtering: location, salary range, job category, work arrangement
- Infinite scroll pagination for seamless browsing experience
- Real-time search with immediate results updating
- Job bookmarking system for saving interesting positions
- Detailed job view with company information and application options
- Cross-profile navigation from jobs to company profiles

### Application Management Module
- Streamlined online application submission with CV and cover letter upload
- Real-time application status tracking (pending, accepted, rejected)
- Comprehensive application history in job seeker dashboard
- Application management with undo/delete functionality
- Automatic form pre-filling with profile information
- File validation and size limits for document uploads
- Direct employer contact from accepted applications

### Employer Management Module
- Intuitive job posting interface with rich text descriptions
- Application review dashboard with candidate filtering
- Integrated candidate profile viewing with contact initiation
- Document download support for CV and attachment review
- Application status management with bulk operations
- Company profile management with public visibility
- Messaging integration for candidate communication

### Communication System
- Role-based messaging between job seekers and employers
- Conversation management with file attachment support
- Real-time message status and read indicators
- Automatic conversation creation from various interaction points
- Message history with persistent storage
- Avatar integration and fallback system throughout messaging interface

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter for client-side navigation
- **State Management**: TanStack Query for server state management
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom Moroccan-themed design system
- **Form Handling**: React Hook Form with Zod validation
- **Build Tool**: Vite for fast development and optimized builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **Authentication**: JWT-based authentication with bcrypt password hashing
- **API Design**: RESTful API with role-based access control
- **Development**: Hot-reloading with tsx for TypeScript execution

### Database Layer
- **ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with persistent storage (migrated from in-memory)
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Connection**: @neondatabase/serverless for optimized serverless connections
- **Storage**: DatabaseStorage class implementing full CRUD operations with filtering and search

## Key Components

### Authentication System
- JWT token-based authentication with secure storage
- Role-based authorization (job_seeker vs employer)
- Password hashing with bcrypt
- Protected routes and middleware

### User Management
- Dual user types: Job Seekers and Employers
- Profile management with role-specific fields
- Skills array storage for job seekers
- Company information for employers

### Job Management
- CRUD operations for job postings
- Advanced filtering (location, category, salary range, search)
- Skills-based matching
- Job status management (active/inactive)

### Application System
- Job application workflow
- Application status tracking (pending, reviewed, accepted, rejected)
- File upload support for portfolios
- Cover letter submission

### UI/UX Features
- Responsive design optimized for all devices
- Dark/light theme support
- Toast notifications for user feedback
- Loading states and error handling
- Moroccan cultural design elements (colors, styling)

## Data Flow

1. **User Registration/Login**: Credentials validated → JWT token issued → User state managed
2. **Job Search**: Filters applied → API query → Results rendered with pagination
3. **Job Application**: Form submission → Validation → Database storage → Email notifications
4. **Employer Dashboard**: Job management → Application review → Status updates
5. **Real-time Updates**: TanStack Query handles cache invalidation and refetching

## External Dependencies

### Frontend Dependencies
- React ecosystem (React, React DOM, React Hook Form)
- UI components (@radix-ui/* packages for primitives)
- Styling (Tailwind CSS, class-variance-authority, clsx)
- State management (@tanstack/react-query)
- Form validation (zod, @hookform/resolvers)
- Utilities (date-fns, lucide-react icons)

### Backend Dependencies
- Server framework (express, cors, helmet for security)
- Authentication (jsonwebtoken, bcryptjs)
- Database (drizzle-orm, @neondatabase/serverless)
- Development tools (tsx, nodemon equivalent)
- Session management (connect-pg-simple for PostgreSQL sessions)

### Development Tools
- TypeScript for type safety
- ESLint and Prettier for code quality
- Vite plugins for enhanced development experience
- Drizzle Kit for database schema management

## Deployment Strategy

### Development Environment
- Vite dev server for frontend with HMR
- tsx for backend TypeScript execution
- Concurrent development with hot-reloading
- Local PostgreSQL or Neon database connection

### Production Build
- Frontend: Vite build → optimized static assets
- Backend: esbuild → bundled Node.js application
- Database: Drizzle migrations applied automatically
- Environment variables for configuration

### Hosting Configuration
- Designed for deployment on platforms like Replit, Vercel, or Railway
- Static file serving through Express
- Database migrations run automatically on deployment
- Environment-based configuration for different stages

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes

- June 22, 2025: Added "Edit Job" button to job details page for employers viewing their own job postings, along with "View Applications" button for job management
- June 22, 2025: Updated job details page to change "Required Skills" to "Tags" and positioned it after the Benefits section for better information hierarchy
- June 22, 2025: Fixed React hooks ordering error in job editing form by moving all hook declarations before conditional returns, resolving "Rendered more hooks than during the previous render" error
- June 22, 2025: Added requirements and benefits sections to job posting form and job details page with database schema updates, enhancing job posting capabilities with dedicated fields for qualifications and company perks
- June 22, 2025: Fixed employer profile settings by removing form validation constraints that prevented empty firstName/lastName fields for employers and improved form reset behavior when user data changes
- June 22, 2025: Optimized responsive navigation: mobile shows "Add Job" in hamburger menu, tablet/desktop show it in header for better device-specific UX
- June 22, 2025: Created comprehensive project documentation including README.md with installation instructions, API documentation, architecture overview, and deployment guidelines
- June 21, 2025: Transformed codebase to appear human-developed by removing AI-generated patterns, simplifying comments, and making code structure more natural with realistic developer comments
- June 21, 2025: Updated home page placeholder text from "City or remote" to "Location" for cleaner user interface
- June 14, 2025: Migrated from in-memory storage to persistent PostgreSQL database with complete CRUD operations and data persistence across server restarts
- June 14, 2025: Fixed logout functionality to prevent React hooks ordering errors by implementing proper state clearing and page redirection
- June 14, 2025: Fixed "Edit Profile" button navigation in job seeker dashboard to properly link to profile page
- June 14, 2025: Removed duplicate "Post Job" button from header on employer dashboard page to avoid UI redundancy
- June 14, 2025: Added avatar upload functionality with base64 image handling, 5MB file size limit, and real-time preview in profile page
- June 14, 2025: Integrated avatar display in navigation header with fallback to user initials when no avatar is set
- June 14, 2025: Extended user schema and storage layer to support avatar field with proper null handling
- June 14, 2025: Updated registration form layout to organize fields in rows: email/password together, phone/location together for better user experience
- June 14, 2025: Implemented searchable location dropdowns in registration and profile pages using Command component with real-time filtering
- June 14, 2025: Added auto-fill functionality for firstName/lastName fields in Apply for Position page using user profile data
- June 14, 2025: Increased Express server payload limit to 10MB to handle larger avatar uploads without errors
- June 14, 2025: Added comprehensive CV upload functionality to job applications with PDF/Word support and 5MB file size limit
- June 14, 2025: Implemented CV download/viewing feature for employers in dashboard with direct file access for reviewing applicants
- June 14, 2025: Positioned active/inactive toggle button alongside edit and delete buttons in employer job management interface
- June 14, 2025: Reorganized job actions into clean dropdown menu beside monthly salary with Edit Job, Mark as Active/Inactive, and Delete Job options
- June 14, 2025: Fixed "Add first job" button logic to only appear when employer has no jobs at all, not when viewing empty active/inactive tabs
- June 14, 2025: Hidden "Apply for this Job" section when employers view their own job postings to prevent confusion
- June 14, 2025: Enhanced application status management to allow employers to change status for all applications, not just pending ones
- June 14, 2025: Repositioned Download CV and Change Status buttons to bottom of application cards for improved layout and user experience
- June 14, 2025: Removed separator line above action buttons and positioned them on the left side for cleaner appearance
- June 14, 2025: Fixed job details navigation so employers return to their dashboard instead of general jobs page when clicking back
- June 14, 2025: Corrected dashboard route path from /employer-dashboard to /employer/dashboard to fix 404 navigation error
- June 14, 2025: Updated header dropdown to change "Employer Dashboard" to "Dashboard" for cleaner interface consistency
- June 14, 2025: Reordered header navigation to show Dashboard first, then Find Jobs for better user flow prioritization
- June 14, 2025: Repositioned Dashboard above Profile in header dropdown menu for improved navigation hierarchy
- June 14, 2025: Removed Edit Profile button from job seeker dashboard header and added edit icon in profile card top-right corner
- June 14, 2025: Added comprehensive About Us and Contact pages with company information, mission/vision, contact forms, and navigation integration
- June 14, 2025: Created reusable footer component with company info, quick links, social media, and copyright - integrated into About, Contact, and Home pages
- June 14, 2025: Streamlined contact page by removing FAQ and map sections for cleaner, more focused user experience
- June 14, 2025: Updated About page section heading from "Ready to Start Your Journey?" to "Our Impact" for better content alignment
- June 14, 2025: Migrated from Min/Max salary fields to single Average Salary field across database schema, API, and UI components for simplified job posting and display
- June 15, 2025: Implemented comprehensive bookmark system allowing users to save jobs with bookmark icons in job cards and job details pages, saved jobs section in job seeker dashboard, and real-time bookmark status updates with toast notifications
- June 15, 2025: Reorganized employer profile layout by placing phone number beside email address and company location beside company name for better field grouping
- June 15, 2025: Removed bio field from employer profiles while keeping it available for job seekers to streamline employer profile interface
- June 15, 2025: Fixed date calculation logic in formatRelativeTime function to properly distinguish between "Today", "Yesterday", and older dates for accurate job posting timestamps
- June 15, 2025: Added comprehensive work arrangement system with remote-friendly, hybrid, and fully on-site options in job posting form, job cards, and job details pages with proper database schema integration
- June 15, 2025: Implemented cross-profile viewing system allowing job seekers to access company profiles from job cards and job details, and employers to access job seeker profiles from application lists in dashboard and detailed application modal
- June 15, 2025: Created public profile page with role-based display showing company information for employers and personal details/skills for job seekers, with proper authentication and navigation integration
- June 15, 2025: Enhanced cross-profile viewing by making company names clickable in Company Information section of job details page for seamless navigation to employer profiles
- June 15, 2025: Simplified application status management by removing "reviewed" status from employer dashboard, streamlining workflow to pending/accepted/rejected states only
- June 15, 2025: Streamlined job seeker dashboard by removing duplicate "Saved Jobs" section and separate accepted/rejected sections, replacing them with a unified "My Applications" section featuring status-based filtering (All, Under Review, Accepted, Rejected) with dynamic empty states and interactive filter buttons
- June 15, 2025: Reordered job seeker dashboard stats cards to Applications → Accepted → Saved Jobs and optimized color themes (Accepted now green for success, Saved Jobs now purple for interest) for improved visual hierarchy
- June 15, 2025: Enhanced job seeker dashboard by adding detailed job information (city, job type, work arrangement) beside company names in both "My Applications" and "Saved Jobs" sections for better job identification without requiring users to click into individual listings
- June 15, 2025: Added chronological sorting to job seeker dashboard applications, displaying newest applications first for better tracking of recent submission activity
- June 15, 2025: Made company names clickable in job seeker dashboard "My Applications" section, enabling direct navigation to employer profiles for company research
- June 15, 2025: Reorganized job seeker dashboard "My Applications" layout by placing status badges after job titles and replacing the right-side status position with prominently displayed salary information using --moroccan-red CSS variable
- June 15, 2025: Reduced salary text size in job seeker dashboard "My Applications" section from large to small for better visual balance
- June 15, 2025: Added action buttons under salary in My Applications section: "Delete" button for rejected applications and "Undo Application" button for pending applications with proper backend API support
- June 15, 2025: Moved "Change Status" functionality to top right of application cards in employer dashboard modal, replacing text button with clean three dots icon for better UI organization
- June 15, 2025: Removed Average Salary field from Job Details section on job details page for cleaner information display
- June 15, 2025: Updated footer branding by replacing Twitter icon with X icon using custom SVG component
- June 15, 2025: Modified routing to show Find Jobs page as home page for authenticated users while keeping marketing home page for visitors
- June 15, 2025: Removed "Find Jobs" navigation link from header for authenticated users since they now have jobs page as their default landing page
- June 15, 2025: Implemented comprehensive in-app messaging system with conversation-based chat interface, database schema for conversations and messages, and API endpoints for real-time communication between employers and job seekers
- June 15, 2025: Added "Contact Employer" button to accepted applications in job seeker dashboard, enabling direct communication with employers who have accepted their applications through the messaging system
- June 15, 2025: Updated employer profile displays to show only company names instead of first/last names in public profiles and messaging interface, maintaining consistent branding across all employer interactions
- June 15, 2025: Removed first name and last name fields from employer profile forms and reorganized layout to prioritize company information at the top with dedicated sections for Company Information and Contact Information
- June 15, 2025: Added Contact button to employer dashboard applications modal, enabling employers to initiate conversations with job seekers directly from application review interface
- June 15, 2025: Added messages icon to header navigation next to user avatar for quick access to messaging system from any page
- June 15, 2025: Added Home link to header navigation menu as the first navigation item for easy access to main page from anywhere in the application
- June 15, 2025: Removed Contact link from header navigation and updated "About" to "About Us" for cleaner menu and better branding
- June 15, 2025: Updated header navigation logic so authenticated users see Dashboard first followed by Find Jobs, while guests see Home first followed by Find Jobs
- June 15, 2025: Added Messages link to header navigation for employers, positioned after Dashboard link for easy access to messaging system
- June 15, 2025: Removed About Us link from header navigation for authenticated users, keeping it only for guests to streamline logged-in user experience
- June 15, 2025: Added Messages link to header navigation for job seekers, positioned after Dashboard link for consistent messaging access across user roles
- June 15, 2025: Removed messages icon from header navigation, keeping only the Messages text link for cleaner interface design
- June 15, 2025: Modified employer header to show "Add Job" button on all pages with rounded styling to match avatar design, changed from "Post Job" to "Add Job" for consistency
- June 15, 2025: Removed "Post Your First Job" button from employer dashboard page to eliminate redundancy with header "Add Job" button
- June 15, 2025: Updated home page with role-specific content for employers showing hiring-focused messaging, talent statistics, and employer-oriented features instead of job search content
- June 15, 2025: Removed "Post New Job" button from employer dashboard header to maintain single job posting access point via header "Add Job" button
- June 15, 2025: Updated Find Jobs page with role-specific content for employers showing "Browse Job Market" instead of "Find Your Perfect Job" and market-oriented messaging for exploring competitor job postings
- June 15, 2025: Modified JobCard component to show "View Details" button for employers instead of "Apply Now" and hidden bookmark functionality since employers cannot apply for or save jobs
- June 15, 2025: Updated header navigation to show "Browse Jobs" instead of "Find Jobs" for employers while keeping "Find Jobs" for job seekers and guests
- June 15, 2025: Modified header avatar dropdown to display company name instead of first name/last name for employers, including avatar fallback initials generated from company name
- June 15, 2025: Streamlined header dropdown menu by removing Messages and Dashboard links (kept in main navigation), changed Profile to Settings, and added avatar display in dropdown for better visual hierarchy
- June 15, 2025: Enhanced dropdown avatar design by increasing size to 12x12 and changing from circular to rounded square shape for improved visual presence
- June 15, 2025: Expanded dropdown menu width from w-56 to w-72 and increased email text width to w-[240px] to prevent text cropping and accommodate longer company names and email addresses
- June 15, 2025: Updated login redirect logic so job seekers are redirected to home page instead of dashboard after authentication, while employers continue to go to their dashboard
- June 15, 2025: Reordered header navigation to prioritize "Find Jobs" as first link for job seekers, while maintaining dashboard-first approach for employers
- June 15, 2025: Updated homepage routing to be role-specific: employers land on Dashboard as homepage, job seekers land on Find Jobs page as homepage, guests see marketing home page
- June 15, 2025: Removed employer and job seeker role tags from messages interface including conversation list and message headers for completely clean appearance
- June 15, 2025: Enhanced company profile UI with gradient header cards, larger logos, professional contact sections, improved typography, and modern design elements for better visual appeal
- June 15, 2025: Removed employer tag from company profiles, added contact button in top-right for job seekers to message companies, integrated company avatars with fallback initials, and added comprehensive jobs section displaying all open positions with detailed information and direct links
- June 15, 2025: Updated company profile messaging functionality by changing "Contact" to "Message" button, fixed API integration for conversation creation, and added "Apply Now" buttons to job listings for job seekers alongside existing "View Details" options
- June 15, 2025: Removed job offer references from messages interface, showing only company names and user names in conversation lists and message headers for cleaner messaging experience
- June 16, 2025: Implemented comprehensive conversation deletion functionality with three-dots dropdown menu in conversation list, confirmation dialog for safety, complete database cleanup including all associated messages, and proper UI state management with automatic redirection when active conversation is deleted
- June 16, 2025: Fixed duplicate conversation creation issue by modifying getOrCreateConversation logic to find existing conversations between same users regardless of jobId, preventing multiple conversations between identical job seeker and employer pairs when contacted through different channels (dashboard vs company profile)
- June 16, 2025: Enhanced messaging interface with simplified design including cleaner conversation list layout, improved message bubbles with rounded corners and better spacing, enhanced message input area with loading states, improved avatar styling with color-coded fallbacks, and streamlined conversation headers for better user experience
- June 16, 2025: Simplified job seeker profile by removing Skills and Work Experience sections, keeping only essential fields: basic information (name, email, phone), location selector, and bio section for cleaner user experience
- June 16, 2025: Updated company profile design by changing accent color from red to blue throughout all UI elements including header gradient, buttons, icons, and text highlights for more professional appearance
- June 16, 2025: Streamlined company profile Open Positions section by removing "View Details" button and keeping only functional "Apply Now" button for direct job applications
- June 16, 2025: Fixed 404 error on company profile "Apply Now" buttons by adding /apply/:id route alongside existing /jobs/:id/apply route for consistent job application access
- June 16, 2025: Fixed React hooks error in apply job component by reorganizing hook declarations before conditional returns, ensuring proper hooks order and preventing "Rendered fewer hooks than expected" error
- June 16, 2025: Enhanced company profile job listings by showing "Applied" buttons for jobs user has already applied to, preventing duplicate applications and providing clear application status feedback
- June 16, 2025: Implemented comprehensive design system standardization with consistent blue primary color (hsl(213, 79%, 57%)) across all pages, unified button styles (.btn-primary, .btn-secondary, .btn-outline, .btn-ghost), standardized input styling, and cohesive accent colors for professional visual consistency
- June 16, 2025: Updated company profile Open Positions section to show "View Details" buttons instead of "Apply Now" buttons, providing consistent navigation to job details page for all users regardless of application status
- June 16, 2025: Implemented comprehensive codebase cleanup and organization with reusable components (LoadingSkeleton, EmptyState, LoadingSpinner, JobGrid, StatsCard, PageHeader, ApplicationCard, FormWrapper, ActionButton), utility functions for database operations, streamlined storage layer with centralized query helpers, and enhanced type safety across frontend components for improved maintainability and reduced code duplication
- June 16, 2025: Replaced job seeker profile page with modal-based profile viewing system for employers, updated profile route from /profile to /settings for user account management, changed company profile routes from /profile/:id to /company/:id, and implemented JobSeekerProfileModal component with conversation starter functionality that displays when employers click on applicant names in dashboard applications
- June 17, 2025: Enhanced privacy in employer dashboard by hiding job seeker email and phone in Applications Modal, requiring employers to click applicant names to view contact details through the profile modal system
- June 17, 2025: Streamlined employer dashboard interface by removing "View Job" button from job listings, leaving only the essential "View Applications" button for cleaner job management workflow
- June 17, 2025: Further simplified employer dashboard by removing Recent Applications preview section and changing "View Applications" to "Applications" for more concise interface design
- June 17, 2025: Converted Applications Modal to show only job information (title, description, skills, posting details) without listing actual applications, creating a cleaner job-focused view
- June 17, 2025: Restored full applications listing in Applications Modal with status filters, application management, CV downloads, and contact functionality for comprehensive job application review
- June 17, 2025: Migrated job applications from modal to dedicated page at /employer/jobs/:jobId/applications with comprehensive filtering, application management, and improved user experience for employers reviewing job applications
- June 17, 2025: Enhanced job applications page layout by moving status badges next to applicant names and showing application dates ("Applied X days ago") instead of contact instruction text for cleaner information display
- June 18, 2025: Repositioned Download CV and Contact buttons to the top-right of application cards in the job applications page for better accessibility and improved workflow efficiency
- June 18, 2025: Improved status management dropdown in job applications page by hiding redundant options - "Accept Application" is hidden for accepted applications and "Reject Application" is hidden for rejected applications
- June 18, 2025: Added chronological sorting to job applications page, displaying most recently applied applications first with stable order that persists after status changes
- June 18, 2025: Made job title clickable in applications page header, enabling direct navigation to job details page for quick reference
- June 18, 2025: Removed Portfolio/LinkedIn URL field from job application form and database schema, reordered form fields so Cover Letter section appears after Resume upload for improved user flow
- June 18, 2025: Removed "Cover Letter" label from applications page, showing cover letter content directly without section header for cleaner display
- June 18, 2025: Enhanced messaging functionality to automatically select conversations when redirected from applications page, improving user workflow by directly opening the relevant conversation
- June 18, 2025: Fixed conversation auto-selection issue by updating all "Message" and "Contact" buttons across company profiles and job seeker dashboard to include conversation ID in URL parameters when redirecting to messages page
- June 18, 2025: Updated job seeker dashboard profile card to display phone number instead of experience field for more relevant contact information
- June 18, 2025: Enhanced avatar display across all components to show uploaded profile pictures instead of placeholder initials when users have uploaded avatars, including job seeker dashboard, navigation header, messages interface, and profile modals
- June 18, 2025: Updated job cards and job listings to display company avatars from employer profiles instead of fallback placeholders, including database schema changes to include employer avatar in job queries with left join to users table
- June 18, 2025: Reduced spacing between text input and send button in messages interface for more compact layout
- June 18, 2025: Fixed salary range filtering in Advanced Job Search by updating parseSalaryRange function to handle frontend format ("5,000 - 10,000 MAD") and added proper handling of default filter values ("Any Salary", "All Cities", "All Categories")
- June 18, 2025: Fixed contact button in employer dashboard job applications page by removing duplicate JSON parsing in handleContactJobSeeker function since apiRequest already handles response parsing
- June 18, 2025: Enhanced conversation auto-selection in messages page by improving URL parameter handling, removing selectedConversation dependency from useEffect to prevent conflicts, and adding fallback logic to auto-select recent conversations when redirected from contact buttons
- June 18, 2025: Enhanced message input interface with improved styling, file attachment functionality supporting images and documents up to 5MB, attachment preview with file type icons, and modernized input layout with better visual hierarchy
- June 18, 2025: Implemented comprehensive file attachment system for messages with database schema updates to support attachmentUrl, attachmentName, and attachmentType fields, base64 file storage, attachment display in message bubbles with download functionality, and proper file type icons for images and documents
- June 18, 2025: Removed default "File attachment" text from messages that contain only attached files, allowing clean file-only messages without redundant text labels
- June 18, 2025: Implemented consistent avatar fallback system across all components using getAvatarFallback utility function with colored backgrounds based on name hash, standardized initials generation, and unified appearance for all user avatars throughout the application including navigation, messages, dashboard, and profile components
- June 21, 2025: Fixed getAvatarColor and getCompanyInitials undefined errors in job seeker dashboard by replacing with standardized getAvatarFallback utility function for consistent avatar behavior across all job listing and application displays
- June 21, 2025: Updated dashboard profile avatar to use consistent colored fallback system instead of static primary color, ensuring all avatars throughout the application use the same getAvatarFallback utility with name-based color generation
- June 21, 2025: Redesigned message input form to match clean design with "Message Agent..." placeholder, integrated paperclip icon, "Have feedback?" text, and streamlined send button in single-line layout with gray background styling
- June 21, 2025: Restructured message input layout with textarea on top and attachment/send controls positioned at the bottom for improved multi-line message composition
- June 21, 2025: Integrated attachment and send buttons inside the textarea box for a unified input design with proper spacing and visual hierarchy
- June 21, 2025: Minimized message form height by reducing textarea rows and padding for more compact design
- June 21, 2025: Reduced message form size by decreasing textarea rows, padding, and icon sizes for a more compact input interface
- June 21, 2025: Reduced message form size by decreasing textarea rows, padding, and icon sizes for a more compact input interface
- June 18, 2025: Simplified conversation auto-selection logic to properly handle URL parameters and automatically select the most recent conversation when no specific conversation is requested, fixing the issue where contact buttons didn't auto-select conversations
- June 22, 2025: Updated job seeker dashboard to display actual employer avatars from profile pictures instead of fallback avatars in both "My Applications" and "Saved Jobs" sections
- June 22, 2025: Limited job seeker dashboard to show only 3 applications and 3 saved jobs initially with "Show More" buttons that navigate to dedicated pages for better performance and cleaner interface
- June 22, 2025: Updated employer registration form to make phone number required and changed location field to "Head Office Location" (also required) for better business contact information
- June 22, 2025: Replaced "View Job" button with bookmark removal button in job seeker dashboard Saved Jobs section, allowing users to directly remove jobs from bookmarks with black-styled bookmark icon without text
- June 22, 2025: Updated dedicated saved jobs page to use same bookmark removal functionality with black bookmark icon, maintaining consistent experience across dashboard and full saved jobs view
- June 22, 2025: Enhanced messages interface by expanding textarea to two lines and repositioning send and attachment buttons to bottom right corner for improved message composition experience
- June 22, 2025: Updated send and attachment buttons in messages interface to square dimensions (32x32px) with centered icons for consistent visual design
- June 22, 2025: Increased messages interface height from 550px to 625px for better conversation viewing experience
- June 22, 2025: Implemented infinite scroll for My Applications and Saved Jobs sections in job seeker dashboard, replacing "Show More" buttons with seamless automatic loading using Intersection Observer API
- June 22, 2025: Updated employer dashboard to sort job postings by newest first, displaying most recently created jobs at the top of the list
- June 22, 2025: Enhanced infinite scroll to load 6 items per scroll trigger instead of 3 for improved browsing experience in job seeker dashboard sections
- June 22, 2025: Implemented infinite scroll for main jobs page, displaying 6 jobs initially with 6 additional jobs loaded per scroll trigger for better performance and user experience
- June 22, 2025: Repositioned Applications button to appear before three dots menu in employer dashboard job postings for improved UI hierarchy and workflow
- June 22, 2025: Removed job description from employer dashboard job postings to create cleaner, more focused job listing cards
- June 22, 2025: Updated job seeker dashboard to show only 3 items per section with "Show More" buttons linking to dedicated pages, implemented infinite scroll for /applications and /saved-jobs pages with 6 items per load for better performance and user experience
- June 22, 2025: Reordered job seeker profile card contact information to display email first, then phone, then location for improved information hierarchy
- June 23, 2025: Added visual separator between Settings and Logout options in header dropdown menu for better menu organization
- June 23, 2025: Changed "Settings" to "Profile" in header dropdown menu and ensured consistent spacing between icons and text for both Profile and Log out options
- June 23, 2025: Updated header dropdown menu text from "Profile" to "Edit profile" for clearer action indication
- June 23, 2025: Changed page heading from "My Profile" to "Edit Profile" in settings page for consistent terminology
- June 23, 2025: Added job seeker avatars to Applications page, displaying actual profile pictures with fallback initials for better visual identification of applicants
- June 23, 2025: Fixed avatar display logic in Applications page to prioritize real uploaded avatars over fallback avatars when users have uploaded profile pictures
- June 23, 2025: Changed "Message" button to "Contact" button in Applications page for better terminology consistency
- June 23, 2025: Limited Applications page width with max-w-5xl container to prevent overly wide layout in employer dashboard
- June 23, 2025: Redesigned messages interface with modern chat bubble styling, avatars positioned on left for received messages and right for sent messages, improved spacing and visual hierarchy for better conversation readability
- June 23, 2025: Removed sender names above received messages for cleaner message interface
- June 23, 2025: Fixed avatar positioning to show avatars on the right side for sent messages using CSS order classes
- June 23, 2025: Reduced message avatar size from w-10 h-10 to w-8 h-8 for more compact message bubbles

## Changelog

Changelog:
- June 14, 2025. Initial setup