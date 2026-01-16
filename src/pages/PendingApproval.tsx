import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, LogOut, RefreshCw } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const PendingApproval = () => {
  const { profile, signOut, refreshProfile, user } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const navigate = useNavigate();

  // 调试：打印用户信息
  useEffect(() => {
    console.log('=== PendingApproval Debug ===');
    console.log('User:', user);
    console.log('Profile:', profile);
    console.log('Profile Status:', profile?.status);
    console.log('Profile Role:', profile?.role);
    console.log('===========================');
  }, [user, profile]);

  // 自动检查状态：如果已激活，跳转到主页
  useEffect(() => {
    if (profile?.status === 1) {
      console.log('✅ 用户已激活，准备跳转到主页');
      // 延迟一下让用户看到提示
      const timer = setTimeout(() => {
        console.log('🚀 正在跳转到主页...');
        navigate('/', { replace: true });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [profile?.status, navigate]);

  const handleRefresh = async () => {
    console.log('🔄 开始刷新用户状态...');
    setRefreshing(true);
    
    try {
      await refreshProfile();
      console.log('✅ 刷新完成');
      console.log('New Profile:', profile);
      
      // 刷新后再次检查
      setTimeout(() => {
        if (profile?.status === 1) {
          console.log('✅ 检测到已激活，跳转到主页');
          navigate('/', { replace: true });
        } else {
          console.log('⚠️ 仍然是待审核状态');
          // 如果还是待审核，强制重新加载页面
          window.location.href = '/';
        }
      }, 1000);
    } catch (error) {
      console.error('❌ 刷新失败:', error);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-amber-100 dark:bg-amber-900/20 flex items-center justify-center">
            <Clock className="h-8 w-8 text-amber-600 dark:text-amber-500" />
          </div>
          <CardTitle>账户审核中</CardTitle>
          <CardDescription>您的注册申请正在等待财务审批</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="bg-muted rounded-lg p-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">姓名</span>
              <span className="font-medium">{profile?.name || '加载中...'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">部门</span>
              <span className="font-medium">{profile?.department || '未填写'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">状态码</span>
              <span className="font-mono text-xs">{profile?.status ?? '?'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">状态</span>
              <span className={`font-medium ${
                profile?.status === 0 ? 'text-amber-600 dark:text-amber-500' :
                profile?.status === 1 ? 'text-green-600 dark:text-green-500' :
                profile?.status === 2 ? 'text-red-600 dark:text-red-500' :
                'text-muted-foreground'
              }`}>
                {profile?.status === 0 ? '待审批' : 
                 profile?.status === 1 ? '✅ 已激活' : 
                 profile?.status === 2 ? '已禁用' : 
                 '未知'}
              </span>
            </div>
            {profile?.status === 1 && (
              <div className="text-xs text-green-600 dark:text-green-500 text-center pt-2 animate-pulse">
                ✓ 您的账户已激活，正在跳转...
              </div>
            )}
          </div>
          
          {profile?.status === 1 ? (
            <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <p className="text-sm text-green-600 dark:text-green-500 font-semibold">
                🎉 账户已激活！
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                正在为您跳转到主页...
              </p>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center">
              请联系财务部门审核您的账户，审核通过后点击下方按钮即可进入系统
            </p>
          )}
          
          <div className="space-y-2">
            <Button 
              variant="default" 
              className="w-full" 
              onClick={handleRefresh}
              disabled={refreshing}
            >
              <RefreshCw className={`mr-2 h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              {refreshing ? '检查中...' : '检查审批状态'}
            </Button>
            <Button variant="outline" className="w-full" onClick={signOut}>
              <LogOut className="mr-2 h-4 w-4" />
              退出登录
            </Button>
          </div>

          {/* 调试信息 */}
          <details className="text-xs text-muted-foreground">
            <summary className="cursor-pointer">调试信息（点击查看）</summary>
            <pre className="mt-2 p-2 bg-muted rounded text-[10px] overflow-auto">
              {JSON.stringify({ 
                userId: user?.id,
                email: user?.email,
                profileId: profile?.id,
                status: profile?.status,
                role: profile?.role,
                name: profile?.name
              }, null, 2)}
            </pre>
          </details>
        </CardContent>
      </Card>
    </div>
  );
};

export default PendingApproval;
