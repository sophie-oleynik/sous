import type { ComponentProps } from 'react';
import { Field, type FieldProps } from './Field';

export function Select({
  label,
  error,
  hideLabel,
  ...props
}: FieldProps & ComponentProps<'select'>) {
  return (
    <Field label={label} error={error} hideLabel={hideLabel}>
      {(control) => <select {...control} {...props} />}
    </Field>
  );
}
