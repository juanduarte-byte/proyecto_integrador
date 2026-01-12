Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  PRUEBAS COMPLETAS - JAMConnect API" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$baseUrl = "http://localhost:3000/api"
$headers = @{ "Content-Type" = "application/json" }

# Test 1: Registro de usuario regular
Write-Host "[1/8] Probando registro de usuario regular..." -ForegroundColor Yellow
$registerBody = @{
    email = "usuario.test@example.com"
    password = "SecurePass123!"
    fullName = "Usuario Test"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/auth/register" -Method Post -Body $registerBody -Headers $headers
    Write-Host "  OK - Usuario registrado" -ForegroundColor Green
    Write-Host "    ID: $($registerResponse.user.id)" -ForegroundColor Gray
    Write-Host "    Email: $($registerResponse.user.email)" -ForegroundColor Gray
    Write-Host "    isAdmin: $($registerResponse.user.isAdmin)" -ForegroundColor Gray
    $userToken = $registerResponse.token
    $userId = $registerResponse.user.id
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}

Write-Host ""

# Test 2: Login del usuario
Write-Host "[2/8] Probando login..." -ForegroundColor Yellow
$loginBody = @{
    email = "usuario.test@example.com"
    password = "SecurePass123!"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $loginBody -Headers $headers
    Write-Host "  OK - Login exitoso" -ForegroundColor Green
    Write-Host "    Token generado correctamente" -ForegroundColor Gray
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 3: Obtener configuracion del usuario
Write-Host "[3/8] Probando obtencion de configuracion..." -ForegroundColor Yellow
$authHeaders = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $userToken"
}

try {
    $configResponse = Invoke-RestMethod -Uri "$baseUrl/configuraciones" -Method Get -Headers $authHeaders
    Write-Host "  OK - Configuracion obtenida" -ForegroundColor Green
    Write-Host "    Notificaciones email: $($configResponse.data.notificaciones_email)" -ForegroundColor Gray
    Write-Host "    Perfil visible: $($configResponse.data.perfil_visible)" -ForegroundColor Gray
    Write-Host "    Tema: $($configResponse.data.tema)" -ForegroundColor Gray
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 4: Actualizar configuracion
Write-Host "[4/8] Probando actualizacion de configuracion..." -ForegroundColor Yellow
$updateConfigBody = @{
    perfil_visible = "privado"
    tema = "oscuro"
    notificaciones_email = $false
} | ConvertTo-Json

try {
    $updateResponse = Invoke-RestMethod -Uri "$baseUrl/configuraciones" -Method Put -Body $updateConfigBody -Headers $authHeaders
    Write-Host "  OK - Configuracion actualizada" -ForegroundColor Green
    Write-Host "    Perfil visible: $($updateResponse.data.perfil_visible)" -ForegroundColor Gray
    Write-Host "    Tema: $($updateResponse.data.tema)" -ForegroundColor Gray
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 5: Usuario regular intenta acceder a ruta admin
Write-Host "[5/8] Probando restriccion de acceso admin..." -ForegroundColor Yellow
try {
    $adminResponse = Invoke-RestMethod -Uri "$baseUrl/configuraciones/all" -Method Get -Headers $authHeaders
    Write-Host "  ERROR - Usuario regular pudo acceder a ruta admin!" -ForegroundColor Red
} catch {
    if ($_.Exception.Response.StatusCode -eq 403) {
        Write-Host "  OK - Acceso denegado correctamente (403)" -ForegroundColor Green
    } else {
        Write-Host "  ERROR - Codigo inesperado: $($_.Exception.Response.StatusCode)" -ForegroundColor Red
    }
}

Write-Host ""

# Test 6: Login como admin
Write-Host "[6/8] Probando login como admin..." -ForegroundColor Yellow
$adminLoginBody = @{
    email = "admin@jamconnect.com"
    password = "AdminPass123!"
} | ConvertTo-Json

try {
    $adminLoginResponse = Invoke-RestMethod -Uri "$baseUrl/auth/login" -Method Post -Body $adminLoginBody -Headers $headers
    Write-Host "  OK - Admin login exitoso" -ForegroundColor Green
    Write-Host "    isAdmin: $($adminLoginResponse.user.isAdmin)" -ForegroundColor Gray
    $adminToken = $adminLoginResponse.token
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 7: Admin accede a todas las configuraciones
Write-Host "[7/8] Probando acceso admin a todas las configuraciones..." -ForegroundColor Yellow
$adminAuthHeaders = @{
    "Content-Type" = "application/json"
    "Authorization" = "Bearer $adminToken"
}

try {
    $allConfigsResponse = Invoke-RestMethod -Uri "$baseUrl/configuraciones/all" -Method Get -Headers $adminAuthHeaders
    Write-Host "  OK - Admin puede ver todas las configuraciones" -ForegroundColor Green
    Write-Host "    Total configuraciones: $($allConfigsResponse.count)" -ForegroundColor Gray
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test 8: Admin accede a configuracion de usuario especifico
Write-Host "[8/8] Probando acceso admin a configuracion especifica..." -ForegroundColor Yellow
try {
    $userConfigResponse = Invoke-RestMethod -Uri "$baseUrl/configuraciones/$userId" -Method Get -Headers $adminAuthHeaders
    Write-Host "  OK - Admin puede ver configuracion de usuario especifico" -ForegroundColor Green
    Write-Host "    Usuario ID: $($userConfigResponse.data.id_usuario)" -ForegroundColor Gray
} catch {
    Write-Host "  ERROR - $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  PRUEBAS COMPLETADAS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
