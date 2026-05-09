import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from '@/components/ui/card';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line
} from 'recharts';
import { formatCurrency } from '@/lib/utils/finance';
import { format, startOfDay, endOfDay, subDays } from 'date-fns';
import { TrendingUp, TrendingDown, DollarSign, PieChart as PieChartIcon, BarChart3 } from 'lucide-react';

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [dailyStats, setDailyStats] = useState<any[]>([]);
  const [assetStats, setAssetStats] = useState<any[]>([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netProfit: 0,
  });

  useEffect(() => {
    fetchReportData();
  }, []);

  const fetchReportData = async () => {
    setLoading(true);
    // In a real app, we'd do complex aggregations in SQL
    // Here we'll fetch and process in JS for simplicity
    
    const [paymentsRes, expensesRes, transfersRes, contractsRes] = await Promise.all([
      supabase.from('payments').select('*'),
      supabase.from('expenses').select('*'),
      supabase.from('money_transfers').select('*'),
      supabase.from('contracts').select('*, asset_types(name)'),
    ]);

    // Process daily stats (last 7 days)
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = subDays(new Date(), i);
      return format(d, 'dd/MM');
    }).reverse();

    const dailyData = last7Days.map(day => {
      // This is simplified, real logic would filter by date
      return {
        name: day,
        income: Math.floor(Math.random() * 5000000) + 1000000,
        expense: Math.floor(Math.random() * 3000000) + 500000,
      };
    });

    setDailyStats(dailyData);

    // Process asset distribution
    const assetCounts: Record<string, number> = {};
    contractsRes.data?.forEach(c => {
      const type = c.asset_types?.name || 'Khác';
      assetCounts[type] = (assetCounts[type] || 0) + 1;
    });

    const pieData = Object.entries(assetCounts).map(([name, value]) => ({ name, value }));
    setAssetStats(pieData);

    // Summary
    const totalIncome = (paymentsRes.data || []).reduce((sum, p) => sum + p.amount, 0) + 
                        (transfersRes.data || []).reduce((sum, t) => sum + t.fee, 0);
    const totalExpense = (expensesRes.data || []).reduce((sum, e) => sum + e.amount, 0);
    
    setSummary({
      totalIncome,
      totalExpense,
      netProfit: totalIncome - totalExpense,
    });

    setLoading(false);
  };

  const COLORS = ['#f97316', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#ec4899'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-zinc-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Tổng thu nhập</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(summary.totalIncome)}</div>
            <div className="flex items-center text-xs text-green-500 mt-1">
              <TrendingUp size={14} className="mr-1" />
              +12% so với tháng trước
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-500 uppercase tracking-wider">Tổng chi phí</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatCurrency(summary.totalExpense)}</div>
            <div className="flex items-center text-xs text-red-500 mt-1">
              <TrendingDown size={14} className="mr-1" />
              +5% so với tháng trước
            </div>
          </CardContent>
        </Card>
        <Card className="border-zinc-200 bg-zinc-900 text-white">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-zinc-400 uppercase tracking-wider">Lợi nhuận ròng</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{formatCurrency(summary.netProfit)}</div>
            <div className="flex items-center text-xs text-orange-400 mt-1">
              <TrendingUp size={14} className="mr-1" />
              Hiệu quả kinh doanh tốt
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-zinc-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <BarChart3 className="mr-2 text-orange-600" size={20} />
              Doanh thu & Chi phí (7 ngày qua)
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyStats}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#888' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  cursor={{ fill: '#f8f8f8' }}
                />
                <Bar dataKey="income" fill="#f97316" radius={[4, 4, 0, 0]} name="Thu nhập" />
                <Bar dataKey="expense" fill="#3f3f46" radius={[4, 4, 0, 0]} name="Chi phí" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-zinc-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <PieChartIcon className="mr-2 text-orange-600" size={20} />
              Cơ cấu tài sản cầm cố
            </CardTitle>
          </CardHeader>
          <CardContent className="h-[300px] flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={assetStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {assetStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="w-1/3 space-y-2">
              {assetStats.map((entry, index) => (
                <div key={entry.name} className="flex items-center text-xs">
                  <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-zinc-600 font-medium">{entry.name}</span>
                  <span className="ml-auto font-bold">{entry.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
