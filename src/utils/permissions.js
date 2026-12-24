export const ROLES = {
  ADMIN: 'admin',
  EMPLOYEE: 'employee',
  CUSTOMER: 'customer',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.EMPLOYEE]: 'Employee',
  [ROLES.CUSTOMER]: 'Customer',
};

export const ROUTE_ACCESS = {
  '/dashboard': [ROLES.ADMIN, ROLES.EMPLOYEE, ROLES.CUSTOMER],
  '/clients': [ROLES.ADMIN, ROLES.CUSTOMER],
  '/projects': [ROLES.ADMIN, ROLES.EMPLOYEE, ROLES.CUSTOMER],
  '/roles': [ROLES.ADMIN, ROLES.EMPLOYEE],
  '/progress': [ROLES.ADMIN, ROLES.EMPLOYEE],
  '/completed': [ROLES.ADMIN, ROLES.EMPLOYEE],
  '/transactions': [ROLES.ADMIN, ROLES.CUSTOMER],
  '/payments': [ROLES.CUSTOMER],
};

export const CAPABILITIES = {
  MANAGE_CLIENTS: [ROLES.ADMIN],
  APPROVE_CLIENT_PROJECT: [ROLES.ADMIN],
  ADD_CLIENT: [ROLES.ADMIN],
  ADD_PROJECT: [ROLES.ADMIN],
  ASSIGN_PROJECT: [ROLES.ADMIN],
  ADD_ROLE_MEMBER: [ROLES.ADMIN],
  CHAT_AS_CLIENT: [ROLES.ADMIN, ROLES.CUSTOMER],
  VIEW_FULL_ANALYTICS: [ROLES.ADMIN, ROLES.EMPLOYEE, ROLES.CUSTOMER],
};

export function hasRole(userRole, allowedRoles = []) {
  if (!userRole) return false;
  return allowedRoles.includes(userRole);
}

export function canAccessRoute(userRole, path) {
  const allowed = ROUTE_ACCESS[path];
  if (!allowed) return true;
  return hasRole(userRole, allowed);
}

export function canPerform(userRole, capability) {
  const allowed = CAPABILITIES[capability];
  if (!allowed) return false;
  return hasRole(userRole, allowed);
}

export function getNavItemsForRole(userRole) {
  if (userRole === ROLES.CUSTOMER) {
    return [
      { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
      { path: '/projects', label: 'Projects', icon: 'FolderKanban' },
      { path: '/clients', label: 'Contacts', icon: 'Users' },
      { path: '/transactions', label: 'Transactions', icon: 'ReceiptText' },
      { path: '/payments', label: 'Payments', icon: 'CreditCard' },
    ];
  }

  if (userRole === ROLES.ADMIN) {
    return [
      { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
      { path: '/clients', label: 'Clients', icon: 'Users' },
      { path: '/projects', label: 'Projects', icon: 'FolderKanban' },
      { path: '/roles', label: 'Roles', icon: 'UserCog' },
      { path: '/progress', label: 'Progress', icon: 'ChartNoAxesCombined' },
      { path: '/completed', label: 'Completed', icon: 'CheckCircle' },
      { path: '/transactions', label: 'Transactions', icon: 'ReceiptText' },
    ];
  }

  const all = [
    { path: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard' },
    { path: '/clients', label: 'Clients', icon: 'Users' },
    { path: '/projects', label: 'Projects', icon: 'FolderKanban' },
    { path: '/transactions', label: 'Transactions', icon: 'ReceiptText' },
    { path: '/roles', label: 'Roles', icon: 'UserCog' },
    { path: '/progress', label: 'Progress', icon: 'ChartNoAxesCombined' },
    { path: '/completed', label: 'Completed', icon: 'CheckCircle' },
  ];
  return all.filter((item) => canAccessRoute(userRole, item.path));
}

export const PAGE_TITLES = {
  '/dashboard': 'Dashboard',
  '/clients': 'Clients',
  '/projects': 'Projects',
  '/roles': 'Roles',
  '/progress': 'Progress',
  '/completed': 'Completed',
  '/transactions': 'Transactions',
  '/payments': 'Payments',
  '/unauthorized': 'Access Denied',
};
