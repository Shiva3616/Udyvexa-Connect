import { Modal } from '@/components/common/Modal';
import { MetricTile } from '@/components/common/MetricTile';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatIsoDate } from '@/utils/date';

function MetricBarRow({ label, pct, colorClass }) {
  const safePct = Math.max(0, Math.min(100, pct));
  return (
    <div className="perf-bar-row">
      <div className="perf-bar-head">
        <span>{label}</span>
        <strong>{safePct}%</strong>
      </div>
      <div className="perf-bar-track">
        <div className={`perf-bar-fill ${colorClass}`} style={{ width: `${safePct}%` }} />
      </div>
    </div>
  );
}

export function ProjectProgressModal({ item, onClose }) {
  const isOpen = Boolean(item);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledby="progressModalProjectName"
      className="project-progress-modal"
      overlayClassName="project-progress-overlay"
      title={item ? item.project.name : 'Project Details'}
      subtitle={
        item
          ? `${item.project.id} · ${item.project.client} · Contact: ${item.project.contact}`
          : 'Complete project overview, completion & pending bars, and assigned team.'
      }
      footer={
        <button type="button" className="cancel-btn" onClick={onClose}>
          Close
        </button>
      }
    >
      {item && (
        <div className="progress-modal-content">
          <div className="progress-modal-top">
            <div>
              <span>Overall Completion</span>
              <strong>{item.progressPct}% Completed</strong>
            </div>
            <div className="progress-modal-badges">
              <StatusBadge label={item.project.status} />
              <StatusBadge
                label={item.pendingPct === 0 ? '0% Pending' : `${item.pendingPct}% Pending`}
                variant={item.pendingPct === 0 ? 'completed' : 'pending'}
              />
            </div>
          </div>

          <div className="client-detail-description">
            <span>Project Description</span>
            <p>{item.project.description}</p>
          </div>

          <div className="progress-modal-bars-card">
            <span className="role-card-section-label">Performance Progress</span>

            <div className="split-progress-track">
              <div className="split-progress-done" style={{ width: `${item.progressPct}%` }} />
              <div className="split-progress-pending" style={{ width: `${item.pendingPct}%` }} />
            </div>

            <div className="split-progress-legend">
              <span className="legend-done">Completed: {item.progressPct}%</span>
              <span className="legend-pending">Pending: {item.pendingPct}%</span>
            </div>

            <div className="perf-bars-wrap">
              <MetricBarRow label="Completion" pct={item.progressPct} colorClass="is-high" />
              <MetricBarRow label="Pending" pct={item.pendingPct} colorClass="is-mid" />
            </div>
          </div>

          <div className="progress-modal-metrics-grid">
            <MetricTile label="Budget" value={item.project.budget} />
            <MetricTile label="Deadline" value={item.project.deadline} />
            <MetricTile label="Pending" value={`${item.pendingPct}%`} />
            <MetricTile
              label="Milestones"
              value={`${item.metrics.milestonesDone} / ${item.metrics.milestonesTotal}`}
            />
            <MetricTile label="Client Rating" value={`★ ${Number(item.metrics.clientRating).toFixed(1)}`} />
            <MetricTile label="Delivered On" value={item.metrics.completedDate || 'In Progress'} />
          </div>

          <div className="overview-assignment-box">
            <div className="overview-assignment-header">
              <span>Employees Working on Project ({item.team.allNames.length})</span>
              <StatusBadge
                label={item.team.leadMember ? 'Assigned' : 'Unassigned'}
                variant={item.team.leadMember ? 'completed' : 'pending'}
              />
            </div>

            {item.team.leadMember ? (
              <>
                <div className="project-emp-chips">
                  <span className="project-emp-chip is-lead">
                    {item.team.leadMember.name} (Lead)
                  </span>
                  {item.team.devMembers.map((dev) => (
                    <span key={dev.id} className="project-emp-chip">
                      {dev.name}
                    </span>
                  ))}
                </div>

                {item.assignment && (
                  <>
                    <div className="overview-assignment-dates">
                      <div>
                        <small>Start Date</small>
                        <strong>{formatIsoDate(item.assignment.startDate)}</strong>
                      </div>
                      <div>
                        <small>End Date</small>
                        <strong>{formatIsoDate(item.assignment.endDate)}</strong>
                      </div>
                    </div>
                    {item.assignment.note && (
                      <div className="overview-assignment-row">
                        <small>Note</small>
                        <p className="overview-assignment-note">{item.assignment.note}</p>
                      </div>
                    )}
                  </>
                )}
              </>
            ) : (
              <p className="project-no-emp-text">
                No employees assigned yet. Assign a team in Projects.
              </p>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
