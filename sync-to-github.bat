@echo off
REM CloudPay 云付通系统 - GitHub 同步脚本 (Windows)
REM 用途：将 Enter 平台的代码同步到 GitHub
REM 使用：sync-to-github.bat "你的提交信息"

echo 🚀 开始同步 CloudPay 到 GitHub...

REM 检查是否在 Git 仓库中
if not exist ".git" (
    echo ❌ 错误：当前目录不是 Git 仓库
    echo 请先运行: git init
    exit /b 1
)

REM 获取提交信息
set COMMIT_MSG=%~1
if "%COMMIT_MSG%"=="" set COMMIT_MSG=Update: Sync from Enter.pro

echo 📝 添加所有更改...
git add .

echo ✍️  提交更改...
git commit -m "%COMMIT_MSG%" 2>nul || echo 没有新的更改

echo ⬆️  推送到 GitHub...
git push origin main

echo ✅ 同步完成！
echo 🔗 查看你的 GitHub 仓库

pause
