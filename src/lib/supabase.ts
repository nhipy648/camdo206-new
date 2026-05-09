import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Lazy initialization to prevent crash on startup if keys are missing
export const supabase = (supabaseUrl && supabaseAnonKey)
  ? createClient(supabaseUrl, supabaseAnonKey)
  : new Proxy({} as any, {
      get(_, prop) {
        if (prop === 'then') return undefined; // Handle potential promise-like behavior
        return () => {
          throw new Error(
            'Thiếu cấu hình Supabase. Vui lòng thiết lập VITE_SUPABASE_URL và VITE_SUPABASE_ANON_KEY trong phần Secrets.'
          );
        };
      }
    });

export type Tables = {
  customers: {
    id: string;
    name: string;
    phone: string;
    cccd: string;
    note: string;
    created_at: string;
  };
  asset_types: {
    id: string;
    name: string;
    code: string;
  };
  collaterals: {
    id: string;
    asset_type_id: string;
    name: string;
    brand: string;
    model: string;
    general_condition: string;
    estimated_value: number;
    image_url: string;
    note: string;
  };
  contracts: {
    id: string;
    customer_id: string;
    collateral_id: string;
    principal_amount: number;
    interest_rate: number;
    interest_type: 'daily' | 'monthly';
    start_date: string;
    due_date: string;
    status: 'active' | 'closed' | 'overdue' | 'liquidated';
    created_at: string;
  };
  payments: {
    id: string;
    contract_id: string;
    amount: number;
    payment_type: 'interest' | 'principal';
    payment_method: 'cash' | 'bank';
    account_id: string;
    payment_date: string;
    note: string;
  };
  accounts: {
    id: string;
    name: string;
    type: 'cash' | 'bank';
    balance: number;
  };
};
