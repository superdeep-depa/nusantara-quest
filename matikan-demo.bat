@echo off
setlocal
cd /d "%~dp0"

rem Hentikan proses Node milik project ini (server, mabar, preview)
powershell -NoProfile -Command "$d='%~dp0'; Get-CimInstance Win32_Process | Where-Object { $_.Name -eq 'node.exe' -and $_.CommandLine -and $_.CommandLine.IndexOf($d,[StringComparison]::OrdinalIgnoreCase) -ge 0 } | ForEach-Object { taskkill /PID $_.ProcessId /T /F | Out-Null }" >nul 2>nul

rem Cadangan: proses node yang masih memakai port server
powershell -NoProfile -Command "foreach($p in 3001,3002,4173){ Get-NetTCPConnection -LocalPort $p -State Listen -ErrorAction SilentlyContinue | ForEach-Object { $pr=Get-Process -Id $_.OwningProcess -ErrorAction SilentlyContinue; if($pr -and $pr.ProcessName -eq 'node'){ taskkill /PID $_.OwningProcess /T /F | Out-Null } } }" >nul 2>nul

rem Hentikan tunnel
taskkill /IM cloudflared.exe /F >nul 2>nul

if "%~1"=="quiet" exit /b 0
echo.
echo [OK] Server dan tunnel dihentikan.
echo Tutup jendela NQ-Server dan NQ-Tunnel yang masih terbuka (bila ada).
echo.
pause
exit /b 0
