import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { AppRoutes } from '@/routes/AppRoutes';
import { renderWithProviders } from '@/tests/testUtils';

describe('Authentication flow', () => {
  it('supports password toggle and 5-field registration returning to sign in', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRoutes />, { route: '/login' });

    expect(
      screen.queryByRole('radiogroup', { name: /select portal role/i })
    ).not.toBeInTheDocument();

    const passwordInput = await screen.findByLabelText(/^Password$/i);
    expect(passwordInput).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: /show password/i }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: /new user\? register/i }));
    expect(await screen.findByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^confirm password$/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/phone number/i)).toBeInTheDocument();

    // Ensure no extra project/budget fields exist
    expect(screen.queryByLabelText(/project name/i)).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/budget/i)).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/username/i), 'Ananya');
    await user.type(screen.getByLabelText(/email address/i), 'ananya@example.com');
    await user.type(screen.getByLabelText(/^password$/i), 'Secret123');
    await user.type(screen.getByLabelText(/^confirm password$/i), 'Secret123');
    await user.type(screen.getByLabelText(/phone number/i), '+91 98450 55443');
    await user.click(screen.getByRole('button', { name: /register account/i }));

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /sign in to dashboard/i })).toBeInTheDocument();
    });
    expect(screen.getByLabelText(/email address/i)).toHaveValue('ananya@example.com');
    expect(screen.getByRole('status')).toHaveTextContent(/registration successful for ananya/i);
  });

  it('supports forgot password token generation and reset password flow', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRoutes />, { route: '/forgot-password' });

    await user.type(await screen.findByLabelText(/account email address/i), 'admin@udyvexa.com');
    await user.click(screen.getByRole('button', { name: /send reset link/i }));

    const continueLink = await screen.findByRole('link', { name: /continue to reset password/i });
    await user.click(continueLink);

    expect(await screen.findByLabelText(/reset token/i)).not.toHaveValue('');
    await user.type(screen.getByLabelText(/^new password$/i), 'UpdatedPass1');
    await user.type(screen.getByLabelText(/^confirm new password$/i), 'UpdatedPass1');
    await user.click(screen.getByRole('button', { name: /^reset password$/i }));

    expect(await screen.findByText(/password reset successfully/i)).toBeInTheDocument();
  });
});
