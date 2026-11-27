import { describe, it, expect, beforeEach } from 'vitest';
import { store } from '../src/lib/store';
import { mapProjectToRow, mapRowToProject } from '../src/lib/cloudSync';
import { Project } from '../src/types';

describe('Project Creation & Multi-Site Operations', () => {
  beforeEach(() => {
    store.resetToDefaults();
  });

  it('creates a new custom project and auto-initializes work packages and materials', () => {
    const initialProjectsCount = store.projects.length;

    const newProject = store.addProject({
      name: 'Balaji Enclave Block A',
      code: 'PRJ-BAL-01',
      location: 'Alipiri Road, Tirupati',
      clientName: 'Srikanth Reddy',
      budgetPaise: 3500000000, // ₹ 3.5 Cr
      startDate: '2026-12-01',
      expectedCompletionDate: '2027-12-31',
      status: 'in_progress',
    });

    expect(store.projects.length).toBe(initialProjectsCount + 1);
    expect(store.currentProjectId).toBe(newProject.id);
    expect(newProject.name).toBe('Balaji Enclave Block A');
    expect(newProject.budgetPaise).toBe(3500000000);

    // Verify standard work packages were seeded for the new project
    const projectPackages = store.workPackages.filter((wp) => wp.projectId === newProject.id);
    expect(projectPackages.length).toBeGreaterThanOrEqual(8);
    expect(projectPackages.some((wp) => wp.name.includes('Excavation'))).toBe(true);
    expect(projectPackages.some((wp) => wp.name.includes('RCC Columns'))).toBe(true);

    // Verify standard materials catalog was seeded for the new project
    const projectMaterials = store.materials.filter((m) => m.projectId === newProject.id);
    expect(projectMaterials.length).toBeGreaterThanOrEqual(4);
    expect(projectMaterials.some((m) => m.name.includes('Cement'))).toBe(true);
    expect(projectMaterials.some((m) => m.name.includes('TMT Rebar'))).toBe(true);
  });

  it('correctly maps Project domain object to Supabase PostgreSQL row and back', () => {
    const testProject: Project = {
      id: 'prj-tirupati-99',
      companyId: 'comp-01',
      code: 'PRJ-TIR-99',
      name: 'Tirupati Smart Tower',
      location: 'Renigunta Road, Tirupati',
      clientName: 'AP Urban Dev Corp',
      budgetPaise: 5000000000,
      startDate: '2026-11-01',
      expectedCompletionDate: '2027-08-15',
      status: 'in_progress',
    };

    const row = mapProjectToRow(testProject);
    expect(row.id).toBe(testProject.id);
    expect(row.budget_paise).toBe(5000000000);
    expect(row.name).toBe('Tirupati Smart Tower');
    expect(row.location).toBe('Renigunta Road, Tirupati');

    const mappedBack = mapRowToProject(row);
    expect(mappedBack.id).toBe(testProject.id);
    expect(mappedBack.name).toBe(testProject.name);
    expect(mappedBack.budgetPaise).toBe(testProject.budgetPaise);
    expect(mappedBack.code).toBe(testProject.code);
  });
});
