import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { Cloud, Mail, Smartphone } from 'lucide-react';
import WeChatLogin from '@/components/WeChatLogin';

const Login = () => {
  const { signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'email' | 'wechat'>('email');

  // 登录表单
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // 注册表单
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupDepartment, setSignupDepartment] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signIn(loginEmail, loginPassword);
      toast.success('登录成功');
      navigate('/');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '登录失败';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await signUp(signupEmail, signupPassword, signupName, signupDepartment);
      toast.success('注册成功！请等待财务审批激活账户');
      navigate('/');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : '注册失败';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center mb-8 gap-3">
          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <Cloud className="h-7 w-7 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-foreground">云付通</h1>
            <p className="text-sm text-muted-foreground">CloudPay 企业付款审批系统</p>
          </div>
        </div>

        {loginMethod === 'email' ? (
          <>
            <Card>
              <CardHeader>
                <CardTitle>欢迎使用</CardTitle>
                <CardDescription>请登录或注册您的账户</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="login">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">登录</TabsTrigger>
                    <TabsTrigger value="signup">注册</TabsTrigger>
                  </TabsList>

                  <TabsContent value="login">
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="login-email">用户名 / 邮箱</Label>
                        <Input
                          id="login-email"
                          type="text"
                          placeholder="张三 或 your.email@company.com"
                          value={loginEmail}
                          onChange={(e) => setLoginEmail(e.target.value)}
                          required
                        />
                        <p className="text-xs text-muted-foreground">
                          可以使用注册时的姓名或邮箱登录
                        </p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="login-password">密码</Label>
                        <Input
                          id="login-password"
                          type="password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          required
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? '登录中...' : '登录'}
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="signup">
                    <form onSubmit={handleSignup} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="signup-name">真实姓名</Label>
                        <Input
                          id="signup-name"
                          placeholder="张三"
                          value={signupName}
                          onChange={(e) => setSignupName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-department">部门</Label>
                        <Input
                          id="signup-department"
                          placeholder="市场部"
                          value={signupDepartment}
                          onChange={(e) => setSignupDepartment(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-email">邮箱</Label>
                        <Input
                          id="signup-email"
                          type="email"
                          placeholder="your.email@company.com"
                          value={signupEmail}
                          onChange={(e) => setSignupEmail(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="signup-password">密码</Label>
                        <Input
                          id="signup-password"
                          type="password"
                          value={signupPassword}
                          onChange={(e) => setSignupPassword(e.target.value)}
                          required
                          minLength={6}
                        />
                      </div>
                      <Button type="submit" className="w-full" disabled={loading}>
                        {loading ? '注册中...' : '提交注册申请'}
                      </Button>
                      <p className="text-xs text-muted-foreground text-center">
                        注册后需等待财务审批激活账户
                      </p>
                    </form>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>

            {/* 微信登录入口 */}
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
          </>
        ) : (
          <div className="space-y-4">
            <WeChatLogin onBack={() => setLoginMethod('email')} />
            
            <div className="relative">
              <Separator />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="bg-background px-2 text-xs text-muted-foreground">
                  其他登录方式
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full"
              onClick={() => setLoginMethod('email')}
            >
              <Mail className="mr-2 h-4 w-4" />
              使用邮箱密码登录
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;
