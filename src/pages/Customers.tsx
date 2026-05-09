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
import { Search, Plus, UserPlus, Phone, CreditCard, MoreVertical, Edit, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function Customers() {
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newCustomer, setNewCustomer] = useState({ name: '', phone: '', cccd: '', note: '' });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) {
      toast.error('Lỗi khi tải danh sách khách hàng');
    } else {
      setCustomers(data || []);
    }
    setLoading(false);
  };

  const handleAddCustomer = async () => {
    if (!newCustomer.name) {
      toast.error('Vui lòng nhập tên khách hàng');
      return;
    }

    const { data, error } = await supabase
      .from('customers')
      .insert([newCustomer])
      .select();

    if (error) {
      toast.error('Lỗi khi thêm khách hàng');
    } else {
      toast.success('Đã thêm khách hàng thành công');
      setCustomers([data[0], ...customers]);
      setIsAddDialogOpen(false);
      setNewCustomer({ name: '', phone: '', cccd: '', note: '' });
    }
  };

  const filteredCustomers = customers.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.phone?.includes(searchTerm) ||
    c.cccd?.includes(searchTerm)
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <Input 
            placeholder="Tìm kiếm tên, số điện thoại, CCCD..." 
            className="pl-10 bg-white border-zinc-200"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger render={
            <Button className="bg-orange-600 hover:bg-orange-700 text-white">
              <UserPlus className="mr-2" size={18} />
              Thêm khách hàng
            </Button>
          } />
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Thêm khách hàng mới</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Họ và tên *</Label>
                <Input 
                  id="name" 
                  value={newCustomer.name} 
                  onChange={(e) => setNewCustomer({...newCustomer, name: e.target.value})}
                  placeholder="Nguyễn Văn A" 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Số điện thoại</Label>
                <Input 
                  id="phone" 
                  value={newCustomer.phone} 
                  onChange={(e) => setNewCustomer({...newCustomer, phone: e.target.value})}
                  placeholder="090xxxxxxx" 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cccd">Số CCCD</Label>
                <Input 
                  id="cccd" 
                  value={newCustomer.cccd} 
                  onChange={(e) => setNewCustomer({...newCustomer, cccd: e.target.value})}
                  placeholder="012345678910" 
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="note">Ghi chú</Label>
                <Input 
                  id="note" 
                  value={newCustomer.note} 
                  onChange={(e) => setNewCustomer({...newCustomer, note: e.target.value})}
                  placeholder="Khách quen, uy tín..." 
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>Hủy</Button>
              <Button onClick={handleAddCustomer} className="bg-orange-600 hover:bg-orange-700">Lưu khách hàng</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-50">
            <TableRow>
              <TableHead className="font-bold text-zinc-900">Khách hàng</TableHead>
              <TableHead className="font-bold text-zinc-900">Liên hệ</TableHead>
              <TableHead className="font-bold text-zinc-900">CCCD</TableHead>
              <TableHead className="font-bold text-zinc-900">Ghi chú</TableHead>
              <TableHead className="font-bold text-zinc-900 text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-zinc-400">Đang tải...</TableCell>
              </TableRow>
            ) : filteredCustomers.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-zinc-400 italic">Không tìm thấy khách hàng nào</TableCell>
              </TableRow>
            ) : (
              filteredCustomers.map((customer) => (
                <TableRow key={customer.id} className="hover:bg-zinc-50 transition-colors">
                  <TableCell>
                    <div className="font-bold text-zinc-900">{customer.name}</div>
                    <div className="text-[10px] text-zinc-400 uppercase font-medium">ID: {customer.id.slice(0, 8)}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-zinc-600">
                      <Phone size={14} className="mr-2 text-zinc-400" />
                      {customer.phone || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center text-zinc-600">
                      <CreditCard size={14} className="mr-2 text-zinc-400" />
                      {customer.cccd || 'N/A'}
                    </div>
                  </TableCell>
                  <TableCell className="max-w-xs truncate text-zinc-500 italic">
                    {customer.note || '-'}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-zinc-900">
                        <Edit size={16} />
                      </Button>
                      <Button variant="ghost" size="icon" className="text-zinc-400 hover:text-red-600">
                        <Trash2 size={16} />
                      </Button>
                    </div>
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
