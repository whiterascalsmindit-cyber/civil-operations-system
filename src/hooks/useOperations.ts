import { useEffect, useState } from 'react';
import { store } from '../lib/store';

export function useOperations() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const unsubscribe = store.subscribe(() => {
      setTick((t) => t + 1);
    });
    return unsubscribe;
  }, []);

  const currentProject = store.getCurrentProject();
  const projectWorkers = store.getProjectWorkers(store.currentProjectId, false);
  const allProjectWorkers = store.getProjectWorkers(store.currentProjectId, true);
  const projectMaterials = store.getProjectMaterials();
  const todaySessions = store.getTodaySessions();
  const projectExpenses = store.getProjectExpenses();
  const projectPayments = store.getProjectPayments();
  const projectStockLedger = store.getProjectStockLedger();
  const projectActivityLogs = store.getProjectActivityLogs();

  return {
    store,
    projects: store.projects,
    currentProject,
    currentProjectId: store.currentProjectId,
    selectedDate: store.selectedDate,
    isOnline: store.isOnline,
    isSyncing: store.isSyncing,
    workers: projectWorkers,
    allProjectWorkers,
    allWorkers: store.workers,
    materials: projectMaterials,
    allMaterials: store.materials,
    sessions: todaySessions,
    allSessions: store.attendanceSessions,
    materialReceipts: store.materialReceipts.filter(r => r.projectId === store.currentProjectId),
    materialConsumptions: store.materialConsumptions.filter(c => c.projectId === store.currentProjectId),
    stockLedger: projectStockLedger,
    expenses: projectExpenses,
    allExpenses: store.expenses,
    payments: projectPayments,
    allPayments: store.payments,
    activityLogs: projectActivityLogs,
    allActivityLogs: store.activityLogs,
    workPackages: store.workPackages.filter(w => w.projectId === store.currentProjectId),
    advances: store.advances.filter(a => a.projectId === store.currentProjectId),
    toasts: store.toasts,
    addToast: store.addToast.bind(store),
    dismissToast: store.dismissToast.bind(store),
    addWorker: store.addWorker.bind(store),
    updateWorker: store.updateWorker.bind(store),
    deactivateWorker: store.deactivateWorker.bind(store),
    reactivateWorker: store.reactivateWorker.bind(store),
    toggleWorkerActive: store.toggleWorkerActive.bind(store),
    deleteWorker: store.deleteWorker.bind(store),
    correctAttendanceSession: store.correctAttendanceSession.bind(store),
    addMaterial: store.addMaterial.bind(store),
    addProject: store.addProject.bind(store),
    updateProject: store.updateProject.bind(store),
    deleteProject: store.deleteProject.bind(store),
    addWorkPackage: store.addWorkPackage.bind(store),
    syncWithSupabase: store.syncWithSupabase.bind(store),
    // Actions
    setCurrentProject: (id: string) => store.setCurrentProject(id),
    setSelectedDate: (date: string) => store.setSelectedDate(date),
    checkInWorkers: store.checkInWorkers.bind(store),
    checkOutWorkers: store.checkOutWorkers.bind(store),
    recordMaterialReceipt: store.recordMaterialReceipt.bind(store),
    recordMaterialConsumption: store.recordMaterialConsumption.bind(store),
    recordExpense: store.recordExpense.bind(store),
    recordPayment: store.recordPayment.bind(store),
    recordWorkerAdvance: store.recordWorkerAdvance.bind(store),
    runExact84HourScenario: store.runExact84HourScenario.bind(store),
    runExactCementStockTest: store.runExactCementStockTest.bind(store),
    resetToDefaults: store.resetToDefaults.bind(store),
  };
}
