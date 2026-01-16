# GitHub 同步完整指南

由于 Enter 平台目前不支持直接连接 GitHub，本指南帮助你建立代码同步流程。

---

## 📋 首次设置（只需做一次）

### 步骤 1：创建 GitHub 仓库

1. 访问 [GitHub](https://github.com/new)
2. 填写信息：
   ```
   仓库名: cloudpay-system
   描述: 云付通企业付款审批系统
   可见性: Private (推荐)
   不要初始化: 不勾选任何选项
   ```
3. 点击 **Create repository**
4. 记下仓库地址，例如：
   ```
   https://github.com/你的用户名/cloudpay-system.git
   ```

---

### 步骤 2：下载 Enter 项目代码

1. 在 Enter 平台打开项目
2. 点击 **Settings** → **Project settings**
3. 找到 **Download code** 按钮
4. 点击下载，保存 ZIP 文件
5. 解压到本地文件夹：
   ```
   例如: C:\Projects\cloudpay-system\
   ```

---

### 步骤 3：初始化 Git 并连接 GitHub

打开命令行（Windows: `cmd` 或 `PowerShell`），进入项目目录：

```bash
# 进入项目目录
cd C:\Projects\cloudpay-system

# 初始化 Git 仓库
git init

# 添加所有文件
git add .

# 首次提交
git commit -m "Initial commit: CloudPay 云付通系统"

# 连接到 GitHub（替换为你的仓库地址）
git remote add origin https://github.com/你的用户名/cloudpay-system.git

# 推送到 GitHub
git branch -M main
git push -u origin main
```

---

## 🔄 日常同步流程

### 方法 1：使用自动化脚本（推荐）

#### Windows 用户

1. 在 Enter 下载最新代码并解压到项目目录
2. 双击运行 `sync-to-github.bat`
3. 或者在命令行指定提交信息：
   ```cmd
   sync-to-github.bat "feat: 添加微信登录功能"
   ```

#### Mac/Linux 用户

1. 在 Enter 下载最新代码并解压到项目目录
2. 运行同步脚本：
   ```bash
   chmod +x sync-to-github.sh
   ./sync-to-github.sh "feat: 添加微信登录功能"
   ```

---

### 方法 2：手动 Git 命令

```bash
# 1. 查看更改
git status

# 2. 添加更改
git add .

# 3. 提交
git commit -m "你的提交信息"

# 4. 推送到 GitHub
git push origin main
```

---

## 📅 推荐工作流程

### 每日工作流

```
上午：
1. 在 Enter 开发和修改代码
2. 测试功能

下午/傍晚：
3. 在 Enter 点击 Download code
4. 解压覆盖本地项目文件
5. 运行同步脚本上传到 GitHub
6. 完成一天的工作 ✅
```

### 每周备份

```
每周五：
1. 下载完整代码
2. 同步到 GitHub
3. 创建一个版本标签
   git tag -a v1.0.0 -m "Version 1.0.0"
   git push origin v1.0.0
```

---

## 🔧 Git 提交信息规范

推荐使用以下格式：

```bash
# 新功能
git commit -m "feat: 添加用户名登录功能"

# Bug 修复
git commit -m "fix: 修复 DNS 解析问题"

# 文档更新
git commit -m "docs: 更新使用指南"

# 样式调整
git commit -m "style: 优化登录页面布局"

# 性能优化
git commit -m "perf: 优化数据库查询"

# 代码重构
git commit -m "refactor: 重构认证模块"
```

---

## 🎯 高级技巧

### 查看提交历史

```bash
# 查看最近 10 条提交
git log --oneline -10

# 查看某个文件的修改历史
git log --follow src/pages/Login.tsx
```

### 回退到之前的版本

```bash
# 查看历史版本
git log --oneline

# 回退到某个版本（替换为实际的 commit hash）
git checkout abc123

# 创建新分支保存当前状态
git checkout -b backup-20260114
```

### 创建分支进行实验

```bash
# 创建开发分支
git checkout -b feature/new-feature

# 完成后合并到主分支
git checkout main
git merge feature/new-feature
git push origin main
```

---

## ⚠️ 注意事项

### 不要提交敏感信息

确保 `.gitignore` 文件包含：

```gitignore
# 环境变量（包含密钥）
.env
.env.local
.env.production

# 依赖
node_modules/

# 构建产物
dist/
build/

# IDE 配置
.vscode/
.idea/
```

### 同步前检查

每次同步前：
1. ✅ 确认代码能正常运行
2. ✅ 检查是否有敏感信息
3. ✅ 写清楚提交信息

---

## 🆘 常见问题

### Q1: 提示 "fatal: not a git repository"

**A**: 需要先初始化 Git
```bash
git init
```

### Q2: 推送时要求输入用户名密码

**A**: 配置 Git 凭据
```bash
git config --global user.name "你的名字"
git config --global user.email "你的邮箱"

# 使用个人访问令牌（推荐）
# 在 GitHub: Settings → Developer settings → Personal access tokens
```

### Q3: 提示 "refusing to merge unrelated histories"

**A**: 强制合并
```bash
git pull origin main --allow-unrelated-histories
```

### Q4: 想要放弃本地修改

**A**: 重置到最新提交
```bash
git reset --hard HEAD
```

---

## 📞 需要帮助？

如果遇到问题：

1. 查看 Git 状态：`git status`
2. 查看错误信息并搜索解决方案
3. 或者联系技术支持

---

## 🎉 恭喜！

完成以上设置后，你的代码就会安全地备份在 GitHub 上了！

**记住**：定期同步，养成良好的版本控制习惯！💪
