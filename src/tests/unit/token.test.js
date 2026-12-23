import { describe, expect, it } from 'vitest';
import {
  createDemoJwt,
  decodeJwtPayload,
  getRemainingTokenMs,
  isTokenExpired,
} from '@/utils/token';

describe('token utils', () => {
  it('creates and decodes an unsigned demo JWT with expected claims', () => {
    const token = createDemoJwt({
      sub: 'usr-1',
      email: 'admin@udyvexa.com',
      name: 'Admin',
      role: 'admin',
      expiresInMinutes: 15,
    });
    const payload = decodeJwtPayload(token);
    expect(payload.email).toBe('admin@udyvexa.com');
    expect(payload.role).toBe('admin');
    expect(payload.exp).toBeGreaterThan(payload.iat);
    expect(isTokenExpired(token)).toBe(false);
    expect(getRemainingTokenMs(token)).toBeGreaterThan(0);
  });

  it('creates a non-expiring demo token when no session timeout is requested', () => {
    const token = createDemoJwt({
      sub: 'usr-1',
      email: 'admin@udyvexa.com',
      name: 'Admin',
      role: 'admin',
      expiresInMinutes: null,
    });

    expect(decodeJwtPayload(token).exp).toBeUndefined();
    expect(isTokenExpired(token)).toBe(false);
    expect(getRemainingTokenMs(token)).toBe(Number.POSITIVE_INFINITY);
  });

  it('detects expired or malformed tokens', () => {
    const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
    const payload = btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) - 60 }));
    const expired = `${header}.${payload}.demo`;
    const noExpiryPayload = btoa(JSON.stringify({ iss: 'api.example.com' }));
    const noExpiryRealToken = `${header}.${noExpiryPayload}.signature`;

    expect(isTokenExpired(expired)).toBe(true);
    expect(getRemainingTokenMs(expired)).toBe(0);
    expect(isTokenExpired(noExpiryRealToken)).toBe(true);
    expect(isTokenExpired('not-a-jwt')).toBe(true);
    expect(decodeJwtPayload(null)).toBeNull();
  });
});
