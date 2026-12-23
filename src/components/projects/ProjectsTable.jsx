import { useEffect, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { themeQuartz } from 'ag-grid-community';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import '@/components/common/registerAgGridModules';

const DEFAULT_COL_DEF = {
  resizable: false,
  suppressMovable: true,
};

const PROJECT_COLUMNS = [
  { headerName: 'Project ID', field: 'id', minWidth: 82, flex: 0.8, cellClass: 'project-id-cell' },
  { headerName: 'Project Name', field: 'name', minWidth: 110, flex: 1.6, cellClass: 'project-name-cell' },
  { headerName: 'Client', field: 'client', minWidth: 90, flex: 1.2 },
  {
    headerName: 'Progress',
    field: 'progress',
    valueFormatter: ({ value }) => `${value}%`,
    minWidth: 70,
    flex: 0.8,
    headerClass: 'project-grid-centered-header',
    cellClass: 'project-grid-centered-cell',
  },
  {
    headerName: 'Status',
    field: 'status',
    cellRenderer: ({ value }) => <StatusBadge label={value} />,
    minWidth: 80,
    flex: 1,
    headerClass: 'project-grid-centered-header',
    cellClass: 'project-grid-centered-cell project-status-cell',
  },
  {
    headerName: 'Deadline',
    field: 'deadline',
    minWidth: 82,
    flex: 0.95,
    headerClass: 'project-grid-centered-header',
    cellClass: 'project-grid-centered-cell',
  },
];

export function ProjectsTable({ projects, selectedProjectId, onSelectProject }) {
  const gridRef = useRef(null);
  const rowClassRules = useMemo(
    () => ({
      'selected-project-row': ({ data }) => data?.id === selectedProjectId,
    }),
    [selectedProjectId]
  );

  useEffect(() => {
    gridRef.current?.api?.redrawRows();
  }, [selectedProjectId]);

  if (!projects.length) {
    return <EmptyState title="No projects found" description="Adjust search/filters or add a new project." />;
  }

  return (
    <div className="projects-table-wrapper projects-ag-grid" role="region" aria-label="Projects table">
      <AgGridReact
        ref={gridRef}
        theme={themeQuartz}
        rowData={projects}
        columnDefs={PROJECT_COLUMNS}
        defaultColDef={DEFAULT_COL_DEF}
        getRowId={({ data }) => data.id}
        getRowClass={() => 'clickable-project-row'}
        rowClassRules={rowClassRules}
        rowHeight={42}
        headerHeight={40}
        domLayout="autoHeight"
        suppressHorizontalScroll
        onRowClicked={({ data }) => data && onSelectProject(data.id)}
        onCellKeyDown={({ event, data }) => {
          if (data && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            onSelectProject(data.id);
          }
        }}
      />
    </div>
  );
}
