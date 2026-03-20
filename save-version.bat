@echo off
chcp 65001 >nul
echo ========================================
echo   篮球技术统计系统 - 保存新版本
echo ========================================
echo.

set "sourceDir=d:\Trae 项目\basketball_status"
set "backupDir=d:\Trae 项目\basketball_status_versions"

REM 创建备份目录
if not exist "%backupDir%" mkdir "%backupDir%"

REM 获取当前日期时间
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (
    set mydate=%%c%%a%%b
)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (
    set mytime=%%a%%b
)
set mytime=%mytime: =%

REM 版本号格式：v2026.03.09_1430
set "version=v%mydate:~0,4%.%mydate:~4,2%.%mydate:~6,2%_%mytime%"
set "versionDir=%backupDir%\%version%"

echo 正在保存版本: %version%
echo.

REM 创建版本目录
mkdir "%versionDir%"

REM 复制所有文件（排除node_modules和.git）
xcopy "%sourceDir%\*.html" "%versionDir%\" /Y /Q >nul
xcopy "%sourceDir%\*.css" "%versionDir%\" /Y /Q >nul
xcopy "%sourceDir%\*.js" "%versionDir%\" /Y /Q >nul
xcopy "%sourceDir%\*.md" "%versionDir%\" /Y /Q >nul
xcopy "%sourceDir%\*.sh" "%versionDir%\" /Y /Q >nul
xcopy "%sourceDir%\*.ps1" "%versionDir%\" /Y /Q >nul
xcopy "%sourceDir%\*.bat" "%versionDir%\" /Y /Q >nul
xcopy "%sourceDir%\.gitignore" "%versionDir%\" /Y /Q >nul 2>nul

REM 创建版本说明文件
echo 版本: %version% > "%versionDir%\version-info.txt"
echo 保存时间: %date% %time% >> "%versionDir%\version-info.txt"
echo. >> "%versionDir%\version-info.txt"
echo 修改说明: >> "%versionDir%\version-info.txt"

REM 列出所有版本
echo ========================================
echo   版本保存成功！
echo ========================================
echo.
echo 版本号: %version%
echo 保存位置: %versionDir%
echo.
echo 所有版本列表:
dir /b /ad "%backupDir%" | sort /r

echo.
echo 提示: 可以在 version-info.txt 中记录本次修改内容
echo.
pause
