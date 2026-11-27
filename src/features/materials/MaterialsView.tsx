import React, { useState } from 'react';
import {
  Package,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  Search,
  PlayCircle,
  Truck,
  CheckCircle2,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { StatusPill } from '../../components/shared/StatusPill';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { Material } from '../../types';

export const MaterialsView: React.FC = () => {
  const {
    materials,
    stockLedger,
    workPackages,
    selectedDate,
    currentProject,
    recordMaterialReceipt,
    recordMaterialConsumption,
    runExactCementStockTest,
  } = useOperations();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showConsumptionModal, setShowConsumptionModal] = useState(false);
  const [selectedMaterialForAction, setSelectedMaterialForAction] = useState<Material | null>(null);
  const [activeTab, setActiveTab] = useState<'inventory' | 'ledger'>('inventory');

  // Receipt Form State
  const [receiptQty, setReceiptQty] = useState('');
  const [receiptPriceRupees, setReceiptPriceRupees] = useState('');
  const [supplierName, setSupplierName] = useState('UltraTech Authorized Agency');
  const [invoiceNumber, setInvoiceNumber] = useState('INV-2026-081');

  // Consumption Form State
  const [consumptionQty, setConsumptionQty] = useState('');
  const [selectedWorkPackageId, setSelectedWorkPackageId] = useState(workPackages[0]?.id || '');
  const [purposeNotes, setPurposeNotes] = useState('RCC Superstructure Column Casting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const categories = ['ALL', ...Array.from(new Set(materials.map((m) => m.categoryName)))];

  const filteredMaterials = materials.filter((m) => {
    const matchesSearch =
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.categoryName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = categoryFilter === 'ALL' || m.categoryName === categoryFilter;
    return matchesSearch && matchesCat;
  });

  // KPI Calculations
  const totalItems = materials.length;
  const lowStockCount = materials.filter((m) => m.currentStock > 0 && m.currentStock <= m.minStockLevel).length;
  const outOfStockCount = materials.filter((m) => m.currentStock <= 0).length;
  const totalValuationPaise = materials.reduce(
    (sum, m) => sum + Math.round(m.currentStock * m.avgUnitPricePaise),
    0
  );

  // Quick Action Handlers
  const handleOpenReceipt = (mat?: Material) => {
    const target = mat || materials[0];
    setSelectedMaterialForAction(target);
    setReceiptQty('100');
    setReceiptPriceRupees((target.avgUnitPricePaise / 100).toString());
    setShowReceiptModal(true);
    setErrorMessage(null);
  };

  const handleOpenConsumption = (mat?: Material) => {
    const target = mat || materials[0];
    setSelectedMaterialForAction(target);
    setConsumptionQty('35');
    setShowConsumptionModal(true);
    setErrorMessage(null);
  };

  const handleSaveReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterialForAction) return;

    const qty = parseFloat(receiptQty);
    const unitPrice = Math.round((parseFloat(receiptPriceRupees) || 0) * 100);

    if (qty <= 0) {
      setErrorMessage('Quantity must be greater than zero');
      return;
    }

    try {
      recordMaterialReceipt({
        projectId: currentProject?.id || 'prj-blr-01',
        supplierId: 'sup-gen',
        supplierName: supplierName.trim() || 'General Supplier',
        materialId: selectedMaterialForAction.id,
        materialName: selectedMaterialForAction.name,
        quantity: qty,
        uom: selectedMaterialForAction.uom,
        unitPricePaise: unitPrice,
        totalAmountPaise: Math.round(qty * unitPrice),
        receiptDate: selectedDate,
        invoiceNumber,
        receivedBy: 'Site Engineer',
        notes: 'Challan verified and unloaded at site store',
      });
      setShowReceiptModal(false);
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  const handleSaveConsumption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterialForAction) return;

    const qty = parseFloat(consumptionQty);
    if (qty <= 0) {
      setErrorMessage('Quantity must be greater than zero');
      return;
    }

    const wp = workPackages.find((w) => w.id === selectedWorkPackageId);

    try {
      recordMaterialConsumption({
        projectId: currentProject?.id || 'prj-blr-01',
        materialId: selectedMaterialForAction.id,
        materialName: selectedMaterialForAction.name,
        workPackageId: wp?.id,
        workPackageName: wp?.name || 'RCC Column Works',
        quantity: qty,
        uom: selectedMaterialForAction.uom,
        consumptionDate: selectedDate,
        recordedBy: 'Site Supervisor',
        purposeNotes,
      });
      setShowConsumptionModal(false);
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-text">
              Materials & Stock Ledger
            </h1>
            <span className="text-xs bg-neutral-sunk border border-neutral-border px-2.5 py-0.5 rounded-md font-semibold text-neutral-muted whitespace-nowrap">
              {currentProject?.code}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-muted mt-0.5">
            Audit-grade inventory tracking, non-negative stock validation, and GRN material receipts.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => handleOpenReceipt()}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-tile text-xs font-bold shadow-raise flex items-center gap-2 min-h-[44px]"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Receive Material (GRN)</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenConsumption()}
            className="px-3.5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-tile text-xs font-bold shadow-raise flex items-center gap-2 min-h-[44px]"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Record Consumption</span>
          </button>

          <button
            type="button"
            onClick={runExactCementStockTest}
            className="px-3 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-tile text-xs font-bold flex items-center gap-1.5 min-h-[44px]"
            title="Execute 100 - 35 = 65 Cement Stock Verification"
          >
            <PlayCircle className="w-4 h-4" />
            <span>Test 100-35=65</span>
          </button>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center justify-between">
            <span>Tracked Materials</span>
            <Package className="w-4 h-4 text-neutral-muted" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-neutral-text">
            {totalItems}
          </div>
          <div className="text-2xs text-neutral-muted mt-1">In site catalog</div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-tone-attention-text flex items-center justify-between">
            <span>Low Stock Alert</span>
            <AlertTriangle className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-amber-700">
            {lowStockCount}
          </div>
          <div className="text-2xs text-neutral-muted mt-1">At or below safety limit</div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-tone-alert-text flex items-center justify-between">
            <span>Depleted / Out of Stock</span>
            <AlertTriangle className="w-4 h-4 text-red-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold tabular-nums text-red-700">
            {outOfStockCount}
          </div>
          <div className="text-2xs text-neutral-muted mt-1">Requires immediate purchase</div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center justify-between">
            <span>Inventory Valuation</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-extrabold tabular-nums text-neutral-text">
            <CurrencyDisplay paise={totalValuationPaise} compact />
          </div>
          <div className="text-2xs text-neutral-muted mt-1">Weighted average cost</div>
        </div>
      </div>

      {/* View Switcher: Current Stock Catalog vs Auditable Stock Ledger */}
      <div className="flex items-center gap-2 border-b border-neutral-border pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('inventory')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeTab === 'inventory'
              ? 'bg-neutral-text text-white shadow-rest'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Material Stock Catalog
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('ledger')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] ${
            activeTab === 'ledger'
              ? 'bg-neutral-text text-white shadow-rest'
              : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
          }`}
        >
          Transactional Stock Ledger ({stockLedger.length})
        </button>
      </div>

      {activeTab === 'inventory' ? (
        <div className="space-y-4">
          {/* Search & Categories Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search material by name or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl pl-9 pr-3 py-2 text-xs font-medium text-neutral-text focus:outline-none focus:border-blue-500 shadow-rest"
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
                      : 'bg-neutral-surface border border-neutral-border text-neutral-muted hover:text-neutral-text'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Materials Catalog Table */}
          <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-neutral-sunk border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                    <th className="p-3">Material Name</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Unit (UOM)</th>
                    <th className="p-3 font-mono">Current Stock</th>
                    <th className="p-3 font-mono">Safety Limit</th>
                    <th className="p-3">Health Status</th>
                    <th className="p-3 font-mono">Avg Unit Price</th>
                    <th className="p-3 text-right">Stock Valuation</th>
                    <th className="p-3 text-center">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-border">
                  {filteredMaterials.map((m) => {
                    let statusTone: 'idle' | 'attention' | 'alert' | 'done' = 'done';
                    let statusLabel = 'HEALTHY STOCK';

                    if (m.currentStock <= 0) {
                      statusTone = 'alert';
                      statusLabel = 'DEPLETED / OUT';
                    } else if (m.currentStock <= m.minStockLevel) {
                      statusTone = 'attention';
                      statusLabel = 'LOW STOCK';
                    }

                    const itemValuation = Math.round(m.currentStock * m.avgUnitPricePaise);

                    return (
                      <tr key={m.id} className="hover:bg-neutral-ground transition-colors">
                        <td className="p-3">
                          <div className="font-bold text-neutral-text text-sm">{m.name}</div>
                        </td>

                        <td className="p-3">
                          <span className="inline-block px-2.5 py-0.5 rounded-md bg-neutral-sunk border border-neutral-border text-2xs font-semibold text-neutral-text">
                            {m.categoryName}
                          </span>
                        </td>

                        <td className="p-3 font-semibold text-neutral-muted">{m.uom}</td>

                        <td className="p-3 font-mono font-extrabold text-sm tabular-nums text-neutral-text">
                          {m.currentStock} {m.uom}
                        </td>

                        <td className="p-3 font-mono text-neutral-muted tabular-nums">
                          {m.minStockLevel} {m.uom}
                        </td>

                        <td className="p-3">
                          <StatusPill tone={statusTone} label={statusLabel} size="sm" />
                        </td>

                        <td className="p-3 font-mono tabular-nums">
                          <CurrencyDisplay paise={m.avgUnitPricePaise} />
                        </td>

                        <td className="p-3 text-right font-mono tabular-nums font-bold">
                          <CurrencyDisplay paise={itemValuation} />
                        </td>

                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenReceipt(m)}
                              className="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 rounded-lg text-2xs font-bold transition-colors min-h-[32px]"
                              title="Receive stock delivery"
                            >
                              + Receive
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenConsumption(m)}
                              className="px-2.5 py-1 bg-neutral-sunk text-neutral-text hover:bg-neutral-200 border border-neutral-border rounded-lg text-2xs font-bold transition-colors min-h-[32px]"
                              title="Record site usage"
                            >
                              - Use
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
        </div>
      ) : (
        /* Transactional Stock Ledger Table */
        <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-rest overflow-hidden">
          <div className="p-4 border-b border-neutral-border bg-neutral-sunk flex items-center justify-between">
            <div>
              <div className="font-bold text-xs uppercase tracking-wider text-neutral-muted">
                Immutable Stock Ledger
              </div>
              <p className="text-2xs text-neutral-muted mt-0.5">
                Every stock addition, consumption, and return recorded chronologically.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-ground border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                  <th className="p-3">Date</th>
                  <th className="p-3">Material</th>
                  <th className="p-3">Type</th>
                  <th className="p-3 font-mono text-right">Quantity</th>
                  <th className="p-3 font-mono text-right">Balance After</th>
                  <th className="p-3">Reference / Notes</th>
                  <th className="p-3">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {stockLedger.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-neutral-muted">
                      No stock movements recorded yet. Receive or consume materials above.
                    </td>
                  </tr>
                ) : (
                  stockLedger.map((entry) => {
                    const isAddition = entry.quantity > 0;
                    return (
                      <tr key={entry.id} className="hover:bg-neutral-ground">
                        <td className="p-3 font-mono tabular-nums text-neutral-muted">
                          {entry.transactionDate}
                        </td>
                        <td className="p-3 font-bold text-neutral-text">{entry.materialName}</td>
                        <td className="p-3">
                          <StatusPill
                            tone={isAddition ? 'done' : 'active'}
                            label={entry.transactionType.toUpperCase()}
                            size="sm"
                          />
                        </td>
                        <td
                          className={`p-3 font-mono font-bold text-right tabular-nums ${
                            isAddition ? 'text-emerald-700' : 'text-neutral-text'
                          }`}
                        >
                          {isAddition ? `+${entry.quantity}` : entry.quantity}
                        </td>
                        <td className="p-3 font-mono font-extrabold text-right tabular-nums text-neutral-text">
                          {entry.balanceAfter}
                        </td>
                        <td className="p-3 text-neutral-muted">{entry.notes || '—'}</td>
                        <td className="p-3 text-neutral-muted">{entry.recordedBy}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal 1: Quick Material Receipt (GRN) */}
      {showReceiptModal && selectedMaterialForAction && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-lift max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-extrabold text-base text-neutral-text">
                  Material Receipt (GRN)
                </h3>
              </div>
              <button
                onClick={() => setShowReceiptModal(false)}
                className="text-neutral-muted hover:text-neutral-text p-1"
              >
                ✕
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSaveReceipt} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Selected Material
                </label>
                <div className="p-2.5 bg-neutral-sunk border border-neutral-border rounded-xl font-bold text-neutral-text">
                  {selectedMaterialForAction.name} ({selectedMaterialForAction.uom})
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Quantity Delivered ({selectedMaterialForAction.uom})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={receiptQty}
                    onChange={(e) => setReceiptQty(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Unit Price (₹ / {selectedMaterialForAction.uom})
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={receiptPriceRupees}
                    onChange={(e) => setReceiptPriceRupees(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Supplier / Vendor Name
                </label>
                <input
                  type="text"
                  required
                  value={supplierName}
                  onChange={(e) => setSupplierName(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-medium text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Delivery Challan / Invoice #
                </label>
                <input
                  type="text"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono text-xs focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-900">Total Delivery Valuation:</span>
                <span className="font-mono font-extrabold text-sm text-emerald-900">
                  <CurrencyDisplay
                    paise={Math.round(
                      (parseFloat(receiptQty) || 0) * (parseFloat(receiptPriceRupees) || 0) * 100
                    )}
                  />
                </span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowReceiptModal(false)}
                  className="px-4 py-2 border border-neutral-border rounded-tile font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-tile font-bold shadow-raise min-h-[44px]"
                >
                  Save Material Receipt (GRN)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Record Material Consumption */}
      {showConsumptionModal && selectedMaterialForAction && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-lift max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <div className="flex items-center gap-2">
                <ArrowUpRight className="w-5 h-5 text-neutral-dark" />
                <h3 className="font-extrabold text-base text-neutral-text">
                  Record Material Consumption
                </h3>
              </div>
              <button
                onClick={() => setShowConsumptionModal(false)}
                className="text-neutral-muted hover:text-neutral-text p-1"
              >
                ✕
              </button>
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSaveConsumption} className="space-y-3.5 text-xs">
              <div className="p-3 bg-neutral-sunk border border-neutral-border rounded-xl flex items-center justify-between">
                <div>
                  <div className="font-bold text-neutral-text">
                    {selectedMaterialForAction.name}
                  </div>
                  <div className="text-2xs text-neutral-muted">
                    Available Stock on Site:{' '}
                    <span className="font-mono font-bold text-neutral-text">
                      {selectedMaterialForAction.currentStock} {selectedMaterialForAction.uom}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Quantity to Consume ({selectedMaterialForAction.uom})
                </label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={consumptionQty}
                  onChange={(e) => setConsumptionQty(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-neutral-dark"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Target Work Package / Structural Element
                </label>
                <select
                  value={selectedWorkPackageId}
                  onChange={(e) => setSelectedWorkPackageId(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-semibold text-xs focus:outline-none"
                >
                  {workPackages.map((wp) => (
                    <option key={wp.id} value={wp.id}>
                      {wp.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Activity Notes & Grid Location
                </label>
                <input
                  type="text"
                  value={purposeNotes}
                  onChange={(e) => setPurposeNotes(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-medium text-xs focus:outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowConsumptionModal(false)}
                  className="px-4 py-2 border border-neutral-border rounded-tile font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-tile font-bold shadow-raise min-h-[44px]"
                >
                  Commit Consumption
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
