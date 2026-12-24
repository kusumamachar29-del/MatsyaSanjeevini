$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Building MatsyaSanjeevini React frontend..." -ForegroundColor Cyan
Push-Location (Join-Path $root "app")
npm run build
Pop-Location

$py = Join-Path $root "backend\.venv\Scripts\python.exe"
if (-not (Test-Path $py)) {
    Write-Host "Creating Python virtual environment..." -ForegroundColor Yellow
    python -m venv (Join-Path $root "backend\.venv")
    & $py -m pip install -r (Join-Path $root "backend\requirements.txt")
}

Write-Host "Starting MatsyaSanjeevini at http://127.0.0.1:8000 ..." -ForegroundColor Green
Set-Location (Join-Path $root "backend")
& $py -m uvicorn app:app --host 127.0.0.1 --port 8000
