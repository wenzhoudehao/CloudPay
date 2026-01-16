import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Calendar, DollarSign, Building2, User, Package, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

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
}

const categoryMap: Record<string, string> = {
  material: '材料采购',
  processing: '外加工',
  shipping: '发货费用',
  administrative: '行政支出',
  other: '其他',
};

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '待处理', variant: 'default' },
  completed: { label: '已完成', variant: 'secondary' },
  rejected: { label: '已驳回', variant: 'destructive' },
};

const MyRequests = () => {
  const { user } = useAuth();
  const [requests, setRequests] = useState<PaymentRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<PaymentRequest | null>(null);

  useEffect(() => {
    fetchRequests();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const fetchRequests = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('payment_requests')
      .select('*')
      .eq('applicant_id', user.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('获取申请列表失败:', error);
    } else {
      setRequests(data || []);
    }
    setLoading(false);
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">我的申请</h1>
          <p className="text-muted-foreground mt-1">查看您提交的所有付款申请</p>
        </div>

        {loading ? (
          <div className="text-center py-12 text-muted-foreground">加载中...</div>
        ) : requests.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">暂无申请记录</p>
              <Button className="mt-4" onClick={() => window.location.href = '/new-request'}>
                创建新申请
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {requests.map((request) => (
              <Card key={request.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <CardTitle className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-muted-foreground" />
                        {categoryMap[request.category]}
                      </CardTitle>
                      <CardDescription>
                        {format(new Date(request.created_at), 'PPP', { locale: zhCN })}
                      </CardDescription>
                    </div>
                    <Badge variant={statusMap[request.status].variant}>
                      {statusMap[request.status].label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-3 text-sm">
                    {request.order_id && (
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span className="text-muted-foreground">生产单号:</span>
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
                    {request.rejected_reason && (
                      <div className="mt-2 p-3 bg-destructive/10 rounded-md text-destructive">
                        <span className="font-medium">驳回原因: </span>
                        {request.rejected_reason}
                      </div>
                    )}
                    <div className="flex gap-2 mt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setSelectedRequest(request)}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        查看详情
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* 详情弹窗 */}
      <Dialog open={!!selectedRequest} onOpenChange={() => setSelectedRequest(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>申请详情</DialogTitle>
            <DialogDescription>
              提交时间: {selectedRequest && format(new Date(selectedRequest.created_at), 'PPP HH:mm', { locale: zhCN })}
            </DialogDescription>
          </DialogHeader>
          {selectedRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">费用类别</label>
                  <p className="mt-1">{categoryMap[selectedRequest.category]}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">状态</label>
                  <div className="mt-1">
                    <Badge variant={statusMap[selectedRequest.status].variant}>
                      {statusMap[selectedRequest.status].label}
                    </Badge>
                  </div>
                </div>
                {selectedRequest.order_id && (
                  <>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">生产单号</label>
                      <p className="mt-1">{selectedRequest.order_id}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-muted-foreground">客户名称</label>
                      <p className="mt-1">{selectedRequest.customer_name}</p>
                    </div>
                  </>
                )}
                <div>
                  <label className="text-sm font-medium text-muted-foreground">供应商</label>
                  <p className="mt-1">{selectedRequest.supplier_name}</p>
                </div>
                {selectedRequest.po_number && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">ERP采购单号</label>
                    <p className="mt-1">{selectedRequest.po_number}</p>
                  </div>
                )}
                {selectedRequest.amount && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">金额</label>
                    <p className="mt-1 text-lg font-semibold">¥{selectedRequest.amount.toFixed(2)}</p>
                  </div>
                )}
              </div>
              {selectedRequest.remarks && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">备注</label>
                  <p className="mt-1 p-3 bg-muted rounded-md">{selectedRequest.remarks}</p>
                </div>
              )}
              {selectedRequest.attachment_urls && selectedRequest.attachment_urls.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">附件</label>
                  <div className="mt-2 space-y-2">
                    {selectedRequest.attachment_urls.map((url, idx) => (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-2 border rounded hover:bg-muted transition-colors"
                      >
                        附件 {idx + 1}
                      </a>
                    ))}
                  </div>
                </div>
              )}
              {selectedRequest.receipt_url && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">付款回执</label>
                  <div className="mt-2">
                    <img
                      src={selectedRequest.receipt_url}
                      alt="付款回执"
                      className="max-w-full rounded-lg border"
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default MyRequests;
