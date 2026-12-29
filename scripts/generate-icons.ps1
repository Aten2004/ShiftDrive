# Generates ShiftDrive Obsidian & Champagne Gold PNG launcher icons (SD monogram + SHIFTDRIVE wordmark).
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$resRoot = Join-Path $PSScriptRoot '..\android\app\src\main\res'

function Draw-ShiftDriveBitmap {
  param(
    [int]$Size,
    [bool]$ForegroundOnly = $false,
    [bool]$Round = $false
  )

  $bmp = New-Object System.Drawing.Bitmap($Size, $Size, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
  $g.Clear([System.Drawing.Color]::Transparent)

  $s = [float]$Size / 512.0

  $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.PointF(0, 0)),
    (New-Object System.Drawing.PointF($Size, $Size)),
    [System.Drawing.Color]::FromArgb(255, 30, 24, 18),
    [System.Drawing.Color]::FromArgb(255, 8, 7, 6)
  )

  if (-not $ForegroundOnly) {
    $rect = New-Object System.Drawing.RectangleF((16 * $s), (16 * $s), (480 * $s), (480 * $s))
    if ($Round) {
      $g.FillEllipse($bgBrush, $rect)
      $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(135, 217, 185, 123), [Math]::Max(1.0, 9 * $s))
      $g.DrawEllipse($ringPen, $rect)
      $ringPen.Dispose()
    } else {
      $r = 112 * $s
      $d = $r * 2
      $path = New-Object System.Drawing.Drawing2D.GraphicsPath
      $path.AddArc($rect.X, $rect.Y, $d, $d, 180, 90)
      $path.AddArc($rect.Right - $d, $rect.Y, $d, $d, 270, 90)
      $path.AddArc($rect.Right - $d, $rect.Bottom - $d, $d, $d, 0, 90)
      $path.AddArc($rect.X, $rect.Bottom - $d, $d, $d, 90, 90)
      $path.CloseFigure()
      $g.FillPath($bgBrush, $path)
      $ringPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(135, 217, 185, 123), [Math]::Max(1.0, 9 * $s))
      $g.DrawPath($ringPen, $path)
      $ringPen.Dispose()
      $path.Dispose()
    }
  }

  # Keep adaptive icon foreground inside Android safe zone
  $state = $g.Save()
  if ($ForegroundOnly) {
    $offset = $Size * 0.17
    $scale = 0.66
    $g.TranslateTransform($offset, $offset)
    $g.ScaleTransform($scale, $scale)
  }

  # Sweeping Champagne Gold horizon curve
  $arcBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.PointF((88 * $s), (308 * $s))),
    (New-Object System.Drawing.PointF((424 * $s), (308 * $s))),
    [System.Drawing.Color]::FromArgb(40, 217, 185, 123),
    [System.Drawing.Color]::FromArgb(40, 217, 185, 123)
  )
  $blend = New-Object System.Drawing.Drawing2D.ColorBlend
  $blend.Colors = @(
    [System.Drawing.Color]::FromArgb(26, 217, 185, 123),
    [System.Drawing.Color]::FromArgb(238, 240, 217, 168),
    [System.Drawing.Color]::FromArgb(26, 217, 185, 123)
  )
  $blend.Positions = @(0.0, 0.5, 1.0)
  $arcBrush.InterpolationColors = $blend

  $arcPen = New-Object System.Drawing.Pen($arcBrush, [Math]::Max(1.5, 12 * $s))
  $arcPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $arcPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $g.DrawBezier(
    $arcPen,
    (New-Object System.Drawing.PointF((88 * $s), (308 * $s))),
    (New-Object System.Drawing.PointF((198 * $s), (258 * $s))),
    (New-Object System.Drawing.PointF((314 * $s), (258 * $s))),
    (New-Object System.Drawing.PointF((424 * $s), (308 * $s)))
  )
  $arcPen.Dispose()
  $arcBrush.Dispose()

  $subPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(90, 217, 185, 123), [Math]::Max(1.0, 5 * $s))
  $subPen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
  $subPen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round
  $g.DrawBezier(
    $subPen,
    (New-Object System.Drawing.PointF((122 * $s), (330 * $s))),
    (New-Object System.Drawing.PointF((210 * $s), (292 * $s))),
    (New-Object System.Drawing.PointF((302 * $s), (292 * $s))),
    (New-Object System.Drawing.PointF((390 * $s), (330 * $s)))
  )
  $subPen.Dispose()

  # Resolve crisp bold sans font available on Windows
  $fontFamilyName = 'Segoe UI'
  try {
    $testFont = New-Object System.Drawing.Font('Segoe UI', 12, [System.Drawing.FontStyle]::Bold)
    $testFont.Dispose()
  } catch {
    $fontFamilyName = 'Arial'
  }

  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = [System.Drawing.StringAlignment]::Center
  $sf.LineAlignment = [System.Drawing.StringAlignment]::Center

  # Bold centered "SD" monogram
  $sdFont = New-Object System.Drawing.Font($fontFamilyName, [Math]::Max(10.0, 152 * $s), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $sdBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush(
    (New-Object System.Drawing.PointF(0, (80 * $s))),
    (New-Object System.Drawing.PointF(0, (270 * $s))),
    [System.Drawing.Color]::FromArgb(255, 243, 222, 179),
    [System.Drawing.Color]::FromArgb(255, 182, 144, 78)
  )
  $sdRect = New-Object System.Drawing.RectangleF(0, (70 * $s), (512 * $s), (210 * $s))
  $g.DrawString('SD', $sdFont, $sdBrush, $sdRect, $sf)
  $sdBrush.Dispose()
  $sdFont.Dispose()

  # Wordmark "SHIFTDRIVE" underneath (only render crisp readable size >= 72px base or scaled)
  $wmFontSize = [Math]::Max(4.0, 44 * $s)
  $wmFont = New-Object System.Drawing.Font($fontFamilyName, $wmFontSize, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
  $wmBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(240, 246, 243, 238))
  $wmRect = New-Object System.Drawing.RectangleF(0, (356 * $s), (512 * $s), (68 * $s))
  $g.DrawString('SHIFTDRIVE', $wmFont, $wmBrush, $wmRect, $sf)
  $wmBrush.Dispose()
  $wmFont.Dispose()
  $sf.Dispose()

  $g.Restore($state)
  $bgBrush.Dispose()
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

  $ic = Draw-ShiftDriveBitmap -Size $d.launcher -ForegroundOnly $false -Round $false
  $ic.Save((Join-Path $dir 'ic_launcher.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $ic.Dispose()

  $icR = Draw-ShiftDriveBitmap -Size $d.launcher -ForegroundOnly $false -Round $true
  $icR.Save((Join-Path $dir 'ic_launcher_round.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $icR.Dispose()

  $icFg = Draw-ShiftDriveBitmap -Size $d.fg -ForegroundOnly $true -Round $false
  $icFg.Save((Join-Path $dir 'ic_launcher_foreground.png'), [System.Drawing.Imaging.ImageFormat]::Png)
  $icFg.Dispose()
}

$drawableDir = Join-Path $resRoot 'drawable'
if (-not (Test-Path $drawableDir)) { New-Item -ItemType Directory -Path $drawableDir -Force | Out-Null }

@'
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#0C0B0A"
        android:pathData="M0,0h108v108h-108z" />
</vector>
'@ | Set-Content -Path (Join-Path $drawableDir 'ic_launcher_background.xml') -Encoding UTF8

$anydpiDir = Join-Path $resRoot 'mipmap-anydpi-v26'
if (-not (Test-Path $anydpiDir)) { New-Item -ItemType Directory -Path $anydpiDir -Force | Out-Null }

@'
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
'@ | Set-Content -Path (Join-Path $anydpiDir 'ic_launcher.xml') -Encoding UTF8

@'
<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
'@ | Set-Content -Path (Join-Path $anydpiDir 'ic_launcher_round.xml') -Encoding UTF8

Get-ChildItem -Path $resRoot -Recurse -Include 'ic_launcher*.webp' | Remove-Item -Force -ErrorAction SilentlyContinue

Write-Host "Generated ShiftDrive SD/SHIFTDRIVE Android launcher icons successfully."
