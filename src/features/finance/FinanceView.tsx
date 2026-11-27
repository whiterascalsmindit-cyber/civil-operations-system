import React, { useState, useRef } from 'react';
import {
  Receipt,
  CreditCard,
  Plus,
  Clock,
  CheckCircle,
  Wallet,
  Camera,
  Trash2,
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
  const totalOutstandingPaise = Math.max(0, totalIncurredPaise - totalPaidPaise);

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
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-text">
              Expenses & Vendor Payments
            </h1>
            <span className="text-xs bg-neutral-sunk border border-neutral-border px-2.5 py-0.5 rounded-md font-semibold text-neutral-muted whitespace-nowrap">
              {currentProject?.code}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-muted mt-0.5">
            Audit distinction between incurred project costs, disbursements, and site petty cash imprest.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowExpenseModal(true)}
            className="px-3.5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-tile text-xs font-bold shadow-raise flex items-center gap-2 min-h-[44px] whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Record Expense</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenPayment()}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-tile text-xs font-bold shadow-raise flex items-center gap-2 min-h-[44px] whitespace-nowrap"
          >
            <CreditCard className="w-4 h-4" />
            <span>Disburse Payment</span>
          </button>
        </div>
      </div>

      {/* Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center justify-between">
            <span>Incurred Expenses</span>
            <Receipt className="w-4 h-4 text-neutral-muted" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-neutral-text">
            <CurrencyDisplay paise={totalIncurredPaise} />
          </div>
          <div className="text-2xs text-neutral-muted mt-1">
            Materials, labour, fuel, rentals
          </div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-tone-done-text flex items-center justify-between">
            <span>Disbursed Payments</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-emerald-700">
            <CurrencyDisplay paise={totalPaidPaise} />
          </div>
          <div className="text-2xs text-neutral-muted mt-1">Bank NEFT/RTGS, UPI, Cash</div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-tone-attention-text flex items-center justify-between">
            <span>Pending Liabilities</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-amber-700">
            <CurrencyDisplay paise={totalOutstandingPaise} />
          </div>
          <div className="text-2xs text-neutral-muted mt-1">Pending vendor settlements</div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-blue-700 flex items-center justify-between">
            <span>Site Cash-in-Hand</span>
            <Wallet className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-blue-800">
            <CurrencyDisplay paise={currentCashInHandPaise} />
          </div>
          <div className="text-2xs text-neutral-muted mt-1">Petty cash imprest wallet</div>
        </div>
      </div>

      {/* Category Spending Breakdown */}
      <div className="bg-neutral-surface p-4 rounded-card border border-neutral-border shadow-rest space-y-2">
        <div className="text-2xs font-extrabold uppercase tracking-wider text-neutral-muted">
          Expenditure Breakdown by Category
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          {['Materials', 'Equipment Rental', 'Labour', 'Fuel/Diesel'].map((cat) => {
            const catPaise = expenses
              .filter((e) => e.category === cat)
              .reduce((sum, e) => sum + e.amountPaise, 0);
            return (
              <div key={cat} className="p-2.5 bg-neutral-ground rounded-xl border border-neutral-border">
                <span className="text-2xs text-neutral-muted block font-semibold truncate">{cat}</span>
                <span className="font-mono font-bold text-neutral-text text-sm">
                  <CurrencyDisplay paise={catPaise} compact />
                </span>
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
          <div className="sm:hidden divide-y divide-neutral-border">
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
                let statusTone: 'idle' | 'attention' | 'done' = 'idle';

                if (exp.paymentStatus === 'paid') {
                  statusTone = 'done';
                } else if (exp.paymentStatus === 'partially_paid') {
                  statusTone = 'attention';
                }

                return (
                  <div key={exp.id} className="p-4 space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-extrabold text-sm text-neutral-text">{exp.description}</div>
                        <div className="text-2xs text-neutral-muted mt-0.5 flex items-center gap-1.5 font-mono">
                          <span>{formatDateIN(exp.expenseDate)}</span>
                          <span>•</span>
                          <span className="font-semibold text-neutral-text">{exp.supplierName || 'Direct Expense'}</span>
                        </div>
                      </div>
                      <StatusPill
                        tone={statusTone}
                        label={exp.paymentStatus.replace('_', ' ').toUpperCase()}
                        size="sm"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2 p-2.5 bg-neutral-ground rounded-xl text-xs">
                      <div>
                        <span className="text-3xs text-neutral-muted uppercase tracking-wider block font-bold">Incurred</span>
                        <CurrencyDisplay paise={exp.amountPaise} size="sm" />
                      </div>
                      <div>
                        <span className="text-3xs text-neutral-muted uppercase tracking-wider block font-bold">Paid</span>
                        <span className="text-emerald-700 font-bold tabular-nums">
                          <CurrencyDisplay paise={exp.paidAmountPaise} size="sm" />
                        </span>
                      </div>
                      <div>
                        <span className="text-3xs text-neutral-muted uppercase tracking-wider block font-bold">Balance</span>
                        <span className="text-amber-700 font-bold tabular-nums">
                          <CurrencyDisplay paise={balancePaise} size="sm" />
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      {exp.billAttachmentUrl ? (
                        <button
                          type="button"
                          onClick={() => setPreviewBillUrl(exp.billAttachmentUrl!)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-lg text-2xs font-bold min-h-[36px]"
                        >
                          <Camera className="w-3.5 h-3.5" />
                          <span>View Bill</span>
                        </button>
                      ) : <div />}
                      {balancePaise > 0 && (
                        <button
                          type="button"
                          onClick={() => handleOpenPayment(exp)}
                          className="px-3 py-1.5 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-2xs font-bold min-h-[36px]"
                        >
                          Disburse Payment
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

                      <td className="p-3 font-mono font-bold text-right tabular-nums">
                        <CurrencyDisplay paise={exp.amountPaise} />
                      </td>

                      <td className="p-3 font-mono text-right tabular-nums text-emerald-700 font-semibold">
                        <CurrencyDisplay paise={exp.paidAmountPaise} />
                      </td>

                      <td className="p-3 font-mono text-right tabular-nums font-bold text-amber-700">
                        <CurrencyDisplay paise={balancePaise} />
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
        /* Payments Table */
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          <div className="overflow-x-auto">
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
        /* Worker Advances Ledger */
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
              Total Advances: <CurrencyDisplay paise={totalAdvancesPaise} size="sm" />
            </div>
          </div>

          <div className="overflow-x-auto">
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
                    const worker = workers.find((w) => w.id === adv.workerId);
                    return (
                      <tr key={adv.id} className="hover:bg-neutral-ground">
                        <td className="p-3 font-mono tabular-nums text-neutral-muted">{formatDateIN(adv.date)}</td>
                        <td className="p-3 font-bold text-neutral-text">
                          {worker?.fullName || 'Worker'} ({worker?.workerCode})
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
