import React, { useState } from 'react';
import { Building2, Calendar, MapPin, User, IndianRupee } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { useOperations } from '../../hooks/useOperations';

interface CreateProjectModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateProjectModal: React.FC<CreateProjectModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { addProject } = useOperations();

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [location, setLocation] = useState('');
  const [clientName, setClientName] = useState('');
  const [budgetLakhs, setBudgetLakhs] = useState('250'); // default ₹ 2.50 Cr
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 365 * 86400000).toISOString().split('T')[0]
  );
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a project name');
      return;
    }
    if (!location.trim()) {
      setError('Please enter the site location');
      return;
    }

    const budgetPaise = Math.round((parseFloat(budgetLakhs) || 100) * 100000 * 100);
    const generatedCode = code.trim() || `PRJ-${name.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    try {
      addProject({
        name: name.trim(),
        code: generatedCode,
        location: location.trim(),
        clientName: clientName.trim() || 'Self / Own Project',
        budgetPaise,
        startDate,
        expectedCompletionDate: endDate,
        status: 'in_progress',
      });

      // Reset and close
      setName('');
      setCode('');
      setLocation('');
      setClientName('');
      setBudgetLakhs('250');
      setError(null);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create project');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create New Construction Project"
      subtitle="Instantly provision a new site with standard work packages, muster roll, and material tracking."
      maxWidth="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Project / Site Name *
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                placeholder="e.g. SBB Balaji Heights, Tirupati"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!code) {
                    setCode(`PRJ-${e.target.value.substring(0, 3).toUpperCase()}-01`);
                  }
                }}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl pl-9 pr-3 py-2.5 font-bold text-sm focus:outline-none focus:border-blue-500 min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Project Code (Short Identifier)
            </label>
            <input
              type="text"
              placeholder="e.g. PRJ-TIR-01"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl px-3 py-2.5 font-mono font-bold text-sm focus:outline-none focus:border-blue-500 min-h-[44px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Site Location / City *
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                required
                placeholder="e.g. Alipiri Bypass Road, Tirupati, AP"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl pl-9 pr-3 py-2.5 text-xs font-medium focus:outline-none focus:border-blue-500 min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Client / Property Owner Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="e.g. S. Venkata Ramana / SBB Promoters"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl pl-9 pr-3 py-2.5 text-xs font-medium focus:outline-none focus:border-blue-500 min-h-[44px]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Total Budget (₹ in Lakhs)
            </label>
            <div className="relative">
              <IndianRupee className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="number"
                inputMode="decimal"
                step="1"
                min="1"
                value={budgetLakhs}
                onChange={(e) => setBudgetLakhs(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl pl-9 pr-3 py-2.5 font-mono font-bold text-sm focus:outline-none focus:border-blue-500 min-h-[44px]"
              />
            </div>
            <span className="text-3xs text-neutral-muted mt-1 block font-mono">
              = ₹ {(parseFloat(budgetLakhs) || 0) >= 100 ? `${((parseFloat(budgetLakhs) || 0) / 100).toFixed(2)} Cr` : `${budgetLakhs} Lakhs`}
            </span>
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Start Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl pl-9 pr-3 py-2.5 font-mono text-xs font-semibold focus:outline-none focus:border-blue-500 min-h-[44px]"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Expected Completion
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-neutral-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl pl-9 pr-3 py-2.5 font-mono text-xs font-semibold focus:outline-none focus:border-blue-500 min-h-[44px]"
              />
            </div>
          </div>
        </div>

        <div className="p-3 bg-neutral-ground border border-neutral-border rounded-xl text-xs space-y-1.5">
          <span className="font-bold text-neutral-text block text-2xs uppercase tracking-wider">
            Included by Default with New Project:
          </span>
          <div className="grid grid-cols-2 gap-2 text-2xs text-neutral-muted">
            <div>✓ 8 Standard Work Packages (RCC, Brickwork, MEP, etc.)</div>
            <div>✓ 4 Core Materials (UltraTech Cement, Tata TMT, Sand, Blocks)</div>
            <div>✓ Daily Shift Attendance & Muster Roll Engine</div>
            <div>✓ Real-time Supabase Cloud Backup & Offline Persistence</div>
          </div>
        </div>

        <div className="pt-3 border-t border-neutral-border flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 border border-neutral-border rounded-xl text-xs font-semibold text-neutral-muted hover:bg-neutral-sunk transition-colors min-h-[44px]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-raise transition-all min-h-[44px]"
          >
            Create & Switch to Project
          </button>
        </div>
      </form>
    </Modal>
  );
};
