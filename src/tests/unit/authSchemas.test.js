import { describe, expect, it } from 'vitest';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '@/validations/authSchemas';

describe('authSchemas', () => {
  it('validates login credentials without a client-selected role', () => {
    const ok = loginSchema.safeParse({
      email: 'admin@udyvexa.com',
      password: 'Password1!',
    });
    expect(ok.success).toBe(true);
    expect(ok.data).not.toHaveProperty('role');

    const badEmail = loginSchema.safeParse({
      email: 'not-an-email',
      password: 'Password1!',
    });
    expect(badEmail.success).toBe(false);
  });

  it('validates 5-field registration schema and matching passwords', () => {
    const ok = registerSchema.safeParse({
      username: 'Priya',
      email: 'priya@example.com',
      password: 'secretPassword',
      confirmPassword: 'secretPassword',
      phone: '+91 98450 12345',
    });
    expect(ok.success).toBe(true);

    const mismatch = registerSchema.safeParse({
      username: 'Priya',
      email: 'priya@example.com',
      password: 'secretPassword',
      confirmPassword: 'differentPassword',
      phone: '+91 98450 12345',
    });
    expect(mismatch.success).toBe(false);
    expect(mismatch.error.issues[0].path).toEqual(['confirmPassword']);

    const badPhone = registerSchema.safeParse({
      username: 'Priya',
      email: 'priya@example.com',
      password: 'secretPassword',
      confirmPassword: 'secretPassword',
      phone: '123',
    });
    expect(badPhone.success).toBe(false);
  });

  it('validates forgot, reset, and change password schemas', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'user@test.com' }).success).toBe(true);
    expect(
      resetPasswordSchema.safeParse({
        token: 'rst-abc123',
        newPassword: 'newPassword1',
        confirmPassword: 'newPassword1',
      }).success
    ).toBe(true);
    expect(
      changePasswordSchema.safeParse({
        currentPassword: 'old',
        newPassword: 'newPassword1',
        confirmNewPassword: 'mismatch',
      }).success
    ).toBe(false);
  });
});
