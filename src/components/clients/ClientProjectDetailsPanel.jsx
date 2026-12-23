import { CheckCircle, FolderKanban, XCircle } from 'lucide-react';
import { StatusBadge } from '@/components/common/StatusBadge';
import { getApprovalColor } from '@/utils/format';

export function ClientProjectDetailsPanel({
  clients,
  selectedClient,
  onSelectClient,
  onBackToAll,
  onUpdateApproval,
  canApprove = false,
}) {
  if (!selectedClient) {
    return (
      <div className="client-panel client-project-overview-panel" id="clientProjectsList">
        <div className="client-panel-heading">
          <div>
            <h3 id="clientProjectsTitle">Client Projects</h3>
            <p id="clientProjectsSubtitle">Overview of client projects</p>
          </div>
          <div className="client-panel-heading-actions">
            <FolderKanban size={20} />
          </div>
        </div>

        <div id="clientProjectsBody">
          {clients
            .filter(
              (client, idx) =>
                idx < 3 ||
                client.approval === 'Accepted' ||
                client.approval === 'Rejected'
            )
            .map((client) => (
            <div
              key={client.id}
              className="client-project-item clickable-project"
              role="button"
              tabIndex={0}
              onClick={() => onSelectClient(client)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectClient(client);
                }
              }}
            >
              <div>
                <h4>{client.projectName}</h4>
                <p>{client.organization}</p>
              </div>
              <StatusBadge label={client.overviewStatus || client.status} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const pct = Math.max(0, Math.min(100, Number(selectedClient.progress) || 0));
  const approvalColor = getApprovalColor(selectedClient.approval);
  const alreadyReviewed =
    selectedClient.approval === 'Accepted' || selectedClient.approval === 'Rejected';

  return (
    <div className="client-panel client-project-details-panel" id="clientProjectsList">
      <div className="client-panel-heading">
        <div>
          <h3 id="clientProjectsTitle">{selectedClient.projectName}</h3>
          <p id="clientProjectsSubtitle">
            {selectedClient.id} · {selectedClient.organization}
          </p>
        </div>

        <div className="client-panel-heading-actions">
          <button
            type="button"
            className="back-to-projects-btn"
            id="backToClientProjects"
            onClick={onBackToAll}
          >
            All Projects
          </button>
          <FolderKanban size={20} />
        </div>
      </div>

      <div id="clientProjectsBody">
        <div className="client-project-details">
          <div className="client-detail-top">
            <div>
              <span>Client Name</span>
              <h4>{selectedClient.clientName}</h4>
            </div>
            <StatusBadge label={selectedClient.status} />
          </div>

          <div className="client-detail-grid">
            <div className="client-detail-field">
              <span>Client ID</span>
              <strong>{selectedClient.id}</strong>
            </div>
            <div className="client-detail-field">
              <span>Organization</span>
              <strong>{selectedClient.organization}</strong>
            </div>
            <div className="client-detail-field">
              <span>Budget</span>
              <strong>{selectedClient.budget}</strong>
            </div>
            <div className="client-detail-field">
              <span>Deadline</span>
              <strong>{selectedClient.deadline}</strong>
            </div>
          </div>

          <div className="client-detail-progress">
            <div className="client-detail-progress-header">
              <span>Project Progress</span>
              <strong>{pct}%</strong>
            </div>
            <div className="client-progress-track">
              <div className="client-progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>

          <div className="client-detail-description">
            <span>Project Description</span>
            <p>{selectedClient.description}</p>
          </div>

          <div className="client-detail-approval-row">
            <div className="approval-status-area">
              <span>Approval Status:</span>
              <strong style={{ color: approvalColor }}>{selectedClient.approval}</strong>
            </div>

            {canApprove && (
              <div className="inline-approval-actions">
                <button
                  type="button"
                  className="reject-project-btn"
                  disabled={alreadyReviewed}
                  onClick={() => onUpdateApproval(selectedClient.id, 'Rejected')}
                >
                  <XCircle size={15} />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  className="accept-project-btn"
                  disabled={alreadyReviewed}
                  onClick={() => onUpdateApproval(selectedClient.id, 'Accepted')}
                >
                  <CheckCircle size={15} />
                  <span>Accept</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
