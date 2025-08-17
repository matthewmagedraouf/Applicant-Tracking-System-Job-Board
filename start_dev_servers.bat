@echo off
echo Starting LeanOn ATS Development Servers
echo =====================================

echo Starting Django Backend Server...
cd /d "%~dp0"
start "Django Backend" cmd /k "python manage.py runserver 8000"

echo Waiting 3 seconds for backend to start...
timeout /t 3 /nobreak > nul

echo Starting Next.js Frontend Server...
cd /d "%~dp0\frontend"
start "Next.js Frontend" cmd /k "npm run dev"

echo Both servers are starting...
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8000/admin (if available)
echo.
echo Press any key to continue...
pause > nul