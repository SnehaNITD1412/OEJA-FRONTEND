$root='C:\Users\Acer\Downloads\DOCTOR\dashboard_doctor\dashboard_doctor\public\images'
$dstRoot='C:\Users\Acer\Downloads\DOCTOR\dashboard_doctor\dashboard_doctor\public\_removed_for_review\images'
New-Item -Path $dstRoot -ItemType Directory -Force | Out-Null
foreach($sub in @('icons','user','task')){New-Item -Path (Join-Path $dstRoot $sub) -ItemType Directory -Force | Out-Null}
$relFiles=@(
 'icons\file-pdf-dark.svg',
 'icons\file-image-dark.svg',
 'icons\file-video-dark.svg',
 'icons\file-video.svg',
 'icons\file-pdf.svg',
 'icons\file-image.svg',
 'user\user-03.jpg',
 'user\user-05.jpg',
 'user\user-06.jpg',
 'user\user-08.jpg',
 'user\user-09.jpg',
 'user\user-10.jpg',
 'user\user-11.jpg',
 'user\user-12.jpg',
 'user\user-13.jpg',
 'user\user-14.jpg',
 'user\user-15.jpg',
 'user\user-16.jpg',
 'user\user-34.jpg',
 'user\user-35.jpg',
 'user\user-36.jpg',
 'task\task.png',
 'task\task.jpg',
 'task\pdf.svg',
 'task\google-drive.svg'
)
foreach($rel in $relFiles){
    $src = Join-Path $root $rel
    $dst = Join-Path $dstRoot $rel
    if(Test-Path $src){
        Move-Item -Path $src -Destination (Split-Path $dst) -Force
        Write-Host "Moved: $src -> $(Split-Path $dst)"
    } else {
        Write-Host "Missing: $src"
    }
}