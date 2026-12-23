import { useCallback, useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Modal } from '@/components/common/Modal';
import { extractApiError } from '@/services/apiClient';
import { projectRequestsService } from '@/services/projectRequestsService';

function formatRequestDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Recently submitted';
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

export function ProjectRequestsManager() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [savingId, setSavingId] = useState(null);
  const [highlightedId, setHighlightedId] = useState(null);

  const loadRequests = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await projectRequestsService.fetchAll();
      setRequests(result.requests || []);
    } catch (loadError) {
      setError(extractApiError(loadError));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  useEffect(() => {
    const requestId = new URLSearchParams(location.search).get('requestId');
    if (!requestId) return;
    setHighlightedId(requestId);
    setIsOpen(true);
    loadRequests();
    navigate('/projects', { replace: true });
  }, [location.search, loadRequests, navigate]);

  const markReviewed = async (requestId) => {
    setSavingId(requestId);
    setError('');
    try {
      const { request } = await projectRequestsService.markReviewed(requestId);
      setRequests((current) => current.map((item) => (item.id === request.id ? request : item)));
    } catch (reviewError) {
      setError(extractApiError(reviewError));
    } finally {
      setSavingId(null);
    }
  };

  const pendingCount = requests.filter((request) => request.status === 'Pending').length;

  return (
    <>
      <button
        type="button"
        className="project-requests-trigger"
        onClick={() => {
          setIsOpen(true);
          loadRequests();
        }}
      >
        <ClipboardList size={16} aria-hidden="true" />
        Project Requests <span>{pendingCount}</span>
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        labelledby="projectRequestsTitle"
        title="Project Registration Requests"
        subtitle="Review submissions from client accounts."
        className="project-requests-modal"
      >
        {error && <p className="project-requests-error" role="alert">{error}</p>}
        {loading ? (
          <p className="project-requests-empty" role="status">Loading project requests...</p>
        ) : requests.length === 0 ? (
          <p className="project-requests-empty">There are no project requests yet.</p>
        ) : (
          <div className="project-requests-list">
            {requests.map((request) => (
              <article
                className={`project-request-card${request.id === highlightedId ? ' is-highlighted' : ''}`}
                key={request.id}
              >
                <div className="project-request-card-heading">
                  <div>
                    <h3>{request.projectName}</h3>
                    <p>{request.username} · {request.email}</p>
                  </div>
                  <span className={`project-request-status is-${request.status.toLowerCase()}`}>
                    {request.status}
                  </span>
                </div>
                <div className="project-request-meta">
                  <span><strong>Phone:</strong> {request.phone}</span>
                  <span><strong>Budget:</strong> {request.budget}</span>
                  <span><strong>Submitted:</strong> {formatRequestDate(request.createdAt)}</span>
                </div>
                <p className="project-request-description">{request.description}</p>
                {request.note && <p className="project-request-note"><strong>Note:</strong> {request.note}</p>}
                {request.status === 'Pending' && (
                  <button
                    type="button"
                    className="project-request-review-btn"
                    disabled={savingId === request.id}
                    onClick={() => markReviewed(request.id)}
                  >
                    {savingId === request.id ? 'Saving...' : 'Mark as reviewed'}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </Modal>
    </>
  );
}
