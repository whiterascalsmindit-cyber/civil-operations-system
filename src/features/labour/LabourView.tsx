import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
  Banknote,
  PlayCircle,
  Plus,
  LayoutGrid,
  List,
  Phone,
  FileText,
  Printer,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { StatusPill } from '../../components/shared/StatusPill';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { Worker } from '../../types';

export const LabourView: React.FC = () => {
  const {
    workers,
    sessions,
    advances,
    selectedDate,
    currentProject,
    currentProjectId,
    checkInWorkers,
    checkOutWorkers,
    recordWorkerAdvance,
    addWorker,
    runExact84HourScenario,
  } = useOperations();

  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);
  const [checkoutTimeInput, setCheckoutTimeInput] = useState('14:00');
  const [checkinTimeInput, setCheckinTimeInput] = useState('08:00');
  const [breakMinutesInput, setBreakMinutesInput] = useState('0');

  // Modals state
  const [showAddWorkerModal, setShowAddWorkerModal] = useState(false);
  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [selectedWorkerForAdvance, setSelectedWorkerForAdvance] = useState<Worker | null>(null);
  const [advanceAmountRupees, setAdvanceAmountRupees] = useState('500');
  const [advanceReason, setAdvanceReason] = useState('Weekly food allowance (Kharcha)');
  const [showWorkerSlipModal, setShowWorkerSlipModal] = useState(false);
  const [selectedWorkerForSlip, setSelectedWorkerForSlip] = useState<Worker | null>(null);

  // New Worker Form State
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newWorkerPhone, setNewWorkerPhone] = useState('+91 ');
  const [newWorkerTrade, setNewWorkerTrade] = useState('Mason');
  const [newWorkerWageRupees, setNewWorkerWageRupees] = useState('850');
  const [newWorkerStdHours, setNewWorkerStdHours] = useState('8');

  // Categories list
  const categories = ['ALL', ...Array.from(new Set(workers.map((w) => w.categoryName)))];

  // Map worker to today's active session
  const sessionMap = new Map(sessions.map((s) => [s.workerId, s]));

  // Filtering
  const filteredWorkers = workers.filter((w) => {
    const matchesSearch =
      w.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.workerCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.phone.includes(searchQuery);
    const matchesCategory = categoryFilter === 'ALL' || w.categoryName === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Today's stats
  const totalRegistered = workers.length;
  const onSiteCount = sessions.filter((s) => s.status === 'checked_in').length;
  const checkedOutCount = sessions.filter((s) => s.status === 'checked_out').length;
  const totalHoursToday = sessions.reduce((sum, s) => sum + s.totalHours, 0);
  const totalWageLiabilityToday = sessions.reduce((sum, s) => sum + s.earnedWagePaise, 0);

  // Selection handlers
  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedWorkerIds(filteredWorkers.map((w) => w.id));
    } else {
      setSelectedWorkerIds([]);
    }
  };

  const handleToggleWorker = (workerId: string) => {
    setSelectedWorkerIds((prev) =>
      prev.includes(workerId) ? prev.filter((id) => id !== workerId) : [...prev, workerId]
    );
  };

  // Bulk Actions
  const handleMarkAllPresent = () => {
    const checkInISO = `${selectedDate}T${checkinTimeInput}:00.000Z`;
    const targetIds =
      selectedWorkerIds.length > 0 ? selectedWorkerIds : workers.map((w) => w.id);
    checkInWorkers(targetIds, checkInISO);
    setSelectedWorkerIds([]);
  };

  const handleCheckOutSelected = () => {
    if (selectedWorkerIds.length === 0) {
      alert('Please select workers to check out');
      return;
    }
    const checkOutISO = `${selectedDate}T${checkoutTimeInput}:00.000Z`;
    checkOutWorkers(
      selectedWorkerIds,
      checkOutISO,
      parseInt(breakMinutesInput) || 0
    );
    setSelectedWorkerIds([]);
  };

  // Add Worker Submit
  const handleCreateWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkerName.trim()) return;

    const code = `WRK-${(workers.length + 1).toString().padStart(3, '0')}`;
    const wagePaise = Math.round((parseFloat(newWorkerWageRupees) || 800) * 100);

    addWorker({
      assignedProjectId: currentProjectId,
      workerCode: code,
      fullName: newWorkerName.trim(),
      phone: newWorkerPhone.trim(),
      categoryId: `cat-${newWorkerTrade.toLowerCase().replace(/\s+/g, '-')}`,
      categoryName: newWorkerTrade,
      dailyWagePaise: wagePaise,
      standardHoursPerDay: parseFloat(newWorkerStdHours) || 8.0,
      overtimeMultiplier: 1.0,
      isActive: true,
      dateOfJoining: selectedDate,
    });

    setNewWorkerName('');
    setNewWorkerPhone('+91 ');
    setShowAddWorkerModal(false);
  };

  // Open Kharcha Advance Modal
  const handleOpenAdvance = (worker: Worker) => {
    setSelectedWorkerForAdvance(worker);
    setAdvanceAmountRupees('500');
    setAdvanceReason('Weekly food allowance (Kharcha)');
    setShowAdvanceModal(true);
  };

  // Save Kharcha Advance
  const handleSaveAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorkerForAdvance) return;

    const amountPaise = Math.round((parseFloat(advanceAmountRupees) || 0) * 100);
    if (amountPaise <= 0) return;

    recordWorkerAdvance({
      workerId: selectedWorkerForAdvance.id,
      projectId: currentProjectId,
      amountPaise,
      date: selectedDate,
      reason: advanceReason,
      disbursedBy: 'Site Supervisor',
    });

    setShowAdvanceModal(false);
  };

  // Open Worker Slip Modal
  const handleOpenSlip = (worker: Worker) => {
    setSelectedWorkerForSlip(worker);
    setShowWorkerSlipModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Context Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-text">
              Labour Attendance & Wages
            </h1>
            <span className="text-xs bg-neutral-sunk border border-neutral-border px-2.5 py-0.5 rounded-md font-semibold text-neutral-muted whitespace-nowrap">
              {currentProject?.code}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-muted mt-0.5">
            Event-based shift attendance, worker muster, daily overtime, and cash advances (kharcha).
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddWorkerModal(true)}
            className="px-3.5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-tile text-xs font-bold shadow-raise flex items-center gap-1.5 min-h-[44px] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Add Worker</span>
          </button>

          <button
            type="button"
            onClick={() => runExact84HourScenario(selectedDate)}
            className="px-3.5 py-2 bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200 rounded-tile text-xs font-bold shadow-rest flex items-center gap-1.5 min-h-[44px] whitespace-nowrap"
          >
            <PlayCircle className="w-4 h-4 text-blue-600" />
            <span>Run 84h Shift Test</span>
          </button>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center justify-between">
            <span>Registered Workers</span>
            <Users className="w-4 h-4 text-neutral-muted" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-neutral-text">
            {totalRegistered}
          </div>
          <div className="text-2xs text-neutral-muted mt-1">Available in active roster</div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-tone-active-text flex items-center justify-between">
            <span>Currently Working</span>
            <UserCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-blue-700">
            {onSiteCount}
          </div>
          <div className="text-2xs text-neutral-muted mt-1">Checked in, on site</div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center justify-between">
            <span>Total Labour Hours</span>
            <Clock className="w-4 h-4 text-neutral-muted" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-neutral-text">
            {totalHoursToday.toFixed(1)}{' '}
            <span className="text-xs font-semibold text-neutral-muted">hrs</span>
          </div>
          <div className="text-2xs text-neutral-muted mt-1">
            {checkedOutCount} worker(s) checked out
          </div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center justify-between">
            <span>Estimated Wage Cost</span>
            <Banknote className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-extrabold tabular-nums text-neutral-text">
            <CurrencyDisplay paise={totalWageLiabilityToday} />
          </div>
          <div className="text-2xs text-neutral-muted mt-1">Exact paise calculation</div>
        </div>
      </div>

      {/* Attendance Operational Action Bar */}
      <div className="bg-neutral-surface p-4 rounded-card border border-neutral-border shadow-rest space-y-4">
        <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
          {/* Shift Time Configuration */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-neutral-muted uppercase tracking-wider text-2xs whitespace-nowrap">
                Check-In:
              </span>
              <input
                type="time"
                value={checkinTimeInput}
                onChange={(e) => setCheckinTimeInput(e.target.value)}
                className="bg-neutral-sunk border border-neutral-border rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-neutral-muted uppercase tracking-wider text-2xs whitespace-nowrap">
                Check-Out:
              </span>
              <input
                type="time"
                value={checkoutTimeInput}
                onChange={(e) => setCheckoutTimeInput(e.target.value)}
                className="bg-neutral-sunk border border-neutral-border rounded-lg px-2.5 py-1.5 text-xs font-bold tabular-nums"
              />
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-neutral-muted uppercase tracking-wider text-2xs whitespace-nowrap">
                Break (Mins):
              </span>
              <input
                type="number"
                min="0"
                step="15"
                value={breakMinutesInput}
                onChange={(e) => setBreakMinutesInput(e.target.value)}
                className="w-16 bg-neutral-sunk border border-neutral-border rounded-lg px-2 py-1.5 text-xs font-bold tabular-nums"
              />
            </div>
          </div>

          {/* High-Visibility Big Action Buttons for Site Supervisors */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleMarkAllPresent}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-tile text-xs sm:text-sm font-bold shadow-raise flex items-center justify-center gap-2 min-h-[44px] whitespace-nowrap"
            >
              <UserCheck className="w-4 h-4 flex-shrink-0" />
              <span>
                {selectedWorkerIds.length > 0
                  ? `CHECK IN SELECTED (${selectedWorkerIds.length})`
                  : 'MARK ALL PRESENT (08:00)'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCheckOutSelected}
              disabled={selectedWorkerIds.length === 0}
              className={`px-4 py-2.5 rounded-tile text-xs sm:text-sm font-bold shadow-rest flex items-center justify-center gap-2 min-h-[44px] whitespace-nowrap ${
                selectedWorkerIds.length > 0
                  ? 'bg-neutral-dark text-white hover:bg-neutral-800'
                  : 'bg-neutral-sunk text-neutral-muted cursor-not-allowed border border-neutral-border'
              }`}
            >
              <UserX className="w-4 h-4 flex-shrink-0" />
              <span>CHECK OUT SELECTED ({selectedWorkerIds.length})</span>
            </button>
          </div>
        </div>

        {/* Search, Filter Pills & View Mode Switcher */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-neutral-border">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by worker name, ID, or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-sunk border border-neutral-border rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-neutral-text focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 justify-between sm:justify-end">
            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-pill text-xs font-semibold whitespace-nowrap transition-colors min-h-[36px] ${
                    categoryFilter === cat
                      ? 'bg-neutral-text text-white'
                      : 'bg-neutral-sunk text-neutral-muted hover:text-neutral-text'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* View Mode Switcher (Cards vs Table) */}
            <div className="flex items-center bg-neutral-sunk p-1 rounded-xl border border-neutral-border flex-shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'cards'
                    ? 'bg-white text-neutral-text shadow-rest font-bold'
                    : 'text-neutral-muted hover:text-neutral-text'
                }`}
                title="Card View (Mobile/Touch Friendly)"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-lg transition-all ${
                  viewMode === 'table'
                    ? 'bg-white text-neutral-text shadow-rest font-bold'
                    : 'text-neutral-muted hover:text-neutral-text'
                }`}
                title="Muster Table View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* View Mode 1: Touch-First Worker Cards Grid */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWorkers.map((w) => {
            const isSelected = selectedWorkerIds.includes(w.id);
            const session = sessionMap.get(w.id);

            let statusTone: 'idle' | 'active' | 'done' = 'idle';
            let statusLabel = 'OFF SITE';

            if (session) {
              if (session.status === 'checked_in') {
                statusTone = 'active';
                statusLabel = 'ON SITE';
              } else if (session.status === 'checked_out') {
                statusTone = 'done';
                statusLabel = 'CHECKED OUT';
              }
            }

            return (
              <div
                key={w.id}
                className={`p-4 rounded-card border transition-all bg-neutral-surface flex flex-col justify-between ${
                  isSelected
                    ? 'border-blue-500 shadow-raise ring-2 ring-blue-500/20'
                    : 'border-neutral-border shadow-rest hover:border-neutral-muted'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-neutral-dark text-white font-extrabold flex items-center justify-center text-sm shadow-rest flex-shrink-0">
                        {w.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-extrabold text-sm text-neutral-text">
                          {w.fullName}
                        </div>
                        <div className="flex items-center gap-1.5 text-2xs text-neutral-muted font-mono mt-0.5">
                          <span>{w.workerCode}</span>
                          <span>•</span>
                          <a
                            href={`tel:${w.phone}`}
                            className="hover:text-blue-600 flex items-center gap-1"
                          >
                            <Phone className="w-3 h-3" />
                            <span>{w.phone}</span>
                          </a>
                        </div>
                      </div>
                    </div>

                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleWorker(w.id)}
                      className="w-5 h-5 rounded text-blue-600 focus:ring-0 cursor-pointer mt-1"
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-neutral-border">
                    <span className="inline-block px-2.5 py-0.5 rounded-md bg-neutral-sunk border border-neutral-border text-2xs font-bold text-neutral-text">
                      {w.categoryName}
                    </span>
                    <StatusPill tone={statusTone} label={statusLabel} size="sm" />
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs p-2.5 bg-neutral-ground rounded-xl">
                    <div>
                      <span className="text-2xs text-neutral-muted uppercase tracking-wider block font-bold">
                        Daily Wage
                      </span>
                      <CurrencyDisplay paise={w.dailyWagePaise} size="sm" />
                      <span className="text-2xs text-neutral-muted ml-1">/ 8h</span>
                    </div>

                    <div>
                      <span className="text-2xs text-neutral-muted uppercase tracking-wider block font-bold">
                        Today's Payout
                      </span>
                      <span className="font-bold text-emerald-700">
                        <CurrencyDisplay paise={session?.earnedWagePaise || 0} size="sm" />
                      </span>
                      {session?.totalHours ? (
                        <span className="text-2xs text-neutral-muted ml-1 font-mono">
                          ({session.totalHours.toFixed(1)}h)
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons on Card */}
                <div className="mt-4 pt-3 border-t border-neutral-border flex items-center gap-2">
                  {!session || session.status === 'checked_out' ? (
                    <button
                      type="button"
                      onClick={() =>
                        checkInWorkers([w.id], `${selectedDate}T${checkinTimeInput}:00.000Z`)
                      }
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-rest min-h-[40px]"
                    >
                      Check In (08:00)
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        checkOutWorkers(
                          [w.id],
                          `${selectedDate}T${checkoutTimeInput}:00.000Z`,
                          parseInt(breakMinutesInput) || 0
                        )
                      }
                      className="flex-1 py-2 bg-neutral-dark text-white hover:bg-neutral-800 rounded-lg text-xs font-bold transition-all shadow-rest min-h-[40px]"
                    >
                      Check Out ({checkoutTimeInput})
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleOpenAdvance(w)}
                    className="px-2.5 py-2 bg-neutral-sunk hover:bg-neutral-200 text-neutral-text rounded-lg text-xs font-bold border border-neutral-border min-h-[40px]"
                    title="Give Cash Advance (Kharcha)"
                  >
                    + Kharcha
                  </button>

                  <button
                    type="button"
                    onClick={() => handleOpenSlip(w)}
                    className="p-2 text-neutral-muted hover:text-neutral-text rounded-lg hover:bg-neutral-sunk min-h-[40px] flex items-center justify-center"
                    title="View Worker Wage Slip & History"
                  >
                    <FileText className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* View Mode 2: Dense Muster Roll Table */
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-sunk border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        selectedWorkerIds.length === filteredWorkers.length &&
                        filteredWorkers.length > 0
                      }
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-0 cursor-pointer"
                    />
                  </th>
                  <th className="p-3">Worker ID & Name</th>
                  <th className="p-3">Trade / Skill</th>
                  <th className="p-3">Daily Wage Rate</th>
                  <th className="p-3">Today Status</th>
                  <th className="p-3">Shift Hours</th>
                  <th className="p-3 text-right">Earned Wage</th>
                  <th className="p-3 text-center">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {filteredWorkers.map((w) => {
                  const isSelected = selectedWorkerIds.includes(w.id);
                  const session = sessionMap.get(w.id);

                  let statusTone: 'idle' | 'active' | 'done' = 'idle';
                  let statusLabel = 'OFF SITE';

                  if (session) {
                    if (session.status === 'checked_in') {
                      statusTone = 'active';
                      statusLabel = 'WORKING ON SITE';
                    } else if (session.status === 'checked_out') {
                      statusTone = 'done';
                      statusLabel = 'CHECKED OUT';
                    }
                  }

                  return (
                    <tr
                      key={w.id}
                      className={`hover:bg-neutral-ground transition-colors ${
                        isSelected ? 'bg-blue-50/40' : ''
                      }`}
                    >
                      <td className="p-3 text-center">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleWorker(w.id)}
                          className="w-4 h-4 rounded text-blue-600 focus:ring-0 cursor-pointer"
                        />
                      </td>

                      <td className="p-3">
                        <div className="font-bold text-neutral-text text-sm">{w.fullName}</div>
                        <div className="flex items-center gap-2 text-2xs text-neutral-muted mt-0.5">
                          <span className="font-mono">{w.workerCode}</span>
                          <span>•</span>
                          <span>{w.phone}</span>
                        </div>
                      </td>

                      <td className="p-3">
                        <span className="inline-block px-2.5 py-1 rounded-md bg-neutral-sunk border border-neutral-border text-xs font-semibold text-neutral-text">
                          {w.categoryName}
                        </span>
                      </td>

                      <td className="p-3 font-mono tabular-nums">
                        <CurrencyDisplay paise={w.dailyWagePaise} />
                        <span className="text-2xs text-neutral-muted ml-1">/ 8h</span>
                      </td>

                      <td className="p-3">
                        <StatusPill tone={statusTone} label={statusLabel} size="sm" />
                        {session?.checkInTime && (
                          <div className="text-2xs text-neutral-muted font-mono mt-1">
                            In: {session.checkInTime.substring(11, 16)}
                            {session.checkOutTime && ` | Out: ${session.checkOutTime.substring(11, 16)}`}
                          </div>
                        )}
                      </td>

                      <td className="p-3 font-mono tabular-nums">
                        {session ? (
                          <div>
                            <span className="font-bold text-sm text-neutral-text">
                              {session.totalHours.toFixed(1)} hrs
                            </span>
                            {session.overtimeHours > 0 && (
                              <div className="text-2xs font-semibold text-amber-700">
                                +{session.overtimeHours.toFixed(1)}h Overtime
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-neutral-muted">—</span>
                        )}
                      </td>

                      <td className="p-3 text-right font-mono tabular-nums font-bold">
                        {session?.earnedWagePaise ? (
                          <CurrencyDisplay paise={session.earnedWagePaise} />
                        ) : (
                          <span className="text-neutral-muted">₹ 0</span>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {!session || session.status === 'checked_out' ? (
                            <button
                              type="button"
                              onClick={() =>
                                checkInWorkers([w.id], `${selectedDate}T${checkinTimeInput}:00.000Z`)
                              }
                              className="px-2.5 py-1.5 bg-neutral-surface border border-neutral-border hover:bg-neutral-sunk rounded-lg text-xs font-semibold text-neutral-text transition-colors min-h-[36px]"
                            >
                              Check In
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() =>
                                checkOutWorkers(
                                  [w.id],
                                  `${selectedDate}T${checkoutTimeInput}:00.000Z`,
                                  parseInt(breakMinutesInput) || 0
                                )
                              }
                              className="px-2.5 py-1.5 bg-neutral-dark text-white hover:bg-neutral-800 rounded-lg text-xs font-semibold transition-colors min-h-[36px]"
                            >
                              Check Out
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenAdvance(w)}
                            className="px-2 py-1 bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 rounded-lg text-2xs font-bold"
                            title="Disburse Cash Advance (Kharcha)"
                          >
                            + Kharcha
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal 1: Add New Worker */}
      {showAddWorkerModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-lift max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h3 className="font-extrabold text-base text-neutral-text">Register New Worker</h3>
              <button
                onClick={() => setShowAddWorkerModal(false)}
                className="text-neutral-muted hover:text-neutral-text"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateWorker} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Worker Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Kumar"
                  value={newWorkerName}
                  onChange={(e) => setNewWorkerName(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-bold text-sm focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Mobile Number
                </label>
                <input
                  type="text"
                  required
                  value={newWorkerPhone}
                  onChange={(e) => setNewWorkerPhone(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono text-xs focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Trade
                  </label>
                  <select
                    value={newWorkerTrade}
                    onChange={(e) => setNewWorkerTrade(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-semibold text-xs focus:outline-none"
                  >
                    <option value="Mason">Mason</option>
                    <option value="Mason Helper">Mason Helper</option>
                    <option value="Bar Bender">Bar Bender</option>
                    <option value="Shuttering Carpenter">Shuttering Carpenter</option>
                    <option value="General Labour">General Labour</option>
                    <option value="Electrician">Electrician</option>
                    <option value="Plumber">Plumber</option>
                    <option value="Machine Operator">Machine Operator</option>
                    <option value="Supervisor">Supervisor</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Daily Wage (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={newWorkerWageRupees}
                    onChange={(e) => setNewWorkerWageRupees(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Std Hours
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max="16"
                    value={newWorkerStdHours}
                    onChange={(e) => setNewWorkerStdHours(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddWorkerModal(false)}
                  className="px-4 py-2 border border-neutral-border rounded-tile font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-tile font-bold shadow-raise min-h-[44px]"
                >
                  Save Worker Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Cash Advance (Kharcha) */}
      {showAdvanceModal && selectedWorkerForAdvance && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-lift max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <div>
                <h3 className="font-extrabold text-base text-neutral-text">
                  Disburse Cash Advance (Kharcha)
                </h3>
                <p className="text-2xs text-neutral-muted">
                  For: {selectedWorkerForAdvance.fullName} ({selectedWorkerForAdvance.workerCode})
                </p>
              </div>
              <button
                onClick={() => setShowAdvanceModal(false)}
                className="text-neutral-muted hover:text-neutral-text"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveAdvance} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Quick Amount Presets
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['500', '1000', '2000'].map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAdvanceAmountRupees(amt)}
                      className={`py-2 rounded-xl border text-xs font-bold transition-all ${
                        advanceAmountRupees === amt
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-neutral-sunk border-neutral-border hover:bg-neutral-200 text-neutral-text'
                      }`}
                    >
                      ₹ {amt}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Advance Amount (₹)
                </label>
                <input
                  type="number"
                  required
                  value={advanceAmountRupees}
                  onChange={(e) => setAdvanceAmountRupees(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-base focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Purpose / Notes
                </label>
                <input
                  type="text"
                  required
                  value={advanceReason}
                  onChange={(e) => setAdvanceReason(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-medium text-xs focus:outline-none"
                />
              </div>

              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-2xs text-amber-900 font-medium">
                Note: This advance will be logged in the worker's payroll ledger and automatically settled against their weekly wage bill.
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdvanceModal(false)}
                  className="px-4 py-2 border border-neutral-border rounded-tile font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-tile font-bold shadow-raise min-h-[44px]"
                >
                  Disburse Cash Advance
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 3: Worker Pay Slip & Muster History */}
      {showWorkerSlipModal && selectedWorkerForSlip && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-lift max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <div>
                <h3 className="font-extrabold text-base text-neutral-text">
                  Worker Muster Slip & Statement
                </h3>
                <p className="text-2xs text-neutral-muted">
                  {selectedWorkerForSlip.fullName} ({selectedWorkerForSlip.workerCode})
                </p>
              </div>
              <button
                onClick={() => setShowWorkerSlipModal(false)}
                className="text-neutral-muted hover:text-neutral-text"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-neutral-sunk rounded-xl">
                <div>
                  <span className="text-2xs text-neutral-muted uppercase tracking-wider block font-bold">
                    Trade / Skill
                  </span>
                  <span className="font-bold text-neutral-text">
                    {selectedWorkerForSlip.categoryName}
                  </span>
                </div>
                <div>
                  <span className="text-2xs text-neutral-muted uppercase tracking-wider block font-bold">
                    Daily Wage Rate
                  </span>
                  <CurrencyDisplay paise={selectedWorkerForSlip.dailyWagePaise} size="sm" />
                </div>
              </div>

              {/* Today's Shift Breakdown */}
              <div className="border border-neutral-border rounded-xl p-3 space-y-2">
                <div className="font-bold text-2xs uppercase tracking-wider text-neutral-muted">
                  Today's Shift Hours ({selectedDate})
                </div>
                {sessionMap.get(selectedWorkerForSlip.id) ? (
                  <div className="space-y-1.5 font-mono">
                    <div className="flex justify-between">
                      <span className="text-neutral-muted">Check In:</span>
                      <span className="font-bold">
                        {sessionMap.get(selectedWorkerForSlip.id)?.checkInTime.substring(11, 16)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-muted">Check Out:</span>
                      <span className="font-bold">
                        {sessionMap.get(selectedWorkerForSlip.id)?.checkOutTime?.substring(11, 16) || 'Still Working'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-neutral-muted">Total Net Hours:</span>
                      <span className="font-bold text-blue-700">
                        {sessionMap.get(selectedWorkerForSlip.id)?.totalHours.toFixed(1)} hrs
                      </span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-neutral-border">
                      <span className="font-bold text-neutral-text">Today's Gross Wage:</span>
                      <span className="font-bold text-emerald-700">
                        <CurrencyDisplay paise={sessionMap.get(selectedWorkerForSlip.id)?.earnedWagePaise || 0} />
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-neutral-muted text-2xs py-2">
                    No attendance recorded yet today.
                  </div>
                )}
              </div>

              {/* Advances History for Worker */}
              <div className="border border-neutral-border rounded-xl p-3 space-y-2">
                <div className="font-bold text-2xs uppercase tracking-wider text-neutral-muted">
                  Advances Drawn (Kharcha)
                </div>
                {advances.filter((a) => a.workerId === selectedWorkerForSlip.id).length === 0 ? (
                  <div className="text-neutral-muted text-2xs">No active advances drawn.</div>
                ) : (
                  <div className="space-y-1">
                    {advances
                      .filter((a) => a.workerId === selectedWorkerForSlip.id)
                      .map((adv) => (
                        <div key={adv.id} className="flex justify-between font-mono text-2xs">
                          <span>{adv.date}: {adv.reason}</span>
                          <span className="font-bold text-amber-800">
                            <CurrencyDisplay paise={adv.amountPaise} size="sm" />
                          </span>
                        </div>
                      ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-neutral-dark text-white rounded-tile font-bold flex items-center gap-1.5 shadow-rest min-h-[44px]"
                >
                  <Printer className="w-4 h-4" />
                  <span>Print Slip</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
