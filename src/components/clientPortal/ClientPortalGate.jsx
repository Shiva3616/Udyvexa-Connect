import { EmptyState } from '@/components/common/EmptyState';
import { PageLoader } from '@/components/common/PageLoader';

export function ClientPortalGate({ loading, error, client, children }) {
  if (loading) {
    return <PageLoader label="Loading your client portal..." />;
  }

  if (error) {
    return (
      <div className="client-portal-state client-portal-error" role="alert">
        Unable to load your client information: {error}
      </div>
    );
  }

  if (!client) {
    return (
      <div className="client-portal-state">
        <EmptyState
          title="No client profile linked"
          description="Ask your account manager to link your account using the name on your client profile."
        />
      </div>
    );
  }

  return children;
}
