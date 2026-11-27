import React, { useState } from 'react';
import {
  Printer,
  Download,
  Users,
  Package,
  Share2,
  Copy,
  Sun,
  CloudRain,
  ShieldCheck,
  Building,
  CheckCircle2,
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
    materialReceipts,
    materialConsumptions,
    addToast,
  } = useOperations();

  const [activeReport, setActiveReport] = useState<'dpr' | 'wages' | 'materials'>('dpr');

  // DPR Configurable State (Site Diary)
  const [weatherCondition, setWeatherCondition] = useState<'Sunny / Clear' | 'Partly Cloudy' | 'Rain / Delay' | 'High Dust / Winds'>('Sunny / Clear');
  const [safetyStatus, setSafetyStatus] = useState<'Zero Incidents (Safe Day)' | 'Minor First Aid' | 'Work Stoppage'>('Zero Incidents (Safe Day)');
  const [workProgressNotes, setWorkProgressNotes] = useState(
    'Casting of 5th floor slab completed. Steel rebar fixing for grid A-D columns in progress. Received 100 bags ACC cement and verified test certificate. Mortar plastering work on 3rd floor completed.'
  );

  // Stats
  const presentWorkers = sessions.length;
  const totalHours = sessions.reduce((sum, s) => sum + s.totalHours, 0);
  const totalWagesPaise = sessions.reduce((sum, s) => sum + s.earnedWagePaise, 0);

  // Today's Movements
  const todayReceipts = materialReceipts.filter((r) => r.receiptDate === selectedDate);
  const todayConsumptions = materialConsumptions.filter((c) => c.consumptionDate === selectedDate);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';

    if (activeReport === 'wages') {
      csvContent += 'Worker Code,Name,Trade,Daily Rate (INR),Regular Hours,Overtime Hours,Total Hours,Earned Wage (INR)\n';
      sessions.forEach((s) => {
        const w = workers.find((w) => w.id === s.workerId);
        csvContent += `"${w?.workerCode}","${w?.fullName}","${w?.categoryName}",${(w?.dailyWagePaise || 0) / 100},${s.regularHours},${s.overtimeHours},${s.totalHours},${s.earnedWagePaise / 100}\n`;
      });
    } else {
      csvContent += 'Date,Material,Transaction Type,Quantity,Unit,Balance After,Recorded By\n';
      stockLedger.forEach((l) => {
        csvContent += `"${l.transactionDate}","${l.materialName}","${l.transactionType}",${l.quantity},"UOM",${l.balanceAfter},"${l.recordedBy}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `civilos_${activeReport}_${selectedDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('Report exported as CSV successfully!', 'success');
  };

  // Compile formatted WhatsApp text
  const generateWhatsAppDPR = (): string => {
    const formattedWages = (totalWagesPaise / 100).toLocaleString('en-IN');
    const materialsLines = materials
      .slice(0, 5)
      .map((m) => `• *${m.name}*: ${m.currentStock} ${m.uom} (Stock)`)
      .join('\n');

    return (
`📋 *SBB CONSTRUCTIONS — DAILY SITE REPORT (DPR)*
━━━━━━━━━━━━━━━━━━━━
🏢 *Project:* ${currentProject?.name || 'Project'} (${currentProject?.code || 'PRJ'})
📍 *Location:* ${currentProject?.location || 'Site'}
📅 *Date:* ${selectedDate}
🌤️ *Weather:* ${weatherCondition}
🛡️ *Safety:* ${safetyStatus}

👷 *LABOUR & MANPOWER (HAAZRI):*
• Total Workers Present: *${presentWorkers}*
• Total Labour Hours: *${totalHours.toFixed(1)} hrs*
• Daily Wage Cost: *₹${formattedWages}*

📦 *KEY MATERIALS ON SITE (MAAL):*
${materialsLines}

🔨 *TODAY'S WORK DONE (KAM):*
${workProgressNotes}

━━━━━━━━━━━━━━━━━━━━
_Generated via SBB Constructions Operations System_`
    );
  };

  const handleCopyWhatsApp = () => {
    const text = generateWhatsAppDPR();
    navigator.clipboard.writeText(text);
    addToast('DPR copied to clipboard! Ready to paste into WhatsApp contractor group.', 'success');
  };

  const handleOpenWhatsApp = () => {
    const text = encodeURIComponent(generateWhatsAppDPR());
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-text">
            Site Reports & Daily Site Diary (DPR)
          </h1>
          <p className="text-xs sm:text-sm text-neutral-muted mt-0.5">
            Audit-grade operational records, formatted for official client submission, print, and WhatsApp.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyWhatsApp}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-tile text-xs font-bold shadow-rest flex items-center gap-1.5 min-h-[44px]"
            title="Copy formatted WhatsApp summary"
          >
            <Copy className="w-4 h-4" />
            <span>Copy WhatsApp DPR</span>
          </button>

          <button
            type="button"
            onClick={handleOpenWhatsApp}
            className="px-3.5 py-2 bg-emerald-50 text-emerald-800 border border-emerald-300 hover:bg-emerald-100 rounded-tile text-xs font-bold shadow-rest flex items-center gap-1.5 min-h-[44px]"
            title="Open in WhatsApp directly"
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-3.5 py-2 bg-neutral-surface border border-neutral-border hover:bg-neutral-sunk rounded-tile text-xs font-bold shadow-rest flex items-center gap-1.5 min-h-[44px]"
          >
            <Download className="w-4 h-4 text-neutral-muted" />
            <span>CSV</span>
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
      <div className="flex items-center gap-2 border-b border-neutral-border pb-2 overflow-x-auto print:hidden">
        <button
          type="button"
          onClick={() => setActiveReport('dpr')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeReport === 'dpr'
              ? 'bg-neutral-text text-white shadow-rest'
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
              ? 'bg-neutral-text text-white shadow-rest'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Worker Wage Statement ({sessions.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveReport('materials')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeReport === 'materials'
              ? 'bg-neutral-text text-white shadow-rest'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Material Stock Movement ({stockLedger.length})
        </button>
      </div>

      {activeReport === 'dpr' ? (
        /* Consolidated Daily Progress Report Document */
        <div className="space-y-6">
          {/* Site Diary Input Controls (Supervisor Tools) */}
          <div className="bg-neutral-surface p-4 sm:p-5 rounded-card border border-neutral-border shadow-rest space-y-4 print:hidden">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <span className="font-extrabold text-xs uppercase tracking-wider text-neutral-text flex items-center gap-2">
                <Building className="w-4 h-4 text-blue-600" />
                <span>Site Diary Parameters (Today's Conditions)</span>
              </span>
              <span className="text-2xs text-neutral-muted">Updates DPR output & WhatsApp message</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Weather Condition
                </label>
                <div className="relative">
                  <select
                    value={weatherCondition}
                    onChange={(e) => setWeatherCondition(e.target.value as any)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-semibold text-xs focus:outline-none"
                  >
                    <option value="Sunny / Clear">☀️ Sunny / Clear (Standard shift)</option>
                    <option value="Partly Cloudy">⛅ Partly Cloudy (Full shift)</option>
                    <option value="Rain / Delay">🌧️ Rain / Monsoon (2h Work Stoppage)</option>
                    <option value="High Dust / Winds">💨 High Dust / Winds (Crane delayed)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Safety & Incident Status
                </label>
                <select
                  value={safetyStatus}
                  onChange={(e) => setSafetyStatus(e.target.value as any)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-semibold text-xs focus:outline-none"
                >
                  <option value="Zero Incidents (Safe Day)">🛡️ Zero Incidents (Safe Day)</option>
                  <option value="Minor First Aid">⚠️ Minor First Aid (Scrape/Cut treated)</option>
                  <option value="Work Stoppage">🛑 Safety Stoppage / Tool Box Meeting</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Activities Executed Today (Site Progress Diary)
              </label>
              <textarea
                rows={2}
                value={workProgressNotes}
                onChange={(e) => setWorkProgressNotes(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-3 text-xs focus:outline-none font-medium text-neutral-text"
                placeholder="List work packages executed today..."
              />
            </div>
          </div>

          {/* Official Document Sheet */}
          <div className="bg-white p-6 sm:p-8 rounded-card border border-neutral-border shadow-rest space-y-6 print:border-none print:shadow-none print:p-0">
            {/* DPR Header */}
            <div className="border-b-2 border-neutral-dark pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/sbb-logo.png"
                  alt="SBB Constructions"
                  className="w-12 h-12 object-contain rounded-xl p-0.5 bg-white border border-neutral-border shadow-sm flex-shrink-0"
                />
                <div>
                  <div className="text-2xs uppercase tracking-widest text-neutral-muted font-bold">
                    SBB Constructions — Site Operations
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-dark">
                    DAILY PROGRESS REPORT (DPR)
                  </h2>
                  <div className="text-xs text-neutral-muted font-semibold mt-0.5">
                    Project: <span className="text-neutral-text font-bold">{currentProject?.name}</span> ({currentProject?.code})
                  </div>
                </div>
              </div>

              <div className="sm:text-right text-xs space-y-1">
                <div>
                  <span className="text-neutral-muted">Report Date: </span>
                  <span className="font-bold font-mono text-neutral-text text-sm">{selectedDate}</span>
                </div>
                <div className="flex items-center sm:justify-end gap-2 text-2xs text-neutral-muted">
                  <span className="flex items-center gap-1 font-semibold">
                    {weatherCondition.includes('Rain') ? (
                      <CloudRain className="w-3.5 h-3.5 text-blue-500" />
                    ) : (
                      <Sun className="w-3.5 h-3.5 text-amber-500" />
                    )}
                    <span>{weatherCondition}</span>
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1 text-emerald-700 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    <span>{safetyStatus}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Section 1: Labour Attendance Summary */}
            <div className="space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-muted flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span>1. Labour Attendance & Wages Summary</span>
                </span>
                <span className="text-2xs font-mono font-bold text-neutral-muted">
                  {presentWorkers} of {workers.length} on roster
                </span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-neutral-ground rounded-xl text-xs">
                <div>
                  <span className="text-neutral-muted block text-2xs uppercase tracking-wider font-bold">Workers On Site:</span>
                  <span className="font-extrabold text-base tabular-nums text-neutral-text">{presentWorkers} workers</span>
                </div>
                <div>
                  <span className="text-neutral-muted block text-2xs uppercase tracking-wider font-bold">Total Labour Hours:</span>
                  <span className="font-extrabold text-base tabular-nums text-neutral-text">{totalHours.toFixed(1)} hrs</span>
                </div>
                <div>
                  <span className="text-neutral-muted block text-2xs uppercase tracking-wider font-bold">Estimated Wage Liability:</span>
                  <span className="font-extrabold text-base tabular-nums text-emerald-700">
                    <CurrencyDisplay paise={totalWagesPaise} />
                  </span>
                </div>
              </div>

              {/* Trade wise headcount breakdown */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {Array.from(new Set(workers.map((w) => w.categoryName))).map((trade) => {
                  const tradeWorkers = workers.filter((w) => w.categoryName === trade);
                  const tradePresent = sessions.filter((s) => {
                    const w = workers.find((w) => w.id === s.workerId);
                    return w?.categoryName === trade;
                  }).length;

                  if (tradeWorkers.length === 0) return null;

                  return (
                    <span
                      key={trade}
                      className="px-2.5 py-1 bg-neutral-sunk border border-neutral-border rounded-lg text-2xs font-semibold text-neutral-text"
                    >
                      {trade}: <strong className="tabular-nums">{tradePresent}</strong>/{tradeWorkers.length}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Work Progress & Site Operations */}
            <div className="space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-muted flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>2. Site Work Diary & Completed Activities</span>
              </h3>

              <div className="p-3.5 bg-neutral-ground rounded-xl text-xs leading-relaxed font-medium text-neutral-text border border-neutral-border/60 whitespace-pre-line">
                {workProgressNotes}
              </div>
            </div>

            {/* Section 3: Material Deliveries & Consumption */}
            <div className="space-y-3">
              <h3 className="font-bold text-xs uppercase tracking-wider text-neutral-muted flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-emerald-600" />
                  <span>3. Material Inventory & Movements</span>
                </span>
                <span className="text-2xs text-neutral-muted">
                  Receipts: {todayReceipts.length} | Consumptions: {todayConsumptions.length}
                </span>
              </h3>

              <div className="border border-neutral-border rounded-xl overflow-hidden text-xs">
                <table className="w-full text-left">
                  <thead className="bg-neutral-ground text-2xs font-bold text-neutral-muted uppercase">
                    <tr>
                      <th className="p-2.5">Material</th>
                      <th className="p-2.5 font-mono text-center">Received Today</th>
                      <th className="p-2.5 font-mono text-center">Consumed Today</th>
                      <th className="p-2.5 font-mono text-right">Closing Balance</th>
                      <th className="p-2.5">Unit</th>
                      <th className="p-2.5 text-center">Stock Health</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-border">
                    {materials.map((m) => {
                      const receivedToday = todayReceipts
                        .filter((r) => r.materialId === m.id)
                        .reduce((sum, r) => sum + r.quantity, 0);

                      const consumedToday = todayConsumptions
                        .filter((c) => c.materialId === m.id)
                        .reduce((sum, c) => sum + c.quantity, 0);

                      return (
                        <tr key={m.id}>
                          <td className="p-2.5 font-bold text-neutral-text">{m.name}</td>
                          <td className="p-2.5 font-mono tabular-nums text-center font-bold text-emerald-700">
                            {receivedToday > 0 ? `+${receivedToday}` : '—'}
                          </td>
                          <td className="p-2.5 font-mono tabular-nums text-center font-bold text-amber-700">
                            {consumedToday > 0 ? `-${consumedToday}` : '—'}
                          </td>
                          <td className="p-2.5 font-mono tabular-nums font-bold text-right">{m.currentStock}</td>
                          <td className="p-2.5 text-neutral-muted">{m.uom}</td>
                          <td className="p-2.5 text-center">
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
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Section 4: Site Sign-Off Blocks */}
            <div className="pt-8 border-t border-neutral-border grid grid-cols-2 gap-8 text-xs text-neutral-muted">
              <div>
                <div className="h-12 border-b border-dashed border-neutral-muted/50 mb-1" />
                <span className="font-bold text-neutral-text block">Site Supervisor / Foreman</span>
                <span className="text-2xs">{currentProject?.location}</span>
              </div>
              <div className="text-right">
                <div className="h-12 border-b border-dashed border-neutral-muted/50 mb-1" />
                <span className="font-bold text-neutral-text block">Project Manager / Client Engineer</span>
                <span className="text-2xs">{currentProject?.clientName}</span>
              </div>
            </div>
          </div>
        </div>
      ) : activeReport === 'wages' ? (
        /* Worker-Wise Wage Statement */
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          <div className="p-4 border-b border-neutral-border flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-sm text-neutral-text">Daily Worker Muster & Wage Audit Statement</h3>
              <p className="text-2xs text-neutral-muted">Shift date: {selectedDate} | Project: {currentProject?.name}</p>
            </div>
            <div className="text-right">
              <span className="text-2xs text-neutral-muted block">Total Shift Liability</span>
              <span className="font-mono font-extrabold text-base text-emerald-700">
                <CurrencyDisplay paise={totalWagesPaise} />
              </span>
            </div>
          </div>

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
          <div className="p-4 border-b border-neutral-border flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-sm text-neutral-text">Material Inventory Ledger Transactions</h3>
              <p className="text-2xs text-neutral-muted">Double-entry stock movement register for {currentProject?.name}</p>
            </div>
            <div className="text-right">
              <span className="text-2xs text-neutral-muted block">Total Transactions</span>
              <span className="font-mono font-extrabold text-base text-neutral-text">
                {stockLedger.length} Entries
              </span>
            </div>
          </div>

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
