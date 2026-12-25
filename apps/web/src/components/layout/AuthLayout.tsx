import type { ReactNode } from 'react';
import { Card } from '../ui/Card';
import { ThemeToggle } from './ThemeToggle';

export function AuthLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col px-4">
      <div className="flex justify-end py-3">
        <ThemeToggle />
      </div>
      <main className="mx-auto w-full max-w-sm flex-1 pt-8">
        <p className="text-center text-3xl font-bold text-accent">Sous</p>
        <p className="mb-6 text-center text-muted">Your recipe book with an AI sous-chef</p>
        <Card>
          <h1 className="mb-4 text-xl font-semibold">{title}</h1>
          {children}
        </Card>
      </main>
    </div>
  );
}
