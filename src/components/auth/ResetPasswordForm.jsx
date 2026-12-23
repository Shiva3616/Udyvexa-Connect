import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, KeyRound } from 'lucide-react';
import { resetPasswordSchema } from '@/validations/authSchemas';
import { PasswordField } from './PasswordField';

export function ResetPasswordForm({ defaultToken = '', onSubmit }) {
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      token: defaultToken,
      newPassword: '',
      confirmPassword: '',
    },
  });

  const handleForm = async (values) => {
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);
    try {
      const response = await onSubmit(values);
      setSuccessMsg(response.message);
      reset({ token: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setErrorMsg(typeof err === 'string' ? err : err?.message || 'Unable to reset password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleForm)} noValidate>
      <div className="form-group">
        <label htmlFor="resetToken">Reset Token</label>
        <div className={`input-wrapper${errors.token ? ' has-error' : ''}`}>
          <KeyRound size={18} strokeWidth={1.8} aria-hidden="true" />
          <input
            type="text"
            id="resetToken"
            placeholder="Paste your reset token"
            {...register('token')}
          />
        </div>
        {errors.token && <span className="field-error">{errors.token.message}</span>}
      </div>

      <PasswordField
        id="resetNewPassword"
        label="New Password"
        placeholder="Create a new password (min 6 characters)"
        autoComplete="new-password"
        labelBase="new password"
        registration={register('newPassword')}
        error={errors.newPassword?.message}
      />

      <PasswordField
        id="resetConfirmPassword"
        label="Confirm New Password"
        placeholder="Confirm new password"
        autoComplete="new-password"
        labelBase="confirm password"
        icon="shield"
        registration={register('confirmPassword')}
        error={errors.confirmPassword?.message}
      />

      <button type="submit" className="login-button" disabled={loading}>
        <span>{loading ? 'Updating Password...' : 'Reset Password'}</span>
        <span className="button-arrow">
          <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </button>

      {errorMsg && (
        <p className="login-message error" role="status">
          {errorMsg}
        </p>
      )}

      {successMsg && (
        <div className="auth-reset-token-banner" role="status">
          <p>{successMsg}</p>
          <Link to="/login">Go to Sign In →</Link>
        </div>
      )}

      <div style={{ marginTop: 14, textAlign: 'center' }}>
        <Link to="/login" className="auth-inline-link">
          <ArrowLeft size={14} />
          <span>Back to Sign In</span>
        </Link>
      </div>
    </form>
  );
}
