# Enable PostgreSQL LAN access (Windows server case).
# Usage (Admin): .\scripts\db-allow-lan.ps1 -Cidr "192.168.11.0/24"
param(
    [string]$Cidr = "192.168.11.0/24"
)

Write-Host "Allowing LAN CIDR: $Cidr"

# Paths (default Postgres on Windows)
$pgConfig = (Get-Content -Path "C:\Program Files\PostgreSQL" -ErrorAction SilentlyContinue | Select-Object -First 1)
if (-not $pgConfig) {
    Write-Host "Please set PGDATA manually; Windows support is best-effort." -ForegroundColor Yellow
    exit 1
}

# TODO: Windows-specific path detection is environment-dependent; this script is mainly illustrative.
Write-Host "Windows support is minimal; prefer running on Ubuntu server with db-allow-lan.sh" -ForegroundColor Yellow
