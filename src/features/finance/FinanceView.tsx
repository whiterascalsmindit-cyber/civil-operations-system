import React, { useState, useRef } from 'react';
import {
  Receipt,
  CreditCard,
  Plus,
  Camera,
  Trash2,
  Building2,
  Wallet,
  AlertTriangle,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { StatusPill } from '../../components/shared/StatusPill';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { EmptyState } from '../../components/shared/EmptyState';
import { formatDateIN } from '../../lib/dateFormat';
import { Expense } from '../../types';

export const FinanceView: React.FC = () => {
  const {
    expenses,
    payments,
    advances,
    workers,
    allProjectWorkers,
    allWorkers,
    currentProject,
    currentProjectId,
    selectedDate,
    recordExpense,
    recordPayment,
  } = useOperations();

  const [activeTab, setActiveTab] = useState<'expenses' | 'payments' | 'advances'>('expenses');
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedExpenseForPayment, setSelectedExpenseForPayment] = useState<Expense | null>(null);
  const [previewBillUrl, setPreviewBillUrl] = useState<string | null>(null);

  // Bill photo attachment
  const billFileInputRef = useRef<HTMLInputElement>(null);
  const [billPhotoUrl, setBillPhotoUrl] = useState<string | null>(null);

  // New Expense Form State
  const [expenseCategory, setExpenseCategory] = useState<Expense['category']>('Equipment Rental');
  const [expenseDesc, setExpenseDesc] = useState('Mobile Crane 50T Rental for Precast Beam Lifting');
  const [expenseSupplier, setExpenseSupplier] = useState('South India Cranes & Rigging');
  const [expenseAmountRupees, setExpenseAmountRupees] = useState('45000');

  // New Payment Form State
  const [paymentAmountRupees, setPaymentAmountRupees] = useState('');
  const [paymentMode, setPaymentMode] = useState<'bank_transfer' | 'upi' | 'cheque' | 'cash'>('bank_transfer');
  const [paymentRef, setPaymentRef] = useState('NEFT-HDFC-9812');
  const [paymentNotes] = useState('Part payment against invoice');

  // Metrics
  const totalIncurredPaise = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
  const totalPaidPaise = payments.reduce((sum, p) => sum + p.amountPaise, 0);
  // Outstanding payables across bills
  const totalOutstandingPaise = expenses.reduce(
    (sum, e) => sum + Math.max(0, e.amountPaise - (e.paidAmountPaise || 0)),
    0
  );

  // Site Petty Cash Wallet Metrics (Indian Construction Imprest)
  const cashPaymentsPaise = payments
    .filter((p) => p.paymentMode === 'cash')
    .reduce((sum, p) => sum + p.amountPaise, 0);
  const totalAdvancesPaise = advances.reduce((sum, a) => sum + a.amountPaise, 0);
  const siteCashImprestPaise = 5000000; // ₹ 50,000 opening imprest from head office
  const currentCashInHandPaise = Math.max(0, siteCashImprestPaise - cashPaymentsPaise - totalAdvancesPaise);

  const handleOpenPayment = (exp?: Expense) => {
    if (exp) {
      setSelectedExpenseForPayment(exp);
      const remainingPaise = exp.amountPaise - exp.paidAmountPaise;
      setPaymentAmountRupees((remainingPaise / 100).toString());
    } else {
      setSelectedExpenseForPayment(null);
      setPaymentAmountRupees('25000');
    }
    setShowPaymentModal(true);
  };

  const handleSaveExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const amountPaise = Math.round((parseFloat(expenseAmountRupees) || 0) * 100);
    if (amountPaise <= 0) return;

    recordExpense({
      projectId: currentProjectId,
      category: expenseCategory,
      supplierName: expenseSupplier,
      description: expenseDesc,
      amountPaise,
      expenseDate: selectedDate,
      paymentStatus: 'unpaid',
      billAttachmentUrl: billPhotoUrl || undefined,
      recordedBy: 'Site Engineer',
    });

    setShowExpenseModal(false);
    setBillPhotoUrl(null);
  };

  const handleSavePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amountPaise = Math.round((parseFloat(paymentAmountRupees) || 0) * 100);
    if (amountPaise <= 0) return;

    recordPayment({
      projectId: currentProjectId,
      supplierName: selectedExpenseForPayment?.supplierName || 'Site Vendor',
      expenseId: selectedExpenseForPayment?.id,
      amountPaise,
      paymentMode,
      referenceNumber: paymentRef,
      paymentDate: selectedDate,
      disbursedBy: 'Accountant',
      notes: paymentNotes,
    });

    setShowPaymentModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="eyebrow">Financial Ledger</span>
            <span className="text-3xs bg-cream-100 border border-cream-200 px-2 py-0.5 rounded font-mono font-semibold text-ink-muted whitespace-nowrap">
              {currentProject?.code}
            </span>
          </div>
          <h1 className="font-sans font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight mt-0.5">
            Expenses & Vendor Payments
          </h1>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Track site petty cash, fuel, equipment rent, and vendor payments.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowExpenseModal(true)}
            className="btn-primary min-h-[44px] flex items-center gap-2 whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Record Expense</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenPayment()}
            className="btn-secondary min-h-[44px] flex items-center gap-2 whitespace-nowrap"
          >
            <CreditCard className="w-4 h-4 text-neutral-700" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* High-Impact Enterprise Financial KPI Showcase (Clear Glass Materials) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Incurred Expenses */}
        <div className="card spot relative overflow-hidden p-5 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col justify-between">
          <span className="absolute top-0 left-0 right-0 h-1 bg-neutral-900" />
          <div>
            <div className="flex items-center justify-between text-neutral-500">
              <span className="text-3xs uppercase font-bold tracking-wider">Total Incurred Expenses</span>
              <Receipt className="w-4 h-4 text-neutral-400" />
            </div>
            <div className="mt-3 font-sans text-3xl sm:text-4xl text-neutral-900 font-bold tracking-tight">
              <CurrencyDisplay paise={totalIncurredPaise} compact />
            </div>
            <div className="mt-1 text-2xs font-mono text-neutral-400">
              Exact: <CurrencyDisplay paise={totalIncurredPaise} showDecimals={false} className="text-neutral-600 font-mono font-medium" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-2xs text-neutral-500">
            <span>{expenses.length} site expense records</span>
            <span className="font-semibold text-neutral-800">All Categories</span>
          </div>
        </div>

        {/* Card 2: Disbursed Payments */}
        <div className="card spot relative overflow-hidden p-5 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col justify-between">
          <span className="absolute top-0 left-0 right-0 h-1 bg-emerald-500" />
          <div>
            <div className="flex items-center justify-between text-emerald-800">
              <span className="text-3xs uppercase font-bold tracking-wider">Disbursed Payments</span>
              <CreditCard className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="mt-3 font-sans text-3xl sm:text-4xl text-emerald-700 font-bold tracking-tight">
              <CurrencyDisplay paise={totalPaidPaise} compact />
            </div>
            <div className="mt-1 text-2xs font-mono text-neutral-400">
              Exact: <CurrencyDisplay paise={totalPaidPaise} showDecimals={false} className="text-emerald-700 font-mono font-medium" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-2xs">
            <span className="text-neutral-500">{payments.length} settled vouchers</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 font-semibold text-3xs border border-emerald-200/60">
              {totalIncurredPaise > 0 ? Math.round((totalPaidPaise / totalIncurredPaise) * 100) : 100}% Settled
            </span>
          </div>
        </div>

        {/* Card 3: Pending Liabilities */}
        <div className="card spot relative overflow-hidden p-5 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col justify-between">
          <span className={`absolute top-0 left-0 right-0 h-1 ${totalOutstandingPaise > 0 ? 'bg-red-500' : 'bg-emerald-500'}`} />
          <div>
            <div className="flex items-center justify-between text-red-600">
              <span className="text-3xs uppercase font-bold tracking-wider">Pending Liabilities</span>
              <AlertTriangle className={`w-4 h-4 ${totalOutstandingPaise > 0 ? 'text-red-500' : 'text-emerald-600'}`} />
            </div>
            <div className={`mt-3 font-sans text-3xl sm:text-4xl font-bold tracking-tight ${totalOutstandingPaise > 0 ? 'text-red-600' : 'text-neutral-400'}`}>
              <CurrencyDisplay paise={totalOutstandingPaise} compact />
            </div>
            <div className="mt-1 text-2xs font-mono text-neutral-400">
              Exact: <CurrencyDisplay paise={totalOutstandingPaise} showDecimals={false} className="font-mono font-medium text-neutral-700" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-2xs">
            <span className="text-neutral-500">Vendor & subcontractor bills</span>
            <span className={`px-2.5 py-0.5 rounded-full font-semibold text-3xs ${totalOutstandingPaise > 0 ? 'bg-red-50 text-red-700 border border-red-200/60' : 'bg-emerald-50 text-emerald-800 border border-emerald-200/60'}`}>
              {totalOutstandingPaise > 0 ? 'Action Required' : 'All Clear'}
            </span>
          </div>
        </div>

        {/* Card 4: Site Cash-in-Hand */}
        <div className="card spot relative overflow-hidden p-5 sm:p-6 rounded-3xl border border-black/[0.06] flex flex-col justify-between">
          <span className="absolute top-0 left-0 right-0 h-1 bg-blue-500" />
          <div>
            <div className="flex items-center justify-between text-blue-700">
              <span className="text-3xs uppercase font-bold tracking-wider">Site Cash-in-Hand</span>
              <Wallet className="w-4 h-4 text-blue-600" />
            </div>
            <div className="mt-3 font-sans text-3xl sm:text-4xl text-neutral-900 font-bold tracking-tight">
              <CurrencyDisplay paise={currentCashInHandPaise} compact />
            </div>
            <div className="mt-1 text-2xs font-mono text-neutral-400">
              Exact: <CurrencyDisplay paise={currentCashInHandPaise} showDecimals={false} className="font-mono font-medium text-neutral-800" />
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-black/[0.05] flex items-center justify-between text-2xs">
            <span className="text-neutral-500">Imprest petty wallet</span>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200/60 font-semibold text-3xs">
              Site Active
            </span>
          </div>
        </div>
      </div>

      {/* Category Expenditure Proportional Spectrum & Visual Breakdown */}
      <div className="card spot p-5 sm:p-6 rounded-3xl border border-black/[0.06] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-3xs uppercase font-bold tracking-wider text-neutral-400 block">
              Cost Allocation Spectrum
            </span>
            <h3 className="font-bold text-base sm:text-lg text-neutral-900 tracking-tight mt-0.5">
              Expenditure Breakdown by Site Trade & Consumables
            </h3>
          </div>
          <span className="text-xs font-mono font-semibold text-neutral-600 bg-neutral-100 px-3 py-1 rounded-full border border-black/[0.05] self-start sm:self-auto">
            100% Reconciled
          </span>
        </div>

        {/* Visual Proportional Spend Bar */}
        <div className="space-y-1.5">
          <div className="w-full h-3 rounded-full overflow-hidden bg-neutral-100 flex p-0.5">
            {[
              { cat: 'Materials', color: 'bg-blue-600' },
              { cat: 'Equipment Rental', color: 'bg-indigo-600' },
              { cat: 'Labour', color: 'bg-emerald-600' },
              { cat: 'Fuel/Diesel', color: 'bg-amber-500' },
            ].map(({ cat, color }) => {
              const catPaise = expenses.filter((e) => e.category === cat).reduce((sum, e) => sum + e.amountPaise, 0);
              const pct = totalIncurredPaise > 0 ? (catPaise / totalIncurredPaise) * 100 : 25;
              if (pct <= 0) return null;
              return (
                <div
                  key={cat}
                  style={{ width: `${pct}%` }}
                  className={`${color} h-full first:rounded-l-full last:rounded-r-full transition-all duration-500`}
                  title={`${cat}: ${pct.toFixed(1)}%`}
                />
              );
            })}
          </div>
        </div>

        {/* Category Detail Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { cat: 'Materials', colorDot: 'bg-blue-600', desc: 'Cement, steel, sand, aggregates' },
            { cat: 'Equipment Rental', colorDot: 'bg-indigo-600', desc: 'JCB, concrete pumps, cranes' },
            { cat: 'Labour', colorDot: 'bg-emerald-600', desc: 'Mason, barbender, helper wages' },
            { cat: 'Fuel/Diesel', colorDot: 'bg-amber-500', desc: 'Generator & machinery fuel' },
          ].map(({ cat, colorDot, desc }) => {
            const catExpenses = expenses.filter((e) => e.category === cat);
            const catPaise = catExpenses.reduce((sum, e) => sum + e.amountPaise, 0);
            const pct = totalIncurredPaise > 0 ? Math.round((catPaise / totalIncurredPaise) * 100) : 0;
            return (
              <div key={cat} className="p-3.5 bg-neutral-50/80 rounded-2xl border border-black/[0.04] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="flex items-center gap-1.5 text-2xs font-bold text-neutral-900 truncate">
                      <span className={`w-2 h-2 rounded-full ${colorDot} flex-shrink-0`} />
                      <span className="truncate">{cat}</span>
                    </span>
                    <span className="text-3xs font-mono font-bold text-neutral-500 bg-neutral-100 px-1.5 py-0.5 rounded-full flex-shrink-0">
                      {pct}%
                    </span>
                  </div>
                  <span className="text-3xs text-neutral-400 line-clamp-1 block mb-2">{desc}</span>
                </div>
                <div>
                  <span className="font-bold text-neutral-900 text-xl sm:text-2xl leading-none block tracking-tight">
                    <CurrencyDisplay paise={catPaise} compact />
                  </span>
                  <span className="text-3xs font-mono text-neutral-400 block mt-1">
                    {catExpenses.length} entries
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tabs Switcher */}
      <div className="flex items-center gap-2 border-b border-neutral-border pb-2 flex-wrap">
        <button
          type="button"
          onClick={() => setActiveTab('expenses')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeTab === 'expenses'
              ? 'bg-neutral-text text-white shadow-rest'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Expenses Log ({expenses.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('payments')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeTab === 'payments'
              ? 'bg-neutral-text text-white shadow-rest'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Payment Disbursements ({payments.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('advances')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeTab === 'advances'
              ? 'bg-neutral-text text-white shadow-rest'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Worker Advances ({advances.length})
        </button>
      </div>

      {activeTab === 'expenses' ? (
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          {/* Mobile Card Layout (< sm) */}
          <div className="sm:hidden p-3 space-y-3.5">
            {expenses.length === 0 ? (
              <div className="p-8 text-center">
                <EmptyState
                  icon={Receipt}
                  title="No expenses recorded"
                  description="Record contractor, material, or site operational expenses."
                  actionLabel="Record Expense"
                  onAction={() => setShowExpenseModal(true)}
                />
              </div>
            ) : (
              expenses.map((exp) => {
                const balancePaise = Math.max(0, exp.amountPaise - exp.paidAmountPaise);
                const settledPct = Math.min(100, Math.round((exp.paidAmountPaise / (exp.amountPaise || 1)) * 100));
                let statusTone: 'idle' | 'attention' | 'done' = 'idle';

                if (exp.paymentStatus === 'paid') {
                  statusTone = 'done';
                } else if (exp.paymentStatus === 'partially_paid') {
                  statusTone = 'attention';
                }

                return (
                  <div key={exp.id} className="card spot p-4 sm:p-5 space-y-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-3xs uppercase tracking-widest font-extrabold px-2 py-0.5 rounded-md bg-brand-50 text-brand-800 border border-brand-200/60">
                            {exp.category}
                          </span>
                          <span className="text-2xs text-ink-muted font-mono">{formatDateIN(exp.expenseDate)}</span>
                        </div>
                        <div className="font-bold text-base sm:text-lg text-ink truncate leading-tight">{exp.description}</div>
                        <div className="text-xs text-ink-muted mt-1 font-medium flex items-center gap-1.5">
                          <Building2 className="w-3.5 h-3.5 text-ink-subtle flex-shrink-0" />
                          <span className="truncate">{exp.supplierName || 'Direct Site Expense'}</span>
                        </div>
                      </div>
                      <StatusPill
                        tone={statusTone}
                        label={exp.paymentStatus.replace('_', ' ').toUpperCase()}
                        size="sm"
                      />
                    </div>

                    {/* Hero Visual Financial Number & Tactile Settlement Meter */}
                    <div className="p-4 sm:p-5 bg-white/95 backdrop-blur-md rounded-2xl border border-cream-200 shadow-soft space-y-3.5">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="eyebrow text-3xs text-ink-muted">TOTAL INCURRED</span>
                          <span className="text-2xs font-mono font-bold text-ink-muted">
                            {settledPct}% Settled
                          </span>
                        </div>
                        <div className="font-sans text-4xl sm:text-5xl font-bold text-neutral-900 tracking-tight mt-1 leading-none">
                          <CurrencyDisplay paise={exp.amountPaise} />
                        </div>
                      </div>

                      {/* Tactile Settlement Meter */}
                      <div className="w-full h-3 rounded-full bg-neutral-100 border border-black/[0.04] overflow-hidden flex">
                        <div
                          style={{ width: `${settledPct}%` }}
                          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                        />
                      </div>

                      {/* Visual Disbursed vs Balance Split */}
                      <div className="grid grid-cols-2 gap-3 pt-2 border-t border-black/[0.04]">
                        <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100">
                          <span className="text-3xs uppercase font-bold text-emerald-800 tracking-wider block mb-0.5">DISBURSED</span>
                          <div className="font-sans text-2xl sm:text-3xl font-bold text-emerald-700 leading-tight tracking-tight">
                            <CurrencyDisplay paise={exp.paidAmountPaise} />
                          </div>
                        </div>
                        <div className={`p-3 rounded-2xl ${balancePaise > 0 ? 'bg-amber-50/70 border border-amber-200/80' : 'bg-neutral-50 border border-black/[0.04]'}`}>
                          <span className="text-3xs uppercase font-bold text-amber-800 tracking-wider block mb-0.5">BALANCE DUE</span>
                          <div className={`font-sans text-2xl sm:text-3xl font-bold leading-tight tracking-tight ${balancePaise > 0 ? 'text-amber-800' : 'text-neutral-400'}`}>
                            <CurrencyDisplay paise={balancePaise} />
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      {exp.billAttachmentUrl ? (
                        <button
                          type="button"
                          onClick={() => setPreviewBillUrl(exp.billAttachmentUrl!)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-xl text-xs font-bold min-h-[42px] active:scale-95 transition"
                        >
                          <Camera className="w-4 h-4" />
                          <span>View Bill</span>
                        </button>
                      ) : <div />}
                      {balancePaise > 0 && (
                        <button
                          type="button"
                          onClick={() => handleOpenPayment(exp)}
                          className="btn-primary !min-h-[42px] !px-4 !py-2 text-xs flex items-center gap-1.5 font-bold shadow-soft"
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Disburse Payment</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table View (>= sm) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-sunk border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                  <th className="p-3">Date</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Description & Supplier</th>
                  <th className="p-3 font-mono text-right">Incurred Amount</th>
                  <th className="p-3 font-mono text-right">Amount Paid</th>
                  <th className="p-3 font-mono text-right">Balance Due</th>
                  <th className="p-3">Payment Status</th>
                  <th className="p-3 text-center">Bill / Slip</th>
                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {expenses.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center">
                      <EmptyState
                        icon={Receipt}
                        title="No expenses recorded"
                        description="Record contractor, material, or site operational expenses."
                        actionLabel="Record Expense"
                        onAction={() => setShowExpenseModal(true)}
                      />
                    </td>
                  </tr>
                ) : (
                  expenses.map((exp) => {
                    const balancePaise = Math.max(0, exp.amountPaise - exp.paidAmountPaise);
                    let statusTone: 'idle' | 'attention' | 'done' = 'idle';

                    if (exp.paymentStatus === 'paid') {
                      statusTone = 'done';
                    } else if (exp.paymentStatus === 'partially_paid') {
                      statusTone = 'attention';
                    }

                    return (
                      <tr key={exp.id} className="hover:bg-neutral-ground transition-colors">
                        <td className="p-3 font-mono tabular-nums text-neutral-muted">
                          {formatDateIN(exp.expenseDate)}
                        </td>

                      <td className="p-3">
                        <span className="inline-block px-2.5 py-0.5 rounded-md bg-neutral-sunk border border-neutral-border text-2xs font-semibold text-neutral-text">
                          {exp.category}
                        </span>
                      </td>

                      <td className="p-3">
                        <div className="font-bold text-neutral-text">{exp.description}</div>
                        <div className="text-2xs text-neutral-muted mt-0.5">
                          {exp.supplierName || 'Direct Expense'}
                        </div>
                      </td>

                      <td className="p-3 font-mono font-bold text-right tabular-nums text-sm sm:text-base">
                        <CurrencyDisplay paise={exp.amountPaise} size="base" />
                      </td>

                      <td className="p-3 font-mono text-right tabular-nums text-emerald-700 font-bold text-sm sm:text-base">
                        <CurrencyDisplay paise={exp.paidAmountPaise} size="base" />
                      </td>

                      <td className="p-3 font-mono text-right tabular-nums font-bold text-amber-700 text-sm sm:text-base">
                        <CurrencyDisplay paise={balancePaise} size="base" />
                      </td>

                      <td className="p-3">
                        <StatusPill
                          tone={statusTone}
                          label={exp.paymentStatus.replace('_', ' ').toUpperCase()}
                          size="sm"
                        />
                      </td>

                      <td className="p-3 text-center">
                        {exp.billAttachmentUrl ? (
                          <button
                            type="button"
                            onClick={() => setPreviewBillUrl(exp.billAttachmentUrl!)}
                            className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded text-2xs font-bold"
                            title="View attached bill photo"
                          >
                            <Camera className="w-3 h-3" />
                            <span>View Bill</span>
                          </button>
                        ) : (
                          <span className="text-neutral-border text-2xs">—</span>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        {balancePaise > 0 ? (
                          <button
                            type="button"
                            onClick={() => handleOpenPayment(exp)}
                            className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-2xs font-bold transition-colors min-h-[32px]"
                          >
                            Pay Balance
                          </button>
                        ) : (
                          <span className="text-2xs font-bold text-emerald-600">Settled ✓</span>
                        )}
                      </td>
                    </tr>
                  );
                }))}
              </tbody>
            </table>
          </div>
        </div>
      ) : activeTab === 'payments' ? (
        /* Payments Table & Mobile Cards */
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          {/* Mobile Payment Cards (< sm) */}
          <div className="sm:hidden p-3 space-y-3.5">
            {payments.length === 0 ? (
              <div className="p-8 text-center">
                <EmptyState
                  icon={CreditCard}
                  title="No payments disbursed"
                  description="Log vendor payments or cash voucher settlements."
                  actionLabel="Disburse Payment"
                  onAction={() => handleOpenPayment()}
                />
              </div>
            ) : (
              payments.map((pay) => (
                <div key={pay.id} className="card spot p-4 sm:p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-base text-ink">{pay.supplierName || 'General Payee'}</div>
                      <div className="text-2xs text-ink-muted mt-0.5 flex items-center gap-1.5 font-mono">
                        <span>{formatDateIN(pay.paymentDate)}</span>
                        <span>•</span>
                        <span className="uppercase font-semibold">{pay.paymentMode}</span>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/60 text-3xs font-mono font-bold">
                      {pay.referenceNumber || 'CASH VOUCHER'}
                    </span>
                  </div>

                  <div className="p-4 bg-white rounded-2xl border border-black/[0.06] shadow-xs space-y-1">
                    <span className="text-3xs uppercase font-bold text-emerald-800 tracking-wider">AMOUNT DISBURSED</span>
                    <div className="font-sans text-3xl sm:text-4xl font-bold text-emerald-700 leading-tight tracking-tight">
                      <CurrencyDisplay paise={pay.amountPaise} />
                    </div>
                  </div>

                  {pay.notes && (
                    <div className="text-xs text-ink-muted bg-cream-50/50 p-2.5 rounded-xl border border-cream-100">
                      {pay.notes}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>

          {/* Desktop Table View (>= sm) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-sunk border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                  <th className="p-3">Date</th>
                  <th className="p-3">Vendor / Payee</th>
                  <th className="p-3">Payment Mode</th>
                  <th className="p-3 font-mono">Reference / UTR #</th>
                  <th className="p-3 font-mono text-right">Amount Disbursed</th>
                  <th className="p-3">Disbursed By</th>
                  <th className="p-3">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center">
                      <EmptyState
                        icon={CreditCard}
                        title="No payments disbursed"
                        description="Log vendor payments or cash voucher settlements."
                        actionLabel="Disburse Payment"
                        onAction={() => handleOpenPayment()}
                      />
                    </td>
                  </tr>
                ) : (
                  payments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-neutral-ground transition-colors">
                      <td className="p-3 font-mono tabular-nums text-neutral-muted">
                        {formatDateIN(pay.paymentDate)}
                      </td>

                    <td className="p-3 font-bold text-neutral-text">
                      {pay.supplierName || 'General Payee'}
                    </td>

                    <td className="p-3 uppercase font-semibold text-neutral-muted">
                      <span className="px-2 py-0.5 rounded bg-neutral-sunk border border-neutral-border text-2xs font-mono">
                        {pay.paymentMode}
                      </span>
                    </td>

                    <td className="p-3 font-mono font-semibold text-neutral-text">
                      {pay.referenceNumber || '—'}
                    </td>

                    <td className="p-3 font-mono font-extrabold text-right tabular-nums text-emerald-700 text-sm">
                      <CurrencyDisplay paise={pay.amountPaise} />
                    </td>

                    <td className="p-3 text-neutral-muted">{pay.disbursedBy}</td>

                    <td className="p-3 text-neutral-muted">{pay.notes || '—'}</td>
                  </tr>
                )))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Worker Advances Ledger & Mobile Cards */
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          <div className="p-4 border-b border-neutral-border bg-neutral-sunk flex items-center justify-between">
            <div>
              <div className="font-bold text-xs uppercase tracking-wider text-neutral-muted">
                Worker Cash Advances Ledger
              </div>
              <p className="text-2xs text-neutral-muted mt-0.5">
                On-site cash given to workers, settled automatically against finalized weekly wage bills.
              </p>
            </div>
            <div className="font-mono text-xs font-bold text-amber-800">
              Total Advances: <CurrencyDisplay paise={totalAdvancesPaise} size="base" />
            </div>
          </div>

          {/* Mobile Advances Cards (< sm) */}
          <div className="sm:hidden p-3 space-y-3.5">
            {advances.length === 0 ? (
              <div className="p-8 text-center text-neutral-muted text-xs">
                No cash advances disbursed for this project yet.
              </div>
            ) : (
              advances.map((adv) => {
                const worker = (allProjectWorkers || workers).find((w) => w.id === adv.workerId) || allWorkers?.find((w) => w.id === adv.workerId);
                return (
                  <div key={adv.id} className="card spot p-4 sm:p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-bold text-base text-ink">
                          {worker?.fullName || 'Worker'}
                        </div>
                        <div className="text-2xs text-ink-muted mt-0.5 font-mono">
                          {formatDateIN(adv.date)} • {worker?.workerCode || 'WRK'}
                        </div>
                      </div>
                      <StatusPill
                        tone={adv.isFullySettled ? 'done' : 'attention'}
                        label={adv.isFullySettled ? 'SETTLED' : 'OUTSTANDING'}
                        size="sm"
                      />
                    </div>

                    <div className="p-4 bg-white rounded-2xl border border-black/[0.06] shadow-xs space-y-1">
                      <span className="text-3xs uppercase font-bold text-amber-800 tracking-wider">ADVANCE AMOUNT</span>
                      <div className="font-sans text-3xl sm:text-4xl font-bold text-amber-800 leading-tight tracking-tight">
                        <CurrencyDisplay paise={adv.amountPaise} />
                      </div>
                    </div>

                    <div className="text-xs text-ink-muted">
                      <span className="font-semibold text-ink">Reason: </span>
                      {adv.reason || 'Cash Advance'}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Desktop Table View (>= sm) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-ground border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                  <th className="p-3">Date</th>
                  <th className="p-3">Worker Name</th>
                  <th className="p-3 font-mono text-right">Advance Amount</th>
                  <th className="p-3">Purpose / Reason</th>
                  <th className="p-3">Disbursed By</th>
                  <th className="p-3">Settlement Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {advances.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-neutral-muted">
                      No cash advances disbursed for this project yet.
                    </td>
                  </tr>
                ) : (
                  advances.map((adv) => {
                    const worker = (allProjectWorkers || workers).find((w) => w.id === adv.workerId) || allWorkers?.find((w) => w.id === adv.workerId);
                    return (
                      <tr key={adv.id} className="hover:bg-neutral-ground">
                        <td className="p-3 font-mono tabular-nums text-neutral-muted">{formatDateIN(adv.date)}</td>
                        <td className="p-3 font-bold text-neutral-text">
                          {worker?.fullName || 'Worker'} ({worker?.workerCode || 'WRK'})
                        </td>
                        <td className="p-3 font-mono font-bold text-right tabular-nums text-amber-800">
                          <CurrencyDisplay paise={adv.amountPaise} />
                        </td>
                        <td className="p-3 text-neutral-text">{adv.reason || 'Cash Advance'}</td>
                        <td className="p-3 text-neutral-muted">{adv.disbursedBy}</td>
                        <td className="p-3">
                          <StatusPill
                            tone={adv.isFullySettled ? 'done' : 'attention'}
                            label={adv.isFullySettled ? 'SETTLED' : 'OUTSTANDING'}
                            size="sm"
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Expense Modal */}
      <Modal
        isOpen={showExpenseModal}
        onClose={() => setShowExpenseModal(false)}
        title="Record Project Expense"
        subtitle="Log contractor, material, or site operational expense"
        maxWidth="lg"
      >
        <form onSubmit={handleSaveExpense} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Expense Category
            </label>
            <Select
              value={expenseCategory}
              onChange={(val) => setExpenseCategory(val as Expense['category'])}
              options={[
                { value: 'Materials', label: 'Materials' },
                { value: 'Labour', label: 'Labour' },
                { value: 'Equipment Rental', label: 'Equipment Rental' },
                { value: 'Fuel/Diesel', label: 'Fuel / Diesel' },
                { value: 'Transport', label: 'Transport / Logistics' },
                { value: 'Petty Cash', label: 'Petty Cash' },
                { value: 'Utilities', label: 'Utilities & Power' },
                { value: 'Other', label: 'Other' },
              ]}
              placeholder="Select Category"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Supplier / Contractor / Payee Name
            </label>
            <input
              type="text"
              required
              value={expenseSupplier}
              onChange={(e) => setExpenseSupplier(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-medium text-xs focus:outline-none focus:border-neutral-dark"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Description / Purpose
            </label>
            <input
              type="text"
              required
              value={expenseDesc}
              onChange={(e) => setExpenseDesc(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-medium text-xs focus:outline-none focus:border-neutral-dark"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Amount Incurred (₹)
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              required
              value={expenseAmountRupees}
              onChange={(e) => setExpenseAmountRupees(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-neutral-dark min-h-[44px]"
            />
          </div>

          {/* Bill Attachment */}
          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Bill / Cash Voucher Photo
            </label>
            <input
              ref={billFileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = () => setBillPhotoUrl(reader.result as string);
                  reader.readAsDataURL(file);
                }
              }}
            />
            {billPhotoUrl ? (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={billPhotoUrl}
                    alt="Bill Preview"
                    className="w-10 h-10 object-cover rounded-lg border border-emerald-300"
                  />
                  <div>
                    <span className="text-2xs font-bold text-emerald-900 block">Bill Image Attached</span>
                    <span className="text-3xs text-emerald-700">Audit receipt ready</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setBillPhotoUrl(null)}
                  className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div
                onClick={() => billFileInputRef.current?.click()}
                className="border border-dashed border-neutral-border hover:border-neutral-muted bg-neutral-sunk/40 rounded-xl p-3 text-center cursor-pointer transition-all flex items-center justify-center gap-2"
              >
                <Camera className="w-4 h-4 text-neutral-muted" />
                <span className="text-2xs font-semibold text-neutral-text">
                  Attach Bill / Voucher Photo
                </span>
              </div>
            )}
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowExpenseModal(false)}
              className="px-4 py-2 border border-neutral-border rounded-tile font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-tile font-bold shadow-raise min-h-[44px]"
            >
              Record Expense
            </button>
          </div>
        </form>
      </Modal>

      {/* Disburse Payment Modal */}
      <Modal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        title="Disburse Vendor Payment"
        subtitle={
          selectedExpenseForPayment
            ? `Settling invoice: ${selectedExpenseForPayment.description}`
            : 'Log outward payment transaction'
        }
        maxWidth="lg"
      >
        <form onSubmit={handleSavePayment} className="space-y-3.5 text-xs">
          {selectedExpenseForPayment && (
            <div className="p-3 bg-neutral-sunk border border-neutral-border rounded-xl">
              <div className="text-2xs uppercase tracking-wider text-neutral-muted font-bold">
                Settling Against Expense:
              </div>
              <div className="font-bold text-neutral-text text-xs mt-0.5">
                {selectedExpenseForPayment.description}
              </div>
              <div className="text-2xs text-neutral-muted mt-1">
                Outstanding: ₹{' '}
                {(
                  (selectedExpenseForPayment.amountPaise -
                    selectedExpenseForPayment.paidAmountPaise) /
                  100
                ).toLocaleString('en-IN')}
              </div>
            </div>
          )}

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Payment Amount (₹)
            </label>
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              required
              value={paymentAmountRupees}
              onChange={(e) => setPaymentAmountRupees(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500 min-h-[44px]"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Payment Mode
            </label>
            <Select
              value={paymentMode}
              onChange={(val) => setPaymentMode(val as any)}
              options={[
                { value: 'bank_transfer', label: 'Bank Transfer (NEFT / RTGS / IMPS)' },
                { value: 'upi', label: 'UPI (GPay / PhonePe / Paytm)' },
                { value: 'cheque', label: 'Cheque' },
                { value: 'cash', label: 'Cash Voucher (from Site Imprest)' },
              ]}
              placeholder="Select Payment Mode"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Transaction Reference / UTR Number
            </label>
            <input
              type="text"
              required
              value={paymentRef}
              onChange={(e) => setPaymentRef(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono text-xs focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowPaymentModal(false)}
              className="px-4 py-2 border border-neutral-border rounded-tile font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[44px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-tile font-bold shadow-raise min-h-[44px]"
            >
              Commit Disbursement
            </button>
          </div>
        </form>
      </Modal>

      {/* Bill & Voucher Document Lightbox */}
      <Modal
        isOpen={!!previewBillUrl}
        onClose={() => setPreviewBillUrl(null)}
        title="Expense Voucher & Bill Evidence"
        subtitle="Physical invoice or receipt photographed on site"
        maxWidth="lg"
      >
        <div className="space-y-3">
          <div className="max-h-[70vh] overflow-auto rounded-xl border border-neutral-border bg-neutral-ground p-3 flex items-center justify-center">
            {previewBillUrl && (
              <img
                src={previewBillUrl}
                alt="Bill Document"
                className="max-h-[65vh] w-auto object-contain rounded-lg shadow-md"
              />
            )}
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-2xs text-neutral-muted">
              Audit voucher stored in local site ledger
            </span>
            <button
              type="button"
              onClick={() => setPreviewBillUrl(null)}
              className="px-4 py-2 bg-neutral-dark text-white rounded-tile text-xs font-bold"
            >
              Close Document
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
