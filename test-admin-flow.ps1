Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  PRUEBAS DE FUNCIONALIDAD ADMIN" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000/api"
$headers = @{ "Content-Type" = "application/json" }

# Test 1: Login como admin
Write-Host "[1/4] Probando login como admin..." -ForegroundColor Yellow
$adminLoginBody = @{
    email = "admin@jamconnect.com"
    password = "AdminPass123!"
} | ConvertTo-Json

try {
    $adminLoginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $adminLoginBody -Headers $headers
    Write-Host "  OK - Admin login exitoso" -ForegroundColor Green
    Write-Host "    Email: $($adminLoginResponse.user.email)" -ForegroundColor Gray
    Write-Host "    isAdmin: $($adminLoginResponse.user.isAdmin)" -ForegroundColor Gray
    $adminToken = $adminLoginResponse.token
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Test 2: Admin accede a todas las configuraciones
Write-Host "[2/4] Probando acceso admin a todas las configuraciones..." -ForegroundColor Yellow
$adminAuthHeaders = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $adminToken"
}

try {
    $allConfigsResponse = Invoke-RestMethod -Uri "$baseUrl/configuraciones/all" -Method Get -Headers $adminAuthHeaders
    Write-Host "  OK - Admin puede ver todas las configuraciones" -ForegroundColor Green
    Write-Host "    Total configuraciones: $($allConfigsResponse.count)" -ForegroundColor Gray
    
    foreach ($config in $allConfigsResponse.data) {
        Write-Host "      - Usuario: $($config.correo_electronico) | Tema: $($config.tema) | Visible: $($config.perfil_visible)" -ForegroundColor Gray
    }
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 3: Admin accede a configuracion de usuario especifico
Write-Host "[3/4] Probando acceso admin a configuracion especifica (usuario ID 3)..." -ForegroundColor Yellow
try {
    $userConfigResponse = Invoke-RestMethod -Uri "$baseUrl/configuraciones/3" -Method Get -Headers $adminAuthHeaders
    Write-Host "  OK - Admin puede ver configuracion de usuario especifico" -ForegroundColor Green
    Write-Host "    Usuario ID: $($userConfigResponse.data.id_usuario)" -ForegroundColor Gray
    Write-Host "    Perfil visible: $($userConfigResponse.data.perfil_visible)" -ForegroundColor Gray
    Write-Host "    Tema: $($userConfigResponse.data.tema)" -ForegroundColor Gray
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 4: Admin accede a lista de usuarios
Write-Host "[4/4] Probando acceso admin a lista de usuarios..." -ForegroundColor Yellow
try {
    $usersResponse = Invoke-RestMethod -Uri "$baseUrl/usuarios" -Method Get -Headers $adminAuthHeaders
    Write-Host "  OK - Admin puede ver lista de usuarios" -ForegroundColor Green
    Write-Host "    Total usuarios: $($usersResponse.length)" -ForegroundColor Gray
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  PRUEBAS ADMIN COMPLETADAS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
