# ============================================================
#  SplitGo — Stop Script
#  Kills all SplitGo processes and frees up ports.
#  Run from the project root:  .\stop.ps1
# ============================================================

$PORTS = @(8090, 8081, 8080)

Write-Host ""
Write-Host "╔══════════════════════════════════════════════╗" -ForegroundColor Red
Write-Host "║         SplitGo — Stopping All              ║" -ForegroundColor Red
Write-Host "╚══════════════════════════════════════════════╝" -ForegroundColor Red
Write-Host ""

foreach ($port in $PORTS) {
    $connections = netstat -ano | Select-String ":$port\s"
    if (-not $connections) {
        Write-Host "  Port $port — already free." -ForegroundColor Green
        continue
    }
    foreach ($line in $connections) {
        $parts = ($line -replace '\s+', ' ').Trim() -split ' '
        $pid   = $parts[-1]
        if ($pid -match '^\d+$' -and $pid -ne '0') {
            $proc = Get-Process -Id $pid -ErrorAction SilentlyContinue
            if ($proc) {
                Write-Host "  Killing PID $pid ($($proc.ProcessName)) on port $port..." -ForegroundColor Yellow
                try {
                    Stop-Process -Id $pid -Force -ErrorAction Stop
                    Write-Host "  Killed." -ForegroundColor Green
                } catch {
                    taskkill /PID $pid /F 2>$null
                    Write-Host "  Used taskkill." -ForegroundColor Yellow
                }
            }
        }
    }
}

Write-Host ""
Write-Host "  All SplitGo ports cleared." -ForegroundColor Green
Write-Host ""
