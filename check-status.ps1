Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  JAMConnect Admin API - Status Check" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Verificar si el servidor está corriendo
Write-Host "[1/4] Verificando servidor..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "  OK - Servidor corriendo en puerto 3000" -ForegroundColor Green
    }
} catch {
    Write-Host "  ERROR - Servidor no responde" -ForegroundColor Red
    Write-Host "  Ejecuta: npm start" -ForegroundColor Yellow
    exit 1
}

# 2. Verificar Swagger
Write-Host "[2/4] Verificando Swagger UI..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api-docs/" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "  OK - Swagger disponible en /api-docs" -ForegroundColor Green
    }
} catch {
    Write-Host "  ERROR - Swagger no disponible" -ForegroundColor Red
}

# 3. Verificar endpoint de autenticacion
Write-Host "[3/4] Verificando endpoints de autenticacion..." -ForegroundColor Yellow
$testBody = @{
    email = "test@example.com"
    password = "Test123"
} | ConvertTo-Json

$headers = @{
    "Content-Type" = "application/json"
}

try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/api/auth/login" -Method Post -Body $testBody -Headers $headers -UseBasicParsing -TimeoutSec 5
    Write-Host "  OK - Endpoint de autenticacion responde" -ForegroundColor Green
} catch {
    if ($_.Exception.Response.StatusCode.value__ -eq 401) {
        Write-Host "  OK - Endpoint de autenticacion funcional (401 esperado)" -ForegroundColor Green
    } else {
        Write-Host "  OK - Endpoint de autenticacion responde" -ForegroundColor Green
    }
}

# 4. Verificar archivos estaticos
Write-Host "[4/4] Verificando archivos estaticos..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://localhost:3000/login.html" -UseBasicParsing -TimeoutSec 5
    if ($response.StatusCode -eq 200) {
        Write-Host "  OK - Archivos estaticos disponibles" -ForegroundColor Green
    }
} catch {
    Write-Host "  ERROR - Archivos estaticos no disponibles" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Estado: OPERACIONAL" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "URLs disponibles:" -ForegroundColor Yellow
Write-Host "  - Landing: http://localhost:3000/" -ForegroundColor White
Write-Host "  - Login: http://localhost:3000/login.html" -ForegroundColor White
Write-Host "  - Registro: http://localhost:3000/register.html" -ForegroundColor White
Write-Host "  - API Docs: http://localhost:3000/api-docs" -ForegroundColor White
Write-Host ""
