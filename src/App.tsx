import { useState } from 'react';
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
    <AppShell currentTab={currentTab} onTabChange={setCurrentTab}>
      {currentTab === 'dashboard' && <DashboardView onNavigateTab={setCurrentTab} />}
      {currentTab === 'labour' && <LabourView />}
      {currentTab === 'materials' && <MaterialsView />}
      {currentTab === 'expenses' && <FinanceView />}
      {currentTab === 'projects' && <ProjectsView />}
      {currentTab === 'reports' && <ReportsView />}
    </AppShell>
  );
}

export default App;
