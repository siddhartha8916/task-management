import { Navigate } from 'react-router-dom';
import { tokenService } from '@/shared/services/tokenService';
import { AppLayout } from '@/shared/components/AppLayout';

/**
 * Protects routes that require authentication.
 * Redirects to /login if no token is present.
 */
export function ProtectedRoute(): React.ReactElement {
  const isAuthenticated = tokenService.isAuthenticated();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <AppLayout />
  );
}
