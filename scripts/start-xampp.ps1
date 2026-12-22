param([switch]$BuildOnly)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
Set-Location -LiteralPath $root
$logs = Join-Path $root '.private\xampp-local'
$apache = 'C:\xampp\apache\bin\httpd.exe'
$conf = Join-Path $root 'deploy\xampp-local.conf'
$url = 'http://localhost:8080'
$env:SITE_URL = $url
$env:AUTH_URL = $url
$env:NGO_DEMO = 'false'
$env:NEXT_TELEMETRY_DISABLED = '1'
if ($BuildOnly) {
    & npm.cmd run build
    exit $LASTEXITCODE
}
New-Item -ItemType Directory -Force -Path "$logs\empty" | Out-Null
& $apache -t -f $conf
if ($LASTEXITCODE) { throw 'Apache configuration check failed.' }
function Test-NgoPort([int]$Port) {
    $client = New-Object Net.Sockets.TcpClient
    try { $client.Connect('127.0.0.1',$Port); return $true }
    catch { return $false }
    finally { $client.Dispose() }
}
if (!(Test-NgoPort 5432)) { throw 'Start the PostgreSQL service first.' }
if (Test-NgoPort 8080) {
    if ((Invoke-WebRequest "$url/en/media/newsletters" -UseBasicParsing).Content.Contains('journal-card')) {
        Write-Output "NGO is already running at $url/en"
        exit 0
    }
    throw 'Port 8080 is already in use.'
}
if (Test-NgoPort 3000) { throw 'Port 3000 is occupied. Stop the other Next.js preview before starting this server.' }
if (!(Test-Path .next\BUILD_ID)) { throw 'Run npm.cmd run build:xampp first.' }
$node = Start-Process -FilePath (Get-Command node.exe).Source -ArgumentList 'node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3000' -WorkingDirectory $root -PassThru -WindowStyle Hidden -RedirectStandardOutput "$logs\next.log" -RedirectStandardError "$logs\next-error.log"
try {
    for ($i=0; $i -lt 240; $i++) {
        if ($node.HasExited) { throw "Next.js exited. See $logs\next-error.log" }
        if (Test-NgoPort 3000) { break }
        Start-Sleep -Milliseconds 500
    }
    if (!(Test-NgoPort 3000)) { throw 'Next.js startup timed out.' }
    $web = Start-Process -FilePath $apache -ArgumentList "-f $conf" -WorkingDirectory $root -PassThru -WindowStyle Hidden -RedirectStandardError "$logs\startup.log"
    for ($i=0; $i -lt 240; $i++) {
        if ($web.HasExited) { throw "Apache exited. See $logs\startup.log and apache.log" }
        if (Test-NgoPort 8080) { break }
        Start-Sleep -Milliseconds 500
    }
    if (!(Test-NgoPort 8080)) { throw 'Apache startup timed out.' }
    Write-Output "NGO is running at $url/en"
    Write-Output 'Keep this window open. Press Ctrl+C here to stop the local website.'
    while (!$web.HasExited -and !$node.HasExited) { Start-Sleep -Seconds 2 }
} finally {
    if ($web -and !$web.HasExited) { & $apache -f $conf -k shutdown }
    if (!$node.HasExited) { Stop-Process -InputObject $node -Force }
}
