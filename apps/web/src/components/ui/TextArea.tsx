import type { ComponentProps } from 'react';
import { Field, type FieldProps } from './Field';

export function TextArea({
  label,
  error,
  hideLabel,
  ...props
}: FieldProps & ComponentProps<'textarea'>) {
  return (
    <Field label={label} error={error} hideLabel={hideLabel}>
      {(control) => (
        <textarea rows={3} {...control} className={`${control.className} py-2`} {...props} />
      )}
    </Field>
  );
}
