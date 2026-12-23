import { useRef, useState } from 'react';
import { LogOut, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useOutsideClick } from '@/hooks/useOutsideClick';
import { ROLE_LABELS } from '@/utils/permissions';
import { getInitials } from '@/utils/format';

export function AdminAvatarMenu({ onOpenSettings }) {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useOutsideClick(menuRef, () => setOpen(false), open);

  const displayName = user?.name || ROLE_LABELS[role] || 'Admin';
  const avatarText = getInitials(displayName).charAt(0);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className={`admin-menu${open ? ' is-open' : ''}`} ref={menuRef}>
      <button
        type="button"
        className="admin-profile-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="admin-name">{displayName}</span>
        <span className={`admin-avatar${user?.avatarUrl ? ' has-photo' : ''}`} data-admin-avatar="true">
          {user?.avatarUrl ? (
            <img src={user.avatarUrl} alt={displayName} />
          ) : (
            avatarText
          )}
        </span>
      </button>

      {open && (
        <div className="admin-dropdown-menu" role="menu">
          <div className="admin-dropdown-meta">
            <strong>{displayName}</strong>
            <small>{ROLE_LABELS[role] || 'User'}</small>
          </div>
          {onOpenSettings && (
            <button
              type="button"
              className="admin-dropdown-item"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onOpenSettings();
              }}
            >
              <Settings size={15} />
              <span>Settings</span>
            </button>
          )}
          <button
            type="button"
            className="admin-dropdown-item"
            role="menuitem"
            onClick={handleLogout}
          >
            <LogOut size={15} />
            <span>Logout</span>
          </button>
        </div>
      )}
    </div>
  );
}
