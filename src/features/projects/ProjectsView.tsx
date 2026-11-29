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
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Operational project hierarchy: Organization → Project → Work Package → Site Activity.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setShowAddProjectModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 hover:bg-black text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Project</span>
          </button>
          <span className="text-xs font-semibold text-neutral-800 bg-white px-3 py-1.5 rounded-full border border-black/[0.08] shadow-xs flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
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
              className={`p-5 sm:p-6 rounded-3xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-white border-neutral-900 shadow-sm ring-1 ring-neutral-900/10'
                  : 'bg-white border-black/[0.06] hover:border-black/[0.12] shadow-xs'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-3xs font-bold px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-700 border border-black/[0.04]">
                      {p.code}
                    </span>
                    <span
                      className={`inline-flex px-2.5 py-0.5 rounded-full text-3xs font-semibold ${
                        isSelected
                          ? 'bg-neutral-900 text-white'
                          : 'bg-neutral-100 text-neutral-600'
                      }`}
                    >
                      {isSelected ? 'ACTIVE SITE' : 'SELECT SITE'}
                    </span>
                  </div>
                  <h3 className="font-bold text-base sm:text-lg text-neutral-900 mt-2">{p.name}</h3>
                  <p className="text-xs text-neutral-500 mt-0.5">{p.clientName}</p>
                </div>

                <div className="w-10 h-10 rounded-2xl bg-neutral-100 border border-black/[0.04] flex items-center justify-center text-neutral-600">
                  <Building2 className="w-5 h-5" />
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-black/[0.04] grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <span className="text-neutral-400 block text-3xs uppercase tracking-wider font-bold">
                    Location
                  </span>
                  <span className="font-medium text-neutral-800 truncate block mt-0.5">{p.location}</span>
                </div>

                <div>
                  <span className="text-neutral-400 block text-3xs uppercase tracking-wider font-bold">
                    Budget
                  </span>
                  <span className="font-bold text-neutral-900 mt-0.5 block">
                    <CurrencyDisplay paise={p.budgetPaise} compact />
                  </span>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <span className="text-neutral-400 block text-3xs uppercase tracking-wider font-bold">
                    Start Date
                  </span>
                  <span className="font-mono text-neutral-600 mt-0.5 block">{formatDateIN(p.startDate)}</span>
                </div>
              </div>

              {/* Project Card Action Toolbar */}
              <div className="mt-3.5 pt-3 border-t border-black/[0.04] flex items-center justify-between text-2xs">
                <span className="text-neutral-400 font-medium">
                  {isSelected ? 'Active Operational Site' : 'Click card to activate'}
                </span>
                <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={(e) => openEditModal(p, e)}
                    className="px-2.5 py-1 rounded-full bg-neutral-100 hover:bg-neutral-200 border border-black/[0.06] text-neutral-700 flex items-center gap-1 font-semibold transition-colors"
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
                    className="px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 border border-rose-200/60 text-rose-700 flex items-center gap-1 font-semibold transition-colors"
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

      {/* Project Financial & Physical Health Overview (Fieldwork Signature Numerals) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-black/[0.06] shadow-xs">
          <div className="text-3xs font-bold uppercase tracking-wider text-neutral-400 flex items-center justify-between">
            <span>Overall Site Physical Progress</span>
            <Layers className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2">
            <span className="text-3xl font-bold tabular-nums text-neutral-900">
              {overallCompletionPct}%
            </span>
            <div className="w-12 h-[3px] bg-blue-600 rounded-full mt-2" />
          </div>
          <div className="text-2xs text-neutral-500 font-medium mt-2">Weighted Milestone Average</div>
          <div className="w-full bg-neutral-100 rounded-full h-1.5 mt-2.5 overflow-hidden">
            <div className="h-full bg-blue-600 rounded-full" style={{ width: `${overallCompletionPct}%` }} />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/[0.06] shadow-xs">
          <div className="text-3xs font-bold uppercase tracking-wider text-neutral-400 flex items-center justify-between">
            <span>Budget Incurred / Committed</span>
            <TrendingUp className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2">
            <span className="text-3xl font-bold tabular-nums text-neutral-900">
              <CurrencyDisplay paise={totalIncurredPaise} compact />
            </span>
            <div className="w-12 h-[3px] bg-emerald-600 rounded-full mt-2" />
          </div>
          <div className="text-2xs text-neutral-500 font-medium mt-2">
            of <CurrencyDisplay paise={currentProject.budgetPaise} compact /> Project Budget
          </div>
          <div className="w-full bg-neutral-100 rounded-full h-1.5 mt-2.5 overflow-hidden">
            <div
              className={`h-full rounded-full ${
                budgetUtilizationPct > 90 ? 'bg-rose-500' : 'bg-emerald-500'
              }`}
              style={{ width: `${budgetUtilizationPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-black/[0.06] shadow-xs">
          <div className="text-3xs font-bold uppercase tracking-wider text-neutral-400 flex items-center justify-between">
            <span>Allocated Active Resources</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2">
            <span className="text-3xl font-bold tabular-nums text-neutral-900">
              {workers.length} <span className="text-lg font-normal text-neutral-400">workers</span>
            </span>
            <div className="w-12 h-[3px] bg-amber-600 rounded-full mt-2" />
          </div>
          <div className="text-2xs text-neutral-500 font-medium mt-2">
            {materials.length} material lines tracked on {currentProject.code}
          </div>
        </div>
      </div>

      {/* Active Work Packages Progress Breakdown */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-black/[0.06] shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-black/[0.05] pb-4 gap-2">
          <div>
            <h3 className="font-bold text-base text-neutral-900">
              Work Packages & Physical Milestones
            </h3>
            <p className="text-2xs text-neutral-400 mt-0.5">
              Supervisors can update progress milestones directly from the site.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAddPackageModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-neutral-900 hover:bg-black text-white text-xs font-semibold shadow-xs transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Package</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {packages.map((wp, idx) => (
            <div
              key={wp.name}
              className="p-4 sm:p-5 bg-neutral-50/80 border border-black/[0.04] rounded-2xl space-y-3 transition-all hover:bg-neutral-100/60"
            >
              <div className="flex items-start justify-between text-xs gap-2">
                <div>
                  <span className="font-bold text-neutral-900 block text-sm">{wp.name}</span>
                  <span className="text-3xs text-neutral-400 mt-0.5 block">Sub-contractor: {wp.assignedContractor}</span>
                </div>
                <span className="font-mono font-bold text-base tabular-nums text-neutral-900">
                  {wp.pct}%
                </span>
              </div>

              <div className="w-full bg-neutral-200/80 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    wp.pct === 100
                      ? 'bg-emerald-500'
                      : wp.pct > 0
                      ? 'bg-blue-600'
                      : 'bg-transparent'
                  }`}
                  style={{ width: `${wp.pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-2xs pt-1">
                <span
                  className={`inline-flex px-2.5 py-0.5 rounded-full text-3xs font-semibold ${
                    wp.status === 'completed'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/60'
                      : wp.status === 'in_progress'
                      ? 'bg-blue-50 text-blue-700 border border-blue-200/60'
                      : 'bg-neutral-200 text-neutral-700'
                  }`}
                >
                  {wp.status.replace('_', ' ').toUpperCase()}
                </span>

                {/* Supervisor quick increment buttons */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleUpdateProgress(idx, wp.pct - 10)}
                    disabled={wp.pct <= 0}
                    className="px-2.5 h-7 rounded-full bg-white border border-black/[0.08] hover:bg-neutral-100 font-bold text-3xs disabled:opacity-40 flex items-center justify-center transition-all active:scale-95 shadow-2xs"
                  >
                    -10%
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUpdateProgress(idx, wp.pct + 10)}
                    disabled={wp.pct >= 100}
                    className="px-2.5 h-7 rounded-full bg-white border border-black/[0.08] hover:bg-neutral-100 font-bold text-3xs disabled:opacity-40 flex items-center justify-center transition-all active:scale-95 shadow-2xs"
                  >
                    +10%
                  </button>
                  {wp.pct < 100 && (
                    <button
                      type="button"
                      onClick={() => handleUpdateProgress(idx, 100)}
                      className="px-2.5 h-7 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-800 hover:bg-emerald-100 font-bold text-3xs flex items-center justify-center transition-all active:scale-95"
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
