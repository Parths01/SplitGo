# ============================================================
#  SplitGo - Smart Startup Script
#  Kills any process blocking required ports, then starts all services.
#  Run from the project root:  .\start.ps1
# ============================================================

$BACKEND_PORT = 8090
$EXPO_PORT    = 8081

# -- Helper: Kill whatever is occupying a TCP port -----------
function Kill-Port {
    param([int]$Port)
    $connections = netstat -ano | Select-String ":$Port\s"
    if (-not $connections) {
        Write-Host "  Port $Port is free." -ForegroundColor Green
        return
    }
    foreach ($line in $connections) {
        # Extract PID (last column)
        $parts  = ($line -replace '\s+', ' ').Trim() -split ' '
        $procId = $parts[-1]
        if ($procId -match '^\d+$' -and $procId -ne '0') {
            $proc = Get-Process -Id $procId -ErrorAction SilentlyContinue
            if ($proc) {
                Write-Host "  Killing PID $procId ($($proc.ProcessName)) on port $Port..." -ForegroundColor Yellow
                try {
                    Stop-Process -Id $procId -Force -ErrorAction Stop
                    Write-Host "  Done." -ForegroundColor Green
                } catch {
                    Write-Host "  Could not kill PID $procId (may need admin rights). Trying taskkill..." -ForegroundColor Red
                    taskkill /PID $procId /F 2>$null
                }
            }
        }
    }
    Start-Sleep -Milliseconds 500
}

# -- Helper: Check if PostgreSQL service is running ----------
function Ensure-Postgres {
    $svc = Get-Service -Name 'postgresql-x64-17' -ErrorAction SilentlyContinue
    if (-not $svc) {
        $svc = Get-Service -Name postgresql* -ErrorAction SilentlyContinue | Select-Object -First 1
    }
    if ($svc) {
        if ($svc.Status -ne 'Running') {
            Write-Host "  Starting PostgreSQL service ($($svc.Name))..." -ForegroundColor Yellow
            Start-Service -Name $svc.Name
            Start-Sleep -Seconds 2
        }
        Write-Host "  PostgreSQL is running ($($svc.Name))." -ForegroundColor Green
    } else {
        Write-Host "  PostgreSQL service not found. Make sure PostgreSQL is installed and running." -ForegroundColor Red
    }
}

# ============================================================
Write-Host ""
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "         SplitGo - Starting Up                     " -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

# -- Step 1: Free up ports -----------------------------------
Write-Host "Step 1: Freeing ports $BACKEND_PORT and $EXPO_PORT..." -ForegroundColor Cyan
Kill-Port -Port $BACKEND_PORT
Kill-Port -Port $EXPO_PORT
Write-Host ""

# -- Step 2: Ensure PostgreSQL is running --------------------
Write-Host "Step 2: Checking PostgreSQL..." -ForegroundColor Cyan
Ensure-Postgres
Write-Host ""

# -- Step 3: Start Spring Boot backend in a new window -------
Write-Host "Step 3: Starting Spring Boot backend on port $BACKEND_PORT..." -ForegroundColor Cyan
$backendDir = Join-Path $PSScriptRoot "backend"
Start-Process powershell -ArgumentList `
    "-NoExit", "-Command", `
    "cd '$backendDir'; Write-Host 'SplitGo Backend' -ForegroundColor Cyan; mvn spring-boot:run" `
    -WindowStyle Normal
Write-Host "  Backend window opened. Waiting 15s for it to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# -- Step 4: Verify backend health ---------------------------
Write-Host "Step 4: Checking backend health..." -ForegroundColor Cyan
$maxRetries = 6
$retries    = 0
$backendUp  = $false
while ($retries -lt $maxRetries) {
    try {
        $r = Invoke-RestMethod -Uri "http://localhost:$BACKEND_PORT/api/health" -Method GET -TimeoutSec 3
        if ($r.status -eq "UP") {
            Write-Host "  Backend is UP! Status: $($r.status)" -ForegroundColor Green
            $backendUp = $true
            break
        }
    } catch {
        $retries++
        Write-Host "  Waiting... ($retries/$maxRetries)" -ForegroundColor Yellow
        Start-Sleep -Seconds 5
    }
}
if (-not $backendUp) {
    Write-Host "  WARNING: Backend did not respond after retries. Check the backend window for errors." -ForegroundColor Red
}
Write-Host ""

# -- Step 5: Start Expo mobile app in a new window -----------
Write-Host "Step 5: Starting Expo mobile app on port $EXPO_PORT..." -ForegroundColor Cyan
$mobileDir = Join-Path $PSScriptRoot "mobile"
Start-Process powershell -ArgumentList `
    "-NoExit", "-Command", `
    "cd '$mobileDir'; Write-Host 'SplitGo Mobile (Expo)' -ForegroundColor Cyan; npx expo start --clear" `
    -WindowStyle Normal
Write-Host "  Expo window opened." -ForegroundColor Green
Write-Host ""

# -- Done ----------------------------------------------------
Write-Host "====================================================" -ForegroundColor Green
Write-Host "           SplitGo is Starting!                    " -ForegroundColor Green
Write-Host "====================================================" -ForegroundColor Green
Write-Host ""
Write-Host "  Backend  -> http://localhost:$BACKEND_PORT/api/health" -ForegroundColor White
Write-Host "  Expo     -> http://localhost:$EXPO_PORT" -ForegroundColor White
Write-Host ""

$lanIp = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object {
    $_.InterfaceAlias -notmatch 'Loopback' -and
    $_.InterfaceAlias -notmatch 'vEthernet' -and
    $_.IPAddress -notmatch '^169'
} | Select-Object -First 1 -ExpandProperty IPAddress)

Write-Host "  Your PC LAN IP -> $lanIp" -ForegroundColor Cyan
Write-Host "  Expo Go (physical phone) -> http://${lanIp}:$BACKEND_PORT/api" -ForegroundColor Cyan
Write-Host "  Check mobile/.env has: EXPO_PUBLIC_API_URL=http://${lanIp}:$BACKEND_PORT/api" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Scan the QR code in the Expo window with Expo Go on your phone." -ForegroundColor Gray
Write-Host "  Or press a in the Expo window to open on Android emulator." -ForegroundColor Gray
Write-Host ""
