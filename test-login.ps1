$body = @{
    email = "admin@test.com"
    password = "TestP@ss123"
} | ConvertTo-Json

$headers = @{
    "Content-Type" = "application/json"
}

Write-Host "Probando login..." -ForegroundColor Cyan
Write-Host ""

try {
    $response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method Post -Body $body -Headers $headers
    Write-Host "Login exitoso!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Token obtenido:" -ForegroundColor Yellow
    Write-Host $response.token
    Write-Host ""
    Write-Host "Usuario:" -ForegroundColor Yellow
    $response.user | ConvertTo-Json -Depth 3
    
    $response.token | Out-File -FilePath "token.txt" -NoNewline
    Write-Host ""
    Write-Host "Token guardado en token.txt" -ForegroundColor Green
    
} catch {
    Write-Host "Error en el login:" -ForegroundColor Red
    Write-Host $_.Exception.Message
}
