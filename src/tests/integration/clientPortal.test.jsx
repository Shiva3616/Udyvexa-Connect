import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/routes/AppRoutes';
import { createAppStore } from '@/store';
import { clientsService } from '@/services/clientsService';
import { projectRequestsService } from '@/services/projectRequestsService';
import { renderWithProviders, seedAuthSession } from '@/tests/testUtils';

describe('Client portal', () => {
  it('shows client-only dashboard and projects with portal navigation', async () => {
    seedAuthSession({ email: 'rahul@acme.com', name: 'Rahul Kumar', role: 'customer' });
    renderWithProviders(<AppRoutes />, { route: '/dashboard', store: createAppStore() });

    const loadingStatus = screen.getByRole('status');
    expect(loadingStatus).toHaveTextContent('Loading your dashboard...');
    expect(loadingStatus).toHaveTextContent('UDYVEXA SOLUTIONS');
    expect(loadingStatus.querySelector('.loader-logo img')).toHaveAttribute('src', '/logo-emblem.png');
    expect(loadingStatus.querySelector('.loader-logo-ring')).toHaveAttribute('role', 'progressbar');
    expect(await screen.findByRole('heading', { name: 'Welcome, Rahul Kumar' })).toBeInTheDocument();
    expect(screen.getByText('ABC Company · Your project activity and updates at a glance.')).toBeInTheDocument();
    const showcase = screen.getByRole('region', { name: 'Company Projects Showcase' });
    expect(within(showcase).getByRole('group', { name: 'Udyvexa company branding' })).toBeInTheDocument();
    expect(within(showcase).getByRole('img', { name: 'Udyvexa company logo' })).toBeInTheDocument();
    const brandedSlides = showcase.querySelectorAll('.showcase-slide-brand');
    expect(brandedSlides.length).toBeGreaterThan(1);
    brandedSlides.forEach((slide) => {
      expect(slide.querySelector('img')).toHaveAttribute('alt', 'Udyvexa company logo');
      expect(slide).toHaveTextContent('UDYVEXA SOLUTIONS');
    });
    expect(screen.queryByText('Mobile Application')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /projects/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /contacts/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /transactions/i })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: /projects/i }));
    expect(await screen.findByRole('heading', { name: 'My Projects' })).toBeInTheDocument();
    expect(screen.getByText('Website Development')).toBeInTheDocument();
    expect(screen.queryByText('Mobile Application')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /assign assignment/i })).not.toBeInTheDocument();
  });

  it('keeps the sticky registration logo on the right while allowing vertical movement', async () => {
    const user = userEvent.setup();
    seedAuthSession({ email: 'rahul@acme.com', name: 'Rahul Kumar', role: 'customer' });
    renderWithProviders(<AppRoutes />, { route: '/dashboard', store: createAppStore() });

    await screen.findByRole('heading', { name: 'Welcome, Rahul Kumar' });
    const launcher = screen.getByRole('button', { name: 'Project Registration' });
    const wrapper = launcher.parentElement;
    const sendPointerEvent = (type, properties) => {
      const event = new Event(type, { bubbles: true });
      Object.assign(event, properties);
      fireEvent(launcher, event);
    };

    sendPointerEvent('pointerdown', { pointerId: 1, button: 0, clientX: 20, clientY: 20 });
    expect(wrapper).toHaveClass('is-dragging');
    sendPointerEvent('pointermove', { pointerId: 1, clientX: 90, clientY: 100 });
    sendPointerEvent('pointerup', { pointerId: 1 });
    fireEvent.click(launcher);

    expect(wrapper).toHaveStyle({ top: '80px' });
    expect(wrapper.style.left).toBe('');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    launcher.focus();
    await user.keyboard('{ArrowRight}');
    expect(wrapper).toHaveStyle({ top: '80px' });
    await user.keyboard('{ArrowDown}');
    expect(wrapper).toHaveStyle({ top: '90px' });
    await user.click(launcher);
    expect(await screen.findByRole('dialog', { name: 'Project Registration' })).toBeInTheDocument();
  });

  it('submits client project requests for admin review', async () => {
    const user = userEvent.setup();
    seedAuthSession({ email: 'rahul@acme.com', name: 'Rahul Kumar', role: 'customer' });
    const clientApp = renderWithProviders(<AppRoutes />, {
      route: '/dashboard',
      store: createAppStore(),
    });

    await screen.findByRole('heading', { name: 'Welcome, Rahul Kumar' });
    await user.click(screen.getByRole('button', { name: 'Project Registration' }));
    expect(await screen.findByRole('dialog', { name: 'Project Registration' })).toBeInTheDocument();
    await expect(projectRequestsService.fetchAll()).rejects.toMatchObject({
      response: { status: 403 },
    });

    await user.type(screen.getByLabelText('Phone number'), '9876543210');
    await user.type(screen.getByLabelText('Budget (₹)'), '85000');
    await user.type(screen.getByLabelText('Project name'), 'Customer Analytics Portal');
    await user.type(
      screen.getByLabelText('Description'),
      'A portal for customer analytics and reporting.'
    );
    await user.type(screen.getByLabelText('Note (optional)'), 'Please contact me in the morning.');
    await user.click(screen.getByRole('button', { name: 'Send Request' }));

    expect(await screen.findByText('Request submitted successfully.')).toBeInTheDocument();
    clientApp.unmount();

    seedAuthSession({ email: 'admin@udyvexa.com', name: 'Admin', role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/projects', store: createAppStore() });
    await user.click(await screen.findByRole('button', { name: 'Notifications' }));
    await user.click(
      await screen.findByRole('menuitem', { name: /new project request from rahul kumar/i })
    );

    expect(await screen.findByRole('dialog', { name: 'Project Registration Requests' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', { name: 'Customer Analytics Portal' })
    ).toBeInTheDocument();
    expect(screen.getByText('Rahul Kumar · rahul@acme.com')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Mark as reviewed' }));
    expect(await screen.findByText('Reviewed')).toBeInTheDocument();
    await expect(projectRequestsService.submit({})).rejects.toMatchObject({
      response: { status: 403 },
    });
  });

  it('opens the account-specific contact chat', async () => {
    const user = userEvent.setup();
    seedAuthSession({ email: 'rahul@acme.com', name: 'Rahul Kumar', role: 'customer' });
    renderWithProviders(<AppRoutes />, { route: '/clients', store: createAppStore() });

    expect(await screen.findByRole('heading', { name: 'Contact Your Team' })).toBeInTheDocument();
    expect(screen.getByText('Chat — Udyvexa Team')).toBeInTheDocument();
    expect(screen.queryByText('Chat — Priya Sharma')).not.toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/type a message/i), 'Please share a project update');
    await user.click(screen.getByRole('button', { name: /send message/i }));
    expect(await screen.findByText('Please share a project update')).toBeInTheDocument();
  });

  it('notifies the other side and opens the correct chat from the notification', async () => {
    const user = userEvent.setup();
    seedAuthSession({ email: 'priya@acme.com', name: 'Priya Sharma', role: 'customer' });
    const clientView = renderWithProviders(<AppRoutes />, {
      route: '/clients',
      store: createAppStore(),
    });

    expect(await screen.findByText('Chat — Udyvexa Team')).toBeInTheDocument();
    await user.type(screen.getByPlaceholderText(/type a message/i), 'Client question');
    await user.click(screen.getByRole('button', { name: /send message/i }));
    expect(await screen.findByText('Client question')).toBeInTheDocument();
    clientView.unmount();

    seedAuthSession({ email: 'admin@udyvexa.com', name: 'Admin', role: 'admin' });
    const adminView = renderWithProviders(<AppRoutes />, {
      route: '/dashboard',
      store: createAppStore(),
    });
    await user.click(await screen.findByRole('button', { name: 'Notifications' }));
    const receivedNotification = await screen.findByRole('menuitem', {
      name: /new message from priya sharma/i,
    });
    expect(receivedNotification).toHaveTextContent('XYZ Solutions · Client question');
    await user.click(receivedNotification);

    expect(await screen.findByText('Chat — Priya Sharma')).toBeInTheDocument();
    expect(screen.getByText('Client question').closest('.chat-message')).toHaveClass('received');
    await user.type(screen.getByPlaceholderText(/type a message/i), 'Admin response');
    await user.click(screen.getByRole('button', { name: /send message/i }));
    expect(await screen.findByText('Admin response')).toBeInTheDocument();
    adminView.unmount();

    seedAuthSession({ email: 'priya@acme.com', name: 'Priya Sharma', role: 'customer' });
    renderWithProviders(<AppRoutes />, { route: '/clients', store: createAppStore() });
    const receivedReply = await screen.findByText('Admin response');
    expect(receivedReply.closest('.chat-message')).toHaveClass('received');
    await user.click(screen.getByRole('button', { name: 'Notifications' }));
    expect(await screen.findByRole('menuitem', { name: /new message from admin/i })).toBeInTheDocument();
  });

  it('refreshes an open admin chat when a client sends a message', async () => {
    seedAuthSession({ email: 'admin@udyvexa.com', name: 'Admin', role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/clients', store: createAppStore() });
    expect(await screen.findByText('Chat — Rahul Kumar')).toBeInTheDocument();

    seedAuthSession({ email: 'rahul@acme.com', name: 'Rahul Kumar', role: 'customer' });
    await clientsService.sendMessage('Rahul Kumar', 'Live client update');
    seedAuthSession({ email: 'admin@udyvexa.com', name: 'Admin', role: 'admin' });
    fireEvent(window, new Event('focus'));

    const incomingMessage = await screen.findByText('Live client update');
    expect(incomingMessage.closest('.chat-message')).toHaveClass('received');
  });

  it('shows clearly labeled, account-scoped demo transactions', async () => {
    seedAuthSession({ email: 'rahul@acme.com', name: 'Rahul Kumar', role: 'customer' });
    renderWithProviders(<AppRoutes />, { route: '/transactions', store: createAppStore() });

    expect(await screen.findByText('Sample data only.')).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getAllByText('Website Development')).toHaveLength(2);
    expect(within(table).getByText('DEMO-PR001-01')).toBeInTheDocument();
    expect(within(table).getByText('DEMO-PR001-02')).toBeInTheDocument();
    expect(within(table).queryByText('Mobile Application')).not.toBeInTheDocument();
  });

  it('does not expose client records when the account name is not linked', async () => {
    seedAuthSession({ email: 'unknown@acme.com', name: 'Unknown Client', role: 'customer' });
    renderWithProviders(<AppRoutes />, { route: '/projects', store: createAppStore() });

    expect(await screen.findByText('No client profile linked')).toBeInTheDocument();
    expect(screen.queryByText('Website Development')).not.toBeInTheDocument();
    expect(screen.queryByText('Mobile Application')).not.toBeInTheDocument();
  });
});
