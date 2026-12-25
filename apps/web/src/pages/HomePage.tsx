import { useAuth } from '../auth/AuthContext';
import { Card } from '../components/ui/Card';

export function HomePage() {
  const { user } = useAuth();

  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Hi, {user?.displayName}!</h1>
      <Card className="text-center text-muted">Your recipes will appear here soon.</Card>
    </>
  );
}
