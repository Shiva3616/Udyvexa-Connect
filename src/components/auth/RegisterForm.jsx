import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Mail, Phone, User } from 'lucide-react';
import { registerSchema } from '@/validations/authSchemas';
import { PasswordField } from './PasswordField';

export function RegisterForm({ onSubmit, onSwitchToLogin, serverError = '', loading = false }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
    },
  });

  const handleValidSubmit = async (values) => {
    const ok = await onSubmit(values);
    if (ok) reset();
  };

  return (
    <form
      id="registerForm"
      className="register-form"
      onSubmit={handleSubmit(handleValidSubmit)}
      noValidate
    >
      <div className="register-fields">
        <div className="form-group">
          <label htmlFor="regUsername">Username</label>
          <div className={`input-wrapper${errors.username ? ' has-error' : ''}`}>
            <User size={18} strokeWidth={1.8} aria-hidden="true" />
            <input
              type="text"
              id="regUsername"
              placeholder="Enter username"
              autoComplete="username"
              aria-invalid={Boolean(errors.username)}
              {...register('username')}
            />
          </div>
          {errors.username && <span className="field-error">{errors.username.message}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="regEmail">Email Address</label>
          <div className={`input-wrapper${errors.email ? ' has-error' : ''}`}>
            <Mail size={18} strokeWidth={1.8} aria-hidden="true" />
            <input
              type="email"
              id="regEmail"
              placeholder="Enter email address"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              {...register('email')}
            />
          </div>
          {errors.email && <span className="field-error">{errors.email.message}</span>}
        </div>

        <PasswordField
          id="regPassword"
          label="Password"
          placeholder="Create password (min 6 characters)"
          autoComplete="new-password"
          labelBase="password"
          registration={register('password')}
          error={errors.password?.message}
        />

        <PasswordField
          id="regConfirmPassword"
          label="Confirm Password"
          placeholder="Confirm password"
          autoComplete="new-password"
          labelBase="confirm password"
          icon="shield"
          registration={register('confirmPassword')}
          error={errors.confirmPassword?.message}
        />

        <div className="form-group">
          <label htmlFor="regPhone">Phone Number</label>
          <div className={`input-wrapper${errors.phone ? ' has-error' : ''}`}>
            <Phone size={18} strokeWidth={1.8} aria-hidden="true" />
            <input
              type="tel"
              id="regPhone"
              placeholder="Enter phone number"
              autoComplete="tel"
              aria-invalid={Boolean(errors.phone)}
              {...register('phone')}
            />
          </div>
          {errors.phone && <span className="field-error">{errors.phone.message}</span>}
        </div>
      </div>

      <button type="submit" className="login-button register-submit-button" disabled={loading}>
        <span>{loading ? 'Registering...' : 'Register Account'}</span>
        <span className="button-arrow">
          <ArrowRight size={18} strokeWidth={2.2} aria-hidden="true" />
        </span>
      </button>

      <button
        type="button"
        className="secondary-auth-button"
        id="backToLoginBtn"
        onClick={onSwitchToLogin}
      >
        Already have an account? Sign In
      </button>

      {serverError && (
        <p className="login-message error" role="status">
          {serverError}
        </p>
      )}
    </form>
  );
}
