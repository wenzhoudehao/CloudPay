import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { FileText, Building2, DollarSign, Upload, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

interface PaymentRequest {
  id: string;
  category: string;
  order_id: string | null;
  customer_name: string | null;
  supplier_name: string;
  po_number: string | null;
  amount: number | null;
  ocr_amount: number | null;
  status: string;
  remarks: string | null;
  attachment_urls: string[] | null;
  receipt_url: string | null;
  created_at: string;
  rejected_reason: string | null;
  applicant_id: string;
  profiles?: {
    name: string;
    department: string | null;
  };
}

const categoryMap: Record<string, string> = {
  material: '材料采购',
  processing: '外加工',
  shipping: '发货费用',
  administrative: '行政支出',
  other: '其他',
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<PaymentRequest | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  // 表单数据
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [ocrAmount, setOcrAmount] = useState('');
  const [ocrBankAccount, setOcrBankAccount] = useState('');
  const [ocrBankName, setOcrBankName] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('payment_requests')
      .select(`
        *,
        profiles:applicant_id (
          name,
          department
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('获取申请列表失败:', error);
      toast.error('获取申请列表失败');
    } else {
      setRequests(data || []);
    }
    setLoading(false);
  };

  const openDialog = (request: PaymentRequest) => {
    setSelectedRequest(request);
    setOcrAmount(request.amount?.toString() || '');
    setOcrBankAccount('');
    setOcrBankName('');
    setRejectReason('');
    setReceiptFile(null);
    setDialogOpen(true);
  };

  const handleComplete = async () => {
    if (!selectedRequest || !user) return;

    if (!receiptFile) {
      toast.error('请上传付款回执');
      return;
    }

    setActionLoading(true);

    try {
      // 上传回执
      const fileExt = receiptFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `receipts/${selectedRequest.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('payment-attachments')
        .upload(filePath, receiptFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('payment-attachments')
        .getPublicUrl(filePath);

      // 更新申请状态
      const updateData: Record<string, unknown> = {
        status: 'completed',
        receipt_url: publicUrl,
        processed_by: user.id,
        processed_at: new Date().toISOString(),
      };

      if (ocrAmount) {
        updateData.ocr_amount = parseFloat(ocrAmount);
      }

      if (ocrBankAccount || ocrBankName) {
        updateData.bank_data = {
          account: ocrBankAccount,
          bank_name: ocrBankName,
        };
      }

      const { error } = await supabase
        .from('payment_requests')
        .update(updateData)
        .eq('id', selectedRequest.id);

      if (error) throw error;

      toast.success('付款已完成');
      setDialogOpen(false);
      fetchRequests();
    } catch (error: unknown) {
      console.error('操作失败:', error);
      const message = error instanceof Error ? error.message : '操作失败';
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest || !user) return;

    if (!rejectReason.trim()) {
      toast.error('请填写驳回原因');
      return;
    }

    setActionLoading(true);

    try {
      const { error } = await supabase
        .from('payment_requests')
        .update({
          status: 'rejected',
          rejected_reason: rejectReason,
          processed_by: user.id,
          processed_at: new Date().toISOString(),
        })
        .eq('id', selectedRequest.id);

      if (error) throw error;

      toast.success('申请已驳回');
      setDialogOpen(false);
      fetchRequests();
    } catch (error: unknown) {
      console.error('操作失败:', error);
      const message = error instanceof Error ? error.message : '操作失败';
      toast.error(message);
    } finally {
      setActionLoading(false);
    }
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const completedRequests = requests.filter(r => r.status === 'completed');
  const rejectedRequests = requests.filter(r => r.status === 'rejected');

  const RequestCard = ({ request }: { request: PaymentRequest }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="space-y-1 flex-1">
            <CardTitle className="flex items-center gap-2 text-lg">
              {categoryMap[request.category]}
            </CardTitle>
            <CardDescription>
              申请人: {request.profiles?.name} ({request.profiles?.department || '未知部门'})
            </CardDescription>
            <CardDescription>
              {format(new Date(request.created_at), 'PPP HH:mm', { locale: zhCN })}
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 text-sm">
          {request.order_id && (
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">生产单:</span>
              <span className="font-medium">{request.order_id}</span>
              {request.customer_name && (
                <span className="text-muted-foreground">({request.customer_name})</span>
              )}
            </div>
          )}
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="text-muted-foreground">供应商:</span>
            <span className="font-medium">{request.supplier_name}</span>
          </div>
          {request.amount && (
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <span className="text-muted-foreground">金额:</span>
              <span className="font-medium text-lg">¥{request.amount.toFixed(2)}</span>
            </div>
          )}
          {request.po_number && (
            <div className="text-muted-foreground">
              ERP单号: {request.po_number}
            </div>
          )}
          <Button
            size="sm"
            className="w-full mt-2"
            onClick={() => openDialog(request)}
          >
            处理申请
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">审批看板</h1>
          <p className="text-muted-foreground mt-1">查看和处理付款申请</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">待处理</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingRequests.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">已完成</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{completedRequests.length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium">已驳回</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{rejectedRequests.length}</div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="pending">
          <TabsList>
            <TabsTrigger value="pending">待处理 ({pendingRequests.length})</TabsTrigger>
            <TabsTrigger value="completed">已完成 ({completedRequests.length})</TabsTrigger>
            <TabsTrigger value="rejected">已驳回 ({rejectedRequests.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="mt-6">
            {loading ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
              </div>
            ) : pendingRequests.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  暂无待处理申请
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {pendingRequests.map(request => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="completed" className="mt-6">
            {completedRequests.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  暂无已完成申请
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {completedRequests.map(request => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="rejected" className="mt-6">
            {rejectedRequests.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  暂无已驳回申请
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {rejectedRequests.map(request => (
                  <RequestCard key={request.id} request={request} />
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>

      {/* 处理申请对话框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>处理付款申请</DialogTitle>
            <DialogDescription>
              核对信息并上传付款回执，或驳回申请
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-6">
              {/* 左侧：申请信息 */}
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold">申请信息</h3>
                  <div className="space-y-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">申请人：</span>
                      <span className="font-medium">{selectedRequest.profiles?.name}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">类别：</span>
                      <span className="font-medium">{categoryMap[selectedRequest.category]}</span>
                    </div>
                    {selectedRequest.order_id && (
                      <div>
                        <span className="text-muted-foreground">生产单：</span>
                        <span className="font-medium">{selectedRequest.order_id}</span>
                      </div>
                    )}
                    <div>
                      <span className="text-muted-foreground">供应商：</span>
                      <span className="font-medium">{selectedRequest.supplier_name}</span>
                    </div>
                    {selectedRequest.amount && (
                      <div>
                        <span className="text-muted-foreground">金额：</span>
                        <span className="font-medium text-lg">¥{selectedRequest.amount.toFixed(2)}</span>
                      </div>
                    )}
                    {selectedRequest.remarks && (
                      <div>
                        <span className="text-muted-foreground">备注：</span>
                        <p className="mt-1 p-2 bg-muted rounded">{selectedRequest.remarks}</p>
                      </div>
                    )}
                    {selectedRequest.attachment_urls && selectedRequest.attachment_urls.length > 0 && (
                      <div>
                        <span className="text-muted-foreground">附件：</span>
                        <div className="space-y-1 mt-1">
                          {selectedRequest.attachment_urls.map((url, idx) => (
                            <a
                              key={idx}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block text-primary hover:underline text-xs"
                            >
                              附件 {idx + 1}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* 右侧：AI识别结果 */}
                <div className="space-y-4">
                  <h3 className="font-semibold">核对信息（AI辅助）</h3>
                  <div className="space-y-3">
                    <div>
                      <Label>识别金额</Label>
                      <Input
                        type="number"
                        step="0.01"
                        placeholder="AI识别的金额"
                        value={ocrAmount}
                        onChange={(e) => setOcrAmount(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>收款账号</Label>
                      <Input
                        placeholder="AI识别的账号"
                        value={ocrBankAccount}
                        onChange={(e) => setOcrBankAccount(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label>开户行</Label>
                      <Input
                        placeholder="AI识别的开户行"
                        value={ocrBankName}
                        onChange={(e) => setOcrBankName(e.target.value)}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* 操作区域 */}
              {selectedRequest.status === 'pending' && (
                <Tabs defaultValue="complete">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="complete">完成付款</TabsTrigger>
                    <TabsTrigger value="reject">驳回申请</TabsTrigger>
                  </TabsList>

                  <TabsContent value="complete" className="space-y-4 mt-4">
                    <div>
                      <Label>上传付款回执 *</Label>
                      <Input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                        className="mt-2"
                      />
                      {receiptFile && (
                        <p className="text-sm text-muted-foreground mt-1">
                          已选择: {receiptFile.name}
                        </p>
                      )}
                    </div>
                    <Button
                      className="w-full"
                      onClick={handleComplete}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          处理中...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          确认完成
                        </>
                      )}
                    </Button>
                  </TabsContent>

                  <TabsContent value="reject" className="space-y-4 mt-4">
                    <div>
                      <Label>驳回原因 *</Label>
                      <Textarea
                        rows={4}
                        placeholder="请说明驳回原因..."
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        className="mt-2"
                      />
                    </div>
                    <Button
                      variant="destructive"
                      className="w-full"
                      onClick={handleReject}
                      disabled={actionLoading}
                    >
                      {actionLoading ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          处理中...
                        </>
                      ) : (
                        <>
                          <XCircle className="mr-2 h-4 w-4" />
                          确认驳回
                        </>
                      )}
                    </Button>
                  </TabsContent>
                </Tabs>
              )}

              {selectedRequest.status === 'completed' && selectedRequest.receipt_url && (
                <div>
                  <Label>付款回执</Label>
                  <img
                    src={selectedRequest.receipt_url}
                    alt="付款回执"
                    className="mt-2 max-w-full rounded-lg border"
                  />
                </div>
              )}

              {selectedRequest.status === 'rejected' && selectedRequest.rejected_reason && (
                <div className="p-4 bg-destructive/10 rounded-lg text-destructive">
                  <span className="font-medium">驳回原因：</span>
                  {selectedRequest.rejected_reason}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default AdminDashboard;
