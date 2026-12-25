import { useId, type ReactNode } from 'react';

const controlClass =
  'min-h-11 w-full rounded-xl border border-line bg-surface px-3 outline-none focus:border-accent focus:ring-2 focus:ring-accent/30 aria-invalid:border-danger';

export interface FieldProps {
  label: string;
  error?: string;
  /** Keeps the label for screen readers only, for compact rows. */
  hideLabel?: boolean;
}

interface ControlProps {
  id: string;
  'aria-invalid'?: true;
  'aria-describedby'?: string;
  className: string;
}

export function Field({
  label,
  error,
  hideLabel,
  children,
}: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className={hideLabel ? 'sr-only' : 'block text-sm font-medium'}>
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error ? errorId : undefined,
        className: controlClass,
      })}
      {error && (
        <p id={errorId} className="text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
