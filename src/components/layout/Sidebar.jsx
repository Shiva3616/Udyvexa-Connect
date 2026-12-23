import { NavLink } from 'react-router-dom';
import {
  ChartNoAxesCombined,
  CheckCircle,
  CreditCard,
  FolderKanban,
  LayoutDashboard,
  ReceiptText,
  Settings,
  UserCog,
  Users,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { getNavItemsForRole } from '@/utils/permissions';

const ICON_MAP = {
  LayoutDashboard,
  ReceiptText,
  Users,
  FolderKanban,
  UserCog,
  ChartNoAxesCombined,
  CheckCircle,
  CreditCard,
};

export function Sidebar({
  isMobileOpen,
  onCloseMobile,
  onOpenSettings,
  onSidebarEnter,
  onSidebarLeave,
  sidebarRef,
}) {
  const { role } = useAuth();
  const navItems = getNavItemsForRole(role);

  return (
    <>
      <div
        className={`sidebar-backdrop${isMobileOpen ? ' is-open' : ''}`}
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside
        ref={sidebarRef}
        className={`sidebar${isMobileOpen ? ' is-mobile-open' : ''}`}
        id="sidebar"
        onMouseEnter={onSidebarEnter}
        onMouseLeave={onSidebarLeave}
      >
        <nav className="sidebar-menu" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = ICON_MAP[item.icon] || LayoutDashboard;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) => `menu-item${isActive ? ' active' : ''}`}
              >
                <Icon size={20} />
                <span className="menu-label">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <button
          type="button"
          className="sidebar-footer"
          id="openSettingsBtn"
          aria-haspopup="dialog"
          aria-label="Settings"
          title="Settings"
          onClick={() => {
            onCloseMobile();
            onOpenSettings();
          }}
        >
          <Settings size={20} />
          <span className="menu-label">Settings</span>
        </button>
      </aside>
    </>
  );
}
