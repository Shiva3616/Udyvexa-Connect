import { useDispatch } from 'react-redux';
import { motion } from 'framer-motion';
import { ClipboardList } from 'lucide-react';
import { ClientChatPanel } from '@/components/clients/ClientChatPanel';
import { ClientProjectRegistration } from '@/components/clientPortal/ClientProjectRegistration';
import { ClientPortalGate } from '@/components/clientPortal/ClientPortalGate';
import { useClientConversationSync } from '@/hooks/useClientConversationSync';
import { useClientPortalData } from '@/hooks/useClientPortalData';
import { sendClientMessage } from '@/store/slices/clientsSlice';

export default function ClientContactsPage() {
  const dispatch = useDispatch();
  const { client, messages, loading, error } = useClientPortalData();
  useClientConversationSync();

  const sendMessage = async (clientName, message) => {
    const result = await dispatch(sendClientMessage({ clientName, message }));
    if (sendClientMessage.rejected.match(result)) {
      throw new Error(result.payload || 'Unable to send your message.');
    }
  };

  return (
    <section className="content-section page-view active-page client-portal-page" id="clientContacts">
      <ClientPortalGate loading={loading} error={error} client={client}>
        <div className="section-heading client-portal-heading">
          <div>
            <h2>Contact Your Team</h2>
            <p className="client-page-subtitle">
              Send a message to your Udyvexa account team and follow the conversation.
            </p>
          </div>
          <span className="client-count">Support</span>
        </div>

        <div className="client-portal-contact-grid">
          <motion.section
            className="client-panel client-portal-contact-card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28 }}
          >
            <div className="client-panel-heading">
              <div>
                <h3>Project Registration</h3>
                <p>Submit and manage your project request</p>
              </div>
              <ClipboardList aria-hidden="true" />
            </div>
            <ClientProjectRegistration showLauncher={false} />
          </motion.section>

          <motion.div
            className="client-portal-chat-card"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.06 }}
          >
            <ClientChatPanel
              clientName={client?.clientName || ''}
              displayName="Udyvexa Team"
              messages={messages}
              onSendMessage={sendMessage}
            />
          </motion.div>
        </div>
      </ClientPortalGate>
    </section>
  );
}
