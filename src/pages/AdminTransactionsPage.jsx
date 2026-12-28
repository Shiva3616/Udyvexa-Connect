import { useMemo, useState } from 'react';
import { Download, ReceiptText } from 'lucide-react';
import { useSelector } from 'react-redux';
import { AgGridReact } from 'ag-grid-react';
import { themeQuartz } from 'ag-grid-community';
import { EmptyState } from '@/components/common/EmptyState';
import { Modal } from '@/components/common/Modal';
import { getDemoTransactions } from '@/utils/demoTransactions';
import '@/components/common/registerAgGridModules';

const normalize = (value) => String(value || '').trim().toLowerCase();
const DEFAULT_COL_DEF = {
  sortable: true,
  resizable: true,
  suppressMovable: true,
};

const downloadPaymentSlip = (transaction) => {
  const slip = [
    'UDYVEXA — DEMO PAYMENT SLIP',
    'SAMPLE ONLY · NOT A PAYMENT RECEIPT',
    '',
    `Transaction: ${transaction.id}`,
    `Client: ${transaction.clientName}`,
    `Organization: ${transaction.organization}`,
    `Project: ${transaction.projectName}`,
    `Date: ${transaction.date}`,
    `Method: ${transaction.method}`,
    `Amount: ${transaction.amount}`,
    '',
    'This illustrative record is not proof of payment. No money was charged.',
  ].join('\n');
  const blob = new Blob([slip], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `udyvexa-demo-payment-slip-${transaction.id}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
};

export default function AdminTransactionsPage() {
  const projects = useSelector((state) => state.projects.items);
  const assignments = useSelector((state) => state.projects.assignments);
  const clients = useSelector((state) => state.clients.items);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const transactions = getDemoTransactions(projects);
  const selectedProject = selectedTransaction
    ? projects.find((project) => project.id === selectedTransaction.projectId)
    : null;
  const selectedClient = selectedTransaction
    ? clients.find(
        (client) =>
          normalize(client.organization) === normalize(selectedTransaction.organization)
      ) ||
      clients.find((client) => normalize(client.clientName) === normalize(selectedTransaction.clientName))
    : null;
  const selectedAssignment = selectedProject ? assignments[selectedProject.id] : null;
  const columnDefs = useMemo(
    () => [
      {
        headerName: 'Transaction',
        field: 'id',
        minWidth: 140,
        flex: 1.05,
        cellRenderer: ({ data }) => (
          <button
            type="button"
            className="transaction-id-button"
            aria-haspopup="dialog"
            onClick={() => setSelectedTransaction(data)}
          >
            {data.id}
          </button>
        ),
      },
      { headerName: 'Client', field: 'clientName', minWidth: 115, flex: 0.9 },
      { headerName: 'Organization', field: 'organization', minWidth: 135, flex: 1.1 },
      { headerName: 'Project', field: 'projectName', minWidth: 145, flex: 1.2 },
      { headerName: 'Date', field: 'date', minWidth: 105, flex: 0.85 },
      { headerName: 'Method', field: 'method', minWidth: 135, flex: 1.1 },
      {
        headerName: 'Amount',
        field: 'amount',
        minWidth: 100,
        flex: 0.8,
        cellClass: 'client-portal-amount',
      },
      {
        headerName: 'Payment Slip',
        minWidth: 145,
        flex: 1,
        sortable: false,
        cellClass: 'payment-slip-cell',
        cellRenderer: ({ data }) => (
          <button
            type="button"
            className="client-payment-slip-download"
            aria-label={`Download payment slip for ${data.projectName}`}
            onClick={() => downloadPaymentSlip(data)}
          >
            <Download size={14} /> Download Slip
          </button>
        ),
      },
    ],
    []
  );

  return (
    <section className="content-section page-view active-page" id="adminTransactions">
      <div className="section-heading">
        <div>
          <h2>All Client Transactions</h2>
          <p className="section-subtitle">Illustrative payment entries across all client projects.</p>
        </div>
        <span className="client-count">{transactions.length} Demo Records</span>
      </div>

      <div className="client-portal-demo-notice" role="note">
        <ReceiptText size={18} />
        <p>
          <strong>Sample data only.</strong> These example amounts are generated from project
          budgets and are not actual charges, receipts, or payment confirmations.
        </p>
      </div>

      {transactions.length === 0 ? (
        <EmptyState
          title="No demo transactions available"
          description="Transactions will appear when a project has a budget."
        />
      ) : (
        <div
          className="transaction-table-wrapper"
          role="region"
          aria-label="Transactions table"
          tabIndex={0}
        >
          <div className="transactions-ag-grid">
            <AgGridReact
              theme={themeQuartz}
              rowData={transactions}
              columnDefs={columnDefs}
              defaultColDef={DEFAULT_COL_DEF}
              getRowId={({ data }) => data.id}
              rowHeight={38}
              headerHeight={38}
              domLayout="autoHeight"
              suppressRowVirtualisation
            />
          </div>
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedTransaction)}
        onClose={() => setSelectedTransaction(null)}
        labelledby="transactionDetailsTitle"
        className="transaction-details-modal"
        title="Transaction Details"
        subtitle={selectedTransaction?.id}
        footer={
          <button type="button" className="cancel-btn" onClick={() => setSelectedTransaction(null)}>
            Close
          </button>
        }
      >
        {selectedTransaction && (
          <div className="transaction-detail-sections">
            <section className="transaction-detail-section">
              <h3>Payment Details</h3>
              <div className="transaction-detail-grid">
                <div className="transaction-detail-field">
                  <span>Transaction ID</span>
                  <strong>{selectedTransaction.id}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Amount</span>
                  <strong>{selectedTransaction.amount}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Date</span>
                  <strong>{selectedTransaction.date}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Method</span>
                  <strong>{selectedTransaction.method}</strong>
                </div>
              </div>
            </section>

            <section className="transaction-detail-section">
              <h3>Customer Details</h3>
              <div className="transaction-detail-grid">
                <div className="transaction-detail-field">
                  <span>Client ID</span>
                  <strong>{selectedClient?.id || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Customer Name</span>
                  <strong>{selectedClient?.clientName || selectedTransaction.clientName}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Organization</span>
                  <strong>{selectedClient?.organization || selectedTransaction.organization}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Client Status</span>
                  <strong>{selectedClient?.status || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Approval Status</span>
                  <strong>{selectedClient?.approval || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Client Overview Status</span>
                  <strong>{selectedClient?.overviewStatus || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Client Project</span>
                  <strong>{selectedClient?.projectName || selectedTransaction.projectName}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Client Project Budget</span>
                  <strong>{selectedClient?.budget || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Client Project Deadline</span>
                  <strong>{selectedClient?.deadline || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Client Project Progress</span>
                  <strong>
                    {selectedClient ? `${selectedClient.progress}%` : 'Not available'}
                  </strong>
                </div>
                {selectedClient?.shortDescription && (
                  <div className="transaction-detail-field transaction-detail-wide">
                    <span>Client Project Summary</span>
                    <strong>{selectedClient.shortDescription}</strong>
                  </div>
                )}
                <div className="transaction-detail-field transaction-detail-wide">
                  <span>Client Project Description</span>
                  <strong>{selectedClient?.description || 'Not available'}</strong>
                </div>
              </div>
            </section>

            <section className="transaction-detail-section">
              <h3>Project Details</h3>
              <div className="transaction-detail-grid">
                <div className="transaction-detail-field">
                  <span>Project ID</span>
                  <strong>{selectedProject?.id || selectedTransaction.projectId}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Project Name</span>
                  <strong>{selectedProject?.name || selectedTransaction.projectName}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Project Status</span>
                  <strong>{selectedProject?.status || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Progress</span>
                  <strong>{selectedProject ? `${selectedProject.progress}%` : 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Budget</span>
                  <strong>{selectedProject?.budget || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Deadline</span>
                  <strong>{selectedProject?.deadline || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field transaction-detail-wide">
                  <span>Project Description</span>
                  <strong>{selectedProject?.description || 'Not available'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Team Lead</span>
                  <strong>{selectedAssignment?.teamLead || 'Not assigned'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Developers</span>
                  <strong>{selectedAssignment?.teamMembers?.join(', ') || 'Not assigned'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Assigned Date</span>
                  <strong>{selectedAssignment?.assignedDate || 'Not assigned'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Project Start Date</span>
                  <strong>{selectedAssignment?.startDate || 'Not assigned'}</strong>
                </div>
                <div className="transaction-detail-field">
                  <span>Project End Date</span>
                  <strong>{selectedAssignment?.endDate || 'Not assigned'}</strong>
                </div>
                {selectedAssignment?.note && (
                  <div className="transaction-detail-field transaction-detail-wide">
                    <span>Assignment Note</span>
                    <strong>{selectedAssignment.note}</strong>
                  </div>
                )}
              </div>
            </section>
          </div>
        )}
      </Modal>
    </section>
  );
}
