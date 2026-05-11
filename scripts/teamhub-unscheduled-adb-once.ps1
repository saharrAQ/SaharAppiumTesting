# One-shot Team Hub unscheduled flow via adb uiautomator (no Appium).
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

Write-Output '--- Launch TH ---'
& $adb shell am start -n com.harri.hub/.launcher.compose.splash.SplashScreenActivity | Out-Null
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
Write-Output '--- Tap Start ---'
if (-not (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="Start"' 'Start chip')) {
  if (-not (Tap-Re $xml 'text="Start"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Start label')) { throw 'Start not found' }
}
Write-Output '--- Wait team list ---'
$found = $false
for ($i = 0; $i -lt 40; $i++) {
  Start-Sleep -Milliseconds 500
  $xml = Get-UiDump
  if ($xml -match 'Barbara Murray') { $found = $true; break }
}
if (-not $found) {
  for ($s = 0; $s -lt 8; $s++) {
    & $adb shell input swipe 400 900 400 500 300 | Out-Null
    Start-Sleep -Milliseconds 400
    $xml = Get-UiDump
    if ($xml -match 'Barbara Murray') { $found = $true; break }
  }
}
if (-not $found) { throw 'Barbara Murray not on screen' }
Write-Output '--- Tap Barbara ---'
if (-not (Tap-Re $xml 'text="Barbara Murray"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Barbara')) { throw 'Barbara tap failed' }
Start-Sleep -Seconds 2
$xml = Get-UiDump
Write-Output '--- PIN 1234 ---'
foreach ($d in @('1', '2', '3', '4')) {
  if (-not (Tap-Digit $xml $d)) { throw "PIN key $d missing" }
  Start-Sleep -Milliseconds 450
  $xml = Get-UiDump
}
Start-Sleep -Seconds 2
Write-Output '--- Find Start unscheduled shift ---'
$tapped = $false
for ($i = 0; $i -lt 16; $i++) {
  $xml = Get-UiDump
  if ($xml -match '(?i)enjoy your shift') { $tapped = $true; Write-Output 'Already on enjoy screen'; break }
  if (Tap-Re $xml 'text="Start unscheduled shift"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Start unscheduled') { $tapped = $true; break }
  if (Tap-Re $xml 'text="Start Unscheduled Shift"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Start Unscheduled') { $tapped = $true; break }
  if (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="[^"]*[Ss]tart\s+[Uu]nscheduled\s+[Ss]hift[^"]*"' 'Start unsched row') { $tapped = $true; break }
  Write-Output "scroll $i"
  & $adb shell input swipe 1280 1300 1280 380 320 | Out-Null
  Start-Sleep -Milliseconds 700
}
if (-not $tapped) { throw 'Start unscheduled shift not found' }
Start-Sleep -Seconds 2
$xml = Get-UiDump
Write-Output '--- Tap Unscheduled ---'
if (-not (Tap-Re $xml 'text="Unscheduled"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"' 'Unscheduled')) {
  if (-not (Tap-Re $xml 'clickable="true"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"[^>]*>\s*<node[^>]*text="Unscheduled"' 'Unscheduled row')) { throw 'Unscheduled missing' }
}
Start-Sleep -Seconds 3
$xml = Get-UiDump
Write-Output '--- Final ---'
if ($xml -match '(?i)enjoy your shift') { Write-Output 'SUCCESS: Enjoy your shift' }
elseif ($xml -match '(?i)shift timer|clock out|clock in|active shift') { Write-Output 'SUCCESS: shift home / clock UI' }
else {
  Start-Sleep -Seconds 2
  $xml = Get-UiDump
  if ($xml -match '(?i)enjoy your shift') { Write-Output 'SUCCESS: Enjoy your shift (delayed)' }
  elseif ($xml -match '(?i)shift timer|clock out') { Write-Output 'SUCCESS: clock UI (delayed)' }
  else {
    Write-Output 'INCONCLUSIVE — check tablet.'
    Write-Output ("Enjoy in dump: " + ($xml -match '(?i)enjoy'))
  }
}
