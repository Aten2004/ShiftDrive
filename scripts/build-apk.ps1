# 1-click Windows Release APK Builder for ShiftDrive
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

if (-not $env:JAVA_HOME -or -not (Test-Path $env:JAVA_HOME)) {
  $studioJbr = 'C:\Program Files\Android\Android Studio\jbr'
  if (Test-Path $studioJbr) {
    $env:JAVA_HOME = $studioJbr
  } else {
    throw 'JAVA_HOME not found. Install Android Studio or set JAVA_HOME.'
  }
}

if (-not $env:ANDROID_HOME -or -not (Test-Path $env:ANDROID_HOME)) {
  $localSdk = Join-Path $env:LOCALAPPDATA 'Android\Sdk'
  if (Test-Path $localSdk) {
    $env:ANDROID_HOME = $localSdk
    $env:ANDROID_SDK_ROOT = $localSdk
  } else {
    throw 'ANDROID_HOME not found. Install Android SDK or set ANDROID_HOME.'
  }
}

$env:PATH = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:PATH"

$pkg = Get-Content (Join-Path $root 'package.json') -Raw | ConvertFrom-Json
$ver = $pkg.version

Write-Host "==> Building ShiftDrive v$ver (Build $($pkg.versionCode))..."
npm run build
if ($LASTEXITCODE -ne 0) { throw 'Web build failed.' }

Write-Host "==> Syncing Capacitor Android project..."
npx cap sync android
if ($LASTEXITCODE -ne 0) { throw 'Capacitor sync failed.' }

Write-Host "==> Compiling signed release APK..."
Push-Location (Join-Path $root 'android')
.\gradlew.bat assembleRelease --no-daemon
$gradleExit = $LASTEXITCODE
Pop-Location
if ($gradleExit -ne 0) { throw 'Gradle assembleRelease failed.' }

$apkPath = Join-Path $root 'android\app\build\outputs\apk\release\app-release.apk'
if (-not (Test-Path $apkPath)) {
  throw "APK not found at $apkPath"
}

$outNamed = Join-Path $root "android\app\build\outputs\apk\release\ShiftDrive-v$ver.apk"
Copy-Item -Path $apkPath -Destination $outNamed -Force
$sizeMb = [Math]::Round((Get-Item $outNamed).Length / 1MB, 2)
Write-Host ""
Write-Host "SUCCESS! Ready to install on Android 13 AI Box:"
Write-Host "  File: $outNamed ($sizeMb MB)"
