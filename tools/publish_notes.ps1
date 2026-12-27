# Rewrites the generated data files from the pipeline's output, which now leaves the tree's research notes
# out of profiles.js altogether (James, 2026-12-27: "we should just drop them"). The family password is
# typed here (hidden) because the writer needs it for the living and the family stories; it is used for
# this run only, then cleared, and is never written to any file.
#   powershell -ExecutionPolicy Bypass -File C:\Users\james\hitchcock-map\tools\publish_notes.ps1
# This writes data.js, profiles.js, relatives.js and private_stories.js from the build output already on
# disk (pipeline/build2/, 20 December). No GEDCOM and no pipeline run are needed, and profiles.js should
# be the only file that changes. It will print how many people's notes were dropped.
Set-Location C:\Users\james\hitchcock-map
$s = Read-Host "Family password (hidden)" -AsSecureString
$b = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($s)
$env:HM_PASSPHRASE = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($b)
[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($b)
try { python pipeline/project/write_data_js.py data.js }
finally { Remove-Item Env:HM_PASSPHRASE -ErrorAction SilentlyContinue }
Write-Host "Done. Nothing is on the live site until it is committed and pushed (ask Claude to check and push)."
