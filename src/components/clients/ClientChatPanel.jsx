import { useState } from 'react';
import { MessagesSquare, Send } from 'lucide-react';

export function ClientChatPanel({
  clientName,
  displayName = clientName,
  messages = [],
  onSendMessage,
  disabled = false,
}) {
  const [draft, setDraft] = useState('');
  const [sendError, setSendError] = useState('');
  const [sending, setSending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !clientName || disabled || sending) return;
    setSending(true);
    setSendError('');
    try {
      await onSendMessage(clientName, trimmed);
      setDraft('');
    } catch (error) {
      setSendError(error instanceof Error ? error.message : 'Unable to send your message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="client-panel client-chat-panel">
      <div className="client-panel-heading">
        <div>
          <h3 id="clientChatTitle">{clientName ? `Chat — ${displayName}` : 'Client Chat'}</h3>
          <p id="clientChatSubtitle">
            {clientName
              ? `Direct conversation with ${displayName}`
              : 'Select a client to view conversation'}
          </p>
        </div>
        <MessagesSquare size={20} />
      </div>

      <div id="chatMessages">
        {messages.length === 0 ? (
          <p className="empty-chat-note">No messages yet. Start the conversation below.</p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`chat-message ${msg.type}`}>
              <div className="chat-avatar">{msg.avatar}</div>
              <div className="chat-content">
                <strong>{msg.name}</strong>
                <p>{msg.message}</p>
                <small>{msg.time}</small>
              </div>
            </div>
          ))
        )}
      </div>

      <form className="chat-input-area" onSubmit={handleSubmit}>
        <input
          type="text"
          id="clientChatInput"
          placeholder={clientName ? 'Type a message...' : 'Select a client first...'}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setSendError('');
          }}
          disabled={!clientName || disabled}
        />
        <button
          type="submit"
          id="sendChatMessage"
          aria-label="Send message"
          disabled={!clientName || !draft.trim() || disabled || sending}
        >
          <Send size={17} />
        </button>
      </form>
      {sendError && <p className="client-portal-error" role="alert">{sendError}</p>}
    </div>
  );
}
