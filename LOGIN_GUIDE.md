# 登录功能使用指南

## 当前支持的登录方式

系统现在支持多种灵活的登录方式：

### ✅ 方式一：姓名登录（推荐）
```
用户名: 张三
密码: ******
```
直接输入注册时填写的**真实姓名**即可登录。

### ✅ 方式二：邮箱登录
```
邮箱: zhangsan@company.com
密码: ******
```
使用注册时的完整邮箱地址登录。

### 🔄 方式三：微信扫码登录（可选）
需要配置微信开放平台，详见下文。

---

## 如何启用微信扫码登录

微信登录功能已完整开发，只需取消代码注释即可启用。

### 步骤 1: 取消前端注释

#### 1.1 显示微信登录按钮

**文件**: `src/pages/Login.tsx`（约第 165 行）

**当前状态**（已注释）:
```typescript
{/* 微信登录入口 - 暂时隐藏，需要时可取消注释 */}
/* 
<div className="relative mt-6">
  <Separator />
  <div className="absolute inset-0 flex items-center justify-center">
    <span className="bg-background px-2 text-xs text-muted-foreground">
      其他登录方式
    </span>
  </div>
</div>

<Button
  variant="outline"
  className="w-full mt-4"
  onClick={() => setLoginMethod('wechat')}
>
  <Smartphone className="mr-2 h-4 w-4" />
  使用微信扫码登录
</Button>
*/
```

**取消注释后**（删除 `/* */` 和开头的 `{/* ... */}`）:
```typescript
<div className="relative mt-6">
  <Separator />
  <div className="absolute inset-0 flex items-center justify-center">
    <span className="bg-background px-2 text-xs text-muted-foreground">
      其他登录方式
    </span>
  </div>
</div>

<Button
  variant="outline"
  className="w-full mt-4"
  onClick={() => setLoginMethod('wechat')}
>
  <Smartphone className="mr-2 h-4 w-4" />
  使用微信扫码登录
</Button>
```

#### 1.2 显示微信配置菜单（管理员可见）

**文件**: `src/components/Layout.tsx`（约第 27 行）

**当前状态**:
```typescript
const navItems = [
  { path: '/', label: '我的申请', icon: FileText, show: true },
  { path: '/new-request', label: '新建申请', icon: Plus, show: true },
  { path: '/admin/dashboard', label: '审批看板', icon: LayoutDashboard, show: isAdmin },
  { path: '/admin/users', label: '用户管理', icon: Users, show: isAdmin },
  // 微信配置暂时隐藏，需要时取消注释
  // { path: '/admin/wechat-config', label: '微信配置', icon: Settings, show: isAdmin },
];
```

**取消注释后**:
```typescript
const navItems = [
  { path: '/', label: '我的申请', icon: FileText, show: true },
  { path: '/new-request', label: '新建申请', icon: Plus, show: true },
  { path: '/admin/dashboard', label: '审批看板', icon: LayoutDashboard, show: isAdmin },
  { path: '/admin/users', label: '用户管理', icon: Users, show: isAdmin },
  { path: '/admin/wechat-config', label: '微信配置', icon: Settings, show: isAdmin },
];
```

### 步骤 2: 配置微信开放平台

详细步骤请查看 `WECHAT_SETUP.md` 文件。

简要流程：
1. 在[微信开放平台](https://open.weixin.qq.com/)注册账号
2. 创建网站应用并等待审核
3. 获取 AppID 和 AppSecret
4. 在 Supabase Dashboard 配置密钥

### 步骤 3: 测试微信登录

1. 刷新登录页面
2. 点击「使用微信扫码登录」
3. 使用微信扫码
4. 首次登录需补充姓名和部门信息

---

## 登录逻辑详解

### 用户名/邮箱自动识别

系统会智能判断用户输入：

```javascript
输入包含 @ → 识别为邮箱 → 直接登录
输入不包含 @ → 识别为姓名 → 查询数据库 → 找到对应邮箱 → 登录
```

### 数据库查询流程

```sql
-- 当用户输入"张三"时，系统执行：
SELECT email FROM profiles 
WHERE username = '张三' OR name = '张三'
LIMIT 1;

-- 查到邮箱后使用邮箱登录
```

### 安全性说明

- ✅ 密码通过 Supabase Auth 加密存储
- ✅ 姓名查询限制在已激活用户范围
- ✅ 登录失败会隐藏具体错误原因（防止枚举攻击）
- ✅ 支持行级安全策略 (RLS)

---

## 用户名冲突处理

### 如果多个用户同名怎么办？

**现状**: 系统通过 `name` 字段查询，如果有多个"张三"，会返回第一个匹配的用户。

**解决方案**:

#### 方案一：使用唯一用户名（推荐）

数据库已预留 `username` 字段，可在注册时要求设置唯一用户名：

```typescript
// 在注册时添加 username 输入框
<Input placeholder="设置登录用户名（唯一）" />
```

修改注册逻辑：
```sql
-- 数据库自动检查 username 唯一性
UPDATE profiles SET username = '唯一用户名' WHERE id = 'user_id';
```

#### 方案二：使用员工工号

如果公司有员工工号系统：
```typescript
// 注册时录入工号
<Input placeholder="员工工号" />

// 登录时使用工号
username.eq.${input} → 员工工号查询
```

#### 方案三：提示用户使用邮箱

如果姓名重复，提示用户：
```
"检测到多个同名用户，请使用邮箱登录以确保安全"
```

---

## 常见问题

### Q1: 用姓名登录失败？
**原因**: 
- 姓名拼写错误
- 数据库中没有该姓名
- 账户未激活

**解决**: 改用邮箱登录，或联系管理员确认账户状态

### Q2: 忘记注册时的邮箱？
**解决**: 
- 联系管理员在后台查询
- 或使用姓名登录

### Q3: 想修改登录用户名？
**解决**: 
管理员在 Supabase Dashboard 修改 `profiles` 表的 `username` 字段

### Q4: 微信登录和邮箱登录是同一个账户吗？
**回答**: 
不是。微信登录会创建独立的账户（使用虚拟邮箱）。如需关联，需要后台手动合并。

---

## 代码架构说明

### 关键文件

| 文件路径 | 功能 | 语言 |
|---------|------|------|
| `src/pages/Login.tsx` | 登录界面 | TypeScript/React |
| `src/contexts/AuthContext.tsx` | 登录逻辑 | TypeScript |
| `src/components/WeChatLogin.tsx` | 微信登录组件 | TypeScript/React |
| `supabase/functions/wechat-auth/index.ts` | 微信登录后端 | TypeScript/Deno |
| `supabase/migrations/*.sql` | 数据库结构 | SQL |

### 登录流程图

```
用户输入用户名/邮箱 + 密码
        ↓
AuthContext.signIn() 判断输入类型
        ↓
    包含 @ ?
   ↙         ↘
 是           否
 ↓             ↓
直接登录   查询 profiles 表
             ↓
         找到对应邮箱
             ↓
         使用邮箱登录
             ↓
       Supabase Auth 验证
             ↓
         登录成功/失败
```

---

## 未来扩展建议

### 1. 添加"记住我"功能
```typescript
// 保存用户名到 localStorage
localStorage.setItem('lastUsername', username);
```

### 2. 支持手机号登录
```sql
ALTER TABLE profiles ADD COLUMN phone TEXT UNIQUE;
```

### 3. 多因素认证 (MFA)
```typescript
// 集成 Supabase MFA
supabase.auth.mfa.enroll();
```

### 4. 单点登录 (SSO)
```typescript
// 集成企业 AD/LDAP
supabase.auth.signInWithSSO();
```

---

## 技术支持

遇到登录问题？检查以下内容：

1. **浏览器控制台** (F12) - 查看前端错误
2. **Supabase Dashboard → Logs** - 查看后端日志
3. **数据库查询**:
   ```sql
   -- 检查用户状态
   SELECT name, email, status, role FROM profiles WHERE name = '用户名';
   ```

如需帮助，请提供：
- 错误截图
- 浏览器控制台错误信息
- 使用的登录方式（姓名/邮箱/微信）
