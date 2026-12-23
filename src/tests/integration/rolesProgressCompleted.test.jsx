import { act, fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/routes/AppRoutes';
import { createAppStore } from '@/store';
import { renderWithProviders, seedAuthSession } from '@/tests/testUtils';

describe('Roles, Progress, Completed, and Settings', () => {
  it('shows all client transaction records in the admin sidebar section', async () => {
    const user = userEvent.setup();
    seedAuthSession({ role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/transactions', store: createAppStore() });

    expect(await screen.findByRole('heading', { name: 'All Client Transactions' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /transactions/i })).toHaveClass('active');
    expect(screen.getByText('Sample data only.')).toBeInTheDocument();
    await screen.findByRole('button', { name: 'DEMO-PR006-02' });
    expect(document.querySelectorAll('#adminTransactions .transactions-ag-grid .ag-row')).toHaveLength(12);
    const transactionGrid = document.querySelector('#adminTransactions .transactions-ag-grid');
    expect(transactionGrid).toHaveTextContent('DEMO-PR001-01');
    expect(transactionGrid).toHaveTextContent('DEMO-PR006-02');
    expect(transactionGrid).toHaveTextContent('Rahul Kumar');
    expect(transactionGrid).toHaveTextContent('Anjali Rao');

    await user.click(screen.getByRole('button', { name: 'DEMO-PR001-01' }));
    const dialog = await screen.findByRole('dialog', { name: 'Transaction Details' });
    expect(within(dialog).getByRole('heading', { name: 'Customer Details' })).toBeInTheDocument();
    expect(within(dialog).getByRole('heading', { name: 'Project Details' })).toBeInTheDocument();
    expect(within(dialog).getByText('CL001')).toBeInTheDocument();
    expect(within(dialog).getByText('Rahul Kumar')).toBeInTheDocument();
    expect(within(dialog).getByText('PR001')).toBeInTheDocument();
    expect(within(dialog).getAllByText('Website Development')).toHaveLength(2);
    expect(within(dialog).getAllByText(/professional company website/i)).toHaveLength(2);
  });

  it('shows compact Role cards and opens full Employee Details modal on click', async () => {
    const user = userEvent.setup();
    seedAuthSession({ role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/roles', store: createAppStore() });

    const loadingStatus = screen.getByRole('status');
    expect(loadingStatus).toHaveTextContent('Loading your dashboard...');
    expect(loadingStatus).toHaveTextContent('UDYVEXA SOLUTIONS');
    expect(loadingStatus.querySelector('.loader-logo img')).toHaveAttribute('src', '/logo-emblem.png');
    expect(loadingStatus.querySelector('.loader-logo-ring')).toHaveAttribute('role', 'progressbar');
    const card = await screen.findByRole('button', { name: /view full details for karthik nair/i });
    expect(within(card).queryByText('karthik.nair@udyvexa.com')).not.toBeInTheDocument();

    await user.click(card);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('karthik.nair@udyvexa.com')).toBeInTheDocument();
    expect(within(dialog).getByText(/\+91 98450 11223/)).toBeInTheDocument();
  });

  it('shows Progress cards & modal with Completion/Pending bars and zero Tasks/On-Time/Quality labels', async () => {
    const user = userEvent.setup();
    seedAuthSession({ role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/progress', store: createAppStore() });

    const card = await screen.findByRole('button', {
      name: /view full progress details for website development/i,
    });
    expect(within(card).getByText('₹50,000')).toBeInTheDocument();
    expect(within(card).getByText('20 Dec 2026')).toBeInTheDocument();
    expect(screen.queryByRole('columnheader', { name: /tasks/i })).not.toBeInTheDocument();

    await user.click(card);
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Completion')).toBeInTheDocument();
    expect(within(dialog).getAllByText('Pending').length).toBeGreaterThan(0);
    expect(within(dialog).queryByText(/on-time health/i)).not.toBeInTheDocument();
    expect(within(dialog).queryByText(/quality score/i)).not.toBeInTheDocument();
  });

  it('shows Completed date boxes and switches theme + logs out from Settings modal', async () => {
    const user = userEvent.setup();
    seedAuthSession({ role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/completed', store: createAppStore() });

    expect(await screen.findAllByText('Assign Date')).not.toHaveLength(0);
    expect(screen.getAllByText('Start Date').length).toBeGreaterThan(0);
    expect(screen.getAllByText('End Date').length).toBeGreaterThan(0);
    const developerCount = document.getElementById('completedDevelopersCount');
    expect(developerCount).toHaveTextContent('3');
    expect(developerCount.parentElement).toHaveTextContent('Developers Involved');
    expect(screen.queryByText(/on-time/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/rating/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^settings$/i }));
    const dialog = await screen.findByRole('dialog');
    await user.click(within(dialog).getByRole('radio', { name: /dark/i }));
    expect(document.body.classList.contains('theme-dark')).toBe(true);

    await user.click(within(dialog).getByRole('button', { name: /^logout$/i }));
    expect(await screen.findByRole('button', { name: /sign in to dashboard/i })).toBeInTheDocument();
  });

  it('expands and collapses navbar logo and sidebar on mouse hover', async () => {
    seedAuthSession({ role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/dashboard', store: createAppStore() });

    const logo = await screen.findByRole('button', { name: /udyvexa logo/i });
    const sidebar = document.getElementById('sidebar');

    expect(document.body.classList.contains('interface-expanded')).toBe(false);

    fireEvent.mouseEnter(logo);
    expect(document.body.classList.contains('interface-expanded')).toBe(true);

    fireEvent.mouseLeave(logo);
    fireEvent.mouseEnter(sidebar);
    expect(document.body.classList.contains('interface-expanded')).toBe(true);

    fireEvent.mouseLeave(sidebar);
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 260));
    });
    expect(document.body.classList.contains('interface-expanded')).toBe(false);
  });

  it('compacts the navbar while the page scrolls and restores it at the top', async () => {
    seedAuthSession({ role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/dashboard', store: createAppStore() });

    await screen.findByRole('button', { name: /udyvexa logo/i });
    const mainContent = document.getElementById('mainContent');
    Object.defineProperty(mainContent, 'scrollTop', {
      configurable: true,
      writable: true,
      value: 32,
    });

    fireEvent.scroll(mainContent);
    expect(document.body.classList.contains('navbar-compact')).toBe(true);

    mainContent.scrollTop = 0;
    fireEvent.scroll(mainContent);
    expect(document.body.classList.contains('navbar-compact')).toBe(false);
  });
});
