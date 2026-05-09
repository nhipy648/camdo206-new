import React, { ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCcw, ShieldAlert } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      const isConfigError = this.state.error?.message.includes('VITE_SUPABASE_URL');

      return (
        <div className="min-h-screen bg-zinc-50 flex items-center justify-center p-4 font-sans">
          <div className="max-w-md w-full bg-white rounded-2xl border border-zinc-200 shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShieldAlert size={32} />
            </div>
            
            <h1 className="text-2xl font-bold text-zinc-900 mb-2">
              {isConfigError ? 'Chưa cấu hình hệ thống' : 'Đã xảy ra lỗi'}
            </h1>
            
            <p className="text-zinc-500 mb-8 leading-relaxed">
              {isConfigError 
                ? 'Hệ thống cần thông tin kết nối Supabase để hoạt động. Vui lòng kiểm tra lại các biến môi trường trong phần Settings.'
                : 'Ứng dụng gặp sự cố bất ngờ. Vui lòng thử tải lại trang hoặc liên hệ hỗ trợ.'}
            </p>

            <div className="bg-zinc-50 rounded-lg p-4 mb-8 text-left border border-zinc-100">
              <div className="flex items-center text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
                <AlertCircle size={14} className="mr-1" />
                Chi tiết lỗi
              </div>
              <code className="text-xs text-red-600 break-all font-mono">
                {this.state.error?.message || 'Lỗi không xác định'}
              </code>
            </div>

            <Button 
              onClick={this.handleReset}
              className="w-full bg-zinc-900 hover:bg-zinc-800 text-white py-6 rounded-xl font-bold transition-all flex items-center justify-center"
            >
              <RefreshCcw size={18} className="mr-2" />
              Tải lại ứng dụng
            </Button>
            
            {isConfigError && (
              <p className="mt-6 text-xs text-zinc-400 italic">
                Mẹo: Bạn có thể tìm thấy URL và Key trong bảng điều khiển Supabase của mình.
              </p>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
