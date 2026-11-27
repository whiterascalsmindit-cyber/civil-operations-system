# Technical Architecture Specification
## Civil Project Operations System (CivilOS)

---

## 1. System Overview & Architecture Diagram

```
+-----------------------------------------------------------------------------------+
|                           Client Application (Browser / PWA)                      |
|                                                                                   |
|  +-----------------------+  +-----------------------+  +-----------------------+  |
|  |   Executive Console   |  |   Site Supervisor     |  |   Accountant & Bills  |  |
|  | (Desktop / Analytics) |  |   (Mobile Quick UI)   |  |   (Ledgers & Reports) |  |
|  +-----------------------+  +-----------------------+  +-----------------------+  |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  | Design System Tokens (4px Grid, Neutral UI, Tabular Numerals, 5 Status Tones)|  |
|  +-----------------------------------------------------------------------------+  |
|  | Application Core: React 18 / 19 + TypeScript + Vite + Tailwind CSS + Lucide |  |
|  +-----------------------------------------------------------------------------+  |
|  | State & Data Layer: TanStack Query + Zustand (UI state) + Zod Validations   |  |
|  +-----------------------------------------------------------------------------+  |
|  | Offline Engine: IndexedDB (Dexie.js) + Optimistic UI + Idempotent Outbox    |  |
|  +-----------------------------------------------------------------------------+  |
+------------------------------------------^----------------------------------------+
                                           | HTTPS / WSS / REST
                                           v
+-----------------------------------------------------------------------------------+
|                               Backend Services (Supabase)                         |
|                                                                                   |
|  +-----------------------+  +-----------------------+  +-----------------------+  |
|  |     Supabase Auth     |  |   Storage Buckets     |  |   Edge Functions /    |  |
|  |  (Email, Phone, RBAC) |  | (Invoices, Site Pics) |  |   Webhooks (WhatsApp) |  |
|  +-----------------------+  +-----------------------+  +-----------------------+  |
|                                                                                   |
|  +-----------------------------------------------------------------------------+  |
|  | PostgreSQL Database Layer (v15+)                                             |  |
|  |  - Row Level Security (RLS) scoped by company_id and project_id              |  |
|  |  - Transactional Ledgers: stock_ledger, wage_bills, payments                 |  |
|  |  - Database Triggers: auto-compute hours, enforce non-negative stock         |  |
|  |  - Decimal/Integer Paise financial storage                                  |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Frontend Engineering Stack

- **Framework:** React 18 / 19 with TypeScript in strict mode.
- **Build Tool:** Vite with fast HMR, optimized production chunks, and bundle splitting.
- **Styling & Components:**
  - Tailwind CSS with custom theme conforming strictly to `DESIGN-KNOWLEDGE-BASE.md`.
  - Custom UI primitives built with accessibility (`radix-ui` / `shadcn` principles).
  - Lucide React icons.
- **Data Fetching & Cache:**
  - `@tanstack/react-query`: automatic stale-while-revalidate, optimistic updates, background refetching.
- **Routing:**
  - `react-router-dom` (v6+) with role-based route guards and layout nesting.
- **Forms & Validation:**
  - `react-hook-form` with `@hookform/resolvers/zod` and schema validation.
- **Dates & Localisation:**
  - `date-fns` configured for `Asia/Kolkata` (IST) and Indian fiscal formatting.

---

## 3. Design System & Token Implementation (from `DESIGN-KNOWLEDGE-BASE.md`)

### 3.1 Non-Color Tokens
- **Grid:** 4px base (`p-1` = 4px, `p-2` = 8px, `p-3` = 12px, `p-4` = 16px, `p-6` = 24px).
- **Border Radii:**
  - Tiles: `12px` to `14px` (`rounded-xl`).
  - Cards / Modals: `16px` to `24px` (`rounded-2xl`).
  - Pills / Badges: `9999px` (`rounded-full`).
- **Touch Targets:**
  - Minimum tap target: `36px` (`min-h-[36px]`).
  - Standard interactive target: `44px` (`min-h-[44px]`).
  - Gloved / High-speed site actions (`Check In`, `Scan`, `Stock Out`): `56px` - `64px`.
- **Typography Scale:**
  - `xs`: 11px
  - `sm`: 13px
  - `base`: 15px
  - `lg`: 18px
  - `xl`: 22px
  - `2xl`: 28px
  - `3xl`: 36px
- **Numerals:** `font-variant-numeric: tabular-nums` (Mandatory on all currency, hours, quantities, and dates).

### 3.2 5 Status Tones (Semantic Signaling)
1. **Idle:** Neutral gray (`#6B7280` text / `#F3F4F6` bg) — unassigned, planned, off-duty.
2. **Active:** Professional Cobalt/Slate (`#2563EB` text / `#EFF6FF` bg) — on site, in progress, working.
3. **Attention:** Warm Amber (`#D97706` text / `#FFFBEB` bg) — low stock, half-day, pending verification.
4. **Done:** Deep Emerald (`#059669` text / `#ECFDF5` bg) — completed, checked out, paid, reconciled.
5. **Alert:** Crisp Coral/Crimson (`#DC2626` text / `#FEF2F2` bg) — out of stock, overdue, negative balance attempt, error.

---

## 4. Offline Engine & Data Synchronization

Site supervisors frequently operate in basements, steel-reinforced shafts, or remote greenfield projects with zero cellular connectivity.

### 4.1 Storage Architecture
- **Dexie.js (IndexedDB wrapper)** handles client persistence with typed schemas:
  - `workers_cache`: Master records of workers assigned to active projects.
  - `materials_cache`: Master catalog of materials and units.
  - `projects_cache`: Active project and work package list.
  - `outbox_events`: Array of pending mutations:
    ```typescript
    interface OutboxItem {
      id: string; // client UUID v4
      action: 'CHECK_IN' | 'CHECK_OUT' | 'STOCK_IN' | 'STOCK_OUT' | 'LOG_EXPENSE';
      payload: any;
      createdAt: string; // ISO-8601 UTC
      status: 'pending' | 'syncing' | 'failed';
      retryCount: number;
      errorMessage?: string;
    }
    ```

### 4.2 Synchronization Protocol
1. **Queueing:** When an action occurs, it is stored in `outbox_events` and immediately reflected in local UI via optimistic mutation.
2. **Detection:** Network listener (`window.addEventListener('online')`) triggers the sync runner.
3. **Idempotency:** Each outbox event passes its client `id` as an `idempotency_key` to backend RPCs. The backend checks `activity_logs` or unique constraint before inserting. Duplicate retries are safe.
4. **Conflict Handling:** Server clock and authoritative database constraints resolve ordering; conflicts flag for supervisor notification without silent data wiping.

---

## 5. Security & Multi-Tenancy Architecture

### 5.1 Multi-Tenant Isolation
- Every core entity has a foreign key `company_id UUID NOT NULL REFERENCES companies(id)`.
- Operational entities also include `project_id UUID NOT NULL REFERENCES projects(id)`.
- Supabase Row Level Security (RLS) is enabled on 100% of tables:
  ```sql
  CREATE POLICY "Tenant isolation for projects"
  ON projects FOR ALL
  USING (
    company_id IN (
      SELECT company_id FROM project_members WHERE user_id = auth.uid()
    )
  );
  ```

### 5.2 Roles & Permissions Matrix
| Permission | Owner / Admin | Project Manager | Site Supervisor | Accountant |
|---|:---:|:---:|:---:|:---:|
| Create/Edit Projects | Yes | Assigned Only | No | No |
| Mark Worker Attendance | Yes | Yes | Yes (Assigned Site) | No |
| Approve Attendance Corrections | Yes | Yes | No | No |
| Record Material Receipt (GRN) | Yes | Yes | Yes | Read Only |
| Record Material Consumption | Yes | Yes | Yes | Read Only |
| Adjust Stock Ledger | Yes | With Approval | No | No |
| Create Expenses | Yes | Yes | Yes (Petty) | Yes |
| Disburse Payments | Yes | No | No | Yes |
| Finalize Wage Bills | Yes | Review Only | No | Yes |

---

## 6. Directory Structure

```
civil-management/
├── docs/                      # Architectural specs & design guides
│   ├── REPOSITORY_AUDIT.md
│   ├── PRODUCT_REQUIREMENTS.md
│   ├── TECHNICAL_ARCHITECTURE.md
│   ├── DATABASE_SCHEMA.md
│   └── IMPLEMENTATION_PLAN.md
├── supabase/                  # Database schema & migrations
│   ├── migrations/
│   │   ├── 20261127000001_initial_schema.sql
│   │   ├── 20261127000002_functions_and_triggers.sql
│   │   └── 20261127000003_rls_policies.sql
│   └── seed.sql               # Realistic Indian civil construction seed data
├── src/
│   ├── api/                   # Supabase client & API services
│   │   ├── supabase.ts
│   │   ├── labourApi.ts
│   │   ├── materialApi.ts
│   │   ├── projectApi.ts
│   │   └── financeApi.ts
│   ├── components/            # Reusable UI component library
│   │   ├── ui/                # Buttons, Inputs, Dialogs, Cards, Badges, Tabs
│   │   ├── layout/            # AppShell, Topbar, Sidebar, MobileBottomNav
│   │   └── shared/            # StatusPill, CurrencyDisplay, TimeDisplay, OfflineBanner
│   ├── features/              # Feature modules
│   │   ├── dashboard/         # KPI Cards, Trend charts, Activity timeline
│   │   ├── labour/            # Worker list, Attendance muster, Wage calculator
│   │   ├── materials/         # Stock list, GRN entry, Consumption entry, Ledger
│   │   ├── finance/           # Expenses, Supplier bills, Wage payouts
│   │   ├── projects/          # Projects directory, Work packages, Tasks
│   │   └── reports/           # DPR generator, Wage statements, Stock reports
│   ├── hooks/                 # Custom React hooks (useOfflineSync, useAuth, etc.)
│   ├── lib/                   # Utilities, formatting, currency math, date utils
│   │   ├── currency.ts        # Exact INR formatting & paise math
│   │   ├── attendance.ts      # Hour calculations & overtime engine
│   │   └── db.ts              # Dexie.js offline DB setup
│   ├── types/                 # TypeScript interfaces & database types
│   ├── App.tsx                # App root with providers & routes
│   └── main.tsx               # Vite entry point
├── tests/                     # Unit & integration test suites
│   ├── labour.test.ts         # Attendance hours & wage calculation tests
│   ├── materials.test.ts      # Stock ledger & non-negative stock tests
│   └── finance.test.ts        # Ledger reconciliation & advance tests
├── package.json
├── tsconfig.json
├── tailwind.config.js
└── vite.config.ts
```
