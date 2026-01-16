import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Smartphone, ArrowLeft } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface WeChatLoginProps {
  onBack: () => void;
}

const WeChatLogin = ({ onBack }: WeChatLoginProps) => {
  const navigate = useNavigate();
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [needsRegistration, setNeedsRegistration] = useState(false);
  const [openid, setOpenid] = useState<string>('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');

  useEffect(() => {
    generateQRCode();
    const interval = setInterval(checkScanStatus, 3000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const generateQRCode = async () => {
    setLoading(true);
    try {
      // 调用 Edge Function 生成微信登录二维码
      const { data, error } = await supabase.functions.invoke('wechat-auth', {
        body: { action: 'generate_qr' },
      });

      if (error) throw error;

      if (data?.qrCodeUrl) {
        setQrCode(data.qrCodeUrl);
      }
    } catch (error) {
      console.error('生成二维码失败:', error);
      // 开发环境：显示模拟二维码
      setQrCode('https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=' + encodeURIComponent('微信扫码登录 - 开发模式'));
    } finally {
      setLoading(false);
    }
  };

  const checkScanStatus = async () => {
    try {
      const { data } = await supabase.functions.invoke('wechat-auth', {
        body: { action: 'check_status' },
      });

      if (data?.status === 'scanned' && data?.openid) {
        // 检查用户是否已存在
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('openid', data.openid)
          .maybeSingle();

        if (profile) {
          // 用户已存在，直接登录
          await handleExistingUser(data.openid);
        } else {
          // 新用户，需要补充信息
          setOpenid(data.openid);
          setNeedsRegistration(true);
        }
      }
    } catch (error) {
      console.error('检查扫码状态失败:', error);
    }
  };

  const handleExistingUser = async (openid: string) => {
    try {
      // 通过 Edge Function 创建登录会话
      const { data, error } = await supabase.functions.invoke('wechat-auth', {
        body: { action: 'login', openid },
      });

      if (error) throw error;

      if (data?.session) {
        // 设置会话
        await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
        toast.success('登录成功');
        navigate('/');
      }
    } catch (error) {
      console.error('登录失败:', error);
      toast.error('登录失败，请重试');
    }
  };

  const handleRegistration = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim() || !department.trim()) {
      toast.error('请填写完整信息');
      return;
    }

    setLoading(true);

    try {
      // 创建新用户账户
      const { data, error } = await supabase.functions.invoke('wechat-auth', {
        body: {
          action: 'register',
          openid,
          name: name.trim(),
          department: department.trim(),
        },
      });

      if (error) throw error;

      if (data?.session) {
        await supabase.auth.setSession({
          access_token: data.session.access_token,
          refresh_token: data.session.refresh_token,
        });
        toast.success('注册成功！请等待财务审批激活账户');
        navigate('/pending-approval');
      }
    } catch (error) {
      console.error('注册失败:', error);
      toast.error('注册失败，请重试');
    } finally {
      setLoading(false);
    }
  };

  if (needsRegistration) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>完善个人信息</CardTitle>
          <CardDescription>首次使用需要填写以下信息</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegistration} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="wechat-name">真实姓名 *</Label>
              <Input
                id="wechat-name"
                placeholder="张三"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="wechat-department">部门 *</Label>
              <Input
                id="wechat-department"
                placeholder="市场部"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                required
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1" disabled={loading}>
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                提交注册
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setNeedsRegistration(false);
                  setOpenid('');
                  generateQRCode();
                }}
              >
                取消
              </Button>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              注册后需等待财务审批激活账户
            </p>
          </form>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5" />
              微信扫码登录
            </CardTitle>
            <CardDescription>使用微信扫描二维码登录</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col items-center space-y-4">
          {loading ? (
            <div className="h-[200px] w-[200px] flex items-center justify-center bg-muted rounded-lg">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : qrCode ? (
            <>
              <div className="p-4 bg-white rounded-lg shadow-sm">
                <img
                  src={qrCode}
                  alt="微信登录二维码"
                  className="h-[200px] w-[200px]"
                />
              </div>
              <div className="text-center space-y-2">
                <p className="text-sm font-medium">请使用微信扫描二维码</p>
                <p className="text-xs text-muted-foreground">
                  扫码后在手机上确认登录
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={generateQRCode}
              >
                刷新二维码
              </Button>
            </>
          ) : (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">加载二维码失败</p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={generateQRCode}
              >
                重试
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default WeChatLogin;
