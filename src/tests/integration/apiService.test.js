import { describe, expect, it, vi } from 'vitest';
import { apiClient, registerUnauthorizedHandler } from '@/services/apiClient';
import { authService } from '@/services/authService';
import { clientsService } from '@/services/clientsService';
import { STORAGE_KEYS, writeJsonStorage } from '@/utils/storage';
import { createDemoJwt, decodeJwtPayload } from '@/utils/token';

describe('API service and mock adapter', () => {
  it('blocks protected endpoints with 401 and triggers unauthorized handler', async () => {
    const onUnauthorized = vi.fn();
    registerUnauthorizedHandler(onUnauthorized);

    await expect(clientsService.fetchAll()).rejects.toMatchObject({
      response: { status: 401 },
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    registerUnauthorizedHandler(null);
  });

  it('allows login, attaches Bearer token, and enforces RBAC on mutations', async () => {
    const loginRes = await authService.login({
      email: 'customer@acme.com',
      password: 'demoPassword',
    });
    expect(loginRes.user.role).toBe('customer');
    expect(loginRes.expiresAt).toBeNull();
    writeJsonStorage(
      STORAGE_KEYS.AUTH_SESSION,
      { token: loginRes.token, user: loginRes.user, expiresAt: loginRes.expiresAt },
      'session'
    );

    const clientsRes = await clientsService.fetchAll();
    expect(clientsRes.clients.length).toBeGreaterThanOrEqual(6);

    await expect(
      clientsService.updateApproval('CL001', 'Accepted')
    ).rejects.toMatchObject({ response: { status: 403 } });

    // Expired token returns 401
    const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) - 10 }));
    writeJsonStorage(
      STORAGE_KEYS.AUTH_SESSION,
      { token: `${header}.${payload}.demo`, user: loginRes.user, expiresAt: Date.now() - 10000 },
      'session'
    );
    await expect(apiClient.get('/roles')).rejects.toMatchObject({ response: { status: 401 } });

    // Demo token carries valid exp claim
    const valid = createDemoJwt({ sub: 'u1', email: 'a@b.com', name: 'A', role: 'admin' });
    expect(decodeJwtPayload(valid).role).toBe('admin');
  });
});
