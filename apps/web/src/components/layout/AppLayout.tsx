import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router';
import { useAuth } from '../../auth/AuthContext';
import { Button } from '../ui/Button';
import { ThemeToggle } from './ThemeToggle';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `py-2 ${isActive ? 'text-accent underline underline-offset-4' : 'text-muted hover:text-text'}`;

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
          <div className="flex items-center gap-4">
            <Link to="/" className="text-xl font-bold text-accent">
              Sous
            </Link>
            <nav aria-label="Main" className="flex gap-3 text-sm font-medium">
              <NavLink to="/" end className={navClass}>
                Recipes
              </NavLink>
              <NavLink to="/shopping-list" className={navClass}>
                Shopping
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button
              variant="ghost"
              className="whitespace-nowrap"
              onClick={handleLogout}
              loading={leaving}
            >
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
