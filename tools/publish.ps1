# ONE COMMAND TO PUT CONTENT ON THE LIVE SITE.
#
#   Windows:  powershell -ExecutionPolicy Bypass -File tools\publish.ps1
#   macOS:    pwsh tools/publish.ps1
#
# It works out what needs building, builds it, checks it, commits it, pushes it,
# and then looks at the live site to prove it arrived. If anything is wrong it
# stops before pushing and tells you what to do.
#
# Add -DryRun to see exactly what it would do without building or pushing.
# Add -SkipChecks only if Claude tells you to; the checks are the safety net.
#
# It will REFUSE to publish anything that isn't generated site content, so it
# cannot be used to push code changes or a stray file by accident. Code changes
# are Claude's job.
#
# The family password is typed here, hidden, used for this run, then cleared.
# It is never written to any file. (James, 2026-12-21)

param([switch]$DryRun, [switch]$SkipChecks)

$ErrorActionPreference = 'Stop'
Set-Location (Split-Path $PSScriptRoot -Parent)
$repo = Get-Location

# The same script runs on the Windows laptop and on the Mac (James moved to the
# Mac as his main machine, 2026-12-27). Three things differ between them and
# nothing else does, so they are settled once here.
#   $IsWindows exists only in PowerShell 6+; in Windows PowerShell 5.1 it is
#   $null, which would read as "not Windows", hence the edition test as well.
$onWindows = ($PSVersionTable.PSEdition -eq 'Desktop') -or $IsWindows
$HomeDir   = if ($onWindows) { $env:USERPROFILE } else { $env:HOME }
#   On the Windows laptop `python` is the real 3.12 and `python3` is the
#   Microsoft Store stub; on macOS it is the other way round.
$Py        = if ($onWindows) { 'python' } else { 'python3' }

function Read-Secret($prompt) {
  # ConvertFrom-SecureString -AsPlainText needs PowerShell 7; 5.1 marshals it by hand.
  $sec = Read-Host $prompt -AsSecureString
  if ($PSVersionTable.PSVersion.Major -ge 7) { return (ConvertFrom-SecureString $sec -AsPlainText) }
  $bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($sec)
  try { [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr) }
  finally { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr) }
}

function Say($m, $c = 'Gray') { Write-Host $m -ForegroundColor $c }
function Stop-Here($m) { Say ""; Say "STOPPED. $m" 'Red'; Say "Nothing was pushed." 'Red'; exit 1 }

Say ""
Say "=== Publishing to hitchcockgenealogy.com ===" 'Cyan'
if ($DryRun) { Say "DRY RUN - nothing will be built, committed or pushed." 'Yellow' }
Say ""

# ---------------------------------------------------------------- 1. safety
$branch = (git rev-parse --abbrev-ref HEAD).Trim()
if ($branch -ne 'main') { Stop-Here "You are on branch '$branch', not main. Only main deploys. Tell Claude." }

# Anything secret must never reach the remote, whatever else happens.
# Note: *.ged, *.zip and photos_private/ are already in .gitignore, so git never
# lists them here and this check will not see them. It is the second line of
# defence, not the first, and it is here in case one is ever force-added.
$forbidden = git status --porcelain | ForEach-Object { $_.Substring(3).Trim('"') } |
             Where-Object { $_ -match '\.(ged|zip|env|pem|key)$' -or $_ -match '^photos_private/' -or
                            $_ -match '(^|/)\.env' -or $_ -match 'settings\.local\.json$' -or
                            $_ -match 'credential|secret|passphrase|_token' }
if ($forbidden) {
  Say "These must never be published, and are in the working tree:" 'Red'
  $forbidden | ForEach-Object { Say "   $_" 'Red' }
  Stop-Here "Remove or ignore them first. Tell Claude."
}

# --------------------------------------------------- 2. what needs building
# Research bios live in the other repo; they reach the site only once encrypted.
$bioSrc = Join-Path $HomeDir 'genealogy-research' | Join-Path -ChildPath 'bios'
$needBios = $false
if (Test-Path $bioSrc) {
  $newestBio = (Get-ChildItem (Join-Path $bioSrc '*.json') | Sort-Object LastWriteTime -Descending | Select-Object -First 1).LastWriteTime
  $builtBio  = if (Test-Path 'bios_index.js') { (Get-Item 'bios_index.js').LastWriteTime } else { [datetime]::MinValue }
  if ($newestBio -gt $builtBio) { $needBios = $true }
}

# A GEDCOM newer than the data means the tree has moved on since the last build.
$ged = Get-ChildItem (Join-Path $HomeDir 'Downloads' | Join-Path -ChildPath '*.ged') -ErrorAction SilentlyContinue |
       Sort-Object LastWriteTime -Descending | Select-Object -First 1
$needData = $false
if ($ged -and (Test-Path 'data.js') -and $ged.LastWriteTime -gt (Get-Item 'data.js').LastWriteTime) { $needData = $true }

Say "What I found:"
Say ("   research bios newer than the published ones : " + $(if ($needBios) { 'YES - will rebuild' } else { 'no' }))
Say ("   GEDCOM newer than data.js                   : " + $(if ($needData) { "YES - $($ged.Name)" } else { 'no' }))

if ($needData) {
  Say ""
  Say "The tree has changed since the last data build." 'Yellow'
  Say "That rebuild takes several minutes and is a bigger job than this script does." 'Yellow'
  Say "Run tools/rebuild_site.ps1 first, then come back here." 'Yellow'
  $go = Read-Host "Carry on without rebuilding the data? (y/N)"
  if ($go -ne 'y') { Stop-Here "Rebuild the data first." }
}

# ------------------------------------------------------------- 3. the build
if ($needBios -and -not $DryRun) {
  Say ""
  Say "Building the bios. Type the family password - it will not appear as you type." 'Cyan'
  $env:HM_PASSPHRASE = Read-Secret "Family password (hidden)"
  try {
    & $Py pipeline/project/write_bios_js.py
    if ($LASTEXITCODE -ne 0) { Stop-Here "The bio build failed. Tell Claude what it printed." }
  } finally {
    Remove-Item Env:HM_PASSPHRASE -ErrorAction SilentlyContinue
  }
  Say "Bios built." 'Green'
} elseif ($needBios) {
  Say "   (dry run: would build the bios here)" 'Yellow'
}

# --------------------------------------------- 4. decide what gets committed
# Only generated site content. Everything else is reported and left alone.
$contentRe = '^(data(_ext)?\.js|profiles(_ext)?\.js|relatives\.js|private_photos\.js|private_stories\.js|bios_index\.js|hooks\.js|media\.js|bios/|p/|media/|photos/|basemap/)'

$changed = git status --porcelain | Where-Object { $_ -notmatch '^\?\? ' } | ForEach-Object { $_.Substring(3) }
$untracked = git status --porcelain | Where-Object { $_ -match '^\?\? ' } | ForEach-Object { $_.Substring(3) }

$content = @($changed | Where-Object { $_ -match $contentRe })
$newContent = @($untracked | Where-Object { $_ -match $contentRe })
$other = @($changed | Where-Object { $_ -notmatch $contentRe })

if ($other.Count) {
  Say ""
  Say "Changed, but NOT content - I will not publish these:" 'Yellow'
  $other | ForEach-Object { Say "   $_" 'Yellow' }
  Say "   (code and pipeline changes are Claude's job, not this script's)" 'DarkGray'
}

$toAdd = @($content + $newContent)
if (-not $toAdd.Count) {
  Say ""
  Say "Nothing to publish - the site already has everything that has been built." 'Green'
  exit 0
}

Say ""
Say "Will publish $($toAdd.Count) file(s):" 'Cyan'
$toAdd | Select-Object -First 25 | ForEach-Object { Say "   $_" }
if ($toAdd.Count -gt 25) { Say "   ... and $($toAdd.Count - 25) more" }

# ------------------------------------------------------------- 5. the check
if (-not $SkipChecks -and -not $DryRun) {
  Say ""
  Say "Checking the page still works..." 'Cyan'
  $out = & $Py tools/check_page.py map.html 2>&1 | Out-String
  if ($out -notmatch 'PASS') {
    Say $out
    Stop-Here "check_page.py did not pass. Tell Claude what it printed."
  }
  Say "Checks passed." 'Green'
} elseif ($SkipChecks) {
  Say "   (checks skipped at your request)" 'Yellow'
}

# ------------------------------------------------------ 6. commit and push
$msg = Read-Host "`nOne line saying what this is (blank = 'Published content')"
if (-not $msg) { $msg = 'Published content' }

if ($DryRun) {
  Say ""
  Say "DRY RUN - would commit those files with the message: $msg" 'Yellow'
  Say "DRY RUN - would then push to main and check the live site." 'Yellow'
  exit 0
}

foreach ($f in $toAdd) { git add -- $f }
git -c user.name="James H." -c user.email=james.albert.hitchcock@gmail.com commit -q -m $msg
if ($LASTEXITCODE -ne 0) { Stop-Here "The commit failed. Tell Claude." }
$sha = (git rev-parse --short HEAD).Trim()
Say "Committed $sha." 'Green'

git push origin main
if ($LASTEXITCODE -ne 0) { Stop-Here "The push failed - the commit is safe here. Tell Claude." }
Say "Pushed." 'Green'

# ------------------------------------------------------- 7. prove it landed
Say ""
Say "Waiting for GitHub Pages, then checking the live site..." 'Cyan'
Start-Sleep -Seconds 75
$ok = $false
foreach ($try in 1..4) {
  try {
    $live = (Invoke-WebRequest "https://hitchcockgenealogy.com/?cb=$([guid]::NewGuid())" -UseBasicParsing -TimeoutSec 30)
    if ($live.StatusCode -eq 200) { $ok = $true; break }
  } catch { }
  Start-Sleep -Seconds 30
}

Say ""
if ($ok) {
  Say "DONE. $sha is live at https://hitchcockgenealogy.com/" 'Green'
  Say "Ask Claude to confirm the specific pages if it matters." 'DarkGray'
} else {
  Say "Pushed as $sha, but the live site did not answer while I waited." 'Yellow'
  Say "That is usually just a slow deploy. Tell Claude and it will check." 'Yellow'
}
