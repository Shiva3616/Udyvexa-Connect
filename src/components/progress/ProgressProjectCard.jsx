import { MetricTile } from '@/components/common/MetricTile';

export function ProgressProjectCard({ item, onSelect }) {
  const { project, statusKey, team } = item;

  return (
    <article
      className={`project-metric-card clickable-progress-card status-${statusKey}`}
      role="button"
      tabIndex={0}
      aria-label={`View full progress details for ${project.name}`}
      onClick={() => onSelect(item)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(item);
        }
      }}
    >
      <div className="role-card-name-row">
        <h4>{project.name}</h4>
      </div>

      <div className="perf-metrics-grid">
        <MetricTile label="Budget" value={project.budget} />
        <MetricTile label="Deadline" value={project.deadline} />
      </div>

      <div className="project-employees-box">
        <span className="role-card-section-label">
          Employees Working ({team.allNames.length})
        </span>

        {team.leadMember ? (
          <div className="project-emp-chips">
            <span className="project-emp-chip is-lead">{team.leadMember.name} (Lead)</span>
            {team.devMembers.map((dev) => (
              <span key={dev.id} className="project-emp-chip">
                {dev.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="project-no-emp-text">No employees assigned yet.</p>
        )}
      </div>
    </article>
  );
}
