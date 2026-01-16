import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

// 微信开放平台配置
// 请在 Supabase Secrets 中配置以下密钥：
// WECHAT_APP_ID: 微信开放平台应用ID
// WECHAT_APP_SECRET: 微信开放平台应用密钥
const WECHAT_APP_ID = Deno.env.get('WECHAT_APP_ID') || '';
const WECHAT_APP_SECRET = Deno.env.get('WECHAT_APP_SECRET') || '';

interface WeChatAuthRequest {
  action: 'generate_qr' | 'check_status' | 'login' | 'register';
  openid?: string;
  name?: string;
  department?: string;
  code?: string;
}

// 临时存储扫码状态（生产环境应使用 Redis）
const scanStatusMap = new Map<string, { openid: string; status: string; timestamp: number }>();

serve(async (req) => {
  // 处理 CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { action, openid, name, department, code } = await req.json() as WeChatAuthRequest;

    // 1. 生成微信登录二维码
    if (action === 'generate_qr') {
      if (!WECHAT_APP_ID) {
        // 开发模式：返回模拟二维码
        console.log('⚠️ 微信 AppID 未配置，使用开发模式');
        const mockQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent('微信登录开发模式')}`;
        
        return new Response(
          JSON.stringify({ 
            qrCodeUrl: mockQrUrl,
            isDevelopmentMode: true,
            message: '请配置 WECHAT_APP_ID 和 WECHAT_APP_SECRET 使用真实微信登录'
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      // 生成随机 state 参数
      const state = crypto.randomUUID();
      const redirectUri = encodeURIComponent(`${Deno.env.get('SUPABASE_URL')}/functions/v1/wechat-auth/callback`);
      
      // 微信开放平台登录二维码
      const qrUrl = `https://open.weixin.qq.com/connect/qrconnect?appid=${WECHAT_APP_ID}&redirect_uri=${redirectUri}&response_type=code&scope=snsapi_login&state=${state}#wechat_redirect`;
      
      // 生成二维码图片
      const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrUrl)}`;

      return new Response(
        JSON.stringify({ qrCodeUrl, state }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. 检查扫码状态
    if (action === 'check_status') {
      // 这里应该从 Redis 或数据库中查询
      // 示例：检查最近 5 分钟内的扫码记录
      const recentScan = Array.from(scanStatusMap.values()).find(
        item => Date.now() - item.timestamp < 300000 // 5分钟
      );

      if (recentScan) {
        return new Response(
          JSON.stringify({ 
            status: recentScan.status,
            openid: recentScan.openid 
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({ status: 'waiting' }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. 处理微信回调（获取 openid）
    if (action === 'callback' && code) {
      // 通过 code 换取 access_token 和 openid
      const tokenUrl = `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${WECHAT_APP_ID}&secret=${WECHAT_APP_SECRET}&code=${code}&grant_type=authorization_code`;
      
      const tokenResponse = await fetch(tokenUrl);
      const tokenData = await tokenResponse.json();

      if (tokenData.errcode) {
        throw new Error(`微信登录失败: ${tokenData.errmsg}`);
      }

      const { openid: wxOpenid } = tokenData;

      // 记录扫码状态
      scanStatusMap.set(wxOpenid, {
        openid: wxOpenid,
        status: 'scanned',
        timestamp: Date.now(),
      });

      return new Response(
        JSON.stringify({ success: true, openid: wxOpenid }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 4. 登录已存在的用户
    if (action === 'login' && openid) {
      // 查找用户
      const { data: profile, error: profileError } = await supabaseAdmin
        .from('profiles')
        .select('id, name, status, role')
        .eq('openid', openid)
        .single();

      if (profileError || !profile) {
        throw new Error('用户不存在');
      }

      // 生成会话
      const { data: sessionData, error: sessionError } = await supabaseAdmin.auth.admin.generateLink({
        type: 'magiclink',
        email: `${openid}@wechat.local`, // 使用 openid 作为虚拟邮箱
        options: {
          redirectTo: `${Deno.env.get('SUPABASE_URL')}/auth/v1/verify`,
        },
      });

      if (sessionError) {
        throw new Error('生成会话失败');
      }

      return new Response(
        JSON.stringify({ 
          session: sessionData.properties,
          profile 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 5. 注册新用户
    if (action === 'register' && openid && name && department) {
      // 创建虚拟邮箱账户
      const email = `${openid}@wechat.local`;
      const password = crypto.randomUUID();

      const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          name,
          department,
          openid,
        },
      });

      if (authError) {
        throw new Error(`创建用户失败: ${authError.message}`);
      }

      // Profile 会通过触发器自动创建
      // 等待一下让触发器执行
      await new Promise(resolve => setTimeout(resolve, 1000));

      // 生成会话
      const { data: sessionData, error: sessionError } = await supabaseAdmin.auth.admin.generateLink({
        type: 'magiclink',
        email,
      });

      if (sessionError) {
        throw new Error('生成会话失败');
      }

      return new Response(
        JSON.stringify({ 
          session: sessionData.properties,
          userId: authData.user.id 
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    throw new Error('无效的操作');

  } catch (error) {
    console.error('微信登录错误:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});
