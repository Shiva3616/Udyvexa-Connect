import { describe, expect, it } from 'vitest';
import { ROLES, canAccessRoute, canPerform, getNavItemsForRole } from '@/utils/permissions';

describe('permissions matrix', () => {
  it('allows admin full route and capability access', () => {
    expect(canAccessRoute(ROLES.ADMIN, '/clients')).toBe(true);
    expect(canAccessRoute(ROLES.ADMIN, '/roles')).toBe(true);
    expect(canAccessRoute(ROLES.ADMIN, '/transactions')).toBe(true);
    expect(canPerform(ROLES.ADMIN, 'ASSIGN_PROJECT')).toBe(true);
    expect(canPerform(ROLES.ADMIN, 'ADD_ROLE_MEMBER')).toBe(true);
    expect(getNavItemsForRole(ROLES.ADMIN).map((item) => item.path)).toEqual([
      '/dashboard',
      '/clients',
      '/projects',
      '/roles',
      '/progress',
      '/completed',
      '/transactions',
    ]);
  });

  it('shows client portal routes while restricting internal tools and approvals', () => {
    expect(canAccessRoute(ROLES.CUSTOMER, '/dashboard')).toBe(true);
    expect(canAccessRoute(ROLES.CUSTOMER, '/clients')).toBe(true);
    expect(canAccessRoute(ROLES.CUSTOMER, '/roles')).toBe(false);
    expect(canAccessRoute(ROLES.CUSTOMER, '/projects')).toBe(true);
    expect(canAccessRoute(ROLES.CUSTOMER, '/transactions')).toBe(true);
    expect(canAccessRoute(ROLES.CUSTOMER, '/completed')).toBe(false);
    expect(canPerform(ROLES.CUSTOMER, 'APPROVE_CLIENT_PROJECT')).toBe(false);
    expect(getNavItemsForRole(ROLES.CUSTOMER).map((i) => i.path)).toEqual([
      '/dashboard',
      '/projects',
      '/clients',
      '/transactions',
      '/payments',
    ]);
  });

  it('allows employee to view projects/roles/completed but blocks assignment & approvals', () => {
    expect(canAccessRoute(ROLES.EMPLOYEE, '/projects')).toBe(true);
    expect(canAccessRoute(ROLES.EMPLOYEE, '/roles')).toBe(true);
    expect(canAccessRoute(ROLES.EMPLOYEE, '/clients')).toBe(false);
    expect(canAccessRoute(ROLES.EMPLOYEE, '/transactions')).toBe(false);
    expect(canPerform(ROLES.EMPLOYEE, 'ASSIGN_PROJECT')).toBe(false);
  });
});
