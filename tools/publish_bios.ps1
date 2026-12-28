# Encrypts the research bios (written in genealogy-research/bios, beside this repo) into bios/NN.js and bios_index.js
# here, ready to commit and push. The family password is typed here (hidden), used for this run only, then cleared.
# It is never written to any file.
#   Windows:  powershell -ExecutionPolicy Bypass -File tools\publish_bios.ps1
#   macOS:    pwsh tools/publish_bios.ps1
# Runs from wherever the file sits, on the Windows laptop or the Mac.
Set-Location (Split-Path $PSScriptRoot -Parent)
$onWindows = ($PSVersionTable.PSEdition -eq 'Desktop') -or $IsWindows
$Py = if ($onWindows) { 'python' } else { 'python3' }
$s = Read-Host "Family password (hidden)" -AsSecureString
if ($PSVersionTable.PSVersion.Major -ge 7) {
  $env:HM_PASSPHRASE = ConvertFrom-SecureString $s -AsPlainText
} else {
  $b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
  try { $env:HM_PASSPHRASE = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b) }
}
try { & $Py pipeline/project/write_bios_js.py }
finally { Remove-Item Env:HM_PASSPHRASE -ErrorAction SilentlyContinue }
if ($LASTEXITCODE -ne 0) { Write-Host "STOPPED: the bios were not built. Tell Claude what it printed above." -ForegroundColor Red; exit 1 }
Write-Host "Done. Nothing is on the live site until it is committed and pushed (ask Claude to check and push)."
