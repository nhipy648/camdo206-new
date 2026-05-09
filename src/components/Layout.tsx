import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Package, 
  Wallet, 
  ArrowRightLeft, 
  BarChart3, 
  Menu,
  X,
  LogOut,
  Bell
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Toaster } from '@/components/ui/sonner';
import { cn } from '@/lib/utils';

interface LayoutProps {
  children: React.ReactNode;
}

const navItems = [
  { name: 'Tổng quan', path: '/', icon: LayoutDashboard },
  { name: 'Khách hàng', path: '/customers', icon: Users },
  { name: 'Hợp đồng', path: '/contracts', icon: FileText },
  { name: 'Tài sản', path: '/assets', icon: Package },
  { name: 'Tài khoản', path: '/accounts', icon: Wallet },
  { name: 'Chuyển tiền', path: '/transfers', icon: ArrowRightLeft },
  { name: 'Báo cáo', path: '/reports', icon: BarChart3 },
];

export default function Layout({ children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();

  return (
    <div className="flex h-screen bg-zinc-50 text-zinc-900 font-sans">
      {/* Sidebar */}
      <aside 
        className={cn(
          "bg-white border-r border-zinc-200 transition-all duration-300 flex flex-col",
          isSidebarOpen ? "w-64" : "w-20"
        )}
      >
        <div className="p-6 flex items-center justify-between">
          {isSidebarOpen && (
            <div className="font-bold text-xl tracking-tight text-zinc-900">
              PAWN<span className="text-orange-600">CRM</span>
            </div>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="text-zinc-500"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>

        <ScrollArea className="flex-1 px-3">
          <nav className="space-y-1">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "flex items-center p-3 rounded-lg transition-colors group",
                    isActive 
                      ? "bg-orange-50 text-orange-600" 
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                  )}
                >
                  <item.icon size={20} className={cn(isActive ? "text-orange-600" : "text-zinc-400 group-hover:text-zinc-900")} />
                  {isSidebarOpen && <span className="ml-3 font-medium">{item.name}</span>}
                </Link>
              );
            })}
          </nav>
        </ScrollArea>

        <div className="p-4 border-t border-zinc-100">
          <Button variant="ghost" className="w-full justify-start text-zinc-500 hover:text-zinc-900">
            <LogOut size={20} />
            {isSidebarOpen && <span className="ml-3">Đăng xuất</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-bottom border-zinc-200 flex items-center justify-between px-8">
          <h1 className="text-lg font-semibold text-zinc-800">
            {navItems.find(item => item.path === location.pathname)?.name || 'Hệ thống'}
          </h1>
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="icon" className="relative text-zinc-500">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-orange-600 rounded-full border-2 border-white"></span>
            </Button>
            <div className="h-8 w-8 rounded-full bg-zinc-200 flex items-center justify-center text-xs font-bold text-zinc-600">
              AD
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>
      <Toaster position="top-right" />
    </div>
  );
}
