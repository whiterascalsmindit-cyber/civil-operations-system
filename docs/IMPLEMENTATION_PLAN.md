# Implementation Plan & Milestones
## Civil Project Operations System (CivilOS)

---

## 1. Overview & Strategy

This phased plan outlines the precise engineering path from scaffold to complete verification.

---

## 2. Milestones & Work Breakdown

### Phase 0: Repository Audit & Architecture (COMPLETE)
- [x] Clone & inspect `buildsuite_core` and `BuildTrack`.
- [x] Analyze tech stacks, dependencies, and licensing (MIT).
- [x] Author `docs/REPOSITORY_AUDIT.md`.
- [x] Author `docs/PRODUCT_REQUIREMENTS.md`.
- [x] Author `docs/TECHNICAL_ARCHITECTURE.md`.
- [x] Author `docs/DATABASE_SCHEMA.md`.
- [x] Author `docs/IMPLEMENTATION_PLAN.md`.

---

### Phase 1: Application Foundation & Scaffolding
- [ ] Initialize React + TypeScript + Vite project in the repository root.
- [ ] Configure Tailwind CSS with `DESIGN-KNOWLEDGE-BASE.md` tokens (4px grid, neutral structural surfaces, 5 semantic status tones, tabular numerals).
- [ ] Install core dependencies: `@tanstack/react-query`, `lucide-react`, `date-fns`, `dexie`, `zod`.
- [ ] Build Application Shell:
  - Desktop Topbar with Project Selector & Profile Pill.
  - Desktop Sidebar with clean semantic navigation (Overview, Labour, Materials, Expenses, Projects, Reports).
  - Mobile Bottom Bar with 4 thumb-friendly actions + Floating Action Trigger.
  - Offline Banner with live sync indicator (`🟢 Synced`, `🟡 Queued`, `🔴 Offline`).
- [ ] Implement database client and seed state with realistic Indian civil projects:
  - e.g. "Prestige Tech Park Phase 2 (Bengaluru)", "Brigade Heights Block C (Hyderabad)".
- [ ] Verify build, linting, and routing.

---

### Phase 2: Labour Management & Event-Based Attendance
- [ ] **Worker Master Directory:**
  - Worker cards & list view with skill badges (Mason, Helper, Bar Bender, Carpenter, etc.).
  - Daily wage rate (₹), standard workday hours (8h), and overtime multiplier.
- [ ] **Event-Based Attendance Screen:**
  - Morning Check-In: `MARK ALL PRESENT` and individual check-ins with exact timestamp.
  - Afternoon Check-Out: `CHECK OUT SELECTED` for early departures.
  - Evening Check-Out: Final checkout for remaining overtime workers.
  - Multiple sessions / split shifts support.
- [ ] **Real Calculation Engine Verification (The 84-Hour Test):**
  - 10 workers arrive at 08:00 AM.
  - 6 workers check out at 02:00 PM (6h each = 36h).
  - 4 workers check out at 08:00 PM (12h each = 48h).
  - Total verified site labour hours = 84h.
  - Calculate wage payout per worker rate (exact paise math).
- [ ] **Worker Advances & Payout Ledger:**
  - Record advances, calculate net payable, settlement modal.

---

### Phase 3: Material Management & Stock Ledger
- [ ] **Material Master Catalog:**
  - Catalog with units (Bags, Tonnes, CFT, Cum, Pieces, Litres).
  - Min stock threshold and current stock indicator.
- [ ] **Goods Receipt Note (Stock-In):**
  - Fast receipt form: Material, Quantity, Supplier, Price, Invoice number, optional challan photo.
  - Atomic ledger transaction generation.
- [ ] **Material Consumption (Stock-Out):**
  - Consumption modal: Material, Quantity, Work Activity / Task, Date.
  - Non-negative stock enforcement: Rejects consumption if `quantity > current_stock`.
- [ ] **Verification Test (100 - 35 = 65 Test):**
  - Opening stock = 0 bags Cement.
  - Receive 100 bags from UltraTech Cement supplier.
  - Consume 35 bags for "RCC Column Casting".
  - Verify closing stock = 65 bags.
  - Verify stock ledger reflects both transactions.

---

### Phase 4: Expenses, Payments & Financial Reports
- [ ] **Expense Management:**
  - Incurred expenses by category (Materials, Labour, Equipment, Fuel, Petty Cash).
  - Direct linking with Material Receipts to prevent double-counting.
- [ ] **Payment Disbursements:**
  - Disburse payments against expenses or suppliers (Bank Transfer, UPI, Cash).
  - Outstanding liability calculation.
- [ ] **Financial Reports:**
  - Budget vs Actual project cost.
  - Labour vs Material cost split.
  - Supplier aging / outstanding balance statement.

---

### Phase 5: Projects, Work Packages & Operational Dashboard
- [ ] **Project Hierarchy:**
  - Company → Project → Site → Work Package → Task.
  - Progress percentage rollup.
- [ ] **Live Operational Dashboard:**
  - Real-time attendance KPIs (checked-in now, left today, hours, wage liability).
  - Material inventory KPIs (today's receipts, consumption, low stock count).
  - Financial summary (today's spend, total spend vs budget).
  - Operational Activity Timeline of all site events.

---

### Phase 6: Offline Engine, Sync Queue & Comprehensive Automated Tests
- [ ] Dexie.js offline outbox integration.
- [ ] Unit & integration automated tests:
  - 84-hour attendance calculation test.
  - Overtime and break deduction test.
  - Stock ledger balance reconciliation test.
  - Negative stock prevention test.
  - Financial ledger advance settlement test.
- [ ] Final end-to-end verification and documentation update.
