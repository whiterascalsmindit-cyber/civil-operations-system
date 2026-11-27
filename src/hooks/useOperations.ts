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
  const projectWorkers = store.getProjectWorkers();
  const projectMaterials = store.getProjectMaterials();
  const todaySessions = store.getTodaySessions();

  return {
    store,
    projects: store.projects,
    currentProject,
    currentProjectId: store.currentProjectId,
    selectedDate: store.selectedDate,
    isOnline: store.isOnline,
    workers: projectWorkers,
    allWorkers: store.workers,
    materials: projectMaterials,
    allMaterials: store.materials,
    sessions: todaySessions,
    allSessions: store.attendanceSessions,
    materialReceipts: store.materialReceipts,
    materialConsumptions: store.materialConsumptions,
    stockLedger: store.stockLedger,
    expenses: store.expenses,
    payments: store.payments,
    activityLogs: store.activityLogs,
    workPackages: store.workPackages,
    advances: store.advances,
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
