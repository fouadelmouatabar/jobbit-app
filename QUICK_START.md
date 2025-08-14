# Jobbit - Quick Start Guide

## 🚀 Run Locally in 5 Minutes

### Option 1: Docker (Easiest)
```bash
# 1. Copy docker-compose.local.yml to docker-compose.yml
cp docker-compose.local.yml docker-compose.yml

# 2. Start everything
docker-compose up -d

# 3. Access the application
# Frontend: http://localhost:3000
# Backend API: http://localhost:8080
# Database Admin: http://localhost:8081
```

### Option 2: Manual Setup
```bash
# 1. Install dependencies
npm install

# 2. Setup database
mysql -u root -p -e "CREATE DATABASE jobbit"
mysql -u root -p jobbit < setup_database.sql

# 3. Configure environment
cp .env.local.example .env.local
# Edit .env.local with your MySQL credentials

# 4. Start servers
npm run dev
```

## 📋 What You Get

### ✅ Complete Features
- User authentication (job seekers & employers)
- Job posting and searching
- Application management
- In-app messaging
- Job bookmarking
- File uploads (CV, avatars)

### ✅ Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: PHP 8.3+ with REST API
- **Database**: MySQL with optimized schema
- **Real-time**: WebSocket-like messaging

### ✅ Sample Data
- Pre-loaded with Moroccan job market data
- Sample users: `employer@example.com` / `jobseeker@example.com`
- Password for all: `password`

## 🔧 Development URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8080/api
- **Database**: localhost:3306
- **Admin Panel**: http://localhost:8081 (if using Docker)

## 📱 Test the App

1. **Register/Login**: Create account or use sample data
2. **Post Jobs**: (Employers) Add job listings
3. **Search Jobs**: Filter by location, category, salary
4. **Apply**: Submit applications with CV upload
5. **Message**: Chat between employers and job seekers
6. **Bookmark**: Save interesting jobs

## 🛠️ Customization

### Database
- Schema: `setup_database.sql`
- Config: `api/config/database.php`

### API Endpoints
- Routes: `api/routes/`
- Auth: `api/middleware/auth.php`

### Frontend
- Pages: `client/src/pages/`
- Components: `client/src/components/`
- Styles: `tailwind.config.ts`

Ready to explore the Moroccan job marketplace! 🇲🇦