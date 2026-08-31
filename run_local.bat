@echo off
TITLE MEDIPRED-X Local Launcher
echo ========================================================
echo       MEDIPRED-X AI Multi-Disease Platform
echo ========================================================
echo.
echo Starting all 3 local services in separate terminal windows:
echo   1. Python ML Microservice (Port 8000)
echo   2. Spring Boot Backend (Port 8080)
echo   3. React Vite Frontend (Port 5173)
echo.

:: 1. Launch ML Service
start "MEDIPRED-X [1/3] Python ML Microservice" cmd /k "cd /d %~dp0ml-service && pip install -r requirements.txt && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload"

:: 2. Launch Spring Boot Backend
start "MEDIPRED-X [2/3] Spring Boot Backend" cmd /k "cd /d %~dp0backend && mvn spring-boot:run"

:: 3. Launch Frontend
start "MEDIPRED-X [3/3] React Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

echo.
echo All services launched!
echo Open your browser at: http://localhost:5173
echo.
pause
