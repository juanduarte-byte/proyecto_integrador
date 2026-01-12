# Script simple para probar endpoints

$token = (Get-Content -Path "token.txt" -Raw).Trim()
$headers = @{
    "Authorization" = "Bearer $token"
}

Write-Host "Probando perfil..." -ForegroundColor Cyan
try {
    $perfil = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/profile" -Method Get -Headers $headers
    Write-Host "Perfil OK:" -ForegroundColor Green
    $perfil | ConvertTo-Json
} catch {
    Write-Host "Error en perfil: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`nProbando configuracion..." -ForegroundColor Cyan
try {
    $config = Invoke-RestMethod -Uri "http://localhost:3000/api/configuraciones/system/config" -Method Get -Headers $headers
    Write-Host "Configuracion OK:" -ForegroundColor Green
    $config | ConvertTo-Json -Depth 3
} catch {
    Write-Host "Error en configuracion: $($_.Exception.Message)" -ForegroundColor Red
}
