import { useEffect, useState } from 'react';
import { ChevronRight, LogOut, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Modal } from '@/components/common/Modal';
import { useAuth } from '@/hooks/useAuth';
import { getInitials } from '@/utils/format';
import { ThemeSwitcher } from './ThemeSwitcher';
import { ChangePasswordForm } from './ChangePasswordForm';
import { ProfileSubView } from './ProfileSubView';

export function SettingsModal({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [view, setView] = useState('main');

  useEffect(() => {
    if (isOpen) setView('main');
  }, [isOpen]);

  const handleLogout = async () => {
    onClose();
    await logout();
    navigate('/login', { replace: true });
  };

  const displayName = user?.name || 'Admin';
  const avatarText = getInitials(displayName).charAt(0);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      labelledby="settingsModalTitle"
      className="settings-modal-box"
      title={view === 'profile' ? 'Profile' : 'Settings'}
      subtitle={
        view === 'profile'
          ? 'Upload your profile photo or sign out of your session.'
          : 'Account details, appearance theme, and password security.'
      }
    >
      {view === 'profile' ? (
        <ProfileSubView user={user} onBack={() => setView('main')} onLogout={handleLogout} />
      ) : (
        <div id="settingsMainView">
          <div className="settings-section">
            <span className="settings-section-label">Profile</span>
            <button
              type="button"
              className="settings-profile-card settings-profile-trigger"
              onClick={() => setView('profile')}
            >
              <span
                className={`settings-profile-avatar${user?.avatarUrl ? ' has-photo' : ''}`}
                data-admin-avatar="true"
              >
                {user?.avatarUrl ? <img src={user.avatarUrl} alt={displayName} /> : avatarText}
              </span>
              <span className="settings-profile-info">
                <strong>{displayName}</strong>
                <span className="settings-profile-email">
                  <Mail size={13} />
                  <span>{user?.email || 'admin@udyvexa.com'}</span>
                </span>
                <span className="settings-profile-hint">Click to manage photo &amp; logout</span>
              </span>
              <ChevronRight size={18} className="profile-trigger-chevron" />
            </button>
          </div>

          <ThemeSwitcher />

          <ChangePasswordForm passwordUpdatedAt={user?.passwordUpdatedAt} />

          <div className="settings-logout-section">
            <button type="button" className="profile-logout-btn" id="settingsLogoutBtn" onClick={handleLogout}>
              <LogOut size={16} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
