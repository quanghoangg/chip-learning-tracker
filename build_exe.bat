@echo off
title Build SiliconTrack.exe
cd /d "%~dp0"

echo [1/2] Kiem tra PyInstaller...
python -m PyInstaller --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Dang cai dat PyInstaller...
    python -m pip install --upgrade pyinstaller
    if %errorlevel% neq 0 (
        echo [Loi] Khong the cai dat PyInstaller.
        pause
        exit /b 1
    )
)

echo [2/2] Dang dong goi SiliconTrack.exe...
python -m PyInstaller ^
    --noconfirm ^
    --clean ^
    --onefile ^
    --noconsole ^
    --name SiliconTrack ^
    --icon "assets\silicontrack.ico" ^
    --add-data "index.html;." ^
    --add-data "css;css" ^
    --add-data "js;js" ^
    --distpath "." ^
    app.py

if %errorlevel% neq 0 (
    echo [Loi] Dong goi that bai!
    pause
    exit /b 1
)

echo.
echo [Thanh cong] Da tao file: %~dp0SiliconTrack.exe
pause
