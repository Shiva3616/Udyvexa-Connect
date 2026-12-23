import { getInitials } from '@/utils/format';

export function CompletedMemberBox({
  member,
  assignDateText,
  startDateText,
  endDateText,
  onSelectMember,
}) {
  const isLead = member.roleType === 'lead';

  return (
    <article
      className={`completed-member-box ${isLead ? 'is-lead' : 'is-dev'}`}
      role="button"
      tabIndex={0}
      aria-label={`View details for ${member.name}`}
      onClick={() => onSelectMember(member)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelectMember(member);
        }
      }}
    >
      <div className="completed-member-box-top">
        <span className={`completed-emp-avatar${isLead ? ' is-lead' : ''}`}>
          {getInitials(member.name)}
        </span>
        <div className="completed-member-info">
          <strong>{member.name}</strong>
          <small>{member.designation}</small>
        </div>
        <span className={`role-type-pill ${isLead ? 'is-lead' : 'is-dev'}`}>
          {isLead ? 'Team Lead' : 'Developer'}
        </span>
      </div>

      <div className="completed-member-dates">
        <div>
          <span>Assign</span>
          <strong>{assignDateText}</strong>
        </div>
        <div>
          <span>Start</span>
          <strong>{startDateText}</strong>
        </div>
        <div>
          <span>End</span>
          <strong>{endDateText}</strong>
        </div>
      </div>
    </article>
  );
}
