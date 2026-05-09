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
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Wallet, Plus, ArrowUpRight, ArrowDownRight, History, Landmark, Banknote } from 'lucide-react';
import { toast } from 'sonner';
import { formatCurrency } from '@/lib/utils/finance';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';

export default function Accounts() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExpenseDialogOpen, setIsExpenseDialogOpen] = useState(false);
  const [newExpense, setNewExpense] = useState({ amount: 0, account_id: '', description: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [accountsRes, paymentsRes, expensesRes, transfersRes] = await Promise.all([
      supabase.from('accounts').select('*'),
      supabase.from('payments').select('*, contracts(customers(name))').order('payment_date', { ascending: false }).limit(10),
      supabase.from('expenses').select('*').order('created_at', { ascending: false }).limit(10),
      supabase.from('money_transfers').select('*').order('created_at', { ascending: false }).limit(10),
    ]);

    if (accountsRes.data) setAccounts(accountsRes.data);
    
    // Combine transactions for history
    const combined: any[] = [
      ...(paymentsRes.data || []).map(p => ({
        id: p.id,
        type: 'income',
        category: p.payment_type === 'interest' ? 'Đóng lãi' : 'Trả gốc',
        amount: p.amount,
        account_id: p.account_id,
        date: p.payment_date,
        note: `HĐ: ${p.contracts?.customers?.name}`,
      })),
      ...(expensesRes.data || []).map(e => ({
        id: e.id,
        type: 'expense',
        category: 'Chi phí',
        amount: e.amount,
        account_id: e.account_id,
        date: e.created_at,
        note: e.description,
      })),
      ...(transfersRes.data || []).map(t => ({
        id: t.id,
        type: 'expense',
        category: 'Chuyển tiền',
        amount: t.total_amount,
        account_id: t.account_id,
        date: t.created_at,
        note: `Đến: ${t.receiver_name}`,
      }))
    ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    setTransactions(combined.slice(0, 20));
    setLoading(false);
  };

  const handleAddExpense = async () => {
    if (!newExpense.amount || !newExpense.account_id) {
      toast.error('Vui lòng nhập đầy đủ thông tin');
      return;
    }

    try {
      const { error: expenseError } = await supabase
        .from('expenses')
        .insert([newExpense]);

      if (expenseError) throw expenseError;

      const account = accounts.find(a => a.id === newExpense.account_id);
      if (account) {
        await supabase.from('accounts').update({ balance: account.balance - newExpense.amount }).eq('id', account.id);
      }

      toast.success('Đã ghi nhận chi phí');
      setIsExpenseDialogOpen(false);
      setNewExpense({ amount: 0, account_id: '', description: '' });
      fetchData();
    } catch (error: any) {
      toast.error('Lỗi: ' + error.message);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-zinc-900">Quản lý tài khoản & Dòng tiền</h2>
        <Dialog open={isExpenseDialogOpen} onOpenChange={setIsExpenseDialogOpen}>
          <DialogTrigger render={
            <Button variant="outline" className="border-zinc-200">
              <Plus className="mr-2" size={18} />
              Ghi nhận chi phí
            </Button>
          } />
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Ghi nhận chi phí mới</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Số tiền (VND)</Label>
                <Input 
                  type="number" 
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({...newExpense, amount: Number(e.target.value)})}
                />
              </div>
              <div className="grid gap-2">
                <Label>Tài khoản chi</Label>
                <Select onValueChange={(val: string) => setNewExpense({...newExpense, account_id: val})}>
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
                <Label>Nội dung chi</Label>
                <Input 
                  placeholder="Tiền điện, tiền nước, trà đá..." 
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({...newExpense, description: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsExpenseDialogOpen(false)}>Hủy</Button>
              <Button onClick={handleAddExpense} className="bg-zinc-900 text-white">Lưu chi phí</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {accounts.map((account) => (
          <Card key={account.id} className="border-zinc-200 shadow-sm overflow-hidden">
            <CardHeader className={cn(
              "flex flex-row items-center justify-between space-y-0 pb-2",
              account.type === 'cash' ? "bg-orange-50" : "bg-blue-50"
            )}>
              <CardTitle className="text-sm font-bold uppercase tracking-wider text-zinc-600">
                {account.name}
              </CardTitle>
              {account.type === 'cash' ? <Banknote className="text-orange-600" size={20} /> : <Landmark className="text-blue-600" size={20} />}
            </CardHeader>
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-zinc-900">{formatCurrency(account.balance)}</div>
              <p className="text-xs text-zinc-500 mt-1">Số dư khả dụng hiện tại</p>
              <div className="mt-6 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 text-xs">Nạp tiền</Button>
                <Button variant="outline" size="sm" className="flex-1 text-xs">Rút tiền</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
          <h3 className="font-bold text-zinc-900 flex items-center">
            <History className="mr-2 text-zinc-400" size={18} />
            Lịch sử giao dịch gần đây
          </h3>
        </div>
        <Table>
          <TableHeader className="bg-zinc-50">
            <TableRow>
              <TableHead className="font-bold text-zinc-900">Ngày</TableHead>
              <TableHead className="font-bold text-zinc-900">Loại</TableHead>
              <TableHead className="font-bold text-zinc-900">Tài khoản</TableHead>
              <TableHead className="font-bold text-zinc-900">Nội dung</TableHead>
              <TableHead className="font-bold text-zinc-900 text-right">Số tiền</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-zinc-400">Đang tải...</TableCell>
              </TableRow>
            ) : transactions.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-zinc-400 italic">Chưa có giao dịch nào</TableCell>
              </TableRow>
            ) : (
              transactions.map((tx) => (
                <TableRow key={tx.id} className="hover:bg-zinc-50 transition-colors">
                  <TableCell className="text-zinc-500 text-xs">
                    {format(new Date(tx.date), 'dd/MM/yyyy HH:mm')}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className={cn(
                      "text-[10px] font-bold uppercase",
                      tx.type === 'income' ? "border-green-200 text-green-600 bg-green-50" : "border-red-200 text-red-600 bg-red-50"
                    )}>
                      {tx.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-zinc-600 text-sm">
                    {accounts.find(a => a.id === tx.account_id)?.name}
                  </TableCell>
                  <TableCell className="text-zinc-500 text-sm italic">
                    {tx.note}
                  </TableCell>
                  <TableCell className={cn(
                    "text-right font-bold",
                    tx.type === 'income' ? "text-green-600" : "text-red-600"
                  )}>
                    {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

// I need to fix the Select import in the previous file too, I used it but didn't import all parts
import { 
  Select,
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
