import { useState } from 'react';
import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { AppShell } from './components/layout/AppShell';
import { DashboardView } from './features/dashboard/DashboardView';
import { LabourView } from './features/labour/LabourView';
import { MaterialsView } from './features/materials/MaterialsView';
import { FinanceView } from './features/finance/FinanceView';
import { ProjectsView } from './features/projects/ProjectsView';
import { ReportsView } from './features/reports/ReportsView';

export function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  return (
    <>
      <Toaster richColors position="top-right" />
      <AppShell currentTab={currentTab} onTabChange={setCurrentTab}>
        <AnimatePresence mode="wait">
          <motion.div
            key={currentTab}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
          >
            {currentTab === 'dashboard' && <DashboardView onNavigateTab={setCurrentTab} />}
            {currentTab === 'labour' && <LabourView />}
            {currentTab === 'materials' && <MaterialsView />}
            {currentTab === 'expenses' && <FinanceView />}
            {currentTab === 'projects' && <ProjectsView />}
            {currentTab === 'reports' && <ReportsView />}
          </motion.div>
        </AnimatePresence>
      </AppShell>
    </>
  );
}

export default App;
