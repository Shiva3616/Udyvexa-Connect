import { describe, expect, it } from 'vitest';
import { createAppStore } from '@/store';
import { clearExpiredNotice, forceLogout, loginUser } from '@/store/slices/authSlice';
import { fetchDashboardMetrics } from '@/store/slices/dashboardSlice';

describe('Redux slices', () => {
  it('handles loginUser fulfilled and forceLogout expired state', async () => {
    const store = createAppStore();
    await store.dispatch(
      loginUser({ email: 'admin@udyvexa.com', password: 'demoValue1' })
    );
    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().auth.user.role).toBe('admin');

    store.dispatch(forceLogout({ expired: true }));
    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(store.getState().auth.expiredNotice).toBe(true);

    store.dispatch(clearExpiredNotice());
    expect(store.getState().auth.expiredNotice).toBe(false);
  });

  it('uses the account role instead of a role supplied with login credentials', async () => {
    const store = createAppStore();
    const result = await store.dispatch(
      loginUser({
        email: 'customer@acme.com',
        password: 'DemoPass1',
        role: 'admin',
      })
    );

    expect(result.payload.user.role).toBe('customer');
  });

  it('fetches dashboard metrics for selected period', async () => {
    const store = createAppStore();
    await store.dispatch(
      loginUser({ email: 'admin@udyvexa.com', password: 'demoValue1' })
    );
    await store.dispatch(fetchDashboardMetrics({ year: 2026, month: 12 }));
    const dash = store.getState().dashboard;
    expect(dash.metrics.clients).toBe(120);
    expect(dash.metrics.projects).toBe(85);
    expect(dash.trend).toHaveLength(12);
  });
});
