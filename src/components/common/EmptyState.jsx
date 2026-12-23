import { Inbox } from 'lucide-react';

export function EmptyState({ icon: Icon = Inbox, title = 'No matching records', description = '' }) {
  return (
    <div className="empty-state-box">
      <Icon aria-hidden="true" />
      <strong>{title}</strong>
      {description && <p>{description}</p>}
    </div>
  );
}
