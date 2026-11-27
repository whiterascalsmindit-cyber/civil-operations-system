# Repository Audit & Reuse Assessment

This document presents a comprehensive audit of the two reference repositories: **BuildSuite Core** and **BuildTrack**, analyzing their architectures, implementations, licensing, and defining concrete reuse strategies for the new production **Civil Project Operations System**.

---

## 1. Executive Summary

| Repository | Tech Stack | Primary Strengths | Architectural Limitations | Reuse Verdict |
|---|---|---|---|---|
| **BuildSuite Core** (`buildsuite_core`) | Frappe v16, ERPNext v16, Python 3.11+, MariaDB, Redis, Vue 3, Frappe-UI, Tailwind CSS | Mature construction domain modeling (Company → Project → Work Package hierarchy, Cost Codes, Measurement Books, Subcontractor Bills, Field Attendance vs Labour Attendance Registers, Petty Cash cycles, Submittable documents with immutable ledger snapshots). | Heavy ERP bench dependencies (Frappe/ERPNext framework coupling, MariaDB strict DocType ORM, complex multi-container deployment, not mobile-first for Indian site supervisors). | **Adapt Domain Architecture & Data Models.** Reimplement core schemas into clean PostgreSQL, remove bench bloat, adopt "Thin Instrument over Canonical Ledger" and immutable registration concepts. |
| **BuildTrack** (`BuildTrack`) | Vanilla HTML5, CSS3, JavaScript (ES6+), Chart.js, FontAwesome, LocalStorage | Clean visual UI layout for Indian civil contractors (INR currency formatting, workers directory with skill tags, stock-in/stock-out logs, simple KPI metrics, DPR site diary concept, low-stock threshold indicators). | Prototype-grade data layer (browser LocalStorage, no concurrency, no relational integrity, no auth, no RLS), naive attendance model (simple P/A/L toggle without timestamps or sessions), floating-point arithmetic. | **Adapt UI/UX Interaction Patterns.** Redesign into modern React + TypeScript + Tailwind CSS with `DESIGN-KNOWLEDGE-BASE.md` tokens. Upgrade data layer to Supabase PostgreSQL with real session-based attendance. |

---

## 2. Detailed Repository Audits

### 2.1 Repository A: BuildSuite Core
- **Repository URL:** `https://github.com/BuildSuite-io/buildsuite_core`
- **License:** MIT License (Copyright 2026 Infraholic Innovations Pvt. Ltd).
- **Technology Stack:**
  - Backend: Frappe Framework v16, ERPNext v16, Python 3.11+, MariaDB 10.6+
  - Frontend: Vue 3 (`3.4.21`), Frappe-UI (`0.1.276`), Pinia (`2.1.7`), Tailwind CSS (`3.4.1`), Vite (`5.1.6`), Cypress (`14.5.4`).

#### Key Architectural Strengths:
1. **Thin Instrument over Canonical Document:**
   Site operations create lightweight "field" instruments (e.g. `Field Attendance`, `Material Receipt`, `Measurement Book`). Upon submission, these instruments generate immutable accounting ledger rows (`Labour Attendance Register`, `Overtime Attendance Register`, `Stock Ledger`).
2. **Derived Records Are Never Directly Edited:**
   Registers and ledgers are write-once. Any corrections require an explicit "Cancel and Amend" workflow with an audit reason, preventing silent modifications to payroll or stock history.
3. **Strict Hierarchy of Operations:**
   `Company` → `Project` → `Site` → `Work Package` → `Task / Activity`. Project scope is selected once; all child transactions inherit the company/project context automatically.
4. **Advances Settle, Never Deduct:**
   Advances given to workers or subcontractors do not arbitrarily alter original wage bills or invoices; they settle against outstanding balances during disbursement.

#### Why Not Introduce the Full Frappe/ERPNext Stack?
- Frappe v16 requires Python bench management, MariaDB, Redis queues, and extensive system overhead (~2GB+ RAM idle).
- Not optimized for offline-first field supervisors using low-end Android mobile devices with patchy 2G/3G connectivity.
- We selectively adopt its brilliant domain principles into modern, lightweight PostgreSQL + Supabase + React/TypeScript architecture.

---

### 2.2 Repository B: BuildTrack
- **Repository URL:** `https://github.com/ankithagr123/BuildTrack`
- **License:** Open Source MIT / Academic reference.
- **Technology Stack:**
  - Frontend: Vanilla HTML5, CSS3, JavaScript (ES6 Modules).
  - Visualization: Chart.js (CDN).
  - Persistence: Browser `localStorage`.

#### Key UI/UX Strengths:
1. **Familiarity for Indian Contractors:**
   Terminology matches Indian construction practices: Mason, Carpenter, Bar Bender, Shuttering Carpenter, Helper, INR (₹) formatting in Lakhs and Crores, Brass / CFT / Bags / Metric Tonnes units.
2. **Dashboard Layout:**
   10 instant KPI summary cards, budget vs actual variance, category-wise expenditure, and material health indicators.
3. **Operational Workflows:**
   Quick stock-in for incoming materials, stock-out with activity tagging, worker profiles with daily wage rates.

#### Deficiencies Requiring Complete Reimplementation:
1. **Attendance is a Simple Toggle:**
   BuildTrack only saves `{ [workerId]: "present" | "absent" | "leave" }`. It does not support check-in timestamps, check-out timestamps, split shifts, half-days, or break times.
2. **Data Integrity & Storage:**
   Entire state lives in client `localStorage`. If browser cache is cleared or multiple supervisors write concurrently, data is lost or corrupted.
3. **Calculation Safety:**
   Uses floating-point JavaScript arithmetic (`parseFloat(w.dailyWage)`), vulnerable to floating-point rounding errors. Must use exact integer paise or decimal-safe types.
4. **No Security or Roles:**
   Client-side role mock (`admin` vs `engineer`) without any backend authentication or Row-Level Security (RLS).

---

## 3. Repository Reuse Matrix

| Source Repository | Feature / Module | Existing Implementation | Reuse Strategy | Changes Required |
|---|---|---|---|---|
| **BuildSuite Core** | Project & Work Package Hierarchy | Frappe DocTypes `Project`, `Work Package`, `Task Progress Entry` | **Adapt Architecture** | Implement as normalized PostgreSQL tables with foreign keys and parent-child rollup logic. |
| **BuildSuite Core** | Role-Based Access & Scoping | Frappe User Permissions & Role Profiles (`Project Manager`, `Site Engineer`) | **Adapt Concepts** | Supabase Row-Level Security (RLS) policies scoped by `company_id` and `project_id`. |
| **BuildSuite Core** | Labour Muster & Registers | `Field Attendance` generating `Labour Attendance Register` & `Overtime Register` | **Adapt Architecture** | Implement event-based `attendance_events` (check-in/check-out) rolling up to immutable `attendance_sessions` and `wage_bills`. |
| **BuildSuite Core** | Financial Advances & Settle | Advances settle against outstanding without modifying posted bills | **Adopt Principle** | Implement worker advance ledger with remaining balance allocation on wage payment settlement. |
| **BuildTrack** | Worker Master & UI | Vanilla JS modal and worker cards with trade categories | **Redesign & Enhance** | Build React + TypeScript components with trade categories, standard hours, overtime rates, and phone numbers. |
| **BuildTrack** | Material Stock-In / Stock-Out | Form with item selection, quantity, supplier, and activity tag | **Re-architect with Ledger** | Implement dual-entry transactional `stock_ledger` with opening stock, receipts, consumption, returns, and wastage. |
| **BuildTrack** | Negative Stock Prevention | Client-side check `if (m.quantity < qty) alert()` | **Harden in Database** | Enforce stock availability via atomic database transactions and constraints. |
| **BuildTrack** | Project Dashboard & Metrics | 10 KPI tiles, Chart.js graphs | **Rebuild with Design System** | Modern React dashboard adhering to `DESIGN-KNOWLEDGE-BASE.md` (4px grid, neutral structure, tabular numerals). |
| **BuildTrack** | DPR (Daily Progress Report) | Diary entry with work notes, weather, and photos | **Adapt into Progress Module** | Connect DPR directly to consumed materials, attendance count, and task completion %. |

---

## 4. Attribution & Licensing Compliance
- Code concepts borrowed from **BuildSuite Core** (MIT License, © 2026 Infraholic Innovations Pvt. Ltd) will retain attribution in source documentation and file headers where conceptual algorithms are adopted.
- Code concepts referenced from **BuildTrack** will retain attribution in design documentation.
- No GPL copyleft restrictions apply.
