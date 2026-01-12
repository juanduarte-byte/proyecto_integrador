# Script para probar los endpoints de Perfil y Configuración

# Leer el token del archivo
$token = Get-Content -Path "token.txt" -Raw
$token = $token.Trim()

Write-Host "=== Probando Endpoint de Perfil ===" -ForegroundColor Cyan

# Obtener perfil
Write-Host "`n1. Obteniendo perfil del usuario..." -ForegroundColor Yellow
$headers = @{
    "Authorization" = "Bearer $token"
    "Content-Type" = "application/json"
}

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/profile" -Method Get -Headers $headers
    Write-Host "✓ Perfil obtenido exitosamente:" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "✗ Error al obtener perfil:" -ForegroundColor Red
    Write-Host $_.Exception.Message
}

# Obtener configuración del sistema
Write-Host "`n=== Probando Endpoint de Configuración del Sistema ===" -ForegroundColor Cyan
Write-Host "`n2. Obteniendo configuración del sistema..." -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/configuraciones/system/config" -Method Get -Headers $headers
    Write-Host "✓ Configuración obtenida exitosamente:" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 3
} catch {
    Write-Host "✗ Error al obtener configuración:" -ForegroundColor Red
    Write-Host $_.Exception.Message
}

Write-Host "`n=== Pruebas completadas ===" -ForegroundColor Cyan
