import React, { useState } from 'react';
import {
  Printer,
  Download,
  Users,
  Package,
  Share2,
  Copy,
  Sun,
  CloudSun,
  CloudRain,
  Wind,
  ShieldCheck,
  AlertCircle,
  OctagonAlert,
  Building,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { formatDateIN } from '../../lib/dateFormat';

export const ReportsView: React.FC = () => {
  const {
    currentProject,
    selectedDate,
    workers,
    allProjectWorkers,
    allWorkers,
    sessions,
    materials,
    stockLedger,
    materialReceipts,
    materialConsumptions,
    addToast,
  } = useOperations();

  const getWorker = (id: string) =>
    allProjectWorkers?.find((w) => w.id === id) ||
    allWorkers?.find((w) => w.id === id) ||
    workers.find((w) => w.id === id);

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
        const w = getWorker(s.workerId);
        csvContent += `"${w?.workerCode || 'WRK'}","${w?.fullName || 'Worker'}","${w?.categoryName || 'General'}",${(w?.dailyWagePaise || 0) / 100},${s.regularHours},${s.overtimeHours},${s.totalHours},${s.earnedWagePaise / 100}\n`;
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

    addToast({
      type: 'success',
      title: 'CSV Export Complete',
      message: 'Report exported as CSV successfully!',
    });
  };

  // Compile formatted WhatsApp text with professional corporate structure (no cartoon emojis)
  const generateWhatsAppDPR = (): string => {
    const formattedWages = (totalWagesPaise / 100).toLocaleString('en-IN');
    const materialsLines = materials
      .slice(0, 5)
      .map((m) => `• ${m.name}: ${m.currentStock} ${m.uom} (In Stock)`)
      .join('\n');

    return (
`*SBB CONSTRUCTIONS — DAILY PROGRESS REPORT (DPR)*
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Project: ${currentProject?.name || 'Project'} (${currentProject?.code || 'PRJ'})
Location: ${currentProject?.location || 'Site'}
Date: ${formatDateIN(selectedDate)}
[ENVIRONMENT] Weather: ${weatherCondition}
[SAFETY STATUS] Incident Record: ${safetyStatus}

[MANPOWER & LABOUR DEPLOYMENT]
• Total Workers Present: ${presentWorkers}
• Total Shift Hours: ${totalHours.toFixed(1)} hrs
• Daily Wage Incurred: ₹${formattedWages}

[KEY MATERIALS INVENTORY & STOCK]
${materialsLines}

[PROGRESS & EXECUTED ACTIVITIES]
${workProgressNotes}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Official Daily Operational Record • SBB Constructions`
    );
  };

  const handleCopyWhatsApp = () => {
    const text = generateWhatsAppDPR();
    navigator.clipboard.writeText(text);
    addToast({
      type: 'success',
      title: 'DPR Copied to Clipboard',
      message: 'Ready to paste into WhatsApp contractor group.',
    });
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
          <div className="eyebrow">Executive Intelligence</div>
          <h1 className="font-sans font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight mt-0.5">
            Site Reports & Daily Site Diary (DPR)
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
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
          {/* Site Diary Input Controls - Clear Frosted Glass */}
          <div className="card spot p-4 sm:p-6 space-y-4 print:hidden">
            <div className="flex items-center justify-between border-b border-cream-200/80 pb-3">
              <span className="font-sans font-bold text-base sm:text-lg text-neutral-900 flex items-center gap-2">
                <Building className="w-4 h-4 text-brand-600" />
                <span>Site Diary Parameters & Environmental Conditions</span>
              </span>
              <span className="text-2xs text-ink-muted">Updates DPR output & WhatsApp message</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              {/* Weather Condition Visual Cards */}
              <div className="space-y-2">
                <label className="eyebrow block text-3xs text-ink-muted">
                  Weather Condition & Environmental Impact
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'Sunny / Clear', label: 'Sunny / Clear', desc: 'Full Productivity', icon: Sun, iconColor: 'text-amber-500', activeBg: 'bg-amber-50/80 border-amber-300 ring-1 ring-amber-400/30' },
                    { id: 'Partly Cloudy', label: 'Partly Cloudy', desc: 'Optimal Climate', icon: CloudSun, iconColor: 'text-brand-600', activeBg: 'bg-teal-50/80 border-teal-300 ring-1 ring-teal-400/30' },
                    { id: 'Rain / Delay', label: 'Monsoon Rain', desc: 'Work Stoppage Risk', icon: CloudRain, iconColor: 'text-blue-500', activeBg: 'bg-blue-50/80 border-blue-300 ring-1 ring-blue-400/30' },
                    { id: 'High Dust / Winds', label: 'High Winds', desc: 'Crane Hold Alert', icon: Wind, iconColor: 'text-slate-600', activeBg: 'bg-slate-100/80 border-slate-300 ring-1 ring-slate-400/30' },
                  ].map((w) => {
                    const Icon = w.icon;
                    const isSelected = weatherCondition === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => setWeatherCondition(w.id as any)}
                        className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? `${w.activeBg} font-semibold text-ink shadow-xs`
                            : 'bg-white/70 border-cream-200 text-ink-muted hover:bg-white hover:text-ink'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-white shadow-xs' : 'bg-cream-100'}`}>
                          <Icon className={`w-4 h-4 ${w.iconColor}`} />
                        </div>
                        <div className="min-w-0">
                          <span className="text-xs block font-bold leading-tight truncate">{w.label}</span>
                          <span className="text-3xs text-ink-subtle block truncate">{w.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Safety & Incident Status Visual Cards */}
              <div className="space-y-2">
                <label className="eyebrow block text-3xs text-ink-muted">
                  Site Safety & Incident Status
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'Zero Incidents (Safe Day)', label: 'Zero Incidents', desc: '100% Safe Shift', icon: ShieldCheck, iconColor: 'text-emerald-600', activeBg: 'bg-emerald-50/90 border-emerald-300 ring-1 ring-emerald-400/30 text-emerald-950' },
                    { id: 'Minor First Aid', label: 'Minor First Aid', desc: 'Treated on Site', icon: AlertCircle, iconColor: 'text-amber-600', activeBg: 'bg-amber-50/90 border-amber-300 ring-1 ring-amber-400/30 text-amber-950' },
                    { id: 'Work Stoppage', label: 'Work Stoppage', desc: 'Toolbox Meeting', icon: OctagonAlert, iconColor: 'text-red-600', activeBg: 'bg-red-50/90 border-red-300 ring-1 ring-red-400/30 text-red-950' },
                  ].map((s) => {
                    const Icon = s.icon;
                    const isSelected = safetyStatus === s.id;
                    return (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setSafetyStatus(s.id as any)}
                        className={`flex flex-col justify-between p-2.5 rounded-xl border text-left transition-all ${
                          isSelected
                            ? `${s.activeBg} font-semibold shadow-xs`
                            : 'bg-white/70 border-cream-200 text-ink-muted hover:bg-white hover:text-ink'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <Icon className={`w-4 h-4 ${s.iconColor}`} />
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
                        </div>
                        <span className="text-xs font-bold leading-tight">{s.label}</span>
                        <span className="text-3xs text-ink-subtle mt-0.5">{s.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Activities Executed Today (Site Progress Diary) */}
            <div className="space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <label className="eyebrow block text-3xs text-ink-muted">
                  Activities Executed Today (Site Progress Diary)
                </label>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-3xs text-ink-muted flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-brand-600" /> Quick Add:
                  </span>
                  {[
                    '5th floor slab casting completed.',
                    'Steel column rebar tied & checked.',
                    'Received 100 bags ACC cement.',
                    'Mortar plastering 3rd floor completed.',
                    'Electrical conduit piping inspected.',
                  ].map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setWorkProgressNotes((prev) => (prev ? `${prev.trim()} ${preset}` : preset))}
                      className="text-3xs px-2 py-0.5 rounded-md bg-white border border-cream-200 hover:border-brand-500 hover:text-brand-800 text-ink-muted font-medium transition-colors"
                    >
                      +{preset.split(' ')[0]} {preset.split(' ')[1]}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={5}
                value={workProgressNotes}
                onChange={(e) => setWorkProgressNotes(e.target.value)}
                className="w-full min-h-[150px] bg-white/90 border border-cream-200/90 rounded-2xl p-4 text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 font-medium text-ink shadow-inner transition"
                placeholder="Detail today's site achievements: column casting, rebar fixing, material deliveries, inspection approvals..."
              />
              <div className="flex items-center justify-between text-3xs text-ink-muted font-mono">
                <span>Supports multi-line entries • Syncs with WhatsApp export & PDF print</span>
                <span className="tabular-nums font-semibold">{workProgressNotes.length} characters</span>
              </div>
            </div>
          </div>

          {/* Official Document Sheet - Clear Glass Layering */}
          <div className="card spot p-6 sm:p-8 space-y-6 print:border-none print:shadow-none print:p-0">
            {/* DPR Header */}
            <div className="border-b-2 border-neutral-dark pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/sbb-logo-tight.png"
                  alt="SBB Constructions"
                  className="h-11 sm:h-12 w-auto object-contain flex-shrink-0 select-none"
                />
                <div>
                  <div className="text-2xs uppercase tracking-widest text-neutral-muted font-bold">
                    SBB Constructions — Operations Platform
                  </div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-neutral-dark tracking-tight">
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
                  <span className="font-bold font-mono text-neutral-text text-sm">{formatDateIN(selectedDate)}</span>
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
                    const w = getWorker(s.workerId);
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

              {/* Mobile View: Dedicated responsive cards so no column is clipped */}
              <div className="sm:hidden space-y-2.5">
                {materials.map((m) => {
                  const receivedToday = todayReceipts
                    .filter((r) => r.materialId === m.id)
                    .reduce((sum, r) => sum + r.quantity, 0);

                  const consumedToday = todayConsumptions
                    .filter((c) => c.materialId === m.id)
                    .reduce((sum, c) => sum + c.quantity, 0);

                  const healthTone =
                    m.currentStock <= 0 ? 'alert' : m.currentStock <= m.minStockLevel ? 'attention' : 'done';
                  const healthLabel =
                    m.currentStock <= 0 ? 'Depleted' : m.currentStock <= m.minStockLevel ? 'Low Stock' : 'Healthy';

                  return (
                    <div
                      key={m.id}
                      className="p-3 bg-cream-50/80 rounded-xl border border-cream-200/90 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-xs text-ink truncate">{m.name}</span>
                        <StatusBadge tone={healthTone}>{healthLabel}</StatusBadge>
                      </div>

                      <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-cream-200/70 text-xs">
                        <div>
                          <span className="eyebrow text-3xs text-ink-muted">Received</span>
                          <span className="font-mono font-bold text-good-text block tabular-nums mt-0.5">
                            {receivedToday > 0 ? `+${receivedToday}` : '—'}
                          </span>
                        </div>
                        <div>
                          <span className="eyebrow text-3xs text-ink-muted">Consumed</span>
                          <span className="font-mono font-bold text-signal-text block tabular-nums mt-0.5">
                            {consumedToday > 0 ? `-${consumedToday}` : '—'}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="eyebrow text-3xs text-ink-muted">Balance</span>
                          <span className="font-mono font-bold text-ink block tabular-nums mt-0.5">
                            {m.currentStock}{' '}
                            <span className="text-3xs font-normal text-ink-muted">{m.uom}</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop View: Clean, non-clipping table */}
              <div className="hidden sm:block border border-cream-200/90 rounded-xl overflow-x-auto no-scrollbar text-xs">
                <table className="w-full text-left">
                  <thead className="bg-cream-50/90 text-2xs font-semibold text-ink-muted uppercase border-b border-cream-200/80">
                    <tr>
                      <th className="p-3">Material</th>
                      <th className="p-3 font-mono text-center">Received Today</th>
                      <th className="p-3 font-mono text-center">Consumed Today</th>
                      <th className="p-3 font-mono text-right">Closing Balance</th>
                      <th className="p-3">Unit</th>
                      <th className="p-3 text-center">Stock Health</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cream-100">
                    {materials.map((m) => {
                      const receivedToday = todayReceipts
                        .filter((r) => r.materialId === m.id)
                        .reduce((sum, r) => sum + r.quantity, 0);

                      const consumedToday = todayConsumptions
                        .filter((c) => c.materialId === m.id)
                        .reduce((sum, c) => sum + c.quantity, 0);

                      const healthTone =
                        m.currentStock <= 0 ? 'alert' : m.currentStock <= m.minStockLevel ? 'attention' : 'done';
                      const healthLabel =
                        m.currentStock <= 0 ? 'Depleted' : m.currentStock <= m.minStockLevel ? 'Low Stock' : 'Healthy';

                      return (
                        <tr key={m.id} className="hover:bg-cream-50/50 transition-colors">
                          <td className="p-3 font-bold text-ink">{m.name}</td>
                          <td className="p-3 font-mono tabular-nums text-center font-bold text-good-text">
                            {receivedToday > 0 ? `+${receivedToday}` : '—'}
                          </td>
                          <td className="p-3 font-mono tabular-nums text-center font-bold text-signal-text">
                            {consumedToday > 0 ? `-${consumedToday}` : '—'}
                          </td>
                          <td className="p-3 font-mono tabular-nums font-bold text-right text-ink">
                            {m.currentStock}
                          </td>
                          <td className="p-3 text-ink-muted">{m.uom}</td>
                          <td className="p-3 text-center">
                            <StatusBadge tone={healthTone}>{healthLabel}</StatusBadge>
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
              <p className="text-2xs text-neutral-muted">Shift date: {formatDateIN(selectedDate)} | Project: {currentProject?.name}</p>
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
                  const w = getWorker(s.workerId);
                  return (
                    <tr key={s.id} className="hover:bg-neutral-ground">
                      <td className="p-3 font-mono text-neutral-muted">{w?.workerCode || 'WRK'}</td>
                      <td className="p-3 font-bold text-neutral-text">{w?.fullName || 'Worker'}</td>
                      <td className="p-3">{w?.categoryName || 'General'}</td>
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
                    <td className="p-3 font-mono text-neutral-muted">{formatDateIN(l.transactionDate)}</td>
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
