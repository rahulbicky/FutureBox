# Start FutureBox Backend (Flask) and Frontend (Vite) for Local Development
$Root = Split-Path -Parent $PSScriptRoot

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$Root\backend'; .\.venv\Scripts\python.exe run.py"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$Root\frontend'; npm run dev"

Write-Host "FutureBox starting..."
Write-Host "Frontend URL: http://localhost:5173"
Write-Host "Backend API:  http://127.0.0.1:5000"
