import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { extractMemberBaseName } from '@/utils/format';
import { EmptyState } from '@/components/common/EmptyState';
import { CompletedProjectCard } from '@/components/completed/CompletedProjectCard';
import { RoleDetailsModal } from '@/components/roles/RoleDetailsModal';

function getAssignedProjectIds(member, assignments) {
  const matched = [];
  Object.entries(assignments || {}).forEach(([projectId, entry]) => {
    if (member.roleType === 'lead') {
      if (entry.teamLead?.startsWith(`${member.name} (`) || entry.teamLead === member.name) {
        matched.push(projectId);
      }
    } else if (entry.teamMembers?.includes(member.name)) {
      matched.push(projectId);
    }
  });
  return matched;
}

export default function CompletedPage() {
  const { items: projects, assignments } = useSelector((state) => state.projects);
  const teamMembers = useSelector((state) => state.roles.members);
  const [selectedMember, setSelectedMember] = useState(null);

  const completedEntries = useMemo(() => {
    return projects
      .filter((p) => String(p.status).toLowerCase().includes('complete') || p.progress >= 100)
      .map((project) => {
        const assignment = assignments[project.id] || null;
        const leadName = extractMemberBaseName(assignment?.teamLead);
        const leadMember = leadName ? teamMembers.find((m) => m.name === leadName) || null : null;
        const devMembers = (assignment?.teamMembers || [])
          .map((name) => teamMembers.find((m) => m.name === name))
          .filter(Boolean);
        return { project, assignment, leadMember, devMembers };
      });
  }, [projects, assignments, teamMembers]);

  const uniqueEmployeeCount = useMemo(() => {
    const set = new Set();
    completedEntries.forEach(({ leadMember, devMembers }) => {
      if (leadMember) set.add(leadMember.id);
      devMembers.forEach((d) => set.add(d.id));
    });
    return set.size;
  }, [completedEntries]);

  const uniqueLeadCount = useMemo(() => {
    return new Set(
      completedEntries
        .map(({ leadMember }) => leadMember?.id)
        .filter(Boolean)
    ).size;
  }, [completedEntries]);

  const uniqueDeveloperCount = useMemo(() => {
    const developers = new Set();
    completedEntries.forEach(({ devMembers }) => {
      devMembers.forEach((developer) => developers.add(developer.id));
    });
    return developers.size;
  }, [completedEntries]);

  return (
    <section className="content-section page-view active-page" id="completed">
      <div className="section-heading progress-page-heading">
        <div>
          <h2>Completed Projects</h2>
          <p className="client-page-subtitle">
            Delivered projects with assign, start, and end dates plus team lead and developers
            involved.
          </p>
        </div>

        <span className="client-count" id="completedProjectsBadge">
          Completed: {completedEntries.length}
        </span>
      </div>

      <div className="completed-summary-grid">
        <div className="role-stat-card is-available">
          <span className="role-stat-label">Completed Projects</span>
          <strong id="completedTotalCount">{completedEntries.length}</strong>
          <small className="kpi-subtext">of {projects.length} total projects</small>
        </div>

        <div className="role-stat-card">
          <span className="role-stat-label">Team Leads Involved</span>
          <strong id="completedLeadsCount">{uniqueLeadCount}</strong>
          <small className="kpi-subtext">Unique team leads across completed projects</small>
        </div>

        <div className="role-stat-card is-dev">
          <span className="role-stat-label">Developers Involved</span>
          <strong id="completedDevelopersCount">{uniqueDeveloperCount}</strong>
          <small className="kpi-subtext">Unique developers across completed projects</small>
        </div>
      </div>

      <div id="completedProjectsDirectory" className="completed-projects-list">
        {completedEntries.length === 0 ? (
          <EmptyState title="No completed projects yet" description="Completed projects will appear here once delivered." />
        ) : (
          completedEntries.map((entry) => (
            <CompletedProjectCard
              key={entry.project.id}
              project={entry.project}
              assignment={entry.assignment}
              leadMember={entry.leadMember}
              devMembers={entry.devMembers}
              onSelectMember={setSelectedMember}
            />
          ))
        )}
      </div>

      <RoleDetailsModal
        member={selectedMember}
        assignedProjectIds={selectedMember ? getAssignedProjectIds(selectedMember, assignments) : []}
        onClose={() => setSelectedMember(null)}
      />
    </section>
  );
}
