<#
Illustext - step 6 automation: batch frame optimization.
Resize longest side to <=1280 px + JPEG quality ladder (82->58)
until file size <=250 KB. No external dependencies (System.Drawing).
Usage:
  powershell -ExecutionPolicy Bypass -File tools\optimize.ps1 -Src <finals folder> -Dst <delivery folder>
#>
param(
  [Parameter(Mandatory=$true)][string]$Src,
  [Parameter(Mandatory=$true)][string]$Dst,
  [int]$MaxDim = 1280,
  [int]$MaxKB  = 250
)
Add-Type -AssemblyName System.Drawing
$codec = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object { $_.MimeType -eq 'image/jpeg' }
New-Item -ItemType Directory -Force -Path $Dst | Out-Null
$results = @()
$files = Get-ChildItem -Path $Src -File | Where-Object { $_.Extension.ToLower() -in '.jpg','.jpeg','.png' }
if (-not $files) { Write-Host "No .jpg/.png files in $Src"; exit 1 }
foreach ($f in $files) {
  $img = [System.Drawing.Image]::FromFile($f.FullName)
  $w = $img.Width; $h = $img.Height
  if ([Math]::Max($w,$h) -gt $MaxDim) {
    $k = $MaxDim / [Math]::Max($w,$h)
    $w = [int][Math]::Round($w * $k); $h = [int][Math]::Round($h * $k)
  }
  $bmp = New-Object System.Drawing.Bitmap($w,$h)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([System.Drawing.Color]::White)
  $g.DrawImage($img, 0, 0, $w, $h)
  $g.Dispose(); $img.Dispose()
  $out = Join-Path $Dst ([IO.Path]::GetFileNameWithoutExtension($f.Name) + '.jpg')
  $finalQ = $null
  foreach ($q in @(82,78,72,65,58)) {
    $ep = New-Object System.Drawing.Imaging.EncoderParameters(1)
    $ep.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter([System.Drawing.Imaging.Encoder]::Quality, [long]$q)
    $bmp.Save($out, $codec, $ep)
    $ep.Dispose()
    $finalQ = $q
    if ((Get-Item $out).Length / 1KB -le $MaxKB) { break }
  }
  $bmp.Dispose()
  $kb = [math]::Round((Get-Item $out).Length / 1KB)
  $results += [PSCustomObject]@{ file = [IO.Path]::GetFileName($out); px = "$w x $h"; q = $finalQ; KB = $kb; ok = ($kb -le $MaxKB) }
}
$results | Format-Table -AutoSize
$total = ($results | Measure-Object KB -Sum).Sum
Write-Host ("Total: {0} KB (series budget <=1024 KB)" -f $total)
if ($results | Where-Object { -not $_.ok }) { Write-Host ("WARNING: some frames over {0} KB - rerun with -MaxDim 1024 or compress manually" -f $MaxKB) }