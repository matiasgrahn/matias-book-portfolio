# Windows PowerShell 5.1 or later. No changes to the backend or Python project.
[CmdletBinding()]
param(
    [string]$BackendDir,
    [string]$PythonDir,
    [switch]$CheckOnly
)

$ErrorActionPreference = 'Stop'
if (!$BackendDir) { $BackendDir = Join-Path $PSScriptRoot '..\matiasgrahn.github.io\backend' }
if (!$PythonDir) { $PythonDir = Join-Path $PSScriptRoot '..\..\Python testiä\modbus-logger-python' }
$loggerProcess = $null
$started = [System.Collections.Generic.List[System.Diagnostics.Process]]::new()
$site = 'http://127.0.0.1:5173/matias-book-portfolio/'
$api = 'http://127.0.0.1:3000/api/modbus'

function Get-PortfolioListener([int]$Port) {
    Get-NetTCPConnection -LocalPort $Port -State Listen -ErrorAction SilentlyContinue |
        Where-Object { $_.LocalAddress -in '127.0.0.1', '0.0.0.0', '::' } |
        Select-Object -First 1
}

function Start-PortfolioProcess([string]$Name, [string]$Program, [string]$Arguments, [string]$Folder) {
    $process = Start-Process -FilePath $Program -ArgumentList $Arguments -WorkingDirectory $Folder -WindowStyle Hidden -PassThru
    $started.Add($process)
    Write-Host "[started] $Name (PID $($process.Id))"
    return $process
}

function Start-PortfolioServer([string]$Name, [int]$Port, [string]$Program, [string]$Arguments, [string]$Folder) {
    if (Get-PortfolioListener $Port) {
        Write-Host "[running] $Name on port $Port"
        return
    }
    $process = Start-PortfolioProcess $Name $Program $Arguments $Folder
    $deadline = (Get-Date).AddSeconds(18)
    do {
        Start-Sleep -Milliseconds 400
        if ($process.HasExited) { throw "$Name stopped during startup. Check $Folder." }
        if (Get-PortfolioListener $Port) { return }
    } while ((Get-Date) -lt $deadline)
    throw "$Name did not start on port $Port."
}

function Get-PortfolioSampleId {
    $samples = Invoke-RestMethod -Uri $api -TimeoutSec 10
    if ($null -ne $samples -and $samples.Count -gt 0) {
        if ($null -eq $samples[-1].Aikaleima -or $null -eq $samples[-1].Lampotila) {
            throw 'Unexpected Modbus response on port 3000.'
        }
        return $samples[-1].ID
    }
}

try {
    $node = (Get-Command node.exe).Source
    $BackendDir = (Resolve-Path -LiteralPath $BackendDir).Path
    $PythonDir = (Resolve-Path -LiteralPath $PythonDir).Path
    $python = Join-Path $PythonDir 'venv\Scripts\python.exe'
    foreach ($path in @(
        $python
        (Join-Path $PythonDir 'logger.py')
        (Join-Path $PythonDir 'modbus_slave_simulator.py')
        (Join-Path $BackendDir 'server.js')
        (Join-Path $PSScriptRoot 'local-backend.cjs')
        (Join-Path $PSScriptRoot 'node_modules\vite\bin\vite.js')
    )) {
        if (!(Test-Path -LiteralPath $path -PathType Leaf)) { throw "Missing file: $path" }
    }
    if ((Get-Service -Name 'MSSQL$SQLEXPRESS').Status -ne 'Running') {
        throw 'Start the SQLEXPRESS service first.'
    }
    Write-Host '[running] SQL Server Express'
    $pythonProcesses = Get-CimInstance Win32_Process -Filter "Name='python.exe' OR Name='pythonw.exe'"
    $logger = $pythonProcesses | Where-Object { $_.CommandLine -match '\blogger\.py\b' }
    $listener = Get-PortfolioListener 5020
    # The logger writes registers: never reuse an unrelated device or service.
    if ($listener -and !($pythonProcesses | Where-Object {
        $_.ProcessId -eq $listener.OwningProcess -and $_.CommandLine -match '\bmodbus_slave_simulator\b'
    })) { throw 'Port 5020 is occupied by an unrecognized service. Logger not started.' }

    if ($CheckOnly) {
        foreach ($port in 3000, 5020, 5173) {
            $state = if (Get-PortfolioListener $port) { 'listening' } else { 'available to start' }
            Write-Host "Port $port : $state"
        }
        Write-Host "Logger running: $([bool]$logger)"
        return
    }

    # Keep the original backend intact and expose only the book's local routes.
    $serverArgs = '"' + (Join-Path $PSScriptRoot 'local-backend.cjs') + '"'
    Start-PortfolioServer 'Backend' 3000 $node $serverArgs $BackendDir
    $previousId = Get-PortfolioSampleId
    Start-PortfolioServer 'Vite' 5173 $node 'node_modules\vite\bin\vite.js --host 127.0.0.1 --port 5173 --strictPort' $PSScriptRoot
    $page = Invoke-WebRequest -UseBasicParsing -Uri $site -TimeoutSec 10
    if ($page.Content -notmatch 'Matias Grahn') { throw 'Port 5173 is serving another site.' }
    Start-PortfolioServer 'Modbus simulator' 5020 $python '-B -c "import modbus_slave_simulator as sim; sim.HOST=''127.0.0.1''; sim.main()"' $PythonDir
    if ($logger) {
        Write-Host '[running] Python logger detected; not starting a second one.'
    } else {
        # Supply menu option 1 (local SQL), and override the Modbus target in this child only.
        $loggerArgs = '-B -c "import io,os,runpy,sys; os.environ.update(SERVER_IP=''127.0.0.1'',SERVER_PORT=''5020''); sys.stdin=io.StringIO(''1\n''); runpy.run_path(''logger.py'',run_name=''__main__'')"'
        $loggerProcess = Start-PortfolioProcess 'Python logger (local SQL + CSV)' $python $loggerArgs $PythonDir
    }
    Write-Host "Open $site"
    Write-Host 'Page 05 > Open monitor > Live SQL'
    $deadline = (Get-Date).AddSeconds(15)
    do {
        Start-Sleep -Seconds 2
        if ($loggerProcess -and $loggerProcess.HasExited) { throw 'Python logger exited. Check its local settings.' }
        $latestId = Get-PortfolioSampleId
    } while ($latestId -eq $previousId -and (Get-Date) -lt $deadline)
    if ($latestId -ne $previousId) { Write-Host '[OK] New Modbus data received.' }
    else { Write-Warning 'No new readings yet. Check the logger and local database selection.' }

    if ($started.Count) { [void](Read-Host 'Leave this window open. Press Enter to stop only the services started here') }
} finally {
    # The Windows venv launcher also owns a Python child process.
    for ($i = $started.Count - 1; $i -ge 0; $i--) {
        $process = $started[$i]
        if (!$process.HasExited) {
            & taskkill.exe /PID $process.Id /T /F | Out-Null
        }
        $process.Dispose()
    }
}
