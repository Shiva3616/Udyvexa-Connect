import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Page Not Found');

  return (
    <div className="status-page-wrap">
      <div className="status-page-card">
        <div className="status-page-icon">
          <Compass size={26} />
        </div>
        <h2>404 — Page Not Found</h2>
        <p>The page you requested does not exist or may have moved.</p>
        <div className="status-page-actions">
          <Link to="/dashboard" className="primary-btn" style={{ textDecoration: 'none' }}>
            Go to Dashboard
          </Link>
          <Link to="/login" className="cancel-btn" style={{ textDecoration: 'none' }}>
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
