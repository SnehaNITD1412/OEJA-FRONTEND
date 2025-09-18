$root = Split-Path -Parent $MyInvocation.MyCommand.Definition
$src = Join-Path $root "public\images"
$dstRoot = Join-Path $root "public\_removed_for_review\images"
$foldersToMove = @("error","doctor","chat")

# Ensure destination folders exist
foreach ($f in $foldersToMove) {
    $d = Join-Path $dstRoot $f
    if (-not (Test-Path $d)) { New-Item -ItemType Directory -Path $d | Out-Null }
}

$moved = @()
$missing = @()

foreach ($f in $foldersToMove) {
    $sdir = Join-Path $src $f
    if (-not (Test-Path $sdir)) { continue }
    Get-ChildItem -Path $sdir -File | ForEach-Object {
        $srcFile = $_.FullName
        $dstFile = Join-Path (Join-Path $dstRoot $f) $_.Name
        try {
            Move-Item -LiteralPath $srcFile -Destination $dstFile -Force
            $moved += $dstFile
        } catch {
            $missing += $srcFile
        }
    }
}

# Output summary
if ($moved.Count -gt 0) {
    Write-Host "Moved files:`n" -ForegroundColor Green
    $moved | ForEach-Object { Write-Host " - $_" }
} else {
    Write-Host "No files were moved." -ForegroundColor Yellow
}
if ($missing.Count -gt 0) {
    Write-Host "Failed to move (errors):" -ForegroundColor Red
    $missing | ForEach-Object { Write-Host " - $_" }
}

# Exit with success even if no files moved (we'll still run the build)
exit 0
