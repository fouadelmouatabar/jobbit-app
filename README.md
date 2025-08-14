# 🇲🇦 Jobbit - Moroccan Job Portal (PHP/MySQL)

A comprehensive job marketplace platform built with PHP and MySQL, designed specifically for the Moroccan job market.

## 📋 Project Overview

Jobbit is a full-stack web application that connects job seekers with employers in Morocco. This implementation uses PHP 8.3+ with MySQL for optimal performance and wide hosting compatibility.

## 🛠 Technology Stack

- **Backend**: PHP 8.3+ with custom routing
- **Database**: MySQL/MariaDB with optimized schema
- **Authentication**: JWT-based with secure password hashing
- **Frontend**: Static HTML with Tailwind CSS
- **API**: RESTful architecture with comprehensive endpoints

## 🚀 Features

### For Job Seekers
- User registration and profile management
- Advanced job search and filtering
- Job application system with status tracking
- Bookmark favorite jobs
- In-app messaging with employers
- CV/cover letter management

### For Employers
- Company profile creation
- Job posting and management
- Application review and response
- Candidate communication
- Dashboard for job analytics

### System Features
- Secure JWT authentication
- Role-based access control
- File upload support
- Real-time messaging
- Responsive design
- MySQL full-text search

## 📁 Project Structure

```
├── api/                    # PHP Backend API
│   ├── index.php          # Main router
│   ├── config/            # Database configuration
│   ├── middleware/        # Authentication middleware
│   ├── routes/            # API endpoints
│   └── vendor/            # Dependencies
├── client/                # Frontend files
├── setup_database.sql     # Database schema
├── start_php_server.php   # Development server
└── run_php_demo.sh        # Setup script
```

## 🏗 Installation & Setup

### Prerequisites
- PHP 8.3 or higher
- MySQL 5.7+ or MariaDB
- Web server (Apache/Nginx) or PHP built-in server

### Database Setup
1. Create MySQL database:
```sql
CREATE DATABASE jobbit CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

2. Import schema and sample data:
```bash
mysql -u root -p jobbit < setup_database.sql
```

### Configuration
1. Configure database credentials in `api/config/database.php`:
```php
private $host = 'localhost';
private $database = 'jobbit';
private $username = 'your_username';
private $password = 'your_password';
```

### Running the Application

#### Development Server
```bash
php -S 0.0.0.0:8080 start_php_server.php
```

#### Production Deployment
- Upload files to web server document root
- Configure virtual host to point to project directory
- Ensure proper file permissions

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user

### Jobs
- `GET /api/jobs` - List jobs with filtering
- `POST /api/jobs` - Create job (employers only)
- `PUT /api/jobs/{id}` - Update job
- `DELETE /api/jobs/{id}` - Delete job

### Applications
- `POST /api/applications` - Submit application
- `GET /api/applications/user` - User's applications
- `GET /api/applications/job/{id}` - Job applications
- `PUT /api/applications/{id}` - Update application status

### Additional Endpoints
- User profiles, messaging, bookmarks, file uploads

## 🔐 Security Features

- JWT token authentication with expiration
- PHP's native password hashing
- SQL injection prevention via prepared statements
- Input validation and sanitization
- CORS handling for API access
- Role-based authorization

## 📊 Database Schema

The MySQL database includes optimized tables for:
- Users (job seekers and employers)
- Jobs with full-text search capability
- Applications with status tracking
- Messaging system (conversations and messages)
- Bookmarks for saved jobs

Key optimizations:
- Proper indexing for common queries
- Foreign key constraints for data integrity
- JSON columns for flexible data storage
- UTF8MB4 encoding for emoji support

## 🎯 Sample Data

The database comes pre-populated with:
- Sample employers and job seekers
- Job postings across various categories
- Application workflow examples
- Realistic Moroccan market data

## 📚 Documentation

- `PROJECT_IMPLEMENTATION.md` - Technical implementation details
- `TRANSFORMATION_SUMMARY.md` - Migration documentation
- `PHP_DEMO_STATUS.md` - Project completion status
- `API.md` - Detailed API documentation

## 🧪 Testing

### API Testing Examples
```bash
# User login
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"employer@example.com","password":"password"}'

# List jobs
curl -X GET "http://localhost:8080/api/jobs?category=Technology"

# Submit application
curl -X POST http://localhost:8080/api/applications \
  -H "Authorization: Bearer [token]" \
  -H "Content-Type: application/json" \
  -d '{"job_id":1,"cover_letter":"I am interested in this position"}'
```

## 🚀 Deployment Options

### Shared Hosting
- Compatible with most PHP hosting providers
- No special requirements beyond PHP/MySQL
- Upload files via FTP/cPanel

### VPS/Cloud
- Ubuntu/CentOS with LAMP stack
- Docker containers supported
- Automatic scaling configurations

### Local Development
- XAMPP/WAMP/MAMP stacks
- PHP built-in server for testing
- Easy configuration changes

## 🏆 Academic Project Features

This implementation demonstrates:
- Modern web development practices
- Secure authentication and authorization
- Database design and optimization
- API development and documentation
- Technology migration strategies
- Comprehensive project documentation

## 📈 Performance Considerations

- Optimized MySQL queries with proper indexing
- Lightweight PHP implementation
- Efficient JSON serialization
- Connection pooling support
- Caching headers for static assets

## 🤝 Contributing

This project serves as a demonstration of PHP/MySQL web development. For academic use, refer to the comprehensive documentation provided.

## 📄 License

MIT License - See project documentation for details.

---

**Jobbit** - Connecting talent with opportunity across Morocco 🇲🇦