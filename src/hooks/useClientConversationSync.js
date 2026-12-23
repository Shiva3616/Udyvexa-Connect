import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchClients } from '@/store/slices/clientsSlice';

export function useClientConversationSync() {
  const dispatch = useDispatch();

  useEffect(() => {
    let refreshing = false;
    const refresh = async () => {
      if (document.hidden || refreshing) return;
      refreshing = true;
      try {
        await dispatch(fetchClients());
      } finally {
        refreshing = false;
      }
    };

    const intervalId = window.setInterval(refresh, 5000);
    window.addEventListener('focus', refresh);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
    };
  }, [dispatch]);
}
