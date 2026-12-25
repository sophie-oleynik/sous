import type { ComponentProps } from 'react';
import { Field, type FieldProps } from './Field';

export function TextField({
  label,
  error,
  hideLabel,
  ...props
}: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} error={error} hideLabel={hideLabel}>
      {(control) => <input {...control} {...props} />}
    </Field>
  );
}
