import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/routes/AppRoutes';
import { createAppStore } from '@/store';
import { renderWithProviders, seedAuthSession } from '@/tests/testUtils';

describe('Protected routes and RBAC', () => {
  it('redirects unauthenticated users to login page', async () => {
    renderWithProviders(<AppRoutes />, { route: '/clients' });
    expect(await screen.findByRole('button', { name: /sign in to dashboard/i })).toBeInTheDocument();
  });

  it('blocks customer role from accessing /roles', async () => {
    seedAuthSession({ email: 'client@acme.com', name: 'Rahul', role: 'customer' });
    renderWithProviders(<AppRoutes />, { route: '/roles', store: createAppStore() });
    expect(await screen.findByText(/access restricted/i)).toBeInTheDocument();
  });

  it('logs out automatically when session token is expired', async () => {
    seedAuthSession({ email: 'admin@udyvexa.com', name: 'Admin', role: 'admin', expiresInMinutes: -5 });
    renderWithProviders(<AppRoutes />, { route: '/dashboard', store: createAppStore() });

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /sign in to dashboard/i })).toBeInTheDocument();
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('keeps mock sessions active without a token expiry', async () => {
    seedAuthSession({ email: 'admin@udyvexa.com', name: 'Admin', role: 'admin', expiresInMinutes: null });
    renderWithProviders(<AppRoutes />, { route: '/dashboard', store: createAppStore() });

    expect(await screen.findByText('Loading your dashboard...')).toBeInTheDocument();
    await new Promise((resolve) => window.setTimeout(resolve, 20));
    expect(screen.queryByRole('button', { name: /sign in to dashboard/i })).not.toBeInTheDocument();
  });
});
