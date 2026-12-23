import { useDispatch } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm';
import { confirmPasswordReset } from '@/store/slices/authSlice';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function ResetPasswordPage() {
  const dispatch = useDispatch();
  const [searchParams] = useSearchParams();
  useDocumentTitle('Reset Password');

  const defaultToken = searchParams.get('token') || '';

  const handleSubmit = async (values) => {
    const result = await dispatch(confirmPasswordReset(values));
    if (confirmPasswordReset.fulfilled.match(result)) {
      return result.payload;
    }
    throw new Error(result.payload || 'Unable to reset password.');
  };

  return (
    <AuthLayout
      title={
        <>
          Reset <span>Password</span>
        </>
      }
      subtitle="Enter your reset token and choose a strong new password"
    >
      <ResetPasswordForm defaultToken={defaultToken} onSubmit={handleSubmit} />
    </AuthLayout>
  );
}
