import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ArrowRight, Mail } from 'lucide-react';
import { forgotPasswordSchema } from '@/validations/authSchemas';

export function ForgotPasswordForm({ onSubmit }) {
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  });

  const handleForm = async (values) => {
    setErrorMsg('');
    setResult(null);
    setLoading(true);
    try {
      const response = await onSubmit(values);
      setResult(response);
    } catch (err) {
      setErrorMsg(typeof err === 'string' ? err : err?.message || 'Unable to generate reset link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(handleForm)} noValidate>
      <div className="form-group">
        <label htmlFor="forgotEmail">Account Email Address</label>
        <div className={`input-wrapper${errors.email ? ' has-error' : ''}`}>
          <Mail size={18} strokeWidth={1.8} aria-hidden="true" />
          <input
            type="email"
            id="forgotEmail"
            placeholder="Enter your registered email"
            autoComplete="email"
            {...register('email')}
          />
        </div>
        {errors.email && <span className="field-error">{errors.email.message}</span>}
      </div>

      <button type="submit" className="login-button" disabled={loading}>
        <span>{loading ? 'Sending Reset Link...' : 'Send Reset Link'}</span>
        <span className="button-arrow">
          <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </button>

      {errorMsg && (
        <p className="login-message error" role="status">
          {errorMsg}
        </p>
      )}

      {result && (
        <div className="auth-reset-token-banner" role="status">
          <p>{result.message}</p>
          {result.demoResetToken && (
            <>
              <p>
                Demo token: <strong>{result.demoResetToken}</strong>
              </p>
              <Link to={`/reset-password?token=${encodeURIComponent(result.demoResetToken)}`}>
                Continue to Reset Password →
              </Link>
            </>
          )}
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
