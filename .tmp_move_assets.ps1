$dest = 'public\_removed_for_review'
New-Item -ItemType Directory -Force -Path $dest | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $dest 'icons') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $dest 'user') | Out-Null
New-Item -ItemType Directory -Force -Path (Join-Path $dest 'task') | Out-Null

$files = @(
  'public/images/icons/file-pdf-dark.svg',
  'public/images/icons/file-image-dark.svg',
  'public/images/icons/file-video-dark.svg',
  'public/images/icons/file-video.svg',
  'public/images/icons/file-pdf.svg',
  'public/images/icons/file-image.svg',
  'public/images/user/user-03.jpg',
  'public/images/user/user-05.jpg',
  'public/images/user/user-06.jpg',
  'public/images/user/user-08.jpg',
  'public/images/user/user-09.jpg',
  'public/images/user/user-10.jpg',
  'public/images/user/user-11.jpg',
  'public/images/user/user-12.jpg',
  'public/images/user/user-13.jpg',
  'public/images/user/user-14.jpg',
  'public/images/user/user-15.jpg',
  'public/images/user/user-16.jpg',
  'public/images/user/user-34.jpg',
  'public/images/user/user-35.jpg',
  'public/images/user/user-36.jpg',
  'public/images/task/task.png',
  'public/images/task/task.jpg',
  'public/images/task/pdf.svg',
  'public/images/task/google-drive.svg'
)

foreach ($f in $files) {
  if (Test-Path $f) {
    $sub = $f -replace '^public/images/', ''
    $parts = $sub.Split('/')
    $folder = $parts[0]
    $destdir = Join-Path $dest $folder
    Move-Item -Path $f -Destination $destdir -Force -ErrorAction SilentlyContinue
    Write-Host "Moved: $f -> $destdir"
  } else {
    Write-Host "Not found: $f"
  }
}

Write-Host 'Move completed'