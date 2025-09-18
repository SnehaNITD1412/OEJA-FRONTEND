$srcRoot='C:\Users\Acer\Downloads\DOCTOR\dashboard_doctor\dashboard_doctor'
$src=Join-Path $srcRoot 'public\images'
$dstRoot=Join-Path $srcRoot 'public\_removed_for_review'
New-Item -Path $dstRoot -ItemType Directory -Force | Out-Null
foreach($sub in @('icons','user','task')){New-Item -Path (Join-Path $dstRoot $sub) -ItemType Directory -Force | Out-Null}
$filesToMove=@(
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
foreach($f in $filesToMove){
    $full=Join-Path $srcRoot $f
    if(Test-Path $full){
        $rel=$f -replace '^public/images/',''
        $sub=Split-Path $rel
        $target=Join-Path $dstRoot $sub
        Move-Item -Path $full -Destination $target -Force
        Write-Host "Moved: $f -> $target"
    } else {
        Write-Host "Missing: $f"
    }
}