# 云付通 (CloudPay) 快速使用指南

## 技术栈说明

### 前端
- **TypeScript**: 静态类型的 JavaScript 超集
- **React 19**: 用户界面框架
- **Tailwind CSS**: 实用优先的 CSS 框架
- **Shadcn/ui**: 高质量 React 组件库
- **React Router**: 路由管理
- **React Query**: 数据获取和缓存

### 后端
- **Supabase**: 开源 Firebase 替代品
  - PostgreSQL 数据库
  - 行级安全策略 (RLS)
  - 实时订阅
  - 文件存储
  - Edge Functions (Deno/TypeScript)

### 数据库
- **PostgreSQL**: 关系型数据库
- **SQL**: 数据库查询语言

---

## 首次使用步骤

### 1. 注册第一个账户（管理员）

1. 访问系统登录页
2. 点击「注册」标签
3. 填写信息：
   ```
   真实姓名: 张财务
   部门: 财务部
   邮箱: finance@company.com
   密码: 设置一个强密码（至少6位）
   ```
4. 点击「提交注册申请」

### 2. 设置管理员权限

**重要**: 第一个注册的用户建议设为财务管理员

由于首个用户状态为"待审批"，需要通过数据库手动激活：

#### 方式一：Supabase Dashboard
1. 登录 [Supabase Dashboard](https://supabase.com/dashboard)
2. 进入项目 → Table Editor → `profiles` 表
3. 找到刚注册的用户记录
4. 修改字段：
   - `status`: 改为 `1` (激活)
   - `role`: 改为 `admin` (管理员)
5. 保存修改

#### 方式二：SQL 查询
在 Supabase SQL Editor 执行：
```sql
-- 查看所有用户
SELECT id, name, email, status, role FROM auth.users 
JOIN profiles ON auth.users.id = profiles.id;

-- 激活第一个用户并设为管理员
UPDATE profiles 
SET status = 1, role = 'admin' 
WHERE email = 'finance@company.com'; -- 替换为你的邮箱
```

### 3. 登录系统

1. 刷新登录页
2. 使用邮箱和密码登录
3. 成功进入系统主页

---

## 管理员操作指南

### 审批新用户
1. 点击导航栏「用户管理」
2. 查看状态为「待审批」的用户
3. 确认身份后点击「激活」按钮
4. 用户即可正常使用系统

### 处理付款申请
1. 点击「审批看板」查看待处理申请
2. 点击「处理申请」查看详情
3. 核对申请信息和附件
4. **完成付款**：
   - 填写 AI 识别的金额、账号等（可选）
   - 上传付款回执截图
   - 点击「确认完成」
5. **驳回申请**：
   - 切换到「驳回申请」标签
   - 填写驳回原因
   - 点击「确认驳回」

### 管理用户权限
1. 进入「用户管理」页面
2. 可以执行：
   - 激活待审批用户
   - 禁用已激活用户
   - 切换用户角色（员工/财务）

---

## 员工操作指南

### 提交付款申请

1. 点击「新建申请」
2. 填写表单：

   **费用类别**（必选）
   - 材料采购
   - 外加工
   - 发货费用
   - 行政支出
   - 其他

   **生产单号**（材料/加工/发货类别必填）
   - 从下拉列表搜索选择
   - 系统自动显示关联客户名称

   **供应商**（必填）
   - 方式一：从系统列表选择常用供应商
   - 方式二：手动填写新供应商名称

   **ERP 采购单号**（可选）
   - 手动输入作为参考依据

   **金额**（可选）
   - 填写付款金额

   **凭证附件**（可选）
   - 支持 PDF、JPG、PNG 格式
   - 可上传多个文件

   **备注说明**（可选）
   - 填写补充说明

3. 点击「提交申请」

### 查看申请进度

1. 点击「我的申请」
2. 查看所有申请记录：
   - 🟡 待处理：财务正在审核
   - 🟢 已完成：已付款，可查看回执
   - 🔴 已驳回：查看驳回原因
3. 点击「查看详情」查看完整信息

---

## 系统功能特点

### ✅ 安全可靠
- 邮箱密码登录 + 用户审批机制
- 数据库行级安全策略 (RLS)
- 文件上传病毒扫描
- 操作日志完整记录

### ✅ 数据打通
- 从 Airtable 同步生产订单
- 每笔支出关联生产单号
- 便于成本核算和项目追溯

### ✅ 高效审批
- AI 辅助识别金额和账号（预留功能）
- 结构化数据展示
- 一键完成或驳回

### ✅ 移动友好
- 响应式设计
- 支持手机访问
- 随时随地处理申请

---

## 数据管理

### 添加供应商
当前可手动填写供应商名称，未来可通过以下方式管理：

```sql
-- 在 Supabase SQL Editor 中执行
INSERT INTO suppliers (name, bank_name, bank_account, is_system_preset) 
VALUES 
  ('深圳科技公司', '工商银行', '6222021001234567890', true),
  ('广州材料供应商', '建设银行', '6227001234567890123', true);
```

### 同步 Airtable 订单
创建定时任务 Edge Function（待实现）：
```typescript
// 每日自动同步
// 或手动在 SQL Editor 执行：
INSERT INTO orders (order_id, customer_name) VALUES
  ('PO-2026-005', '新客户名称');
```

---

## 未来扩展功能

### 可选功能（需额外配置）

1. **微信扫码登录**
   - 代码已预留，需要微信开放平台认证
   - 详见 `WECHAT_SETUP.md`

2. **OCR 自动识别**
   - 接入百度/腾讯云 OCR API
   - 自动识别发票金额、账号、开户行

3. **Airtable 定时同步**
   - 创建 Cron Job Edge Function
   - 每日自动拉取最新订单数据

4. **消息通知**
   - 邮件通知：申请状态变更
   - 微信通知：关联企业微信

---

## 常见问题

### Q: 忘记密码怎么办？
A: 目前需要管理员在数据库重置或联系技术人员

### Q: 如何批量导入供应商？
A: 在 Supabase SQL Editor 执行 INSERT 语句

### Q: 文件上传失败？
A: 检查文件大小（限制50MB）和格式（PDF/JPG/PNG）

### Q: 如何导出数据报表？
A: 在 Supabase Dashboard 的 Table Editor 可导出 CSV

### Q: 能否自定义费用类别？
A: 需要修改数据库约束和前端代码

---

## 技术支持

### 查看日志
- **前端错误**: 浏览器 Console (F12)
- **后端错误**: Supabase Dashboard → Logs → Edge Functions
- **数据库错误**: Supabase Dashboard → Logs → Database

### 数据库访问
- URL: [Supabase Dashboard](https://supabase.com/dashboard)
- 所有数据表可在 Table Editor 中查看和编辑

### 开发文档
- [React 文档](https://react.dev/)
- [Supabase 文档](https://supabase.com/docs)
- [Tailwind CSS 文档](https://tailwindcss.com/docs)

---

## 快速命令参考

### 本地开发
```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 代码检查
pnpm lint

# 构建生产版本
pnpm build:prod
```

### 数据库管理
```sql
-- 查看所有用户
SELECT * FROM profiles;

-- 查看待处理申请
SELECT * FROM payment_requests WHERE status = 'pending';

-- 查看今日申请
SELECT * FROM payment_requests 
WHERE created_at::date = CURRENT_DATE;

-- 统计申请数量
SELECT status, COUNT(*) 
FROM payment_requests 
GROUP BY status;
```

---

## 系统已就绪 ✅

现在可以开始使用系统了！

1. ✅ 数据库已配置
2. ✅ 认证系统已就绪
3. ✅ 文件存储已启用
4. ✅ 示例数据已插入
5. ✅ 邮箱登录为主要方式
6. ✅ 微信登录功能已预留

祝使用愉快！🎉
