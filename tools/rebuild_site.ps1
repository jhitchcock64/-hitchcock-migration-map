# Rebuild the site's data from the newest GEDCOM in Downloads.
#
#   Windows:  powershell -ExecutionPolicy Bypass -File tools\rebuild_site.ps1
#   macOS:    pwsh tools/rebuild_site.ps1
#
# Asks for the family password (hidden); never stores it.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

# Windows laptop and Mac both (James moved to the Mac, 2026-12-27). $IsWindows
# exists only in PowerShell 6+, so Windows PowerShell 5.1 is caught by edition.
$onWindows = ($PSVersionTable.PSEdition -eq 'Desktop') -or $IsWindows
$HomeDir   = if ($onWindows) { $env:USERPROFILE } else { $env:HOME }

$ged = Get-ChildItem (Join-Path $HomeDir 'Downloads' | Join-Path -ChildPath '*.ged') -ErrorAction SilentlyContinue |
       Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $ged) { Write-Host "No .ged file found in Downloads." -ForegroundColor Red; exit 1 }
Write-Host "Using GEDCOM: $($ged.Name)"
$env:GEDCOM = $ged.FullName -replace '\\', '/'

$sec = Read-Host "Family password (hidden)" -AsSecureString
if ($PSVersionTable.PSVersion.Major -ge 7) {
  $env:HM_PASSPHRASE = ConvertFrom-SecureString $sec -AsPlainText
} else {
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
  try { $env:HM_PASSPHRASE = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}

# The pipeline's runner is a shell script. Windows needs Git Bash by its full
# path; macOS has bash on the PATH already.
if ($onWindows) {
  $bash = "C:\Program Files\Git\bin\bash.exe"
  if (-not (Test-Path $bash)) { Write-Host "Git Bash not found at $bash" -ForegroundColor Red; exit 1 }
} else {
  $bash = (Get-Command bash -ErrorAction SilentlyContinue).Source
  if (-not $bash) { Write-Host "bash not found on PATH." -ForegroundColor Red; exit 1 }
}

Write-Host "Rebuilding... this takes a few minutes."
& $bash pipeline/project/run_extended.sh
$code = $LASTEXITCODE
Remove-Item Env:HM_PASSPHRASE -ErrorAction SilentlyContinue
if ($code -eq 0) { Write-Host "`nFINISHED OK. Tell Claude it's done." -ForegroundColor Green }
else { Write-Host "`nSTOPPED WITH AN ERROR (code $code). Tell Claude." -ForegroundColor Red }
