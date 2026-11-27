import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Search,
  Banknote,
  PlayCircle,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { StatusPill } from '../../components/shared/StatusPill';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';

export const LabourView: React.FC = () => {
  const {
    workers,
    sessions,
    selectedDate,
    currentProject,
    checkInWorkers,
    checkOutWorkers,
    runExact84HourScenario,
  } = useOperations();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);
  const [checkoutTimeInput, setCheckoutTimeInput] = useState('14:00');
  const [checkinTimeInput, setCheckinTimeInput] = useState('08:00');
  const [breakMinutesInput, setBreakMinutesInput] = useState('0');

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
            Event-based shift attendance, overtime calculation, and wage ledger for Indian construction sites.
          </p>
        </div>

        {/* Verification Button for 84-Hour Scenario */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => runExact84HourScenario(selectedDate)}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-tile text-xs font-bold shadow-raise flex items-center gap-2 min-h-[44px] whitespace-nowrap"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Run 84-Hour Shift Test</span>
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
                Check-In Time:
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
                Check-Out Time:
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

        {/* Search & Category Filter Pills */}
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
        </div>
      </div>

      {/* Workers Roster & Attendance Table */}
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
              {filteredWorkers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-neutral-muted">
                    No workers found matching your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredWorkers.map((w) => {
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
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
