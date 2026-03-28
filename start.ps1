# ResQ-AI Startup Script
# Run this from the project root directory

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   ResQ-AI - Disaster Response System  " -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Python is available
try {
    $pythonVersion = python --version 2>&1
    Write-Host "[OK] Python: $pythonVersion" -ForegroundColor Green
} catch {
    Write-Host "[!] Python not found. AI service will not work." -ForegroundColor Yellow
}

# Check if Node.js is available
try {
    $nodeVersion = node --version 2>&1
    Write-Host "[OK] Node.js: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Node.js not found. Please install Node.js." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Starting services..." -ForegroundColor Yellow
Write-Host ""

# Start AI Service
Write-Host "[1/3] Starting AI Microservice (Port 8000)..." -ForegroundColor Cyan
Start-Process -FilePath "cmd" -ArgumentList "/c cd ai-service && pip install -r requirements.txt && uvicorn main:app --reload --port 8000" -WindowStyle Normal

Start-Sleep -Seconds 3

# Start Backend
Write-Host "[2/3] Starting Backend Server (Port 5000)..." -ForegroundColor Cyan
Start-Process -FilePath "cmd" -ArgumentList "/c cd backend && npm install && npm run dev" -WindowStyle Normal

Start-Sleep -Seconds 3

# Start Frontend
Write-Host "[3/3] Starting Frontend (Port 3000)..." -ForegroundColor Cyan
Start-Process -FilePath "cmd" -ArgumentList "/c cd frontend && npm install && npm run dev" -WindowStyle Normal

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   All services starting!              " -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Services:" -ForegroundColor White
Write-Host "  - Frontend:    http://localhost:3000" -ForegroundColor Cyan
Write-Host "  - Backend:     http://localhost:5000" -ForegroundColor Cyan
Write-Host "  - AI Service:  http://localhost:8000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
