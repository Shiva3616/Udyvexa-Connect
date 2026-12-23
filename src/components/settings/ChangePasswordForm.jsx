import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound } from 'lucide-react';
import { changePasswordSchema } from '@/validations/authSchemas';
import { updatePassword } from '@/store/slices/authSlice';
import { PasswordField } from '@/components/auth/PasswordField';

export function ChangePasswordForm({ passwordUpdatedAt }) {
  const dispatch = useDispatch();
  const [expanded, setExpanded] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [statusTone, setStatusTone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      currentPassword: '',
      newPassword: '',
      confirmNewPassword: '',
    },
  });

  const handleSave = async (values) => {
    setSubmitting(true);
    setStatusMsg('');
    const result = await dispatch(updatePassword(values));
    setSubmitting(false);

    if (updatePassword.fulfilled.match(result)) {
      setStatusTone('success');
      setStatusMsg(result.payload?.message || 'Password updated successfully.');
      reset();
      setExpanded(false);
    } else {
      setStatusTone('error');
      setStatusMsg(result.payload || 'Unable to update password.');
    }
  };

  return (
    <div className="settings-section">
      <div className="settings-password-header">
        <div>
          <span className="settings-section-label">Security</span>
          <p className="settings-password-meta">
            {passwordUpdatedAt
              ? `Last updated ${new Date(passwordUpdatedAt).toLocaleString()}`
              : 'Manage your account password.'}
          </p>
        </div>
        <button
          type="button"
          className="change-password-toggle-btn"
          onClick={() => {
            setExpanded((prev) => !prev);
            setStatusMsg('');
          }}
        >
          <KeyRound size={15} />
          <span>Change Password</span>
        </button>
      </div>

      {statusMsg && (
        <p className={`assign-form-message ${statusTone}`} role="status">
          {statusMsg}
        </p>
      )}

      {expanded && (
        <form className="change-password-form" onSubmit={handleSubmit(handleSave)} noValidate>
          <PasswordField
            id="currentPasswordInput"
            label="Current Password"
            placeholder="Enter current password"
            autoComplete="current-password"
            labelBase="current password"
            variant="settings"
            registration={register('currentPassword')}
            error={errors.currentPassword?.message}
          />
          <PasswordField
            id="newPasswordInput"
            label="New Password"
            placeholder="Enter new password (min 6 chars)"
            autoComplete="new-password"
            labelBase="new password"
            variant="settings"
            registration={register('newPassword')}
            error={errors.newPassword?.message}
          />
          <PasswordField
            id="confirmNewPasswordInput"
            label="Confirm New Password"
            placeholder="Confirm new password"
            autoComplete="new-password"
            labelBase="confirm password"
            variant="settings"
            registration={register('confirmNewPassword')}
            error={errors.confirmNewPassword?.message}
          />

          <div className="modal-actions settings-password-actions">
            <button
              type="button"
              className="cancel-btn"
              onClick={() => {
                reset();
                setExpanded(false);
              }}
            >
              Cancel
            </button>
            <button type="submit" className="save-btn" disabled={submitting}>
              {submitting ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
