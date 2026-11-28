import React, { useState } from 'react';
import {
  Users,
  UserCheck,
  UserX,
  Clock,
  Plus,
  LayoutGrid,
  List,
  Phone,
  FileText,
  Printer,
  Pencil,
  UserMinus,
  RotateCw,
  AlertCircle,
  ShieldAlert,
  CheckCircle2,
  Edit3,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { StatusPill } from '../../components/shared/StatusPill';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { SearchInput } from '../../components/ui/SearchInput';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { ConfirmationModal } from '../../components/ui/ConfirmationModal';
import { EmptyState } from '../../components/shared/EmptyState';
import { formatDateIN } from '../../lib/dateFormat';
import { Worker, AttendanceSession } from '../../types';
import { StatCard } from '../../components/ui/StatCard';
import { WorkerTimeModal } from '../../components/shared/WorkerTimeModal';

const TRADE_THEMES: Record<string, { bg: string; activeBg: string }> = {
  'Mason': {
    bg: 'bg-amber-100/90 text-amber-950 border-amber-300',
    activeBg: 'bg-amber-800 text-white border-amber-900 shadow-sm',
  },
  'Bar Bender': {
    bg: 'bg-indigo-100/90 text-indigo-950 border-indigo-300',
    activeBg: 'bg-indigo-800 text-white border-indigo-900 shadow-sm',
  },
  'Shuttering Carpenter': {
    bg: 'bg-orange-100/90 text-orange-950 border-orange-300',
    activeBg: 'bg-orange-800 text-white border-orange-900 shadow-sm',
  },
  'Carpenter': {
    bg: 'bg-orange-100/90 text-orange-950 border-orange-300',
    activeBg: 'bg-orange-800 text-white border-orange-900 shadow-sm',
  },
  'Electrician': {
    bg: 'bg-yellow-100/90 text-yellow-950 border-yellow-300',
    activeBg: 'bg-yellow-700 text-white border-yellow-800 shadow-sm',
  },
  'Plumber': {
    bg: 'bg-cyan-100/90 text-cyan-950 border-cyan-300',
    activeBg: 'bg-cyan-800 text-white border-cyan-900 shadow-sm',
  },
  'Painter': {
    bg: 'bg-purple-100/90 text-purple-950 border-purple-300',
    activeBg: 'bg-purple-800 text-white border-purple-900 shadow-sm',
  },
  'Helper': {
    bg: 'bg-teal-100/90 text-teal-950 border-teal-300',
    activeBg: 'bg-teal-800 text-white border-teal-900 shadow-sm',
  },
  'General Labour': {
    bg: 'bg-emerald-100/90 text-emerald-950 border-emerald-300',
    activeBg: 'bg-emerald-800 text-white border-emerald-900 shadow-sm',
  },
};

const getTradeTheme = (trade: string) => {
  for (const [key, value] of Object.entries(TRADE_THEMES)) {
    if (trade.toLowerCase().includes(key.toLowerCase())) return value;
  }
  return {
    bg: 'bg-cream-100 text-ink border-cream-200',
    activeBg: 'bg-ink text-white border-ink shadow-sm',
  };
};

export const LabourView: React.FC = () => {
  const {
    workers,
    allProjectWorkers,
    sessions,
    advances,
    selectedDate,
    currentProjectId,
    checkInWorkers,
    checkOutWorkers,
    recordWorkerAdvance,
    addWorker,
    updateWorker,
    deactivateWorker,
    reactivateWorker,
    correctAttendanceSession,
    addToast,
  } = useOperations();

  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [rosterTab, setRosterTab] = useState<'active' | 'inactive' | 'all'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [selectedWorkerIds, setSelectedWorkerIds] = useState<string[]>([]);
  const [checkoutTimeInput, setCheckoutTimeInput] = useState('14:00');
  const [checkinTimeInput, setCheckinTimeInput] = useState('08:00');
  const [breakMinutesInput, setBreakMinutesInput] = useState('0');

  // Deactivation confirmation modal state
  const [deactivateModalWorker, setDeactivateModalWorker] = useState<Worker | null>(null);
  const [deactivationReason, setDeactivationReason] = useState('Left site / seasonal turnover');

  // Attendance correction modal state
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [sessionToCorrect, setSessionToCorrect] = useState<AttendanceSession | null>(null);
  const [workerToCorrect, setWorkerToCorrect] = useState<Worker | null>(null);
  const [correctCheckInTime, setCorrectCheckInTime] = useState('08:00');
  const [correctCheckOutTime, setCorrectCheckOutTime] = useState('17:00');
  const [correctBreakMinutes, setCorrectBreakMinutes] = useState('0');
  const [correctionReasonText, setCorrectionReasonText] = useState('');

  // Modals state
  const [showAddWorkerModal, setShowAddWorkerModal] = useState(false);
  const [addWorkerError, setAddWorkerError] = useState<string | null>(null);
  const [showEditWorkerModal, setShowEditWorkerModal] = useState(false);
  const [selectedWorkerForEdit, setSelectedWorkerForEdit] = useState<Worker | null>(null);
  const [editWorkerName, setEditWorkerName] = useState('');
  const [editWorkerPhone, setEditWorkerPhone] = useState('');
  const [editWorkerTrade, setEditWorkerTrade] = useState('Mason');
  const [editWorkerWageRupees, setEditWorkerWageRupees] = useState('850');
  const [editWorkerStdHours, setEditWorkerStdHours] = useState('8');

  const [showAdvanceModal, setShowAdvanceModal] = useState(false);
  const [selectedWorkerForAdvance, setSelectedWorkerForAdvance] = useState<Worker | null>(null);
  const [advanceAmountRupees, setAdvanceAmountRupees] = useState('500');
  const [advanceReason, setAdvanceReason] = useState('Weekly food allowance / living advance');
  const [showWorkerSlipModal, setShowWorkerSlipModal] = useState(false);
  const [selectedWorkerForSlip, setSelectedWorkerForSlip] = useState<Worker | null>(null);

  // New Worker Form State
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newWorkerPhone, setNewWorkerPhone] = useState('+91 ');
  const [newWorkerTrade, setNewWorkerTrade] = useState('Mason');
  const [newWorkerWageRupees, setNewWorkerWageRupees] = useState('850');
  const [newWorkerStdHours, setNewWorkerStdHours] = useState('8');

  // Pool according to roster tab
  const rosterPool =
    rosterTab === 'active'
      ? workers
      : rosterTab === 'inactive'
      ? allProjectWorkers.filter((w) => !w.isActive)
      : allProjectWorkers;

  // Categories list based on all project workers
  const categories = ['ALL', ...Array.from(new Set(allProjectWorkers.map((w) => w.categoryName)))];

  // Map worker to today's active session
  const sessionMap = new Map(sessions.map((s) => [s.workerId, s]));

  // Filtering
  const filteredWorkers = rosterPool.filter((w) => {
    const matchesSearch =
      w.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.workerCode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      w.phone.includes(searchQuery);
    const matchesCategory = categoryFilter === 'ALL' || w.categoryName === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  // Headcounts
  const totalActiveRegistered = workers.length;
  const totalInactiveCount = allProjectWorkers.filter((w) => !w.isActive).length;
  const onSiteCount = sessions.filter((s) => s.status === 'checked_in').length;
  const checkedOutCount = sessions.filter((s) => s.status === 'checked_out').length;
  const totalHoursToday = sessions.reduce((sum, s) => sum + s.totalHours, 0);
  const totalWageLiabilityToday = sessions.reduce((sum, s) => sum + s.earnedWagePaise, 0);

  // Individual Worker Attendance Time Modal State (Kokonut UI Wheel Picker)
  const [timeModalWorker, setTimeModalWorker] = useState<Worker | null>(null);
  const [timeModalMode, setTimeModalMode] = useState<'check_in' | 'check_out'>('check_in');
  const [timeModalSession, setTimeModalSession] = useState<AttendanceSession | null>(null);

  const handleOpenTimeModal = (worker: Worker, mode: 'check_in' | 'check_out', session?: AttendanceSession | null) => {
    setTimeModalWorker(worker);
    setTimeModalMode(mode);
    setTimeModalSession(session || null);
  };

  const handleConfirmModalCheckIn = (workerId: string, timeISO: string) => {
    checkInWorkers([workerId], timeISO, 'Site Supervisor');
    addToast({
      type: 'success',
      title: 'Individual Check-In Confirmed',
      message: 'Worker attendance registered with custom arrival time.',
    });
  };

  const handleConfirmModalCheckOut = (workerId: string, timeISO: string, breakMins: number) => {
    checkOutWorkers([workerId], timeISO, breakMins);
    addToast({
      type: 'success',
      title: 'Individual Check-Out Confirmed',
      message: 'Worker departure recorded and wage calculated.',
    });
  };

  // Selected Workers Evaluation
  const selectedWorkers = filteredWorkers.filter((w) => selectedWorkerIds.includes(w.id));
  const canCheckInSelected = selectedWorkers.filter((w) => w.isActive && !sessionMap.has(w.id));
  const canCheckOutSelected = selectedWorkers.filter(
    (w) => sessionMap.get(w.id)?.status === 'checked_in'
  );
  const canCheckInCount = canCheckInSelected.length;
  const canCheckOutCount = canCheckOutSelected.length;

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

  // Check-In
  const handlePerformCheckIn = (targetWorkerIds: string[]) => {
    if (targetWorkerIds.length === 0) return;
    const checkInISO = `${selectedDate}T${checkinTimeInput}:00.000Z`;
    checkInWorkers(targetWorkerIds, checkInISO, 'Site Supervisor');
    setSelectedWorkerIds([]);
    addToast({
      type: 'success',
      title: 'Check-In Confirmed',
      message: `Successfully checked in ${targetWorkerIds.length} worker(s).`,
    });
  };

  // Bulk Check-In
  const handleMarkAllPresent = () => {
    const eligibleIds =
      selectedWorkerIds.length > 0
        ? canCheckInSelected.map((w) => w.id)
        : workers.filter((w) => !sessionMap.has(w.id)).map((w) => w.id);

    if (eligibleIds.length === 0) {
      addToast({
        type: 'info',
        title: 'No Workers to Check In',
        message: 'All selected workers are already checked in or have finished their shifts today.',
      });
      return;
    }
    handlePerformCheckIn(eligibleIds);
  };

  // Bulk Check-Out
  const handleCheckOutSelected = () => {
    if (canCheckOutCount === 0) {
      addToast({
        type: 'warning',
        title: 'Cannot Check Out',
        message: 'None of the selected workers are currently on site (checked in).',
      });
      return;
    }
    const checkOutISO = `${selectedDate}T${checkoutTimeInput}:00.000Z`;
    checkOutWorkers(
      canCheckOutSelected.map((w) => w.id),
      checkOutISO,
      parseInt(breakMinutesInput) || 0
    );
    setSelectedWorkerIds([]);
  };

  // Shift Correction
  const handleOpenCorrection = (session: AttendanceSession, worker: Worker) => {
    setSessionToCorrect(session);
    setWorkerToCorrect(worker);
    const inDate = new Date(session.checkInTime);
    const inHours = inDate.getUTCHours().toString().padStart(2, '0');
    const inMins = inDate.getUTCMinutes().toString().padStart(2, '0');
    setCorrectCheckInTime(`${inHours}:${inMins}`);

    if (session.checkOutTime) {
      const outDate = new Date(session.checkOutTime);
      const outHours = outDate.getUTCHours().toString().padStart(2, '0');
      const outMins = outDate.getUTCMinutes().toString().padStart(2, '0');
      setCorrectCheckOutTime(`${outHours}:${outMins}`);
    } else {
      setCorrectCheckOutTime(checkoutTimeInput);
    }
    setCorrectBreakMinutes(session.breakMinutes?.toString() || '0');
    setCorrectionReasonText(session.correctionReason || '');
    setShowCorrectionModal(true);
  };

  const handleSaveCorrection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionToCorrect) return;
    if (!correctionReasonText.trim()) {
      addToast({
        type: 'error',
        title: 'Correction Reason Required',
        message: 'Audit regulations require an operational explanation for correcting shift attendance.',
      });
      return;
    }

    const checkInISO = `${selectedDate}T${correctCheckInTime}:00.000Z`;
    const checkOutISO = correctCheckOutTime
      ? `${selectedDate}T${correctCheckOutTime}:00.000Z`
      : undefined;

    correctAttendanceSession(sessionToCorrect.id, {
      checkInTime: checkInISO,
      checkOutTime: checkOutISO,
      breakMinutes: parseInt(correctBreakMinutes) || 0,
      reason: correctionReasonText.trim(),
      supervisorName: 'Site Supervisor',
    });

    setShowCorrectionModal(false);
    setSessionToCorrect(null);
    setWorkerToCorrect(null);
  };

  // Add Worker Submit
  const handleCreateWorker = (e: React.FormEvent) => {
    e.preventDefault();
    setAddWorkerError(null);
    if (!newWorkerName.trim()) return;

    const code = `WRK-${(allProjectWorkers.length + 1).toString().padStart(3, '0')}`;
    const wagePaise = Math.round((parseFloat(newWorkerWageRupees) || 800) * 100);

    try {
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
    } catch (err: any) {
      setAddWorkerError(err.message || 'Worker with this phone already exists');
    }
  };

  // Edit Worker Handlers
  const handleOpenEditWorker = (worker: Worker) => {
    setSelectedWorkerForEdit(worker);
    setEditWorkerName(worker.fullName);
    setEditWorkerPhone(worker.phone);
    setEditWorkerTrade(worker.categoryName);
    setEditWorkerWageRupees((worker.dailyWagePaise / 100).toString());
    setEditWorkerStdHours(worker.standardHoursPerDay.toString());
    setShowEditWorkerModal(true);
  };

  const handleSaveEditWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorkerForEdit || !editWorkerName.trim()) return;

    updateWorker(selectedWorkerForEdit.id, {
      fullName: editWorkerName.trim(),
      phone: editWorkerPhone.trim(),
      categoryName: editWorkerTrade,
      categoryId: `cat-${editWorkerTrade.toLowerCase().replace(/\s+/g, '-')}`,
      dailyWagePaise: Math.round((parseFloat(editWorkerWageRupees) || 800) * 100),
      standardHoursPerDay: parseFloat(editWorkerStdHours) || 8.0,
    });

    setShowEditWorkerModal(false);
  };

  // Deactivate Worker Confirmed
  const handleConfirmDeactivate = () => {
    if (!deactivateModalWorker) return;
    deactivateWorker(deactivateModalWorker.id, deactivationReason);
    setDeactivateModalWorker(null);
    setShowEditWorkerModal(false);
  };

  // Reactivate Worker
  const handleReactivateWorker = (workerId: string) => {
    reactivateWorker(workerId);
  };

  // Open Advance Modal
  const handleOpenAdvance = (worker: Worker) => {
    setSelectedWorkerForAdvance(worker);
    setAdvanceAmountRupees('500');
    setAdvanceReason('Weekly food allowance / living advance');
    setShowAdvanceModal(true);
  };

  // Save Advance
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

  // Open Slip Modal
  const handleOpenSlip = (worker: Worker) => {
    setSelectedWorkerForSlip(worker);
    setShowWorkerSlipModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Title & Top Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="eyebrow">Workforce Management</div>
          <h1 className="font-serif text-2xl sm:text-3xl text-ink tracking-tight mt-0.5">
            Worker Attendance & Shifts
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            Mark morning check-ins, track site hours, and manage daily wages.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setAddWorkerError(null);
              setShowAddWorkerModal(true);
            }}
            className="btn-primary min-h-[40px] flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Worker</span>
          </button>
        </div>
      </div>

      {/* KPI Cards using illuminated StatCards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="ROSTER HEADCOUNT"
          value={totalActiveRegistered}
          note={`Active workers (${totalInactiveCount} archived)`}
          tone="idle"
        />
        <StatCard
          label="CURRENTLY ON SITE"
          value={onSiteCount}
          note="Checked in, actively working"
          tone={onSiteCount > 0 ? 'active' : 'idle'}
        />
        <StatCard
          label="TOTAL SHIFT HOURS"
          value={`${totalHoursToday.toFixed(1)} hrs`}
          note={`${checkedOutCount} worker(s) completed shift`}
          tone="idle"
        />
        <StatCard
          label="ESTIMATED WAGE COST"
          value={<CurrencyDisplay paise={totalWageLiabilityToday} compact />}
          note="Exact paise calculation"
          tone="done"
        />
      </div>

      {/* Enterprise Operational Action Bar */}
      <div className="card spot p-4 sm:p-5 space-y-4">
        {/* Row 1: Spacious Shift Parameters & Balanced Operations Strip */}
        <div className="space-y-3">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white/70 backdrop-blur-md p-3 sm:p-4 rounded-2xl border border-cream-200/90 shadow-xs">
            {/* Check-In and Check-Out Time Inputs */}
            <div className="grid grid-cols-2 gap-3 sm:flex sm:items-center sm:gap-4">
              <div className="flex items-center gap-2.5 bg-cream-50/90 px-3 py-2 rounded-xl border border-cream-200/80 flex-1 sm:flex-none">
                <Clock className="w-4 h-4 text-brand-600 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="eyebrow block text-3xs text-ink-muted">Check-In</span>
                  <input
                    type="time"
                    value={checkinTimeInput}
                    onChange={(e) => setCheckinTimeInput(e.target.value)}
                    className="bg-transparent text-xs sm:text-sm font-bold text-ink tabular-nums focus:outline-none w-full"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5 bg-cream-50/90 px-3 py-2 rounded-xl border border-cream-200/80 flex-1 sm:flex-none">
                <Clock className="w-4 h-4 text-ink-muted flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <span className="eyebrow block text-3xs text-ink-muted">Check-Out</span>
                  <input
                    type="time"
                    value={checkoutTimeInput}
                    onChange={(e) => setCheckoutTimeInput(e.target.value)}
                    className="bg-transparent text-xs sm:text-sm font-bold text-ink tabular-nums focus:outline-none w-full"
                  />
                </div>
              </div>
            </div>

            {/* Break Duration Segmented Options */}
            <div className="flex items-center justify-between sm:justify-start gap-2.5 pt-2 sm:pt-0 border-t sm:border-t-0 border-cream-200/60">
              <span className="eyebrow text-3xs text-ink-muted whitespace-nowrap">Break:</span>
              <div className="flex items-center gap-1 bg-cream-100/90 p-1 rounded-xl border border-cream-200/80">
                {[
                  { label: '0m', val: '0' },
                  { label: '30m', val: '30' },
                  { label: '1h', val: '60' },
                  { label: '1.5h', val: '90' },
                ].map((item) => (
                  <button
                    key={item.val}
                    type="button"
                    onClick={() => setBreakMinutesInput(item.val)}
                    className={`px-2.5 py-1 rounded-lg text-2xs font-bold transition-all min-h-[30px] ${
                      breakMinutesInput === item.val
                        ? 'bg-white text-ink shadow-xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Primary Operations: Full Width Paired Buttons */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleMarkAllPresent}
              disabled={selectedWorkerIds.length > 0 && canCheckInCount === 0}
              className={`px-4 py-2.5 sm:py-3 rounded-btn text-xs sm:text-sm font-bold shadow-raise flex items-center justify-center gap-2 min-h-[44px] transition duration-150 active:scale-98 ${
                selectedWorkerIds.length > 0 && canCheckInCount === 0
                  ? 'bg-cream-100 text-ink-subtle border border-cream-200 cursor-not-allowed'
                  : 'bg-good hover:opacity-95 text-white'
              }`}
            >
              <UserCheck className="w-4 h-4 flex-shrink-0" />
              <span>
                {selectedWorkerIds.length > 0
                  ? canCheckInCount > 0
                    ? `Check In (${canCheckInCount})`
                    : 'Checked In'
                  : 'Mark All Present (08:00)'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleCheckOutSelected}
              disabled={canCheckOutCount === 0}
              className={`px-4 py-2.5 sm:py-3 rounded-btn text-xs sm:text-sm font-bold shadow-xs flex items-center justify-center gap-2 min-h-[44px] transition duration-150 active:scale-98 ${
                canCheckOutCount > 0
                  ? 'bg-ink hover:opacity-90 text-white'
                  : 'bg-cream-100 text-ink-subtle cursor-not-allowed border border-cream-200'
              }`}
            >
              <UserX className="w-4 h-4 flex-shrink-0" />
              <span>
                {canCheckOutCount > 0
                  ? `Check Out (${canCheckOutCount})`
                  : 'Check Out Shift'}
              </span>
            </button>
          </div>
        </div>

        {/* Row 2: Colorful Roster Status Tabs, Search & Trade Category Filter Pills */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-3 border-t border-cream-200/80">
          {/* Roster Filter Tabs with Semantic Color Coding */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-cream-50/90 border border-cream-200/80 flex-shrink-0">
            <button
              type="button"
              onClick={() => {
                setRosterTab('active');
                setSelectedWorkerIds([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-2xs font-bold transition-all min-h-[32px] ${
                rosterTab === 'active'
                  ? 'bg-good text-white shadow-xs'
                  : 'text-emerald-800 hover:bg-emerald-50'
              }`}
            >
              Active ({totalActiveRegistered})
            </button>
            <button
              type="button"
              onClick={() => {
                setRosterTab('inactive');
                setSelectedWorkerIds([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-2xs font-bold transition-all min-h-[32px] ${
                rosterTab === 'inactive'
                  ? 'bg-slate-700 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Archived ({totalInactiveCount})
            </button>
            <button
              type="button"
              onClick={() => {
                setRosterTab('all');
                setSelectedWorkerIds([]);
              }}
              className={`px-3 py-1.5 rounded-lg text-2xs font-bold transition-all min-h-[32px] ${
                rosterTab === 'all'
                  ? 'bg-ink text-white shadow-xs'
                  : 'text-ink-muted hover:bg-cream-100'
              }`}
            >
              All ({allProjectWorkers.length})
            </button>
          </div>

          <div className="flex-1 max-w-sm">
            <SearchInput
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search by worker name, code, or phone..."
              size="sm"
            />
          </div>

          <div className="flex items-center gap-2 justify-between md:justify-end overflow-x-auto no-scrollbar pb-1 md:pb-0">
            {/* Category Filter Pills with Semantic Trade Color Coding & Invisible Scrollbar */}
            <div className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5 min-w-0">
              {categories.map((cat) => {
                const isSelected = categoryFilter === cat;
                const theme = getTradeTheme(cat);

                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-2xs font-bold whitespace-nowrap transition-all border min-h-[32px] ${
                      isSelected
                        ? theme.activeBg
                        : `${theme.bg} hover:opacity-90`
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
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
                title="Card View"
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
      {filteredWorkers.length === 0 ? (
        <div className="bg-neutral-surface rounded-2xl border border-neutral-border p-8 shadow-rest">
          <EmptyState
            icon={Users}
            title={
              rosterTab === 'inactive'
                ? 'No archived workers'
                : 'No workers found'
            }
            description={
              rosterTab === 'inactive'
                ? 'There are currently no deactivated or archived workers for this project site.'
                : 'No workers match the current search query or trade filter.'
            }
            actionLabel={rosterTab === 'inactive' ? undefined : 'Register Worker'}
            onAction={
              rosterTab === 'inactive'
                ? undefined
                : () => {
                    setAddWorkerError(null);
                    setShowAddWorkerModal(true);
                  }
            }
          />
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWorkers.map((w) => {
            const isSelected = selectedWorkerIds.includes(w.id);
            const session = sessionMap.get(w.id);

            let statusTone: 'idle' | 'active' | 'done' | 'attention' = 'idle';
            let statusLabel = 'OFF SITE';

            if (!w.isActive) {
              statusTone = 'attention';
              statusLabel = 'ARCHIVED';
            } else if (session) {
              if (session.status === 'checked_in') {
                statusTone = 'active';
                statusLabel = 'ON SITE';
              } else if (session.status === 'checked_out') {
                statusTone = 'done';
                statusLabel = 'COMPLETED';
              }
            }

            return (
              <div
                key={w.id}
                className={`card spot p-4 flex flex-col justify-between transition duration-150 ${
                  !w.isActive
                    ? 'opacity-80 bg-cream-50/60 border-cream-200'
                    : isSelected
                    ? 'border-brand-500 shadow-lift ring-2 ring-brand-500/20'
                    : 'hover:-translate-y-0.5 hover:shadow-raise'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-10 h-10 rounded-full text-white font-extrabold flex items-center justify-center text-sm shadow-xs flex-shrink-0 ${
                          !w.isActive ? 'bg-ink/40' : 'bg-ink'
                        }`}
                      >
                        {w.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="font-extrabold text-sm text-ink flex items-center gap-1.5">
                          <span>{w.fullName}</span>
                          {!w.isActive && (
                            <span className="px-1.5 py-0.2 rounded text-3xs font-bold uppercase bg-amber-100 text-amber-800">
                              Inactive
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-1.5 text-2xs text-ink-muted font-mono mt-0.5">
                          <span>{w.workerCode}</span>
                          <span>•</span>
                          <a
                            href={`tel:${w.phone}`}
                            className="hover:text-brand-700 flex items-center gap-1"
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
                      className="w-5 h-5 rounded text-brand-600 focus:ring-0 cursor-pointer mt-1"
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 pt-2 border-t border-cream-200/80">
                    <span className={`inline-block px-2.5 py-0.5 rounded-lg text-2xs font-bold border ${getTradeTheme(w.categoryName).bg}`}>
                      {w.categoryName}
                    </span>
                    <StatusPill tone={statusTone} label={statusLabel} size="sm" />
                  </div>

                  {/* Wage & Hours Breakdown */}
                  <div className="mt-3 grid grid-cols-2 gap-2 text-xs p-2.5 bg-neutral-ground rounded-xl">
                    <div>
                      <span className="text-2xs text-neutral-muted uppercase tracking-wider block font-bold">
                        Daily Wage Rate
                      </span>
                      <CurrencyDisplay paise={w.dailyWagePaise} size="sm" />
                      <span className="text-2xs text-neutral-muted ml-1">/ 8h</span>
                    </div>

                    <div>
                      <span className="text-2xs text-neutral-muted uppercase tracking-wider block font-bold">
                        Today's Earned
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

                  {session?.isCorrected && (
                    <div className="mt-2 text-3xs text-amber-800 bg-amber-50 px-2 py-1 rounded border border-amber-200 flex items-center gap-1">
                      <ShieldAlert className="w-3 h-3 flex-shrink-0 text-amber-600" />
                      <span className="truncate">Shift adjusted by supervisor</span>
                    </div>
                  )}
                </div>

                {/* Direct Action Buttons on Card - Ergonomic Two-Row Layout */}
                <div className="mt-4 pt-3 border-t border-neutral-border flex flex-col gap-2">
                  {/* Row 1: Primary Shift Action */}
                  <div className="flex items-center gap-1.5 w-full">
                    {!w.isActive ? (
                      <button
                        type="button"
                        onClick={() => handleReactivateWorker(w.id)}
                        className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-all shadow-rest min-h-[40px] flex items-center justify-center gap-1.5"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>Reactivate</span>
                      </button>
                    ) : !session ? (
                      <div className="flex-1 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handlePerformCheckIn([w.id])}
                          className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-rest min-h-[40px] flex items-center justify-center gap-1.5"
                        >
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Check In ({checkinTimeInput})</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenTimeModal(w, 'check_in')}
                          className="px-2.5 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold border border-emerald-300 min-h-[40px] flex items-center justify-center gap-1 shadow-xs transition-colors whitespace-nowrap"
                          title="Late Check-In / Custom Time Picker"
                        >
                          <Clock className="w-3.5 h-3.5 text-emerald-700" />
                          <span className="text-3xs font-extrabold">Late</span>
                        </button>
                      </div>
                    ) : session.status === 'checked_in' ? (
                      <div className="flex-1 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const checkOutISO = `${selectedDate}T${checkoutTimeInput}:00.000Z`;
                            checkOutWorkers([w.id], checkOutISO, parseInt(breakMinutesInput) || 0);
                          }}
                          className="flex-1 py-2 px-2.5 bg-neutral-dark text-white hover:bg-neutral-800 rounded-lg text-xs font-bold transition-all shadow-rest min-h-[40px] flex items-center justify-center gap-1.5 whitespace-nowrap"
                        >
                          <UserX className="w-3.5 h-3.5 flex-shrink-0" />
                          <span>Check Out</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenTimeModal(w, 'check_out', session)}
                          className="p-2 text-ink hover:bg-cream-100 rounded-lg min-h-[40px] flex items-center justify-center border border-cream-200 shadow-xs transition-colors"
                          title="Pick Custom Checkout Time / Early Out / Overtime"
                        >
                          <Clock className="w-4 h-4 text-ink-muted" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenCorrection(session, w)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg min-h-[40px] flex items-center justify-center border border-blue-200 flex-shrink-0"
                          title="Audit & Correct Shift"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1 flex items-center gap-1.5">
                        <div className="flex-1 py-2 px-2.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold flex items-center justify-center gap-1 min-h-[40px]">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span className="truncate">Shift Done ({session.totalHours.toFixed(1)}h)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleOpenCorrection(session, w)}
                          className="px-2.5 py-2 text-blue-600 hover:bg-blue-50 rounded-lg text-xs font-bold border border-blue-200 min-h-[40px] flex items-center gap-1 flex-shrink-0"
                          title="Audit & Correct Completed Shift"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Correct</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Row 2: Secondary Worker Actions (Advance, Edit, Wage Slip) */}
                  <div className="grid grid-cols-3 gap-1.5 w-full">
                    {w.isActive ? (
                      <button
                        type="button"
                        onClick={() => handleOpenAdvance(w)}
                        className="py-1.5 px-2 bg-neutral-sunk hover:bg-neutral-200 text-neutral-text rounded-lg text-2xs font-bold border border-neutral-border min-h-[34px] flex items-center justify-center gap-1 transition-colors"
                        title="Issue Cash Advance"
                      >
                        <span className="text-amber-700 font-extrabold">+</span>
                        <span>Advance</span>
                      </button>
                    ) : (
                      <div />
                    )}

                    <button
                      type="button"
                      onClick={() => handleOpenEditWorker(w)}
                      className="py-1.5 px-2 text-neutral-muted hover:text-neutral-text rounded-lg hover:bg-neutral-sunk min-h-[34px] flex items-center justify-center gap-1 border border-neutral-border text-2xs font-semibold transition-colors"
                      title="Edit Worker Profile"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleOpenSlip(w)}
                      className="py-1.5 px-2 text-neutral-muted hover:text-neutral-text rounded-lg hover:bg-neutral-sunk min-h-[34px] flex items-center justify-center gap-1 border border-neutral-border text-2xs font-semibold transition-colors"
                      title="View Worker Wage Slip & History"
                    >
                      <FileText className="w-3 h-3" />
                      <span>Slip</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* View Mode 2: Dense Muster Roll Table */
        <div className="bg-neutral-surface rounded-2xl border border-neutral-border shadow-rest overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-sunk border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                  <th className="p-3 w-10 text-center">
                    <input
                      type="checkbox"
                      checked={
                        filteredWorkers.length > 0 &&
                        selectedWorkerIds.length === filteredWorkers.length
                      }
                      onChange={handleSelectAll}
                      className="w-4 h-4 rounded text-blue-600 focus:ring-0 cursor-pointer"
                    />
                  </th>
                  <th className="p-3">Worker ID</th>
                  <th className="p-3">Worker Name</th>
                  <th className="p-3">Trade</th>
                  <th className="p-3 font-mono">Daily Rate</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 font-mono text-center">Hours Worked</th>
                  <th className="p-3 font-mono text-right">Earned Wage</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {filteredWorkers.map((w) => {
                  const isSelected = selectedWorkerIds.includes(w.id);
                  const session = sessionMap.get(w.id);

                  let statusTone: 'idle' | 'active' | 'done' | 'attention' = 'idle';
                  let statusLabel = 'OFF SITE';

                  if (!w.isActive) {
                    statusTone = 'attention';
                    statusLabel = 'ARCHIVED';
                  } else if (session) {
                    if (session.status === 'checked_in') {
                      statusTone = 'active';
                      statusLabel = 'ON SITE';
                    } else if (session.status === 'checked_out') {
                      statusTone = 'done';
                      statusLabel = 'COMPLETED';
                    }
                  }

                  return (
                    <tr
                      key={w.id}
                      className={`hover:bg-neutral-ground transition-colors ${
                        !w.isActive ? 'opacity-70 bg-neutral-ground/40' : isSelected ? 'bg-blue-50/40' : ''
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
                      <td className="p-3 font-mono text-neutral-muted text-2xs">{w.workerCode}</td>
                      <td className="p-3 font-bold text-neutral-text">
                        <div className="flex items-center gap-1.5">
                          <span>{w.fullName}</span>
                          {!w.isActive && (
                            <span className="px-1.5 py-0.2 rounded text-3xs font-bold uppercase bg-amber-100 text-amber-800">
                              Archived
                            </span>
                          )}
                        </div>
                        <div className="text-3xs text-neutral-muted font-mono">{w.phone}</div>
                      </td>
                      <td className="p-3">{w.categoryName}</td>
                      <td className="p-3 font-mono">
                        <CurrencyDisplay paise={w.dailyWagePaise} />
                      </td>
                      <td className="p-3">
                        <StatusPill tone={statusTone} label={statusLabel} size="sm" />
                      </td>
                      <td className="p-3 font-mono text-center tabular-nums font-bold">
                        {session?.totalHours ? `${session.totalHours.toFixed(1)} h` : '—'}
                      </td>
                      <td className="p-3 font-mono text-right tabular-nums font-bold text-emerald-700">
                        <CurrencyDisplay paise={session?.earnedWagePaise || 0} />
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {!w.isActive ? (
                            <button
                              type="button"
                              onClick={() => handleReactivateWorker(w.id)}
                              className="px-2 py-1 bg-blue-600 text-white rounded-md text-2xs font-bold flex items-center gap-1"
                            >
                              <RotateCw className="w-3 h-3" />
                              <span>Reactivate</span>
                            </button>
                          ) : (
                            <>
                              {!session ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenTimeModal(w, 'check_in')}
                                  className="px-2 py-1 bg-emerald-50 text-emerald-800 hover:bg-emerald-100 rounded-md text-2xs font-bold border border-emerald-300 flex items-center gap-1"
                                  title="Late Check-In / Custom Arrival Time"
                                >
                                  <Clock className="w-3 h-3 text-emerald-700" />
                                  <span>In</span>
                                </button>
                              ) : session.status === 'checked_in' ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenTimeModal(w, 'check_out', session)}
                                  className="px-2 py-1 bg-neutral-dark text-white hover:bg-neutral-800 rounded-md text-2xs font-bold flex items-center gap-1"
                                  title="Custom Checkout Time / Early Out / Overtime"
                                >
                                  <Clock className="w-3 h-3" />
                                  <span>Out</span>
                                </button>
                              ) : null}

                              <button
                                type="button"
                                onClick={() => handleOpenAdvance(w)}
                                className="px-2 py-1 bg-neutral-sunk hover:bg-neutral-200 text-neutral-text rounded-md text-2xs font-bold border border-neutral-border"
                              >
                                + Adv
                              </button>
                              {session && (
                                <button
                                  type="button"
                                  onClick={() => handleOpenCorrection(session, w)}
                                  className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                                  title="Correct Shift"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => handleOpenEditWorker(w)}
                            className="p-1 text-neutral-muted hover:text-neutral-text rounded hover:bg-neutral-sunk"
                            title="Edit Worker Profile"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenSlip(w)}
                            className="p-1 text-neutral-muted hover:text-neutral-text rounded hover:bg-neutral-sunk"
                            title="Statement"
                          >
                            <FileText className="w-3.5 h-3.5" />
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

      {/* Modal 1: Register New Worker */}
      <Modal
        isOpen={showAddWorkerModal}
        onClose={() => setShowAddWorkerModal(false)}
        title="Register New Worker"
        subtitle="Add a skilled trade worker to this project site roster"
        maxWidth="md"
      >
        <form onSubmit={handleCreateWorker} className="space-y-4 text-xs">
          {addWorkerError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{addWorkerError}</span>
            </div>
          )}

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
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-bold text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Mobile Contact Number (Unique 10 Digits)
            </label>
            <input
              type="tel"
              inputMode="tel"
              required
              value={newWorkerPhone}
              onChange={(e) => setNewWorkerPhone(e.target.value)}
              placeholder="+91 9876543210"
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono text-sm focus:outline-none focus:border-blue-500 min-h-[44px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Trade Skill
              </label>
              <Select
                value={newWorkerTrade}
                onChange={(val) => setNewWorkerTrade(val)}
                options={[
                  { value: 'Mason', label: 'Mason' },
                  { value: 'Mason Helper', label: 'Mason Helper' },
                  { value: 'Bar Bender', label: 'Bar Bender' },
                  { value: 'Shuttering Carpenter', label: 'Shuttering Carpenter' },
                  { value: 'General Labour', label: 'General Labour' },
                  { value: 'Electrician', label: 'Electrician' },
                  { value: 'Plumber', label: 'Plumber' },
                  { value: 'Machine Operator', label: 'Machine Operator' },
                  { value: 'Supervisor', label: 'Supervisor' },
                ]}
                placeholder="Trade Skill"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Daily Wage (₹)
              </label>
              <input
                type="number"
                inputMode="numeric"
                required
                value={newWorkerWageRupees}
                onChange={(e) => setNewWorkerWageRupees(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-blue-500 min-h-[44px]"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Standard Hours
              </label>
              <input
                type="number"
                inputMode="numeric"
                required
                min="1"
                max="16"
                value={newWorkerStdHours}
                onChange={(e) => setNewWorkerStdHours(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-blue-500 min-h-[44px]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-border flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddWorkerModal(false)}
              className="px-4 py-2 border border-neutral-border rounded-xl font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-xl font-bold shadow-raise min-h-[40px]"
            >
              Save Worker Profile
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal 2: Worker Cash Advance */}
      <Modal
        isOpen={showAdvanceModal && !!selectedWorkerForAdvance}
        onClose={() => setShowAdvanceModal(false)}
        title="Issue Worker Cash Advance"
        subtitle={
          selectedWorkerForAdvance
            ? `Worker: ${selectedWorkerForAdvance.fullName} (${selectedWorkerForAdvance.workerCode})`
            : undefined
        }
        maxWidth="md"
      >
        <form onSubmit={handleSaveAdvance} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1.5">
              Quick Preset Amount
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
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-base focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Purpose & Ledger Notes
            </label>
            <input
              type="text"
              required
              value={advanceReason}
              onChange={(e) => setAdvanceReason(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-medium text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-2xs text-amber-900 font-medium">
            Note: This advance will be logged in the worker&apos;s payroll ledger and automatically settled against their weekly wage bill.
          </div>

          <div className="pt-3 border-t border-neutral-border flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdvanceModal(false)}
              className="px-4 py-2 border border-neutral-border rounded-xl font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold shadow-raise min-h-[40px]"
            >
              Disburse Cash Advance
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal 3: Worker Pay Slip & Statement */}
      <Modal
        isOpen={showWorkerSlipModal && !!selectedWorkerForSlip}
        onClose={() => setShowWorkerSlipModal(false)}
        title="Worker Wage Statement & Muster Audit"
        subtitle={
          selectedWorkerForSlip
            ? `${selectedWorkerForSlip.fullName} (${selectedWorkerForSlip.workerCode})`
            : undefined
        }
        maxWidth="lg"
      >
        {selectedWorkerForSlip && (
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
                  Standard Rate
                </span>
                <span className="font-mono font-bold text-neutral-text">
                  <CurrencyDisplay paise={selectedWorkerForSlip.dailyWagePaise} /> / 8h
                </span>
              </div>
            </div>

            {/* Advance History */}
            <div>
              <div className="font-bold text-xs uppercase tracking-wider text-neutral-muted mb-2">
                Recent Cash Advances
              </div>
              {advances.filter((a) => a.workerId === selectedWorkerForSlip.id).length === 0 ? (
                <div className="text-2xs text-neutral-muted p-3 bg-neutral-ground rounded-xl text-center">
                  No advances recorded for this worker.
                </div>
              ) : (
                <div className="border border-neutral-border rounded-xl overflow-hidden">
                  <table className="w-full text-left text-2xs">
                    <thead className="bg-neutral-ground uppercase font-bold text-neutral-muted">
                      <tr>
                        <th className="p-2">Date</th>
                        <th className="p-2 font-mono">Amount</th>
                        <th className="p-2">Purpose</th>
                        <th className="p-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-border">
                      {advances
                        .filter((a) => a.workerId === selectedWorkerForSlip.id)
                        .map((adv) => (
                          <tr key={adv.id}>
                            <td className="p-2 font-mono">{formatDateIN(adv.date)}</td>
                            <td className="p-2 font-mono font-bold text-amber-700">
                              <CurrencyDisplay paise={adv.amountPaise} />
                            </td>
                            <td className="p-2">{adv.reason || 'Cash Advance'}</td>
                            <td className="p-2">
                              <StatusPill
                                tone={adv.isFullySettled ? 'done' : 'attention'}
                                label={adv.isFullySettled ? 'SETTLED' : 'OUTSTANDING'}
                                size="sm"
                              />
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-neutral-border flex justify-between items-center">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3.5 py-2 bg-neutral-sunk hover:bg-neutral-200 border border-neutral-border rounded-xl text-xs font-bold flex items-center gap-1.5"
              >
                <Printer className="w-4 h-4 text-neutral-muted" />
                <span>Print Statement</span>
              </button>
              <button
                type="button"
                onClick={() => setShowWorkerSlipModal(false)}
                className="px-4 py-2 bg-neutral-dark text-white rounded-xl text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal 4: Edit Worker Profile */}
      <Modal
        isOpen={showEditWorkerModal && !!selectedWorkerForEdit}
        onClose={() => setShowEditWorkerModal(false)}
        title="Edit Worker Profile"
        subtitle={
          selectedWorkerForEdit
            ? `Editing ${selectedWorkerForEdit.fullName} (${selectedWorkerForEdit.workerCode})`
            : undefined
        }
        maxWidth="md"
      >
        <form onSubmit={handleSaveEditWorker} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Worker Full Name
            </label>
            <input
              type="text"
              required
              value={editWorkerName}
              onChange={(e) => setEditWorkerName(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-bold text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Mobile Contact Number
            </label>
            <input
              type="text"
              required
              value={editWorkerPhone}
              onChange={(e) => setEditWorkerPhone(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Trade Skill
              </label>
              <Select
                value={editWorkerTrade}
                onChange={(val) => setEditWorkerTrade(val)}
                options={[
                  { value: 'Mason', label: 'Mason' },
                  { value: 'Mason Helper', label: 'Mason Helper' },
                  { value: 'Bar Bender', label: 'Bar Bender' },
                  { value: 'Shuttering Carpenter', label: 'Shuttering Carpenter' },
                  { value: 'General Labour', label: 'General Labour' },
                  { value: 'Electrician', label: 'Electrician' },
                  { value: 'Plumber', label: 'Plumber' },
                  { value: 'Machine Operator', label: 'Machine Operator' },
                  { value: 'Supervisor', label: 'Supervisor' },
                ]}
                placeholder="Trade Skill"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Daily Wage (₹)
              </label>
              <input
                type="number"
                required
                value={editWorkerWageRupees}
                onChange={(e) => setEditWorkerWageRupees(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Standard Hours
              </label>
              <input
                type="number"
                required
                min="1"
                max="16"
                value={editWorkerStdHours}
                onChange={(e) => setEditWorkerStdHours(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-xs focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-border flex items-center justify-between">
            {selectedWorkerForEdit?.isActive ? (
              <button
                type="button"
                onClick={() => {
                  if (selectedWorkerForEdit) {
                    setDeactivateModalWorker(selectedWorkerForEdit);
                  }
                }}
                className="px-3 py-2 text-rose-700 hover:bg-rose-50 rounded-xl font-semibold text-xs border border-rose-200 flex items-center gap-1.5"
              >
                <UserMinus className="w-3.5 h-3.5" />
                <span>Deactivate Worker</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  if (selectedWorkerForEdit) {
                    handleReactivateWorker(selectedWorkerForEdit.id);
                    setShowEditWorkerModal(false);
                  }
                }}
                className="px-3 py-2 text-blue-700 hover:bg-blue-50 rounded-xl font-semibold text-xs border border-blue-200 flex items-center gap-1.5"
              >
                <RotateCw className="w-3.5 h-3.5" />
                <span>Reactivate Worker</span>
              </button>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowEditWorkerModal(false)}
                className="px-4 py-2 border border-neutral-border rounded-xl font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[40px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-xl font-bold shadow-raise min-h-[40px]"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Modal 5: Deactivate Confirmation Modal */}
      <ConfirmationModal
        isOpen={!!deactivateModalWorker}
        onClose={() => setDeactivateModalWorker(null)}
        onConfirm={handleConfirmDeactivate}
        title={`Deactivate ${deactivateModalWorker?.fullName}`}
        message={`Are you sure you want to archive ${deactivateModalWorker?.fullName} (${deactivateModalWorker?.workerCode})? They will be removed from daily muster rolls. All past attendance sessions, work hours, and wage bills will remain permanently intact for audit compliance.`}
        confirmLabel="Deactivate Worker"
        cancelLabel="Keep Active"
        severity="warning"
      >
        <div className="mt-3">
          <label className="block text-2xs font-bold uppercase tracking-wider text-neutral-muted mb-1">
            Reason / Operational Note
          </label>
          <input
            type="text"
            value={deactivationReason}
            onChange={(e) => setDeactivationReason(e.target.value)}
            placeholder="e.g. Moved to another project site / seasonal turnover"
            className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 text-xs font-medium focus:outline-none focus:border-blue-500"
          />
        </div>
      </ConfirmationModal>

      {/* Modal 6: Shift Correction Modal */}
      <Modal
        isOpen={showCorrectionModal && !!sessionToCorrect}
        onClose={() => setShowCorrectionModal(false)}
        title="Audit & Correct Shift Record"
        subtitle={
          workerToCorrect
            ? `${workerToCorrect.fullName} (${workerToCorrect.workerCode}) — ${formatDateIN(
                selectedDate
              )}`
            : undefined
        }
        maxWidth="md"
      >
        <form onSubmit={handleSaveCorrection} className="space-y-4 text-xs">
          {sessionToCorrect?.isCorrected && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 flex-shrink-0 text-amber-700 mt-0.5" />
              <div>
                <span className="font-bold">Prior Correction Audit:</span> Corrected on{' '}
                {sessionToCorrect.correctedAt
                  ? formatDateIN(sessionToCorrect.correctedAt)
                  : 'earlier date'}{' '}
                by {sessionToCorrect.correctedBy || 'Supervisor'}.
                <div className="text-2xs italic text-amber-800 mt-0.5">
                  &ldquo;{sessionToCorrect.correctionReason}&rdquo;
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Check-In Time
              </label>
              <input
                type="time"
                required
                value={correctCheckInTime}
                onChange={(e) => setCorrectCheckInTime(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-bold font-mono text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Check-Out Time
              </label>
              <input
                type="time"
                value={correctCheckOutTime}
                onChange={(e) => setCorrectCheckOutTime(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-bold font-mono text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Break Duration
            </label>
            <Select
              value={correctBreakMinutes}
              onChange={(val) => setCorrectBreakMinutes(val)}
              options={[
                { value: '0', label: '0 min (No Break)' },
                { value: '30', label: '30 min' },
                { value: '60', label: '1 hr Lunch' },
                { value: '90', label: '1.5 hr' },
              ]}
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Mandatory Audit Reason <span className="text-rose-500">*</span>
            </label>
            <textarea
              required
              rows={2}
              value={correctionReasonText}
              onChange={(e) => setCorrectionReasonText(e.target.value)}
              placeholder="e.g. Supervisor forgot to checkout at 17:00 / Worker stayed for 2 hours approved overtime."
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 text-xs focus:outline-none focus:border-blue-500 font-sans"
            />
            <div className="text-3xs text-neutral-muted mt-1">
              This explanation is permanently logged in the DPR and audit ledger.
            </div>
          </div>

          <div className="pt-3 border-t border-neutral-border flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCorrectionModal(false)}
              className="px-4 py-2 border border-neutral-border rounded-xl font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-raise min-h-[40px]"
            >
              Save Shift Correction
            </button>
          </div>
        </form>
      </Modal>

      {/* Kokonut UI Powered Individual Attendance Time Modal */}
      <WorkerTimeModal
        isOpen={Boolean(timeModalWorker)}
        onClose={() => setTimeModalWorker(null)}
        worker={timeModalWorker}
        mode={timeModalMode}
        existingSession={timeModalSession}
        selectedDate={selectedDate}
        onConfirmCheckIn={handleConfirmModalCheckIn}
        onConfirmCheckOut={handleConfirmModalCheckOut}
      />
    </div>
  );
};
