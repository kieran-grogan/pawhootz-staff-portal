# Clean rebuild script for Windows PowerShell
Write-Host "Cleaning old build files..." -ForegroundColor Yellow

# Remove dist folder if it exists
if (Test-Path "dist") {
    Remove-Item -Recurse -Force "dist"
    Write-Host "✓ Removed dist folder" -ForegroundColor Green
}

# Remove node_modules/.vite cache if it exists
if (Test-Path "node_modules/.vite") {
    Remove-Item -Recurse -Force "node_modules/.vite"
    Write-Host "✓ Removed Vite cache" -ForegroundColor Green
}

Write-Host "`nBuilding fresh production bundle..." -ForegroundColor Yellow
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✓ Build completed successfully!" -ForegroundColor Green
    Write-Host "`nNext steps:" -ForegroundColor Cyan
    Write-Host "1. If testing locally: npm run preview (then hard refresh browser with Ctrl+Shift+R)"
    Write-Host "2. If deployed: git add . && git commit -m 'Fix: rebuild with updated theme' && git push"
} else {
    Write-Host "`n✗ Build failed. Check errors above." -ForegroundColor Red
}

