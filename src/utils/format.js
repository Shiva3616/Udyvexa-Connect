export function getInitials(name = 'U') {
  const clean = String(name).trim();
  if (!clean) return 'U';
  const parts = clean.split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return `${parts[0].charAt(0)}${parts[parts.length - 1].charAt(0)}`.toUpperCase();
}

export function parseBudgetNumber(budgetText) {
  if (typeof budgetText === 'number') return budgetText;
  const digits = String(budgetText || '').replace(/[^0-9]/g, '');
  return digits ? Number(digits) : 0;
}

export function formatCurrencyINR(amount) {
  const num = Number(amount) || 0;
  return `₹${num.toLocaleString('en-IN')}`;
}

export function getStatusVariant(status) {
  const normalized = String(status || '').toLowerCase();
  if (normalized.includes('complete') || normalized === 'active' || normalized === 'accepted') {
    return 'completed';
  }
  if (normalized.includes('progress') || normalized === 'available') {
    return 'progress';
  }
  if (normalized.includes('reject') || normalized === 'busy') {
    return 'rejected';
  }
  return 'pending';
}

export function getApprovalColor(status) {
  if (status === 'Accepted') return '#16A477';
  if (status === 'Rejected') return '#D93636';
  return '#C57B20';
}

export function extractMemberBaseName(displayValue) {
  if (!displayValue) return '';
  return String(displayValue).split(' (')[0].trim();
}
