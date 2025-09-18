$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$src = Join-Path $root "public\images"
$dstRoot = Join-Path $root "public\_removed_for_review\images"

# Items to skip
$skip = @("user","favicon.ico","logo\logo.svg")

# Ensure destination exists
if (-not (Test-Path $dstRoot)) { New-Item -ItemType Directory -Path $dstRoot | Out-Null }

$moved = @()
$skipped = @()

# Move files in root except favicon.ico
Get-ChildItem -Path $src -File | ForEach-Object {
    if ($skip -contains $_.Name) { $skipped += $_.FullName; return }
    $dst = Join-Path $dstRoot $_.Name
    Move-Item -LiteralPath $_.FullName -Destination $dst -Force
    $moved += $dst
}

# Move folders except those in skip
Get-ChildItem -Path $src -Directory | ForEach-Object {
    if ($skip -contains $_.Name) { $skipped += $_.FullName; return }
    $dstDir = Join-Path $dstRoot $_.Name
    if (-not (Test-Path $dstDir)) { New-Item -ItemType Directory -Path $dstDir | Out-Null }
    Get-ChildItem -Path $_.FullName -File | ForEach-Object {
        $dst = Join-Path $dstDir $_.Name
        Move-Item -LiteralPath $_.FullName -Destination $dst -Force
        $moved += $dst
    }
}

# Output summary
if ($moved.Count -gt 0) {
    Write-Host "Moved files:`n" -ForegroundColor Green
    $moved | ForEach-Object { Write-Host " - $_" }
} else {
    Write-Host "No files were moved." -ForegroundColor Yellow
}
if ($skipped.Count -gt 0) {
    Write-Host "Skipped (per user request):" -ForegroundColor Cyan
    $skipped | ForEach-Object { Write-Host " - $_" }
}

exit 0
