import { useEffect, useState } from 'react';
import { CheckCircle, ChevronRight, ClipboardList, UsersRound, XCircle } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatIsoDate } from '@/utils/date';

export function ProjectOverviewPanel({ project, assignment }) {
  const [teamModalOpen, setTeamModalOpen] = useState(false);
  const [approval, setApproval] = useState('Pending');
  const developers = assignment?.teamMembers || [];

  useEffect(() => {
    setTeamModalOpen(false);
    setApproval('Pending');
  }, [project?.id]);

  if (!project) {
    return (
      <div className="client-panel project-overview-panel" id="projectOverviewPanel">
        <div className="client-panel-heading">
          <div>
            <h3>Project Overview</h3>
            <p>Select a project from the table</p>
          </div>
          <ClipboardList size={20} />
        </div>
        <div className="empty-state-box">
          <strong>No project selected</strong>
          <p>Click any row in the Projects table to view full project details.</p>
        </div>
      </div>
    );
  }

  const pct = Math.max(0, Math.min(100, Number(project.progress) || 0));

  return (
    <>
      <div className="client-panel project-overview-panel" id="projectOverviewPanel">
        <div className="client-panel-heading">
          <div>
            <h3 id="projectOverviewTitle">{project.name}</h3>
            <p id="projectOverviewSubtitle">
              {project.id} · {project.client}
            </p>
          </div>
          <ClipboardList size={20} />
        </div>

        <div id="projectOverviewBody">
          <div className="client-project-details project-overview-details">
            <div className="client-detail-top">
              <div>
                <span>Client Organization</span>
                <h4>{project.client}</h4>
              </div>
              <StatusBadge label={project.status} />
            </div>

            <div className="client-detail-grid project-overview-grid">
              <div className="client-detail-field">
                <span>Project ID</span>
                <strong>{project.id}</strong>
              </div>
              <div className="client-detail-field">
                <span>Contact</span>
                <strong>{project.contact}</strong>
              </div>
              <div className="client-detail-field">
                <span>Budget</span>
                <strong>{project.budget}</strong>
              </div>
              <div className="client-detail-field">
                <span>Deadline</span>
                <strong>{project.deadline}</strong>
              </div>
            </div>

            <div className="client-detail-progress">
              <div className="client-detail-progress-header">
                <span>Completion Progress</span>
                <strong>{pct}%</strong>
              </div>
              <div className="client-progress-track">
                <div className="client-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            </div>

            <div className="client-detail-description">
              <span>Project Description</span>
              <p>{project.description}</p>
            </div>

            <div className="client-detail-approval-row project-overview-approval-row">
              <div className="approval-status-area">
                <span>Approval Status:</span>
                <strong>{approval}</strong>
              </div>
              <div className="inline-approval-actions">
                <button
                  type="button"
                  className="reject-project-btn"
                  disabled={approval !== 'Pending'}
                  onClick={() => setApproval('Rejected')}
                >
                  <XCircle size={15} />
                  <span>Reject</span>
                </button>
                <button
                  type="button"
                  className="accept-project-btn"
                  disabled={approval !== 'Pending'}
                  onClick={() => setApproval('Accepted')}
                >
                  <CheckCircle size={15} />
                  <span>Accept</span>
                </button>
              </div>
            </div>

            <div className="overview-assignment-box project-team-summary">
              <button
                type="button"
                className="assigned-team-trigger"
                aria-label="View assigned team details"
                aria-haspopup="dialog"
                onClick={() => setTeamModalOpen(true)}
              >
                <span className="assigned-team-trigger-icon">
                  <UsersRound size={18} aria-hidden="true" />
                </span>
                <span className="assigned-team-trigger-copy">
                  <strong>Assigned Team</strong>
                  <small>
                    {assignment
                      ? `${assignment.teamLead} · ${developers.length} developer${developers.length === 1 ? '' : 's'}`
                      : 'No team assigned yet'}
                  </small>
                </span>
                <StatusBadge
                  label={assignment ? 'Assigned' : 'Unassigned'}
                  variant={assignment ? 'completed' : 'pending'}
                />
                <ChevronRight size={17} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <Modal
        isOpen={teamModalOpen}
        onClose={() => setTeamModalOpen(false)}
        labelledby="assignedTeamModalTitle"
        className="assigned-team-modal"
        title="Assigned Team"
        subtitle={`${project.id} · ${project.name}`}
        footer={
          <button type="button" className="cancel-btn" onClick={() => setTeamModalOpen(false)}>
            Close
          </button>
        }
      >
        <div className="assigned-team-modal-content">
          <div className="assigned-team-modal-status">
            <span>Assignment status</span>
            <StatusBadge
              label={assignment ? 'Assigned' : 'Unassigned'}
              variant={assignment ? 'completed' : 'pending'}
            />
          </div>

          <div className="client-detail-field assigned-team-lead">
            <span>Team Lead</span>
            <strong>{assignment?.teamLead || 'Not assigned'}</strong>
          </div>

          <div className="client-detail-field assigned-team-developers">
            <div className="assigned-team-developers-heading">
              <span>Developers</span>
              <strong>{developers.length}</strong>
            </div>
            {developers.length ? (
              <div className="assigned-team-developer-list">
                {developers.map((developer) => (
                  <span key={developer} className="assigned-team-developer">
                    {developer}
                  </span>
                ))}
              </div>
            ) : (
              <p className="assigned-team-empty">No developers assigned.</p>
            )}
          </div>

          {assignment && (
            <div className="overview-assignment-dates assigned-team-dates">
              <div>
                <small>Assign Date</small>
                <strong>{formatIsoDate(assignment.assignedDate)}</strong>
              </div>
              <div>
                <small>Start Date</small>
                <strong>{formatIsoDate(assignment.startDate)}</strong>
              </div>
              <div>
                <small>End Date</small>
                <strong>{formatIsoDate(assignment.endDate)}</strong>
              </div>
            </div>
          )}

          {assignment?.note && (
            <div className="client-detail-field assigned-team-note">
              <span>Assignment note</span>
              <p>{assignment.note}</p>
            </div>
          )}
        </div>
      </Modal>
    </>
  );
}
