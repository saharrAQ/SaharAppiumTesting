# Barbara Murray: clock in (unscheduled if needed) via Team Hub, then clock out + attestation Yes flow (adb).
# Use -ClockOutOnly after punch/web work: Start > Barbara > PIN > Clock out only (no new unscheduled start).
param([switch]$ClockOutOnly)

$ErrorActionPreference = 'Stop'
$adb = if ($env:ANDROID_HOME) { Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe' } else { "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" }
if (-not (Test-Path $adb)) { throw "adb not found: $adb" }

$EmployeeName = 'Barbara Murray'

function Get-UiDump {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'SilentlyContinue'
  try {
    for ($try = 0; $try -lt 10; $try++) {
      $null = & $adb shell uiautomator dump /sdcard/uidump.xml
      $out = & $adb shell cat /sdcard/uidump.xml
      if ($out -and "$out" -match '<hierarchy') { return "$out" }
      Start-Sleep -Milliseconds 700
    }
    return ''
  } finally {
    $ErrorActionPreference = $prev
  }
}

function Get-ForegroundPackage {
  $s = & $adb shell dumpsys window 2>$null | Out-String
  if ($s -match 'mCurrentFocus=Window\{[^\n]*\s(com\.harri\.hub)') { return 'com.harri.hub' }
  if ($s -match 'mCurrentFocus=Window\{[^\}]*\s([a-z0-9_.]+)/') { return $Matches[1] }
  if ($s -match 'mFocusedApp=AppWindowToken\{[^\}]*\s([a-z0-9_.]+)/') { return $Matches[1] }
  $a = & $adb shell dumpsys activity activities 2>$null | Out-String
  if ($a -match 'Resumed: ActivityRecord\{[^\s]+\s[^\s]+\s(com\.harri\.hub)/') { return 'com.harri.hub' }
  if ($a -match 'Resumed: ActivityRecord\{[^\s]+\s[^\s]+\s([a-z0-9_.]+)/') { return $Matches[1] }
  # Last resort: top resumed package line varies by API
  if ($a -match 'topResumedActivity.*(com\.harri\.hub)') { return 'com.harri.hub' }
  return ''
}

function Assert-TeamHubForeground([string]$Step) {
  $pkg = Get-ForegroundPackage
  if ($pkg -eq 'com.harri.hub') {
    Write-Output "OK TH: $Step"
    return
  }
  $s2 = & $adb shell dumpsys window 2>$null | Out-String
  $a2 = & $adb shell dumpsys activity activities 2>$null | Out-String
  if ("$s2$a2" -match 'com\.harri\.hub') {
    Write-Output "OK TH (fuzzy): $Step"
    return
  }
  if ($pkg) { throw "[$Step] Expected com.harri.hub foreground, got '$pkg'" }
  throw "[$Step] Could not resolve foreground package; dumpsys did not show com.harri.hub"
}

function Tap-Re([string]$Xml, [string]$Pattern, [string]$Label) {
  $m = [regex]::Match($Xml, $Pattern, 'IgnoreCase')
  if (-not $m.Success) { return $false }
  $cx = [int](([int]$m.Groups[1].Value + [int]$m.Groups[3].Value) / 2)
  $cy = [int](([int]$m.Groups[2].Value + [int]$m.Groups[4].Value) / 2)
  & $adb shell input tap $cx $cy | Out-Null
  Write-Output "TAP $Label ($cx,$cy)"
  return $true
}

function Tap-Digit([string]$Xml, [string]$Digit) {
  $d = [regex]::Escape($Digit)
  $pat = 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*><node[^>]*text="' + $d + '"'
  return Tap-Re $Xml $pat "key $Digit"
}

function Xml-ShowsActiveShift([string]$Xml) {
  if ($Xml -match '(?i)enjoy your shift') { return $true }
  if ($Xml -match '(?i)on shift') { return $true }
  if ($Xml -match '(?i)clock\s*out') { return $true }
  if ($Xml -match '(?i)shift\s*timer|time\s*remaining|elapsed') { return $true }
  return $false
}

function Tap-AnyClockOut([string]$Xml) {
  if (Tap-Re $Xml 'text="Clock out"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Clock out') { return $true }
  if (Tap-Re $Xml 'text="Clock Out"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Clock Out') { return $true }
  if (Tap-Re $Xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="[^"]*[Cc]lock\s*out[^"]*"' 'Clock out row') { return $true }
  return $false
}

function Handle-AttestationSteps {
  param([int]$MaxRounds = 35)
  for ($a = 0; $a -lt $MaxRounds; $a++) {
    Start-Sleep -Milliseconds 650
    Assert-TeamHubForeground "attestation $a"
    $xml = Get-UiDump
    $tapped = $false
    # Prefer explicit affirmative / proceed controls (meal/rest attestations)
    if (Tap-Re $xml 'text="Yes"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Yes') { $tapped = $true }
    elseif (Tap-Re $xml 'text="YES"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'YES') { $tapped = $true }
    elseif (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="Yes"' 'Yes button row') { $tapped = $true }
    elseif (Tap-Re $xml 'text="Continue"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Continue') { $tapped = $true }
    elseif (Tap-Re $xml 'text="Confirm"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Confirm') { $tapped = $true }
    elseif (Tap-Re $xml 'text="Submit"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Submit') { $tapped = $true }
    elseif (Tap-Re $xml 'text="Done"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Done') { $tapped = $true }
    elseif (Tap-Re $xml 'content-desc="Yes"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Yes content-desc') { $tapped = $true }
    elseif (Tap-Re $xml 'text="Agree"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Agree') { $tapped = $true }
    elseif (Tap-Re $xml 'text="I agree"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'I agree') { $tapped = $true }
    elseif (Tap-Re $xml 'text="Accept"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Accept') { $tapped = $true }
    elseif (Tap-Re $xml 'text="OK"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'OK') { $tapped = $true }
    if ($tapped) { continue }
    # Secondary clock-out confirm if another step presents the same label
    if (Tap-AnyClockOut $xml) { continue }
    if ($xml -match '(?i)meal|break|rest|attestation|waiver|compliance') { Write-Output "Attestation-like UI but no recognized tap - retry $a"; continue }
    if ($xml -match 'text="Start"' -and $xml -match 'Home|On Shift') {
      Write-Output 'Post clock-out / home shell - stopping attestation loop'
      break
    }
    if ($a -gt 12 -and -not ($xml -match '(?i)yes|continue|confirm|meal|break|attestation')) { break }
  }
}

# --- Clock in (unscheduled path) ---
Write-Output '=== Barbara: launch TH ==='
& $adb shell am start -n com.harri.hub/.launcher.compose.splash.SplashScreenActivity | Out-Null
Start-Sleep -Milliseconds 900
Assert-TeamHubForeground 'launch'

$xml = ''
for ($i = 0; $i -lt 35; $i++) {
  Start-Sleep -Milliseconds 400
  $xml = Get-UiDump
  if ($xml -match 'com\.harri\.hub' -and $xml -match 'text="Start"') { break }
}
if ($xml -match 'text="Later"[^>]*bounds="\[') {
  Tap-Re $xml 'text="Later"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Later' | Out-Null
  Start-Sleep -Seconds 1
  $xml = Get-UiDump
}

Write-Output '=== Tap Start ==='
if (-not (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="Start"' 'Start chip')) {
  if (-not (Tap-Re $xml 'text="Start"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Start label')) { throw 'Start not found' }
}
Assert-TeamHubForeground 'after Start'
Start-Sleep -Seconds 1

$esc = [regex]::Escape($EmployeeName)
Write-Output '=== Roster: Barbara Murray ==='
$found = $false
for ($i = 0; $i -lt 45; $i++) {
  Start-Sleep -Milliseconds 450
  $xml = Get-UiDump
  if ($xml -match $esc) { $found = $true; break }
}
if (-not $found) {
  for ($s = 0; $s -lt 10; $s++) {
    & $adb shell input swipe 400 900 400 500 300 | Out-Null
    Start-Sleep -Milliseconds 350
    $xml = Get-UiDump
    if ($xml -match $esc) { $found = $true; break }
  }
}
if (-not $found) { throw 'Barbara Murray not on roster' }
if (-not (Tap-Re $xml ("text=`"$EmployeeName`"[^>]*bounds=`"\[(\d+),(\d+)\]\[(\d+),(\d+)\]`"") 'Barbara')) { throw 'tap employee failed' }
Assert-TeamHubForeground 'after pick Barbara'
Start-Sleep -Seconds 2
$xml = Get-UiDump

Write-Output '=== PIN 1234 ==='
foreach ($d in @('1', '2', '3', '4')) {
  if (-not (Tap-Digit $xml $d)) { throw "PIN $d" }
  Start-Sleep -Milliseconds 400
  $xml = Get-UiDump
}
Assert-TeamHubForeground 'after PIN'
Start-Sleep -Seconds 2
$xml = Get-UiDump

$skipUnsched = $ClockOutOnly
if (-not $ClockOutOnly -and $xml -match '(?i)clock\s*out' -and $xml -notmatch '(?i)start unscheduled shift') {
  Write-Output '=== Already on shift - Clock out visible - skip Start Unscheduled ==='
  $skipUnsched = $true
}

if ($ClockOutOnly) {
  Write-Output '=== ClockOutOnly: skip unscheduled start block ==='
}

if (-not $skipUnsched) {
  Write-Output '=== Start Unscheduled Shift ==='
  $tapped = $false
  for ($i = 0; $i -lt 18; $i++) {
    $xml = Get-UiDump
    Assert-TeamHubForeground "sched iter $i"
    if ((Xml-ShowsActiveShift $xml) -and ($xml -match '(?i)clock\s*out')) { $tapped = $true; break }
    if (Tap-Re $xml 'text="Start unscheduled shift"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Start unscheduled') { $tapped = $true; break }
    if (Tap-Re $xml 'text="Start Unscheduled Shift"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Start Unsched') { $tapped = $true; break }
    if (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="[^"]*[Ss]tart\s+[Uu]nscheduled\s+[Ss]hift[^"]*"' 'unsched row') { $tapped = $true; break }
    & $adb shell input swipe 1280 1300 1280 380 320 | Out-Null
    Start-Sleep -Milliseconds 600
  }
  if (-not $tapped) { throw 'Start unscheduled shift not found' }
  Start-Sleep -Seconds 2
  $xml = Get-UiDump
  Write-Output '=== Tap Unscheduled type ==='
  if (-not (Tap-Re $xml 'text="Unscheduled"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Unscheduled')) {
    if (-not (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="Unscheduled"' 'Unscheduled row')) { throw 'Unscheduled type missing' }
  }
  Assert-TeamHubForeground 'after unscheduled type'
  Start-Sleep -Seconds 3
}

# --- Clock out ---
Write-Output '=== Find Clock out ==='
$got = $false
for ($t = 0; $t -lt 28; $t++) {
  $xml = Get-UiDump
  Assert-TeamHubForeground "pre clock-out $t"
  if (Tap-AnyClockOut $xml) { $got = $true; break }
  Start-Sleep -Milliseconds 700
}
if (-not $got) { throw 'Clock out control not found' }

Start-Sleep -Seconds 1
Write-Output '=== Attestation: Yes, Continue, Submit, Confirm ==='
Handle-AttestationSteps -MaxRounds 40

Write-Output '=== Done ==='
$xml = Get-UiDump
if ($xml -match 'text="Start"' -or $xml -match '(?i)clock\s*in') {
  Write-Output 'PASS-ish: looks like return to kiosk home / not on shift'
} else {
  Write-Output 'PARTIAL: verify tablet for end state'
}
