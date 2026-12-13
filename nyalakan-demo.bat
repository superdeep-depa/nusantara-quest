@echo off
setlocal
cd /d "%~dp0"
title Nusantara Quest - Peluncur Demo
echo ==========================================
echo    NUSANTARA QUEST - NYALAKAN DEMO
echo ==========================================
echo.

rem ---------- 1. Cek kebutuhan ----------
where node >nul 2>nul
if errorlevel 1 goto NONODE
where cloudflared >nul 2>nul
if errorlevel 1 goto NOCF
if not exist ".env" goto NOENV
if not exist "node_modules" goto NOMODULES
if not exist "matikan-demo.bat" goto NOMATIKAN

rem ---------- 2. MySQL ----------
sc query MySQL80 | find "RUNNING" >nul
if not errorlevel 1 goto MYSQLOK
echo [..] MySQL80 belum jalan, mencoba menyalakan...
net start MySQL80 >nul 2>nul
sc query MySQL80 | find "RUNNING" >nul
if errorlevel 1 goto NOMYSQL
:MYSQLOK
echo [OK] MySQL80 berjalan.

rem ---------- 3. Build ----------
echo.
if not exist "dist\index.html" goto DOBUILD
choice /c YN /t 6 /d N /m "Build ulang dulu (perlu jika kode atau suara berubah)"
if errorlevel 2 goto SKIPBUILD
:DOBUILD
echo [..] Menjalankan build...
call npm run build
if errorlevel 1 goto BUILDFAIL
:SKIPBUILD
echo [OK] Build siap.

rem ---------- 4. Bersihkan sisa proses lama ----------
call "%~dp0matikan-demo.bat" quiet

rem ---------- 5. Server ----------
echo.
echo [..] Menyalakan server (API, mabar, web)...
start "NQ-Server" /D "%~dp0." cmd /k npx concurrently "npm:server" "npm:mabar" "npm:preview"
echo [..] Menunggu server siap (maksimal 60 detik)...
powershell -NoProfile -Command "$ok=$false; for($i=0;$i -lt 60;$i++){ try{ Invoke-WebRequest -UseBasicParsing http://localhost:4173 -TimeoutSec 2 | Out-Null; $ok=$true; break } catch { Start-Sleep 1 } }; if($ok){exit 0}else{exit 1}"
if errorlevel 1 goto SERVERFAIL
echo [OK] Server siap di http://localhost:4173

rem ---------- 6. Tunnel ----------
echo.
echo [..] Membuka tunnel Cloudflare...
if exist "tunnel.log" del "tunnel.log" >nul 2>nul
start "NQ-Tunnel" /D "%~dp0." cmd /k cloudflared tunnel --logfile "%~dp0tunnel.log" --url http://localhost:4173

set "URL="
for /f "usebackq delims=" %%U in (`powershell -NoProfile -Command "$u=''; for($i=0;$i -lt 45;$i++){ if(Test-Path tunnel.log){ $t=Get-Content tunnel.log -Raw -ErrorAction SilentlyContinue; if($t -match 'https://[a-z0-9-]+\.trycloudflare\.com'){ $u=$matches[0]; break } }; Start-Sleep 1 }; $u"`) do set "URL=%%U"
if not defined URL goto NOURL

powershell -NoProfile -Command "Set-Clipboard -Value '%URL%'" >nul 2>nul
echo.
echo ==========================================
echo   DEMO ONLINE. LINK (sudah disalin ke clipboard):
echo.
echo   %URL%
echo.
echo ==========================================
echo Jangan tutup jendela NQ-Server dan NQ-Tunnel selama demo.
echo Untuk mematikan: jalankan matikan-demo.bat
echo Catatan: mabar tidak real-time lewat link ini.
echo.
pause
exit /b 0

:NOURL
echo.
echo [!] Tunnel jalan tapi link belum terbaca otomatis.
echo     Lihat link di jendela NQ-Tunnel (alamat berakhiran trycloudflare.com).
pause
exit /b 0

:NONODE
echo [X] Node.js tidak ditemukan. Pasang Node.js dulu.
goto FAIL
:NOCF
echo [X] cloudflared tidak ditemukan. Jalankan: winget install --id Cloudflare.cloudflared
echo     lalu tutup dan buka lagi jendela ini.
goto FAIL
:NOENV
echo [X] File .env tidak ada di folder ini.
goto FAIL
:NOMODULES
echo [X] Folder node_modules tidak ada. Jalankan dulu: npm install
goto FAIL
:NOMATIKAN
echo [X] File matikan-demo.bat harus ada di folder yang sama.
goto FAIL
:NOMYSQL
echo [X] MySQL80 tidak bisa dinyalakan. Buka services.msc, cari MySQL80, klik Start
echo     (atau jalankan file ini sebagai Administrator).
goto FAIL
:BUILDFAIL
echo [X] Build gagal. Lihat error di atas.
goto FAIL
:SERVERFAIL
echo [X] Server belum merespons. Lihat error di jendela NQ-Server.
goto FAIL
:FAIL
echo.
pause
exit /b 1
