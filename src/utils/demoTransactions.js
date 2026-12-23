import { formatCurrencyINR, parseBudgetNumber } from '@/utils/format';

const DEMO_INSTALLMENTS = [
  { sequence: '01', date: '15 Nov 2026', method: 'Demo bank transfer' },
  { sequence: '02', date: '01 Dec 2026', method: 'Demo UPI' },
];

export function getDemoTransactions(projects) {
  return projects.flatMap((project) => {
    const budget = parseBudgetNumber(project.budget);
    if (!budget) return [];
    return DEMO_INSTALLMENTS.map((installment) => ({
      ...installment,
      id: `DEMO-${project.id}-${installment.sequence}`,
      projectId: project.id,
      clientName: project.contact || project.client,
      organization: project.client,
      projectName: project.name,
      amount: formatCurrencyINR(Math.round(budget * 0.25)),
    }));
  });
}
