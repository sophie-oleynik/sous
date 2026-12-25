import { useState } from 'react';
import { Link, Outlet } from 'react-router';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../ui/Button';
import { ThemeToggle } from './ThemeToggle';

export function AppLayout() {
  const { logout } = useAuth();
  const [leaving, setLeaving] = useState(false);
  const [failed, setFailed] = useState(false);

  const handleLogout = async () => {
    setLeaving(true);
    setFailed(false);
    try {
      await logout();
    } catch {
      setFailed(true);
      setLeaving(false);
    }
  };

  return (
    <div className="min-h-dvh">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="text-xl font-bold text-accent">
            Sous
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="ghost" onClick={handleLogout} loading={leaving}>
              Log out
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        {failed && (
          <p role="alert" className="mb-4 text-danger">
            Could not log out. Please try again.
          </p>
        )}
        <Outlet />
      </main>
    </div>
  );
}
