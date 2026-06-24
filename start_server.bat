@echo off
echo ========================================================
echo Aurelia - Batch Wedding Invitation Generator Local Server
echo ========================================================
echo.
echo Browsers restrict saving images from a Canvas when loading
echo local files directly via file:// (CORS restrictions).
echo Running a light local server solves this.
echo.

:: Check for Python
where python >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo Python detected! Starting Python local HTTP server...
    echo Open your browser to: http://localhost:8000
    echo.
    start http://localhost:8000
    python -m http.server 8000
    goto end
)

:: Check for Node.js / npx
where npx >nul 2>nul
if %ERRORLEVEL% equ 0 (
    echo Node.js / npx detected! Starting local server via npx...
    echo.
    start http://localhost:3000
    npx -y serve -p 3000
    goto end
)

:: Fallback: launch file directly
echo Python or Node.js were not found on this machine.
echo Launching index.html directly in your default browser...
echo (Note: Custom template uploads will work, but the default template
echo  export might be blocked by browser security restrictions.)
echo.
pause
start index.html

:end
pause
