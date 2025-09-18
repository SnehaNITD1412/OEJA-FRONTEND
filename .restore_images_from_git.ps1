$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $root

$files = @(
    'public/images/logo/logo.svg',
    'public/images/logo/logo-dark.svg',
    'public/images/doctor/bg-image.webp',
    'public/images/user/owner.jpg',
    'public/images/user/user-01.jpg'
)

$restored = @()
$missingInRepo = @()
$notTracked = @()

foreach ($f in $files) {
    if (Test-Path $f) {
        Write-Host "Exists: $f" -ForegroundColor Yellow
        continue
    }
    $tracked = git ls-files -- "$f" | Out-String
    if ($tracked.Trim() -eq '') {
        $notTracked += $f
        continue
    }
    try {
        git restore --source=HEAD -- "$f"
        if (Test-Path $f) { $restored += $f }
        else { $missingInRepo += $f }
    } catch {
        $missingInRepo += $f
    }
}

if ($restored.Count -gt 0) {
    Write-Host "Restored:" -ForegroundColor Green
    $restored | ForEach-Object { Write-Host " - $_" }
}
if ($notTracked.Count -gt 0) {
    Write-Host "Not tracked in git (cannot restore):" -ForegroundColor Cyan
    $notTracked | ForEach-Object { Write-Host " - $_" }
}
if ($missingInRepo.Count -gt 0) {
    Write-Host "Referenced but missing in repo (no HEAD copy):" -ForegroundColor Red
    $missingInRepo | ForEach-Object { Write-Host " - $_" }
}

exit 0
