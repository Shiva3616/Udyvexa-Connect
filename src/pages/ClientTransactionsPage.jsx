import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { CreditCard, Download, ReceiptText } from 'lucide-react';
import { EmptyState } from '@/components/common/EmptyState';
import { ClientPortalGate } from '@/components/clientPortal/ClientPortalGate';
import { useClientPortalData } from '@/hooks/useClientPortalData';
import { getDemoTransactions } from '@/utils/demoTransactions';
import { parseBudgetNumber } from '@/utils/format';

const DUMMY_QR_SIZE = 21;

function isFinderCell(row, column, originRow, originColumn) {
  const localRow = row - originRow;
  const localColumn = column - originColumn;
  if (localRow < 0 || localColumn < 0 || localRow > 6 || localColumn > 6) return false;
  return localRow === 0 || localRow === 6 || localColumn === 0 || localColumn === 6
    || (localRow >= 2 && localRow <= 4 && localColumn >= 2 && localColumn <= 4);
}

function DummyPaymentQr() {
  const cells = [];
  for (let row = 0; row < DUMMY_QR_SIZE; row += 1) {
    for (let column = 0; column < DUMMY_QR_SIZE; column += 1) {
      const inFinder = isFinderCell(row, column, 0, 0)
        || isFinderCell(row, column, 0, DUMMY_QR_SIZE - 7)
        || isFinderCell(row, column, DUMMY_QR_SIZE - 7, 0);
      const filled = inFinder || ((row * 17 + column * 29 + row * column * 3) % 7 < 3);
      if (filled) cells.push(<rect key={`${row}-${column}`} x={column} y={row} width="1" height="1" />);
    }
  }

  return (
    <div className="client-payment-qr" role="img" aria-label="Decorative dummy QR code, not scannable">
      <svg viewBox={`-1 -1 ${DUMMY_QR_SIZE + 2} ${DUMMY_QR_SIZE + 2}`} aria-hidden="true">
        <rect x="-1" y="-1" width={DUMMY_QR_SIZE + 2} height={DUMMY_QR_SIZE + 2} fill="#FFFFFF" />
        <g fill="#10213A">{cells}</g>
      </svg>
      <span>Dummy QR · Not scannable</span>
    </div>
  );
}

export default function ClientTransactionsPage() {
  const { pathname } = useLocation();
  const isPaymentsPage = pathname === '/payments';
  const { client, projects, loading, error } = useClientPortalData();
  const demoTransactions = getDemoTransactions(projects);
  const [projectId, setProjectId] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('card');
  const [paymentMessage, setPaymentMessage] = useState('');
  const eligibleProjects = useMemo(
    () => projects.filter((project) => parseBudgetNumber(project.budget) > 0),
    [projects]
  );
  const transactions = demoTransactions;

  const downloadPaymentSlip = (transaction) => {
    const slip = [
      'UDYVEXA — DEMO PAYMENT SLIP',
      'SAMPLE ONLY · NOT A PAYMENT RECEIPT',
      '',
      `Transaction: ${transaction.id}`,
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
    URL.revokeObjectURL(url);
  };

  const submitPayment = (event) => {
    event.preventDefault();
    const numericAmount = Number(amount);
    if (!projectId || !Number.isFinite(numericAmount) || numericAmount <= 0) {
      setPaymentMessage('Choose a project and enter a valid amount.');
      return;
    }
    setPaymentMessage(`${method === 'card' ? 'Dummy card' : 'Dummy PayPal'} payment simulated. No money was charged.`);
    setAmount('');
  };

  return (
    <section className="content-section page-view active-page client-portal-page" id="clientTransactions">
      <ClientPortalGate loading={loading} error={error} client={client}>
        <div className="section-heading client-portal-heading">
          <div>
            <h2>{isPaymentsPage ? 'Payments' : 'Transactions'}</h2>
            <p className="client-page-subtitle">
              {isPaymentsPage
                ? 'Try a dummy payment option for one of your projects.'
                : 'Illustrative payment history for your linked projects.'}
            </p>
          </div>
          <span className="client-count">Demo Data</span>
        </div>

        {isPaymentsPage && <motion.section
          className="client-panel client-payment-form-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          <div className="client-panel-heading">
            <div>
              <h3>Payment Details</h3>
              <p>Choose a dummy payment method to preview the checkout flow.</p>
            </div>
            <CreditCard aria-hidden="true" />
          </div>
          <form className="client-payment-form client-payment-checkout" onSubmit={submitPayment}>
            <label className="client-payment-project-field">
              Project
              <select value={projectId} onChange={(event) => setProjectId(event.target.value)} required>
                <option value="">Select a project</option>
                {eligibleProjects.map((project) => (
                  <option key={project.id} value={project.id}>{project.name}</option>
                ))}
              </select>
            </label>
            <label className="client-payment-project-field">
              Amount (₹)
              <input
                type="number"
                min="1"
                step="1"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="Enter amount"
                required
              />
            </label>

            <fieldset className="client-payment-methods">
              <legend>Payment Methods</legend>
              <label className="client-payment-choice">
                <input type="radio" name="paymentMethod" value="card" checked={method === 'card'} onChange={() => setMethod('card')} />
                <CreditCard size={18} aria-hidden="true" />
                <span>Debit or Credit Card</span>
              </label>
              <label className="client-payment-choice">
                <input type="radio" name="paymentMethod" value="paypal" checked={method === 'paypal'} onChange={() => setMethod('paypal')} />
                <span className="client-paypal-mark" aria-hidden="true">P</span>
                <span className="client-paypal-word">PayPal</span>
                <span className="client-payment-demo-tag">Dummy</span>
              </label>
              <label className="client-payment-choice">
                <input type="radio" name="paymentMethod" value="upi" checked={method === 'upi'} onChange={() => setMethod('upi')} />
                <span className="client-upi-mark" aria-hidden="true">UPI</span>
                <span>UPI</span>
                <span className="client-payment-demo-tag">Dummy</span>
              </label>
            </fieldset>

            {method === 'card' && (
              <div className="client-payment-card-fields">
                <label>
                  First Name
                  <input type="text" autoComplete="off" placeholder="Demo first name" required />
                </label>
                <label>
                  Last Name
                  <input type="text" autoComplete="off" placeholder="Demo last name" required />
                </label>
                <label>
                  Credit Card Number
                  <input type="text" inputMode="numeric" autoComplete="off" maxLength={19} placeholder="0000 0000 0000 0000" required />
                </label>
                <label>
                  Security Code
                  <input type="text" inputMode="numeric" autoComplete="off" maxLength={4} placeholder="CVC" required />
                </label>
                <label>
                  Card Expiration
                  <input type="text" inputMode="numeric" autoComplete="off" maxLength={5} placeholder="MM / YY" required />
                </label>
              </div>
            )}

            {method === 'paypal' && (
              <div className="client-paypal-demo-box">
                <strong>Dummy PayPal checkout</strong>
                <span>This preview will not connect to PayPal or request account credentials.</span>
              </div>
            )}

            {method === 'upi' && (
              <div className="client-payment-card-fields client-payment-upi-fields">
                <label>
                  UPI ID
                  <input type="text" autoComplete="off" placeholder="name@upi (dummy)" required />
                </label>
                <p className="client-paypal-demo-box">
                  <strong>Dummy UPI checkout</strong>
                  <span>No UPI app will open and no payment will be sent.</span>
                </p>
                <DummyPaymentQr />
              </div>
            )}

            <p className="client-payment-form-note">Demo only. Use fictional details; nothing is saved or charged.</p>
            <button type="submit" className="client-payment-submit" disabled={eligibleProjects.length === 0}>
              {method === 'card' ? 'Submit Dummy Order' : method === 'upi' ? 'Simulate Dummy UPI Payment' : 'Continue with Dummy PayPal'}
            </button>
          </form>
          {paymentMessage && <p className="client-payment-status" role="status">{paymentMessage}</p>}
          {eligibleProjects.length === 0 && (
            <p className="client-payment-status">A project with a budget is required to try the dummy payment option.</p>
          )}
        </motion.section>}

        {!isPaymentsPage && <div className="client-portal-demo-notice" role="note">
          <ReceiptText size={18} />
          <p>
            <strong>Sample data only.</strong> These example amounts are generated from project
            budgets and are not actual charges, receipts, or payment confirmations.
          </p>
        </div>}

        {!isPaymentsPage && <motion.section
          className="client-panel client-portal-transactions-panel"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
        >
          <div className="client-panel-heading">
            <div>
              <h3>Payment History</h3>
              <p>All entries below are illustrative demo records.</p>
            </div>
            <ReceiptText aria-hidden="true" />
          </div>

          {transactions.length === 0 ? (
            <EmptyState
              title="No demo transactions available"
              description="Transactions will appear when a project has a budget."
            />
          ) : (
            <div className="client-portal-transaction-table-wrap">
              <table className="client-portal-transaction-table">
                <thead>
                  <tr>
                    <th>Transaction</th>
                    <th>Project</th>
                    <th>Date</th>
                    <th>Method</th>
                    <th>Amount</th>
                    <th>Payment Slip</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((transaction, index) => (
                    <motion.tr
                      key={transaction.id}
                      initial={{ opacity: 0, x: 8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.2, delay: index * 0.035 }}
                    >
                      <td>{transaction.id}</td>
                      <td>{transaction.projectName}</td>
                      <td>{transaction.date}</td>
                      <td>{transaction.method}</td>
                      <td className="client-portal-amount">{transaction.amount}</td>
                      <td>
                        <button
                          type="button"
                          className="client-payment-slip-download"
                          onClick={() => downloadPaymentSlip(transaction)}
                          aria-label={`Download payment slip for ${transaction.projectName}`}
                        >
                          <Download size={14} /> Download Slip
                        </button>
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.section>}
      </ClientPortalGate>
    </section>
  );
}
