@echo off
echo ====================================================================
echo   NAGAR NETRA - Evidence-Fused Urban Intelligence Grid (SIH26124)
echo   Team: Code_Mantra ^| Theme: Smart Automation
echo ====================================================================
echo.

echo [1/3] Starting FastAPI Backend on http://localhost:8000...
start "Nagar Netra Backend" cmd /k "cd backend && python main.py"

timeout /t 3 >nul

echo [2/3] Starting Edge-AI Telemetry Processor...
start "Nagar Netra Edge Unit" cmd /k "cd edge-ai && python main.py"

timeout /t 2 >nul

echo [3/3] Starting GIS Dashboard on http://localhost:5173...
start "Nagar Netra GIS Dashboard" cmd /k "cd dashboard && cmd /c npm run dev"

echo.
echo All services launched!
echo - GIS Dashboard : http://localhost:5173
echo - Backend API   : http://localhost:8000/docs
echo.
pause

