@echo off
chcp 65001 > nul
setlocal enabledelayedexpansion
echo 正在同步到GitHub...

echo 1. 检查Git状态...
git status

if errorlevel 1 (
    echo 错误: Git命令执行失败，请确保Git已安装并在PATH中
    pause
    exit /b 1
)

for /f %%i in ('git rev-parse --abbrev-ref HEAD') do set BRANCH=%%i

if "%BRANCH%"=="" (
    echo 错误: 无法识别当前分支
    pause
    exit /b 1
)

echo 当前分支: %BRANCH%
echo 2. 添加所有更改...
git add -A

if errorlevel 1 (
    echo 错误: 添加文件失败
    pause
    exit /b 1
)

if "%~1"=="" (
    set COMMIT_MSG=chore: sync %date% %time%
) else (
    set COMMIT_MSG=%*
)

git diff --cached --quiet
if not errorlevel 1 (
    echo 3. 提交更改...
    git commit -m "!COMMIT_MSG!"
    if errorlevel 1 (
        echo 错误: 提交失败
        pause
        exit /b 1
    )
) else (
    echo 3. 没有可提交的变更，跳过提交
)

echo 4. 推送到GitHub...
git push -u origin %BRANCH%

if errorlevel 1 (
    echo 错误: 推送失败，请检查网络连接和GitHub权限
    pause
    exit /b 1
)

echo 同步成功！
pause
