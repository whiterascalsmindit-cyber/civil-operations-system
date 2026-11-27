# Product Requirements Document (PRD)
## Civil Project Operations System (CivilOS)

---

## 1. Vision & Core Philosophy

**CivilOS** is a high-speed, mobile-first construction site operating system engineered for Indian civil contractors, project engineers, and site supervisors.

### Core Value Proposition
> **"Know who worked, how long they worked, what materials arrived, what materials were consumed, what remains, and how much the project costs — in seconds, from anywhere, even offline."**

### Guiding Principles (from `DESIGN-KNOWLEDGE-BASE.md`)
1. **Speed on Site:** Recording morning attendance or a material delivery must take under 15 seconds.
2. **Neutral Structure, Colour as Signal:** UI surfaces, text, and cards are calm neutrals. Color is strictly reserved for state (idle, active, attention, done, alert).
3. **Tabular Numerals Mandatory:** All currency (₹ INR), quantities, time, and hours must render in monospace/tabular numerals to prevent layout jiggle and enable rapid visual scanning.
4. **Touch-Friendly Ergonomics:** Min 44px tap targets, 64px for primary gloved actions on site.
5. **No Data Loss:** Network drops in basements or remote sites must not halt operations. Offline queueing with transparent sync status is mandatory.
6. **Immutable Financial & Stock Ledgers:** Never overwrite balances directly. Every stock movement or wage disbursement must have an auditable ledger entry.

---

## 2. User Roles & Personas

| Role | Primary User | Core Responsibilities & Daily Workflows | Device Context |
|---|---|---|---|
| **Owner / Principal Contractor** | Civil Contractor, Managing Director | Views high-level dashboard, monitors cash burn vs budget, approves wage settlements, audits supplier balances, manages project setups. | Desktop, Tablet, Mobile Web |
| **Project Manager** | Senior Civil Engineer | Oversees site milestones, tracks work packages, verifies daily progress reports (DPR), reviews material requisitions, manages crew allocation. | Laptop, Mobile |
| **Site Supervisor** | Junior Engineer / Mukaddam / Site Supervisor | Marks daily attendance (morning check-in, afternoon checkout, evening checkout), records material unloading, logs daily material usage against activities. | Low-to-mid range Android smartphone, direct sunlight, dusty environment |
| **Accountant** | Head Office Accountant | Reviews finalized wage bills, logs bank/cash/UPI disbursements, tracks GST supplier invoices and payments, reconciles petty cash. | Desktop (large screen, high data density) |

---

## 3. Module Specifications

### Module 1: Executive & Site Operations Dashboard
- **Live Site Attendance:** Total registered workers, currently on site (checked in, not checked out), departed workers, total site hours today, estimated daily wage liability today.
- **Material Inventory Health:** Today's incoming deliveries (count & value), today's consumption, low-stock alerts, out-of-stock items, total inventory valuation.
- **Project Expenditure:** Daily expenditure, month-to-date expenditure, total budget vs actual cost, labour cost vs material cost breakdown, outstanding supplier & worker balances.
- **Real-Time Operational Activity Feed:** Chronological event stream of site check-ins, check-outs, material GRNs, consumption logs, and payments.
- **Filters:** Global project selector and date picker.

### Module 2: Labour Management & Event-Based Attendance
- **Worker Master:**
  - Worker ID (e.g. `WRK-001`), Full Name, Phone (+91), Category/Trade, Photo (optional), Assigned Project, Status (Active/Inactive), Date of Joining.
  - Standard Trades: Mason, Mason Helper, General Labour, Carpenter, Shuttering Carpenter, Bar Bender, Electrician, Plumber, Painter, Machine Operator, Supervisor, Custom.
  - Wage Configuration: Standard Workday Hours (default 8h), Daily Wage Rate (₹), Overtime Rule (Multiplier e.g. 1.0x or 1.5x, or Fixed Hourly Rate), Rounding rule.
- **Attendance Workflow (Event-Based Time Tracking):**
  - **Morning (08:00):** Supervisor clicks `MARK ALL PRESENT` or selects specific workers to Check In. Records timestamp + supervisor ID.
  - **Mid-Day (14:00):** Subset of workers (e.g., 6 helpers) complete shift. Supervisor selects them and taps `CHECK OUT SELECTED`. System calculates 6.0 hours worked.
  - **Evening (20:00):** Remaining workers (e.g., 4 masons) finish concrete pour. Supervisor checks them out. System records 12.0 hours (8h regular + 4h overtime).
  - **Split Shifts & Breaks:** Support multiple check-in/out intervals per worker per calendar day (e.g. 08:00-12:00, 13:00-17:00 = 8h net). Deduct recorded break times.
  - **Audit & Manual Corrections:** Supervisors can adjust an entry only with an explicit correction reason (e.g. "Forgot to checkout at 6 PM"). System logs original vs revised time.
- **Wage Calculations & Payroll Ledger:**
  - Automatic calculation: `Regular Wage = min(Hours, StandardHours) * HourlyRate`; `Overtime Wage = max(0, Hours - StandardHours) * OvertimeRate`.
  - Exact decimal/integer paise arithmetic. No floating-point rounding errors.
  - Worker Wage Ledger: Gross earned wages, advances taken, paid amounts, outstanding balance.
  - Finalized wage bills are snapshot-locked. Subsequent changes to worker base rates do not retroactively alter paid periods.

### Module 3: Material Management & Stock Ledger
- **Material Catalog:**
  - Material Name, Category (Cement, Steel/TMT, Sand, Aggregate, Bricks/Blocks, RMC, Plumbing, Electrical, Paint, Hardware), Unit of Measure (Bags, Metric Tonnes, CFT, Cum, Pieces, Litres, Metres).
  - Min Stock Threshold, Current Stock, Average Purchase Price (₹).
- **Goods Receipt Note (Stock-In):**
  - Fast capture: Material, Quantity, Supplier, Unit Price / Total, Invoice/Challan Number, Optional Photo, Receiving Supervisor.
  - Automatically updates transactional stock ledger and increments physical balance.
- **Material Consumption (Stock-Out):**
  - Material, Quantity, Consumed Date, Work Activity / Work Package (e.g. "Grid A3 Column Concreting", "2nd Floor Brickwork"), Recording User.
  - Decrements physical balance and records activity cost.
- **Stock Ledger & Safety Rules:**
  - Ledger Equation: `Closing = Opening + Receipts + Transfers In - Consumption - Transfers Out - Wastage`.
  - Negative Stock Prevention: System rejects consumption exceeding physical stock unless explicitly authorized as an emergency override with an audit flag.
- **Stock Alerts:**
  - Real-time indicator for Low Stock (`Stock <= MinLevel`) and Depleted Stock (`Stock <= 0`).

### Module 4: Expenses & Payments
- **Clear Conceptual Separation:**
  - **Expense (Accrual):** Cost incurred for site operations (e.g. ₹50,000 cement delivered on 30-day credit).
  - **Payment (Cash/Bank Outflow):** Actual money disbursed via Bank Transfer (NEFT/RTGS/IMPS), UPI, Cheque, or Cash.
- **Direct Linkage:**
  - Material receipts can link directly to a Supplier Invoice expense, preventing double-counting.
- **Expense Categories:** Materials, Labour Wages, Equipment & Machinery Rental, Transport & Logistics, Fuel/Diesel, Petty Cash, Site Utilities, Subcontractor Work.
- **Ledger & Balances:** Tracks total incurred, amount paid, and outstanding vendor liabilities.

### Module 5: Projects, Sites & Work Packages
- **Hierarchy:**
  `Company` → `Project` → `Site / Block` → `Work Package` → `Task / Activity`.
- **Project Details:** Project Name, Code, Client, Location, Start Date, Target Completion Date, Budget (₹), Project Manager, Status (`Planning`, `In Progress`, `On Hold`, `Completed`).
- **Work Packages:** Standard construction phases:
  1. Earthwork & Excavation
  2. Substructure & Foundation (PCC, Footings)
  3. RCC Superstructure (Columns, Beams, Slabs)
  4. Masonry & Blockwork
  5. Plastering & Waterproofing
  6. Flooring & Tiling
  7. Electrical & Plumbing Rough-in
  8. Painting & Finishing
- **Task Tracking:** Task Name, Assigned Trade/Contractor, Progress Percentage (0-100%), Status (`Not Started`, `In Progress`, `Under Review`, `Completed`).

### Module 6: Reports & Analytics
- **Daily Site Report (DPR):** Single-page consolidated report of today's attendance, total wages, materials received, materials consumed, and tasks progressed. Printable and PDF exportable.
- **Worker Wage Statement:** Individual and muster-level payroll sheets showing days worked, overtime hours, gross wages, advances deducted, and net payout.
- **Material Consumption Report:** Period and activity-wise material consumption reconciliation.
- **Project Financial Statement:** Budget vs Actuals, category breakdown, cash flow summary.
- **Export Formats:** Clean CSV and printer-friendly PDF layout.

---

## 4. Offline Capabilities
- **Local Storage / IndexedDB Storage:** Offline cache of active workers, materials catalog, work packages, and today's attendance state.
- **Outbox Sync Queue:** All offline actions (Check In, Check Out, Stock Receipt, Stock Consumption) are queued locally with client UUIDs and ISO timestamps.
- **Automatic Reconnection Sync:** Once connection is restored, background worker drains queue via atomic RPC calls, enforcing idempotency.
- **Sync Visual Indicator:** Unambiguous status pill: `🟢 Synced`, `🟡 3 Pending Changes`, or `🔴 Offline`.
