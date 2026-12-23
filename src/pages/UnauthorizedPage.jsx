import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { ROLE_LABELS } from '@/utils/permissions';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function UnauthorizedPage() {
  const { role } = useAuth();
  useDocumentTitle('Access Denied');

  return (
    <div className="status-page-wrap">
      <div className="status-page-card">
        <div className="status-page-icon is-danger">
          <ShieldAlert size={26} />
        </div>
        <h2>Access Restricted</h2>
        <p>
          Your current role (<strong>{ROLE_LABELS[role] || 'Guest'}</strong>) does not have
          permission to view this section. Please switch to an authorized account or return to the
          dashboard.
        </p>
        <div className="status-page-actions">
          <Link to="/dashboard" className="primary-btn" style={{ textDecoration: 'none' }}>
            Back to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
