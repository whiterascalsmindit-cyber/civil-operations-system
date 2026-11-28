-- SBB Constructions Operations Platform — Complete Supabase PostgreSQL Schema
-- Run this in the Supabase SQL Editor to provision all tables, indexes, and storage.

-- 1. Projects
CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  client_name TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  start_date DATE NOT NULL,
  estimated_completion_date DATE NOT NULL,
  contract_value_paise BIGINT NOT NULL,
  budget_paise BIGINT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Work Packages
CREATE TABLE IF NOT EXISTS work_packages (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  order_index INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Workers
CREATE TABLE IF NOT EXISTS workers (
  id TEXT PRIMARY KEY,
  company_id TEXT NOT NULL,
  assigned_project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  worker_code TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  category_id TEXT NOT NULL,
  category_name TEXT NOT NULL,
  daily_wage_paise BIGINT NOT NULL,
  standard_hours_per_day NUMERIC(4,2) NOT NULL DEFAULT 8.0,
  overtime_multiplier NUMERIC(3,2) NOT NULL DEFAULT 1.0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  date_of_joining DATE NOT NULL,
  deactivated_at TIMESTAMPTZ,
  deactivation_reason TEXT,
  emergency_contact TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Attendance Sessions
CREATE TABLE IF NOT EXISTS attendance_sessions (
  id TEXT PRIMARY KEY,
  attendance_day_id TEXT NOT NULL,
  worker_id TEXT NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
  work_package_id TEXT REFERENCES work_packages(id) ON DELETE SET NULL,
  check_in_time TIMESTAMPTZ NOT NULL,
  check_out_time TIMESTAMPTZ,
  break_minutes INT NOT NULL DEFAULT 0,
  regular_hours NUMERIC(4,2) NOT NULL DEFAULT 0,
  overtime_hours NUMERIC(4,2) NOT NULL DEFAULT 0,
  total_hours NUMERIC(4,2) NOT NULL DEFAULT 0,
  earned_wage_paise BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'checked_in',
  check_in_supervisor_name TEXT,
  check_out_supervisor_name TEXT,
  is_corrected BOOLEAN DEFAULT FALSE,
  correction_reason TEXT,
  corrected_by TEXT,
  corrected_at TIMESTAMPTZ,
  original_check_in_time TIMESTAMPTZ,
  original_check_out_time TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Materials Catalog
CREATE TABLE IF NOT EXISTS materials (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category_id TEXT NOT NULL,
  category_name TEXT NOT NULL,
  uom TEXT NOT NULL,
  name TEXT NOT NULL,
  min_stock_level NUMERIC(10,2) NOT NULL DEFAULT 0,
  current_stock NUMERIC(10,2) NOT NULL DEFAULT 0,
  avg_unit_price_paise BIGINT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Material Receipts (GRN)
CREATE TABLE IF NOT EXISTS material_receipts (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  receipt_number TEXT NOT NULL UNIQUE,
  supplier_id TEXT NOT NULL,
  supplier_name TEXT NOT NULL,
  material_id TEXT NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  material_name TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL,
  uom TEXT NOT NULL,
  unit_price_paise BIGINT NOT NULL,
  total_amount_paise BIGINT NOT NULL,
  receipt_date DATE NOT NULL,
  invoice_number TEXT,
  invoice_photo_url TEXT,
  received_by TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Material Consumptions
CREATE TABLE IF NOT EXISTS material_consumptions (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  material_id TEXT NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  material_name TEXT NOT NULL,
  work_package_id TEXT REFERENCES work_packages(id) ON DELETE SET NULL,
  work_package_name TEXT,
  quantity NUMERIC(10,2) NOT NULL,
  uom TEXT NOT NULL,
  consumption_date DATE NOT NULL,
  recorded_by TEXT NOT NULL,
  purpose_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Stock Ledger
CREATE TABLE IF NOT EXISTS stock_ledger (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  material_id TEXT NOT NULL REFERENCES materials(id) ON DELETE CASCADE,
  material_name TEXT NOT NULL,
  transaction_date DATE NOT NULL,
  transaction_type TEXT NOT NULL,
  quantity NUMERIC(10,2) NOT NULL,
  balance_after NUMERIC(10,2) NOT NULL,
  unit_price_paise BIGINT NOT NULL,
  reference_id TEXT,
  notes TEXT,
  recorded_by TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Expenses
CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  supplier_id TEXT,
  supplier_name TEXT,
  material_receipt_id TEXT REFERENCES material_receipts(id) ON DELETE SET NULL,
  description TEXT NOT NULL,
  amount_paise BIGINT NOT NULL,
  expense_date DATE NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'unpaid',
  paid_amount_paise BIGINT NOT NULL DEFAULT 0,
  bill_attachment_url TEXT,
  recorded_by TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Payments
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  supplier_id TEXT,
  supplier_name TEXT,
  expense_id TEXT REFERENCES expenses(id) ON DELETE SET NULL,
  amount_paise BIGINT NOT NULL,
  payment_mode TEXT NOT NULL,
  reference_number TEXT,
  payment_date DATE NOT NULL,
  disbursed_by TEXT NOT NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Worker Advances
CREATE TABLE IF NOT EXISTS worker_advances (
  id TEXT PRIMARY KEY,
  worker_id TEXT NOT NULL REFERENCES workers(id) ON DELETE CASCADE,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  amount_paise BIGINT NOT NULL,
  date DATE NOT NULL,
  reason TEXT,
  disbursed_by TEXT NOT NULL,
  settled_amount_paise BIGINT NOT NULL DEFAULT 0,
  is_fully_settled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. Activity Logs
CREATE TABLE IF NOT EXISTS activity_logs (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  details TEXT NOT NULL,
  user_name TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Grant schema and table access to API roles (anon and authenticated)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT ALL ON TABLE public.projects TO anon, authenticated;
GRANT ALL ON TABLE public.work_packages TO anon, authenticated;
GRANT ALL ON TABLE public.workers TO anon, authenticated;
GRANT ALL ON TABLE public.attendance_sessions TO anon, authenticated;
GRANT ALL ON TABLE public.materials TO anon, authenticated;
GRANT ALL ON TABLE public.material_receipts TO anon, authenticated;
GRANT ALL ON TABLE public.material_consumptions TO anon, authenticated;
GRANT ALL ON TABLE public.stock_ledger TO anon, authenticated;
GRANT ALL ON TABLE public.expenses TO anon, authenticated;
GRANT ALL ON TABLE public.payments TO anon, authenticated;
GRANT ALL ON TABLE public.worker_advances TO anon, authenticated;
GRANT ALL ON TABLE public.activity_logs TO anon, authenticated;

NOTIFY pgrst, 'reload schema';

-- Multi-Tenant Security Isolation Helper
-- Resolves the current company ID from JWT or default tenant context
CREATE OR REPLACE FUNCTION current_company_id()
RETURNS TEXT AS $$
  SELECT COALESCE(
    NULLIF(current_setting('request.jwt.claims', true)::json->>'company_id', ''),
    'comp-01'
  );
$$ LANGUAGE sql STABLE;

-- Enable Row Level Security (RLS) on all tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE work_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE workers ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE material_consumptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE stock_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE worker_advances ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Multi-Tenant Policies: Scoped by Company ID and Project Hierarchy
CREATE POLICY "Tenant isolation for projects" ON projects
  FOR ALL TO anon, authenticated
  USING (company_id = current_company_id())
  WITH CHECK (company_id = current_company_id());

CREATE POLICY "Tenant isolation for workers" ON workers
  FOR ALL TO anon, authenticated
  USING (company_id = current_company_id())
  WITH CHECK (company_id = current_company_id());

CREATE POLICY "Tenant isolation for work_packages" ON work_packages
  FOR ALL TO anon, authenticated
  USING (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()))
  WITH CHECK (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()));

CREATE POLICY "Tenant isolation for materials" ON materials
  FOR ALL TO anon, authenticated
  USING (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()))
  WITH CHECK (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()));

CREATE POLICY "Tenant isolation for attendance_sessions" ON attendance_sessions
  FOR ALL TO anon, authenticated
  USING (worker_id IN (SELECT id FROM workers WHERE company_id = current_company_id()))
  WITH CHECK (worker_id IN (SELECT id FROM workers WHERE company_id = current_company_id()));

CREATE POLICY "Tenant isolation for material_receipts" ON material_receipts
  FOR ALL TO anon, authenticated
  USING (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()))
  WITH CHECK (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()));

CREATE POLICY "Tenant isolation for material_consumptions" ON material_consumptions
  FOR ALL TO anon, authenticated
  USING (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()))
  WITH CHECK (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()));

CREATE POLICY "Tenant isolation for stock_ledger" ON stock_ledger
  FOR ALL TO anon, authenticated
  USING (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()))
  WITH CHECK (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()));

CREATE POLICY "Tenant isolation for expenses" ON expenses
  FOR ALL TO anon, authenticated
  USING (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()))
  WITH CHECK (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()));

CREATE POLICY "Tenant isolation for payments" ON payments
  FOR ALL TO anon, authenticated
  USING (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()))
  WITH CHECK (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()));

CREATE POLICY "Tenant isolation for worker_advances" ON worker_advances
  FOR ALL TO anon, authenticated
  USING (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()))
  WITH CHECK (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()));

CREATE POLICY "Tenant isolation for activity_logs" ON activity_logs
  FOR ALL TO anon, authenticated
  USING (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()))
  WITH CHECK (project_id IN (SELECT id FROM projects WHERE company_id = current_company_id()));

-- Indexes for lightning fast queries
CREATE INDEX IF NOT EXISTS idx_workers_project ON workers(assigned_project_id);
CREATE INDEX IF NOT EXISTS idx_attendance_worker ON attendance_sessions(worker_id, check_in_time);
CREATE INDEX IF NOT EXISTS idx_stock_ledger_material ON stock_ledger(material_id, transaction_date);
CREATE INDEX IF NOT EXISTS idx_expenses_project ON expenses(project_id, expense_date);
CREATE INDEX IF NOT EXISTS idx_payments_expense ON payments(expense_id);
CREATE INDEX IF NOT EXISTS idx_advances_worker ON worker_advances(worker_id);
