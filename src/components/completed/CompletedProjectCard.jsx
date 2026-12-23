import { MetricTile } from '@/components/common/MetricTile';
import { StatusBadge } from '@/components/common/StatusBadge';
import { formatIsoDate } from '@/utils/date';
import { CompletedMemberBox } from './CompletedMemberBox';

export function CompletedProjectCard({ project, assignment, leadMember, devMembers, onSelectMember }) {
  const assignDateText = assignment?.assignedDate
    ? formatIsoDate(assignment.assignedDate)
    : assignment?.startDate
      ? formatIsoDate(assignment.startDate)
      : '-';
  const startDateText = assignment?.startDate ? formatIsoDate(assignment.startDate) : '-';
  const endDateText = assignment?.endDate ? formatIsoDate(assignment.endDate) : project.deadline;

  return (
    <article className="completed-project-card">
      <div className="completed-project-header">
        <div>
          <h3>{project.name}</h3>
          <p>
            {project.id} · {project.client} · Contact: {project.contact}
          </p>
        </div>
        <div className="completed-project-badges">
          <StatusBadge label="Completed" variant="completed" />
        </div>
      </div>

      <p className="completed-project-desc">{project.description}</p>

      <div className="completed-metrics-grid">
        <MetricTile label="Assign Date" value={assignDateText} />
        <MetricTile label="Start Date" value={startDateText} />
        <MetricTile label="End Date" value={endDateText} />
      </div>

      <div className="completed-employees-section">
        {!leadMember && devMembers.length === 0 ? (
          <p className="overview-unassigned-text">No employees assigned to this project yet.</p>
        ) : (
          <>
            {leadMember && (
              <div className="completed-role-group">
                <div className="completed-employees-header">
                  <h4>Team Lead Involved</h4>
                </div>
                <div className="completed-members-grid lead-grid">
                  <CompletedMemberBox
                    member={leadMember}
                    assignDateText={assignDateText}
                    startDateText={startDateText}
                    endDateText={endDateText}
                    onSelectMember={onSelectMember}
                  />
                </div>
              </div>
            )}

            {devMembers.length > 0 && (
              <div className="completed-role-group">
                <div className="completed-employees-header">
                  <h4>Developers Involved</h4>
                  <span className="client-count">
                    {devMembers.length} {devMembers.length === 1 ? 'developer' : 'developers'}
                  </span>
                </div>
                <div className="completed-members-grid">
                  {devMembers.map((dev) => (
                    <CompletedMemberBox
                      key={dev.id}
                      member={dev}
                      assignDateText={assignDateText}
                      startDateText={startDateText}
                      endDateText={endDateText}
                      onSelectMember={onSelectMember}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </article>
  );
}
