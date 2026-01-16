import { useState, useEffect } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { supabase } from '@/integrations/supabase/client';
import { 
  CheckCircle2, 
  XCircle, 
  Smartphone, 
  ExternalLink,
  Info,
  AlertTriangle,
  RefreshCw
} from 'lucide-react';

const WeChatConfig = () => {
  const [configStatus, setConfigStatus] = useState<{
    isConfigured: boolean;
    isDevelopmentMode: boolean;
    message?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkConfig();
  }, []);

  const checkConfig = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('wechat-auth', {
        body: { action: 'generate_qr' },
      });

      if (error) {
        setConfigStatus({
          isConfigured: false,
          isDevelopmentMode: true,
          message: '无法连接到微信登录服务',
        });
      } else {
        setConfigStatus({
          isConfigured: !data.isDevelopmentMode,
          isDevelopmentMode: data.isDevelopmentMode || false,
          message: data.message,
        });
      }
    } catch (error) {
      console.error('检查配置失败:', error);
      setConfigStatus({
        isConfigured: false,
        isDevelopmentMode: true,
        message: '检查配置失败',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6 max-w-4xl">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">微信登录配置</h1>
            <p className="text-muted-foreground mt-1">配置企业微信扫码登录</p>
          </div>
          <Button variant="outline" size="sm" onClick={checkConfig} disabled={loading}>
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            刷新状态
          </Button>
        </div>

        {/* 配置状态卡片 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Smartphone className="h-5 w-5" />
                  配置状态
                </CardTitle>
                <CardDescription>当前微信登录功能状态</CardDescription>
              </div>
              {configStatus && (
                <Badge variant={configStatus.isConfigured ? 'default' : 'secondary'}>
                  {configStatus.isConfigured ? (
                    <><CheckCircle2 className="h-3 w-3 mr-1" />已配置</>
                  ) : (
                    <><XCircle className="h-3 w-3 mr-1" />未配置</>
                  )}
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {loading ? (
              <div className="text-center py-8 text-muted-foreground">
                检查配置中...
              </div>
            ) : configStatus?.isConfigured ? (
              <Alert>
                <CheckCircle2 className="h-4 w-4" />
                <AlertTitle>微信登录已启用</AlertTitle>
                <AlertDescription>
                  系统已成功配置微信开放平台密钥，用户可以使用微信扫码登录。
                </AlertDescription>
              </Alert>
            ) : (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>开发模式</AlertTitle>
                <AlertDescription>
                  {configStatus?.message || '需要配置微信 AppID 和 AppSecret 才能启用真实登录功能'}
                </AlertDescription>
              </Alert>
            )}

            <Separator />

            <div className="space-y-3">
              <h3 className="font-semibold text-sm">所需配置项</h3>
              <div className="grid gap-2">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium text-sm">WECHAT_APP_ID</p>
                    <p className="text-xs text-muted-foreground">微信开放平台应用ID</p>
                  </div>
                  <Badge variant={configStatus?.isConfigured ? 'default' : 'outline'}>
                    {configStatus?.isConfigured ? '已配置' : '未配置'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <p className="font-medium text-sm">WECHAT_APP_SECRET</p>
                    <p className="text-xs text-muted-foreground">微信开放平台应用密钥</p>
                  </div>
                  <Badge variant={configStatus?.isConfigured ? 'default' : 'outline'}>
                    {configStatus?.isConfigured ? '已配置' : '未配置'}
                  </Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 配置指南 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" />
              配置指南
            </CardTitle>
            <CardDescription>按照以下步骤配置微信登录</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                  1
                </div>
                <div>
                  <h4 className="font-semibold mb-1">申请微信开放平台账号</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    前往微信开放平台注册账号并创建网站应用
                  </p>
                  <Button variant="outline" size="sm" asChild>
                    <a href="https://open.weixin.qq.com/" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      访问微信开放平台
                    </a>
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                  2
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">创建网站应用</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    在微信开放平台创建网站应用，填写应用信息
                  </p>
                  <div className="bg-muted p-3 rounded-md text-sm space-y-1">
                    <p><span className="font-medium">授权回调域:</span> 配置您的 Supabase 域名</p>
                    <code className="text-xs bg-background px-2 py-1 rounded">
                      your-project.supabase.co/functions/v1/wechat-auth/callback
                    </code>
                  </div>
                </div>
              </div>

              <Separator />

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                  3
                </div>
                <div>
                  <h4 className="font-semibold mb-1">获取密钥信息</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    应用审核通过后，获取 AppID 和 AppSecret
                  </p>
                </div>
              </div>

              <Separator />

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                  4
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold mb-1">配置 Supabase 密钥</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    在 Supabase 控制台配置密钥
                  </p>
                  <div className="bg-muted p-3 rounded-md text-sm space-y-2">
                    <p>进入 Supabase Dashboard → Settings → Edge Functions → Secrets</p>
                    <p className="font-mono text-xs">
                      WECHAT_APP_ID = 您的AppID<br/>
                      WECHAT_APP_SECRET = 您的AppSecret
                    </p>
                  </div>
                  <Button variant="outline" size="sm" className="mt-2" asChild>
                    <a href="https://supabase.com/dashboard" target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      打开 Supabase Dashboard
                    </a>
                  </Button>
                </div>
              </div>

              <Separator />

              <div className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                  5
                </div>
                <div>
                  <h4 className="font-semibold mb-1">测试登录功能</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    配置完成后，访问登录页面测试微信扫码登录
                  </p>
                  <Button variant="default" size="sm" asChild>
                    <a href="/login">
                      前往登录页面测试
                    </a>
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 功能说明 */}
        <Card>
          <CardHeader>
            <CardTitle>功能说明</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <p>用户可以使用微信扫码快速登录，无需记忆密码</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <p>首次登录需要补充姓名和部门信息</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <p>新用户注册后需要财务审批才能使用系统</p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
              <p>同时保留邮箱密码登录方式作为备用</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default WeChatConfig;
