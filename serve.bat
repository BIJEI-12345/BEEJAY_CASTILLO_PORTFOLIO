@echo off
cd /d "%~dp0"
echo.
echo  Portfolio folder: %CD%
echo  Open in browser: http://localhost:8080/
echo  Press Ctrl+C to stop the server.
echo.
py -m http.server 8080
if errorlevel 1 (
  echo.
  echo  If this failed, install Python or run: py --version
  pause
)
