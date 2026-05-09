import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  Plus, 
  FileText, 
  Printer, 
  DollarSign, 
  Calendar as CalendarIcon, 
  MoreVertical,
  ChevronRight,
  History,
  User,
  Smartphone,
  CreditCard,
  Upload,
  Info,
  ChevronDown,
  Package
} from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency, calculateInterest } from '@/lib/utils/finance';
import { cn } from '@/lib/utils';
import { format, addDays } from 'date-fns';
import AssetForm from '@/components/AssetForm';
import { generateContractPDF } from '@/lib/utils/pdf';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

export default function Contracts() {
  const [contracts, setContracts] = useState<any[]>([]);
  const [assetTypes, setAssetTypes] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Add Contract State
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [customerSearch, setCustomerSearch] = useState('');
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState(false);
  
  const [newContract, setNewContract] = useState({
    customer_id: '', // if existing
    customer_name: '',
    customer_phone: '',
    customer_cccd: '',
    asset_type_id: '',
    asset_name: '',
    principal_amount: 0,
    interest_rate: 3, // default 3%
    interest_type: 'monthly' as 'daily' | 'monthly',
    payment_frequency: '1', // 1, 2, or custom
    custom_frequency: '',
    start_date: format(new Date(), 'yyyy-MM-dd'),
    due_date: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
    account_id: '',
    contract_note: '',
  });
  const [assetDetails, setAssetDetails] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<{cccd_front: any, cccd_back: any, others: any[]}>({
    cccd_front: null,
    cccd_back: null,
    others: []
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    const [contractsRes, assetTypesRes, customersRes, accountsRes] = await Promise.all([
      supabase.from('contracts').select('*, customers(name), collaterals(*)').order('created_at', { ascending: false }),
      supabase.from('asset_types').select('*'),
      supabase.from('customers').select('*'),
      supabase.from('accounts').select('*'),
    ]);

    if (contractsRes.data) setContracts(contractsRes.data);
    if (assetTypesRes.data) setAssetTypes(assetTypesRes.data);
    if (customersRes.data) setCustomers(customersRes.data);
    if (accountsRes.data) setAccounts(accountsRes.data);
    setLoading(false);
  };

  const handleAddContract = async () => {
    try {
      if (!newContract.customer_name || !newContract.principal_amount || !newContract.asset_type_id || !newContract.account_id) {
        toast.error('Vui lòng nhập đầy đủ các trường bắt buộc (*)');
        return;
      }

      let customerId = newContract.customer_id;

      // 1. Create Customer if new
      if (!customerId) {
        const { data: customer, error: customerError } = await supabase
          .from('customers')
          .insert([{
            name: newContract.customer_name,
            phone: newContract.customer_phone,
            cccd: newContract.customer_cccd,
          }])
          .select()
          .single();

        if (customerError) throw customerError;
        customerId = customer.id;
      }

      // 2. Create Collateral
      const { data: collateral, error: collateralError } = await supabase
        .from('collaterals')
        .insert([{
          asset_type_id: newContract.asset_type_id,
          name: newContract.asset_name,
          estimated_value: newContract.principal_amount * 1.5, // rough estimate
        }])
        .select()
        .single();

      if (collateralError) throw collateralError;

      // 3. Create Collateral Details
      const detailEntries = Object.entries(assetDetails).map(([key, value]) => ({
        collateral_id: collateral.id,
        field_key: key,
        field_value: value,
      }));

      if (detailEntries.length > 0) {
        await supabase.from('collateral_details').insert(detailEntries);
      }

      // 4. Create Contract
      const { data: contract, error: contractError } = await supabase
        .from('contracts')
        .insert([{
          customer_id: customerId,
          collateral_id: collateral.id,
          principal_amount: newContract.principal_amount,
          interest_rate: newContract.interest_rate,
          interest_type: newContract.interest_type,
          start_date: newContract.start_date,
          due_date: newContract.due_date,
          status: 'active',
          note: newContract.contract_note,
          payment_frequency: newContract.payment_frequency === 'custom' ? newContract.custom_frequency : newContract.payment_frequency,
        }])
        .select('*, customers(name), collaterals(*)')
        .single();

      if (contractError) throw contractError;

      // 5. Update Account Balance (Deduct principal)
      const account = accounts.find(a => a.id === newContract.account_id);
      if (account) {
        await supabase.from('accounts').update({ balance: account.balance - newContract.principal_amount }).eq('id', account.id);
      }

      toast.success('Đã tạo hợp đồng thành công');
      setContracts([contract, ...contracts]);
      setIsAddDialogOpen(false);
      resetForm();
      fetchInitialData(); // Refresh to get updated balances and customer list
    } catch (error: any) {
      toast.error('Lỗi: ' + error.message);
    }
  };

  const resetForm = () => {
    setNewContract({
      customer_id: '',
      customer_name: '',
      customer_phone: '',
      customer_cccd: '',
      asset_type_id: '',
      asset_name: '',
      principal_amount: 0,
      interest_rate: 3,
      interest_type: 'monthly',
      payment_frequency: '1',
      custom_frequency: '',
      start_date: format(new Date(), 'yyyy-MM-dd'),
      due_date: format(addDays(new Date(), 30), 'yyyy-MM-dd'),
      account_id: '',
      contract_note: '',
    });
    setAssetDetails({});
    setCustomerSearch('');
    setFiles({ cccd_front: null, cccd_back: null, others: [] });
  };

  const handleSelectCustomer = (customer: any) => {
    setNewContract({
      ...newContract,
      customer_id: customer.id,
      customer_name: customer.name,
      customer_phone: customer.phone || '',
      customer_cccd: customer.cccd || '',
    });
    setCustomerSearch(customer.name);
    setShowCustomerSuggestions(false);
  };

  const filteredContracts = contracts.filter(c => 
    c.customers?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.collaterals?.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <Input 
            placeholder="Tìm kiếm khách hàng, tài sản..." 
            className="pl-10 bg-white border-zinc-200"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger render={
            <Button className="bg-orange-600 hover:bg-orange-700 text-white font-bold shadow-lg shadow-orange-600/20">
              <Plus className="mr-2" size={18} />
              Tạo hợp đồng mới
            </Button>
          } />
          <DialogContent className="sm:max-w-[900px] p-0 overflow-hidden border-none shadow-2xl">
            <div className="bg-zinc-900 px-6 py-4 flex items-center justify-between">
              <DialogTitle className="text-white flex items-center gap-2">
                <FileText className="text-orange-500" size={20} />
                Tạo hợp đồng cầm đồ mới
              </DialogTitle>
              <Badge variant="outline" className="text-orange-500 border-orange-500/30 bg-orange-500/10">
                Nhập nhanh
              </Badge>
            </div>
            
            <ScrollArea className="max-h-[85vh]">
              <div className="p-6 space-y-8">
                {/* Block 1: Khách hàng */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 text-zinc-900 font-bold border-l-4 border-orange-500 pl-3">
                    <User size={18} className="text-orange-500" />
                    THÔNG TIN KHÁCH HÀNG
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-1 relative">
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Tên khách hàng *</Label>
                      <div className="relative">
                        <Input 
                          placeholder="Nhập tên khách..." 
                          value={customerSearch}
                          onChange={(e) => {
                            setCustomerSearch(e.target.value);
                            setNewContract({...newContract, customer_name: e.target.value, customer_id: ''});
                            setShowCustomerSuggestions(true);
                          }}
                          onFocus={() => setShowCustomerSuggestions(true)}
                          className="bg-white border-zinc-200 h-10"
                        />
                        {showCustomerSuggestions && customerSearch && (
                          <div className="absolute z-50 w-full mt-1 bg-white border border-zinc-200 rounded-lg shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-2">
                            {customers.filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase())).length > 0 ? (
                              customers
                                .filter(c => c.name.toLowerCase().includes(customerSearch.toLowerCase()))
                                .slice(0, 5)
                                .map(c => (
                                  <button
                                    key={c.id}
                                    className="w-full px-4 py-3 text-left hover:bg-orange-50 border-b border-zinc-50 last:border-none transition-colors group"
                                    onClick={() => handleSelectCustomer(c)}
                                  >
                                    <div className="font-bold text-zinc-900 group-hover:text-orange-700">{c.name}</div>
                                    <div className="text-[10px] text-zinc-500 flex items-center gap-3 mt-0.5">
                                      <span className="flex items-center gap-1"><Smartphone size={10} /> {c.phone || 'N/A'}</span>
                                      <span className="flex items-center gap-1"><CreditCard size={10} /> {c.cccd || 'N/A'}</span>
                                    </div>
                                  </button>
                                ))
                            ) : (
                              <div className="px-4 py-3 text-xs text-zinc-400 italic">Khách hàng mới</div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Số điện thoại</Label>
                      <Input 
                        placeholder="09xx..." 
                        value={newContract.customer_phone}
                        onChange={(e) => setNewContract({...newContract, customer_phone: e.target.value})}
                        className="bg-white border-zinc-200 h-10"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Số CCCD</Label>
                      <Input 
                        placeholder="Nhập số CCCD..." 
                        value={newContract.customer_cccd}
                        onChange={(e) => setNewContract({...newContract, customer_cccd: e.target.value})}
                        className="bg-white border-zinc-200 h-10"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div className="border-2 border-dashed border-zinc-200 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:border-orange-300 hover:bg-orange-50/30 transition-all cursor-pointer group">
                      <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                        <Upload size={18} className="text-zinc-400 group-hover:text-orange-600" />
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-bold text-zinc-600">CCCD Mặt trước</div>
                        <div className="text-[10px] text-zinc-400">JPG, PNG, PDF (Max 5MB)</div>
                      </div>
                    </div>
                    <div className="border-2 border-dashed border-zinc-200 rounded-xl p-4 flex flex-col items-center justify-center gap-2 hover:border-orange-300 hover:bg-orange-50/30 transition-all cursor-pointer group">
                      <div className="w-10 h-10 rounded-full bg-zinc-100 flex items-center justify-center group-hover:bg-orange-100 transition-colors">
                        <Upload size={18} className="text-zinc-400 group-hover:text-orange-600" />
                      </div>
                      <div className="text-center">
                        <div className="text-xs font-bold text-zinc-600">CCCD Mặt sau</div>
                        <div className="text-[10px] text-zinc-400">JPG, PNG, PDF (Max 5MB)</div>
                      </div>
                    </div>
                  </div>
                </section>

                <Separator className="bg-zinc-100" />

                {/* Block 2: Khoản vay */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 text-zinc-900 font-bold border-l-4 border-blue-500 pl-3">
                    <DollarSign size={18} className="text-blue-500" />
                    THÔNG TIN KHOẢN VAY
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Số tiền cầm (VND) *</Label>
                      <Input 
                        type="number" 
                        placeholder="0"
                        value={newContract.principal_amount || ''}
                        onChange={(e) => setNewContract({...newContract, principal_amount: Number(e.target.value)})}
                        className="bg-white border-zinc-200 h-10 font-bold text-blue-600 text-lg"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Lãi suất (%) *</Label>
                      <div className="flex gap-2">
                        <Input 
                          type="number" 
                          className="w-24 h-10 bg-white border-zinc-200"
                          value={newContract.interest_rate}
                          onChange={(e) => setNewContract({...newContract, interest_rate: Number(e.target.value)})}
                        />
                        <Select 
                          value={newContract.interest_type}
                          onValueChange={(val: any) => setNewContract({...newContract, interest_type: val})}
                        >
                          <SelectTrigger className="h-10 bg-white border-zinc-200">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="daily">/ ngày</SelectItem>
                            <SelectItem value="monthly">/ tháng</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Đóng lãi định kỳ</Label>
                      <Select 
                        value={newContract.payment_frequency}
                        onValueChange={(val: any) => setNewContract({...newContract, payment_frequency: val})}
                      >
                        <SelectTrigger className="h-10 bg-white border-zinc-200">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 lần / tháng</SelectItem>
                          <SelectItem value="2">2 lần / tháng (15 ngày)</SelectItem>
                          <SelectItem value="custom">Tùy chỉnh ngày</SelectItem>
                        </SelectContent>
                      </Select>
                      {newContract.payment_frequency === 'custom' && (
                        <Input 
                          placeholder="VD: 10 ngày/lần" 
                          value={newContract.custom_frequency}
                          onChange={(e) => setNewContract({...newContract, custom_frequency: e.target.value})}
                          className="mt-2 bg-white border-zinc-200 h-10"
                        />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Ngày bắt đầu</Label>
                      <Input 
                        type="date" 
                        value={newContract.start_date}
                        onChange={(e) => setNewContract({...newContract, start_date: e.target.value})}
                        className="bg-white border-zinc-200 h-10"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Ngày hết hạn</Label>
                      <Input 
                        type="date" 
                        value={newContract.due_date}
                        onChange={(e) => setNewContract({...newContract, due_date: e.target.value})}
                        className="bg-white border-zinc-200 h-10"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Tài khoản chi tiền *</Label>
                      <Select onValueChange={(val: string) => setNewContract({...newContract, account_id: val})}>
                        <SelectTrigger className="h-10 bg-white border-zinc-200">
                          <SelectValue placeholder="Chọn tài khoản" />
                        </SelectTrigger>
                        <SelectContent>
                          {accounts.map(a => (
                            <SelectItem key={a.id} value={a.id}>{a.name} (Dư: {formatCurrency(a.balance)})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Ghi chú hợp đồng</Label>
                    <Input 
                      placeholder="Ghi chú thêm về khoản vay..." 
                      value={newContract.contract_note}
                      onChange={(e) => setNewContract({...newContract, contract_note: e.target.value})}
                      className="bg-white border-zinc-200 h-10"
                    />
                  </div>
                </section>

                <Separator className="bg-zinc-100" />

                {/* Block 3: Tài sản */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2 text-zinc-900 font-bold border-l-4 border-emerald-500 pl-3">
                    <Package size={18} className="text-emerald-500" />
                    THÔNG TIN TÀI SẢN
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Loại tài sản *</Label>
                      <Select onValueChange={(val: string) => setNewContract({...newContract, asset_type_id: val})}>
                        <SelectTrigger className="h-10 bg-white border-zinc-200">
                          <SelectValue placeholder="Chọn loại tài sản" />
                        </SelectTrigger>
                        <SelectContent>
                          {assetTypes.map(t => (
                            <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs font-bold text-zinc-500 uppercase mb-1.5 block">Tên tài sản *</Label>
                      <Input 
                        placeholder="VD: iPhone 15 Pro Max, SH 150i..." 
                        value={newContract.asset_name}
                        onChange={(e) => setNewContract({...newContract, asset_name: e.target.value})}
                        className="bg-white border-zinc-200 h-10"
                      />
                    </div>
                  </div>

                  {newContract.asset_type_id && (
                    <div className="animate-in fade-in slide-in-from-top-4 duration-300">
                      <AssetForm 
                        typeCode={assetTypes.find(t => t.id === newContract.asset_type_id)?.code} 
                        details={assetDetails}
                        onChange={(key, val) => setAssetDetails({...assetDetails, [key]: val})}
                      />
                    </div>
                  )}

                  <div className="border-2 border-dashed border-zinc-200 rounded-xl p-6 flex flex-col items-center justify-center gap-3 hover:border-emerald-300 hover:bg-emerald-50/30 transition-all cursor-pointer group">
                    <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                      <Upload size={20} className="text-zinc-400 group-hover:text-emerald-600" />
                    </div>
                    <div className="text-center">
                      <div className="text-sm font-bold text-zinc-600">Hình ảnh tài sản / Giấy tờ khác</div>
                      <div className="text-xs text-zinc-400 mt-1">Kéo thả hoặc nhấn để tải lên (JPG, PNG, PDF)</div>
                    </div>
                  </div>
                </section>
              </div>
            </ScrollArea>

            <div className="bg-zinc-50 px-6 py-4 border-t border-zinc-200 flex items-center justify-between">
              <div className="flex items-center gap-2 text-zinc-400">
                <Info size={14} />
                <span className="text-[10px] uppercase font-bold tracking-wider">Số tiền cầm không thể sửa sau khi lưu</span>
              </div>
              <div className="flex gap-3">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} className="border-zinc-300">Hủy</Button>
                <Button 
                  onClick={handleAddContract} 
                  className="bg-orange-600 hover:bg-orange-700 text-white px-8 font-bold"
                  disabled={!newContract.customer_name || !newContract.principal_amount || !newContract.asset_type_id}
                >
                  Hoàn tất & Lưu hợp đồng
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-50">
            <TableRow>
              <TableHead className="font-bold text-zinc-900">Mã HĐ / Khách hàng</TableHead>
              <TableHead className="font-bold text-zinc-900">Tài sản</TableHead>
              <TableHead className="font-bold text-zinc-900">Tiền cầm / Lãi</TableHead>
              <TableHead className="font-bold text-zinc-900">Ngày hạn</TableHead>
              <TableHead className="font-bold text-zinc-900">Trạng thái</TableHead>
              <TableHead className="font-bold text-zinc-900 text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-zinc-400">Đang tải...</TableCell>
              </TableRow>
            ) : filteredContracts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-zinc-400 italic">Không tìm thấy hợp đồng nào</TableCell>
              </TableRow>
            ) : (
              filteredContracts.map((contract) => {
                const interestInfo = calculateInterest(
                  contract.principal_amount,
                  contract.interest_rate,
                  contract.interest_type,
                  contract.start_date
                );
                
                return (
                  <TableRow key={contract.id} className="hover:bg-zinc-50 transition-colors">
                    <TableCell>
                      <div className="font-bold text-zinc-900">{contract.customers?.name}</div>
                      <div className="text-[10px] text-zinc-400 uppercase font-medium">#{contract.id.slice(0, 8)}</div>
                    </TableCell>
                    <TableCell>
                      <div className="text-zinc-900 font-medium">{contract.collaterals?.name}</div>
                      <div className="text-xs text-zinc-500">{contract.collaterals?.brand} {contract.collaterals?.model}</div>
                    </TableCell>
                    <TableCell>
                      <div className="font-bold text-zinc-900">{formatCurrency(contract.principal_amount)}</div>
                      <div className="text-xs text-orange-600 font-medium">
                        Lãi: {formatCurrency(interestInfo.interest)} ({interestInfo.period} {interestInfo.unit})
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-zinc-600">{format(new Date(contract.due_date), 'dd/MM/yyyy')}</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={contract.status === 'active' ? 'default' : 'secondary'} className={cn(
                        contract.status === 'active' ? "bg-green-100 text-green-700 hover:bg-green-100" : "",
                        contract.status === 'overdue' ? "bg-red-100 text-red-700 hover:bg-red-100" : ""
                      )}>
                        {contract.status === 'active' ? 'Đang cầm' : 
                         contract.status === 'closed' ? 'Đã chuộc' : 
                         contract.status === 'overdue' ? 'Quá hạn' : 'Thanh lý'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-zinc-400 hover:text-blue-600"
                          onClick={() => generateContractPDF(contract, contract.customers, contract.collaterals)}
                        >
                          <Printer size={16} />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-green-600">
                          <DollarSign size={16} />
                        </Button>
                        <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-zinc-900">
                          <History size={16} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
