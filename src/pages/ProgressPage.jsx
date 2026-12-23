import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { extractMemberBaseName } from '@/utils/format';
import { useDebounce } from '@/hooks/useDebounce';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { EmptyState } from '@/components/common/EmptyState';
import { ProgressProjectCard } from '@/components/progress/ProgressProjectCard';
import { ProjectProgressModal } from '@/components/progress/ProjectProgressModal';
import { ProgressSummaryTable } from '@/components/progress/ProgressSummaryTable';

function getStatusKey(project) {
  const s = String(project.status || '').toLowerCase();
  if (s.includes('complete') || project.progress >= 100) return 'completed';
  if (s.includes('progress')) return 'progress';
  return 'pending';
}

export default function ProgressPage() {
  const { items: projects, assignments, metrics: projectMetrics } = useSelector(
    (state) => state.projects
  );
  const teamMembers = useSelector((state) => state.roles.members);

  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('progressDesc');
  const [search, setSearch] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState(null);

  const debouncedSearch = useDebounce(search, 180);

  const allItems = useMemo(() => {
    return projects.map((project) => {
      const progressPct = Math.max(0, Math.min(100, Number(project.progress) || 0));
      const pendingPct = Math.max(0, 100 - progressPct);
      const assignment = assignments[project.id] || null;
      const leadName = extractMemberBaseName(assignment?.teamLead);
      const leadMember = leadName ? teamMembers.find((m) => m.name === leadName) || null : null;
      const devMembers = (assignment?.teamMembers || [])
        .map((devName) => teamMembers.find((m) => m.name === devName))
        .filter(Boolean);
      const allNames = [
        ...(leadMember ? [leadMember.name] : []),
        ...devMembers.map((d) => d.name),
      ];
      const storedMetrics = projectMetrics[project.id] || {};
      return {
        project,
        progressPct,
        pendingPct,
        statusKey: getStatusKey(project),
        assignment,
        metrics: {
          milestonesDone: storedMetrics.milestonesDone ?? Math.round(progressPct / 20),
          milestonesTotal: storedMetrics.milestonesTotal ?? 5,
          clientRating: storedMetrics.clientRating ?? 4.5,
          completedDate: storedMetrics.completedDate ?? null,
        },
        team: { leadMember, devMembers, allNames },
      };
    });
  }, [projects, assignments, projectMetrics, teamMembers]);

  const selectedItem = allItems.find((item) => item.project.id === selectedProjectId) || null;

  const completedItems = allItems.filter((p) => p.statusKey === 'completed');
  const inProgressItems = allItems.filter((p) => p.statusKey === 'progress');
  const pendingItems = allItems.filter((p) => p.statusKey === 'pending');

  const totalCount = allItems.length;
  const overallAvg =
    totalCount > 0 ? allItems.reduce((sum, p) => sum + p.progressPct, 0) / totalCount : 0;
  const remainingPct = Math.max(0, 100 - overallAvg);

  const visibleItems = useMemo(() => {
    const statusOrder = { completed: 0, progress: 1, pending: 2 };
    const query = debouncedSearch.trim().toLowerCase();
    const filtered = allItems.filter((item) => {
      const matchesStatus = statusFilter === 'all' || item.statusKey === statusFilter;
      const matchesQuery =
        !query ||
        item.project.name.toLowerCase().includes(query) ||
        item.project.id.toLowerCase().includes(query) ||
        item.project.client.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });

    return filtered.slice().sort((a, b) => {
      if (sortBy === 'progressAsc') {
        return a.progressPct - b.progressPct || a.project.name.localeCompare(b.project.name);
      }
      if (sortBy === 'name') {
        return a.project.name.localeCompare(b.project.name);
      }
      if (sortBy === 'status') {
        return statusOrder[a.statusKey] - statusOrder[b.statusKey] || b.progressPct - a.progressPct;
      }
      return b.progressPct - a.progressPct || a.project.name.localeCompare(b.project.name);
    });
  }, [allItems, statusFilter, sortBy, debouncedSearch]);

  const pctShare = (n) => (totalCount > 0 ? Math.round((n / totalCount) * 100) : 0);

  return (
    <section className="content-section page-view active-page" id="progress">
      <div className="section-heading progress-page-heading">
        <div>
          <h2>Project Progress &amp; Metrics</h2>
          <p className="client-page-subtitle">
            Track total project completion, pending vs completed breakdown, project metrics, and
            assigned employees.
          </p>
        </div>

        <span className="client-count" id="progressProjectsBadge">
          Total Projects: {totalCount}
        </span>
      </div>

      <div className="progress-overview-layout">
        <div className="progress-card progress-overall-card">
          <div className="progress-overall-top">
            <div>
              <h3>Total Project Completion</h3>
              <p id="overallProjectsMeta">
                {completedItems.length} completed · {inProgressItems.length} in progress ·{' '}
                {pendingItems.length} pending ({totalCount} total projects).
              </p>
            </div>
            <div className="progress-value" id="overallProgressValue">
              {overallAvg.toFixed(1)}%
            </div>
          </div>

          <div className="overall-progress-track">
            <div id="overallProgressBar" style={{ width: `${overallAvg.toFixed(1)}%` }} />
          </div>
        </div>

        <div className="progress-kpi-grid">
          <div className="role-stat-card is-available">
            <span className="role-stat-label">Completed Projects</span>
            <strong>{completedItems.length}</strong>
            <small className="kpi-subtext">{pctShare(completedItems.length)}% of total projects</small>
          </div>
          <div className="role-stat-card is-dev">
            <span className="role-stat-label">In Progress Projects</span>
            <strong>{inProgressItems.length}</strong>
            <small className="kpi-subtext">{pctShare(inProgressItems.length)}% of total projects</small>
          </div>
          <div className="role-stat-card is-pending-stat">
            <span className="role-stat-label">Pending Projects</span>
            <strong>{pendingItems.length}</strong>
            <small className="kpi-subtext">{pctShare(pendingItems.length)}% of total projects</small>
          </div>
          <div className="role-stat-card">
            <span className="role-stat-label">Pending Work Remaining</span>
            <strong>{remainingPct.toFixed(1)}%</strong>
            <small className="kpi-subtext">
              {inProgressItems.length + pendingItems.length} active/pending project(s)
            </small>
          </div>
        </div>
      </div>

      <div className="progress-controls-bar">
        <div className="roles-filter-bar progress-filter-pills" role="tablist" aria-label="Filter projects by status">
          <button
            type="button"
            className={`progress-filter-btn${statusFilter === 'all' ? ' active' : ''}`}
            onClick={() => setStatusFilter('all')}
          >
            All ({totalCount})
          </button>
          <button
            type="button"
            className={`progress-filter-btn${statusFilter === 'completed' ? ' active' : ''}`}
            onClick={() => setStatusFilter('completed')}
          >
            Completed ({completedItems.length})
          </button>
          <button
            type="button"
            className={`progress-filter-btn${statusFilter === 'progress' ? ' active' : ''}`}
            onClick={() => setStatusFilter('progress')}
          >
            In Progress ({inProgressItems.length})
          </button>
          <button
            type="button"
            className={`progress-filter-btn${statusFilter === 'pending' ? ' active' : ''}`}
            onClick={() => setStatusFilter('pending')}
          >
            Pending ({pendingItems.length})
          </button>
        </div>

        <div className="progress-sort-control">
          <label htmlFor="progressSortSelect">Sort by:</label>
          <select
            id="progressSortSelect"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="progressDesc">Completion (High → Low)</option>
            <option value="progressAsc">Completion (Low → High)</option>
            <option value="name">Project Name (A → Z)</option>
            <option value="status">Status</option>
          </select>
        </div>
      </div>

      <SearchFilterBar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search project name, ID, or client..."
      />

      <div id="progressDirectory">
        {visibleItems.length === 0 ? (
          <EmptyState title="No projects match this filter" description="Adjust search or status pills." />
        ) : (
          <div className="perf-cards-grid">
            {visibleItems.map((item) => (
              <ProgressProjectCard
                key={item.project.id}
                item={item}
                onSelect={(selected) => setSelectedProjectId(selected.project.id)}
              />
            ))}
          </div>
        )}
      </div>

      <ProgressSummaryTable items={visibleItems} />

      <ProjectProgressModal item={selectedItem} onClose={() => setSelectedProjectId(null)} />
    </section>
  );
}
