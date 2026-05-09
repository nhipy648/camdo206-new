-- SQL Schema for PawnShop CRM

-- 1. Customers
CREATE TABLE IF NOT EXISTS customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    phone TEXT,
    cccd TEXT,
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Asset Types
CREATE TABLE IF NOT EXISTS asset_types (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Collaterals
CREATE TABLE IF NOT EXISTS collaterals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    asset_type_id UUID REFERENCES asset_types(id),
    name TEXT NOT NULL,
    brand TEXT,
    model TEXT,
    general_condition TEXT,
    estimated_value NUMERIC DEFAULT 0,
    image_url TEXT,
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Collateral Details
CREATE TABLE IF NOT EXISTS collateral_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    collateral_id UUID REFERENCES collaterals(id) ON DELETE CASCADE,
    field_key TEXT NOT NULL,
    field_value TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Accounts
CREATE TABLE IF NOT EXISTS accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT CHECK (type IN ('cash', 'bank')),
    balance NUMERIC DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Contracts
CREATE TABLE IF NOT EXISTS contracts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id),
    collateral_id UUID REFERENCES collaterals(id),
    principal_amount NUMERIC NOT NULL,
    interest_rate NUMERIC NOT NULL, -- percentage
    interest_type TEXT CHECK (interest_type IN ('daily', 'monthly')),
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    due_date DATE NOT NULL,
    status TEXT CHECK (status IN ('active', 'closed', 'overdue', 'liquidated')) DEFAULT 'active',
    note TEXT,
    payment_frequency TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Payments
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id UUID REFERENCES contracts(id),
    amount NUMERIC NOT NULL,
    payment_type TEXT CHECK (payment_type IN ('interest', 'principal')),
    payment_method TEXT CHECK (payment_method IN ('cash', 'bank')),
    account_id UUID REFERENCES accounts(id),
    payment_date TIMESTAMPTZ DEFAULT NOW(),
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Money Transfers
CREATE TABLE IF NOT EXISTS money_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sender_name TEXT,
    receiver_name TEXT,
    receiver_account TEXT,
    amount NUMERIC NOT NULL,
    fee NUMERIC DEFAULT 0,
    total_amount NUMERIC NOT NULL,
    account_id UUID REFERENCES accounts(id),
    note TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Expenses
CREATE TABLE IF NOT EXISTS expenses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    amount NUMERIC NOT NULL,
    account_id UUID REFERENCES accounts(id),
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Liquidations
CREATE TABLE IF NOT EXISTS liquidations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    contract_id UUID REFERENCES contracts(id),
    liquidation_price NUMERIC NOT NULL,
    liquidation_date TIMESTAMPTZ DEFAULT NOW(),
    profit_loss NUMERIC,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Initial Data
INSERT INTO asset_types (name, code) VALUES 
('Điện thoại', 'phone'),
('Xe máy', 'motorbike'),
('Ô tô', 'car'),
('Tablet', 'tablet'),
('Laptop', 'laptop'),
('Máy ảnh', 'camera'),
('Trang sức', 'jewelry'),
('Đồ điện tử khác', 'other')
ON CONFLICT (code) DO NOTHING;

INSERT INTO accounts (name, type, balance) VALUES 
('Tiền mặt', 'cash', 0),
('Ngân hàng', 'bank', 0)
ON CONFLICT DO NOTHING;
