# FutureBox Local Setup Script (Windows PowerShell)
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $PSScriptRoot
Set-Location $Root

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    $Secret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 40 | ForEach-Object {[char]$_})
    $JwtSecret = -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 40 | ForEach-Object {[char]$_})
    (Get-Content ".env") -replace '^SECRET_KEY=.*$', "SECRET_KEY=$Secret" -replace '^JWT_SECRET_KEY=.*$', "JWT_SECRET_KEY=$JwtSecret" | Set-Content ".env"
    Write-Host "Created .env with generated local secrets."
}

if (-not (Test-Path "backend\.venv")) {
    python -m venv backend\.venv
}

& "backend\.venv\Scripts\pip.exe" install -r "backend\requirements.txt"

Set-Location "$Root\frontend"
npm install
Set-Location $Root

& "backend\.venv\Scripts\python.exe" "scripts\seed_demo.py"
Write-Host "Setup complete! Run .\scripts\start_local.ps1 to start FutureBox."
