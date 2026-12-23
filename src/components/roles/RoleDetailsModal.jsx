import { Briefcase, IdCard, Mail, Phone } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { StatusBadge } from '@/components/common/StatusBadge';
import { getInitials } from '@/utils/format';

export function RoleDetailsModal({ member, assignedProjectIds = [], onClose }) {
  const isOpen = Boolean(member);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledby="roleDetailName"
      className="role-details-modal"
      title="Employee Details"
      subtitle="Full profile and assignment information."
      footer={
        <button type="button" className="cancel-btn" onClick={onClose}>
          Close
        </button>
      }
    >
      {member && (
        <div className="role-details-content">
          <div className="role-card-top">
            <div className={`role-card-avatar${member.roleType === 'lead' ? ' is-lead' : ''}`}>
              {getInitials(member.name)}
            </div>
            <div className="role-card-identity">
              <h4 id="roleDetailName">{member.name}</h4>
              <p>{member.designation}</p>
            </div>
            <div className="role-card-badges">
              <StatusBadge label={member.status} />
            </div>
          </div>

          <div className="role-card-meta">
            <div className="role-meta-item">
              <IdCard size={15} />
              <span>
                {member.id} · {member.roleType === 'lead' ? 'Team Lead' : 'Developer'}
              </span>
            </div>
            <div className="role-meta-item">
              <Mail size={15} />
              <span>{member.email}</span>
            </div>
            <div className="role-meta-item">
              <Phone size={15} />
              <span>{member.phone || 'Not provided'}</span>
            </div>
            <div className="role-meta-item">
              <Briefcase size={15} />
              <span>
                {member.experience ? `${member.experience} experience` : 'Experience not set'}
              </span>
            </div>
          </div>

          <div className="role-detail-section">
            <span className="role-card-section-label">Technologies</span>
            <div className="role-skills-list">
              {(member.skills?.length ? member.skills : ['General']).map((skill) => (
                <span key={skill} className="role-skill-chip">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="role-card-footer">
            <span>Assigned Projects:</span>
            <strong>{assignedProjectIds.length > 0 ? assignedProjectIds.join(', ') : 'None'}</strong>
          </div>
        </div>
      )}
    </Modal>
  );
}
