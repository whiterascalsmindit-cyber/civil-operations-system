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
  Plus,
  LayoutGrid,
  List,
  Camera,
  History,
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
    currentProjectId,
    recordMaterialReceipt,
    recordMaterialConsumption,
    addMaterial,
    runExactCementStockTest,
  } = useOperations();

  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [activeTab, setActiveTab] = useState<'inventory' | 'ledger'>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Modals state
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showConsumptionModal, setShowConsumptionModal] = useState(false);
  const [showAddMaterialModal, setShowAddMaterialModal] = useState(false);
  const [selectedMaterialForAction, setSelectedMaterialForAction] = useState<Material | null>(null);
  const [selectedMaterialForHistory, setSelectedMaterialForHistory] = useState<Material | null>(null);

  // Receipt Form State
  const [receiptQty, setReceiptQty] = useState('');
  const [receiptPriceRupees, setReceiptPriceRupees] = useState('');
  const [supplierName, setSupplierName] = useState('UltraTech Authorized Agency');
  const [invoiceNumber, setInvoiceNumber] = useState('INV-2026-081');
  const [hasChallanPhoto, setHasChallanPhoto] = useState(false);

  // Consumption Form State
  const [consumptionQty, setConsumptionQty] = useState('');
  const [selectedWorkPackageId, setSelectedWorkPackageId] = useState(workPackages[0]?.id || '');
  const [purposeNotes, setPurposeNotes] = useState('RCC Superstructure Column Casting');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Add Material Form State
  const [newMatName, setNewMatName] = useState('');
  const [newMatCategory, setNewMatCategory] = useState('Cement');
  const [newMatUom, setNewMatUom] = useState('Bags');
  const [newMatMinStock, setNewMatMinStock] = useState('50');
  const [newMatUnitPriceRupees, setNewMatUnitPriceRupees] = useState('380');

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
    setHasChallanPhoto(false);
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
        projectId: currentProjectId,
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
        notes: hasChallanPhoto
          ? 'Challan photo attached & verified on site'
          : 'Challan verified and unloaded at site store',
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
        projectId: currentProjectId,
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

  const handleCreateMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMatName.trim()) return;

    addMaterial({
      projectId: currentProjectId,
      categoryId: `cat-${newMatCategory.toLowerCase().replace(/\s+/g, '-')}`,
      categoryName: newMatCategory,
      uom: newMatUom,
      name: newMatName.trim(),
      minStockLevel: parseFloat(newMatMinStock) || 10,
      currentStock: 0,
      avgUnitPricePaise: Math.round((parseFloat(newMatUnitPriceRupees) || 100) * 100),
      isActive: true,
    });

    setNewMatName('');
    setShowAddMaterialModal(false);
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
            onClick={() => setShowAddMaterialModal(true)}
            className="px-3.5 py-2 bg-neutral-surface border border-neutral-border hover:bg-neutral-sunk rounded-tile text-xs font-bold shadow-rest flex items-center gap-1.5 min-h-[44px] whitespace-nowrap"
          >
            <Plus className="w-4 h-4 text-neutral-muted" />
            <span>Add Material</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenReceipt()}
            className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-tile text-xs font-bold shadow-raise flex items-center gap-2 min-h-[44px] whitespace-nowrap"
          >
            <ArrowDownLeft className="w-4 h-4" />
            <span>Receive Material (GRN)</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenConsumption()}
            className="px-3.5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-tile text-xs font-bold shadow-raise flex items-center gap-2 min-h-[44px] whitespace-nowrap"
          >
            <ArrowUpRight className="w-4 h-4" />
            <span>Record Usage</span>
          </button>

          <button
            type="button"
            onClick={runExactCementStockTest}
            className="px-3 py-2 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 rounded-tile text-xs font-bold flex items-center gap-1.5 min-h-[44px] whitespace-nowrap"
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
      <div className="flex items-center justify-between border-b border-neutral-border pb-2 flex-wrap gap-2">
        <div className="flex items-center gap-2">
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

        {activeTab === 'inventory' && (
          <div className="flex items-center bg-neutral-sunk p-1 rounded-xl border border-neutral-border">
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
              title="Dense Table View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        )}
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

          {/* Cards View Mode: Visual Gauges and Quick Site Actions */}
          {viewMode === 'cards' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMaterials.map((m) => {
                let statusTone: 'idle' | 'attention' | 'alert' | 'done' = 'done';
                let statusLabel = 'HEALTHY STOCK';
                let gaugeColor = 'bg-emerald-600';

                if (m.currentStock <= 0) {
                  statusTone = 'alert';
                  statusLabel = 'DEPLETED / OUT';
                  gaugeColor = 'bg-red-600';
                } else if (m.currentStock <= m.minStockLevel) {
                  statusTone = 'attention';
                  statusLabel = 'LOW STOCK';
                  gaugeColor = 'bg-amber-600';
                }

                const capacityTarget = Math.max(m.currentStock, m.minStockLevel * 2);
                const percent = capacityTarget > 0 ? Math.min(100, Math.round((m.currentStock / capacityTarget) * 100)) : 0;
                const itemValuation = Math.round(m.currentStock * m.avgUnitPricePaise);

                return (
                  <div
                    key={m.id}
                    className="p-5 rounded-card border border-neutral-border bg-neutral-surface shadow-rest hover:border-neutral-muted transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-2xs uppercase tracking-wider font-bold text-neutral-muted">
                            {m.categoryName}
                          </span>
                          <h3 className="font-extrabold text-base text-neutral-text mt-0.5">
                            {m.name}
                          </h3>
                        </div>
                        <StatusPill tone={statusTone} label={statusLabel} size="sm" />
                      </div>

                      {/* Big Bold Current Stock Display */}
                      <div className="mt-4 flex items-baseline justify-between">
                        <div>
                          <span className="text-3xl font-extrabold tabular-nums font-mono text-neutral-text">
                            {m.currentStock}
                          </span>
                          <span className="ml-1.5 text-xs font-bold text-neutral-muted">
                            {m.uom} on site
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-2xs text-neutral-muted block">Valuation</span>
                          <CurrencyDisplay paise={itemValuation} size="sm" compact />
                        </div>
                      </div>

                      {/* Visual Stock Gauge Meter */}
                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-2xs text-neutral-muted">
                          <span>Safety Level: {m.minStockLevel} {m.uom}</span>
                          <span className="font-mono">{percent}% of target</span>
                        </div>
                        <div className="w-full bg-neutral-sunk rounded-full h-2 overflow-hidden border border-neutral-border">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${gaugeColor}`}
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>

                      <div className="mt-3 text-2xs text-neutral-muted flex items-center justify-between pt-2 border-t border-neutral-border">
                        <span>Unit Rate:</span>
                        <span className="font-mono font-bold text-neutral-text">
                          <CurrencyDisplay paise={m.avgUnitPricePaise} /> / {m.uom}
                        </span>
                      </div>
                    </div>

                    {/* Touch Friendly Action Buttons */}
                    <div className="mt-4 pt-3 border-t border-neutral-border flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenReceipt(m)}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-rest flex items-center justify-center gap-1.5 min-h-[40px]"
                      >
                        <ArrowDownLeft className="w-4 h-4" />
                        <span>+ Receive</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenConsumption(m)}
                        disabled={m.currentStock <= 0}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all shadow-rest flex items-center justify-center gap-1.5 min-h-[40px] ${
                          m.currentStock > 0
                            ? 'bg-neutral-dark text-white hover:bg-neutral-800'
                            : 'bg-neutral-sunk text-neutral-muted cursor-not-allowed border border-neutral-border'
                        }`}
                      >
                        <ArrowUpRight className="w-4 h-4" />
                        <span>- Consume</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedMaterialForHistory(m)}
                        className="p-2 text-neutral-muted hover:text-neutral-text rounded-lg hover:bg-neutral-sunk min-h-[40px] flex items-center justify-center"
                        title="View Material Movement History"
                      >
                        <History className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* Materials Catalog Dense Table */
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
          )}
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

      {/* Modal 1: Quick Material Receipt (GRN) with Delivery Challan Simulation */}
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

              {/* Delivery Challan Photo Attachment */}
              <div className="p-3 bg-neutral-sunk border border-neutral-border rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-neutral-muted" />
                  <span className="font-semibold text-neutral-text">
                    Delivery Challan Photo:
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setHasChallanPhoto(!hasChallanPhoto)}
                  className={`px-3 py-1 rounded-lg text-2xs font-bold transition-all ${
                    hasChallanPhoto
                      ? 'bg-emerald-600 text-white'
                      : 'bg-white border border-neutral-border text-neutral-muted hover:text-neutral-text'
                  }`}
                >
                  {hasChallanPhoto ? '✓ Challan Attached' : '+ Attach Photo'}
                </button>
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

      {/* Modal 3: Add Custom Material */}
      {showAddMaterialModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-neutral-surface rounded-card border border-neutral-border shadow-lift max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <h3 className="font-extrabold text-base text-neutral-text">Add New Material</h3>
              <button
                onClick={() => setShowAddMaterialModal(false)}
                className="text-neutral-muted hover:text-neutral-text"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateMaterial} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Material Name & Grade
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Binding Wire 18 Gauge"
                  value={newMatName}
                  onChange={(e) => setNewMatName(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-bold text-sm focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Category
                  </label>
                  <select
                    value={newMatCategory}
                    onChange={(e) => setNewMatCategory(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-semibold text-xs focus:outline-none"
                  >
                    <option value="Cement">Cement</option>
                    <option value="Steel/TMT">Steel / TMT</option>
                    <option value="Sand">Sand</option>
                    <option value="Aggregates">Aggregates</option>
                    <option value="Bricks/Blocks">Bricks / Blocks</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Chemicals">Chemicals & Waterproofing</option>
                    <option value="Hardware">Hardware & Consumables</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Unit (UOM)
                  </label>
                  <select
                    value={newMatUom}
                    onChange={(e) => setNewMatUom(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-semibold text-xs focus:outline-none"
                  >
                    <option value="Bags">Bags</option>
                    <option value="MT">Metric Tonnes (MT)</option>
                    <option value="CFT">CFT (Cubic Feet)</option>
                    <option value="Pieces">Pieces</option>
                    <option value="Litres">Litres</option>
                    <option value="Metres">Metres</option>
                    <option value="Kg">Kilograms (Kg)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Safety Min Stock Limit
                  </label>
                  <input
                    type="number"
                    required
                    value={newMatMinStock}
                    onChange={(e) => setNewMatMinStock(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Est. Unit Rate (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={newMatUnitPriceRupees}
                    onChange={(e) => setNewMatUnitPriceRupees(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddMaterialModal(false)}
                  className="px-4 py-2 border border-neutral-border rounded-tile font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-tile font-bold shadow-raise min-h-[44px]"
                >
                  Add to Catalog
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 4: Material Movement History Slide-Over */}
      {selectedMaterialForHistory && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-end p-0">
          <div className="bg-neutral-surface w-full max-w-md h-full shadow-lift p-6 space-y-4 overflow-y-auto animate-fadeIn">
            <div className="flex items-center justify-between border-b border-neutral-border pb-3">
              <div>
                <h3 className="font-extrabold text-base text-neutral-text">
                  Material Stock Ledger
                </h3>
                <p className="text-2xs text-neutral-muted">
                  {selectedMaterialForHistory.name}
                </p>
              </div>
              <button
                onClick={() => setSelectedMaterialForHistory(null)}
                className="text-neutral-muted hover:text-neutral-text p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-neutral-sunk rounded-xl text-xs space-y-1">
              <div className="flex justify-between font-mono">
                <span className="text-neutral-muted">Current Stock:</span>
                <span className="font-bold text-neutral-text text-sm">
                  {selectedMaterialForHistory.currentStock} {selectedMaterialForHistory.uom}
                </span>
              </div>
              <div className="flex justify-between font-mono">
                <span className="text-neutral-muted">Safety Limit:</span>
                <span className="font-bold">
                  {selectedMaterialForHistory.minStockLevel} {selectedMaterialForHistory.uom}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="font-bold text-2xs uppercase tracking-wider text-neutral-muted">
                Transaction History
              </div>
              <div className="space-y-2">
                {stockLedger
                  .filter((l) => l.materialId === selectedMaterialForHistory.id)
                  .map((log) => (
                    <div
                      key={log.id}
                      className="p-3 border border-neutral-border rounded-xl text-xs space-y-1 bg-white"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-neutral-muted text-2xs">
                          {log.transactionDate}
                        </span>
                        <StatusPill
                          tone={log.quantity > 0 ? 'done' : 'active'}
                          label={log.transactionType.toUpperCase()}
                          size="sm"
                        />
                      </div>
                      <div className="flex justify-between font-mono font-bold text-sm">
                        <span className={log.quantity > 0 ? 'text-emerald-700' : 'text-neutral-text'}>
                          {log.quantity > 0 ? `+${log.quantity}` : log.quantity} {selectedMaterialForHistory.uom}
                        </span>
                        <span className="text-neutral-muted">
                          Bal: {log.balanceAfter}
                        </span>
                      </div>
                      {log.notes && (
                        <div className="text-2xs text-neutral-muted">{log.notes}</div>
                      )}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
