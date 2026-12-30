# Generates ShiftDrive Android launcher & adaptive icons directly from public/logo.png.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = Split-Path -Parent $PSScriptRoot
$logoPath = Join-Path $root 'public\logo.png'
$resRoot = Join-Path $root 'android\app\src\main\res'

if (-not (Test-Path $logoPath)) {
  throw "Logo file not found at $logoPath"
}

$logoImg = [System.Drawing.Image]::FromFile($logoPath)
$tmpBmp = New-Object System.Drawing.Bitmap($logoImg)
$corner = $tmpBmp.GetPixel(4, 4)
$bgHex = ('#{0:X2}{1:X2}{2:X2}' -f $corner.R, $corner.G, $corner.B)
$tmpBmp.Dispose()

function New-IconBitmap {
  param(
    [System.Drawing.Image]$Source,
    [int]$Size,
    [bool]$Round = $false,
    [bool]$AdaptiveForeground = $false,
    [System.Drawing.Color]$BgColor
  )

  $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)

  if ($AdaptiveForeground) {
    # Draw centered at 72% inside Android adaptive icon safe zone
    $inner = [int][Math]::Round($Size * 0.72)
    $offset = [int][Math]::Round(($Size - $inner) / 2.0)
    $g.DrawImage($Source, $offset, $offset, $inner, $inner)
  } elseif ($Round) {
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddEllipse(0, 0, $Size, $Size)
    $g.SetClip($path)
    $g.Clear($BgColor)
    $g.DrawImage($Source, 0, 0, $Size, $Size)
    $g.ResetClip()
    $path.Dispose()
  } else {
    $r = [float]($Size * 0.22)
    $d = $r * 2
    $path = New-Object System.Drawing.Drawing2D.GraphicsPath
    $path.AddArc(0, 0, $d, $d, 180, 90)
    $path.AddArc($Size - $d, 0, $d, $d, 270, 90)
    $path.AddArc($Size - $d, $Size - $d, $d, $d, 0, 90)
    $path.AddArc(0, $Size - $d, $d, $d, 90, 90)
    $path.CloseFigure()
    $g.SetClip($path)
    $g.Clear($BgColor)
    $g.DrawImage($Source, 0, 0, $Size, $Size)
    $g.ResetClip()
    $path.Dispose()
  }

  $g.Dispose()
  return $bmp
}

$densities = @(
  @{ folder = 'mipmap-mdpi';    launcher = 48;  fg = 108 },
  @{ folder = 'mipmap-hdpi';    launcher = 72;  fg = 162 },
  @{ folder = 'mipmap-xhdpi';   launcher = 96;  fg = 216 },
  @{ folder = 'mipmap-xxhdpi';  launcher = 144; fg = 324 },
  @{ folder = 'mipmap-xxxhdpi'; launcher = 192; fg = 432 }
)

foreach ($d in $densities) {
  $dir = Join-Path $resRoot $d.folder
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }

  $ic = New-IconBitmap -Source $logoImg -Size $d.launcher -BgColor $corner
  $ic.Save((Join-Path $dir 'ic_launcher.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $ic.Dispose()

  $icR = New-IconBitmap -Source $logoImg -Size $d.launcher -Round $true -BgColor $corner
  $icR.Save((Join-Path $dir 'ic_launcher_round.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $icR.Dispose()

  $icFg = New-IconBitmap -Source $logoImg -Size $d.fg -AdaptiveForeground $true -BgColor $corner
  $icFg.Save((Join-Path $dir 'ic_launcher_foreground.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $icFg.Dispose()
}

$logoImg.Dispose()

$drawableDir = Join-Path $resRoot 'drawable'
if (-not (Test-Path $drawableDir)) { New-Item -ItemType Directory -Path $drawableDir -Force | Out-Null }

$bgXml = @"
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="$bgHex"
        android:pathData="M0,0h108v108h-108z" />
</vector>
"@
[System.IO.File]::WriteAllText((Join-Path $drawableDir 'ic_launcher_background.xml'), $bgXml, (New-Object System.Text.UTF8Encoding($false)))

$anydpiDir = Join-Path $resRoot 'mipmap-anydpi-v26'
if (-not (Test-Path $anydpiDir)) { New-Item -ItemType Directory -Path $anydpiDir -Force | Out-Null }

$adaptiveXml = @'
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
'@
[System.IO.File]::WriteAllText((Join-Path $anydpiDir 'ic_launcher.xml'), $adaptiveXml, (New-Object System.Text.UTF8Encoding($false)))
[System.IO.File]::WriteAllText((Join-Path $anydpiDir 'ic_launcher_round.xml'), $adaptiveXml, (New-Object System.Text.UTF8Encoding($false)))

Get-ChildItem -Path $resRoot -Recurse -Include 'ic_launcher*.webp' | Remove-Item -Force -ErrorAction SilentlyContinue

Write-Host "Generated Android launcher icons from public/logo.png (background=$bgHex)."
