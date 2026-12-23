import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Mail } from 'lucide-react';
import { loginSchema } from '@/validations/authSchemas';
import { PasswordField } from './PasswordField';

export function LoginForm({
  onSubmit,
  onSwitchToRegister,
  defaultEmail = '',
  serverError = '',
  statusMessage = '',
  loading = false,
}) {
  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: defaultEmail,
      password: '',
      rememberMe: false,
    },
  });

  useEffect(() => {
    if (defaultEmail) {
      setValue('email', defaultEmail);
    }
  }, [defaultEmail, setValue]);

  return (
    <form id="loginForm" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="form-group">
        <label htmlFor="email">Email Address</label>
        <div className={`input-wrapper${errors.email ? ' has-error' : ''}`}>
          <Mail size={18} strokeWidth={1.8} aria-hidden="true" />
          <input
            type="email"
            id="email"
            placeholder="Enter your email address"
            autoComplete="username"
            aria-invalid={Boolean(errors.email)}
            {...register('email')}
          />
        </div>
        {errors.email && <span className="field-error">{errors.email.message}</span>}
      </div>

      <PasswordField
        id="password"
        label="Password"
        placeholder="Enter your password"
        autoComplete="current-password"
        labelBase="password"
        registration={register('password')}
        error={errors.password?.message}
      />

      <div className="form-options">
        <label className="remember-option">
          <input type="checkbox" id="rememberMe" {...register('rememberMe')} />
          <span className="custom-checkbox" />
          Remember me
        </label>

        <Link to="/forgot-password" id="forgotPassword">
          Forgot Password?
        </Link>
      </div>

      <button type="submit" className="login-button" disabled={loading}>
        <span>{loading ? 'Signing In...' : 'Sign In to Dashboard'}</span>
        <span className="button-arrow">
          <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </button>

      <button
        type="button"
        className="secondary-auth-button"
        id="goToRegisterBtn"
        onClick={onSwitchToRegister}
      >
        New User? Register
      </button>

      {(serverError || statusMessage) && (
        <p
          className={`login-message ${serverError ? 'error' : 'success'}`}
          role="status"
        >
          {serverError || statusMessage}
        </p>
      )}

    </form>
  );
}
