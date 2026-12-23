import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { Spinner } from './Loading.jsx';
import { ErrorState } from './States.jsx';

export default function ProtectedRoute() {
  const { status, error, retry, loggedOut } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <Spinner label="Checking your session" />;
  if (status === 'error') return <div className="wrap py-10"><ErrorState error={error} onRetry={retry} title="Could not check your session" /></div>;
  // After a deliberate logout, the next login should not jump back to this page.
  if (status === 'anon') return <Navigate to="/login" replace state={loggedOut ? null : { from: location }} />;
  return <Outlet />;
}
