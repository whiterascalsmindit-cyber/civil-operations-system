import React from 'react';
import { useOperations } from '../../hooks/useOperations';
import { StatusPill } from '../../components/shared/StatusPill';
import { CurrencyDisplay } from '../../components/shared/CurrencyDisplay';

export const ProjectsView: React.FC = () => {
  const { projects, currentProjectId, setCurrentProject } = useOperations();

  const standardPackages = [
    { name: 'Excavation & Earthwork', pct: 100, status: 'completed' },
    { name: 'Substructure & Foundation (PCC)', pct: 100, status: 'completed' },
    { name: 'RCC Superstructure & Columns', pct: 65, status: 'in_progress' },
    { name: 'Blockwork & Masonry', pct: 40, status: 'in_progress' },
    { name: 'Internal & External Plastering', pct: 15, status: 'in_progress' },
    { name: 'Flooring & Tiling', pct: 0, status: 'not_started' },
    { name: 'Electrical & Plumbing Rough-in', pct: 20, status: 'in_progress' },
    { name: 'Painting & Finishing', pct: 0, status: 'not_started' },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-neutral-text">
          Projects & Work Packages
        </h1>
        <p className="text-xs sm:text-sm text-neutral-muted mt-0.5">
          Construction hierarchy: Company → Project → Site Block → Work Package → Activity.
        </p>
      </div>

      {/* Projects Grid */}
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
                      label={isSelected ? 'ACTIVE SELECTION' : 'IN PROGRESS'}
                      size="sm"
                    />
                  </div>
                  <h3 className="font-extrabold text-base text-neutral-text mt-2">{p.name}</h3>
                  <p className="text-xs text-neutral-muted mt-0.5">{p.clientName}</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-border grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-neutral-muted block text-2xs uppercase tracking-wider font-bold">
                    Location
                  </span>
                  <span className="font-medium text-neutral-text">{p.location}</span>
                </div>

                <div>
                  <span className="text-neutral-muted block text-2xs uppercase tracking-wider font-bold">
                    Project Budget
                  </span>
                  <span className="font-bold text-neutral-text">
                    <CurrencyDisplay paise={p.budgetPaise} compact />
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Active Work Packages Progress Breakdown */}
      <div className="bg-neutral-surface p-5 rounded-card border border-neutral-border shadow-rest space-y-4">
        <div className="flex items-center justify-between border-b border-neutral-border pb-3">
          <div>
            <h3 className="font-extrabold text-sm text-neutral-text">
              Standard Civil Work Packages & Progress
            </h3>
            <p className="text-2xs text-neutral-muted mt-0.5">
              Rollup milestones for active project activities and consumption linking.
            </p>
          </div>
          <span className="text-xs font-bold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
            Overall: ~42% Complete
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {standardPackages.map((wp) => (
            <div
              key={wp.name}
              className="p-3.5 bg-neutral-ground border border-neutral-border rounded-xl space-y-2"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-neutral-text">{wp.name}</span>
                <span className="font-mono font-extrabold tabular-nums">{wp.pct}%</span>
              </div>

              <div className="w-full bg-neutral-border rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    wp.pct === 100
                      ? 'bg-emerald-600'
                      : wp.pct > 0
                      ? 'bg-blue-600'
                      : 'bg-transparent'
                  }`}
                  style={{ width: `${wp.pct}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-2xs text-neutral-muted">
                <span>Phase Status:</span>
                <span className="font-semibold uppercase tracking-wider">
                  {wp.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
