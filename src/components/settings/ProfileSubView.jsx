import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { ArrowLeft, LogOut, Mail, Upload } from 'lucide-react';
import { deleteAvatar, updateAvatar } from '@/store/slices/authSlice';
import { getInitials } from '@/utils/format';

const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function ProfileSubView({ user, onBack, onLogout }) {
  const dispatch = useDispatch();
  const [message, setMessage] = useState('');
  const [tone, setTone] = useState('');

  const displayName = user?.name || 'Admin';
  const avatarText = getInitials(displayName).charAt(0);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setTone('error');
      setMessage('Please upload a valid image file (PNG, JPG, GIF, or WebP).');
      event.target.value = '';
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setTone('error');
      setMessage('Image must be 2 MB or smaller.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      const result = await dispatch(updateAvatar(String(reader.result)));
      if (updateAvatar.fulfilled.match(result)) {
        setTone('success');
        setMessage('Profile photo updated successfully.');
      } else {
        setTone('error');
        setMessage(result.payload || 'Unable to save profile photo.');
      }
    };
    reader.readAsDataURL(file);
    event.target.value = '';
  };

  const handleRemove = async () => {
    const result = await dispatch(deleteAvatar());
    if (deleteAvatar.fulfilled.match(result)) {
      setTone('success');
      setMessage('Profile photo removed.');
    }
  };

  return (
    <div id="settingsProfileView">
      <button type="button" className="profile-back-btn" onClick={onBack}>
        <ArrowLeft size={16} />
        <span>Back to Settings</span>
      </button>

      <div className="profile-upload-panel">
        <div
          className={`profile-page-avatar${user?.avatarUrl ? ' has-photo' : ''}`}
          data-admin-avatar="true"
        >
          {user?.avatarUrl ? <img src={user.avatarUrl} alt={displayName} /> : avatarText}
        </div>

        <div className="profile-upload-details">
          <strong>{displayName}</strong>
          <span className="settings-profile-email">
            <Mail size={14} />
            <span>{user?.email || 'admin@udyvexa.com'}</span>
          </span>

          <div className="profile-upload-actions">
            <input
              type="file"
              id="profileImageInput"
              accept="image/*"
              hidden
              onChange={handleFileChange}
            />
            <label htmlFor="profileImageInput" className="profile-upload-btn" role="button" tabIndex={0}>
              <Upload size={14} />
              <span>Upload Photo</span>
            </label>
            {user?.avatarUrl && (
              <button type="button" className="profile-remove-btn" onClick={handleRemove}>
                Remove
              </button>
            )}
          </div>
          <small className="profile-upload-hint">PNG, JPG, GIF, or WebP · max 2 MB</small>
        </div>
      </div>

      {message && (
        <p className={`assign-form-message ${tone}`} role="status" style={{ marginTop: 12 }}>
          {message}
        </p>
      )}

      <div className="profile-logout-section">
        <button type="button" className="profile-logout-btn" onClick={onLogout}>
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
