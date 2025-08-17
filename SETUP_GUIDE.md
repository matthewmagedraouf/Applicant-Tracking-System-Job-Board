# LeanOn ATS - Development Setup Guide

## Quick Start

### Option 1: Use Startup Scripts (Recommended)

**Windows:**
```cmd
# Double-click or run from command prompt
start_dev_servers.bat
```

**Linux/Mac:**
```bash
# Make executable and run
chmod +x start_dev_servers.sh
./start_dev_servers.sh
```

### Option 2: Manual Startup

**Backend (Django):**
```cmd
# Navigate to project root
cd "LeanOn ATS"

# Start Django development server
python manage.py runserver 8000
```

**Frontend (Next.js):**
```cmd
# Navigate to frontend directory
cd "LeanOn ATS/frontend"

# Install dependencies (first time only)
npm install

# Start Next.js development server
npm run dev
```

## Access URLs

- **Frontend Application:** http://localhost:3000
- **Backend API:** http://localhost:8000/api/
- **Django Admin:** http://localhost:8000/admin/

## Features Available

### ✅ Completed Features

1. **Job Search & Browsing**
   - Advanced search with filters
   - Job type, experience level, work arrangement filters
   - Salary range and location filters
   - Pagination and sorting

2. **Job Details**
   - Comprehensive job information
   - Company details and information
   - Application requirements
   - Skills and tags display

3. **Job Applications**
   - Application eligibility checking
   - Profile completion validation
   - Application creation and tracking
   - Application status management

4. **Backend API**
   - RESTful job endpoints
   - Application management endpoints
   - Optimized database queries
   - CORS configuration for frontend

### 🚧 In Development

- Job application form UI with file uploads
- Company profile pages
- Enhanced error handling and loading states

## API Endpoints

### Jobs API
- `GET /api/v1/jobs/` - List all jobs
- `GET /api/v1/jobs/{id}/` - Get job details
- `GET /api/v1/jobs/search/` - Search jobs with filters
- `GET /api/v1/jobs/filters/` - Get available filter options
- `GET /api/v1/jobs/statistics/` - Get job statistics

### Applications API
- `POST /api/v1/applications/` - Create job application
- `GET /api/v1/applications/list/` - List user applications
- `GET /api/v1/applications/{id}/` - Get application details
- `GET /api/v1/applications/check-eligibility/{job_id}/` - Check application eligibility
- `PATCH /api/v1/applications/{id}/stage/` - Update application stage

### Companies API
- `GET /api/v1/jobs/companies/` - List companies
- `GET /api/v1/jobs/companies/{id}/` - Get company details
- `GET /api/v1/jobs/companies/{id}/jobs/` - Get company jobs

## Troubleshooting

### CORS Issues
If you see CORS errors:
1. Ensure Django server is running on port 8000
2. Check that frontend is running on port 3000
3. Verify `.env.local` file exists in frontend directory

### Database Issues
If you encounter database errors:
```cmd
# Run migrations
python manage.py migrate

# Create sample data (optional)
python sample_data.py
```

### Port Conflicts
If ports 3000 or 8000 are in use:
- Django: Change port with `python manage.py runserver 8001`
- Next.js: Set PORT environment variable: `PORT=3001 npm run dev`

## Development Notes

- Backend uses Django REST Framework with MySQL database
- Frontend uses Next.js 14 with TypeScript and Tailwind CSS
- CORS is configured to allow requests from localhost:3000
- API responses use consistent pagination structure
- Database queries are optimized with proper select_related/prefetch_related

## Next Steps

1. Complete job application form UI
2. Add company profile pages
3. Implement user authentication UI
4. Add user dashboard for managing applications
5. Enhance error handling and loading states