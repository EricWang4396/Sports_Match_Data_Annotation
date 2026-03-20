@echo off
chcp 65001 >nul
echo ========================================
echo   篮球技术统计系统 - 恢复版本
echo ========================================
echo.

set "sourceDir=d:\Trae 项目\basketball_status"
set "backupDir=d:\Trae 项目\basketball_status_versions"

REM 检查备份目录是否存在
if not exist "%backupDir%" (
    echo 错误：没有找到版本备份目录
    pause
    exit /b 1
)

echo 可用版本列表：
echo.
dir /b /ad "%backupDir%" | sort /r
echo.

set /p version="请输入要恢复的版本号（如 v2026.03.09_1430）: "

if not exist "%backupDir%\%version%" (
    echo.
    echo 错误：版本 %version% 不存在
    pause
    exit /b 1
)

echo.
echo 警告：恢复版本将覆盖当前文件！
set /p confirm="确定要恢复吗？(Y/N): "

if /i not "%confirm%"=="Y" (
    echo 已取消
    pause
    exit /b 0
)

echo.
echo 正在恢复版本 %version% ...

REM 备份当前版本（防止误操作）
for /f "tokens=2-4 delims=/ " %%a in ('date /t') do (
    set mydate=%%c%%a%%b
)
for /f "tokens=1-2 delims=/:" %%a in ('time /t') do (
    set mytime=%%a%%b
)
set mytime=%mytime: =%
set "autoBackup=auto_backup_before_restore_%mydate%_%mytime%"

mkdir "%backupDir%\%autoBackup%"
xcopy "%sourceDir%\*.html" "%backupDir%\%autoBackup%\" /Y /Q >nul 2>nul
xcopy "%sourceDir%\*.css" "%backupDir%\%autoBackup%\" /Y /Q >nul 2>nul
xcopy "%sourceDir%\*.js" "%backupDir%\%autoBackup%\" /Y /Q >nul 2>nul

echo 当前版本已自动备份到: %autoBackup%

REM 恢复指定版本
xcopy "%backupDir%\%version%\*" "%sourceDir%\" /Y /E /Q >nul

echo.
echo ========================================
echo   版本恢复成功！
echo ========================================
echo.
echo 已恢复到: %version%
echo.
pause
