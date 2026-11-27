-- Realistic Indian Civil Construction Seed Data

-- 1. Company
INSERT INTO companies (id, name, gstin, currency)
VALUES ('11111111-1111-1111-1111-111111111111', 'Vanguard Civil Infra Projects Pvt Ltd', '29AABCV1234F1Z5', 'INR')
ON CONFLICT DO NOTHING;

-- 2. Projects
INSERT INTO projects (id, company_id, code, name, client_name, location, status, start_date, expected_completion_date, budget_paise)
VALUES 
('22222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'PRJ-BLR-01', 'Prestige Tech Horizon Tower B', 'Prestige Estates Projects Ltd', 'Outer Ring Road, Bengaluru', 'in_progress', '2026-01-15', '2027-06-30', 4500000000), -- ₹ 4.5 Cr
('33333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'PRJ-HYD-02', 'Aparna Cyber Park Substation', 'Aparna Constructions', 'Gachibowli, Hyderabad', 'in_progress', '2026-03-01', '2026-12-15', 1800000000) -- ₹ 1.8 Cr
ON CONFLICT DO NOTHING;

-- 3. Work Packages
INSERT INTO work_packages (id, project_id, name, order_index)
VALUES
('wp-01', '22222222-2222-2222-2222-222222222222', 'RCC Superstructure & Columns', 1),
('wp-02', '22222222-2222-2222-2222-222222222222', 'Blockwork & Internal Plastering', 2),
('wp-03', '22222222-2222-2222-2222-222222222222', 'Foundation & Footings (PCC)', 3)
ON CONFLICT DO NOTHING;

-- 4. 10 Realistic Construction Workers for the Exact 84-Hour Verification Scenario
INSERT INTO workers (id, company_id, assigned_project_id, worker_code, full_name, phone, category_name, daily_wage_paise, standard_hours_per_day, overtime_multiplier)
VALUES
('w-01', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-001', 'Ramesh Kumar (Head Mason)', '+91 98450 11201', 'Mason', 95000, 8.0, 1.0),
('w-02', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-002', 'Suresh Yadav (Senior Mason)', '+91 98450 11202', 'Mason', 90000, 8.0, 1.0),
('w-03', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-003', 'Md. Imran (Bar Bender)', '+91 98450 11203', 'Bar Bender', 85000, 8.0, 1.0),
('w-04', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-004', 'Laxman Naik (Shuttering Carpenter)', '+91 98450 11204', 'Shuttering Carpenter', 85000, 8.0, 1.0),
('w-05', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-005', 'Gopal Das (Helper)', '+91 98450 11205', 'Mason Helper', 60000, 8.0, 1.0),
('w-06', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-006', 'Manoj Paswan (Helper)', '+91 98450 11206', 'Mason Helper', 60000, 8.0, 1.0),
('w-07', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-007', 'Santosh Sahani (General Labour)', '+91 98450 11207', 'General Labour', 55000, 8.0, 1.0),
('w-08', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-008', 'Dharmendra Ray (General Labour)', '+91 98450 11208', 'General Labour', 55000, 8.0, 1.0),
('w-09', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-009', 'Anand Rao (Bar Bender Helper)', '+91 98450 11209', 'General Labour', 55000, 8.0, 1.0),
('w-10', '11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'WRK-010', 'Vikas Sharma (Carpenter Helper)', '+91 98450 11210', 'General Labour', 55000, 8.0, 1.0)
ON CONFLICT DO NOTHING;

-- 5. Materials
INSERT INTO materials (id, project_id, name, category_name, uom, min_stock_level, current_stock, avg_unit_price_paise)
VALUES
('mat-01', '22222222-2222-2222-2222-222222222222', 'UltraTech OPC 53 Grade Cement', 'Cement', 'Bags', 50, 0, 38500), -- ₹ 385/bag
('mat-02', '22222222-2222-2222-2222-222222222222', 'Tata Tiscon 16mm Fe550D TMT Rebar', 'Steel/TMT', 'Metric Tonnes', 5, 12.5, 6250000), -- ₹ 62,500/MT
('mat-03', '22222222-2222-2222-2222-222222222222', 'Robo M-Sand (Zone II)', 'Sand', 'CFT', 500, 850, 5200), -- ₹ 52/CFT
('mat-04', '22222222-2222-2222-2222-222222222222', '20mm Crushed Blue Metal Aggregate', 'Aggregates', 'CFT', 400, 620, 4400), -- ₹ 44/CFT
('mat-05', '22222222-2222-2222-2222-222222222222', 'Solid Concrete Blocks 6 Inch', 'Bricks/Blocks', 'Pieces', 1000, 2400, 3800) -- ₹ 38/piece
ON CONFLICT DO NOTHING;
