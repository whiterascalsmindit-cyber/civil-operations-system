import React, { useState } from 'react';
import {
  Printer,
  Download,
  Users,
  Package,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';

export const ReportsView: React.FC = () => {
  const {
    currentProject,
    selectedDate,
    workers,
    sessions,
    materials,
    stockLedger,
  } = useOperations();

  const [activeReport, setActiveReport] = useState<'dpr' | 'wages' | 'materials'>('dpr');

  // Stats
  const presentWorkers = sessions.length;
  const totalHours = sessions.reduce((sum, s) => sum + s.totalHours, 0);
  const totalWagesPaise = sessions.reduce((sum, s) => sum + s.earnedWagePaise, 0);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (activeReport === 'wages') {
      csvContent += 'Worker Code,Name,Trade,Daily Rate (INR),Hours Worked,Earned Wage (INR)\n';
      sessions.forEach((s) => {
        const w = workers.find((w) => w.id === s.workerId);
        csvContent += `"${w?.workerCode}","${w?.fullName}","${w?.categoryName}",${(w?.dailyWagePaise || 0) / 100},${s.totalHours},${s.earnedWagePaise / 100}\n`;
      });
    } else {
      csvContent += 'Date,Material,Transaction Type,Quantity,Unit,Balance After\n';
      stockLedger.forEach((l) => {
        csvContent += `"${l.transactionDate}","${l.materialName}","${l.transactionType}",${l.quantity},"UOM",${l.balanceAfter}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `civilos_${activeReport}_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-text">
            Site Reports & Daily Site Diary (DPR)
          </h1>
          <p className="text-xs sm:text-sm text-neutral-muted mt-0.5">
            Audit statements derived from saved database records, printable and CSV exportable.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-neutral-surface border border-neutral-border hover:bg-neutral-sunk rounded-tile text-xs font-bold shadow-rest flex items-center gap-1.5 min-h-[44px]"
          >
            <Download className="w-4 h-4 text-neutral-muted" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="px-3.5 py-2 bg-neutral-dark text-white hover:bg-neutral-800 rounded-tile text-xs font-bold shadow-raise flex items-center gap-1.5 min-h-[44px]"
          >
            <Printer className="w-4 h-4" />
            <span>Print DPR</span>
          </button>
        </div>
      </div>

      {/* Report Selection Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-border pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveReport('dpr')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeReport === 'dpr'
              ? 'bg-neutral-text text-white'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Daily Progress Report (DPR)
        </button>
        <button
          type="button"
          onClick={() => setActiveReport('wages')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeReport === 'wages'
              ? 'bg-neutral-text text-white'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Worker Wage Statement
        </button>
        <button
          type="button"
          onClick={() => setActiveReport('materials')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeReport === 'materials'
              ? 'bg-neutral-text text-white'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Material Stock Movement
        </button>
      </div>

      {activeReport === 'dpr' ? (
        /* Consolidated Daily Progress Report Document */
        <div className="bg-white p-6 sm:p-8 rounded-card border border-neutral-border shadow-rest space-y-6">
          <div className="border-b-2 border-neutral-dark pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="text-2xs uppercase tracking-widest text-neutral-muted font-bold">
                Civil Project Operations System — Site Diary
              </div>
              <h2 className="text-xl font-extrabold text-neutral-dark">
                Daily Progress Report (DPR)
              </h2>
            </div>
            <div className="text-right text-xs">
              <div className="font-bold font-mono">{selectedDate}</div>
              <div className="text-neutral-muted">{currentProject?.name}</div>
            </div>
          </div>

          {/* Section 1: Labour Attendance Summary */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-muted flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              <span>1. Labour Attendance & Shift Details</span>
            </h3>

            <div className="grid grid-cols-3 gap-3 p-3 bg-neutral-ground rounded-xl text-xs">
              <div>
                <span className="text-neutral-muted block text-2xs">Workers On Site:</span>
                <span className="font-bold text-sm tabular-nums">{presentWorkers} workers</span>
              </div>
              <div>
                <span className="text-neutral-muted block text-2xs">Total Labour Hours:</span>
                <span className="font-bold text-sm tabular-nums">{totalHours.toFixed(1)} hrs</span>
              </div>
              <div>
                <span className="text-neutral-muted block text-2xs">Daily Wage Liability:</span>
                <span className="font-bold text-sm tabular-nums text-emerald-700">
                  <CurrencyDisplay paise={totalWagesPaise} />
                </span>
              </div>
            </div>
          </div>

          {/* Section 2: Material Deliveries & Consumption */}
          <div className="space-y-3">
            <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-muted flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-600" />
              <span>2. Material Movements Today</span>
            </h3>

            <div className="border border-neutral-border rounded-xl overflow-hidden text-xs">
              <table className="w-full text-left">
                <thead className="bg-neutral-ground text-2xs font-bold text-neutral-muted uppercase">
                  <tr>
                    <th className="p-2.5">Material</th>
                    <th className="p-2.5">Current Stock</th>
                    <th className="p-2.5">Unit</th>
                    <th className="p-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-border">
                  {materials.map((m) => (
                    <tr key={m.id}>
                      <td className="p-2.5 font-bold text-neutral-text">{m.name}</td>
                      <td className="p-2.5 font-mono tabular-nums font-bold">{m.currentStock}</td>
                      <td className="p-2.5 text-neutral-muted">{m.uom}</td>
                      <td className="p-2.5">
                        <span
                          className={`text-2xs font-bold px-2 py-0.5 rounded-full ${
                            m.currentStock <= 0
                              ? 'bg-red-100 text-red-800'
                              : m.currentStock <= m.minStockLevel
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {m.currentStock <= 0
                            ? 'DEPLETED'
                            : m.currentStock <= m.minStockLevel
                            ? 'LOW'
                            : 'OK'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 3: Site Engineer Sign-Off */}
          <div className="pt-6 border-t border-neutral-border grid grid-cols-2 gap-8 text-xs text-neutral-muted">
            <div>
              <div className="h-10 border-b border-dashed border-neutral-muted/50 mb-1" />
              <span>Site Supervisor Signature</span>
            </div>
            <div>
              <div className="h-10 border-b border-dashed border-neutral-muted/50 mb-1" />
              <span>Project Manager / Principal Contractor</span>
            </div>
          </div>
        </div>
      ) : activeReport === 'wages' ? (
        /* Worker-Wise Wage Statement */
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-sunk border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                  <th className="p-3">Worker ID</th>
                  <th className="p-3">Worker Name</th>
                  <th className="p-3">Trade</th>
                  <th className="p-3 font-mono">Daily Rate</th>
                  <th className="p-3 font-mono text-center">Regular Hours</th>
                  <th className="p-3 font-mono text-center">Overtime Hours</th>
                  <th className="p-3 font-mono text-center">Total Hours</th>
                  <th className="p-3 font-mono text-right">Earned Wage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {sessions.map((s) => {
                  const w = workers.find((w) => w.id === s.workerId);
                  return (
                    <tr key={s.id} className="hover:bg-neutral-ground">
                      <td className="p-3 font-mono text-neutral-muted">{w?.workerCode}</td>
                      <td className="p-3 font-bold text-neutral-text">{w?.fullName}</td>
                      <td className="p-3">{w?.categoryName}</td>
                      <td className="p-3 font-mono">
                        <CurrencyDisplay paise={w?.dailyWagePaise || 0} />
                      </td>
                      <td className="p-3 font-mono text-center tabular-nums">
                        {s.regularHours.toFixed(1)}
                      </td>
                      <td className="p-3 font-mono text-center tabular-nums font-bold text-amber-700">
                        {s.overtimeHours.toFixed(1)}
                      </td>
                      <td className="p-3 font-mono text-center tabular-nums font-bold">
                        {s.totalHours.toFixed(1)}
                      </td>
                      <td className="p-3 font-mono text-right tabular-nums font-bold text-emerald-700">
                        <CurrencyDisplay paise={s.earnedWagePaise} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Material Stock Movement */
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-sunk border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                  <th className="p-3">Date</th>
                  <th className="p-3">Material Name</th>
                  <th className="p-3">Movement Type</th>
                  <th className="p-3 font-mono text-right">Quantity</th>
                  <th className="p-3 font-mono text-right">Balance After</th>
                  <th className="p-3">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {stockLedger.map((l) => (
                  <tr key={l.id} className="hover:bg-neutral-ground">
                    <td className="p-3 font-mono text-neutral-muted">{l.transactionDate}</td>
                    <td className="p-3 font-bold text-neutral-text">{l.materialName}</td>
                    <td className="p-3 uppercase font-semibold text-2xs">
                      {l.transactionType}
                    </td>
                    <td
                      className={`p-3 font-mono text-right tabular-nums font-bold ${
                        l.quantity > 0 ? 'text-emerald-700' : 'text-neutral-text'
                      }`}
                    >
                      {l.quantity > 0 ? `+${l.quantity}` : l.quantity}
                    </td>
                    <td className="p-3 font-mono text-right tabular-nums font-extrabold text-neutral-text">
                      {l.balanceAfter}
                    </td>
                    <td className="p-3 text-neutral-muted">{l.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
