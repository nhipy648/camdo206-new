import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, Package, Info } from 'lucide-react';
import { formatCurrency } from '@/lib/utils/finance';
import { cn } from '@/lib/utils';

export default function Assets() {
  const [assets, setAssets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('collaterals')
      .select('*, asset_types(name), contracts(status)')
      .order('created_at', { ascending: false });
    
    if (data) setAssets(data);
    setLoading(false);
  };

  const filteredAssets = assets.filter(a => 
    a.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.brand?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.model?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <Input 
            placeholder="Tìm kiếm tài sản, thương hiệu..." 
            className="pl-10 bg-white border-zinc-200"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-zinc-50">
            <TableRow>
              <TableHead className="font-bold text-zinc-900">Tài sản</TableHead>
              <TableHead className="font-bold text-zinc-900">Loại</TableHead>
              <TableHead className="font-bold text-zinc-900">Thương hiệu / Model</TableHead>
              <TableHead className="font-bold text-zinc-900">Giá trị ước tính</TableHead>
              <TableHead className="font-bold text-zinc-900">Trạng thái</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-zinc-400">Đang tải...</TableCell>
              </TableRow>
            ) : filteredAssets.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-10 text-zinc-400 italic">Không có tài sản nào</TableCell>
              </TableRow>
            ) : (
              filteredAssets.map((asset) => (
                <TableRow key={asset.id} className="hover:bg-zinc-50 transition-colors">
                  <TableCell>
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded bg-zinc-100 flex items-center justify-center mr-3 text-zinc-400">
                        <Package size={16} />
                      </div>
                      <div className="font-bold text-zinc-900">{asset.name}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px] font-bold uppercase border-zinc-200 text-zinc-600">
                      {asset.asset_types?.name}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="text-zinc-600">{asset.brand} {asset.model}</div>
                  </TableCell>
                  <TableCell className="font-mono text-zinc-900">
                    {formatCurrency(asset.estimated_value)}
                  </TableCell>
                  <TableCell>
                    <Badge className={cn(
                      "text-[10px] font-bold uppercase",
                      asset.contracts?.[0]?.status === 'active' ? "bg-green-100 text-green-700 hover:bg-green-100" : "bg-zinc-100 text-zinc-600 hover:bg-zinc-100"
                    )}>
                      {asset.contracts?.[0]?.status === 'active' ? 'Đang cầm' : 'Trống'}
                    </Badge>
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
