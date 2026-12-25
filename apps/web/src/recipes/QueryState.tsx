import { Link } from 'react-router';
import { ApiError } from '../api/client';
import { Spinner } from '../components/ui/Button';

export function Loading() {
  return (
    <p role="status" className="flex items-center justify-center gap-2 py-10 text-muted">
      <Spinner /> Loading recipe
    </p>
  );
}

export function LoadError({ error }: { error: Error }) {
  // The API answers 400 for an id that isn't a UUID, which is also just a bad link.
  const missing = error instanceof ApiError && (error.status === 404 || error.status === 400);
  return (
    <div role="alert" className="space-y-3 py-10 text-center">
      <p className="text-danger">{missing ? 'Recipe not found' : error.message}</p>
      <Link to="/" className="text-accent underline">
        Back to recipes
      </Link>
    </div>
  );
}
