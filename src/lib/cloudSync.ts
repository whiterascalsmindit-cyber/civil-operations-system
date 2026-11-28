/**
 * Cloud Synchronization Engine for Supabase
 * Bridges TypeScript in-memory domain models and Supabase PostgreSQL schema.
 */

import { supabase, isSupabaseConfigured } from './supabase';
import {
  getPendingOutboxMutations,
  markMutationSynced,
  markMutationFailed,
} from './db';
import {
  Project,
  Worker,
  Material,
  AttendanceSession,
  MaterialReceipt,
  MaterialConsumption,
  Expense,
  Payment,
  WorkerAdvance,
  WorkPackage,
} from '../types';

// Convert TypeScript Project -> Supabase Row
export function mapProjectToRow(p: Project) {
  return {
    id: p.id,
    company_id: p.companyId || 'comp-01',
    code: p.code,
    name: p.name,
    location: p.location,
    client_name: p.clientName || 'General Client',
    status: p.status || 'in_progress',
    start_date: p.startDate || new Date().toISOString().split('T')[0],
    estimated_completion_date: p.expectedCompletionDate || new Date(Date.now() + 180 * 86400000).toISOString().split('T')[0],
    contract_value_paise: p.budgetPaise || 0,
    budget_paise: p.budgetPaise || 0,
  };
}

// Convert Supabase Row -> TypeScript Project
export function mapRowToProject(r: any): Project {
  return {
    id: r.id,
    companyId: r.company_id,
    code: r.code,
    name: r.name,
    clientName: r.client_name,
    location: r.location,
    status: r.status,
    startDate: r.start_date,
    expectedCompletionDate: r.estimated_completion_date,
    budgetPaise: Number(r.budget_paise || 0),
  };
}

// Convert TypeScript Worker -> Supabase Row
export function mapWorkerToRow(w: Worker) {
  return {
    id: w.id,
    company_id: w.companyId || 'comp-01',
    assigned_project_id: w.assignedProjectId,
    worker_code: w.workerCode,
    full_name: w.fullName,
    phone: w.phone,
    category_id: w.categoryId || 'cat-gen',
    category_name: w.categoryName,
    daily_wage_paise: w.dailyWagePaise,
    standard_hours_per_day: w.standardHoursPerDay || 8.0,
    overtime_multiplier: w.overtimeMultiplier || 1.0,
    is_active: w.isActive,
    date_of_joining: w.dateOfJoining || new Date().toISOString().split('T')[0],
    deactivated_at: w.deactivatedAt || null,
    deactivation_reason: w.deactivationReason || null,
  };
}

// Convert Supabase Row -> TypeScript Worker
export function mapRowToWorker(r: any): Worker {
  return {
    id: r.id,
    companyId: r.company_id,
    assignedProjectId: r.assigned_project_id,
    workerCode: r.worker_code,
    fullName: r.full_name,
    phone: r.phone,
    categoryId: r.category_id,
    categoryName: r.category_name,
    dailyWagePaise: Number(r.daily_wage_paise || 0),
    standardHoursPerDay: Number(r.standard_hours_per_day || 8.0),
    overtimeMultiplier: Number(r.overtime_multiplier || 1.0),
    isActive: Boolean(r.is_active),
    dateOfJoining: r.date_of_joining,
    deactivatedAt: r.deactivated_at,
    deactivationReason: r.deactivation_reason,
  };
}

// Convert TypeScript Material -> Supabase Row
export function mapMaterialToRow(m: Material) {
  return {
    id: m.id,
    project_id: m.projectId,
    category_id: m.categoryId || 'cat-mat',
    category_name: m.categoryName,
    uom: m.uom,
    name: m.name,
    min_stock_level: m.minStockLevel || 0,
    current_stock: m.currentStock || 0,
    avg_unit_price_paise: m.avgUnitPricePaise || 0,
    is_active: m.isActive !== false,
  };
}

// Convert Supabase Row -> TypeScript Material
export function mapRowToMaterial(r: any): Material {
  return {
    id: r.id,
    projectId: r.project_id,
    categoryId: r.category_id,
    categoryName: r.category_name,
    uom: r.uom,
    name: r.name,
    minStockLevel: Number(r.min_stock_level || 0),
    currentStock: Number(r.current_stock || 0),
    avgUnitPricePaise: Number(r.avg_unit_price_paise || 0),
    isActive: Boolean(r.is_active),
  };
}

// Convert TypeScript AttendanceSession -> Supabase Row
export function mapSessionToRow(s: AttendanceSession) {
  return {
    id: s.id,
    attendance_day_id: s.attendanceDayId || s.checkInTime.split('T')[0],
    worker_id: s.workerId,
    work_package_id: s.workPackageId || null,
    check_in_time: s.checkInTime,
    check_out_time: s.checkOutTime || null,
    break_minutes: s.breakMinutes || 0,
    regular_hours: s.regularHours || 0,
    overtime_hours: s.overtimeHours || 0,
    total_hours: s.totalHours || 0,
    earned_wage_paise: s.earnedWagePaise || 0,
    status: s.status,
    check_in_supervisor_name: s.checkInSupervisorName || 'Site Supervisor',
    check_out_supervisor_name: s.checkOutSupervisorName || null,
    is_corrected: Boolean(s.isCorrected),
    correction_reason: s.correctionReason || null,
    corrected_by: s.correctedBy || null,
    corrected_at: s.correctedAt || null,
  };
}

// Convert Supabase Row -> TypeScript AttendanceSession
export function mapRowToSession(r: any): AttendanceSession {
  return {
    id: r.id,
    attendanceDayId: r.attendance_day_id,
    workerId: r.worker_id,
    workPackageId: r.work_package_id,
    checkInTime: r.check_in_time,
    checkOutTime: r.check_out_time,
    breakMinutes: Number(r.break_minutes || 0),
    regularHours: Number(r.regular_hours || 0),
    overtimeHours: Number(r.overtime_hours || 0),
    totalHours: Number(r.total_hours || 0),
    earnedWagePaise: Number(r.earned_wage_paise || 0),
    status: r.status,
    checkInSupervisorName: r.check_in_supervisor_name,
    checkOutSupervisorName: r.check_out_supervisor_name,
    isCorrected: Boolean(r.is_corrected),
    correctionReason: r.correction_reason,
    correctedBy: r.corrected_by,
    correctedAt: r.corrected_at,
  };
}

// Convert TypeScript MaterialReceipt -> Supabase Row
export function mapReceiptToRow(r: MaterialReceipt) {
  return {
    id: r.id,
    project_id: r.projectId,
    receipt_number: r.receiptNumber,
    supplier_id: r.supplierId || 'sup-gen',
    supplier_name: r.supplierName,
    material_id: r.materialId,
    material_name: r.materialName,
    quantity: r.quantity,
    uom: r.uom,
    unit_price_paise: r.unitPricePaise,
    total_amount_paise: r.totalAmountPaise,
    receipt_date: r.receiptDate,
    invoice_number: r.invoiceNumber || null,
    invoice_photo_url: r.invoicePhotoUrl || null,
    received_by: r.receivedBy || 'Site Storekeeper',
    notes: r.notes || null,
  };
}

export function mapRowToReceipt(r: any): MaterialReceipt {
  return {
    id: r.id,
    projectId: r.project_id,
    receiptNumber: r.receipt_number,
    supplierId: r.supplier_id,
    supplierName: r.supplier_name,
    materialId: r.material_id,
    materialName: r.material_name,
    quantity: Number(r.quantity),
    uom: r.uom,
    unitPricePaise: Number(r.unit_price_paise),
    totalAmountPaise: Number(r.total_amount_paise),
    receiptDate: r.receipt_date,
    invoiceNumber: r.invoice_number,
    invoicePhotoUrl: r.invoice_photo_url,
    receivedBy: r.received_by,
    notes: r.notes,
  };
}

// Convert TypeScript MaterialConsumption -> Supabase Row
export function mapConsumptionToRow(c: MaterialConsumption) {
  return {
    id: c.id,
    project_id: c.projectId,
    material_id: c.materialId,
    material_name: c.materialName,
    work_package_id: c.workPackageId || null,
    work_package_name: c.workPackageName || null,
    quantity: c.quantity,
    uom: c.uom,
    consumption_date: c.consumptionDate,
    recorded_by: c.recordedBy || 'Site Engineer',
    purpose_notes: c.purposeNotes || null,
  };
}

export function mapRowToConsumption(r: any): MaterialConsumption {
  return {
    id: r.id,
    projectId: r.project_id,
    materialId: r.material_id,
    materialName: r.material_name,
    workPackageId: r.work_package_id,
    workPackageName: r.work_package_name,
    quantity: Number(r.quantity),
    uom: r.uom,
    consumptionDate: r.consumption_date,
    recordedBy: r.recorded_by,
    purposeNotes: r.purpose_notes,
  };
}

// Convert TypeScript Expense -> Supabase Row
export function mapExpenseToRow(e: Expense) {
  return {
    id: e.id,
    project_id: e.projectId,
    category: e.category,
    supplier_id: e.supplierId || null,
    supplier_name: e.supplierName || null,
    material_receipt_id: e.materialReceiptId || null,
    description: e.description,
    amount_paise: e.amountPaise,
    expense_date: e.expenseDate,
    payment_status: e.paymentStatus,
    paid_amount_paise: e.paidAmountPaise || 0,
    bill_attachment_url: e.billAttachmentUrl || null,
    recorded_by: e.recordedBy || 'Site Accountant',
  };
}

export function mapRowToExpense(r: any): Expense {
  return {
    id: r.id,
    projectId: r.project_id,
    category: r.category as any,
    supplierId: r.supplier_id,
    supplierName: r.supplier_name,
    materialReceiptId: r.material_receipt_id,
    description: r.description,
    amountPaise: Number(r.amount_paise),
    expenseDate: r.expense_date,
    paymentStatus: r.payment_status as any,
    paidAmountPaise: Number(r.paid_amount_paise || 0),
    billAttachmentUrl: r.bill_attachment_url,
    recordedBy: r.recorded_by,
  };
}

// Convert TypeScript Payment -> Supabase Row
export function mapPaymentToRow(p: Payment) {
  return {
    id: p.id,
    project_id: p.projectId,
    supplier_id: p.supplierId || null,
    supplier_name: p.supplierName || null,
    expense_id: p.expenseId || null,
    amount_paise: p.amountPaise,
    payment_mode: p.paymentMode,
    reference_number: p.referenceNumber || null,
    payment_date: p.paymentDate,
    disbursed_by: p.disbursedBy || 'Site Manager',
    notes: p.notes || null,
  };
}

export function mapRowToPayment(r: any): Payment {
  return {
    id: r.id,
    projectId: r.project_id,
    supplierId: r.supplier_id,
    supplierName: r.supplier_name,
    expenseId: r.expense_id,
    amountPaise: Number(r.amount_paise),
    paymentMode: r.payment_mode as any,
    referenceNumber: r.reference_number,
    paymentDate: r.payment_date,
    disbursedBy: r.disbursed_by,
    notes: r.notes,
  };
}

// Convert TypeScript WorkerAdvance -> Supabase Row
export function mapAdvanceToRow(a: WorkerAdvance) {
  return {
    id: a.id,
    worker_id: a.workerId,
    project_id: a.projectId,
    amount_paise: a.amountPaise,
    date: a.date,
    reason: a.reason || null,
    disbursed_by: a.disbursedBy || 'Site Supervisor',
    settled_amount_paise: a.settledAmountPaise || 0,
    is_fully_settled: a.isFullySettled || false,
  };
}

export function mapRowToAdvance(r: any): WorkerAdvance {
  return {
    id: r.id,
    workerId: r.worker_id,
    projectId: r.project_id,
    amountPaise: Number(r.amount_paise),
    date: r.date,
    reason: r.reason,
    disbursedBy: r.disbursed_by,
    settledAmountPaise: Number(r.settled_amount_paise || 0),
    isFullySettled: Boolean(r.is_fully_settled),
    createdAt: r.created_at || new Date().toISOString(),
  };
}

// Convert TypeScript WorkPackage -> Supabase Row
export function mapWorkPackageToRow(wp: WorkPackage) {
  return {
    id: wp.id,
    project_id: wp.projectId,
    name: wp.name,
    order_index: wp.orderIndex || 1,
  };
}

export function mapRowToWorkPackage(r: any): WorkPackage {
  return {
    id: r.id,
    projectId: r.project_id,
    name: r.name,
    orderIndex: Number(r.order_index || 1),
  };
}

// ==========================================
// CLOUD SYNC OPERATIONS
// ==========================================

export async function cloudPushProject(project: Project): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapProjectToRow(project);
    await supabase.from('projects').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (project):', err);
  }
}

export async function cloudDeleteProject(projectId: string): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    await supabase.from('projects').delete().eq('id', projectId);
  } catch (err) {
    console.warn('Cloud sync error (delete project):', err);
  }
}

export async function cloudPushWorker(worker: Worker): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapWorkerToRow(worker);
    await supabase.from('workers').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (worker):', err);
  }
}

export async function cloudPushMaterial(material: Material): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapMaterialToRow(material);
    await supabase.from('materials').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (material):', err);
  }
}

export async function cloudPushSession(session: AttendanceSession): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapSessionToRow(session);
    await supabase.from('attendance_sessions').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (session):', err);
  }
}

export async function cloudPushReceipt(receipt: MaterialReceipt): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapReceiptToRow(receipt);
    await supabase.from('material_receipts').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (receipt):', err);
  }
}

export async function cloudPushConsumption(consumption: MaterialConsumption): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapConsumptionToRow(consumption);
    await supabase.from('material_consumptions').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (consumption):', err);
  }
}

export async function cloudPushExpense(expense: Expense): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapExpenseToRow(expense);
    await supabase.from('expenses').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (expense):', err);
  }
}

export async function cloudPushPayment(payment: Payment): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapPaymentToRow(payment);
    await supabase.from('payments').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (payment):', err);
  }
}

export async function cloudPushAdvance(advance: WorkerAdvance): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapAdvanceToRow(advance);
    await supabase.from('worker_advances').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (advance):', err);
  }
}

export async function cloudPushWorkPackage(wp: WorkPackage): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const row = mapWorkPackageToRow(wp);
    await supabase.from('work_packages').upsert(row);
  } catch (err) {
    console.warn('Cloud sync error (work package):', err);
  }
}

/**
 * Hydrate entire database state from Supabase Cloud
 */
export async function fetchEntireCloudState() {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data: projectRows, error: pErr } = await supabase.from('projects').select('*');
    if (pErr || !projectRows || projectRows.length === 0) return null;

    const [
      workersRes,
      materialsRes,
      sessionsRes,
      receiptsRes,
      consumptionsRes,
      expensesRes,
      paymentsRes,
      advancesRes,
      packagesRes,
    ] = await Promise.all([
      supabase.from('workers').select('*'),
      supabase.from('materials').select('*'),
      supabase.from('attendance_sessions').select('*'),
      supabase.from('material_receipts').select('*'),
      supabase.from('material_consumptions').select('*'),
      supabase.from('expenses').select('*'),
      supabase.from('payments').select('*'),
      supabase.from('worker_advances').select('*'),
      supabase.from('work_packages').select('*'),
    ]);

    return {
      projects: projectRows.map(mapRowToProject),
      workers: (workersRes.data || []).map(mapRowToWorker),
      materials: (materialsRes.data || []).map(mapRowToMaterial),
      attendanceSessions: (sessionsRes.data || []).map(mapRowToSession),
      materialReceipts: (receiptsRes.data || []).map(mapRowToReceipt),
      materialConsumptions: (consumptionsRes.data || []).map(mapRowToConsumption),
      expenses: (expensesRes.data || []).map(mapRowToExpense),
      payments: (paymentsRes.data || []).map(mapRowToPayment),
      advances: (advancesRes.data || []).map(mapRowToAdvance),
      workPackages: (packagesRes.data || []).map(mapRowToWorkPackage),
    };
  } catch (err) {
    console.warn('Failed to fetch full cloud state:', err);
    return null;
  }
}

/**
 * Seed initial base projects, workers, and materials to Supabase if empty
 */
export async function seedInitialCloudState(data: {
  projects: Project[];
  workers: Worker[];
  materials: Material[];
  workPackages: WorkPackage[];
  expenses?: Expense[];
  payments?: Payment[];
}): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const { data: existing } = await supabase.from('projects').select('id').limit(1);
    if (existing && existing.length > 0) return; // Already seeded

    await supabase.from('projects').upsert(data.projects.map(mapProjectToRow));
    await supabase.from('work_packages').upsert(data.workPackages.map(mapWorkPackageToRow));
    await supabase.from('materials').upsert(data.materials.map(mapMaterialToRow));
    await supabase.from('workers').upsert(data.workers.map(mapWorkerToRow));

    if (data.expenses && data.expenses.length > 0) {
      await supabase.from('expenses').upsert(data.expenses.map(mapExpenseToRow));
    }
    if (data.payments && data.payments.length > 0) {
      await supabase.from('payments').upsert(data.payments.map(mapPaymentToRow));
    }
  } catch (err) {
    console.warn('Failed to seed cloud database:', err);
  }
}

/**
 * Drain pending offline mutations by replaying them sequentially to Supabase.
 * Ensures local offline actions are committed to cloud before any reconciliation.
 */
export async function drainOutbox(): Promise<{ processed: number; failed: number }> {
  if (!isSupabaseConfigured || !supabase) return { processed: 0, failed: 0 };

  const pending = await getPendingOutboxMutations();
  if (!pending || pending.length === 0) return { processed: 0, failed: 0 };

  let processed = 0;
  let failed = 0;

  for (const mutation of pending) {
    try {
      const { action, payload } = mutation;
      switch (action) {
        case 'CHECK_IN':
        case 'CHECK_OUT':
        case 'UPDATE_SESSION': {
          if (Array.isArray(payload)) {
            for (const s of payload) {
              await supabase.from('attendance_sessions').upsert(mapSessionToRow(s));
            }
          } else if (payload && payload.id) {
            await supabase.from('attendance_sessions').upsert(mapSessionToRow(payload));
          }
          break;
        }
        case 'STOCK_IN': {
          if (payload) {
            await supabase.from('material_receipts').upsert(mapReceiptToRow(payload));
          }
          break;
        }
        case 'STOCK_OUT': {
          if (payload) {
            await supabase.from('material_consumptions').upsert(mapConsumptionToRow(payload));
          }
          break;
        }
        case 'UPDATE_MATERIAL': {
          if (payload) {
            await supabase.from('materials').upsert(mapMaterialToRow(payload));
          }
          break;
        }
        case 'CREATE_WORKER':
        case 'UPDATE_WORKER': {
          if (payload) {
            await supabase.from('workers').upsert(mapWorkerToRow(payload));
          }
          break;
        }
        case 'CREATE_PROJECT':
        case 'UPDATE_PROJECT': {
          if (payload) {
            await supabase.from('projects').upsert(mapProjectToRow(payload));
          }
          break;
        }
        case 'DELETE_PROJECT': {
          if (payload && payload.id) {
            await supabase.from('projects').delete().eq('id', payload.id);
          }
          break;
        }
        case 'CREATE_WORK_PACKAGE': {
          if (payload) {
            await supabase.from('work_packages').upsert(mapWorkPackageToRow(payload));
          }
          break;
        }
        case 'LOG_EXPENSE': {
          if (payload) {
            await supabase.from('expenses').upsert(mapExpenseToRow(payload));
          }
          break;
        }
        case 'MAKE_PAYMENT': {
          if (payload) {
            await supabase.from('payments').upsert(mapPaymentToRow(payload));
          }
          break;
        }
        case 'WORKER_ADVANCE': {
          if (payload) {
            await supabase.from('worker_advances').upsert(mapAdvanceToRow(payload));
          }
          break;
        }
        default:
          console.warn('Unknown outbox action ignored during replay:', action);
      }
      await markMutationSynced(mutation.id);
      processed++;
    } catch (err: any) {
      console.error('Failed to replay outbox mutation to Supabase:', mutation.id, err);
      await markMutationFailed(mutation.id, err?.message || 'Network sync failure');
      failed++;
    }
  }

  return { processed, failed };
}
