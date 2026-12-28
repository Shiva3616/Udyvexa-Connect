import { useEffect } from 'react';
import { Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { NotificationMenu } from './NotificationMenu';
import { AdminAvatarMenu } from './AdminAvatarMenu';

export function Navbar({
  pageTitle,
  onToggleMobileMenu,
  onOpenSettings,
  onBrandClick,
  onBrandEnter,
  onBrandLeave,
  brandRef,
}) {
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = (event) => {
      const target = event.target;
      if (target instanceof Element) {
        if (!target.closest('#mainContent')) return;
        document.body.classList.toggle('navbar-compact', target.scrollTop > 16);
        return;
      }

      document.body.classList.toggle('navbar-compact', window.scrollY > 16);
    };

    document.body.classList.toggle('navbar-compact', window.scrollY > 16);
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { capture: true, passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll, true);
      document.body.classList.remove('navbar-compact');
    };
  }, []);

  return (
    <header className="navbar">
      <div
        ref={brandRef}
        className="navbar-brand"
        id="navbarLogo"
        role="button"
        tabIndex={0}
        onMouseEnter={onBrandEnter}
        onMouseLeave={onBrandLeave}
        onClick={() => {
          onBrandClick?.();
          navigate('/dashboard');
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') navigate('/dashboard');
        }}
      >
        <img src="/logo-emblem.png" alt="Udyvexa Logo" className="brand-logo" />
        <div className="brand-text">
          <h2>
            <span className="udy">UDY</span>
            <span className="vexa">VEXA</span>
          </h2>
          <p>Admin &amp; Client Projects Portal.</p>
        </div>
      </div>

      <div className="navbar-heading" style={{ display: 'flex', alignItems: 'center' }}>
        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label="Toggle navigation menu"
          onClick={onToggleMobileMenu}
        >
          <Menu size={20} />
        </button>
        <h1 id="navbarPageTitle">{pageTitle}</h1>
      </div>

      <div className="navbar-right">
        <NotificationMenu />
        <AdminAvatarMenu onOpenSettings={onOpenSettings} />
      </div>
    </header>
  );
}
