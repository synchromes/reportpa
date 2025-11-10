@echo off
REM ========================================
REM Generate NEXTAUTH_SECRET (Windows)
REM ========================================

echo =========================================
echo   Generate NEXTAUTH_SECRET
echo =========================================
echo.

REM Check if Node.js is available
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo Error: Node.js tidak ditemukan
    echo.
    echo Install Node.js terlebih dahulu dari:
    echo https://nodejs.org/
    pause
    exit /b 1
)

echo Generated NEXTAUTH_SECRET:
echo.

REM Generate secret using Node.js crypto
node -e "console.log('  ' + require('crypto').randomBytes(32).toString('base64'))"

echo.
echo Copy dan paste ke file .env:
echo   NEXTAUTH_SECRET="[secret-di-atas]"
echo.
echo WARNING: Simpan secret ini di tempat yang aman!
echo WARNING: Jangan commit ke Git!
echo.

pause
