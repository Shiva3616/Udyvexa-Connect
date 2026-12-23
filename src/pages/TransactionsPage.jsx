import { lazy } from 'react';
import { useAuth } from '@/hooks/useAuth';

const AdminTransactionsPage = lazy(() => import('@/pages/AdminTransactionsPage'));
const ClientTransactionsPage = lazy(() => import('@/pages/ClientTransactionsPage'));

export default function TransactionsPage() {
  const { role } = useAuth();
  return role === 'admin' ? <AdminTransactionsPage /> : <ClientTransactionsPage />;
}
