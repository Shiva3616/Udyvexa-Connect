import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/routes/AppRoutes';
import { createAppStore } from '@/store';
import { renderWithProviders, seedAuthSession } from '@/tests/testUtils';

describe('Clients and Projects workflows', () => {
  it('shows inline client details, opens chat, sends message, and approves project', async () => {
    const user = userEvent.setup();
    seedAuthSession({ role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/clients', store: createAppStore() });

    const clientName = await screen.findByText('Priya Sharma');
    expect(document.querySelectorAll('#clients .clients-ag-grid .ag-row')).toHaveLength(5);
    await user.click(clientName);

    const detailsPanel = document.getElementById('clientProjectsList');
    expect(within(detailsPanel).getByText('Mobile Application')).toBeInTheDocument();
    expect(within(detailsPanel).getByText('CL002')).toBeInTheDocument();
    expect(screen.getByText('Chat — Priya Sharma')).toBeInTheDocument();

    const chatInput = screen.getByPlaceholderText(/type a message/i);
    await user.type(chatInput, 'Sharing build v2 now');
    await user.click(screen.getByRole('button', { name: /send message/i }));
    expect(await screen.findByText('Sharing build v2 now')).toBeInTheDocument();

    await user.click(within(detailsPanel).getByRole('button', { name: /accept/i }));
    expect(await within(detailsPanel).findByText('Accepted')).toBeInTheDocument();
  });

  it('validates assignment dates, saves unassigned PR006 with Assign Assignment, and locks until Edit Assignment', async () => {
    const user = userEvent.setup();
    seedAuthSession({ role: 'admin' });
    renderWithProviders(<AppRoutes />, { route: '/projects', store: createAppStore() });

    await screen.findByText('PR001', { selector: '.ag-cell' });
    expect(document.querySelectorAll('#projects .projects-ag-grid .ag-row')).toHaveLength(5);
    await user.click(screen.getByRole('button', { name: 'Next' }));
    await user.click(await screen.findByText('PR006', { selector: '.ag-cell' }));

    expect(screen.getByRole('button', { name: /assign assignment/i })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /update assignment/i })).not.toBeInTheDocument();

    await user.selectOptions(
      screen.getByLabelText(/team lead/i),
      'Karthik Nair (Senior Tech Lead)'
    );
    await user.click(screen.getByRole('button', { name: /select developers/i }));
    await user.click(screen.getByLabelText(/rohan verma/i));
    await user.type(screen.getByLabelText(/start date/i), '2027-01-20');
    await user.type(screen.getByLabelText(/end date/i), '2027-01-10');
    await user.click(screen.getByRole('button', { name: /assign assignment/i }));

    expect(
      await screen.findByText(/end date must be on or after the start date/i)
    ).toBeInTheDocument();

    const endDate = screen.getByLabelText(/end date/i);
    await user.clear(endDate);
    await user.type(endDate, '2027-02-05');
    await user.click(screen.getByRole('button', { name: /assign assignment/i }));

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/assignment saved for pr006/i);
    });
    expect(screen.getByRole('button', { name: /assign assignment/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /edit assignment/i })).toBeEnabled();

    await user.click(screen.getByRole('button', { name: /view assigned team details/i }));
    const assignedTeamDialog = screen.getByRole('dialog', { name: 'Assigned Team' });
    expect(assignedTeamDialog).toHaveTextContent('Karthik Nair (Senior Tech Lead)');
    expect(assignedTeamDialog).toHaveTextContent('Rohan Verma');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Assigned Team' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /edit assignment/i }));
    expect(screen.getByRole('button', { name: /assign assignment/i })).toBeEnabled();
  });
});
