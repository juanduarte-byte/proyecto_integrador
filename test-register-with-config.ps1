$body = @{
    email = "test2@example.com"
    password = "TestPass123!"
    fullName = "Usuario de Prueba"
} | ConvertTo-Json

$headers = @{
    "Content-Type" = "application/json"
}

Write-Host "Probando registro con creacion automatica de configuracion..." -ForegroundColor Cyan
Write-Host ""

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method Post -Body $body -Headers $headers
    Write-Host "Registro exitoso!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Usuario creado:" -ForegroundColor Yellow
    $response.user | ConvertTo-Json -Depth 3
    Write-Host ""
    Write-Host "Token:" -ForegroundColor Yellow
    Write-Host $response.token
} catch {
    Write-Host "Error en el registro:" -ForegroundColor Red
    Write-Host $_.Exception.Message
}
