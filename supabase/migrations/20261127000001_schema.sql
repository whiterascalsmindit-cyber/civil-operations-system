-- Complete Supabase PostgreSQL Schema for CivilOS

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Companies
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    gstin VARCHAR(15),
    currency VARCHAR(10) DEFAULT 'INR',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects
CREATE TABLE IF NOT EXISTS projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    client_name VARCHAR(255),
    location VARCHAR(255),
    status VARCHAR(50) DEFAULT 'in_progress',
    start_date DATE NOT NULL,
    expected_completion_date DATE,
    budget_paise BIGINT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Work Packages
CREATE TABLE IF NOT EXISTS work_packages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    order_index INT DEFAULT 0
);

-- Workers
CREATE TABLE IF NOT EXISTS workers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    assigned_project_id UUID REFERENCES projects(id),
    worker_code VARCHAR(50) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    category_name VARCHAR(100) NOT NULL,
    daily_wage_paise BIGINT NOT NULL,
    standard_hours_per_day NUMERIC(4, 2) DEFAULT 8.0,
    overtime_multiplier NUMERIC(4, 2) DEFAULT 1.0,
    is_active BOOLEAN DEFAULT TRUE,
    date_of_joining DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Attendance Sessions
CREATE TABLE IF NOT EXISTS attendance_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    check_in_time TIMESTAMPTZ NOT NULL,
    check_out_time TIMESTAMPTZ,
    break_minutes INT DEFAULT 0,
    regular_hours NUMERIC(5, 2) DEFAULT 0,
    overtime_hours NUMERIC(5, 2) DEFAULT 0,
    total_hours NUMERIC(5, 2) DEFAULT 0,
    earned_wage_paise BIGINT DEFAULT 0,
    status VARCHAR(30) DEFAULT 'checked_in',
    supervisor_name VARCHAR(100) DEFAULT 'Site Supervisor',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Materials
CREATE TABLE IF NOT EXISTS materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    category_name VARCHAR(100) NOT NULL,
    uom VARCHAR(50) NOT NULL,
    min_stock_level NUMERIC(12, 2) DEFAULT 0,
    current_stock NUMERIC(12, 2) DEFAULT 0,
    avg_unit_price_paise BIGINT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Material Receipts (GRN)
CREATE TABLE IF NOT EXISTS material_receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    receipt_number VARCHAR(50) NOT NULL,
    supplier_name VARCHAR(255) NOT NULL,
    material_id UUID NOT NULL REFERENCES materials(id),
    material_name VARCHAR(255) NOT NULL,
    quantity NUMERIC(12, 2) NOT NULL,
    uom VARCHAR(50) NOT NULL,
    unit_price_paise BIGINT NOT NULL,
    total_amount_paise BIGINT NOT NULL,
    receipt_date DATE NOT NULL,
    invoice_number VARCHAR(100),
    received_by VARCHAR(100) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Material Consumptions
CREATE TABLE IF NOT EXISTS material_consumptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    material_id UUID NOT NULL REFERENCES materials(id),
    material_name VARCHAR(255) NOT NULL,
    work_package_name VARCHAR(255),
    quantity NUMERIC(12, 2) NOT NULL,
    uom VARCHAR(50) NOT NULL,
    consumption_date DATE NOT NULL,
    recorded_by VARCHAR(100) NOT NULL,
    purpose_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactional Stock Ledger
CREATE TABLE IF NOT EXISTS stock_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
    transaction_date DATE NOT NULL,
    transaction_type VARCHAR(30) NOT NULL,
    quantity NUMERIC(12, 2) NOT NULL,
    balance_after NUMERIC(12, 2) NOT NULL,
    unit_price_paise BIGINT DEFAULT 0,
    reference_id UUID,
    notes TEXT,
    recorded_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Expenses
CREATE TABLE IF NOT EXISTS expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    supplier_name VARCHAR(255),
    material_receipt_id UUID,
    description TEXT NOT NULL,
    amount_paise BIGINT NOT NULL,
    expense_date DATE NOT NULL,
    payment_status VARCHAR(30) DEFAULT 'unpaid',
    paid_amount_paise BIGINT DEFAULT 0,
    recorded_by VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    expense_id UUID REFERENCES expenses(id),
    supplier_name VARCHAR(255),
    amount_paise BIGINT NOT NULL,
    payment_mode VARCHAR(30) NOT NULL,
    reference_number VARCHAR(100),
    payment_date DATE NOT NULL,
    disbursed_by VARCHAR(100) NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activity Logs
CREATE TABLE IF NOT EXISTS activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(100),
    details TEXT,
    user_name VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
