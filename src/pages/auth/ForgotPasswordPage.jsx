import { useDispatch } from 'react-redux';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm';
import { requestPasswordReset } from '@/store/slices/authSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function ForgotPasswordPage() {
  const dispatch = useDispatch();
  useDocumentTitle('Forgot Password');

  const handleSubmit = async (values) => {
    const result = await dispatch(requestPasswordReset(values));
    if (requestPasswordReset.fulfilled.match(result)) {
      return result.payload;
    }
    throw new Error(result.payload || 'Unable to generate reset token.');
  };

  return (
    <AuthLayout
      title={
        <>
          Forgot <span>Password?</span>
        </>
      }
      subtitle="Enter your email to generate a secure password reset token"
    >
      <ForgotPasswordForm onSubmit={handleSubmit} />
    </AuthLayout>
  );
}
