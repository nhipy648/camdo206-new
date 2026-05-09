import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { 
  FileText, 
  AlertCircle, 
  Clock, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight,
  Plus,
  DollarSign,
  ArrowRightLeft,
  Settings
} from 'lucide-react';
import { formatCurrency } from '@/lib/utils/finance';
import { format, addDays, isAfter, isBefore, parseISO } from 'date-fns';
import { cn } from '@/lib/utils';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({
    activeContracts: 0,
    totalPrincipal: 0,
    overdueCount: 0,
    upcomingCount: 0,
  });

  const [recentContracts, setRecentContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [contractsRes, overdueRes, upcomingRes] = await Promise.all([
        supabase.from('contracts').select('*, customers(name), collaterals(name)').order('created_at', { ascending: false }).limit(5),
        supabase.from('contracts').select('id', { count: 'exact' }).eq('status', 'overdue'),
        supabase.from('contracts').select('id', { count: 'exact' }).eq('status', 'active').lte('due_date', format(addDays(new Date(), 3), 'yyyy-MM-dd')),
      ]);

      const { data: allActive } = await supabase.from('contracts').select('principal_amount').eq('status', 'active');
      
      setStats({
        activeContracts: allActive?.length || 0,
        totalPrincipal: allActive?.reduce((sum, c) => sum + Number(c.principal_amount), 0) || 0,
        overdueCount: overdueRes.count || 0,
        upcomingCount: upcomingRes.count || 0,
      });

      setRecentContracts(contractsRes.data?.map(c => ({
        id: c.id,
        customer_name: c.customers?.name,
        asset_name: c.collaterals?.name,
        principal_amount: c.principal_amount,
        due_date: c.due_date,
        status: c.status
      })) || []);

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Hợp đồng đang mở" 
          value={stats.activeContracts.toString()} 
          icon={FileText} 
          trend="+2 hôm nay"
          color="blue"
        />
        <StatCard 
          title="Tổng vốn cho vay" 
          value={formatCurrency(stats.totalPrincipal)} 
          icon={TrendingUp} 
          trend="+5.2% tháng này"
          color="green"
        />
        <StatCard 
          title="Hợp đồng quá hạn" 
          value={stats.overdueCount.toString()} 
          icon={AlertCircle} 
          trend="Cần xử lý ngay"
          color="red"
        />
        <StatCard 
          title="Sắp đến hạn (3 ngày)" 
          value={stats.upcomingCount.toString()} 
          icon={Clock} 
          trend="Nhắc khách đóng lãi"
          color="orange"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Activity */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-zinc-100 flex items-center justify-between">
            <h3 className="font-bold text-zinc-900">Hợp đồng mới nhất</h3>
            <button className="text-sm text-orange-600 font-medium hover:underline">Xem tất cả</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-zinc-50 text-zinc-500 uppercase text-[10px] font-bold tracking-wider">
                <tr>
                  <th className="px-6 py-3">Khách hàng</th>
                  <th className="px-6 py-3">Tài sản</th>
                  <th className="px-6 py-3">Số tiền</th>
                  <th className="px-6 py-3">Ngày hạn</th>
                  <th className="px-6 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {recentContracts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center text-zinc-400 italic">
                      Chưa có dữ liệu hợp đồng
                    </td>
                  </tr>
                ) : (
                  recentContracts.map((c) => (
                    <tr key={c.id} className="hover:bg-zinc-50 transition-colors">
                      <td className="px-6 py-4 font-medium text-zinc-900">{c.customer_name}</td>
                      <td className="px-6 py-4 text-zinc-600">{c.asset_name}</td>
                      <td className="px-6 py-4 font-mono text-zinc-900">{formatCurrency(c.principal_amount)}</td>
                      <td className="px-6 py-4 text-zinc-600">{format(new Date(c.due_date), 'dd/MM/yyyy')}</td>
                      <td className="px-6 py-4">
                        <span className="px-2 py-1 rounded-full text-[10px] font-bold uppercase bg-green-100 text-green-700">
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions & Reminders */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
            <h3 className="font-bold text-zinc-900 mb-4">Thao tác nhanh</h3>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/contracts">
                <QuickActionBtn label="Cầm đồ mới" color="orange" className="w-full" />
              </Link>
              <Link to="/contracts">
                <QuickActionBtn label="Đóng lãi" color="blue" className="w-full" />
              </Link>
              <Link to="/transfers">
                <QuickActionBtn label="Chuyển tiền" color="green" className="w-full" />
              </Link>
              <Link to="/accounts">
                <QuickActionBtn label="Chi phí" color="zinc" className="w-full" />
              </Link>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm">
            <h3 className="font-bold text-zinc-900 mb-4 text-red-600 flex items-center">
              <AlertCircle size={18} className="mr-2" />
              Cần lưu ý
            </h3>
            <div className="space-y-4">
              <ReminderItem 
                title="Nguyễn Văn A" 
                desc="Quá hạn 2 ngày - Xe SH" 
                time="Hôm qua" 
                type="overdue" 
              />
              <ReminderItem 
                title="Trần Thị B" 
                desc="Sắp đến hạn - iPhone 15" 
                time="Ngày mai" 
                type="upcoming" 
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, trend, color }: any) {
  const colors: any = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
    orange: "bg-orange-50 text-orange-600",
    zinc: "bg-zinc-50 text-zinc-600",
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-zinc-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={cn("p-2 rounded-lg", colors[color])}>
          <Icon size={24} />
        </div>
        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Thống kê</span>
      </div>
      <div>
        <h4 className="text-zinc-500 text-sm font-medium mb-1">{title}</h4>
        <div className="text-2xl font-bold text-zinc-900 mb-2">{value}</div>
        <div className="text-xs font-medium text-zinc-400 flex items-center">
          {trend.includes('+') ? <ArrowUpRight size={14} className="mr-1 text-green-500" /> : <AlertCircle size={14} className="mr-1 text-orange-500" />}
          {trend}
        </div>
      </div>
    </div>
  );
}

function QuickActionBtn({ label, color, className }: any) {
  const colors: any = {
    orange: "bg-orange-600 hover:bg-orange-700 text-white",
    blue: "bg-blue-600 hover:bg-blue-700 text-white",
    green: "bg-emerald-600 hover:bg-emerald-700 text-white",
    zinc: "bg-zinc-800 hover:bg-zinc-900 text-white",
  };

  return (
    <button className={cn("py-3 px-2 rounded-lg text-xs font-bold transition-all transform active:scale-95", colors[color], className)}>
      {label}
    </button>
  );
}

function ReminderItem({ title, desc, time, type }: any) {
  return (
    <div className="flex items-start space-x-3 p-3 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer border border-transparent hover:border-zinc-100">
      <div className={cn(
        "w-2 h-2 mt-1.5 rounded-full shrink-0",
        type === 'overdue' ? "bg-red-500" : "bg-orange-500"
      )} />
      <div className="flex-1 min-w-0">
        <div className="text-sm font-bold text-zinc-900 truncate">{title}</div>
        <div className="text-xs text-zinc-500 truncate">{desc}</div>
      </div>
      <div className="text-[10px] font-bold text-zinc-400 uppercase">{time}</div>
    </div>
  );
}
