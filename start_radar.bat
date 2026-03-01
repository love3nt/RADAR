@echo off
echo [RADAR] Starting System...

start "RADAR Backend" cmd /k "if exist .venv\Scripts\activate.bat (call .venv\Scripts\activate.bat) && pip install -r requirements.txt && python -m uvicorn app.main:app --reload"
timeout /t 5 >nul

cd frontend
echo [RADAR] Starting Frontend...
start "RADAR Frontend" cmd /k "npm install && npm run dev"

echo [RADAR] Systems Launching. Access dashboard at http://localhost:5173
pause
