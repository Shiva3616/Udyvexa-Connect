import { describe, expect, it } from 'vitest';
import { addProjectSchema, assignProjectSchema } from '@/validations/projectSchemas';

describe('projectSchemas', () => {
  it('accepts valid project assignment when endDate >= startDate', () => {
    const res = assignProjectSchema.safeParse({
      projectId: 'PR006',
      teamLead: 'Karthik Nair (Senior Tech Lead)',
      teamMembers: ['Rohan Verma'],
      startDate: '2026-12-01',
      endDate: '2026-12-20',
      note: 'Kickoff planned',
    });
    expect(res.success).toBe(true);
  });

  it('rejects assignment when endDate is before startDate', () => {
    const res = assignProjectSchema.safeParse({
      projectId: 'PR006',
      teamLead: 'Karthik Nair (Senior Tech Lead)',
      teamMembers: ['Rohan Verma'],
      startDate: '2026-12-20',
      endDate: '2026-12-10',
    });
    expect(res.success).toBe(false);
    expect(res.error.issues[0].path).toEqual(['endDate']);
  });

  it('requires at least one developer and valid project creation fields', () => {
    const noDevs = assignProjectSchema.safeParse({
      projectId: 'PR006',
      teamLead: 'Karthik Nair (Senior Tech Lead)',
      teamMembers: [],
      startDate: '2026-12-01',
      endDate: '2026-12-20',
    });
    expect(noDevs.success).toBe(false);

    const newProj = addProjectSchema.safeParse({
      name: 'Analytics Hub',
      client: 'Acme Corp',
      budget: '₹80,000',
      status: 'In Progress',
      deadline: '15 Mar 2027',
      description: 'Executive dashboards and alerts.',
    });
    expect(newProj.success).toBe(true);
  });
});
