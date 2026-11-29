import React, { useState } from 'react';
import {
  Building2,
  TrendingUp,
  Clock,
  Layers,
  Plus,
  Trash2,
  Edit,
} from 'lucide-react';
import { useOperations } from '../../hooks/useOperations';
import { StatusPill } from '../../components/shared/StatusPill';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';
import { Modal } from '../../components/ui/Modal';
import { ConfirmationModal } from '../../components/ui/ConfirmationModal';
import { CreateProjectModal } from '../../components/shared/CreateProjectModal';
import { formatDateIN } from '../../lib/dateFormat';
import { Project } from '../../types';

interface WorkPackageProgress {
  name: string;
  pct: number;
  status: 'not_started' | 'in_progress' | 'completed';
  assignedContractor: string;
}

export const ProjectsView: React.FC = () => {
  const {
    projects,
    currentProjectId,
    setCurrentProject,
    expenses,
    workers,
    materials,
    addWorkPackage,
    updateProject,
    deleteProject,
    addToast,
  } = useOperations();

  const [packages, setPackages] = useState<WorkPackageProgress[]>([
    { name: 'Excavation & Earthwork', pct: 100, status: 'completed', assignedContractor: 'Sri Balaji Earthmovers' },
    { name: 'Substructure & Foundation (PCC)', pct: 100, status: 'completed', assignedContractor: 'Direct Labour' },
    { name: 'RCC Superstructure & Columns', pct: 65, status: 'in_progress', assignedContractor: 'Krishna Precast' },
    { name: 'Blockwork & Masonry', pct: 40, status: 'in_progress', assignedContractor: 'Murugan Masonry' },
    { name: 'Internal & External Plastering', pct: 15, status: 'in_progress', assignedContractor: 'Murugan Masonry' },
    { name: 'Electrical & Plumbing Rough-in', pct: 20, status: 'in_progress', assignedContractor: 'Apex MEP Solutions' },
    { name: 'Flooring & Tiling', pct: 0, status: 'not_started', assignedContractor: 'Venkateshwara Tiles' },
    { name: 'Painting & Finishing', pct: 0, status: 'not_started', assignedContractor: 'Asian Paints Pro' },
  ]);

  const [showAddPackageModal, setShowAddPackageModal] = useState(false);
  const [showAddProjectModal, setShowAddProjectModal] = useState(false);
  const [newPackageName, setNewPackageName] = useState('');
  const [newPackageContractor, setNewPackageContractor] = useState('Direct Labour');

  // Project Delete & Edit State
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);
  const [projectToEdit, setProjectToEdit] = useState<Project | null>(null);
  const [editName, setEditName] = useState('');
  const [editCode, setEditCode] = useState('');
  const [editClient, setEditClient] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editBudgetRupees, setEditBudgetRupees] = useState('');

  const openEditModal = (p: Project, e: React.MouseEvent) => {
    e.stopPropagation();
    setProjectToEdit(p);
    setEditName(p.name);
    setEditCode(p.code);
    setEditClient(p.clientName);
    setEditLocation(p.location);
    setEditBudgetRupees(Math.round(p.budgetPaise / 100).toString());
  };

  const handleSaveProjectEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectToEdit) return;

    const budgetRupees = parseFloat(editBudgetRupees) || 0;
    const budgetPaise = Math.round(budgetRupees * 100);

    const updated = updateProject(projectToEdit.id, {
      name: editName.trim() || projectToEdit.name,
      code: editCode.trim().toUpperCase() || projectToEdit.code,
      clientName: editClient.trim() || projectToEdit.clientName,
      location: editLocation.trim() || projectToEdit.location,
      budgetPaise: budgetPaise > 0 ? budgetPaise : projectToEdit.budgetPaise,
    });

    if (updated) {
      addToast({
        type: 'success',
        title: 'Project Updated',
        message: `Saved changes to project ${updated.name}`,
      });
      setProjectToEdit(null);
    }
  };

  const handleDeleteProject = () => {
    if (!projectToDelete) return;
    if (projects.length <= 1) {
      addToast({
        type: 'error',
        title: 'Action Blocked',
        message: 'Cannot delete the only project. At least one site must remain active.',
      });
      setProjectToDelete(null);
      return;
    }

    const targetName = projectToDelete.name;
    const success = deleteProject(projectToDelete.id);
    if (success) {
      addToast({
        type: 'success',
        title: 'Project Deleted',
        message: `Project ${targetName} was deleted. Switched active site.`,
      });
    } else {
      addToast({
        type: 'error',
        title: 'Delete Failed',
        message: 'Could not delete project.',
      });
    }
    setProjectToDelete(null);
  };

  const handleAddPackage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPackageName.trim()) return;
    addWorkPackage(newPackageName.trim());
    setPackages((prev) => [
      ...prev,
      {
        name: newPackageName.trim(),
        pct: 0,
        status: 'not_started',
        assignedContractor: newPackageContractor.trim() || 'Direct Labour',
      },
    ]);
    addToast({
      type: 'success',
      title: 'Work Package Created',
      message: `Added work package: ${newPackageName.trim()}`,
    });
    setNewPackageName('');
    setShowAddPackageModal(false);
  };

  const currentProject = projects.find((p) => p.id === currentProjectId) || projects[0] || {
    id: 'prj-default',
    name: 'SBB Construction Site',
    code: 'SBB-01',
    clientName: 'SBB Constructions',
    location: 'Bangalore, India',
    startDate: '2026-01-01',
    budgetPaise: 3500000000,
    isActive: true,
    companyId: 'comp-01',
  };

  // Incurred expenses for this project
  const totalIncurredPaise = expenses.reduce((sum, e) => sum + e.amountPaise, 0);
  const budgetUtilizationPct = Math.min(
    100,
    Math.round((totalIncurredPaise / (currentProject.budgetPaise || 1)) * 100)
  );

  const overallCompletionPct =
    packages.length > 0
      ? Math.round(packages.reduce((sum, p) => sum + p.pct, 0) / packages.length)
      : 0;

  const handleUpdateProgress = (index: number, newPct: number) => {
    const clamped = Math.max(0, Math.min(100, newPct));
    setPackages((prev) => {
      const copy = [...prev];
      copy[index] = {
        ...copy[index],
        pct: clamped,
        status: clamped === 100 ? 'completed' : clamped > 0 ? 'in_progress' : 'not_started',
      };
      return copy;
    });
    addToast({
      type: 'info',
      title: 'Package Progress Updated',
      message: `Updated ${packages[index].name} progress to ${clamped}%`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="eyebrow">Portfolio Hierarchy</div>
          <h1 className="font-sans font-bold text-2xl sm:text-3xl text-neutral-900 tracking-tight mt-0.5">
            Projects & Work Packages
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            Operational project hierarchy: Organization → Project → Work Package → Site Activity.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddProjectModal(true)}
            className="btn-primary min-h-[44px] flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Project</span>
          </button>
          <span className="text-xs font-semibold text-brand-800 bg-brand-50 px-3 py-2 rounded-btn border border-brand-200/80 shadow-xs min-h-[44px] flex items-center">
            Active: {currentProject.name}
          </span>
        </div>
      </div>

      {/* Projects Selection Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {projects.map((p) => {
          const isSelected = p.id === currentProjectId;
          return (
            <div
              key={p.id}
              onClick={() => setCurrentProject(p.id)}
              className={`p-5 rounded-card border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-neutral-surface border-blue-500 shadow-raise ring-2 ring-blue-500/20'
                  : 'bg-neutral-surface border-neutral-border hover:border-neutral-muted shadow-rest'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-neutral-sunk border border-neutral-border">
                      {p.code}
                    </span>
                    <StatusPill
                      tone={isSelected ? 'active' : 'idle'}
                      label={isSelected ? 'ACTIVE SITE' : 'SELECT SITE'}
                      size="sm"
                    />
                  </div>
                  <h3 className="font-extrabold text-base text-neutral-text mt-2">{p.name}</h3>
                  <p className="text-xs text-neutral-muted mt-0.5">{p.clientName}</p>
                </div>

                <div className="w-10 h-10 rounded-xl bg-neutral-sunk border border-neutral-border flex items-center justify-center text-neutral-muted">
                  <Building2 className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-border grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-neutral-muted block text-2xs uppercase tracking-wider font-bold">
                    Location
                  </span>
                  <span className="font-medium text-neutral-text truncate block">{p.location}</span>
                </div>

                <div>
                  <span className="text-neutral-muted block text-2xs uppercase tracking-wider font-bold">
                    Budget
                  </span>
                  <span className="font-bold text-neutral-text">
                    <CurrencyDisplay paise={p.budgetPaise} compact />
                  </span>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <span className="text-neutral-muted block text-2xs uppercase tracking-wider font-bold">
                    Start Date
                  </span>
                  <span className="font-mono text-neutral-muted">{formatDateIN(p.startDate)}</span>
                </div>
              </div>

              {/* Project Card Action Toolbar */}
              <div className="mt-3 pt-2.5 border-t border-neutral-border/60 flex items-center justify-between text-2xs">
                <span className="text-neutral-muted font-medium">
                  {isSelected ? 'Active Operational Site' : 'Click card to activate'}
                </span>
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={(e) => openEditModal(p, e)}
                    className="p-1.5 rounded-lg bg-neutral-sunk hover:bg-neutral-surface border border-neutral-border text-neutral-muted hover:text-ink flex items-center gap-1 font-semibold transition-colors"
                    title="Edit Site Details"
                  >
                    <Edit className="w-3 h-3" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setProjectToDelete(p);
                    }}
                    className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 flex items-center gap-1 font-semibold transition-colors"
                    title="Delete Site"
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Project Financial & Physical Health Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center justify-between">
            <span>Overall Site Physical Progress</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tabular-nums font-mono text-blue-700">
              {overallCompletionPct}%
            </span>
            <span className="text-2xs text-neutral-muted font-medium">Weighted Average</span>
          </div>
          <div className="w-full bg-neutral-border rounded-full h-1.5 mt-2 overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${overallCompletionPct}%` }} />
          </div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center justify-between">
            <span>Budget Incurred / Committed</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-extrabold tabular-nums text-neutral-text">
              <CurrencyDisplay paise={totalIncurredPaise} compact />
            </span>
            <span className="text-2xs text-neutral-muted font-medium">
              of <CurrencyDisplay paise={currentProject.budgetPaise} compact />
            </span>
          </div>
          <div className="w-full bg-neutral-border rounded-full h-1.5 mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                budgetUtilizationPct > 90 ? 'bg-red-600' : 'bg-emerald-600'
              }`}
              style={{ width: `${budgetUtilizationPct}%` }}
            />
          </div>
        </div>

        <div className="bg-neutral-surface p-4 rounded-tile border border-neutral-border shadow-rest">
          <div className="text-2xs font-bold uppercase tracking-wider text-neutral-muted flex items-center justify-between">
            <span>Allocated Active Resources</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-3">
            <div>
              <span className="text-xl font-extrabold tabular-nums text-neutral-text">{workers.length}</span>
              <span className="text-2xs text-neutral-muted ml-1">workers</span>
            </div>
            <span>•</span>
            <div>
              <span className="text-xl font-extrabold tabular-nums text-neutral-text">{materials.length}</span>
              <span className="text-2xs text-neutral-muted ml-1">materials</span>
            </div>
          </div>
          <div className="text-2xs text-neutral-muted mt-2">Active on {currentProject.code}</div>
        </div>
      </div>

      {/* Active Work Packages Progress Breakdown */}
      <div className="bg-neutral-surface p-5 rounded-card border border-neutral-border shadow-rest space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-neutral-border pb-3 gap-2">
          <div>
            <h3 className="font-extrabold text-sm text-neutral-text">
              Work Packages & Physical Milestones
            </h3>
            <p className="text-2xs text-neutral-muted mt-0.5">
              Supervisors can update progress milestones directly from the site.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddPackageModal(true)}
              className="px-3 py-1.5 bg-neutral-dark text-white hover:bg-neutral-800 rounded-xl text-xs font-bold shadow-raise flex items-center gap-1.5 min-h-[36px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Package</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {packages.map((wp, idx) => (
            <div
              key={wp.name}
              className="p-4 bg-neutral-ground border border-neutral-border rounded-xl space-y-2.5 transition-all hover:border-neutral-muted"
            >
              <div className="flex items-start justify-between text-xs gap-2">
                <div>
                  <span className="font-bold text-neutral-text block">{wp.name}</span>
                  <span className="text-2xs text-neutral-muted">Sub-contractor: {wp.assignedContractor}</span>
                </div>
                <span className="font-mono font-extrabold text-sm tabular-nums text-neutral-text">
                  {wp.pct}%
                </span>
              </div>

              <div className="w-full bg-neutral-border rounded-full h-2.5 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    wp.pct === 100
                      ? 'bg-emerald-600'
                      : wp.pct > 0
                      ? 'bg-blue-600'
                      : 'bg-transparent'
                  }`}
                  style={{ width: `${wp.pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-2xs pt-1">
                <StatusPill
                  tone={
                    wp.status === 'completed'
                      ? 'done'
                      : wp.status === 'in_progress'
                      ? 'active'
                      : 'idle'
                  }
                  label={wp.status.replace('_', ' ').toUpperCase()}
                  size="sm"
                />

                {/* Supervisor quick increment buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleUpdateProgress(idx, wp.pct - 10)}
                    disabled={wp.pct <= 0}
                    className="px-2 h-7 rounded-lg bg-neutral-surface border border-neutral-border hover:bg-neutral-sunk font-bold text-xs disabled:opacity-40 flex items-center justify-center transition-all active:scale-95"
                    title="Decrease 10%"
                  >
                    -10%
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateProgress(idx, wp.pct + 10)}
                    disabled={wp.pct >= 100}
                    className="px-2 h-7 rounded-lg bg-neutral-surface border border-neutral-border hover:bg-neutral-sunk font-bold text-xs disabled:opacity-40 flex items-center justify-center text-blue-600 transition-all active:scale-95"
                    title="Advance 10%"
                  >
                    +10%
                  </button>
                  {wp.pct < 100 && (
                    <button
                      type="button"
                      onClick={() => handleUpdateProgress(idx, 100)}
                      className="px-2.5 h-7 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 font-bold text-2xs transition-all active:scale-95"
                    >
                      Mark 100%
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Work Package Modal */}
      <Modal
        isOpen={showAddPackageModal}
        onClose={() => setShowAddPackageModal(false)}
        title="Add Work Package"
        subtitle="Create a new milestone or work package for this project site"
        maxWidth="md"
      >
        <form onSubmit={handleAddPackage} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Work Package Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Waterproofing & Sunken Slabs"
              value={newPackageName}
              onChange={(e) => setNewPackageName(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-bold text-sm focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
              Assigned Subcontractor / Agency
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dr. Fixit Authorized Agency"
              value={newPackageContractor}
              onChange={(e) => setNewPackageContractor(e.target.value)}
              className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-medium text-xs focus:outline-none focus:border-blue-500"
            />
          </div>

          <div className="pt-3 border-t border-neutral-border flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddPackageModal(false)}
              className="px-4 py-2 border border-neutral-border rounded-xl font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[40px]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-xl font-bold shadow-raise min-h-[40px]"
            >
              Create Package
            </button>
          </div>
        </form>
      </Modal>

      {/* Create Project Modal */}
      <CreateProjectModal
        isOpen={showAddProjectModal}
        onClose={() => setShowAddProjectModal(false)}
      />

      {/* Edit Project Modal */}
      {projectToEdit && (
        <Modal
          isOpen={!!projectToEdit}
          onClose={() => setProjectToEdit(null)}
          title={`Edit Project: ${projectToEdit.name}`}
          subtitle="Update site details, code, and sanctioned budget"
          maxWidth="md"
        >
          <form onSubmit={handleSaveProjectEdit} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Project / Site Name
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-bold text-sm focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Site Code
                </label>
                <input
                  type="text"
                  required
                  value={editCode}
                  onChange={(e) => setEditCode(e.target.value.toUpperCase())}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-xs uppercase focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                  Sanctioned Budget (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  step="1"
                  required
                  value={editBudgetRupees}
                  onChange={(e) => setEditBudgetRupees(e.target.value)}
                  className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-mono font-bold text-xs focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Client / Owner Name
              </label>
              <input
                type="text"
                required
                value={editClient}
                onChange={(e) => setEditClient(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-medium text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block font-bold text-neutral-muted uppercase tracking-wider text-2xs mb-1">
                Site Location / Address
              </label>
              <input
                type="text"
                required
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
                className="w-full bg-neutral-surface border border-neutral-border rounded-xl p-2.5 font-medium text-xs focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="pt-3 border-t border-neutral-border flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setProjectToEdit(null)}
                className="px-4 py-2 border border-neutral-border rounded-xl font-semibold text-neutral-muted hover:bg-neutral-sunk min-h-[40px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-neutral-dark hover:bg-neutral-800 text-white rounded-xl font-bold shadow-raise min-h-[40px]"
              >
                Save Project Changes
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* Delete Confirmation Modal */}
      {projectToDelete && (
        <ConfirmationModal
          isOpen={!!projectToDelete}
          onClose={() => setProjectToDelete(null)}
          onConfirm={handleDeleteProject}
          title={`Delete Project: ${projectToDelete.name}?`}
          message={
            projects.length <= 1
              ? 'This is the only project in the system. You cannot delete all projects.'
              : `Are you sure you want to delete "${projectToDelete.name}" (${projectToDelete.code})? If this is currently the active site, the system will automatically switch to another available project. This will also delete its cloud backup.`
          }
          confirmLabel={projects.length <= 1 ? 'Understood' : 'Delete Project Permanently'}
          severity="danger"
        />
      )}
    </div>
  );
};
