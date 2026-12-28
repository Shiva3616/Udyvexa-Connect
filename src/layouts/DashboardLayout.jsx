import { useCallback, useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { Footer } from '@/components/layout/Footer';
import { SettingsModal } from '@/components/settings/SettingsModal';
import { ClientProjectRegistration } from '@/components/clientPortal/ClientProjectRegistration';
import { PageLoader } from '@/components/common/PageLoader';
import { fetchNotifications } from '@/store/slices/notificationsSlice';
import { fetchClients } from '@/store/slices/clientsSlice';
import { fetchProjects } from '@/store/slices/projectsSlice';
import { fetchRoles } from '@/store/slices/rolesSlice';
import { PAGE_TITLES } from '@/utils/permissions';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuth } from '@/hooks/useAuth';

export function DashboardLayout() {
  const location = useLocation();
  const dispatch = useDispatch();
  const { role } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const brandRef = useRef(null);
  const sidebarRef = useRef(null);
  const collapseTimerRef = useRef(null);

  const expandInterface = useCallback(() => {
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    document.body.classList.add('interface-expanded');
  }, []);

  const scheduleCollapse = useCallback(() => {
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
    }
    collapseTimerRef.current = window.setTimeout(() => {
      const logoHovered = brandRef.current?.matches?.(':hover') ?? false;
      const sidebarHovered = sidebarRef.current?.matches?.(':hover') ?? false;
      if (!logoHovered && !sidebarHovered) {
        document.body.classList.remove('interface-expanded');
      }
      collapseTimerRef.current = null;
    }, 200);
  }, []);

  const collapseNavigationFromBrand = useCallback(() => {
    if (collapseTimerRef.current) {
      window.clearTimeout(collapseTimerRef.current);
      collapseTimerRef.current = null;
    }
    document.body.classList.remove('interface-expanded');
    setMobileMenuOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      if (collapseTimerRef.current) {
        window.clearTimeout(collapseTimerRef.current);
      }
      document.body.classList.remove('interface-expanded');
    };
  }, []);

  const clientsLoaded = useSelector((s) => s.clients.loaded || s.clients.items.length > 0);
  const projectsLoaded = useSelector((s) => s.projects.loaded || s.projects.items.length > 0);
  const rolesLoaded = useSelector((s) => s.roles.loaded || s.roles.members.length > 0);
  const initialDataLoaded = clientsLoaded && projectsLoaded && (role === 'customer' || rolesLoaded);

  const pageTitle =
    role === 'customer' && location.pathname === '/clients'
      ? 'Contacts'
      : PAGE_TITLES[location.pathname] || 'Dashboard';
  useDocumentTitle(pageTitle);

  useEffect(() => {
    dispatch(fetchNotifications());
    if (!clientsLoaded) dispatch(fetchClients());
    if (!projectsLoaded) dispatch(fetchProjects());
    if (!rolesLoaded) dispatch(fetchRoles());
  }, [dispatch, clientsLoaded, projectsLoaded, rolesLoaded]);

  useEffect(() => {
    document.body.classList.remove(
      'dashboard-view-active',
      'clients-view-active',
      'projects-view-active',
      'admin-transactions-view-active',
      'payments-view-active',
      'transaction-pages-view-active',
      'client-transactions-view-active',
      'client-contacts-view-active'
    );
    if (location.pathname === '/dashboard') {
      document.body.classList.add('dashboard-view-active');
    } else if (location.pathname === '/clients') {
      document.body.classList.add('clients-view-active');
    } else if (location.pathname === '/projects') {
      document.body.classList.add('projects-view-active');
    } else if (location.pathname === '/transactions' && role === 'admin') {
      document.body.classList.add('admin-transactions-view-active');
    }
    if (location.pathname === '/transactions' || location.pathname === '/payments') {
      document.body.classList.add('transaction-pages-view-active');
    }
    if (location.pathname === '/payments') {
      document.body.classList.add('payments-view-active');
    }
    if (location.pathname === '/transactions' && role === 'customer') {
      document.body.classList.add('client-transactions-view-active');
    }
    if (location.pathname === '/clients' && role === 'customer') {
      document.body.classList.add('client-contacts-view-active');
    }
    return () => {
      document.body.classList.remove(
        'dashboard-view-active',
        'clients-view-active',
        'projects-view-active',
        'admin-transactions-view-active',
        'payments-view-active',
        'transaction-pages-view-active',
        'client-transactions-view-active',
        'client-contacts-view-active'
      );
    };
  }, [location.pathname, role]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  if (!initialDataLoaded) {
    return <PageLoader fullScreen label="Loading your dashboard..." />;
  }

  return (
    <>
      <Navbar
        pageTitle={pageTitle}
        brandRef={brandRef}
        onBrandClick={collapseNavigationFromBrand}
        onBrandEnter={expandInterface}
        onBrandLeave={scheduleCollapse}
        onToggleMobileMenu={() => setMobileMenuOpen((prev) => !prev)}
        onOpenSettings={() => setSettingsOpen(true)}
      />

      <div className="dashboard-layout">
        <Sidebar
          sidebarRef={sidebarRef}
          onSidebarEnter={expandInterface}
          onSidebarLeave={scheduleCollapse}
          isMobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="main-content" id="mainContent">
          <Outlet />
          <Footer />
        </main>
      </div>

      {role === 'customer' && <ClientProjectRegistration showInline={false} />}
      <SettingsModal isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </>
  );
}
