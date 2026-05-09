import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ArrowRightLeft, Send, Search, History, User, CreditCard, DollarSign } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils/finance';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

export default function Transfers() {
  const [transfers, setTransfers] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTransfer, setNewTransfer] = useState({
    sender_name: '',
    receiver_name: '',
    receiver_account: '',
    amount: 0,
    fee: 0,
    account_id: '',
    note: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [transfersRes, accountsRes] = await Promise.all([
      supabase.from('money_transfers').select('*').order('created_at', { ascending: false }),
      supabase.from('accounts').select('*'),
    ]);

    if (transfersRes.data) setTransfers(transfersRes.data);
    if (accountsRes.data) setAccounts(accountsRes.data);
    setLoading(false);
  };

  const handleTransfer = async () => {
    if (!newTransfer.receiver_name || !newTransfer.amount || !newTransfer.account_id) {
      toast.error('Vui lòng nhập đầy đủ thông tin bắt buộc');
      return;
    }

    const totalAmount = newTransfer.amount + newTransfer.fee;
    const account = accounts.find(a => a.id === newTransfer.account_id);

    if (account && account.balance < totalAmount) {
      toast.error('Số dư tài khoản không đủ');
      return;
    }

    try {
      const { data, error } = await supabase
        .from('money_transfers')
        .insert([{
          ...newTransfer,
          total_amount: totalAmount
        }])
        .select()
        .single();

      if (error) throw error;

      // Update account balance
      if (account) {
        await supabase.from('accounts').update({ balance: account.balance - totalAmount }).eq('id', account.id);
      }

      toast.success('Giao dịch chuyển tiền thành công');
      setTransfers([data, ...transfers]);
      setNewTransfer({
        sender_name: '',
        receiver_name: '',
        receiver_account: '',
        amount: 0,
        fee: 0,
        account_id: '',
        note: '',
      });
      fetchData();
    } catch (error: any) {
      toast.error('Lỗi: ' + error.message);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in duration-500">
      {/* Transfer Form */}
      <div className="lg:col-span-1 space-y-6">
        <Card className="border-zinc-200 shadow-sm">
          <CardHeader className="bg-zinc-900 text-white rounded-t-xl">
            <CardTitle className="text-lg flex items-center">
              <Send className="mr-2" size={20} />
              Tạo lệnh chuyển tiền
            </CardTitle>
            <CardDescription className="text-zinc-400">Dịch vụ chuyển tiền hộ khách hàng</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-4">
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-zinc-500">Người gửi</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <Input 
                  placeholder="Tên người gửi" 
                  className="pl-10"
                  value={newTransfer.sender_name}
                  onChange={(e) => setNewTransfer({...newTransfer, sender_name: e.target.value})}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-zinc-500">Người nhận *</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <Input 
                  placeholder="Tên người nhận" 
                  className="pl-10"
                  value={newTransfer.receiver_name}
                  onChange={(e) => setNewTransfer({...newTransfer, receiver_name: e.target.value})}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-zinc-500">Số tài khoản nhận</Label>
              <div className="relative">
                <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                <Input 
                  placeholder="STK, Ngân hàng..." 
                  className="pl-10"
                  value={newTransfer.receiver_account}
                  onChange={(e) => setNewTransfer({...newTransfer, receiver_account: e.target.value})}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-zinc-500">Số tiền *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
                  <Input 
                    type="number" 
                    className="pl-10"
                    value={newTransfer.amount}
                    onChange={(e) => setNewTransfer({...newTransfer, amount: Number(e.target.value)})}
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label className="text-xs font-bold uppercase text-zinc-500">Phí dịch vụ</Label>
                <Input 
                  type="number" 
                  value={newTransfer.fee}
                  onChange={(e) => setNewTransfer({...newTransfer, fee: Number(e.target.value)})}
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-zinc-500">Tài khoản nguồn *</Label>
              <Select onValueChange={(val: string) => setNewTransfer({...newTransfer, account_id: val})}>
                <SelectTrigger>
                  <SelectValue placeholder="Chọn tài khoản" />
                </SelectTrigger>
                <SelectContent>
                  {accounts.map(a => (
                    <SelectItem key={a.id} value={a.id}>{a.name} (Dư: {formatCurrency(a.balance)})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label className="text-xs font-bold uppercase text-zinc-500">Ghi chú</Label>
              <Input 
                placeholder="Nội dung chuyển tiền..." 
                value={newTransfer.note}
                onChange={(e) => setNewTransfer({...newTransfer, note: e.target.value})}
              />
            </div>
            
            <div className="pt-4 border-t border-zinc-100">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm text-zinc-500">Tổng cộng:</span>
                <span className="text-xl font-bold text-orange-600">{formatCurrency(newTransfer.amount + newTransfer.fee)}</span>
              </div>
              <Button onClick={handleTransfer} className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-6">
                THỰC HIỆN CHUYỂN TIỀN
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Transfer History */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
            <h3 className="font-bold text-zinc-900 flex items-center">
              <History className="mr-2 text-zinc-400" size={18} />
              Lịch sử chuyển tiền
            </h3>
            <div className="relative w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={14} />
              <Input placeholder="Tìm kiếm..." className="pl-8 h-8 text-xs" />
            </div>
          </div>
          <Table>
            <TableHeader className="bg-zinc-50">
              <TableRow>
                <TableHead className="font-bold text-zinc-900">Ngày</TableHead>
                <TableHead className="font-bold text-zinc-900">Người gửi/nhận</TableHead>
                <TableHead className="font-bold text-zinc-900">Số tiền</TableHead>
                <TableHead className="font-bold text-zinc-900">Phí</TableHead>
                <TableHead className="font-bold text-zinc-900 text-right">Tổng</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-zinc-400">Đang tải...</TableCell>
                </TableRow>
              ) : transfers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-zinc-400 italic">Chưa có giao dịch nào</TableCell>
                </TableRow>
              ) : (
                transfers.map((t) => (
                  <TableRow key={t.id} className="hover:bg-zinc-50 transition-colors">
                    <TableCell className="text-zinc-500 text-xs">
                      {format(new Date(t.created_at), 'dd/MM/yyyy HH:mm')}
                    </TableCell>
                    <TableCell>
                      <div className="text-sm font-bold text-zinc-900">{t.receiver_name}</div>
                      <div className="text-[10px] text-zinc-400 uppercase">Từ: {t.sender_name || 'Khách lẻ'}</div>
                    </TableCell>
                    <TableCell className="text-zinc-600 text-sm">
                      {formatCurrency(t.amount)}
                    </TableCell>
                    <TableCell className="text-zinc-400 text-sm">
                      {formatCurrency(t.fee)}
                    </TableCell>
                    <TableCell className="text-right font-bold text-zinc-900">
                      {formatCurrency(t.total_amount)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
