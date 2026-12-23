import { useEffect, useMemo, useRef } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { themeQuartz } from 'ag-grid-community';
import { EmptyState } from '@/components/common/EmptyState';
import '@/components/common/registerAgGridModules';

const DEFAULT_COL_DEF = {
  sortable: true,
  resizable: true,
  suppressMovable: true,
};

const CLIENT_COLUMNS = [
  { headerName: 'Client ID', field: 'id', minWidth: 120, flex: 0.9 },
  { headerName: 'Client Name', field: 'clientName', minWidth: 155, flex: 1.15 },
  { headerName: 'Organization', field: 'organization', minWidth: 155, flex: 1.15 },
  { headerName: 'Budget', field: 'budget', minWidth: 125, flex: 0.9 },
  {
    headerName: 'Description',
    valueGetter: ({ data }) => data?.shortDescription || data?.description || '',
    minWidth: 240,
    flex: 1.8,
  },
];

export function ClientsTable({ clients, selectedClientId, onSelectClient }) {
  const gridRef = useRef(null);
  const rowClassRules = useMemo(
    () => ({
      'selected-client': ({ data }) => data?.id === selectedClientId,
    }),
    [selectedClientId]
  );

  useEffect(() => {
    gridRef.current?.api?.redrawRows();
  }, [selectedClientId]);

  if (!clients.length) {
    return <EmptyState title="No clients found" description="Try adjusting your search or filter criteria." />;
  }

  return (
    <div className="clients-table-wrapper clients-ag-grid" role="region" aria-label="Clients table">
      <AgGridReact
        ref={gridRef}
        theme={themeQuartz}
        rowData={clients}
        columnDefs={CLIENT_COLUMNS}
        defaultColDef={DEFAULT_COL_DEF}
        getRowId={({ data }) => data.id}
        getRowClass={() => 'clickable-client'}
        rowClassRules={rowClassRules}
        rowHeight={34}
        headerHeight={36}
        domLayout="autoHeight"
        onRowClicked={({ data }) => data && onSelectClient(data)}
        onCellKeyDown={({ event, data }) => {
          if (data && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            onSelectClient(data);
          }
        }}
      />
    </div>
  );
}
