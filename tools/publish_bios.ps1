# Encrypts the research bios (written in C:\Users\james\genealogy-research\bios) into bios/NN.js and bios_index.js
# here, ready to commit and push. The family password is typed here (hidden), used for this run only, then cleared.
# It is never written to any file.
#   powershell -ExecutionPolicy Bypass -File C:\Users\james\hitchcock-map\tools\publish_bios.ps1
Set-Location C:\Users\james\hitchcock-map
$s = Read-Host "Family password (hidden)" -AsSecureString
$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
$env:HM_PASSPHRASE = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)
[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b)
try { python pipeline/project/write_bios_js.py }
finally { Remove-Item Env:HM_PASSPHRASE -ErrorAction SilentlyContinue }
Write-Host "Done. Nothing is on the live site until it is committed and pushed (ask Claude to check and push)."
