# Restart Backend API Script
# Safely kills process on port 5002 and restarts

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Restarting CMS Backend API" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Find and kill process on port 5002
Write-Host "[1] Checking for process on port 5002..." -ForegroundColor Yellow
$processId = (Get-NetTCPConnection -LocalPort 5002 -ErrorAction SilentlyContinue).OwningProcess
if ($processId) {
    Write-Host "   Found process ID: $processId" -ForegroundColor Gray
    Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
    Write-Host "   ✓ Killed process on port 5002" -ForegroundColor Green
    Start-Sleep -Seconds 2
} else {
    Write-Host "   No process running on port 5002" -ForegroundColor Gray
}
Write-Host ""

# Start backend API
Write-Host "[2] Starting backend API..." -ForegroundColor Yellow
Set-Location "C:\Users\Admin\source\repos\CMS\backend\CMS.API"
Start-Process -FilePath "dotnet.exe" -ArgumentList "run --configuration Release" -NoNewWindow
Write-Host "   ✓ Backend API starting..." -ForegroundColor Green
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Waiting 8 seconds for server to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 8

# Test health endpoint
Write-Host "[3] Testing health endpoint..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "http://localhost:5002/health" -Method Get
    Write-Host "   ✓ Health Check: " -ForegroundColor Green -NoNewline
    Write-Host ($health | ConvertTo-Json)
} catch {
    Write-Host "   ✗ Health check failed (server may still be starting)" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Backend API Status" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "API URL:     http://localhost:5002" -ForegroundColor Green
Write-Host "Swagger UI:  http://localhost:5002/swagger" -ForegroundColor Green
Write-Host "Health:      http://localhost:5002/health" -ForegroundColor Green
Write-Host ""
Write-Host "Press Ctrl+C to view logs or close this window" -ForegroundColor Gray
