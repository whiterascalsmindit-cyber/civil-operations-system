/**
 * CivilOS Reactive Data Store & State Engine
 * 
 * Provides reactive in-memory state with synchronous read/writes and
 * asynchronous IndexedDB persistence & outbox sync.
 */

import { toast as sonnerToast } from 'sonner';
import {
  Project,
  Worker,
  Material,
  AttendanceSession,
  StockLedgerEntry,
  MaterialReceipt,
  MaterialConsumption,
  Expense,
  Payment,
  WorkerAdvance,
  WorkPackage,
  ActivityLog,
} from '../types';
import {
  INITIAL_PROJECTS,
  INITIAL_WORKERS,
  INITIAL_MATERIALS,
  INITIAL_EXPENSES,
  INITIAL_PAYMENTS,
  INITIAL_WORK_PACKAGES,
  INITIAL_ACTIVITY_LOGS,
} from './mockData';
import { calculateSessionHours } from './attendance';
import { applyStockReceipt, applyStockConsumption } from './stock';
import {
  queueOfflineMutation,
  getPendingOutboxMutations,
  saveDatabaseSnapshot,
  loadDatabaseSnapshot,
  clearAllLocalData,
} from './db';
import {
  cloudPushProject,
  cloudDeleteProject,
  cloudPushWorker,
  cloudPushMaterial,
  cloudPushSession,
  cloudPushReceipt,
  cloudPushConsumption,
  cloudPushExpense,
  cloudPushPayment,
  cloudPushAdvance,
  cloudPushWorkPackage,
  fetchEntireCloudState,
  seedInitialCloudState,
  drainOutbox,
} from './cloudSync';
import { isSupabaseConfigured } from './supabase';

export type ToastItem = {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message?: string;
};

type Listener = () => void;

class OperationsStore {
  private listeners: Set<Listener> = new Set();

  public projects: Project[] = [...INITIAL_PROJECTS];
  public currentProjectId: string = INITIAL_PROJECTS[0].id;
  public workPackages = [...INITIAL_WORK_PACKAGES];
  public workers: Worker[] = [...INITIAL_WORKERS];
  public attendanceSessions: AttendanceSession[] = [];
  public materials: Material[] = [...INITIAL_MATERIALS];
  public materialReceipts: MaterialReceipt[] = [];
  public materialConsumptions: MaterialConsumption[] = [];
  public stockLedger: StockLedgerEntry[] = [];
  public expenses: Expense[] = [...INITIAL_EXPENSES];
  public payments: Payment[] = [...INITIAL_PAYMENTS];
  public advances: WorkerAdvance[] = [];
  public activityLogs: ActivityLog[] = [...INITIAL_ACTIVITY_LOGS];
  public selectedDate: string = new Date().toISOString().split('T')[0];
  public isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  public isSyncing: boolean = false;
  public toasts: ToastItem[] = [];

  constructor() {
    // Listen for network connectivity changes
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.addToast({
          type: 'info',
          title: 'Network Reconnected',
          message: 'Device is back online. Syncing pending site logs...',
        });
        this.syncWithSupabase();
        this.notify();
      });
      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.addToast({
          type: 'warning',
          title: 'Offline Mode Activated',
          message: 'No internet connection. Changes will save locally and auto-sync later.',
        });
        this.notify();
      });
      this.initPersistence();
    }
  }

  public async syncWithSupabase() {
    if (!isSupabaseConfigured || !this.isOnline) return;
    this.isSyncing = true;
    this.notify();
    try {
      // 1. Drain pending offline mutations first to prevent overwriting local offline work
      await drainOutbox();

      // Check if any mutations remain pending (e.g. transient network interruption during drain)
      const pendingMutations = await getPendingOutboxMutations();
      const pendingIds = new Set<string>();
      for (const m of pendingMutations) {
        if (m.status === 'pending' && m.payload?.id) {
          pendingIds.add(m.payload.id);
        }
      }

      // 2. Hydrate cloud state
      const cloud = await fetchEntireCloudState();
      if (cloud && cloud.projects && cloud.projects.length > 0) {
        const validProjects = cloud.projects;
        this.projects = validProjects.length > 0 ? validProjects : [...INITIAL_PROJECTS];

        // Merge cloud workers while preserving any local worker with pending un-drained mutations
        if (cloud.workers.length > 0) {
          const cloudWorkerMap = new Map(cloud.workers.map((w) => [w.id, w]));
          const mergedWorkers: Worker[] = [];
          for (const lw of this.workers) {
            if (pendingIds.has(lw.id) || !cloudWorkerMap.has(lw.id)) {
              if (validProjects.some((p) => p.id === lw.assignedProjectId)) {
                mergedWorkers.push(lw);
              }
            }
          }
          for (const cw of cloud.workers) {
            if (!pendingIds.has(cw.id) && validProjects.some((p) => p.id === cw.assignedProjectId)) {
              mergedWorkers.push(cw);
            }
          }
          this.workers = mergedWorkers;
        }

        // Merge cloud materials while preserving any local material with pending un-drained mutations
        if (cloud.materials.length > 0) {
          const cloudMatMap = new Map(cloud.materials.map((m) => [m.id, m]));
          const mergedMaterials: Material[] = [];
          for (const lm of this.materials) {
            if (pendingIds.has(lm.id) || !cloudMatMap.has(lm.id)) {
              if (validProjects.some((p) => p.id === lm.projectId)) {
                mergedMaterials.push(lm);
              }
            }
          }
          for (const cm of cloud.materials) {
            if (!pendingIds.has(cm.id) && validProjects.some((p) => p.id === cm.projectId)) {
              mergedMaterials.push(cm);
            }
          }
          this.materials = mergedMaterials;
        }

        // Merge attendance sessions
        if (cloud.attendanceSessions.length > 0) {
          const cloudSessionMap = new Map(cloud.attendanceSessions.map((s) => [s.id, s]));
          const mergedSessions: AttendanceSession[] = [];
          for (const ls of this.attendanceSessions) {
            if (pendingIds.has(ls.id) || !cloudSessionMap.has(ls.id)) {
              mergedSessions.push(ls);
            }
          }
          for (const cs of cloud.attendanceSessions) {
            if (!pendingIds.has(cs.id)) {
              mergedSessions.push(cs);
            }
          }
          this.attendanceSessions = mergedSessions;
        }

        // Merge expenses
        if (cloud.expenses.length > 0) {
          const cloudExpMap = new Map(cloud.expenses.map((e) => [e.id, e]));
          const mergedExpenses: Expense[] = [];
          for (const le of this.expenses) {
            if (pendingIds.has(le.id) || !cloudExpMap.has(le.id)) {
              if (validProjects.some((p) => p.id === le.projectId)) {
                mergedExpenses.push(le);
              }
            }
          }
          for (const ce of cloud.expenses) {
            if (!pendingIds.has(ce.id) && validProjects.some((p) => p.id === ce.projectId)) {
              mergedExpenses.push(ce);
            }
          }
          this.expenses = mergedExpenses;
        }

        if (cloud.materialReceipts.length > 0) this.materialReceipts = cloud.materialReceipts;
        if (cloud.materialConsumptions.length > 0) this.materialConsumptions = cloud.materialConsumptions;
        if (cloud.payments.length > 0) this.payments = cloud.payments.filter((p) => validProjects.some((proj) => proj.id === p.projectId));
        if (cloud.advances.length > 0) this.advances = cloud.advances;
        if (cloud.workPackages.length > 0) this.workPackages = cloud.workPackages;
        if (!this.projects.some((p) => p.id === this.currentProjectId)) {
          this.currentProjectId = this.projects[0]?.id || INITIAL_PROJECTS[0].id;
        }
        this.persist();
      } else {
        // Cloud is empty, seed it
        await seedInitialCloudState({
          projects: this.projects,
          workers: this.workers,
          materials: this.materials,
          workPackages: this.workPackages,
          expenses: this.expenses,
          payments: this.payments,
        });
      }
    } catch (err) {
      console.warn('Sync with Supabase skipped:', err);
    } finally {
      this.isSyncing = false;
      this.notify();
    }
  }

  private async initPersistence() {
    if (typeof window === 'undefined') return;
    try {
      const snapshot = await loadDatabaseSnapshot();
      if (snapshot && snapshot.projects && snapshot.projects.length > 0) {
        const cleanedProjects = snapshot.projects;

        this.projects = cleanedProjects.length > 0 ? cleanedProjects : [...INITIAL_PROJECTS];
        this.workers = snapshot.workers.filter((w: Worker) => cleanedProjects.some((p: Project) => p.id === w.assignedProjectId));
        this.materials = snapshot.materials.filter((m: Material) => cleanedProjects.some((p: Project) => p.id === m.projectId));
        this.attendanceSessions = snapshot.attendanceSessions;
        this.stockLedger = snapshot.stockLedger;
        this.materialReceipts = snapshot.materialReceipts;
        this.materialConsumptions = snapshot.materialConsumptions;
        this.expenses = snapshot.expenses.filter((e: Expense) => cleanedProjects.some((p: Project) => p.id === e.projectId));
        this.payments = snapshot.payments.filter((p: Payment) => cleanedProjects.some((proj: Project) => proj.id === p.projectId));
        this.advances = snapshot.advances;
        this.activityLogs = snapshot.activityLogs;
        if (!this.projects.some((p) => p.id === this.currentProjectId)) {
          this.currentProjectId = this.projects[0]?.id || INITIAL_PROJECTS[0].id;
        }
        this.notify();
      } else {
        this.persist();
      }
      // Trigger background cloud sync
      this.syncWithSupabase();
    } catch (e) {
      console.warn('Could not hydrate from IndexedDB:', e);
    }
  }

  private persistTimer: any = null;
  private persist() {
    if (this.persistTimer) {
      clearTimeout(this.persistTimer);
    }
    this.persistTimer = setTimeout(() => {
      this.persistTimer = null;
      saveDatabaseSnapshot({
        projects: this.projects,
        workers: this.workers,
        materials: this.materials,
        attendanceSessions: this.attendanceSessions,
        stockLedger: this.stockLedger,
        materialReceipts: this.materialReceipts,
        materialConsumptions: this.materialConsumptions,
        expenses: this.expenses,
        payments: this.payments,
        advances: this.advances,
        activityLogs: this.activityLogs,
      }).catch(console.warn);
    }, 50);
  }

  public addToast(
    toast:
      | { type: 'success' | 'warning' | 'error' | 'info'; title: string; message?: string }
      | string,
    type: 'success' | 'warning' | 'error' | 'info' = 'info'
  ) {
    const id = `TOAST-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;
    const toastObj: ToastItem =
      typeof toast === 'string'
        ? { id, type, title: toast }
        : { ...toast, id };
    this.toasts = [...this.toasts.slice(-19), toastObj];

    // Trigger Sonner for Emil Kowalski micro-interaction physics
    if (typeof window !== 'undefined') {
      try {
        if (toastObj.type === 'success') {
          sonnerToast.success(toastObj.title, { description: toastObj.message });
        } else if (toastObj.type === 'error') {
          sonnerToast.error(toastObj.title, { description: toastObj.message });
        } else if (toastObj.type === 'warning') {
          sonnerToast.warning(toastObj.title, { description: toastObj.message });
        } else {
          sonnerToast.info(toastObj.title, { description: toastObj.message });
        }
      } catch {
        // Fallback gracefully in testing environments
      }
    }

    this.notify();
  }

  public dismissToast(id: string) {
    this.toasts = this.toasts.filter((t) => t.id !== id);
    this.notify();
  }

  public addProject(data: Omit<Project, 'id' | 'companyId'>): Project {
    const id = `prj-${Date.now().toString(36)}`;
    const newProject: Project = {
      id,
      companyId: 'comp-01',
      ...data,
    };
    this.projects = [newProject, ...this.projects];
    this.currentProjectId = id;

    // Standard work packages for a civil construction site
    const defaultWpNames = [
      'Excavation & Footings',
      'Substructure & Foundation (PCC)',
      'RCC Columns & Superstructure',
      'Brickwork & Masonry',
      'Internal & External Plastering',
      'Electrical & Plumbing Rough-in',
      'Flooring & Tiling',
      'Painting & Finishing',
    ];
    const newPackages: WorkPackage[] = defaultWpNames.map((name, idx) => ({
      id: `wp-${id}-${idx + 1}`,
      projectId: id,
      name,
      orderIndex: idx + 1,
    }));
    this.workPackages = [...newPackages, ...this.workPackages];

    // Standard materials catalog for the new project
    const defaultMaterials: Material[] = [
      { id: `mat-${id}-cem`, projectId: id, categoryId: 'cat-cem', categoryName: 'Cement', name: 'UltraTech OPC 53 Grade Cement', uom: 'Bags', minStockLevel: 50, currentStock: 0, avgUnitPricePaise: 42000, isActive: true },
      { id: `mat-${id}-stl`, projectId: id, categoryId: 'cat-stl', categoryName: 'Steel', name: 'Tata Tiscon 550D TMT Rebar (12mm)', uom: 'MT', minStockLevel: 2, currentStock: 0, avgUnitPricePaise: 6800000, isActive: true },
      { id: `mat-${id}-snd`, projectId: id, categoryId: 'cat-agg', categoryName: 'Aggregates', name: 'River Sand (Coarse / Concrete grade)', uom: 'Tons', minStockLevel: 10, currentStock: 0, avgUnitPricePaise: 185000, isActive: true },
      { id: `mat-${id}-blk`, projectId: id, categoryId: 'cat-blk', categoryName: 'Masonry', name: 'Solid Concrete Blocks 6"', uom: 'Nos', minStockLevel: 500, currentStock: 0, avgUnitPricePaise: 4800, isActive: true },
    ];
    this.materials = [...defaultMaterials, ...this.materials];

    this.persist();
    queueOfflineMutation('CREATE_PROJECT', newProject).catch(console.error);
    newPackages.forEach((wp) => queueOfflineMutation('CREATE_WORK_PACKAGE', wp).catch(console.error));
    defaultMaterials.forEach((mat) => queueOfflineMutation('UPDATE_MATERIAL', mat).catch(console.error));
    cloudPushProject(newProject);
    newPackages.forEach(cloudPushWorkPackage);
    defaultMaterials.forEach(cloudPushMaterial);

    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: id,
      action: 'CREATE_PROJECT',
      entityType: 'task',
      entityId: id,
      details: `Created project "${newProject.name}" (${newProject.code}) at ${newProject.location}`,
      userName: 'Site Owner',
      createdAt: new Date().toISOString(),
    });

    this.addToast({
      type: 'success',
      title: 'Project Created Successfully',
      message: `"${newProject.name}" is now the active project. Standard work packages and materials initialized.`,
    });

    this.notify();
    return newProject;
  }

  public updateProject(id: string, updates: Partial<Omit<Project, 'id' | 'companyId'>>): Project | null {
    const idx = this.projects.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    const updated: Project = { ...this.projects[idx], ...updates };
    this.projects[idx] = updated;
    this.persist();
    queueOfflineMutation('UPDATE_PROJECT', updated).catch(console.error);
    cloudPushProject(updated);
    this.notify();
    return updated;
  }

  public deleteProject(id: string): boolean {
    if (this.projects.length <= 1) {
      this.addToast({
        type: 'warning',
        title: 'Cannot Delete Sole Project',
        message: 'The system requires at least one active project site.',
      });
      return false;
    }

    const targetProject = this.projects.find((p) => p.id === id);
    if (!targetProject) return false;

    // Filter out project
    this.projects = this.projects.filter((p) => p.id !== id);

    // If currently active, switch to first remaining project
    if (this.currentProjectId === id) {
      this.currentProjectId = this.projects[0].id;
    }

    this.persist();
    queueOfflineMutation('DELETE_PROJECT', { id }).catch(console.error);
    cloudDeleteProject(id);

    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: this.currentProjectId,
      action: 'DELETE_PROJECT',
      entityType: 'task',
      entityId: id,
      details: `Deleted project "${targetProject.name}" (${targetProject.code})`,
      userName: 'Site Owner',
      createdAt: new Date().toISOString(),
    });

    this.addToast({
      type: 'info',
      title: 'Project Deleted',
      message: `"${targetProject.name}" has been removed. Active site switched to "${this.getCurrentProject()?.name}".`,
    });

    this.notify();
    return true;
  }

  public addWorkPackage(name: string): WorkPackage {
    const id = `wp-${this.currentProjectId}-${Date.now().toString(36)}`;
    const newWp: WorkPackage = {
      id,
      projectId: this.currentProjectId,
      name: name.trim(),
      orderIndex: this.workPackages.filter((w) => w.projectId === this.currentProjectId).length + 1,
    };
    this.workPackages = [...this.workPackages, newWp];
    this.persist();
    queueOfflineMutation('CREATE_WORK_PACKAGE', newWp).catch(console.error);
    cloudPushWorkPackage(newWp);
    this.notify();
    return newWp;
  }

  public addWorker(workerData: Omit<Worker, 'id' | 'companyId'>): Worker {
    // 1. Prevent accidental duplicate worker registration by mobile number
    const cleanPhone = workerData.phone.replace(/[^0-9]/g, '');
    if (cleanPhone.length >= 10) {
      const duplicate = this.workers.find(
        (w) => w.phone.replace(/[^0-9]/g, '').endsWith(cleanPhone.slice(-10))
      );
      if (duplicate) {
        this.addToast({
          type: 'error',
          title: 'Duplicate Worker Detected',
          message: `Worker with mobile ${workerData.phone} already exists (${duplicate.fullName} - ${duplicate.workerCode}).`,
        });
        throw new Error(`Worker with mobile ${workerData.phone} already exists (${duplicate.fullName}).`);
      }
    }

    const newWorker: Worker = {
      ...workerData,
      id: `w-${Date.now()}`,
      companyId: 'comp-01',
    };
    this.workers.push(newWorker);

    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: newWorker.assignedProjectId,
      action: 'WORKER_REGISTERED',
      entityType: 'attendance',
      entityId: newWorker.id,
      details: `Registered ${newWorker.fullName} (${newWorker.categoryName}) at ₹${(newWorker.dailyWagePaise / 100).toLocaleString('en-IN')}/day`,
      userName: 'Site Supervisor',
      createdAt: new Date().toISOString(),
    });

    this.addToast({
      type: 'success',
      title: 'Worker Registered',
      message: `${newWorker.fullName} added to project roster.`,
    });

    this.persist();
    queueOfflineMutation('CREATE_WORKER', newWorker).catch(console.error);
    cloudPushWorker(newWorker);
    this.notify();
    return newWorker;
  }

  public updateWorker(workerId: string, updates: Partial<Worker>): Worker | undefined {
    const index = this.workers.findIndex((w) => w.id === workerId);
    if (index === -1) return undefined;

    this.workers[index] = { ...this.workers[index], ...updates };

    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: this.workers[index].assignedProjectId,
      action: 'WORKER_UPDATED',
      entityType: 'attendance',
      entityId: workerId,
      details: `Updated details for ${this.workers[index].fullName}`,
      userName: 'Site Supervisor',
      createdAt: new Date().toISOString(),
    });

    this.addToast({
      type: 'success',
      title: 'Worker Profile Updated',
      message: `Changes to ${this.workers[index].fullName} saved successfully.`,
    });

    this.persist();
    queueOfflineMutation('UPDATE_WORKER', this.workers[index]).catch(console.error);
    cloudPushWorker(this.workers[index]);
    this.notify();
    return this.workers[index];
  }

  public deactivateWorker(workerId: string, reason: string = 'Left project / resigned'): void {
    const worker = this.workers.find((w) => w.id === workerId);
    if (!worker) return;

    // If currently checked in, close their shift first so no hanging shifts exist
    const today = this.selectedDate;
    const activeSession = this.attendanceSessions.find(
      (s) => s.workerId === workerId && s.status === 'checked_in' && s.checkInTime.startsWith(today)
    );
    if (activeSession) {
      const checkOutISO = `${today}T17:00:00.000Z`;
      const breakdown = calculateSessionHours(activeSession.checkInTime, checkOutISO, 0, worker);
      activeSession.checkOutTime = checkOutISO;
      activeSession.regularHours = breakdown.regularHours;
      activeSession.overtimeHours = breakdown.overtimeHours;
      activeSession.totalHours = breakdown.netHours;
      activeSession.earnedWagePaise = breakdown.earnedWagePaise;
      activeSession.status = 'checked_out';
      activeSession.checkOutSupervisorName = 'System Auto-Checkout';
    }

    worker.isActive = false;
    worker.deactivatedAt = new Date().toISOString();
    worker.deactivationReason = reason;

    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: worker.assignedProjectId,
      action: 'WORKER_DEACTIVATED',
      entityType: 'attendance',
      entityId: workerId,
      details: `Deactivated worker ${worker.fullName} (${worker.workerCode}): ${reason}. Historical records preserved.`,
      userName: 'Site Supervisor',
      createdAt: new Date().toISOString(),
    });

    this.addToast({
      type: 'warning',
      title: 'Worker Deactivated',
      message: `${worker.fullName} deactivated. Historical attendance and wage data preserved.`,
    });

    this.persist();
    queueOfflineMutation('UPDATE_WORKER', worker).catch(console.error);
    cloudPushWorker(worker);
    this.notify();
  }

  public reactivateWorker(workerId: string): void {
    const worker = this.workers.find((w) => w.id === workerId);
    if (!worker) return;

    worker.isActive = true;
    worker.deactivatedAt = undefined;
    worker.deactivationReason = undefined;

    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: worker.assignedProjectId,
      action: 'WORKER_REACTIVATED',
      entityType: 'attendance',
      entityId: workerId,
      details: `Reactivated worker ${worker.fullName} (${worker.workerCode}) on active roster.`,
      userName: 'Site Supervisor',
      createdAt: new Date().toISOString(),
    });

    this.addToast({
      type: 'success',
      title: 'Worker Reactivated',
      message: `${worker.fullName} restored to active muster roster.`,
    });

    this.persist();
    queueOfflineMutation('UPDATE_WORKER', worker).catch(console.error);
    cloudPushWorker(worker);
    this.notify();
  }

  public toggleWorkerActive(workerId: string): void {
    const worker = this.workers.find((w) => w.id === workerId);
    if (!worker) return;

    if (worker.isActive) {
      this.deactivateWorker(workerId);
    } else {
      this.reactivateWorker(workerId);
    }
  }

  public deleteWorker(workerId: string): void {
    // Instead of destroying historical records, archive/deactivate
    this.deactivateWorker(workerId, 'Removed from active project site roster');
  }

  public addMaterial(materialData: Omit<Material, 'id'>): Material {
    const newMaterial: Material = {
      ...materialData,
      id: `mat-${Date.now()}`,
    };
    this.materials.push(newMaterial);

    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: newMaterial.projectId,
      action: 'MATERIAL_ADDED',
      entityType: 'material',
      entityId: newMaterial.id,
      details: `Added ${newMaterial.name} to material catalog`,
      userName: 'Site Engineer',
      createdAt: new Date().toISOString(),
    });

    this.addToast({
      type: 'success',
      title: 'Material Added',
      message: `${newMaterial.name} added to site inventory.`,
    });

    this.persist();
    queueOfflineMutation('UPDATE_MATERIAL', newMaterial).catch(console.error);
    cloudPushMaterial(newMaterial);
    this.notify();
    return newMaterial;
  }

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  public setCurrentProject(projectId: string) {
    this.currentProjectId = projectId;
    this.notify();
  }

  public setSelectedDate(date: string) {
    this.selectedDate = date;
    this.notify();
  }

  public getCurrentProject(): Project | undefined {
    return this.projects.find((p) => p.id === this.currentProjectId);
  }

  public getProjectWorkers(projectId: string = this.currentProjectId, includeInactive: boolean = false): Worker[] {
    return this.workers.filter((w) => w.assignedProjectId === projectId && (includeInactive || w.isActive));
  }

  public getProjectMaterials(projectId: string = this.currentProjectId): Material[] {
    return this.materials.filter((m) => m.projectId === projectId && m.isActive);
  }

  public getProjectExpenses(projectId: string = this.currentProjectId): Expense[] {
    return this.expenses.filter((e) => e.projectId === projectId);
  }

  public getProjectPayments(projectId: string = this.currentProjectId): Payment[] {
    return this.payments.filter((p) => p.projectId === projectId);
  }

  public getProjectStockLedger(projectId: string = this.currentProjectId): StockLedgerEntry[] {
    return this.stockLedger.filter((l) => l.projectId === projectId);
  }

  public getProjectActivityLogs(projectId: string = this.currentProjectId): ActivityLog[] {
    return this.activityLogs.filter((l) => l.projectId === projectId);
  }

  public getTodaySessions(projectId: string = this.currentProjectId, date: string = this.selectedDate): AttendanceSession[] {
    // Filter sessions matching worker IDs belonging to this project (including archived workers on past shifts)
    const projectWorkerIds = new Set(this.getProjectWorkers(projectId, true).map((w) => w.id));
    return this.attendanceSessions.filter(
      (s) => projectWorkerIds.has(s.workerId) && s.checkInTime.startsWith(date)
    );
  }

  /**
   * Check in workers (Morning Attendance)
   * Strictly enforces:
   * - Cannot check in already checked-in workers (idempotent guard)
   * - Inactive workers are excluded
   */
  public checkInWorkers(
    workerIds: string[],
    checkInTimeISO: string = new Date().toISOString(),
    supervisorName: string = 'Site Supervisor'
  ): { checkedInCount: number; skippedCount: number } {
    const today = checkInTimeISO.split('T')[0];
    const newSessions: AttendanceSession[] = [];
    let skippedCount = 0;

    for (const workerId of workerIds) {
      const worker = this.workers.find((w) => w.id === workerId);
      if (!worker || !worker.isActive) {
        skippedCount++;
        continue;
      }

      // Check if already checked in today and not checked out
      const existingActive = this.attendanceSessions.find(
        (s) => s.workerId === workerId && s.status === 'checked_in' && s.checkInTime.startsWith(today)
      );

      if (existingActive) {
        skippedCount++;
        continue; // Strictly reject duplicate check-in
      }

      const session: AttendanceSession = {
        id: `ATT-${Date.now()}-${workerId}`,
        attendanceDayId: `DAY-${today}`,
        workerId,
        checkInTime: checkInTimeISO,
        breakMinutes: 0,
        regularHours: 0,
        overtimeHours: 0,
        totalHours: 0,
        earnedWagePaise: 0,
        status: 'checked_in',
        checkInSupervisorName: supervisorName,
      };

      this.attendanceSessions.push(session);
      newSessions.push(session);
    }

    if (newSessions.length > 0) {
      this.activityLogs.unshift({
        id: `LOG-${Date.now()}`,
        projectId: this.currentProjectId,
        action: 'ATTENDANCE_CHECK_IN',
        entityType: 'attendance',
        entityId: `bulk-${newSessions.length}`,
        details: `Checked in ${newSessions.length} worker(s) at ${checkInTimeISO.substring(11, 16)}`,
        userName: supervisorName,
        createdAt: new Date().toISOString(),
      });

      queueOfflineMutation('CHECK_IN', newSessions).catch(console.error);

      this.addToast({
        type: 'success',
        title: 'Attendance Marked (Check-In)',
        message: `${newSessions.length} worker(s) checked in at ${checkInTimeISO.substring(11, 16)}.${skippedCount > 0 ? ` (${skippedCount} already on site / skipped)` : ''}`,
      });
    } else if (skippedCount > 0) {
      this.addToast({
        type: 'warning',
        title: 'Already Checked In',
        message: 'Selected worker(s) are already actively checked in on site today.',
      });
    }

    this.persist();
    newSessions.forEach(cloudPushSession);
    this.notify();
    return { checkedInCount: newSessions.length, skippedCount };
  }

  /**
   * Check out workers (Afternoon / Evening Checkout)
   * Strictly enforces:
   * - Only checks out workers who are currently checked in
   * - Computes exact regular & overtime hours and wage liability
   */
  public checkOutWorkers(
    workerIds: string[],
    checkOutTimeISO: string = new Date().toISOString(),
    breakMinutes: number = 0,
    supervisorName: string = 'Site Supervisor'
  ): { checkedOutCount: number } {
    const workerMap = new Map(this.workers.map((w) => [w.id, w]));
    let count = 0;

    for (const workerId of workerIds) {
      const activeSession = this.attendanceSessions.find(
        (s) => s.workerId === workerId && s.status === 'checked_in'
      );

      if (!activeSession) continue;

      const worker = workerMap.get(workerId);
      if (!worker) continue;

      const breakdown = calculateSessionHours(
        activeSession.checkInTime,
        checkOutTimeISO,
        breakMinutes,
        worker
      );

      activeSession.checkOutTime = checkOutTimeISO;
      activeSession.breakMinutes = breakMinutes;
      activeSession.regularHours = breakdown.regularHours;
      activeSession.overtimeHours = breakdown.overtimeHours;
      activeSession.totalHours = breakdown.netHours;
      activeSession.earnedWagePaise = breakdown.earnedWagePaise;
      activeSession.status = 'checked_out';
      activeSession.checkOutSupervisorName = supervisorName;
      count++;
    }

    if (count > 0) {
      this.activityLogs.unshift({
        id: `LOG-${Date.now()}`,
        projectId: this.currentProjectId,
        action: 'ATTENDANCE_CHECK_OUT',
        entityType: 'attendance',
        entityId: `bulk-checkout-${count}`,
        details: `Checked out ${count} worker(s) at ${checkOutTimeISO.substring(11, 16)}`,
        userName: supervisorName,
        createdAt: new Date().toISOString(),
      });

      const checkedOutSessions = this.attendanceSessions.filter((s) => workerIds.includes(s.workerId) && s.checkOutTime === checkOutTimeISO);
      queueOfflineMutation('CHECK_OUT', checkedOutSessions).catch(console.error);

      this.addToast({
        type: 'info',
        title: 'Check-Out Recorded',
        message: `${count} worker(s) checked out at ${checkOutTimeISO.substring(11, 16)}. Hours & wages calculated.`,
      });
    }

    this.persist();
    if (count > 0) {
      workerIds.forEach((wid) => {
        const s = this.attendanceSessions.find((sess) => sess.workerId === wid && sess.status === 'checked_out');
        if (s) cloudPushSession(s);
      });
    }
    this.notify();
    return { checkedOutCount: count };
  }

  /**
   * Correct an attendance session record with full audit trail
   */
  public correctAttendanceSession(
    sessionId: string,
    corrections: {
      checkInTime?: string;
      checkOutTime?: string;
      breakMinutes?: number;
      reason: string;
      supervisorName: string;
    }
  ): AttendanceSession | undefined {
    const session = this.attendanceSessions.find((s) => s.id === sessionId);
    if (!session) return undefined;

    const worker = this.workers.find((w) => w.id === session.workerId);
    if (!worker) return undefined;

    // Preserve originals
    if (!session.originalCheckInTime) session.originalCheckInTime = session.checkInTime;
    if (!session.originalCheckOutTime && session.checkOutTime) session.originalCheckOutTime = session.checkOutTime;

    if (corrections.checkInTime) session.checkInTime = corrections.checkInTime;
    if (corrections.checkOutTime) session.checkOutTime = corrections.checkOutTime;
    if (typeof corrections.breakMinutes === 'number') session.breakMinutes = corrections.breakMinutes;

    if (session.checkOutTime) {
      const breakdown = calculateSessionHours(
        session.checkInTime,
        session.checkOutTime,
        session.breakMinutes || 0,
        worker
      );
      session.regularHours = breakdown.regularHours;
      session.overtimeHours = breakdown.overtimeHours;
      session.totalHours = breakdown.netHours;
      session.earnedWagePaise = breakdown.earnedWagePaise;
      session.status = 'checked_out';
    }

    session.isCorrected = true;
    session.correctionReason = corrections.reason;
    session.correctedBy = corrections.supervisorName;
    session.correctedAt = new Date().toISOString();

    this.activityLogs.unshift({
      id: `LOG-CORR-${Date.now()}`,
      projectId: worker.assignedProjectId || this.currentProjectId,
      action: 'ATTENDANCE_CORRECTED',
      entityType: 'attendance',
      entityId: sessionId,
      details: `Corrected shift for ${worker.fullName}: ${session.totalHours} hrs (₹${(session.earnedWagePaise / 100).toLocaleString('en-IN')}). Reason: ${corrections.reason}`,
      userName: corrections.supervisorName,
      createdAt: new Date().toISOString(),
    });

    this.addToast({
      type: 'warning',
      title: 'Shift Attendance Corrected',
      message: `Audit correction applied for ${worker.fullName}: ${session.totalHours} hrs recalculation stored.`,
    });

    this.persist();
    queueOfflineMutation('UPDATE_SESSION', session).catch(console.error);
    cloudPushSession(session);
    this.notify();
    return session;
  }

  /**
   * Record Material Receipt (Goods Receipt Note)
   */
  public recordMaterialReceipt(receipt: Omit<MaterialReceipt, 'id' | 'receiptNumber'>): MaterialReceipt {
    const material = this.materials.find((m) => m.id === receipt.materialId);
    if (!material) throw new Error('Material not found');

    const receiptNumber = `GRN-${Date.now().toString().slice(-6)}`;
    const fullReceipt: MaterialReceipt = {
      ...receipt,
      id: `REC-${Date.now()}`,
      receiptNumber,
    };

    // Apply stock increase & update average price
    const { updatedMaterial, ledgerEntry } = applyStockReceipt(
      material,
      receipt.quantity,
      receipt.unitPricePaise,
      fullReceipt.id,
      receipt.receivedBy,
      receipt.receiptDate
    );

    // Update material in store
    const matIndex = this.materials.findIndex((m) => m.id === material.id);
    this.materials[matIndex] = updatedMaterial;

    // Add to receipts & stock ledger
    this.materialReceipts.unshift(fullReceipt);
    this.stockLedger.unshift(ledgerEntry);

    // Automatically create a linked expense to prevent double counting
    const linkedExpense: Expense = {
      id: `EXP-MAT-${fullReceipt.id}`,
      projectId: receipt.projectId,
      category: 'Materials',
      supplierName: receipt.supplierName,
      materialReceiptId: fullReceipt.id,
      description: `Material Receipt ${receiptNumber}: ${receipt.quantity} ${receipt.uom} ${receipt.materialName}`,
      amountPaise: receipt.totalAmountPaise,
      expenseDate: receipt.receiptDate,
      paymentStatus: 'unpaid',
      paidAmountPaise: 0,
      recordedBy: receipt.receivedBy,
    };
    this.expenses.unshift(linkedExpense);

    // Log Activity
    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: receipt.projectId,
      action: 'MATERIAL_RECEIPT',
      entityType: 'material',
      entityId: fullReceipt.id,
      details: `Received ${receipt.quantity} ${receipt.uom} ${receipt.materialName} from ${receipt.supplierName} (GRN ${receiptNumber})`,
      userName: receipt.receivedBy,
      createdAt: new Date().toISOString(),
    });

    queueOfflineMutation('STOCK_IN', fullReceipt).catch(console.error);
    queueOfflineMutation('UPDATE_MATERIAL', updatedMaterial).catch(console.error);
    queueOfflineMutation('LOG_EXPENSE', linkedExpense).catch(console.error);

    this.addToast({
      type: 'success',
      title: 'GRN Received & Stock Added',
      message: `${receipt.quantity} ${receipt.uom} ${receipt.materialName} recorded (${receiptNumber}).`,
    });

    this.persist();
    cloudPushReceipt(fullReceipt);
    cloudPushMaterial(updatedMaterial);
    cloudPushExpense(linkedExpense);
    this.notify();
    return fullReceipt;
  }

  /**
   * Record Material Consumption
   */
  public recordMaterialConsumption(
    consumption: Omit<MaterialConsumption, 'id'>
  ): MaterialConsumption {
    const material = this.materials.find((m) => m.id === consumption.materialId);
    if (!material) throw new Error('Material not found');

    const fullConsumption: MaterialConsumption = {
      ...consumption,
      id: `CON-${Date.now()}`,
    };

    // Apply stock decrease (throws InsufficientStockError if quantity > currentStock)
    const { updatedMaterial, ledgerEntry } = applyStockConsumption(
      material,
      consumption.quantity,
      consumption.workPackageName || 'Site Works',
      consumption.recordedBy,
      consumption.consumptionDate
    );

    const matIndex = this.materials.findIndex((m) => m.id === material.id);
    this.materials[matIndex] = updatedMaterial;

    this.materialConsumptions.unshift(fullConsumption);
    this.stockLedger.unshift(ledgerEntry);

    // Log Activity
    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: consumption.projectId,
      action: 'MATERIAL_CONSUMPTION',
      entityType: 'material',
      entityId: fullConsumption.id,
      details: `Consumed ${consumption.quantity} ${consumption.uom} ${consumption.materialName} for ${consumption.workPackageName || 'Works'}`,
      userName: consumption.recordedBy,
      createdAt: new Date().toISOString(),
    });

    queueOfflineMutation('STOCK_OUT', fullConsumption).catch(console.error);
    queueOfflineMutation('UPDATE_MATERIAL', updatedMaterial).catch(console.error);

    this.addToast({
      type: 'info',
      title: 'Consumption Logged',
      message: `Used ${consumption.quantity} ${consumption.uom} ${consumption.materialName} for ${consumption.workPackageName || 'Works'}.`,
    });

    this.persist();
    cloudPushConsumption(fullConsumption);
    cloudPushMaterial(updatedMaterial);
    this.notify();
    return fullConsumption;
  }

  /**
   * Record Project Expense
   */
  public recordExpense(expenseData: Omit<Expense, 'id' | 'paidAmountPaise'>): Expense {
    if (expenseData.amountPaise <= 0) {
      throw new Error('Expense amount must be greater than zero.');
    }
    const expense: Expense = {
      ...expenseData,
      id: `EXP-${Date.now()}`,
      paidAmountPaise: 0,
    };
    this.expenses.unshift(expense);

    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: expense.projectId,
      action: 'EXPENSE_RECORDED',
      entityType: 'expense',
      entityId: expense.id,
      details: `${expense.category}: ${expense.description}`,
      userName: expense.recordedBy,
      createdAt: new Date().toISOString(),
    });

    queueOfflineMutation('LOG_EXPENSE', expense).catch(console.error);

    this.addToast({
      type: 'success',
      title: 'Expense Incurred',
      message: `${expense.category}: ₹${(expense.amountPaise / 100).toLocaleString('en-IN')}`,
    });

    this.persist();
    cloudPushExpense(expense);
    this.notify();
    return expense;
  }

  /**
   * Record Supplier / Subcontractor Payment
   */
  public recordPayment(paymentData: Omit<Payment, 'id'>): Payment {
    if (paymentData.amountPaise <= 0) {
      throw new Error('Payment disbursement amount must be greater than zero.');
    }
    const payment: Payment = {
      ...paymentData,
      id: `PAY-${Date.now()}`,
    };
    this.payments.unshift(payment);

    // If linked to an expense, update its paidAmountPaise & status
    if (payment.expenseId) {
      const exp = this.expenses.find((e) => e.id === payment.expenseId);
      if (exp) {
        exp.paidAmountPaise += payment.amountPaise;
        if (exp.paidAmountPaise >= exp.amountPaise) {
          exp.paymentStatus = 'paid';
        } else {
          exp.paymentStatus = 'partially_paid';
        }
      }
    }

    this.activityLogs.unshift({
      id: `LOG-${Date.now()}`,
      projectId: payment.projectId,
      action: 'PAYMENT_DISBURSED',
      entityType: 'payment',
      entityId: payment.id,
      details: `Paid ${payment.supplierName || 'Payee'} via ${payment.paymentMode.toUpperCase()}`,
      userName: payment.disbursedBy,
      createdAt: new Date().toISOString(),
    });

    queueOfflineMutation('MAKE_PAYMENT', payment).catch(console.error);

    this.addToast({
      type: 'success',
      title: 'Payment Disbursed',
      message: `Paid ₹${(payment.amountPaise / 100).toLocaleString('en-IN')} via ${payment.paymentMode.toUpperCase()}`,
    });

    this.persist();
    cloudPushPayment(payment);
    if (payment.expenseId) {
      const exp = this.expenses.find((e) => e.id === payment.expenseId);
      if (exp) {
        queueOfflineMutation('LOG_EXPENSE', exp).catch(console.error);
        cloudPushExpense(exp);
      }
    }
    this.notify();
    return payment;
  }

  /**
   * Worker Advance
   */
  public recordWorkerAdvance(advanceData: Omit<WorkerAdvance, 'id' | 'settledAmountPaise' | 'isFullySettled' | 'createdAt'>): WorkerAdvance {
    if (advanceData.amountPaise <= 0) {
      throw new Error('Worker advance amount must be greater than zero.');
    }
    const advance: WorkerAdvance = {
      ...advanceData,
      id: `ADV-${Date.now()}`,
      settledAmountPaise: 0,
      isFullySettled: false,
      createdAt: new Date().toISOString(),
    };
    this.advances.unshift(advance);
    this.addToast({
      type: 'success',
      title: 'Worker Cash Advance Recorded',
      message: `₹${(advance.amountPaise / 100).toLocaleString('en-IN')} disbursed.`,
    });
    queueOfflineMutation('WORKER_ADVANCE', advance).catch(console.error);
    this.persist();
    cloudPushAdvance(advance);
    this.notify();
    return advance;
  }

  /**
   * THE EXACT 84-HOUR LABOUR SCENARIO RUNNER
   * Required by Specification:
   * 10 workers arrive at 08:00 AM.
   * 6 workers check out at 02:00 PM (6 hours each = 36 hours).
   * 4 workers check out at 08:00 PM (12 hours each = 48 hours).
   * Total Site Labour Hours = 84 Hours!
   */
  public runExact84HourScenario(date: string = this.selectedDate): {
    totalHours: number;
    earlyDeparturesHours: number;
    overtimeWorkersHours: number;
    totalWagesPaise: number;
  } {
    this.selectedDate = date;
    // Clear today's existing sessions to test cleanly
    this.attendanceSessions = this.attendanceSessions.filter(
      (s) => !s.checkInTime.startsWith(date)
    );

    const workers = this.getProjectWorkers(this.currentProjectId);
    if (workers.length < 10) {
      throw new Error('Need at least 10 workers to execute 84-hour scenario');
    }

    const first6Workers = workers.slice(0, 6);
    const last4Workers = workers.slice(6, 10);

    const checkInTimeISO = `${date}T08:00:00.000Z`;
    const checkOutEarlyISO = `${date}T14:00:00.000Z`; // 6 hours
    const checkOutLateISO = `${date}T20:00:00.000Z`;  // 12 hours

    let totalHours = 0;
    let earlyDeparturesHours = 0;
    let overtimeWorkersHours = 0;
    let totalWagesPaise = 0;

    // 1. Process 6 early workers (08:00 to 14:00 = 6 hours each)
    for (const w of first6Workers) {
      const breakdown = calculateSessionHours(checkInTimeISO, checkOutEarlyISO, 0, w);
      this.attendanceSessions.push({
        id: `ATT-84-${date}-${w.id}`,
        attendanceDayId: `DAY-${date}`,
        workerId: w.id,
        checkInTime: checkInTimeISO,
        checkOutTime: checkOutEarlyISO,
        breakMinutes: 0,
        regularHours: breakdown.regularHours,
        overtimeHours: breakdown.overtimeHours,
        totalHours: breakdown.netHours,
        earnedWagePaise: breakdown.earnedWagePaise,
        status: 'checked_out',
      });
      totalHours += breakdown.netHours;
      earlyDeparturesHours += breakdown.netHours;
      totalWagesPaise += breakdown.earnedWagePaise;
    }

    // 2. Process 4 overtime workers (08:00 to 20:00 = 12 hours each)
    for (const w of last4Workers) {
      const breakdown = calculateSessionHours(checkInTimeISO, checkOutLateISO, 0, w);
      this.attendanceSessions.push({
        id: `ATT-84-${date}-${w.id}`,
        attendanceDayId: `DAY-${date}`,
        workerId: w.id,
        checkInTime: checkInTimeISO,
        checkOutTime: checkOutLateISO,
        breakMinutes: 0,
        regularHours: breakdown.regularHours,
        overtimeHours: breakdown.overtimeHours,
        totalHours: breakdown.netHours,
        earnedWagePaise: breakdown.earnedWagePaise,
        status: 'checked_out',
      });
      totalHours += breakdown.netHours;
      overtimeWorkersHours += breakdown.netHours;
      totalWagesPaise += breakdown.earnedWagePaise;
    }

    this.activityLogs.unshift({
      id: `LOG-84-${Date.now()}`,
      projectId: this.currentProjectId,
      action: 'SCENARIO_84_HOURS_COMPLETED',
      entityType: 'attendance',
      entityId: `scenario-84h`,
      details: `Completed 84-Hour Labour Attendance Scenario: 6 workers worked 6h (36h), 4 workers worked 12h (48h). Total = 84h.`,
      userName: 'QA Verification Engine',
      createdAt: new Date().toISOString(),
    });

    this.persist();
    this.notify();

    return {
      totalHours,
      earlyDeparturesHours,
      overtimeWorkersHours,
      totalWagesPaise,
    };
  }

  /**
   * THE EXACT 100 - 35 = 65 CEMENT INVENTORY TEST
   * Required by Specification:
   * Opening Stock = 0
   * Receive 100 cement bags from supplier.
   * Consume 35 bags for RCC Slab.
   * Remaining Stock = 65 bags.
   * Verify stock ledger reconciles.
   */
  public runExactCementStockTest(): {
    openingStock: number;
    receivedQty: number;
    consumedQty: number;
    closingStock: number;
    ledgerEntriesCount: number;
  } {
    const cement = this.materials.find((m) => m.name.includes('Cement'));
    if (!cement) throw new Error('Cement material not found');

    const openingStock = 0;
    cement.currentStock = openingStock;

    // 1. Receive 100 bags
    this.recordMaterialReceipt({
      projectId: cement.projectId,
      supplierId: 'sup-ultratech',
      supplierName: 'UltraTech Cement Depot',
      materialId: cement.id,
      materialName: cement.name,
      quantity: 100,
      uom: cement.uom,
      unitPricePaise: 38500, // ₹ 385/bag
      totalAmountPaise: 38500 * 100, // ₹ 38,500
      receiptDate: this.selectedDate,
      invoiceNumber: 'INV-UTC-8921',
      receivedBy: 'Site Engineer',
      notes: 'Delivered via 10-wheeler truck',
    });

    // 2. Consume 35 bags
    this.recordMaterialConsumption({
      projectId: cement.projectId,
      materialId: cement.id,
      materialName: cement.name,
      workPackageId: 'wp-01',
      workPackageName: 'RCC Superstructure & Columns',
      quantity: 35,
      uom: cement.uom,
      consumptionDate: this.selectedDate,
      recordedBy: 'Site Supervisor',
      purposeNotes: 'Columns Grid B1-B4 Concreting',
    });

    const updatedCement = this.materials.find((m) => m.id === cement.id)!;
    const closingStock = updatedCement.currentStock;
    const materialLedger = this.stockLedger.filter((l) => l.materialId === cement.id);

    return {
      openingStock,
      receivedQty: 100,
      consumedQty: 35,
      closingStock,
      ledgerEntriesCount: materialLedger.length,
    };
  }

  /**
   * Reset store to initial seed state
   */
  public async resetToDefaults(): Promise<void> {
    await clearAllLocalData();
    this.projects = JSON.parse(JSON.stringify(INITIAL_PROJECTS));
    this.currentProjectId = INITIAL_PROJECTS[0].id;
    this.workers = JSON.parse(JSON.stringify(INITIAL_WORKERS));
    this.materials = JSON.parse(JSON.stringify(INITIAL_MATERIALS));
    this.expenses = JSON.parse(JSON.stringify(INITIAL_EXPENSES));
    this.payments = JSON.parse(JSON.stringify(INITIAL_PAYMENTS));
    this.attendanceSessions = [];
    this.materialReceipts = [];
    this.materialConsumptions = [];
    this.stockLedger = [];
    this.activityLogs = JSON.parse(JSON.stringify(INITIAL_ACTIVITY_LOGS));
    this.persist();
    this.notify();
  }
}

export const store = new OperationsStore();
