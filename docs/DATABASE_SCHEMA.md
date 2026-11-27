# Database Schema Specification
## Civil Project Operations System (CivilOS)

---

## 1. Schema Design Principles
1. **Multi-Tenant Foundation:** All entity rows are partitioned by `company_id`. Operational records are also assigned a `project_id`.
2. **Financial Precision:** Currency is stored as exact 64-bit integer paise (`BIGINT` paise, e.g. ₹800.00 = `80000`) or `NUMERIC(14, 2)` to eliminate floating-point arithmetic errors.
3. **Immutable Ledgers:** Inventory balances and worker financial positions are derived from auditable, insert-only transactions (`stock_ledger` and `wage_bills` / `labour_payments`).
4. **Auditability:** Every transaction logs `created_by`, `created_at`, `updated_at`, and client `idempotency_key`.

---

## 2. Complete PostgreSQL DDL Schema

```sql
-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. TENANCY & USERS
-- ============================================================================

CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    legal_name VARCHAR(255),
    gstin VARCHAR(15),
    phone VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    state VARCHAR(100),
    currency VARCHAR(10) DEFAULT 'INR',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE user_profiles (
    id UUID PRIMARY KEY, -- Maps to auth.users.id
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE RESTRICT,
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(50) NOT NULL CHECK (role IN ('owner', 'project_manager', 'site_supervisor', 'accountant')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 2. PROJECTS & SITES
-- ============================================================================

CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    project_code VARCHAR(50) NOT NULL,
    name VARCHAR(255) NOT NULL,
    client_name VARCHAR(255),
    location VARCHAR(255),
    status VARCHAR(50) DEFAULT 'in_progress' CHECK (status IN ('planning', 'in_progress', 'on_hold', 'completed')),
    start_date DATE NOT NULL,
    expected_completion_date DATE,
    budget_paise BIGINT DEFAULT 0, -- In Paise
    project_manager_id UUID REFERENCES user_profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (company_id, project_code)
);

CREATE TABLE project_sites (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL, -- e.g. "Tower A", "Basement Block", "Substation"
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE project_members (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (project_id, user_id)
);

CREATE TABLE work_packages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL, -- e.g. "RCC Superstructure", "Excavation", "Masonry"
    description TEXT,
    order_index INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    work_package_id UUID NOT NULL REFERENCES work_packages(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    status VARCHAR(50) DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'under_review', 'completed')),
    progress_percent INT DEFAULT 0 CHECK (progress_percent >= 0 AND progress_percent <= 100),
    assigned_to UUID REFERENCES user_profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 3. LABOUR & ATTENDANCE MANAGEMENT
-- ============================================================================

CREATE TABLE worker_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- e.g. "Mason", "Bar Bender", "Carpenter", "General Labour"
    description TEXT,
    default_daily_wage_paise BIGINT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (company_id, name)
);

CREATE TABLE workers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    assigned_project_id UUID REFERENCES projects(id),
    worker_code VARCHAR(50) NOT NULL, -- e.g. "WRK-001"
    full_name VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    category_id UUID NOT NULL REFERENCES worker_categories(id),
    daily_wage_paise BIGINT NOT NULL, -- Individual base daily wage in paise
    standard_hours_per_day NUMERIC(4, 2) DEFAULT 8.0,
    overtime_multiplier NUMERIC(4, 2) DEFAULT 1.0, -- Multiplier for hourly rate
    is_active BOOLEAN DEFAULT TRUE,
    date_of_joining DATE DEFAULT CURRENT_DATE,
    photo_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (company_id, worker_code)
);

CREATE TABLE attendance_days (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    attendance_date DATE NOT NULL,
    is_finalized BOOLEAN DEFAULT FALSE,
    finalized_by UUID REFERENCES user_profiles(id),
    finalized_at TIMESTAMPTZ,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (project_id, attendance_date)
);

-- Event-Based Attendance (Check-In / Check-Out Events)
CREATE TABLE attendance_events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attendance_day_id UUID NOT NULL REFERENCES attendance_days(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
    event_type VARCHAR(20) NOT NULL CHECK (event_type IN ('check_in', 'check_out')),
    event_timestamp TIMESTAMPTZ NOT NULL,
    supervisor_id UUID NOT NULL REFERENCES user_profiles(id),
    recorded_offline BOOLEAN DEFAULT FALSE,
    client_idempotency_key UUID,
    correction_reason TEXT,
    corrected_from TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Consolidated Attendance Session per worker per day
CREATE TABLE attendance_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    attendance_day_id UUID NOT NULL REFERENCES attendance_days(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
    work_package_id UUID REFERENCES work_packages(id),
    check_in_time TIMESTAMPTZ NOT NULL,
    check_out_time TIMESTAMPTZ,
    break_minutes INT DEFAULT 0,
    regular_hours NUMERIC(5, 2) DEFAULT 0,
    overtime_hours NUMERIC(5, 2) DEFAULT 0,
    total_hours NUMERIC(5, 2) DEFAULT 0,
    earned_wage_paise BIGINT DEFAULT 0,
    status VARCHAR(30) DEFAULT 'checked_in' CHECK (status IN ('checked_in', 'checked_out', 'corrected')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE worker_advances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    worker_id UUID NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    amount_paise BIGINT NOT NULL,
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    reason TEXT,
    disbursed_by UUID NOT NULL REFERENCES user_profiles(id),
    settled_amount_paise BIGINT DEFAULT 0,
    is_fully_settled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE wage_bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    bill_number VARCHAR(50) NOT NULL,
    period_start_date DATE NOT NULL,
    period_end_date DATE NOT NULL,
    total_hours NUMERIC(8, 2) NOT NULL,
    gross_wages_paise BIGINT NOT NULL,
    advances_deducted_paise BIGINT DEFAULT 0,
    net_payable_paise BIGINT NOT NULL,
    status VARCHAR(30) DEFAULT 'draft' CHECK (status IN ('draft', 'approved', 'paid')),
    approved_by UUID REFERENCES user_profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (project_id, bill_number)
);

CREATE TABLE wage_bill_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    wage_bill_id UUID NOT NULL REFERENCES wage_bills(id) ON DELETE CASCADE,
    worker_id UUID NOT NULL REFERENCES workers(id),
    regular_hours NUMERIC(6, 2) NOT NULL,
    overtime_hours NUMERIC(6, 2) NOT NULL,
    rate_paise BIGINT NOT NULL,
    gross_wage_paise BIGINT NOT NULL,
    advance_deduction_paise BIGINT DEFAULT 0,
    net_wage_paise BIGINT NOT NULL
);

CREATE TABLE labour_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id),
    wage_bill_id UUID REFERENCES wage_bills(id),
    worker_id UUID REFERENCES workers(id),
    amount_paise BIGINT NOT NULL,
    payment_mode VARCHAR(30) NOT NULL CHECK (payment_mode IN ('cash', 'bank_transfer', 'upi')),
    reference_number VARCHAR(100),
    payment_date DATE NOT NULL DEFAULT CURRENT_DATE,
    disbursed_by UUID NOT NULL REFERENCES user_profiles(id),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 4. MATERIALS & INVENTORY LEDGER
-- ============================================================================

CREATE TABLE units_of_measure (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(50) NOT NULL UNIQUE, -- "Bags", "Metric Tonnes", "CFT", "Cum", "Pieces", "Litres", "Metres"
    short_code VARCHAR(10) NOT NULL UNIQUE
);

CREATE TABLE material_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- e.g. "Cement", "Steel/TMT", "Aggregates", "Masonry"
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (company_id, name)
);

CREATE TABLE suppliers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    contact_person VARCHAR(255),
    phone VARCHAR(20),
    gstin VARCHAR(15),
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (company_id, name)
);

CREATE TABLE materials (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES material_categories(id),
    uom_id UUID NOT NULL REFERENCES units_of_measure(id),
    name VARCHAR(255) NOT NULL,
    default_supplier_id UUID REFERENCES suppliers(id),
    min_stock_level NUMERIC(12, 2) DEFAULT 0,
    current_stock NUMERIC(12, 2) DEFAULT 0, -- Cached balance derived from stock_ledger
    avg_unit_price_paise BIGINT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (project_id, name)
);

CREATE TABLE material_receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    receipt_number VARCHAR(50) NOT NULL,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    receipt_date DATE NOT NULL,
    invoice_number VARCHAR(100),
    invoice_photo_url TEXT,
    received_by UUID NOT NULL REFERENCES user_profiles(id),
    total_amount_paise BIGINT DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (project_id, receipt_number)
);

CREATE TABLE material_receipt_lines (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    material_receipt_id UUID NOT NULL REFERENCES material_receipts(id) ON DELETE CASCADE,
    material_id UUID NOT NULL REFERENCES materials(id),
    quantity NUMERIC(12, 2) NOT NULL CHECK (quantity > 0),
    unit_price_paise BIGINT NOT NULL,
    total_price_paise BIGINT NOT NULL
);

CREATE TABLE material_consumptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    material_id UUID NOT NULL REFERENCES materials(id),
    work_package_id UUID REFERENCES work_packages(id),
    task_id UUID REFERENCES tasks(id),
    quantity NUMERIC(12, 2) NOT NULL CHECK (quantity > 0),
    consumption_date DATE NOT NULL,
    recorded_by UUID NOT NULL REFERENCES user_profiles(id),
    purpose_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactional Source of Truth for all Stock Movements
CREATE TABLE stock_ledger (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    material_id UUID NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
    transaction_date DATE NOT NULL,
    transaction_type VARCHAR(30) NOT NULL CHECK (
        transaction_type IN ('receipt', 'consumption', 'transfer_in', 'transfer_out', 'return', 'wastage', 'adjustment')
    ),
    quantity NUMERIC(12, 2) NOT NULL, -- Positive for stock additions, negative for consumption/out
    balance_after NUMERIC(12, 2) NOT NULL,
    unit_price_paise BIGINT DEFAULT 0,
    reference_id UUID, -- Links to receipt_id or consumption_id
    notes TEXT,
    recorded_by UUID NOT NULL REFERENCES user_profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 5. EXPENSES & SUPPLIER PAYMENTS
-- ============================================================================

CREATE TABLE expense_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- "Materials", "Labour", "Equipment Rental", "Fuel/Diesel", "Transport", "Petty Cash", "Utilities"
    description TEXT,
    UNIQUE (company_id, name)
);

CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES expense_categories(id),
    supplier_id UUID REFERENCES suppliers(id),
    material_receipt_id UUID REFERENCES material_receipts(id), -- Linked to prevent double-counting
    description TEXT NOT NULL,
    amount_paise BIGINT NOT NULL,
    expense_date DATE NOT NULL,
    payment_status VARCHAR(30) DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'partially_paid', 'paid')),
    paid_amount_paise BIGINT DEFAULT 0,
    bill_attachment_url TEXT,
    recorded_by UUID NOT NULL REFERENCES user_profiles(id),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    supplier_id UUID REFERENCES suppliers(id),
    expense_id UUID REFERENCES expenses(id),
    amount_paise BIGINT NOT NULL,
    payment_mode VARCHAR(30) NOT NULL CHECK (payment_mode IN ('bank_transfer', 'cheque', 'upi', 'cash')),
    reference_number VARCHAR(100),
    payment_date DATE NOT NULL,
    disbursed_by UUID NOT NULL REFERENCES user_profiles(id),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 6. ATTACHMENTS & AUDIT LOGS
-- ============================================================================

CREATE TABLE attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    entity_type VARCHAR(50) NOT NULL, -- 'material_receipt', 'expense', 'dpr', 'worker_photo'
    entity_id UUID NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_size_bytes BIGINT,
    mime_type VARCHAR(100),
    uploaded_by UUID NOT NULL REFERENCES user_profiles(id),
    uploaded_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID REFERENCES user_profiles(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID,
    details JSONB,
    idempotency_key UUID UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 7. PERFORMANCE INDEXES
-- ============================================================================

CREATE INDEX idx_workers_project ON workers(assigned_project_id);
CREATE INDEX idx_workers_category ON workers(category_id);
CREATE INDEX idx_attendance_events_day_worker ON attendance_events(attendance_day_id, worker_id);
CREATE INDEX idx_attendance_sessions_worker_date ON attendance_sessions(worker_id, attendance_day_id);
CREATE INDEX idx_materials_project ON materials(project_id);
CREATE INDEX idx_stock_ledger_material ON stock_ledger(material_id, transaction_date);
CREATE INDEX idx_expenses_project_date ON expenses(project_id, expense_date);
CREATE INDEX idx_payments_supplier ON payments(supplier_id);
CREATE INDEX idx_activity_logs_project_date ON activity_logs(project_id, created_at DESC);
```
