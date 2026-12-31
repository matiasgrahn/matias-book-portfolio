# Optional configuration file outside the public web directory.
[CmdletBinding()]
param(
    [string]$EnvPath = $env:PORTFOLIO_ENV_PATH,
    [ValidateSet('Local', 'Azure', 'Preview')]
    [string]$Target
)

$ErrorActionPreference = 'Stop'
if ($EnvPath) {
    foreach ($line in Get-Content -LiteralPath $EnvPath) {
        if ($line -match '^\s*(DB_(?:SERVER|NAME|USER|PASS)_(?:LOCAL|VM))\s*=(.*)$') {
            [Environment]::SetEnvironmentVariable($Matches[1], $Matches[2].Trim().Trim('"').Trim("'"))
        }
    }
}

if (!$Target) {
    $choice = Read-Host '1: Local SQL | 2: Azure SQL via VPN | 3: Preview only'
    $Target = switch ($choice) {
        '1' { 'Local' }
        '2' { 'Azure' }
        '3' { 'Preview' }
        default { throw 'Invalid selection. No scan started.' }
    }
}
if ($Target -ne 'Preview') {
    $settings = New-Object System.Data.SqlClient.SqlConnectionStringBuilder
    if ($Target -eq 'Local') {
        if (!$env:DB_SERVER_LOCAL -or !$env:DB_NAME_LOCAL) { throw 'Missing local database settings.' }
        $settings['Data Source'] = $env:DB_SERVER_LOCAL
        $settings['Initial Catalog'] = $env:DB_NAME_LOCAL
        $settings['Integrated Security'] = $true
        $settings['TrustServerCertificate'] = $true
    } else {
        if (!$env:DB_SERVER_VM -or !$env:DB_NAME_VM -or !$env:DB_USER_VM -or !$env:DB_PASS_VM) {
            throw 'Missing VM database settings.'
        }
        $settings['Data Source'] = $env:DB_SERVER_VM
        $settings['Initial Catalog'] = $env:DB_NAME_VM
        $settings['User ID'] = $env:DB_USER_VM
        $settings['Password'] = $env:DB_PASS_VM
        $settings['Encrypt'] = $true
    }
}

# Report only the outcome of each check in the portfolio.
$drive = Get-CimInstance Win32_LogicalDisk -Filter "DeviceID='C:'"
if (!$drive.Size -or $null -eq $drive.FreeSpace) { throw 'Storage information unavailable.' }
$totalGB = [math]::Round($drive.Size / 1GB, 1)
$freeGB = [math]::Round($drive.FreeSpace / 1GB, 1)
$freePercent = [math]::Round(100 * $drive.FreeSpace / $drive.Size, 1)
$storage = if ($freeGB -lt 20) { 'Review' } else { 'OK' }

# A failed ping does not prove that the machine is offline.
$network = 'Unknown'
try {
    $network = 'No reply'
    foreach ($address in '8.8.8.8', '1.1.1.1') {
        if (Test-Connection -ComputerName $address -Count 1 -Quiet -ErrorAction SilentlyContinue) {
            $network = 'Connected'
            break
        }
    }
} catch { $network = 'Unknown' }

$updates = 'Unknown'
try {
    $session = New-Object -ComObject Microsoft.Update.Session
    $pending = $session.CreateUpdateSearcher().Search("IsInstalled=0 and Type='Software' and IsHidden=0")
    # Windows Update result code 2 means the search completed successfully.
    if ($pending.ResultCode -eq 2) { $updates = "$($pending.Updates.Count) kpl" }
} catch { $updates = 'Unknown' }

$requiredApps = @('Visual Studio Code', 'Node.js', 'Git', 'Microsoft SQL Server')
$software = 'Unknown'
$apps = @()
try {
    $apps = @(Get-ItemProperty 'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*' |
        Where-Object DisplayName | Select-Object DisplayName, DisplayVersion | Sort-Object DisplayName)
    $software = 'OK'
    foreach ($name in $requiredApps) {
        if (!($apps.DisplayName -like "*$name*")) { $software = 'Missing Components'; break }
    }
} catch { $software = 'Unknown' }

if ($Target -eq 'Preview') {
    # No identifiers, database writes or files in preview mode.
    $updateCheck = if ($updates -eq 'Unknown') { 'Unknown' } elseif ($updates -eq '0 kpl') { 'OK' } else { 'Review' }
    [pscustomobject]@{ Storage = $storage; Updates = $updateCheck; Network = $network; Software = $software }
    return
}

# Existing private inventory for SQL only. Never copy these rows into the web build.
$os = Get-CimInstance Win32_OperatingSystem
$uptime = (Get-Date) - $os.LastBootUpTime
$deviceId = (Get-CimInstance Win32_Bios).SerialNumber
$idType = 'BIOS'
if (!$deviceId -or $deviceId -match 'Default String|System Serial Number') {
    $deviceId = (Get-CimInstance Win32_ComputerSystemProduct).UUID
    $idType = 'UUID'
}
$ip = Get-NetIPAddress -InterfaceAlias 'Ethernet*' -AddressFamily IPv4 -ErrorAction SilentlyContinue |
    Select-Object -First 1 -ExpandProperty IPAddress

$connection = New-Object System.Data.SqlClient.SqlConnection
$connection.ConnectionString = $settings.ConnectionString
try {
    $connection.Open()
    $cmd = $connection.CreateCommand()
    $cmd.CommandText = 'SELECT TOP 1 Levytila FROM SystemDiagnostics WHERE ComputerName = @host ORDER BY ID DESC'
    [void]$cmd.Parameters.AddWithValue('@host', $env:COMPUTERNAME)
    $previous = $cmd.ExecuteScalar()
    $trend = 'Unknown'
    if ($null -ne $previous -and $previous -isnot [DBNull]) {
        $trend = if ($freeGB -lt $previous) { 'Laskussa' } elseif ($freeGB -gt $previous) { 'Kasvussa' } else { 'Ennallaan' }
    }

    $cmd.CommandText = @'
INSERT INTO SystemDiagnostics
    (ComputerName, Suoritin, UptimeDays, OSVersion, NetworkStatus, IP, Levytila,
     Paivitykset, Trendi, Sarjanumero, Tunnistetyyppi, OhjelmatJSON, SoftwareHealth)
VALUES
    (@host, @cpu, @days, @os, @network, @ip, @disk,
     @updates, @trend, @serial, @kind, @apps, @software)
'@
    $values = @{
        cpu = $env:PROCESSOR_ARCHITECTURE; days = $uptime.Days; os = $os.Caption
        network = $network; ip = [string]$ip; disk = [decimal]$freeGB; updates = $updates
        trend = $trend; serial = [string]$deviceId; kind = $idType
        apps = (ConvertTo-Json -InputObject $apps -Compress); software = $software
    }
    foreach ($field in $values.GetEnumerator()) {
        [void]$cmd.Parameters.AddWithValue('@' + $field.Key, $field.Value)
    }
    [void]$cmd.ExecuteNonQuery()
} catch {
    throw 'Diagnostics could not be saved. Check database access and schema locally.'
} finally {
    $connection.Dispose()
}

# Private local dashboard export, never under public/ or dist/.
$folder = Join-Path $env:LOCALAPPDATA 'MatiasPortfolio'
[void](New-Item -ItemType Directory -Force -Path $folder)
[pscustomobject]@{
    Pvm = Get-Date -Format 'dd.MM.yyyy HH:mm'
    Kone = $env:COMPUTERNAME
    Status = $network
    Levy = "$freeGB GB"
    TotalGB = $totalGB
    FreePercent = $freePercent
    UsedPercent = 100 - $freePercent
    Trendi = $trend
    Paivitykset = $updates
} | ConvertTo-Json | Out-File -LiteralPath (Join-Path $folder 'status.json') -Encoding utf8 -Force
Write-Host 'Diagnostics saved.'
