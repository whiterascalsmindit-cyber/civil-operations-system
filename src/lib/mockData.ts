/**
 * Realistic Indian Civil Construction Seed Data Store
 * Matches field scenarios in Bengaluru, Hyderabad, and Mumbai.
 */

import { Project, Worker, Material, WorkPackage, Expense, Payment, ActivityLog } from '../types';

export const INITIAL_PROJECTS: Project[] = [
  {
    id: 'prj-blr-01',
    companyId: 'comp-01',
    code: 'PRJ-TIR-01',
    name: 'SBB Balaji Residency',
    clientName: 'Srikanth Reddy',
    location: 'Alipiri Road, Tirupati, AP',
    status: 'in_progress',
    startDate: '2026-11-01',
    expectedCompletionDate: '2027-10-31',
    budgetPaise: 3500000000, // ₹ 3.5 Cr
  },
];

export const INITIAL_WORK_PACKAGES: WorkPackage[] = [
  {
    id: 'wp-01',
    projectId: 'prj-blr-01',
    name: 'RCC Superstructure & Columns',
    orderIndex: 1,
  },
  {
    id: 'wp-02',
    projectId: 'prj-blr-01',
    name: 'Blockwork & Internal Plastering',
    orderIndex: 2,
  },
  {
    id: 'wp-03',
    projectId: 'prj-blr-01',
    name: 'Foundation & Footings (PCC)',
    orderIndex: 3,
  },
];

/**
 * 10 Construction Workers for Project PRJ-BLR-01
 * Configured specifically to enable and test the exact 84-hour scenario
 */
export const INITIAL_WORKERS: Worker[] = [
  // PRJ-BLR-01 Workers (10 Workers for 84h scenario)
  {
    id: 'w-01',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-001',
    fullName: 'Ramesh Kumar (Head Mason)',
    phone: '+91 98450 11201',
    categoryId: 'cat-mason',
    categoryName: 'Mason',
    dailyWagePaise: 95000, // ₹ 950/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-01-10',
  },
  {
    id: 'w-02',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-002',
    fullName: 'Suresh Yadav (Senior Mason)',
    phone: '+91 98450 11202',
    categoryId: 'cat-mason',
    categoryName: 'Mason',
    dailyWagePaise: 90000, // ₹ 900/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-01-10',
  },
  {
    id: 'w-03',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-003',
    fullName: 'Md. Imran (Bar Bender)',
    phone: '+91 98450 11203',
    categoryId: 'cat-bar-bender',
    categoryName: 'Bar Bender',
    dailyWagePaise: 85000, // ₹ 850/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-01-12',
  },
  {
    id: 'w-04',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-004',
    fullName: 'Laxman Naik (Shuttering Carpenter)',
    phone: '+91 98450 11204',
    categoryId: 'cat-carpenter',
    categoryName: 'Shuttering Carpenter',
    dailyWagePaise: 85000, // ₹ 850/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-01-15',
  },
  {
    id: 'w-05',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-005',
    fullName: 'Gopal Das (Helper)',
    phone: '+91 98450 11205',
    categoryId: 'cat-helper',
    categoryName: 'Mason Helper',
    dailyWagePaise: 60000, // ₹ 600/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-02-01',
  },
  {
    id: 'w-06',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-006',
    fullName: 'Manoj Paswan (Helper)',
    phone: '+91 98450 11206',
    categoryId: 'cat-helper',
    categoryName: 'Mason Helper',
    dailyWagePaise: 60000, // ₹ 600/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-02-01',
  },
  {
    id: 'w-07',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-007',
    fullName: 'Santosh Sahani (General Labour)',
    phone: '+91 98450 11207',
    categoryId: 'cat-labour',
    categoryName: 'General Labour',
    dailyWagePaise: 55000, // ₹ 550/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-02-05',
  },
  {
    id: 'w-08',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-008',
    fullName: 'Dharmendra Ray (General Labour)',
    phone: '+91 98450 11208',
    categoryId: 'cat-labour',
    categoryName: 'General Labour',
    dailyWagePaise: 55000, // ₹ 550/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-02-05',
  },
  {
    id: 'w-09',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-009',
    fullName: 'Anand Rao (Bar Bender Helper)',
    phone: '+91 98450 11209',
    categoryId: 'cat-labour',
    categoryName: 'General Labour',
    dailyWagePaise: 55000, // ₹ 550/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-02-10',
  },
  {
    id: 'w-10',
    companyId: 'comp-01',
    assignedProjectId: 'prj-blr-01',
    workerCode: 'WRK-010',
    fullName: 'Vikas Sharma (Carpenter Helper)',
    phone: '+91 98450 11210',
    categoryId: 'cat-labour',
    categoryName: 'General Labour',
    dailyWagePaise: 55000, // ₹ 550/day
    standardHoursPerDay: 8.0,
    overtimeMultiplier: 1.0,
    isActive: true,
    dateOfJoining: '2026-02-10',
  },
];

export const INITIAL_MATERIALS: Material[] = [
  // SBB Balaji Residency Materials
  {
    id: 'mat-01',
    projectId: 'prj-blr-01',
    categoryId: 'cat-cement',
    categoryName: 'Cement',
    uom: 'Bags',
    name: 'UltraTech OPC 53 Grade Cement',
    minStockLevel: 50,
    currentStock: 140, // Healthy opening stock for site operations
    avgUnitPricePaise: 38500, // ₹ 385/bag
    isActive: true,
  },
  {
    id: 'mat-02',
    projectId: 'prj-blr-01',
    categoryId: 'cat-steel',
    categoryName: 'Steel/TMT',
    uom: 'MT',
    name: 'Tata Tiscon 16mm Fe550D TMT Rebar',
    minStockLevel: 5,
    currentStock: 14.5,
    avgUnitPricePaise: 6250000, // ₹ 62,500/MT
    isActive: true,
  },
  {
    id: 'mat-03',
    projectId: 'prj-blr-01',
    categoryId: 'cat-sand',
    categoryName: 'Sand',
    uom: 'CFT',
    name: 'Robo M-Sand (Zone II)',
    minStockLevel: 500,
    currentStock: 850,
    avgUnitPricePaise: 5200, // ₹ 52/CFT
    isActive: true,
  },
  {
    id: 'mat-04',
    projectId: 'prj-blr-01',
    categoryId: 'cat-aggregate',
    categoryName: 'Aggregates',
    uom: 'CFT',
    name: '20mm Crushed Blue Metal Aggregate',
    minStockLevel: 400,
    currentStock: 620,
    avgUnitPricePaise: 4400, // ₹ 44/CFT
    isActive: true,
  },
  {
    id: 'mat-05',
    projectId: 'prj-blr-01',
    categoryId: 'cat-blocks',
    categoryName: 'Bricks/Blocks',
    uom: 'Pieces',
    name: 'Solid Concrete Blocks 6 Inch',
    minStockLevel: 1000,
    currentStock: 2400,
    avgUnitPricePaise: 3800, // ₹ 38/piece
    isActive: true,
  },
];

export const INITIAL_EXPENSES: Expense[] = [
  // SBB Balaji Residency Expenses
  {
    id: 'exp-01',
    projectId: 'prj-blr-01',
    category: 'Materials',
    supplierName: 'Tata Steel Authorized Distributor',
    description: '10 MT Tata Tiscon 16mm TMT Delivery for Column Reinforcement',
    amountPaise: 62500000, // ₹ 6,25,000
    expenseDate: '2026-11-20',
    paymentStatus: 'partially_paid',
    paidAmountPaise: 30000000, // ₹ 3,00,000
    recordedBy: 'Site Supervisor',
  },
  {
    id: 'exp-02',
    projectId: 'prj-blr-01',
    category: 'Equipment Rental',
    supplierName: 'Sree Balaji Earthmovers',
    description: 'JCB 3DX Excavator 40 Hours Rental for Grid D Trenching',
    amountPaise: 6400000, // ₹ 64,000
    expenseDate: '2026-11-22',
    paymentStatus: 'paid',
    paidAmountPaise: 6400000,
    recordedBy: 'Site Supervisor',
  },
  {
    id: 'exp-03',
    projectId: 'prj-blr-01',
    category: 'Fuel/Diesel',
    supplierName: 'Indian Oil Bunk Alipiri',
    description: '500 Litres Diesel for Site Generator & Concrete Vibrators',
    amountPaise: 4600000, // ₹ 46,000
    expenseDate: '2026-11-25',
    paymentStatus: 'paid',
    paidAmountPaise: 4600000,
    recordedBy: 'Site Supervisor',
  },
];

export const INITIAL_PAYMENTS: Payment[] = [
  // SBB Balaji Residency Payments
  {
    id: 'pay-01',
    projectId: 'prj-blr-01',
    supplierName: 'Tata Steel Authorized Distributor',
    expenseId: 'exp-01',
    amountPaise: 30000000, // ₹ 3,00,000
    paymentMode: 'bank_transfer',
    referenceNumber: 'NEFT-HDFC26112001',
    paymentDate: '2026-11-21',
    disbursedBy: 'Head Office Accountant',
    notes: 'Advance part payment against invoice TS-9821',
  },
  {
    id: 'pay-02',
    projectId: 'prj-blr-01',
    supplierName: 'Sree Balaji Earthmovers',
    expenseId: 'exp-02',
    amountPaise: 6400000, // ₹ 64,000
    paymentMode: 'upi',
    referenceNumber: 'UPI-2611220948',
    paymentDate: '2026-11-23',
    disbursedBy: 'Site Supervisor',
    notes: 'Full payment via GPay on site',
  },
  {
    id: 'pay-03',
    projectId: 'prj-blr-01',
    supplierName: 'Indian Oil Bunk Alipiri',
    expenseId: 'exp-03',
    amountPaise: 4600000, // ₹ 46,000
    paymentMode: 'upi',
    referenceNumber: 'UPI-2611251140',
    paymentDate: '2026-11-25',
    disbursedBy: 'Site Supervisor',
    notes: 'Paid via PhonePe at fuel station for generator diesel',
  },
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'log-01',
    projectId: 'prj-blr-01',
    action: 'PROJECT_SETUP',
    entityType: 'task',
    entityId: 'prj-blr-01',
    details: 'SBB Balaji Residency operations activated.',
    userName: 'Principal Contractor',
    createdAt: '2026-11-26T08:00:00.000Z',
  },
  {
    id: 'log-02',
    projectId: 'prj-blr-01',
    action: 'MATERIAL_PURCHASE',
    entityType: 'material',
    entityId: 'mat-02',
    details: 'Received 10 MT Tata Tiscon 16mm TMT.',
    userName: 'Site Supervisor',
    createdAt: '2026-11-26T09:30:00.000Z',
  },
];
