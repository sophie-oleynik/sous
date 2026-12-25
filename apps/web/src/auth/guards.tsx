import { Navigate, Outlet, useLocation } from 'react-router';
import { Spinner } from '../components/ui/Button';
import { useAuth } from './AuthContext';

function FullPageLoader() {
  return (
    <div role="status" className="grid min-h-dvh place-items-center text-accent">
      <Spinner />
      <span className="sr-only">Loading</span>
    </div>
  );
}

export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageLoader />;
  if (status === 'anonymous') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/** Keeps signed-in users off the login and register pages. */
export function GuestOnly() {
  const { status } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (status === 'loading') return <FullPageLoader />;
  if (status === 'authenticated') return <Navigate to={from} replace />;
  return <Outlet />;
}
