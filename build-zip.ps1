# ──────────────────────────────────────────────────────────────────────────────
# build-zip.ps1
#
# Builds the Vite production bundle and zips dist/ for Hostinger upload.
#
# Why not just `Compress-Archive`?
#   PowerShell 5.1's Compress-Archive writes Windows-style backslash separators
#   inside ZIP entries (e.g. "assets\index-xxx.js"). Hostinger's extractor treats
#   that backslash literally, so files end up with the slash baked into the
#   filename instead of placed in an `assets/` subfolder.
#
#   Windows ships `tar.exe` (libarchive/bsdtar) since Windows 10 1803; with the
#   `-a` flag it auto-detects ZIP from the .zip extension and writes spec-compliant
#   forward-slash entries. That's what this script uses.
#
# Usage:
#   .\build-zip.ps1                              # writes %USERPROFILE%\Desktop\plantsaathi.zip
#   .\build-zip.ps1 -Output C:\foo.zip           # writes a custom destination
#   .\build-zip.ps1 -SkipBuild                   # zip the existing dist/ without rebuilding
#   .\build-zip.ps1 -ProjectRoot C:\path\to\repo # build from a different repo dir or worktree
#
# First-time setup — Windows blocks unsigned scripts by default. Either:
#   (recommended) one-time per-user unblock:
#     Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
#   then run normally: .\build-zip.ps1
#   OR bypass per invocation:
#     powershell -ExecutionPolicy Bypass -File .\build-zip.ps1
# ──────────────────────────────────────────────────────────────────────────────

param(
  [string]$Output      = (Join-Path $env:USERPROFILE 'Desktop\plantsaathi.zip'),
  [string]$ProjectRoot = (Split-Path -Parent $MyInvocation.MyCommand.Definition),
  [switch]$SkipBuild
)

$ErrorActionPreference = 'Stop'

# Normalize the project root to an absolute path and confirm it's a real directory.
$projectRoot = (Resolve-Path -Path $ProjectRoot -ErrorAction Stop).Path
$distPath    = Join-Path $projectRoot 'dist'
$tarExe      = Join-Path $env:SystemRoot 'System32\tar.exe'

Write-Host ''
Write-Host "  Project : $projectRoot"
Write-Host "  Output  : $Output"
Write-Host ''

# ─── 1. Build ────────────────────────────────────────────────────────────────
if (-not $SkipBuild) {
  Write-Host '  > npm run build' -ForegroundColor Cyan
  Push-Location $projectRoot
  try {
    npm run build
    if ($LASTEXITCODE -ne 0) { throw "npm run build failed (exit $LASTEXITCODE)" }
  } finally {
    Pop-Location
  }
} else {
  Write-Host '  > skipping build (-SkipBuild)' -ForegroundColor Yellow
}

# ─── 2. Sanity-check dist ────────────────────────────────────────────────────
if (-not (Test-Path $distPath)) {
  throw "dist/ not found at $distPath. Run without -SkipBuild first."
}

# ─── 3. Remove any prior zip so tar starts clean ─────────────────────────────
if (Test-Path $Output) {
  Remove-Item $Output -Force
}

# ─── 4. Zip via tar.exe (forward-slash entries — Hostinger-safe) ─────────────
if (-not (Test-Path $tarExe)) {
  throw "tar.exe not found at $tarExe. Requires Windows 10 1803 or later."
}

Write-Host ''
Write-Host '  > tar -a -cf <output> *' -ForegroundColor Cyan
Push-Location $distPath
try {
  & $tarExe -a -cf $Output *
  if ($LASTEXITCODE -ne 0) { throw "tar failed (exit $LASTEXITCODE)" }
} finally {
  Pop-Location
}

# NTFS "file tunneling" preserves CreationTime from the previous file at the
# same path, so Explorer columns showing "Date created" report a stale date
# even though we just rewrote the file. Force CreationTime to match.
$now = Get-Date
(Get-Item $Output).CreationTime  = $now
(Get-Item $Output).LastWriteTime = $now

# ─── 5. Report + verify entries use forward slashes ──────────────────────────
Add-Type -AssemblyName System.IO.Compression.FileSystem
$zip      = [System.IO.Compression.ZipFile]::OpenRead($Output)
$entries  = $zip.Entries | Select-Object -ExpandProperty FullName
$zip.Dispose()
$bad      = $entries | Where-Object { $_ -match '\\' }
$sizeKb   = [math]::Round((Get-Item $Output).Length / 1KB, 1)

Write-Host ''
if ($bad) {
  Write-Host "  ! Warning: $($bad.Count) entries still contain backslashes" -ForegroundColor Yellow
  $bad | ForEach-Object { Write-Host "    $_" }
} else {
  Write-Host "  v All $($entries.Count) entries use forward slashes" -ForegroundColor Green
}
Write-Host "  v Wrote $Output ($sizeKb KB)" -ForegroundColor Green
Write-Host ''
