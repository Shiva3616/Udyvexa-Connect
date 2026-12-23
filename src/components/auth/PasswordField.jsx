import { useState } from 'react';
import { Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';

export function PasswordField({
  id,
  label,
  placeholder,
  autoComplete,
  registration,
  error,
  labelBase = 'password',
  icon = 'lock',
  variant = 'auth',
}) {
  const [visible, setVisible] = useState(false);
  const IconComp = icon === 'shield' ? ShieldCheck : Lock;

  if (variant === 'settings') {
    return (
      <div className="password-field-group">
        <label htmlFor={id}>{label}</label>
        <div className="password-input-row">
          <input
            id={id}
            type={visible ? 'text' : 'password'}
            placeholder={placeholder}
            autoComplete={autoComplete}
            className={error ? 'input-invalid' : undefined}
            {...registration}
          />
          <button
            type="button"
            className="settings-eye-btn"
            aria-label={visible ? `Hide ${labelBase}` : `Show ${labelBase}`}
            onClick={() => setVisible((prev) => !prev)}
          >
            {visible ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
        {error && <span className="field-error">{error}</span>}
      </div>
    );
  }

  return (
    <div className="form-group">
      <label htmlFor={id}>{label}</label>
      <div className={`input-wrapper${error ? ' has-error' : ''}`}>
        <IconComp size={18} strokeWidth={1.8} aria-hidden="true" />
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          placeholder={placeholder}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          {...registration}
        />
        <button
          type="button"
          className="toggle-password"
          aria-label={visible ? `Hide ${labelBase}` : `Show ${labelBase}`}
          onClick={() => setVisible((prev) => !prev)}
        >
          {visible ? <EyeOff size={18} strokeWidth={1.8} /> : <Eye size={18} strokeWidth={1.8} />}
        </button>
      </div>
      {error && <span className="field-error">{error}</span>}
    </div>
  );
}
