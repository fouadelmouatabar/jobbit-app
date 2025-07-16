# Jobbit - Moroccan Job Portal

A modern, full-stack job board platform specifically designed for the Moroccan job market. Jobbit connects job seekers with employers through an intuitive interface, featuring role-based dashboards, real-time messaging, and comprehensive job management tools.

## 🚀 Features

### For Job Seekers
- **Job Search & Filtering**: Advanced search with location, category, and salary filters
- **Application Management**: Track application status and history
- **Bookmark System**: Save interesting job postings for later
- **Profile Management**: Upload CV, manage personal information
- **Direct Messaging**: Communicate with employers
- **Company Profiles**: Research potential employers

### For Employers
- **Job Posting**: Create and manage job listings
- **Application Review**: Review candidates with CV downloads
- **Applicant Communication**: Direct messaging with job seekers
- **Dashboard Analytics**: Track job performance and applications
- **Company Profile**: Showcase company information and culture

### General Features
- **Role-based Authentication**: Separate interfaces for job seekers and employers
- **Real-time Messaging**: File attachments and instant communication
- **Responsive Design**: Mobile-friendly interface
- **Moroccan Localization**: Tailored for Moroccan cities and culture
- **Dark/Light Theme**: User preference-based theming

## 🛠 Tech Stack

### Frontend
- **React 18** with TypeScript
- **Wouter** for client-side routing
- **TanStack Query** for server state management
- **shadcn/ui** component library
- **Tailwind CSS** for styling
- **React Hook Form** with Zod validation
- **Vite** for build tooling

### Backend
- **Node.js** with Express.js
- **TypeScript** with ES modules
- **JWT Authentication** with bcrypt
- **MongoDB** database
- **Mongoose ODM** for type-safe database operations
- **RESTful API** design

### Development Tools
- **tsx** for TypeScript execution
- **Drizzle Kit** for database migrations
- **ESLint** and **Prettier** for code quality

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- MongoDB database
- npm or yarn package manager

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd jobbit
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   Create a `.env` file in the root directory:
   
   **For Local MongoDB:**
   ```env
   MONGODB_URI=mongodb://localhost:27017/jobbit
   JWT_SECRET=your-super-secret-jwt-key-here
   NODE_ENV=development
   ```
   
   **For MongoDB Atlas:**
   ```env
   MONGODB_URI=mongodb+srv://your-username:your-password@cluster0.xxxxx.mongodb.net/jobbit?retryWrites=true&w=majority
   JWT_SECRET=your-super-secret-jwt-key-here
   NODE_ENV=development
   ```

4. **Set up MongoDB**
   You can use either local MongoDB or MongoDB Atlas:

   **Option A: Local MongoDB**
   ```bash
   # On macOS with Homebrew
   brew services start mongodb-community
   
   # On Windows
   net start MongoDB
   
   # On Linux
   sudo systemctl start mongod
   ```

   **Option B: MongoDB Atlas (Recommended)**
   1. Go to [MongoDB Atlas](https://cloud.mongodb.com/)
   2. Create a free account and cluster
   3. Get your connection string
   4. Update your `.env` file with the Atlas connection string

5. **Start the development server**
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:5000`

## 🏗 Project Structure

```
jobbit/
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route components
│   │   ├── lib/            # Utilities and constants
│   │   └── hooks/          # Custom React hooks
├── server/                 # Backend Express server
│   ├── db.ts              # Database connection
│   ├── routes.ts          # API routes
│   ├── storage.ts         # Data access layer
│   └── index.ts           # Server entry point
├── shared/                 # Shared types and schemas
│   └── schema.ts          # Database schema and types
└── package.json           # Dependencies and scripts
```

## 🗄 Database Schema

### Users Table
- **id**: Primary key
- **email**: User email (unique)
- **password**: Hashed password
- **role**: 'job_seeker' or 'employer'
- **firstName**, **lastName**: Personal information
- **phone**, **location**: Contact details
- **avatar**: Profile picture (base64)
- **company**: Employer-specific field
- **bio**: User description

### Jobs Table
- **id**: Primary key
- **title**: Job title
- **description**: Job description
- **location**: Job location
- **type**: Employment type (full-time, part-time, etc.)
- **category**: Job category
- **workArrangement**: Remote/hybrid/on-site
- **averageSalary**: Salary information
- **skills**: Required skills array
- **employerId**: Foreign key to users table
- **isActive**: Job status

### Applications Table
- **id**: Primary key
- **jobId**: Foreign key to jobs
- **userId**: Foreign key to users (job seeker)
- **status**: Application status
- **firstName**, **lastName**: Applicant information
- **email**, **phone**: Contact details
- **coverLetter**: Application cover letter
- **cvUrl**: CV file (base64)

### Additional Tables
- **bookmarks**: Saved jobs
- **conversations**: Chat conversations
- **messages**: Individual chat messages

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - List jobs with filters
- `POST /api/jobs` - Create job (employers only)
- `PUT /api/jobs/:id` - Update job
- `DELETE /api/jobs/:id` - Delete job
- `GET /api/jobs/:id` - Get job details

### Applications
- `POST /api/applications` - Submit application
- `GET /api/applications/user` - Get user's applications
- `GET /api/applications/job/:jobId` - Get job applications (employers)
- `PUT /api/applications/:id` - Update application status

### Messaging
- `GET /api/conversations` - Get user conversations
- `POST /api/conversations` - Create conversation
- `GET /api/conversations/:id/messages` - Get messages
- `POST /api/conversations/:id/messages` - Send message

### Bookmarks
- `GET /api/bookmarks` - Get user bookmarks
- `POST /api/bookmarks` - Add bookmark
- `DELETE /api/bookmarks` - Remove bookmark

## 🎨 UI Components

The project uses shadcn/ui components for consistent design:

### Custom Components
- **JobCard**: Job listing display
- **JobGrid**: Job listings container
- **JobFilters**: Search and filter interface
- **ApplicationCard**: Application display
- **Navigation**: Header navigation
- **AuthProvider**: Authentication context
- **LoadingSkeleton**: Loading states
- **EmptyState**: Empty state displays

### Form Components
- **FormWrapper**: Consistent form styling
- **ActionButton**: Action buttons with loading states
- **JobSeekerProfileModal**: Profile viewing modal

## 🔒 Authentication & Authorization

### JWT Authentication
- Secure token-based authentication
- Role-based access control
- Protected routes and API endpoints

### User Roles
- **Job Seekers**: Apply for jobs, message employers, manage applications
- **Employers**: Post jobs, review applications, message candidates

## 🎯 Development Guidelines

### Code Style
- TypeScript for type safety
- ESLint configuration for consistent code style
- Prettier for code formatting
- Tailwind CSS for styling

### Database Operations
- Use Drizzle ORM for all database operations
- Run migrations with `npm run db:push`
- Never write raw SQL migrations

### API Development
- RESTful API design
- Consistent error handling
- Input validation with Zod schemas
- Proper HTTP status codes

## 📱 Responsive Design

The application is fully responsive and optimized for:
- **Desktop**: Full-featured interface
- **Tablet**: Adapted layouts
- **Mobile**: Touch-friendly navigation with hamburger menu

## 🌍 Moroccan Localization

### Localized Features
- Moroccan cities in location dropdowns
- MAD currency formatting
- Arabic cultural considerations
- Local job market focus

### Supported Cities
Casablanca, Rabat, Fez, Marrakech, Agadir, Tangier, Meknes, Oujda, and more.

## 🚀 Deployment

### Production Build
```bash
npm run build
```

### Database Migration
```bash
npm run db:push
```

### Environment Variables
Set the following in production:
- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secure JWT signing key
- `NODE_ENV=production`

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Check the documentation
- Review the codebase comments
- Create an issue for bugs or feature requests

---

**Built with ❤️ for the Moroccan job market**