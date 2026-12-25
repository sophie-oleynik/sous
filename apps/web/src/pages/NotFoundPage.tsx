import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <main className="grid min-h-dvh place-content-center gap-3 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/" className="text-accent underline">
        Back home
      </Link>
    </main>
  );
}
