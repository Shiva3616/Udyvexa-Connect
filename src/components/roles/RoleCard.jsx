export function RoleCard({ member, assignedProjectIds = [], onSelect }) {
  const isLead = member.roleType === 'lead';
  const skills = member.skills?.length ? member.skills : ['General'];

  return (
    <article
      className={`role-member-card clickable-role-card ${isLead ? 'is-lead' : 'is-dev'}`}
      role="button"
      tabIndex={0}
      aria-label={`View full details for ${member.name}`}
      onClick={() => onSelect(member)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(member);
        }
      }}
    >
      <div className="role-card-name-row">
        <h4>{member.name}</h4>
      </div>

      <div className="role-card-compact-group">
        <span className="role-card-section-label">Assigned Projects</span>
        <strong className="role-card-assigned-value">
          {assignedProjectIds.length > 0 ? assignedProjectIds.join(', ') : 'None'}
        </strong>
      </div>

      <div className="role-card-compact-group">
        <span className="role-card-section-label">Technologies</span>
        <div className="role-skills-list">
          {skills.map((skill) => (
            <span key={skill} className="role-skill-chip">
              {skill}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}
