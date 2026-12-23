import { getStatusVariant } from '@/utils/format';

export function StatusBadge({ label, variant }) {
  const cls = variant || getStatusVariant(label);
  return <span className={`status ${cls}`}>{label}</span>;
}
