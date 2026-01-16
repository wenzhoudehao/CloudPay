import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Layout from '@/components/Layout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Loader2, Upload, X } from 'lucide-react';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

interface Order {
  order_id: string;
  customer_name: string;
}

interface Supplier {
  id: string;
  name: string;
}

const categoryOptions = [
  { value: 'material', label: '材料采购' },
  { value: 'processing', label: '外加工' },
  { value: 'shipping', label: '发货费用' },
  { value: 'administrative', label: '行政支出' },
  { value: 'other', label: '其他' },
];

const NewRequest = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<Order[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  
  // 表单数据
  const [category, setCategory] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);
  const [customSupplierName, setCustomSupplierName] = useState('');
  const [poNumber, setPoNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  // UI 状态
  const [orderOpen, setOrderOpen] = useState(false);
  const [supplierOpen, setSupplierOpen] = useState(false);
  const [useCustomSupplier, setUseCustomSupplier] = useState(false);

  useEffect(() => {
    fetchOrders();
    fetchSuppliers();
  }, []);

  const fetchOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('order_id, customer_name')
      .order('order_id', { ascending: false });

    if (error) {
      console.error('获取订单列表失败:', error);
    } else {
      setOrders(data || []);
    }
  };

  const fetchSuppliers = async () => {
    const { data, error } = await supabase
      .from('suppliers')
      .select('id, name')
      .eq('is_system_preset', true)
      .order('name');

    if (error) {
      console.error('获取供应商列表失败:', error);
    } else {
      setSuppliers(data || []);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) return;

    // 验证
    if (!category) {
      toast.error('请选择费用类别');
      return;
    }

    if (['material', 'processing', 'shipping'].includes(category) && !selectedOrder) {
      toast.error('该类别需要选择生产单号');
      return;
    }

    const supplierName = useCustomSupplier ? customSupplierName : selectedSupplier?.name;
    if (!supplierName) {
      toast.error('请选择或填写供应商');
      return;
    }

    setLoading(true);

    try {
      // 上传文件
      let attachmentUrls: string[] = [];
      if (files.length > 0) {
        const uploadPromises = files.map(async (file) => {
          const fileExt = file.name.split('.').pop();
          const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
          const filePath = `attachments/${user.id}/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('payment-attachments')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          const { data: { publicUrl } } = supabase.storage
            .from('payment-attachments')
            .getPublicUrl(filePath);

          return publicUrl;
        });

        attachmentUrls = await Promise.all(uploadPromises);
      }

      // 创建申请
      const { error } = await supabase.from('payment_requests').insert({
        applicant_id: user.id,
        category,
        order_id: selectedOrder?.order_id || null,
        customer_name: selectedOrder?.customer_name || null,
        supplier_id: useCustomSupplier ? null : selectedSupplier?.id,
        supplier_name: supplierName,
        po_number: poNumber || null,
        amount: amount ? parseFloat(amount) : null,
        attachment_urls: attachmentUrls.length > 0 ? attachmentUrls : null,
        remarks: remarks || null,
      });

      if (error) throw error;

      toast.success('申请提交成功');
      navigate('/');
    } catch (error: unknown) {
      console.error('提交失败:', error);
      const message = error instanceof Error ? error.message : '提交失败，请重试';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const isOrderRequired = ['material', 'processing', 'shipping'].includes(category);

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">新建付款申请</h1>
          <p className="text-muted-foreground mt-1">填写付款申请信息</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>申请信息</CardTitle>
            <CardDescription>请完整填写以下信息</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 费用类别 */}
              <div className="space-y-2">
                <Label>费用类别 *</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择费用类别" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 生产单号 */}
              {category && (
                <div className="space-y-2">
                  <Label>生产单号 {isOrderRequired && '*'}</Label>
                  <Popover open={orderOpen} onOpenChange={setOrderOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between"
                        disabled={!isOrderRequired && category !== ''}
                      >
                        {selectedOrder
                          ? `${selectedOrder.order_id} (${selectedOrder.customer_name})`
                          : isOrderRequired
                          ? '搜索并选择生产单号'
                          : '非生产类/零星支出'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="搜索生产单号..." />
                        <CommandEmpty>未找到匹配的生产单</CommandEmpty>
                        <CommandGroup className="max-h-64 overflow-auto">
                          {orders.map((order) => (
                            <CommandItem
                              key={order.order_id}
                              value={order.order_id}
                              onSelect={() => {
                                setSelectedOrder(order);
                                setOrderOpen(false);
                              }}
                            >
                              {order.order_id} - {order.customer_name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                  {selectedOrder && (
                    <p className="text-sm text-muted-foreground">
                      客户: {selectedOrder.customer_name}
                    </p>
                  )}
                </div>
              )}

              {/* 供应商选择 */}
              <div className="space-y-2">
                <Label>供应商 *</Label>
                <div className="flex gap-2 mb-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={!useCustomSupplier ? 'default' : 'outline'}
                    onClick={() => setUseCustomSupplier(false)}
                  >
                    从列表选择
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={useCustomSupplier ? 'default' : 'outline'}
                    onClick={() => setUseCustomSupplier(true)}
                  >
                    手动填写
                  </Button>
                </div>
                
                {useCustomSupplier ? (
                  <Input
                    placeholder="输入供应商全称"
                    value={customSupplierName}
                    onChange={(e) => setCustomSupplierName(e.target.value)}
                  />
                ) : (
                  <Popover open={supplierOpen} onOpenChange={setSupplierOpen}>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        role="combobox"
                        className="w-full justify-between"
                      >
                        {selectedSupplier ? selectedSupplier.name : '搜索并选择供应商'}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-full p-0">
                      <Command>
                        <CommandInput placeholder="搜索供应商..." />
                        <CommandEmpty>未找到匹配的供应商</CommandEmpty>
                        <CommandGroup className="max-h-64 overflow-auto">
                          {suppliers.map((supplier) => (
                            <CommandItem
                              key={supplier.id}
                              value={supplier.name}
                              onSelect={() => {
                                setSelectedSupplier(supplier);
                                setSupplierOpen(false);
                              }}
                            >
                              {supplier.name}
                            </CommandItem>
                          ))}
                        </CommandGroup>
                      </Command>
                    </PopoverContent>
                  </Popover>
                )}
              </div>

              {/* ERP采购单号 */}
              <div className="space-y-2">
                <Label>ERP采购单号</Label>
                <Input
                  placeholder="输入ERP采购单号（可选）"
                  value={poNumber}
                  onChange={(e) => setPoNumber(e.target.value)}
                />
              </div>

              {/* 金额 */}
              <div className="space-y-2">
                <Label>金额</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              {/* 附件上传 */}
              <div className="space-y-2">
                <Label>凭证附件</Label>
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    type="file"
                    id="file-upload"
                    className="hidden"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <Upload className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      点击上传或拖拽文件至此处
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      支持 PDF、JPG、PNG 格式
                    </p>
                  </label>
                </div>
                {files.length > 0 && (
                  <div className="space-y-2 mt-2">
                    {files.map((file, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-2 border rounded"
                      >
                        <span className="text-sm truncate">{file.name}</span>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => removeFile(index)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* 备注 */}
              <div className="space-y-2">
                <Label>备注说明</Label>
                <Textarea
                  placeholder="填写备注信息（可选）"
                  rows={4}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                />
              </div>

              {/* 提交按钮 */}
              <div className="flex gap-2">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  提交申请
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/')}
                  disabled={loading}
                >
                  取消
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default NewRequest;
