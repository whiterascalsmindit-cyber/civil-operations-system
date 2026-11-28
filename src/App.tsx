import { lazy, Suspense, useState } from 'react';
import { Toaster } from 'sonner';
import { motion, AnimatePresence } from 'motion/react';
import { AppShell } from './components/layout/AppShell';
import { I18nProvider } from './lib/i18n';

const DashboardView = lazy(() => import('./features/dashboard/DashboardView').then((m) => ({ default: m.DashboardView })));
const LabourView = lazy(() => import('./features/labour/LabourView').then((m) => ({ default: m.LabourView })));
const MaterialsView = lazy(() => import('./features/materials/MaterialsView').then((m) => ({ default: m.MaterialsView })));
const FinanceView = lazy(() => import('./features/finance/FinanceView').then((m) => ({ default: m.FinanceView })));
const ProjectsView = lazy(() => import('./features/projects/ProjectsView').then((m) => ({ default: m.ProjectsView })));
const ReportsView = lazy(() => import('./features/reports/ReportsView').then((m) => ({ default: m.ReportsView })));

function ViewLoadingFallback() {
  return (
    <div className="card spot p-8 sm:p-12 text-center flex flex-col items-center justify-center space-y-3 min-h-[300px]">
      <div className="w-8 h-8 border-2 border-brand-600 border-t-transparent rounded-full animate-spin" />
      <span className="text-xs font-semibold text-ink-muted">Loading Operational View…</span>
    </div>
  );
}

export function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  return (
    <I18nProvider>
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
            <Suspense fallback={<ViewLoadingFallback />}>
              {currentTab === 'dashboard' && <DashboardView onNavigateTab={setCurrentTab} />}
              {currentTab === 'labour' && <LabourView />}
              {currentTab === 'materials' && <MaterialsView />}
              {currentTab === 'expenses' && <FinanceView />}
              {currentTab === 'projects' && <ProjectsView />}
              {currentTab === 'reports' && <ReportsView />}
            </Suspense>
          </motion.div>
        </AnimatePresence>
      </AppShell>
    </I18nProvider>
  );
}

export default App;
