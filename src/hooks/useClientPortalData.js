import { useMemo } from 'react';
import { useSelector } from 'react-redux';

function normalizeName(value) {
  return String(value || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

export function useClientPortalData() {
  const user = useSelector((state) => state.auth.user);
  const {
    items: clients,
    conversations,
    loaded: clientsLoaded,
    error: clientsError,
  } = useSelector((state) => state.clients);
  const {
    items: allProjects,
    loaded: projectsLoaded,
    error: projectsError,
  } = useSelector((state) => state.projects);

  const client = useMemo(() => {
    const accountName = normalizeName(user?.name);
    if (!accountName) return null;
    return clients.find((item) => normalizeName(item.clientName) === accountName) || null;
  }, [clients, user?.name]);

  const projects = useMemo(() => {
    if (!client) return [];
    const organization = normalizeName(client.organization);
    return allProjects.filter((project) => normalizeName(project.client) === organization);
  }, [allProjects, client]);

  return {
    client,
    projects,
    messages: client ? conversations[client.clientName] || [] : [],
    loading: !clientsLoaded || !projectsLoaded,
    error: clientsError || projectsError,
    userName: user?.name || 'Client',
  };
}
