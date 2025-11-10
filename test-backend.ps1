# Test Backend API
# Run this script in PowerShell on Windows

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "CMS Backend API Testing Script" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:5002"

# Test 1: Health Check
Write-Host "[1] Testing Health Endpoint..." -ForegroundColor Yellow
try {
    $health = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get
    Write-Host "✓ Health Check: " -ForegroundColor Green -NoNewline
    Write-Host $health
} catch {
    Write-Host "✗ Health Check Failed: $_" -ForegroundColor Red
}
Write-Host ""

# Test 2: Swagger UI
Write-Host "[2] Testing Swagger UI..." -ForegroundColor Yellow
try {
    $swagger = Invoke-WebRequest -Uri "$baseUrl/swagger" -Method Get -UseBasicParsing
    if ($swagger.StatusCode -eq 200) {
        Write-Host "✓ Swagger UI is accessible at $baseUrl/swagger" -ForegroundColor Green
    }
} catch {
    Write-Host "✗ Swagger UI Failed: $_" -ForegroundColor Red
}
Write-Host ""

# Test 3: GET /api/venues
Write-Host "[3] Testing GET /api/venues..." -ForegroundColor Yellow
try {
    $venues = Invoke-RestMethod -Uri "$baseUrl/api/venues" -Method Get
    Write-Host "✓ Venues endpoint working" -ForegroundColor Green
    Write-Host "   Response: $($venues | ConvertTo-Json -Depth 2)"
} catch {
    Write-Host "✗ Venues endpoint failed: $_" -ForegroundColor Red
}
Write-Host ""

# Test 4: GET /api/courts
Write-Host "[4] Testing GET /api/courts..." -ForegroundColor Yellow
try {
    $courts = Invoke-RestMethod -Uri "$baseUrl/api/courts" -Method Get
    Write-Host "✓ Courts endpoint working" -ForegroundColor Green
    Write-Host "   Response: $($courts | ConvertTo-Json -Depth 2)"
} catch {
    Write-Host "✗ Courts endpoint failed: $_" -ForegroundColor Red
}
Write-Host ""

# Test 5: GET /api/bookings
Write-Host "[5] Testing GET /api/bookings..." -ForegroundColor Yellow
try {
    $bookings = Invoke-RestMethod -Uri "$baseUrl/api/bookings" -Method Get
    Write-Host "✓ Bookings endpoint working" -ForegroundColor Green
    Write-Host "   Response: $($bookings | ConvertTo-Json -Depth 2)"
} catch {
    Write-Host "✗ Bookings endpoint failed: $_" -ForegroundColor Red
}
Write-Host ""

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Testing Complete!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "To view Swagger UI, open:" -ForegroundColor Yellow
Write-Host "$baseUrl/swagger" -ForegroundColor Green
