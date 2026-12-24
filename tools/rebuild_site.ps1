# Rebuild the site's data from the newest GEDCOM in Downloads.
# Run:  powershell -ExecutionPolicy Bypass -File tools\rebuild_site.ps1
# Asks for the family password (hidden); never stores it.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)

$ged = Get-ChildItem "$env:USERPROFILE\Downloads\*.ged" | Sort-Object LastWriteTime -Descending | Select-Object -First 1
if (-not $ged) { Write-Host "No .ged file found in Downloads." -ForegroundColor Red; exit 1 }
Write-Host "Using GEDCOM: $($ged.Name)"
$env:GEDCOM = $ged.FullName -replace '\\', '/'

$sec = Read-Host "Family password (hidden)" -AsSecureString
$env:HM_PASSPHRASE = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec))

$bash = "C:\Program Files\Git\bin\bash.exe"
if (-not (Test-Path $bash)) { Write-Host "Git Bash not found at $bash" -ForegroundColor Red; exit 1 }

Write-Host "Rebuilding... this takes a few minutes."
& $bash pipeline/project/run_extended.sh
$code = $LASTEXITCODE
Remove-Item Env:HM_PASSPHRASE
if ($code -eq 0) { Write-Host "`nFINISHED OK. Tell Claude it's done." -ForegroundColor Green }
else { Write-Host "`nSTOPPED WITH AN ERROR (code $code). Tell Claude." -ForegroundColor Red }
