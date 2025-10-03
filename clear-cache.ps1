# Stop any running dev servers
Write-Host "Stopping any running dev servers..." -ForegroundColor Cyan
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

# Remove Vite cache
Write-Host "Clearing Vite cache..." -ForegroundColor Cyan
if (Test-Path "node_modules\.vite") {
    Remove-Item -Path "node_modules\.vite" -Recurse -Force
    Write-Host "✓ Vite cache cleared" -ForegroundColor Green
}

# Remove dist folder
Write-Host "Clearing dist folder..." -ForegroundColor Cyan
if (Test-Path "dist") {
    Remove-Item -Path "dist" -Recurse -Force
    Write-Host "✓ Dist folder cleared" -ForegroundColor Green
}

Write-Host ""
Write-Host "Cache cleared successfully!" -ForegroundColor Green
Write-Host "Now run: npm run dev" -ForegroundColor Yellow

