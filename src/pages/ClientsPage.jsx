import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import {
  clearSelectedClient,
  selectClient,
  sendClientMessage,
  updateClientApproval,
} from '@/store/slices/clientsSlice';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { usePagination } from '@/hooks/usePagination';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { Pagination } from '@/components/common/Pagination';
import { ClientsTable } from '@/components/clients/ClientsTable';
import { ClientProjectDetailsPanel } from '@/components/clients/ClientProjectDetailsPanel';
import { ClientChatPanel } from '@/components/clients/ClientChatPanel';
import ClientContactsPage from '@/pages/ClientContactsPage';
import { useClientConversationSync } from '@/hooks/useClientConversationSync';

const STATUS_FILTERS = [
  { value: 'all', label: 'All Statuses' },
  { value: 'Active', label: 'Active' },
  { value: 'Pending', label: 'Pending' },
];

export default function ClientsPage() {
  const { role } = useAuth();
  if (role === 'customer') return <ClientContactsPage />;
  return <AdminClientsPage />;
}

function AdminClientsPage() {
  const dispatch = useDispatch();
  const { can } = useAuth();
  useClientConversationSync();
  const [searchParams] = useSearchParams();
  const requestedClientId = searchParams.get('clientId');
  const { items, conversations, selectedClientId, activeChatClient } = useSelector(
    (state) => state.clients
  );

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const debouncedSearch = useDebounce(search, 180);

  const filteredClients = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    return items.filter((client) => {
      const matchesStatus = statusFilter === 'all' || client.status === statusFilter;
      const matchesQuery =
        !query ||
        client.id.toLowerCase().includes(query) ||
        client.clientName.toLowerCase().includes(query) ||
        client.organization.toLowerCase().includes(query) ||
        client.projectName.toLowerCase().includes(query);
      return matchesStatus && matchesQuery;
    });
  }, [items, debouncedSearch, statusFilter]);

  const pagination = usePagination(filteredClients, 5);
  const selectedClient = items.find((c) => c.id === selectedClientId) || null;
  const chatClientName = selectedClient?.clientName || activeChatClient || items[0]?.clientName || '';
  const chatMessages = conversations[chatClientName] || [];

  useEffect(() => {
    if (!requestedClientId) return;
    const requestedClient = items.find((client) => client.id === requestedClientId);
    if (requestedClient && requestedClient.id !== selectedClientId) {
      dispatch(selectClient(requestedClient.id));
    }
  }, [dispatch, items, requestedClientId, selectedClientId]);

  const handleApproval = (clientId, approval) => {
    dispatch(updateClientApproval({ clientId, approval }));
  };

  const handleSendMessage = async (clientName, message) => {
    const result = await dispatch(sendClientMessage({ clientName, message }));
    if (sendClientMessage.rejected.match(result)) {
      throw new Error(result.payload || 'Unable to send your message.');
    }
  };

  return (
    <section className="content-section page-view active-page" id="clients">
      <div className="section-heading">
        <div>
          <h2>Clients</h2>
          <p className="client-page-subtitle">
            Click a client to view full project details and open their chat.
          </p>
        </div>

        <span className="client-count">Total Clients: {items.length}</span>
      </div>

      <SearchFilterBar
        className="clients-toolbar-compact"
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          pagination.resetPage();
        }}
        searchPlaceholder="Search clients, organizations, or projects..."
        filterOptions={STATUS_FILTERS}
        filterValue={statusFilter}
        onFilterChange={(val) => {
          setStatusFilter(val);
          pagination.resetPage();
        }}
        filterLabel="Filter clients by status"
      />

      <ClientsTable
        clients={pagination.paginatedItems}
        selectedClientId={selectedClientId}
        onSelectClient={(client) => dispatch(selectClient(client.id))}
      />

      <Pagination
        currentPage={pagination.currentPage}
        totalPages={pagination.totalPages}
        totalItems={pagination.totalItems}
        pageSize={pagination.pageSize}
        onPageChange={pagination.setCurrentPage}
      />

      <div className="client-bottom-grid">
        <ClientProjectDetailsPanel
          clients={items}
          selectedClient={selectedClient}
          onSelectClient={(client) => dispatch(selectClient(client.id))}
          onBackToAll={() => dispatch(clearSelectedClient())}
          onUpdateApproval={handleApproval}
          canApprove={can('APPROVE_CLIENT_PROJECT')}
        />

        <ClientChatPanel
          clientName={chatClientName}
          messages={chatMessages}
          onSendMessage={handleSendMessage}
          disabled={!can('CHAT_AS_CLIENT')}
        />
      </div>

    </section>
  );
}
