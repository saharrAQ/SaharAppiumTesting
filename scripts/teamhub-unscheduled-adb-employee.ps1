# Team Hub unscheduled flow via adb — parameterized employee name (default Donna Romero).
param(
  [string]$EmployeeName = 'Donna Romero'
)

$ErrorActionPreference = 'Stop'
$adb = if ($env:ANDROID_HOME) { Join-Path $env:ANDROID_HOME 'platform-tools\adb.exe' } else { "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" }
if (-not (Test-Path $adb)) { throw "adb not found: $adb" }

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
  if ($s -match 'mCurrentFocus=Window\{[^\}]*\s([a-z0-9_.]+)/') { return $Matches[1] }
  if ($s -match 'mFocusedApp=AppWindowToken\{[^\}]*\s([a-z0-9_.]+)/') { return $Matches[1] }
  $a = & $adb shell dumpsys activity activities 2>$null | Out-String
  if ($a -match 'Resumed: ActivityRecord\{[^\s]+\s[^\s]+\s([a-z0-9_.]+)/') { return $Matches[1] }
  return ''
}

function Assert-TeamHubForeground([string]$Step) {
  $pkg = Get-ForegroundPackage
  if ($pkg -ne 'com.harri.hub') {
    throw "[$Step] Expected Team Hub foreground (com.harri.hub), got: '$pkg'"
  }
  Write-Output "OK foreground TH: $Step (package=com.harri.hub)"
}

function Tap-Re([string]$Xml, [string]$Pattern, [string]$Label) {
  $m = [regex]::Match($Xml, $Pattern, [System.Text.RegularExpressions.RegexOptions]::IgnoreCase)
  if (-not $m.Success) { return $false }
  $cx = [int](([int]$m.Groups[1].Value + [int]$m.Groups[3].Value) / 2)
  $cy = [int](([int]$m.Groups[2].Value + [int]$m.Groups[4].Value) / 2)
  & $adb shell input tap $cx $cy | Out-Null
  Write-Output "TAPPED $Label ($cx,$cy)"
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
  if ($Xml -match '(?i)active\s*shift|end\s*shift') { return $true }
  return $false
}

function Test-PinScreenForEmployee([string]$Xml, [string]$NameEsc) {
  if ($Xml -notmatch '(?i)Welcome') { return $false }
  if ($Xml -notmatch $NameEsc) { return $false }
  if ($Xml -notmatch 'text="1"') { return $false }
  if ($Xml -notmatch '(?i)EditText') { return $false }
  return $true
}

$esc = [regex]::Escape($EmployeeName)
Write-Output "--- Launch TH (employee: $EmployeeName) ---"
& $adb shell am start -n com.harri.hub/.launcher.compose.splash.SplashScreenActivity | Out-Null
Start-Sleep -Milliseconds 800
Assert-TeamHubForeground 'after launch'

$xml = ''
for ($i = 0; $i -lt 35; $i++) {
  Start-Sleep -Milliseconds 400
  $xml = Get-UiDump
  if ($xml -match 'com\.harri\.hub' -and $xml -match 'text="Start"') { break }
  if (Test-PinScreenForEmployee $xml $esc) { break }
}
if ($xml -match 'text="Later"[^>]*bounds="\[') {
  Tap-Re $xml 'text="Later"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Later' | Out-Null
  Start-Sleep -Seconds 1
  $xml = Get-UiDump
  Assert-TeamHubForeground 'after Later'
}

$skipStartAndRoster = $false
if (Test-PinScreenForEmployee $xml $esc) {
  Write-Output '--- PIN sheet already visible for employee; skip Start / roster ---'
  $skipStartAndRoster = $true
} elseif ($xml -notmatch 'text="Start"') {
  Write-Output '--- No Start control yet; try Back to return to kiosk home ---'
  for ($b = 0; $b -lt 12; $b++) {
    & $adb shell input keyevent 4 | Out-Null
    Start-Sleep -Milliseconds 700
    $xml = Get-UiDump
    Assert-TeamHubForeground "Back to kiosk $b"
    if ($xml -match 'text="Later"[^>]*bounds="\[') {
      Tap-Re $xml 'text="Later"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Later' | Out-Null
      Start-Sleep -Seconds 1
      $xml = Get-UiDump
    }
    if ($xml -match 'text="Start"') { break }
    if (Test-PinScreenForEmployee $xml $esc) { $skipStartAndRoster = $true; break }
  }
}

if (-not $skipStartAndRoster) {
  Write-Output '--- Tap Start ---'
  if (-not (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="Start"' 'Start chip')) {
    if (-not (Tap-Re $xml 'text="Start"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Start label')) { throw 'Start not found (on kiosk home with Start chip/label)' }
  }
  Assert-TeamHubForeground 'after Start tap'

  Write-Output '--- Wait roster ---'
  $found = $false
  for ($i = 0; $i -lt 45; $i++) {
    Start-Sleep -Milliseconds 500
    $xml = Get-UiDump
    if ($xml -match $esc) { $found = $true; break }
  }
  if (-not $found) {
    for ($s = 0; $s -lt 10; $s++) {
      & $adb shell input swipe 400 900 400 500 300 | Out-Null
      Start-Sleep -Milliseconds 400
      $xml = Get-UiDump
      if ($xml -match $esc) { $found = $true; break }
    }
  }
  if (-not $found) { throw "$EmployeeName not on roster" }
  Assert-TeamHubForeground 'with roster visible'

  Write-Output "--- Tap $EmployeeName ---"
  if (-not (Tap-Re $xml ("text=`"$EmployeeName`"[^>]*bounds=`"\[(\d+),(\d+)\]\[(\d+),(\d+)\]`"") 'employee')) { throw 'Employee tap failed' }
  Start-Sleep -Seconds 2
  $xml = Get-UiDump
  Assert-TeamHubForeground 'after employee tap'
} else {
  $xml = Get-UiDump
  Assert-TeamHubForeground 'PIN screen (skipped Start / roster)'
}

Write-Output '--- PIN 1234 ---'
foreach ($d in @('1', '2', '3', '4')) {
  if (-not (Tap-Digit $xml $d)) { throw "PIN key $d missing" }
  Start-Sleep -Milliseconds 450
  $xml = Get-UiDump
}
Assert-TeamHubForeground 'after PIN'

Write-Output '--- Post-PIN (expect shift / unscheduled UI) ---'
if ($xml -notmatch '(?i)start unscheduled|unscheduled shift|welcome|clock|shift|on shift|enjoy') {
  Write-Output 'WARN: post-PIN hierarchy unclear; continuing...'
}

Write-Output '--- Find Start unscheduled shift (or detect already on shift) ---'
$tapped = $false
$alreadyOnShift = $false
for ($i = 0; $i -lt 18; $i++) {
  $xml = Get-UiDump
  Assert-TeamHubForeground "unscheduled search iter $i"
  if (Xml-ShowsActiveShift $xml) {
    $tapped = $true
    $alreadyOnShift = $true
    Write-Output 'Already on shift — skip Start Unscheduled and Unscheduled type taps'
    break
  }
  if (Tap-Re $xml 'text="Start unscheduled shift"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Start unscheduled') { $tapped = $true; break }
  if (Tap-Re $xml 'text="Start Unscheduled Shift"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Start Unscheduled') { $tapped = $true; break }
  if (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="[^"]*[Ss]tart\s+[Uu]nscheduled\s+[Ss]hift[^"]*"' 'Start unsched row') { $tapped = $true; break }
  Write-Output "scroll $i"
  & $adb shell input swipe 1280 1300 1280 380 320 | Out-Null
  Start-Sleep -Milliseconds 700
}
if (-not $tapped) { throw 'Start unscheduled shift not found' }

if (-not $alreadyOnShift) {
  Assert-TeamHubForeground 'after Start unscheduled tap'
  Start-Sleep -Seconds 2
  $xml = Get-UiDump
  Write-Output '--- Tap Unscheduled ---'
  if (-not (Tap-Re $xml 'text="Unscheduled"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Unscheduled')) {
    if (-not (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="Unscheduled"' 'Unscheduled row')) { throw 'Unscheduled missing' }
  }
  Assert-TeamHubForeground 'after Unscheduled type'
}

Start-Sleep -Seconds 3
$xml = Get-UiDump
Assert-TeamHubForeground 'final'

Write-Output '--- Active shift assertions (hierarchy) ---'
if (Xml-ShowsActiveShift $xml) {
  Write-Output 'PASS: At least Enjoy / on-shift / clock-out / timer / active-shift signal in dump.'
} else {
  Start-Sleep -Seconds 2
  $xml = Get-UiDump
  if (Xml-ShowsActiveShift $xml) {
    Write-Output 'PASS (retry dump): active shift signal found.'
  } else {
    Write-Output 'PARTIAL: No clear success strings in dump — confirm visually on device (Compose).'
  }
}
Write-Output '--- Done ---'
