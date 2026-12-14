@echo off
title SiliconTrack Desktop
cd /d "%~dp0"

where pythonw >nul 2>&1
if %errorlevel%==0 (
    start "" pythonw "%~dp0app.py"
    exit /b 0
)

where python >nul 2>&1
if %errorlevel%==0 (
    start "" /B python "%~dp0app.py"
    exit /b 0
)

echo [Loi] Khong tim thay Python 3 tren may. Vui long cai Python 3 tu https://www.python.org
pause
exit /b 1
