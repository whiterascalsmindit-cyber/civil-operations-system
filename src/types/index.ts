// CivilOS Domain Types

export type UserRole = 'owner' | 'project_manager' | 'site_supervisor' | 'accountant';

export interface UserProfile {
  id: string;
  companyId: string;
  fullName: string;
  phone: string;
  role: UserRole;
  isActive: boolean;
}

export interface Company {
  id: string;
  name: string;
  legalName?: string;
  gstin?: string;
  phone?: string;
  email?: string;
  address?: string;
  state?: string;
  currency: string;
}

export interface Project {
  id: string;
  companyId: string;
  code: string;
  name: string;
  clientName: string;
  location: string;
  status: 'planning' | 'in_progress' | 'on_hold' | 'completed';
  startDate: string;
  expectedCompletionDate?: string;
  budgetPaise: number; // in integer paise (₹ 1 = 100 paise)
  projectManagerId?: string;
}

export interface WorkPackage {
  id: string;
  projectId: string;
  name: string; // e.g., "RCC Superstructure", "Excavation", "Masonry"
  description?: string;
  orderIndex: number;
}

export interface Task {
  id: string;
  workPackageId: string;
  projectId: string;
  name: string;
  description?: string;
  startDate?: string;
  endDate?: string;
  status: 'not_started' | 'in_progress' | 'under_review' | 'completed';
  progressPercent: number; // 0-100
  assignedTo?: string;
}

export type WorkerCategoryName =
  | 'Mason'
  | 'Mason Helper'
  | 'General Labour'
  | 'Carpenter'
  | 'Shuttering Carpenter'
  | 'Bar Bender'
  | 'Electrician'
  | 'Plumber'
  | 'Painter'
  | 'Machine Operator'
  | 'Supervisor'
  | 'Other';

export interface WorkerCategory {
  id: string;
  companyId: string;
  name: WorkerCategoryName | string;
  description?: string;
  defaultDailyWagePaise: number;
}

export interface Worker {
  id: string;
  companyId: string;
  assignedProjectId: string;
  workerCode: string; // e.g. "WRK-001"
  fullName: string;
  phone: string;
  categoryId: string;
  categoryName: string;
  dailyWagePaise: number; // Base daily wage in paise
  standardHoursPerDay: number; // default 8.0
  overtimeMultiplier: number; // default 1.0 or 1.5
  isActive: boolean;
  deactivatedAt?: string;
  deactivationReason?: string;
  dateOfJoining: string;
  photoUrl?: string;
  notes?: string;
  emergencyContact?: string;
}

export interface AttendanceEvent {
  id: string;
  attendanceDayId: string;
  workerId: string;
  eventType: 'check_in' | 'check_out';
  eventTimestamp: string; // ISO string in local or UTC
  supervisorId: string;
  supervisorName: string;
  recordedOffline?: boolean;
  correctionReason?: string;
  correctedFrom?: string;
  createdAt: string;
}

export interface AttendanceSession {
  id: string;
  attendanceDayId: string;
  workerId: string;
  workPackageId?: string;
  checkInTime: string; // ISO string
  checkOutTime?: string; // ISO string (optional if still working)
  breakMinutes: number;
  regularHours: number;
  overtimeHours: number;
  totalHours: number;
  earnedWagePaise: number;
  status: 'checked_in' | 'checked_out' | 'corrected';
  checkInSupervisorName?: string;
  checkOutSupervisorName?: string;
  isCorrected?: boolean;
  correctionReason?: string;
  correctedBy?: string;
  correctedAt?: string;
  originalCheckInTime?: string;
  originalCheckOutTime?: string;
}

export interface WorkerAdvance {
  id: string;
  workerId: string;
  projectId: string;
  amountPaise: number;
  date: string;
  reason?: string;
  disbursedBy: string;
  settledAmountPaise: number;
  isFullySettled: boolean;
  createdAt: string;
}

export interface WageBill {
  id: string;
  projectId: string;
  billNumber: string;
  periodStartDate: string;
  periodEndDate: string;
  totalHours: number;
  grossWagesPaise: number;
  advancesDeductedPaise: number;
  netPayablePaise: number;
  status: 'draft' | 'approved' | 'paid';
  createdAt: string;
}

export interface UnitOfMeasure {
  id: string;
  name: string;
  shortCode: string;
}

export interface MaterialCategory {
  id: string;
  name: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson?: string;
  phone?: string;
  gstin?: string;
  address?: string;
}

export interface Material {
  id: string;
  projectId: string;
  categoryId: string;
  categoryName: string;
  uom: string; // e.g. "Bags", "MT", "CFT", "Pieces"
  name: string;
  defaultSupplierId?: string;
  minStockLevel: number;
  currentStock: number;
  avgUnitPricePaise: number;
  isActive: boolean;
}

export interface MaterialReceipt {
  id: string;
  projectId: string;
  receiptNumber: string;
  supplierId: string;
  supplierName: string;
  materialId: string;
  materialName: string;
  quantity: number;
  uom: string;
  unitPricePaise: number;
  totalAmountPaise: number;
  receiptDate: string;
  invoiceNumber?: string;
  invoicePhotoUrl?: string;
  receivedBy: string;
  notes?: string;
}

export interface MaterialConsumption {
  id: string;
  projectId: string;
  materialId: string;
  materialName: string;
  workPackageId?: string;
  workPackageName?: string;
  quantity: number;
  uom: string;
  consumptionDate: string;
  recordedBy: string;
  purposeNotes?: string;
}

export interface StockLedgerEntry {
  id: string;
  projectId: string;
  materialId: string;
  materialName: string;
  transactionDate: string;
  transactionType: 'receipt' | 'consumption' | 'transfer_in' | 'transfer_out' | 'return' | 'wastage' | 'adjustment';
  quantity: number; // positive for addition, negative for deduction
  balanceAfter: number;
  unitPricePaise: number;
  referenceId?: string;
  notes?: string;
  recordedBy: string;
  createdAt: string;
}

export interface Expense {
  id: string;
  projectId: string;
  category: 'Materials' | 'Labour' | 'Equipment Rental' | 'Fuel/Diesel' | 'Transport' | 'Petty Cash' | 'Utilities' | 'Other';
  supplierId?: string;
  supplierName?: string;
  materialReceiptId?: string;
  description: string;
  amountPaise: number;
  expenseDate: string;
  paymentStatus: 'unpaid' | 'partially_paid' | 'paid';
  paidAmountPaise: number;
  billAttachmentUrl?: string;
  recordedBy: string;
}

export interface Payment {
  id: string;
  projectId: string;
  supplierId?: string;
  supplierName?: string;
  expenseId?: string;
  amountPaise: number;
  paymentMode: 'bank_transfer' | 'cheque' | 'upi' | 'cash';
  referenceNumber?: string;
  paymentDate: string;
  disbursedBy: string;
  notes?: string;
}

export interface ActivityLog {
  id: string;
  projectId: string;
  action: string;
  entityType: 'attendance' | 'material' | 'expense' | 'payment' | 'task';
  entityId: string;
  details: string;
  userName: string;
  createdAt: string;
}

export interface OutboxMutation {
  id: string;
  action:
    | 'CHECK_IN'
    | 'CHECK_OUT'
    | 'UPDATE_SESSION'
    | 'STOCK_IN'
    | 'STOCK_OUT'
    | 'UPDATE_MATERIAL'
    | 'LOG_EXPENSE'
    | 'MAKE_PAYMENT'
    | 'WORKER_ADVANCE'
    | 'CREATE_WORKER'
    | 'UPDATE_WORKER'
    | 'CREATE_PROJECT'
    | 'UPDATE_PROJECT'
    | 'DELETE_PROJECT'
    | 'CREATE_WORK_PACKAGE';
  payload: any;
  createdAt: string;
  status: 'pending' | 'synced' | 'failed';
  retryCount?: number;
  errorMessage?: string;
}
