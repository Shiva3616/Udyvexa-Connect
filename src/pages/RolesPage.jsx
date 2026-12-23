import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { UserPlus } from 'lucide-react';
import { addRoleMember } from '@/store/slices/rolesSlice';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { EmptyState } from '@/components/common/EmptyState';
import { RoleCard } from '@/components/roles/RoleCard';
import { RoleDetailsModal } from '@/components/roles/RoleDetailsModal';
import { AddRoleModal } from '@/components/roles/AddRoleModal';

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

export default function RolesPage() {
  const dispatch = useDispatch();
  const { can } = useAuth();
  const members = useSelector((state) => state.roles.members);
  const assignments = useSelector((state) => state.projects.assignments);

  const [roleFilter, setRoleFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selectedMember, setSelectedMember] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [actionMsg, setActionMsg] = useState('');

  const debouncedSearch = useDebounce(search, 180);

  const leads = useMemo(() => members.filter((m) => m.roleType === 'lead'), [members]);
  const devs = useMemo(() => members.filter((m) => m.roleType === 'developer'), [members]);
  const activeCount = useMemo(
    () => members.filter((m) => m.status === 'Active' || m.status === 'Available').length,
    [members]
  );

  const filterFn = (list) => {
    const query = debouncedSearch.trim().toLowerCase();
    if (!query) return list;
    return list.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        m.designation.toLowerCase().includes(query) ||
        m.skills?.some((s) => s.toLowerCase().includes(query))
    );
  };

  const visibleLeads = roleFilter === 'developer' ? [] : filterFn(leads);
  const visibleDevs = roleFilter === 'lead' ? [] : filterFn(devs);

  const handleAddMember = async (values) => {
    const res = await dispatch(addRoleMember(values));
    if (addRoleMember.rejected.match(res)) {
      throw new Error(res.payload);
    }
    setActionMsg(`${res.payload.name} (${res.payload.roleType === 'lead' ? 'Team Lead' : 'Developer'}) added and synced across Projects.`);
  };

  return (
    <section className="content-section page-view active-page" id="roles">
      <div className="section-heading roles-page-heading">
        <div>
          <h2>Roles</h2>
          <p className="client-page-subtitle">
            View all team leads and developers, and add new team members.
          </p>
        </div>

        {can('ADD_ROLE_MEMBER') && (
          <button
            type="button"
            className="primary-btn"
            id="openAddRoleBtn"
            onClick={() => setAddModalOpen(true)}
          >
            <UserPlus size={16} />
            <span>Add Team Lead / Developer</span>
          </button>
        )}
      </div>

      <div className="roles-summary-grid">
        <div className="role-stat-card">
          <span className="role-stat-label">Total Members</span>
          <strong id="rolesTotalCount">{members.length}</strong>
        </div>
        <div className="role-stat-card is-lead">
          <span className="role-stat-label">Team Leads</span>
          <strong id="rolesLeadCount">{leads.length}</strong>
        </div>
        <div className="role-stat-card is-dev">
          <span className="role-stat-label">Developers</span>
          <strong id="rolesDevCount">{devs.length}</strong>
        </div>
        <div className="role-stat-card is-available">
          <span className="role-stat-label">Available / Active</span>
          <strong id="rolesActiveCount">{activeCount}</strong>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 12 }}>
        <div className="roles-filter-bar" role="tablist" aria-label="Filter team roles">
          <button
            type="button"
            className={`role-filter-btn${roleFilter === 'all' ? ' active' : ''}`}
            onClick={() => setRoleFilter('all')}
          >
            All ({members.length})
          </button>
          <button
            type="button"
            className={`role-filter-btn${roleFilter === 'lead' ? ' active' : ''}`}
            onClick={() => setRoleFilter('lead')}
          >
            Team Leads ({leads.length})
          </button>
          <button
            type="button"
            className={`role-filter-btn${roleFilter === 'developer' ? ' active' : ''}`}
            onClick={() => setRoleFilter('developer')}
          >
            Developers ({devs.length})
          </button>
        </div>

        <SearchFilterBar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search name or technology..."
        />
      </div>

      {actionMsg && (
        <p className="assign-form-message success roles-action-message" role="status">
          {actionMsg}
        </p>
      )}

      <div id="rolesDirectory">
        {visibleLeads.length === 0 && visibleDevs.length === 0 ? (
          <EmptyState title="No team members matched" description="Try another name or technology keyword." />
        ) : (
          <>
            {visibleLeads.length > 0 && (
              <div className="roles-group">
                <div className="roles-group-header">
                  <div>
                    <h3>Team Leads</h3>
                    <p>Technical leaders overseeing delivery, architecture, and reviews.</p>
                  </div>
                  <span className="client-count">
                    {visibleLeads.length} {visibleLeads.length === 1 ? 'member' : 'members'}
                  </span>
                </div>
                <div className="roles-cards-grid">
                  {visibleLeads.map((member) => (
                    <RoleCard
                      key={member.id}
                      member={member}
                      assignedProjectIds={getAssignedProjectIds(member, assignments)}
                      onSelect={setSelectedMember}
                    />
                  ))}
                </div>
              </div>
            )}

            {visibleDevs.length > 0 && (
              <div className="roles-group">
                <div className="roles-group-header">
                  <div>
                    <h3>Developers</h3>
                    <p>Engineers building frontend, backend, mobile, UI/UX, and QA deliverables.</p>
                  </div>
                  <span className="client-count">
                    {visibleDevs.length} {visibleDevs.length === 1 ? 'member' : 'members'}
                  </span>
                </div>
                <div className="roles-cards-grid">
                  {visibleDevs.map((member) => (
                    <RoleCard
                      key={member.id}
                      member={member}
                      assignedProjectIds={getAssignedProjectIds(member, assignments)}
                      onSelect={setSelectedMember}
                    />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      <RoleDetailsModal
        member={selectedMember}
        assignedProjectIds={selectedMember ? getAssignedProjectIds(selectedMember, assignments) : []}
        onClose={() => setSelectedMember(null)}
      />

      <AddRoleModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        onAddMember={handleAddMember}
      />
    </section>
  );
}
