import { ShieldCheck } from 'lucide-react';
import { BrandingPanel } from '@/components/auth/BrandingPanel';
import { AuthBackgroundEffects } from '@/components/auth/AuthBackgroundEffects';

export function AuthLayout({ title, subtitle, registerActive = false, headerExtras = null, children }) {
  return (
    <div className="auth-page">
      <main className="login-shell">
        <AuthBackgroundEffects />
        <BrandingPanel />

        <section className={`form-panel${registerActive ? ' register-active' : ''}`}>
          <div className="form-decoration decoration-one" />
          <div className="form-decoration decoration-two" />
          <div className="form-decoration decoration-three" />
          <div className="form-decoration decoration-four" />

          <div className="right-glow right-glow-one" />
          <div className="right-glow right-glow-two" />

          <div className={`auth-card${registerActive ? ' register-mode' : ''}`}>
            <div className="auth-logo">
              <img src="/logo-emblem.png" alt="Udyvexa Logo" />
            </div>

            {headerExtras}

            <div className="auth-heading">
              <h2>{title}</h2>
              <p>{subtitle}</p>
              <div className="heading-underline" />
            </div>

            {children}

            <div className="security-note">
              <div className="security-icon">
                <ShieldCheck size={20} strokeWidth={1.9} aria-hidden="true" />
              </div>
              <div>
                <strong>Secure Workspace Access</strong>
                <span>Your workspace is protected and encrypted.</span>
              </div>
            </div>
          </div>

          <footer className="form-footer">
            <span>© 2026 Udyvexa</span>
            <span>Privacy Policy · Terms &amp; Conditions</span>
          </footer>
        </section>
      </main>
    </div>
  );
}
