import { useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { saveProjectAssignment, selectProject } from '@/store/slices/projectsSlice';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { usePagination } from '@/hooks/usePagination';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Pagination } from '@/components/common/Pagination';
import { ProjectsTable } from '@/components/projects/ProjectsTable';
import { ProjectOverviewPanel } from '@/components/projects/ProjectOverviewPanel';
import { AssignProjectForm } from '@/components/projects/AssignProjectForm';
import { ProjectRequestsManager } from '@/components/projects/ProjectRequestsManager';
import ClientProjectsPage from '@/pages/ClientProjectsPage';

const STATUS_FILTERS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Completed', label: 'Completed' },
  { value: 'In Progress', label: 'In Progress' },
  { value: 'Pending', label: 'Pending' },
];

const SORT_OPTIONS = [
  { value: 'id', label: 'Sort: Project ID' },
  { value: 'progressDesc', label: 'Sort: Progress High→Low' },
  { value: 'progressAsc', label: 'Sort: Progress Low→High' },
  { value: 'name', label: 'Sort: Name A→Z' },
];

export default function ProjectsPage() {
  const { role } = useAuth();
  if (role === 'customer') return <ClientProjectsPage />;
  return <AdminProjectsPage />;
}

function AdminProjectsPage() {
  const dispatch = useDispatch();
  const { can, role } = useAuth();
  const { items, assignments, selectedProjectId } = useSelector((state) => state.projects);
  const teamMembers = useSelector((state) => state.roles.members);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('id');

  const debouncedSearch = useDebounce(search, 180);

  const visibleProjects = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const filtered = items.filter((project) => {
      const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
      const matchesQuery =
        !query ||
        project.id.toLowerCase().includes(query) ||
        project.name.toLowerCase().includes(query) ||
        project.client.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });

    return filtered.slice().sort((a, b) => {
      if (sortBy === 'progressDesc') return b.progress - a.progress;
      if (sortBy === 'progressAsc') return a.progress - b.progress;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return a.id.localeCompare(b.id);
    });
  }, [items, debouncedSearch, statusFilter, sortBy]);

  const pagination = usePagination(visibleProjects, 5);
  const activeProject =
    items.find((p) => p.id === selectedProjectId) ||
    pagination.paginatedItems[0] ||
    visibleProjects[0] ||
    items[0] ||
    null;
  const activeAssignment = activeProject ? assignments[activeProject.id] || null : null;

  const handleSaveAssignment = async (projectId, assignment) => {
    const res = await dispatch(saveProjectAssignment({ projectId, assignment }));
    if (saveProjectAssignment.rejected.match(res)) throw new Error(res.payload);
  };

  return (
    <section className="content-section page-view active-page" id="projects">
      <div className="section-heading">
        <div>
          <h2>Projects</h2>
          <p className="client-page-subtitle">
            Click a project to inspect its overview and assign it to employees.
          </p>
        </div>

        <div className="project-heading-actions">
          {role === 'admin' && <ProjectRequestsManager />}
          <span className="client-count" id="projectCountBadge">
            Total Projects: {items.length}
          </span>
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={(value) => {
          setSearch(value);
          pagination.resetPage();
        }}
        searchPlaceholder="Search projects or clients..."
        filterOptions={STATUS_FILTERS}
        filterValue={statusFilter}
        onFilterChange={(value) => {
          setStatusFilter(value);
          pagination.resetPage();
        }}
        filterLabel="Filter projects by status"
        sortOptions={SORT_OPTIONS}
        sortValue={sortBy}
        onSortChange={(value) => {
          setSortBy(value);
          pagination.resetPage();
        }}
      />

      <ProjectsTable
        projects={pagination.paginatedItems}
        selectedProjectId={activeProject?.id || null}
        onSelectProject={(id) => dispatch(selectProject(id))}
      />

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setCurrentPage}
      />

      <div className="project-bottom-grid">
        <ProjectOverviewPanel project={activeProject} assignment={activeAssignment} />
        <AssignProjectForm
          projects={items}
          selectedProjectId={activeProject?.id || ''}
          assignments={assignments}
          teamMembers={teamMembers}
          onSelectProject={(id) => dispatch(selectProject(id))}
          onSaveAssignment={handleSaveAssignment}
          canAssign={can('ASSIGN_PROJECT')}
        />
      </div>

    </section>
  );
}
