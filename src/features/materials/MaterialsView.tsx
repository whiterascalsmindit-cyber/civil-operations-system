import React, { useState, useRef } from 'react';
import {
  Package,
  ArrowDownLeft,
  ArrowUpRight,
  AlertTriangle,
  CheckCircle2,
  Plus,
  LayoutGrid,
  List,
  Camera,
  History,
  FileText,
  Eye,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { StatusPill } from '../../components/shared/StatusPill';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { SearchInput } from '../../components/ui/SearchInput';
import { Modal } from '../../components/ui/Modal';
import { Select } from '../../components/ui/Select';
import { EmptyState } from '../../components/shared/EmptyState';
import { formatDateIN } from '../../lib/dateFormat';
import { Material } from '../../types';

export const MaterialsView: React.FC = () => {
  const {
    materials,
    stockLedger,
    materialReceipts,
    workPackages,
    selectedDate,
    currentProject,
    currentProjectId,
    recordMaterialReceipt,
    recordMaterialConsumption,
    addMaterial,
  } = useOperations();

  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [activeTab, setActiveTab] = useState<'inventory' | 'receipts' | 'ledger'>('inventory');
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Modals state
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showConsumptionModal, setShowConsumptionModal] = useState(false);
  const [showAddMaterialModal, setShowAddMaterialModal] = useState(false);
  const [selectedMaterialForAction, setSelectedMaterialForAction] = useState<Material | null>(null);
  const [selectedMaterialForHistory, setSelectedMaterialForHistory] = useState<Material | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  // File Upload Reference for Challan Photo
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [challanPhotoUrl, setChallanPhotoUrl] = useState<string | null>(null);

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
  const lowStockCount = materials.filter(
    (m) => m.currentStock > 0 && m.currentStock <= m.minStockLevel
  ).length;
  const outOfStockCount = materials.filter((m) => m.currentStock <= 0).length;
  const totalValuationPaise = materials.reduce(
    (sum, m) => sum + Math.round(m.currentStock * m.avgUnitPricePaise),
    0
  );

  // Receipt & Consumption Handlers
  const handleOpenReceipt = (mat?: Material) => {
    const target = mat || materials[0];
    setSelectedMaterialForAction(target);
    setReceiptQty('100');
    setReceiptPriceRupees(target ? (target.avgUnitPricePaise / 100).toString() : '385');
    setChallanPhotoUrl(null);
    setShowReceiptModal(true);
    setErrorMessage(null);
  };

  const handleOpenConsumption = (mat?: Material) => {
    const target = mat || materials[0];
    setSelectedMaterialForAction(target);
    setConsumptionQty('');
    setShowConsumptionModal(true);
    setErrorMessage(null);
  };

  // Photo / Challan File Selection
  const handleChallanFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 8 * 1024 * 1024) {
        setErrorMessage('File size exceeds 8MB. Please choose a smaller image.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        setChallanPhotoUrl(reader.result as string);
        setErrorMessage(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterialForAction) return;

    const qty = parseFloat(receiptQty);
    const unitPrice = Math.round((parseFloat(receiptPriceRupees) || 0) * 100);

    if (qty <= 0 || isNaN(qty)) {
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
        invoiceNumber: invoiceNumber.trim() || undefined,
        invoicePhotoUrl: challanPhotoUrl || undefined,
        receivedBy: 'Site Engineer',
        notes: challanPhotoUrl
          ? `Delivery challan photo attached (${invoiceNumber || 'Gate entry'})`
          : 'Verified & unloaded at site store',
      });
      setShowReceiptModal(false);
      setChallanPhotoUrl(null);
    } catch (err: any) {
      setErrorMessage(err.message);
    }
  };

  const handleSaveConsumption = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMaterialForAction) return;

    const qty = parseFloat(consumptionQty);
    if (qty <= 0 || isNaN(qty)) {
      setErrorMessage('Quantity must be greater than zero');
      return;
    }

    if (qty > selectedMaterialForAction.currentStock) {
      setErrorMessage(
        `Insufficient stock! Requested ${qty} ${selectedMaterialForAction.uom}, but only ${selectedMaterialForAction.currentStock} ${selectedMaterialForAction.uom} available on site.`
      );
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
      setConsumptionQty('');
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
            Audit-grade inventory tracking, gate delivery challans, and real-time stock consumption.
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
            <span>Low Stock Alerts</span>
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

      {/* 3 Main View Tabs: Stock Catalog | Gate Challans & Receipts | Stock Ledger */}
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
            onClick={() => setActiveTab('receipts')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors min-h-[36px] flex items-center gap-1.5 ${
              activeTab === 'receipts'
                ? 'bg-neutral-text text-white shadow-rest'
                : 'text-neutral-muted hover:text-neutral-text hover:bg-neutral-sunk'
            }`}
          >
            <span>Gate Challans & Receipts</span>
            <span className="px-1.5 py-0.2 rounded-full text-3xs font-mono bg-emerald-100 text-emerald-800">
              {materialReceipts.length}
            </span>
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

      {/* Tab 1: Current Material Catalog */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="w-full sm:w-80">
              <SearchInput
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Search materials by name or category..."
                size="sm"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-2xs font-semibold whitespace-nowrap transition-colors min-h-[32px] ${
                    categoryFilter === cat
                      ? 'bg-neutral-text text-white shadow-sm'
                      : 'bg-neutral-sunk text-neutral-muted hover:text-neutral-text hover:bg-neutral-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {filteredMaterials.length === 0 ? (
            <div className="bg-neutral-surface rounded-tile border border-neutral-border p-8 shadow-rest">
              <EmptyState
                icon={Package}
                title="No materials found"
                description="No materials match your current search query or category filter."
                actionLabel="Add Material"
                onAction={() => setShowAddMaterialModal(true)}
              />
            </div>
          ) : viewMode === 'cards' ? (
            /* Cards View */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMaterials.map((mat) => {
                const isOutOfStock = mat.currentStock <= 0;
                const isLowStock = mat.currentStock > 0 && mat.currentStock <= mat.minStockLevel;

                let statusTone: 'idle' | 'active' | 'done' | 'attention' | 'alert' = 'idle';
                let statusLabel = 'HEALTHY';

                if (isOutOfStock) {
                  statusTone = 'alert';
                  statusLabel = 'DEPLETED';
                } else if (isLowStock) {
                  statusTone = 'attention';
                  statusLabel = 'LOW STOCK';
                }

                return (
                  <div
                    key={mat.id}
                    className="p-4 rounded-tile border border-neutral-border bg-neutral-surface shadow-rest flex flex-col justify-between hover:border-neutral-muted transition-all"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-extrabold text-sm text-neutral-text">{mat.name}</div>
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-neutral-sunk border border-neutral-border text-3xs font-bold text-neutral-muted uppercase">
                            {mat.categoryName}
                          </span>
                        </div>
                        <StatusPill tone={statusTone} label={statusLabel} size="sm" />
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2 text-xs p-3 bg-neutral-ground rounded-xl border border-neutral-border">
                        <div>
                          <span className="text-2xs text-neutral-muted uppercase tracking-wider block font-bold">
                            Current Stock
                          </span>
                          <span className="text-lg font-extrabold tabular-nums text-neutral-text">
                            {mat.currentStock}{' '}
                            <span className="text-xs font-semibold text-neutral-muted">
                              {mat.uom}
                            </span>
                          </span>
                          <span className="text-3xs text-neutral-muted block mt-0.5 font-mono">
                            Safety Min: {mat.minStockLevel} {mat.uom}
                          </span>
                        </div>

                        <div>
                          <span className="text-2xs text-neutral-muted uppercase tracking-wider block font-bold">
                            Avg Rate
                          </span>
                          <span className="text-sm font-bold tabular-nums text-neutral-text block mt-1">
                            <CurrencyDisplay paise={mat.avgUnitPricePaise} size="sm" />
                            <span className="text-3xs text-neutral-muted font-normal">
                              {' '}
                              / {mat.uom}
                            </span>
                          </span>
                          <span className="text-3xs text-emerald-700 font-bold block mt-0.5 font-mono">
                            Val: <CurrencyDisplay paise={Math.round(mat.currentStock * mat.avgUnitPricePaise)} compact />
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-neutral-border flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenReceipt(mat)}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-rest flex items-center justify-center gap-1.5 min-h-[40px] transition-all"
                      >
                        <ArrowDownLeft className="w-3.5 h-3.5" />
                        <span>Receive</span>
                      </button>

                      <button
                        type="button"
                        disabled={mat.currentStock <= 0}
                        onClick={() => handleOpenConsumption(mat)}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold shadow-rest flex items-center justify-center gap-1.5 min-h-[40px] transition-all ${
                          mat.currentStock <= 0
                            ? 'bg-neutral-sunk text-neutral-muted border border-neutral-border cursor-not-allowed'
                            : 'bg-neutral-dark hover:bg-neutral-800 text-white'
                        }`}
                      >
                        <ArrowUpRight className="w-3.5 h-3.5" />
                        <span>Consume</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSelectedMaterialForHistory(mat)}
                        className="p-2 text-neutral-muted hover:text-neutral-text rounded-lg hover:bg-neutral-sunk border border-neutral-border min-h-[40px] flex items-center justify-center"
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
            /* Table View */
            <div className="bg-neutral-surface rounded-tile border border-neutral-border shadow-rest overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-neutral-sunk border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                      <th className="p-3">Material Name</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">UOM</th>
                      <th className="p-3 font-mono text-right">Current Stock</th>
                      <th className="p-3 font-mono text-right">Min Stock</th>
                      <th className="p-3 font-mono text-right">Avg Unit Rate</th>
                      <th className="p-3 font-mono text-right">Valuation</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-border">
                    {filteredMaterials.map((mat) => {
                      const isOutOfStock = mat.currentStock <= 0;
                      const isLowStock = mat.currentStock > 0 && mat.currentStock <= mat.minStockLevel;

                      let statusTone: 'idle' | 'active' | 'done' | 'attention' | 'alert' = 'idle';
                      let statusLabel = 'HEALTHY';

                      if (isOutOfStock) {
                        statusTone = 'alert';
                        statusLabel = 'DEPLETED';
                      } else if (isLowStock) {
                        statusTone = 'attention';
                        statusLabel = 'LOW STOCK';
                      }

                      return (
                        <tr key={mat.id} className="hover:bg-neutral-ground transition-colors">
                          <td className="p-3 font-bold text-neutral-text">{mat.name}</td>
                          <td className="p-3 text-neutral-muted">{mat.categoryName}</td>
                          <td className="p-3 font-mono">{mat.uom}</td>
                          <td className="p-3 font-mono font-extrabold text-right tabular-nums text-neutral-text">
                            {mat.currentStock}
                          </td>
                          <td className="p-3 font-mono text-neutral-muted text-right tabular-nums">
                            {mat.minStockLevel}
                          </td>
                          <td className="p-3 font-mono text-right tabular-nums">
                            <CurrencyDisplay paise={mat.avgUnitPricePaise} />
                          </td>
                          <td className="p-3 font-mono font-bold text-right tabular-nums text-emerald-700">
                            <CurrencyDisplay paise={Math.round(mat.currentStock * mat.avgUnitPricePaise)} />
                          </td>
                          <td className="p-3">
                            <StatusPill tone={statusTone} label={statusLabel} size="sm" />
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenReceipt(mat)}
                                className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-2xs font-bold"
                              >
                                + Receive
                              </button>
                              <button
                                type="button"
                                disabled={mat.currentStock <= 0}
                                onClick={() => handleOpenConsumption(mat)}
                                className={`px-2 py-1 rounded text-2xs font-bold ${
                                  mat.currentStock <= 0
                                    ? 'bg-neutral-sunk text-neutral-muted border border-neutral-border cursor-not-allowed'
                                    : 'bg-neutral-dark hover:bg-neutral-800 text-white'
                                }`}
                              >
                                Consume
                              </button>
                              <button
                                type="button"
                                onClick={() => setSelectedMaterialForHistory(mat)}
                                className="p-1 text-neutral-muted hover:text-neutral-text rounded hover:bg-neutral-sunk"
                                title="Ledger"
                              >
                                <History className="w-3.5 h-3.5" />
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
      )}

      {/* Tab 2: Gate Delivery Receipts & Attached Physical Challans */}
      {activeTab === 'receipts' && (
        <div className="bg-neutral-surface rounded-tile border border-neutral-border shadow-rest overflow-hidden">
          <div className="p-4 border-b border-neutral-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-extrabold text-neutral-text">
                Gate Receipts (GRN) & Delivery Challans
              </h2>
              <p className="text-2xs text-neutral-muted mt-0.5">
                Every physical material consignment received at site gate with photo evidence.
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleOpenReceipt()}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-tile text-xs font-bold shadow-raise flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Record New Delivery</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-ground border-b border-neutral-border text-neutral-muted uppercase tracking-wider text-2xs font-bold">
                  <th className="p-3">GRN #</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Material Consignment</th>
                  <th className="p-3 font-mono text-right">Quantity</th>
                  <th className="p-3 font-mono text-right">Unit Rate</th>
                  <th className="p-3 font-mono text-right">Total Valuation</th>
                  <th className="p-3">Supplier & Invoice</th>
                  <th className="p-3 text-center">Physical Challan</th>
                  <th className="p-3">Received By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {materialReceipts.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-neutral-muted">
                      No material consignments recorded yet. Click &quot;Record New Delivery&quot; above.
                    </td>
                  </tr>
                ) : (
                  materialReceipts.map((rec) => (
                    <tr key={rec.id} className="hover:bg-neutral-ground transition-colors">
                      <td className="p-3 font-mono font-bold text-neutral-muted text-2xs">
                        {rec.receiptNumber}
                      </td>
                      <td className="p-3 font-mono tabular-nums text-neutral-muted">
                        {formatDateIN(rec.receiptDate)}
                      </td>
                      <td className="p-3 font-bold text-neutral-text">{rec.materialName}</td>
                      <td className="p-3 font-mono font-extrabold text-right tabular-nums text-emerald-700">
                        +{rec.quantity} {rec.uom}
                      </td>
                      <td className="p-3 font-mono text-right tabular-nums">
                        <CurrencyDisplay paise={rec.unitPricePaise} />
                      </td>
                      <td className="p-3 font-mono font-extrabold text-right tabular-nums text-neutral-text">
                        <CurrencyDisplay paise={rec.totalAmountPaise} />
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-neutral-text">{rec.supplierName}</div>
                        <div className="text-3xs font-mono text-neutral-muted">
                          {rec.invoiceNumber ? `Inv: ${rec.invoiceNumber}` : 'No invoice #'}
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        {rec.invoicePhotoUrl ? (
                          <button
                            type="button"
                            onClick={() => setPreviewImageUrl(rec.invoicePhotoUrl!)}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 hover:bg-blue-100 border border-blue-200 text-blue-700 rounded-lg text-2xs font-bold transition-all"
                            title="Click to view photographed delivery challan"
                          >
                            <Camera className="w-3.5 h-3.5" />
                            <span>View Challan</span>
                          </button>
                        ) : (
                          <span className="text-3xs text-neutral-muted italic">No Photo</span>
                        )}
                      </td>
                      <td className="p-3 text-neutral-muted text-2xs">{rec.receivedBy}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Transactional Stock Ledger */}
      {activeTab === 'ledger' && (
        <div className="bg-neutral-surface rounded-tile border border-neutral-border shadow-rest overflow-hidden">
          <div className="p-4 border-b border-neutral-border flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-neutral-text">
                Transactional Stock Ledger
              </h2>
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
                  <th className="p-3 text-center">Challan</th>
                  <th className="p-3">Recorded By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-border">
                {stockLedger.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="p-8 text-center text-neutral-muted">
                      No stock movements recorded yet. Receive or consume materials above.
                    </td>
                  </tr>
                ) : (
                  stockLedger.map((entry) => {
                    const isAddition = entry.quantity > 0;
                    // Find receipt photo if linked
                    const linkedReceipt = entry.referenceId
                      ? materialReceipts.find((r) => r.id === entry.referenceId)
                      : null;

                    return (
                      <tr key={entry.id} className="hover:bg-neutral-ground">
                        <td className="p-3 font-mono tabular-nums text-neutral-muted">
                          {formatDateIN(entry.transactionDate)}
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
                        <td className="p-3 text-center">
                          {linkedReceipt?.invoicePhotoUrl ? (
                            <button
                              type="button"
                              onClick={() => setPreviewImageUrl(linkedReceipt.invoicePhotoUrl!)}
                              className="p-1 text-blue-600 hover:bg-blue-50 rounded"
                              title="View Attached Challan"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-neutral-border">—</span>
                          )}
                        </td>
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

      {/* Modal 1: Material Receipt (GRN) with Real Challan Attachment & Unlocked Material Selector */}
      <Modal
        isOpen={showReceiptModal && !!selectedMaterialForAction}
        onClose={() => setShowReceiptModal(false)}
        title="Material Receipt (GRN)"
        subtitle="Log incoming physical delivery and attach supplier challan"
        maxWidth="lg"
      >
        {selectedMaterialForAction && (
          <div className="space-y-4">
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSaveReceipt} className="space-y-3.5 text-xs">
              {/* Unlocked Material Selection Dropdown */}
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Select Material to Receive
                </label>
                <Select
                  value={selectedMaterialForAction.id}
                  onChange={(val) => {
                    const mat = materials.find((m) => m.id === val);
                    if (mat) {
                      setSelectedMaterialForAction(mat);
                      setReceiptPriceRupees((mat.avgUnitPricePaise / 100).toString());
                      setErrorMessage(null);
                    }
                  }}
                  options={materials.map((m) => ({
                    value: m.id,
                    label: `${m.name} (${m.categoryName}) — Current Stock: ${m.currentStock} ${m.uom}`,
                  }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Quantity Delivered ({selectedMaterialForAction.uom})
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    required
                    placeholder="e.g. 100"
                    value={receiptQty}
                    onChange={(e) => setReceiptQty(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500 min-h-[44px]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                    Unit Price (₹ / {selectedMaterialForAction.uom})
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    required
                    value={receiptPriceRupees}
                    onChange={(e) => setReceiptPriceRupees(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-emerald-500 min-h-[44px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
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
                    placeholder="e.g. CH-9821 or INV-081"
                    value={invoiceNumber}
                    onChange={(e) => setInvoiceNumber(e.target.value)}
                    className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Real Delivery Challan Photo Upload & Camera Attachment */}
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Physical Delivery Challan / Gate Slip Photo
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={handleChallanFileChange}
                />

                {challanPhotoUrl ? (
                  <div className="p-3 bg-emerald-50/60 border border-emerald-200 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setPreviewImageUrl(challanPhotoUrl)}
                        className="relative group rounded-lg overflow-hidden border border-emerald-300 w-14 h-14 flex-shrink-0 bg-white shadow-sm"
                        title="Click to view full image"
                      >
                        <img
                          src={challanPhotoUrl}
                          alt="Delivery Challan Preview"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                          <Eye className="w-4 h-4" />
                        </div>
                      </button>

                      <div>
                        <div className="font-bold text-emerald-900 text-xs flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                          <span>Challan Image Attached</span>
                        </div>
                        <div className="text-3xs text-emerald-700 mt-0.5">
                          Stored securely for gate audit verification. Click thumbnail to inspect.
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-2.5 py-1 text-2xs font-bold text-emerald-800 bg-white border border-emerald-200 hover:bg-emerald-100 rounded-lg shadow-sm"
                      >
                        Retake / Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => setChallanPhotoUrl(null)}
                        className="p-1 text-rose-600 hover:bg-rose-50 rounded-lg border border-rose-200"
                        title="Remove attached photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-neutral-border hover:border-neutral-muted bg-neutral-sunk/40 hover:bg-neutral-sunk rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5"
                  >
                    <div className="w-9 h-9 rounded-full bg-white border border-neutral-border flex items-center justify-center text-neutral-muted shadow-sm">
                      <Camera className="w-4 h-4 text-emerald-600" />
                    </div>
                    <div className="text-xs font-bold text-neutral-text">
                      Snap or Upload Gate Delivery Challan
                    </div>
                    <div className="text-3xs text-neutral-muted">
                      Attach photo of the supplier delivery challan signed by site gatekeeper (JPG, PNG)
                    </div>
                  </div>
                )}
              </div>

              {/* Total Delivery Valuation */}
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs">
                <span className="font-semibold text-emerald-900">Total Consignment Valuation:</span>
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
        )}
      </Modal>

      {/* Modal 2: Record Material Consumption with Unlocked Material Selection */}
      <Modal
        isOpen={showConsumptionModal && !!selectedMaterialForAction}
        onClose={() => setShowConsumptionModal(false)}
        title="Record Material Consumption"
        subtitle="Deduct stock consumed on site against structural elements"
        maxWidth="lg"
      >
        {selectedMaterialForAction && (
          <div className="space-y-4">
            {errorMessage && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs font-semibold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSaveConsumption} className="space-y-3.5 text-xs">
              {/* Unlocked Material Selection Dropdown */}
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Select Material to Consume
                </label>
                <Select
                  value={selectedMaterialForAction.id}
                  onChange={(val) => {
                    const mat = materials.find((m) => m.id === val);
                    if (mat) {
                      setSelectedMaterialForAction(mat);
                      setErrorMessage(null);
                    }
                  }}
                  options={materials.map((m) => ({
                    value: m.id,
                    label: `${m.name} — Available: ${m.currentStock} ${m.uom}`,
                  }))}
                />
              </div>

              {/* Live Stock Status Indicator */}
              <div className="p-3 bg-neutral-sunk border border-neutral-border rounded-xl flex items-center justify-between">
                <div>
                  <div className="font-bold text-neutral-text">
                    {selectedMaterialForAction.name} ({selectedMaterialForAction.categoryName})
                  </div>
                  <div className="text-2xs text-neutral-muted mt-0.5">
                    Available Stock on Site:{' '}
                    <span className="font-mono font-bold text-neutral-text">
                      {selectedMaterialForAction.currentStock} {selectedMaterialForAction.uom}
                    </span>
                  </div>
                </div>
                {selectedMaterialForAction.currentStock <= 0 ? (
                  <span className="px-2 py-0.5 rounded text-3xs font-bold uppercase bg-red-100 text-red-800">
                    Depleted
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-3xs font-bold uppercase bg-emerald-100 text-emerald-800">
                    Available
                  </span>
                )}
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Quantity to Consume ({selectedMaterialForAction.uom})
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  required
                  placeholder={`Max: ${selectedMaterialForAction.currentStock}`}
                  value={consumptionQty}
                  onChange={(e) => setConsumptionQty(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-sm focus:outline-none focus:border-neutral-dark min-h-[44px]"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Target Work Package / Structural Element
                </label>
                <Select
                  value={selectedWorkPackageId}
                  onChange={(val) => setSelectedWorkPackageId(val)}
                  options={workPackages.map((wp) => ({
                    value: wp.id,
                    label: wp.name,
                  }))}
                  placeholder="Select Work Package"
                />
              </div>

              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Activity Notes & Grid Location
                </label>
                <input
                  type="text"
                  placeholder="e.g. RCC Column Casting Grid A1-D4, 2nd Floor"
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
                  disabled={selectedMaterialForAction.currentStock <= 0}
                  className={`px-5 py-2 rounded-tile font-bold shadow-raise min-h-[44px] ${
                    selectedMaterialForAction.currentStock <= 0
                      ? 'bg-neutral-sunk text-neutral-muted cursor-not-allowed border border-neutral-border'
                      : 'bg-neutral-dark hover:bg-neutral-800 text-white'
                  }`}
                >
                  Commit Consumption
                </button>
              </div>
            </form>
          </div>
        )}
      </Modal>

      {/* Modal 3: Add Custom Material */}
      <Modal
        isOpen={showAddMaterialModal}
        onClose={() => setShowAddMaterialModal(false)}
        title="Add New Material"
        subtitle="Register custom stock item to project catalog"
        maxWidth="md"
      >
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
              <Select
                value={newMatCategory}
                onChange={(val) => setNewMatCategory(val)}
                options={[
                  { value: 'Cement', label: 'Cement' },
                  { value: 'Steel/TMT', label: 'Steel / TMT' },
                  { value: 'Sand', label: 'Sand' },
                  { value: 'Aggregates', label: 'Aggregates' },
                  { value: 'Bricks/Blocks', label: 'Bricks / Blocks' },
                  { value: 'Electrical', label: 'Electrical' },
                  { value: 'Plumbing', label: 'Plumbing' },
                  { value: 'Chemicals', label: 'Chemicals & Waterproofing' },
                  { value: 'Hardware', label: 'Hardware & Consumables' },
                ]}
                placeholder="Category"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Unit (UOM)
              </label>
              <Select
                value={newMatUom}
                onChange={(val) => setNewMatUom(val)}
                options={[
                  { value: 'Bags', label: 'Bags' },
                  { value: 'MT', label: 'Metric Tonnes (MT)' },
                  { value: 'CFT', label: 'CFT (Cubic Feet)' },
                  { value: 'Pieces', label: 'Pieces' },
                  { value: 'Litres', label: 'Litres' },
                  { value: 'Metres', label: 'Metres' },
                  { value: 'Kg', label: 'Kilograms (Kg)' },
                ]}
                placeholder="Unit"
              />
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
      </Modal>

      {/* Modal 4: Material Movement History */}
      <Modal
        isOpen={!!selectedMaterialForHistory}
        onClose={() => setSelectedMaterialForHistory(null)}
        title="Material Stock Ledger"
        subtitle={
          selectedMaterialForHistory
            ? `${selectedMaterialForHistory.name} (${selectedMaterialForHistory.categoryName})`
            : undefined
        }
        maxWidth="lg"
      >
        {selectedMaterialForHistory && (
          <div className="space-y-4">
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
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {stockLedger
                  .filter((l) => l.materialId === selectedMaterialForHistory.id)
                  .map((log) => (
                    <div
                      key={log.id}
                      className="p-3 border border-neutral-border rounded-xl text-xs space-y-1 bg-white"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-mono text-neutral-muted text-2xs">
                          {formatDateIN(log.transactionDate)}
                        </span>
                        <StatusPill
                          tone={log.quantity > 0 ? 'done' : 'active'}
                          label={log.transactionType.toUpperCase()}
                          size="sm"
                        />
                      </div>
                      <div className="flex justify-between font-mono font-bold text-sm">
                        <span
                          className={log.quantity > 0 ? 'text-emerald-700' : 'text-neutral-text'}
                        >
                          {log.quantity > 0 ? `+${log.quantity}` : log.quantity}{' '}
                          {selectedMaterialForHistory.uom}
                        </span>
                        <span className="text-neutral-muted">Bal: {log.balanceAfter}</span>
                      </div>
                      {log.notes && <div className="text-2xs text-neutral-muted">{log.notes}</div>}
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Modal 5: Delivery Challan Document Lightbox Preview */}
      <Modal
        isOpen={!!previewImageUrl}
        onClose={() => setPreviewImageUrl(null)}
        title="Physical Delivery Challan Document"
        subtitle="Gate consignment delivery slip & weighbridge evidence"
        maxWidth="lg"
      >
        <div className="space-y-3">
          <div className="max-h-[70vh] overflow-auto rounded-xl border border-neutral-border bg-neutral-ground p-3 flex items-center justify-center">
            {previewImageUrl && (
              <img
                src={previewImageUrl}
                alt="Delivery Challan Document"
                className="max-h-[65vh] w-auto object-contain rounded-lg shadow-md"
              />
            )}
          </div>
          <div className="flex justify-between items-center pt-2">
            <span className="text-2xs text-neutral-muted">
              Signed and stamped physical consignment document
            </span>
            <button
              type="button"
              onClick={() => setPreviewImageUrl(null)}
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
