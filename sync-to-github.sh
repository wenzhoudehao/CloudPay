#!/bin/bash

# CloudPay 云付通系统 - GitHub 同步脚本
# 用途：将 Enter 平台的代码同步到 GitHub
# 使用：./sync-to-github.sh "你的提交信息"

set -e

echo "🚀 开始同步 CloudPay 到 GitHub..."

# 检查是否在 Git 仓库中
if [ ! -d ".git" ]; then
    echo "❌ 错误：当前目录不是 Git 仓库"
    echo "请先运行: git init"
    exit 1
fi

# 检查是否有远程仓库
if ! git remote get-url origin > /dev/null 2>&1; then
    echo "❌ 错误：未配置 GitHub 远程仓库"
    echo "请先运行: git remote add origin https://github.com/你的用户名/cloudpay-system.git"
    exit 1
fi

# 获取提交信息
COMMIT_MSG="${1:-Update: Sync from Enter.pro}"

echo "📝 添加所有更改..."
git add .

echo "✍️  提交更改..."
git commit -m "$COMMIT_MSG" || echo "没有新的更改"

echo "⬆️  推送到 GitHub..."
git push origin main

echo "✅ 同步完成！"
echo "🔗 查看仓库: $(git remote get-url origin)"
