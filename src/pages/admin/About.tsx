import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AlertCircle, CheckCircle2, Target, TrendingUp, Users, Zap } from "lucide-react";

export default function About() {
  return (
    <div className="container mx-auto py-8 px-4 max-w-5xl">
      <div className="space-y-8">
        {/* 标题部分 */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            云付通 CloudPay
          </h1>
          <p className="text-xl text-muted-foreground">
            企业级付款审批系统
          </p>
          <div className="flex gap-2 justify-center flex-wrap">
            <Badge variant="secondary">v1.5</Badge>
            <Badge variant="outline">财务管理</Badge>
            <Badge variant="outline">流程审批</Badge>
            <Badge variant="outline">数据统计</Badge>
          </div>
        </div>

        <Separator />

        {/* 项目背景 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-orange-500" />
              项目背景与痛点
            </CardTitle>
            <CardDescription>为什么要建立这个系统</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">现状描述</h3>
              <p className="text-muted-foreground leading-relaxed">
                目前公司的付款申请完全依赖于<strong className="text-foreground">微信群聊</strong>。
                员工在群内发布包含文字（金额、用途）和附件（发票、PDF、请款单）的消息；
                财务手动在网银操作付款，并将回执截图发回群里。
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg bg-muted/30">
                <h4 className="font-semibold text-destructive mb-2">❌ 信息碎片化</h4>
                <p className="text-sm text-muted-foreground">
                  微信群刷屏快，财务找单、对账、统计效率极低，数据无法留存
                </p>
              </div>

              <div className="p-4 border rounded-lg bg-muted/30">
                <h4 className="font-semibold text-destructive mb-2">❌ 数据孤岛</h4>
                <p className="text-sm text-muted-foreground">
                  付款记录与 Airtable（订单系统）无法打通，财务难以核算具体某个生产单的实际现金支出
                </p>
              </div>

              <div className="p-4 border rounded-lg bg-muted/30">
                <h4 className="font-semibold text-destructive mb-2">❌ 录入风险</h4>
                <p className="text-sm text-muted-foreground">
                  财务需肉眼识别单据并手动录入网银账号，极易出现金额或卡号录入错误
                </p>
              </div>

              <div className="p-4 border rounded-lg bg-muted/30">
                <h4 className="font-semibold text-destructive mb-2">❌ 安全准入</h4>
                <p className="text-sm text-muted-foreground">
                  群聊缺乏权限管理，无法防止非内部人员进入或误发财务敏感信息
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 解决方案 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-500" />
              系统解决方案
            </CardTitle>
            <CardDescription>云付通如何解决这些问题</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg bg-green-50 dark:bg-green-950/20">
                <div className="flex items-center gap-2 mb-2">
                  <Zap className="h-5 w-5 text-green-600" />
                  <h4 className="font-semibold">结构化管理</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  每一笔付款申请都有固定字段（类别、金额、供应商、生产单号等），信息完整、易于查询和统计
                </p>
              </div>

              <div className="p-4 border rounded-lg bg-blue-50 dark:bg-blue-950/20">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="h-5 w-5 text-blue-600" />
                  <h4 className="font-semibold">订单关联</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  与 Airtable 订单系统同步，每笔付款可关联到具体生产单，实现精准成本核算
                </p>
              </div>

              <div className="p-4 border rounded-lg bg-purple-50 dark:bg-purple-950/20">
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                  <h4 className="font-semibold">AI 辅助</h4>
                </div>
                <p className="text-sm text-muted-foreground">
                  OCR 自动识别发票金额和银行账号，财务只需核对，大幅降低录入错误率
                </p>
              </div>
            </div>

            <div className="p-4 border-2 border-primary/20 rounded-lg bg-primary/5">
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Users className="h-5 w-5" />
                安全与权限
              </h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span><strong>用户审批制度：</strong>新用户注册后需财务审批才能使用，杜绝外部人员</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span><strong>角色权限管理：</strong>员工只能查看自己的申请，财务可查看所有申请</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span><strong>操作留痕：</strong>所有申请、审批、付款记录永久留存，可追溯</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span><strong>数据加密：</strong>使用 Supabase 企业级数据库，符合数据安全标准</span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* 核心功能 */}
        <Card>
          <CardHeader>
            <CardTitle>核心功能特性</CardTitle>
            <CardDescription>系统提供的主要功能模块</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* 员工端功能 */}
              <div>
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <span className="text-primary">👤</span> 员工端功能
                </h3>
                <div className="grid md:grid-cols-2 gap-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <strong className="text-sm">提交付款申请</strong>
                      <p className="text-xs text-muted-foreground">选择费用类别、生产单号、供应商，上传凭证</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <strong className="text-sm">查看申请进度</strong>
                      <p className="text-xs text-muted-foreground">实时查看申请状态（待处理/已完成/已驳回）</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <strong className="text-sm">订单关联</strong>
                      <p className="text-xs text-muted-foreground">从 Airtable 同步的订单列表中选择生产单号</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <strong className="text-sm">附件管理</strong>
                      <p className="text-xs text-muted-foreground">支持上传发票、合同、请款单等多种格式</p>
                    </div>
                  </div>
                </div>
              </div>

              <Separator />

              {/* 财务端功能 */}
              <div>
                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                  <span className="text-primary">💼</span> 财务端功能
                </h3>
                <div className="grid md:grid-cols-2 gap-3">
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <strong className="text-sm">审批看板</strong>
                      <p className="text-xs text-muted-foreground">分类查看待处理、已完成、已驳回的申请</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <strong className="text-sm">AI 识别辅助</strong>
                      <p className="text-xs text-muted-foreground">自动提取发票金额、账号、开户行信息</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <strong className="text-sm">付款回执</strong>
                      <p className="text-xs text-muted-foreground">上传网银水单截图完成审批流程</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                    <div>
                      <strong className="text-sm">用户管理</strong>
                      <p className="text-xs text-muted-foreground">审批新用户、设置角色、管理权限</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 预期收益 */}
        <Card>
          <CardHeader>
            <CardTitle>预期收益</CardTitle>
            <CardDescription>系统上线后的价值体现</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="text-center p-6 border rounded-lg bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950/20 dark:to-blue-900/20">
                <div className="text-4xl font-bold text-blue-600 mb-2">70%</div>
                <div className="text-sm font-semibold mb-1">效率提升</div>
                <div className="text-xs text-muted-foreground">
                  财务单笔处理时长预计缩短 70%
                </div>
              </div>

              <div className="text-center p-6 border rounded-lg bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950/20 dark:to-green-900/20">
                <div className="text-4xl font-bold text-green-600 mb-2">100%</div>
                <div className="text-sm font-semibold mb-1">数据留痕</div>
                <div className="text-xs text-muted-foreground">
                  所有付款记录永久保存，可追溯
                </div>
              </div>

              <div className="text-center p-6 border rounded-lg bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20">
                <div className="text-4xl font-bold text-purple-600 mb-2">0</div>
                <div className="text-sm font-semibold mb-1">录入错误</div>
                <div className="text-xs text-muted-foreground">
                  AI 辅助减少人工录入错误
                </div>
              </div>
            </div>

            <div className="mt-6 p-4 border-l-4 border-primary bg-primary/5 rounded-r-lg">
              <h4 className="font-semibold mb-2">💡 核心价值</h4>
              <ul className="space-y-1 text-sm text-muted-foreground">
                <li>• <strong>资产数字化：</strong>每一笔现金支出都能通过"生产单号"追溯到项目，便于成本核算</li>
                <li>• <strong>安全合规：</strong>杜绝外部人员进入，所有审批和付款记录永久留痕</li>
                <li>• <strong>降本增效：</strong>减少人工操作时间和错误率，提升整体工作效率</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* 技术架构 */}
        <Card>
          <CardHeader>
            <CardTitle>技术架构</CardTitle>
            <CardDescription>系统采用的技术栈</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <h4 className="font-semibold mb-2">前端技术</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• <strong>React 18</strong> - 用户界面框架</li>
                  <li>• <strong>TypeScript</strong> - 类型安全</li>
                  <li>• <strong>Tailwind CSS</strong> - 样式框架</li>
                  <li>• <strong>Shadcn UI</strong> - 组件库</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-2">后端技术</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• <strong>Supabase</strong> - 数据库与认证</li>
                  <li>• <strong>Edge Functions</strong> - 服务端逻辑</li>
                  <li>• <strong>PostgreSQL</strong> - 关系型数据库</li>
                  <li>• <strong>Row Level Security</strong> - 数据安全</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 版本信息 */}
        <Card>
          <CardHeader>
            <CardTitle>版本信息</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">当前版本：</span>
              <span className="font-semibold">v1.5 (2026-01)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">开发平台：</span>
              <span className="font-semibold">Enter.pro</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">部署方式：</span>
              <span className="font-semibold">Cloudflare Pages</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">域名：</span>
              <span className="font-semibold">dehao.de5.net</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
